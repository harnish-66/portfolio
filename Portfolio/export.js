import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dir='showcase-'+Date.now()
const {projects,show,folders=[]}=JSON.parse(fs.readFileSync('storage/projects.json'))
fs.cpSync('public',dir,{recursive:true})
const items=[]
const visible=new Set()
for(const {name,c,description,id,type,cover,file,folder,listed} of projects){
  if(listed===false)continue
  if(!cover&&!type){console.log('Skipped (needs cover):',name);continue}
  let parent=folder
  while(parent&&!visible.has(parent)){
    visible.add(parent)
    parent=folders.find(f=>f.id===parent)?.parent
  }
  const item={folder,name,c,description,id,cover,type:cover?null:type}
  if(cover){
    item.thumbnail=id+'.'+cover.split('/')[1]
    fs.copyFileSync('storage/'+id+'.cover',dir+'/'+item.thumbnail)
  }else{
    item.source=id+'.'+file.split('.').pop().toLowerCase()
    fs.copyFileSync('storage/'+id,dir+'/'+item.source)
  }
  items.push(item)
}
if(!items.length&&!show)console.warn('Empty gallery. Add covers or enable samples.')
fs.writeFileSync(dir+'/data.js','window.portfolio='+JSON.stringify({projects:items,show,folders:folders.filter(f=>visible.has(f.id))}))
fs.writeFileSync(dir+'/index.html',fs.readFileSync('public/index.html','utf8').replace('<script src="app.js">','<script src="data.js"></script><script src="app.js">'))
console.log('Review before sharing:',dir)
