import http from 'node:http'
import fs from 'node:fs'
import {pipeline} from 'node:stream/promises'
import {randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const host='127.0.0.1:4321', root='storage/', db=root+'projects.json'
fs.mkdirSync(root,{recursive:true})
let state=fs.existsSync(db)?JSON.parse(fs.readFileSync(db)):{projects:[],show:true}
state.folders??=[]
const tools=['ps','ai','cdr','pr','ae']
const validParent=id=>tools.includes(id)||state.folders.some(f=>f.id===id)
function save(next){
  fs.writeFileSync(db+'.tmp',JSON.stringify(next,null,2))
  fs.renameSync(db+'.tmp',db)
  state=next
}
const types={html:'text/html;charset=utf-8',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',gif:'image/gif',jpg:'image/jpeg',jpeg:'image/jpeg',mp4:'video/mp4',webm:'video/webm',mp3:'audio/mpeg',wav:'audio/wav',pdf:'application/pdf'}
function send(req,res,file,type,name){
  const size=fs.statSync(file).size
  res.setHeader('Content-Type',type)
  res.setHeader('Accept-Ranges','bytes')
  if(name)res.setHeader('Content-Disposition',"attachment; filename*=UTF-8''"+encodeURIComponent(name).replaceAll("'","%27"))
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
  let start=0,end=size-1
  if(range){
    start=Number(range[1])
    if(range[2])end=Math.min(end,Number(range[2]))
    if(start>end){res.writeHead(416);return res.end()}
    res.statusCode=206
    res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
  }
  res.setHeader('Content-Length',size?end-start+1:0)
  if(!size||req.method==='HEAD')return res.end()
  fs.createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
}
const server=http.createServer(async(req,res)=>{
  const fail=(code=400)=>{res.writeHead(code);res.end()}
  const json=x=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(x))}
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  res.setHeader('X-Frame-Options','SAMEORIGIN')
  let temp
  try{
    const read=['GET','HEAD'].includes(req.method)
    if(![host,'localhost:4321'].includes(req.headers.host)||(!read&&req.headers.origin!=='http://'+req.headers.host))return fail(403)
    const u=new URL(req.url,'http://'+host),path=u.pathname.slice(1)||'index.html',q=u.searchParams
    if(read){
      if(path==='projects')return json({...state,studio:true})
      if(['index.html','knot.webp','app.js','local.js','style.css'].includes(path))return send(req,res,'public/'+path,types[path.split('.').pop()])
      const p=state.projects.find(x=>path==='media/'+x.id||path==='cover/'+x.id)
      if(!p)return fail(404)
      const cover=path.startsWith('cover/')
      if(cover&&!p.cover)return fail(404)
      const type=cover?p.cover:p.type
      if(!q.has('download')&&!type)return fail(404)
      return send(req,res,root+p.id+(cover?'.cover':''),type||'application/octet-stream',q.has('download')?p.file:null)
    }
    if(req.method==='POST'&&path==='samples'){
      save({...state,show:!state.show});return json(state.show)
    }
    if(path==='folders'&&req.method==='POST'){
      const parent=q.get('parent'),name=q.get('name')?.trim()
      if(!name||name.length>255||!validParent(parent))return fail()
      if(state.folders.some(f=>f.parent===parent&&f.name.toLowerCase()===name.toLowerCase()))return fail(409)
      const folder={id:randomUUID(),parent,name}
      save({...state,folders:[...state.folders,folder]})
      return json(folder)
    }
    const id=q.get('id'),old=state.projects.find(x=>x.id===id)
    if(req.method==='DELETE'&&old&&path==='projects'){
      save({...state,projects:state.projects.filter(p=>p!==old)})
      for(const suffix of ['','.cover'])fs.rmSync(root+id+suffix,{force:true})
      return json(true)
    }
    if(req.method!=='POST'||path!=='projects'||(id&&!old))return fail()
    const name=q.get('name')?.trim(),c=Number(q.get('c')),description=q.get('description')||''
    if(!name||name.length>80||!Number.isInteger(c)||c<1||c>6||description.length>500)return fail()
    const folder=q.get('folder')??old?.folder??''
    if(folder&&!validParent(folder))return fail()
    const listed=q.has('listed')?q.get('listed')==='1':old?.listed??!folder
    const file=old?.file||q.get('file'),key=old?.id||randomUUID()
    if(!file)return fail()
    const ext=file.split('.').pop().toLowerCase()
    const type=['png','jpg','jpeg','gif','webp','mp4','webm','mp3','wav','pdf'].includes(ext)?types[ext]:null
    const cover=q.get('cover')||old?.cover||null
    if(cover&&!['image/jpeg','image/webp','image/png'].includes(cover))return fail()
    const size=Number(q.get('size'))
    if(!Number.isSafeInteger(size)||size<0||(old&&size))return fail()
    temp=root+randomUUID()+'.tmp'
    if(!old||q.has('cover')){
      await pipeline(req,fs.createWriteStream(temp))
      const total=fs.statSync(temp).size
      if(total<size||total-size>10485760||Boolean(total-size)!==q.has('cover'))throw Error()
      if(total>size){
        const buf=Buffer.alloc(total-size),fd=fs.openSync(temp,'r')
        try{fs.readSync(fd,buf,0,buf.length,size)}finally{fs.closeSync(fd)}
        fs.writeFileSync(root+key+'.cover',buf)
        fs.truncateSync(temp,size)
      }
      if(!old)fs.renameSync(temp,root+key)
      else fs.unlinkSync(temp)
    }
    const p={id:key,folder,listed,name,c,description,file,type,cover,size:old?.size??size}
    save({...state,projects:[p,...state.projects.filter(x=>x.id!==key)]})
    json(p)
  }catch(err){if(temp)fs.rmSync(temp,{force:true});console.error(err.message);if(!res.headersSent)fail(500)}
})
server.requestTimeout=0
server.listen(4321,'127.0.0.1',()=>{
  console.log('Studio http://'+host)
  if(process.platform==='win32'&&process.argv.includes('--open')){
    import('node:child_process').then(({spawn})=>spawn('explorer.exe',['http://'+host]))
  }
})
