// Optional offline storage for direct HTML and static previews.
let browserStore=null
const objectURLs=new WeakMap()
function fileURL(blob){
  if(!objectURLs.has(blob))objectURLs.set(blob,URL.createObjectURL(blob))
  return objectURLs.get(blob)
}
function openLibrary(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('hk-portfolio-folders-v1',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('library')
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
}
function browserRequest(url,options={}){
  return new Promise((resolve,reject)=>{
    const [path,search]=url.split('?'),q=new URLSearchParams(search)
    const tx=browserStore.transaction('library','readwrite'),store=tx.objectStore('library')
    const read=store.get('state')
    let result
    tx.oncomplete=()=>resolve(result)
    tx.onabort=()=>reject(tx.error||Error('Unable to save'))
    read.onsuccess=()=>{
      try{
        const state=read.result||{folders:[],projects:[],show:true}
        if(!options.method){result=state;return}
        const id=q.get('id')||crypto.randomUUID()
        const name=q.get('name')?.trim()
        if(path==='samples')result=state.show=!state.show
        else if(path==='folders'){
          const parent=q.get('parent')
          if(state.folders.some(x=>x.parent===parent&&x.name.toLowerCase()===name.toLowerCase()))throw Error('This folder name is already in use.')
          result={id,name,parent};state.folders.push(result)
        }else if(path==='projects'){
          const old=state.projects.find(p=>p.id===id)
          state.projects=state.projects.filter(p=>p.id!==id)
          if(options.method==='DELETE')result=true
          else{
            const file=q.get('file')||old.file, size=Number(q.get('size'))
            const type=({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',pdf:'application/pdf',mp4:'video/mp4',webm:'video/webm',mp3:'audio/mpeg',wav:'audio/wav'})[file.split('.').pop().toLowerCase()]||null
            result={id,name,file,type,size:old?.size??size,folder:q.get('folder'),listed:q.get('listed')==='1',description:q.get('description')||'',c:Number(q.get('c')),
              original:old?.original||options.body.slice(0,size,type||'application/octet-stream'),
              cover:q.get('cover')||old?.cover||null,
              preview:q.has('cover')?options.body.slice(size,undefined,q.get('cover')):old?.preview}
            state.projects.unshift(result)
          }
        }
        store.put(state,'state')
      }catch(error){reject(error);tx.abort()}
    }
  })
}
