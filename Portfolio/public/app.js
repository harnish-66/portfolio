
const $=s=>document.querySelector(s),d=$('dialog'),m=$('main'),cats=['All','Branding','Motion Graphics','Social Media','Video Editing','Print Design','Other'],samples=['Forma','Phase Shift','Redline','After Hours','Offset'],repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function art(i){
let a=[
'<g transform="translate(138 90) skewX(-25)">'+repeat(5,j=>'<rect width="'+(270-j*42)+'" y="'+j*37+'" height="31"/>')+'</g><text x="270" y="347" font-size="85" letter-spacing="-6">Forma</text>',
'<g fill="none" stroke="#b6eaff" stroke-width="2">'+repeat(62,j=>'<ellipse cx="270" cy="200" rx="'+(100+j*2.6)+'" ry="93" transform="rotate('+j*2.4+' 270 200)"/>')+'<animateTransform attributeName="transform" type="rotate" from="0 270 200" to="360 270 200" dur="16s" repeatCount="indefinite"/></g>',
'<text x="265" y="150" font-family="Georgia" font-style="italic" font-size="145" letter-spacing="-12" fill="#c22">Redline</text>'+repeat(26,j=>'<ellipse cx="270" cy="'+(205+j*6)+'" rx="'+(190*Math.sin(.12*j))+'" ry="42" fill="none" stroke="#c22" stroke-width="3"/>'),
'<circle cx="270" cy="210" r="140" fill="url(#sun)"/><text x="270" y="230" fill="white" font-size="46" letter-spacing="-2">AFTER HOURS</text>',
repeat(14,j=>'<circle cx="'+(50+j*34)+'" cy="'+(200+75*Math.sin(j*.7))+'" r="82" stroke="black" stroke-width="6" fill="none"/>')][i]
return '<svg viewBox="0 0 540 400" text-anchor="middle" font-family="Arial" font-weight="bold" style="background:'+['#ff521c','#2535df','#f1eadb','#191020','#c3ef52'][i]+'"><defs><linearGradient id="sun" x2="0" y2="1"><stop stop-color="#ffa548"/><stop offset="1" stop-color="#dc0066"/></linearGradient></defs>'+a+'</svg>'}
const published=Boolean(window.portfolio)
let projects=[],active=0,show=true,busy=false
function modal(t){$('dialog h3').textContent=t;m.replaceChildren();d.showModal()}
$('.close').onclick=()=>{if(!busy)d.close()}
d.oncancel=e=>{if(busy)e.preventDefault()}
function element(tag,text,parent,cls=''){
  const el=document.createElement(tag)
  el.className=cls
  el.textContent=text
  parent.append(el)
  return el
}
function artwork(box,p,full=false){
  if(!p.id){box.innerHTML=art(p.i);return}
  const cover=p.cover&&(!full||!p.type)
  const type=cover?p.cover:p.type||''
  const tag=type.startsWith('image/')?'img':type.startsWith('video/')?'video':
    full&&type.startsWith('audio/')?'audio':full&&type==='application/pdf'?'iframe':''
  if(!tag){element('span',p.file.includes('.')?p.file.split('.').pop().slice(0,9).toUpperCase():'FILE',box);return}
  const el=element(tag,'',box)
  el.src=browserStore?fileURL(cover?p.preview:p.original):published?(cover?p.thumbnail:p.source):(cover?'cover/':'media/')+p.id
  el.title=p.name
  if(tag==='img')el.alt=p.name
  if(['audio','video'].includes(tag)){el.controls=full;el.muted=!full;el.playsInline=true;el.preload='metadata'}
  el.onerror=()=>{el.remove();element('small','Preview unavailable',box)}
}
function detail(p,label){
  modal(p.name)
  artwork(element('div','',m,'art'),p,true)
  element('p',label,m)
  if(p.description)element('p',p.description,m)
  if(!p.id||published)return
  element('p',p.file+' · '+(p.size/1048576).toFixed(2)+' MB',m)
  const row=element('div','',m,'row')
  const link=element('a','Download original',row,'pill primary')
  link.href=browserStore?fileURL(p.original):'media/'+p.id+'?download';link.download=p.file
  element('button','Edit project',row,'pill').onclick=()=>edit(p)
  element('button','Delete',row,'orange').onclick=async()=>{
    if(!confirm('Permanently delete this project and its stored files?'))return
    try{await api('projects?id='+p.id,{method:'DELETE'});projects=projects.filter(x=>x!==p);draw();d.close()}
    catch{alert('Could not delete. Refresh to check the project.')}
  }
}
d.onclose=()=>m.replaceChildren()
function draw(){
  renderFolder()
  $('.filters').replaceChildren();$('.grid').replaceChildren()
  cats.forEach((c,i)=>{
    const b=element('button',c,$('.filters'),i===active?'active':'')
    b.setAttribute('aria-pressed',i===active)
    b.onclick=()=>{active=i;draw()}
  })
  $('#demo').textContent=show?'Hide sample projects':'Show sample projects'
  const query=$('#search').value.toLowerCase().trim()
  for(const p of projects.concat(show?samples.map((name,i)=>({name,c:i+1,i})):[])){
    if(p.listed===false)continue
    if(active&&active!==p.c)continue
    if(![p.name,p.file,cats[p.c],p.description].join(' ').toLowerCase().includes(query))continue
    const b=element('button','',$('.grid'),'card')
    artwork(element('div','',b,'art'),p)
    element('h3',p.name,b)
    const label=cats[p.c]+(p.id?'':' · Sample')
    element('small',label,b)
    b.onclick=()=>detail(p,label)
  }
  if(!$('.grid').children.length)element('p','No matching projects.', $('.grid'))
}
$('#search').oninput=draw
async function api(url,opt){if(browserStore)return browserRequest(url,opt);const r=await fetch(url,opt);if(!r.ok)throw Error(r.status===409?'This folder name is already in use.':'Request failed.');return r.json()}
$('#demo').onclick=async()=>{try{show=await api('samples',{method:'POST'});draw()}catch{alert('Unable to save setting.')}}
$('#add').onclick=()=>edit()
function edit(old){
  modal(old?'Edit project':'Add project')
  m.innerHTML='<form><label>Project title<input required maxlength=80 name=title></label><label>Category<select name=category>'+cats.slice(1).map((x,i)=>'<option value="'+(i+1)+'">'+x+'</option>').join('')+'</select></label><label>Project notes<textarea maxlength=500 rows=2 name=notes></textarea></label>'+
    (old?'':'<label>Original file · any format<input type=file required name=original></label>')+
    '<label>Optional cover · JPG, PNG or WebP up to 10 MB<input type=file name=cover accept="image/jpeg,image/png,image/webp"></label><button class="pill primary">Save project</button><p role=status></p><progress hidden max=100></progress></form>'
  const form=$('form'),f=form.elements,status=$('[role=status]'),bar=$('progress')
  const destination=document.createElement('select')
  destination.add(new Option('No software folder',''))
  for(const id of [...Object.keys(software),...folders.map(f=>f.id)]){
    destination.add(new Option(trail(id).map(x=>x.name).join(' / '),id))
  }
  destination.value=old?.folder??current
  const dirLabel=document.createElement('label')
  dirLabel.textContent='Software folder'
  dirLabel.append(destination)
  const check=document.createElement('label')
  check.innerHTML='<input type=checkbox class=listCheck> Include in Selected work and client export'
  const listed=check.firstChild
  listed.checked=old?old.listed!==false:!current
  form.querySelector('button').before(dirLabel,check)
  f.title.value=old?.name||''
  f.notes.value=old?.description||''
  f.category.value=old?.c||active||1
  if(!old)f.original.onchange=()=>{if(!f.title.value)f.title.value=(f.original.files[0]?.name||'').replace(/\.[^.]+$/,'').slice(0,80)}
  form.onsubmit=e=>{
    e.preventDefault()
    if(busy)return
    const file=f.original?.files[0],cover=f.cover.files[0]
    if(!f.title.value.trim())return status.textContent='Enter a title.'
    if(cover&&(cover.size>10485760||!['image/png','image/jpeg','image/webp'].includes(cover.type)))return status.textContent='Choose a JPG, PNG or WebP under 10 MB.'
    const q=new URLSearchParams({name:f.title.value,c:f.category.value,description:f.notes.value,size:file?.size||0})
    q.set('folder',destination.value);q.set('listed',listed.checked?'1':'0')
    if(old)q.set('id',old.id)
    if(file)q.set('file',file.name)
    if(cover)q.set('cover',cover.type)
    busy=true;bar.hidden=false;form.querySelector('button').disabled=true
    status.textContent='Saving…'
    api('projects?'+q,{method:'POST',body:new Blob([file,cover].filter(Boolean))}).then(saved=>{
      projects=[saved,...projects.filter(x=>x!==old)]
      active=0;$('#search').value='';draw();d.close()
      location.hash=destination.value?'folder/'+destination.value:'work'
    }).catch(()=>{status.textContent='Save failed. Check available storage.'})
      .finally(()=>{busy=false;form.querySelector('button').disabled=false;bar.hidden=true})
  }
}
const software={ps:'Photoshop',ai:'Illustrator',cdr:'CorelDRAW',pr:'Premiere Pro',ae:'After Effects'}
let folders=[],current=''
function trail(id){
  const path=[]
  while(id){
    if(Object.hasOwn(software,id))return [{name:software[id],id},...path]
    const f=folders.find(item=>item.id===id)
    if(!f)return []
    path.unshift(f)
    id=f.parent
  }
  return []
}
function setupTools(){
  window.addEventListener('hashchange',()=>{
    renderFolder()
    if(current)window.scrollTo(0,0)
    else if(['#about','#work'].includes(location.hash))$(location.hash).scrollIntoView()
    else window.scrollTo(0,0)
  })
}
function renderFolder(){
  const path=trail(location.hash.match(/^#folder\/(.+)$/)?.[1])
  current=path.at(-1)?.id||''
  const panel=$('#library')
  panel.replaceChildren()
  panel.hidden=!current
  $('#home').hidden=!!current
  $('#add').hidden=$('#demo').hidden=!ready||published||!!current
  if(!current)return
  const switcher=element('nav','',panel,'switcher')
  switcher.setAttribute('aria-label','Software folders')
  for(const [id,name] of Object.entries(software)){
    const link=element('a',name,switcher)
    link.href='#folder/'+id
    if(path[0].id===id)link.setAttribute('aria-current','page')
  }
  const crumb=element('nav','',panel,'crumbs')
  element('a','About me',crumb).href='#about'
  for(const f of path){
    element('span','/',crumb)
    element('a',f.name,crumb).href='#folder/'+f.id
  }
  const head=element('div','',panel,'row heading')
  element('h2',path.at(-1).name,head)
  if(!published&&ready){
    const actions=element('div','',head,'row')
    element('button','+ New folder',actions,'pill').onclick=newFolder
    element('button','Upload files',actions,'pill').onclick=()=>uploadFiles(false)
    element('button','Select folder',actions,'pill primary').onclick=()=>uploadFiles(true)
  }
  const children=folders.filter(f=>f.parent===current)
  const files=projects.filter(p=>p.folder===current)
  if(children.length||files.length)element('p',children.length+' folders · '+files.length+' files',panel,'counts')
  if(children.length){
    const boxes=element('div','',panel,'folders')
    for(const f of children){
      const link=element('a','',boxes,'folder')
      link.href='#folder/'+f.id
      element('span',f.name,link)
      const count=projects.filter(p=>p.folder===f.id).length+folders.filter(x=>x.parent===f.id).length
      element('small',count+' item'+(count===1?'':'s'),link)
    }
  }
  if(!children.length&&!files.length)element('p',published?'No published work yet.':'Select folder to import a folder from your computer, or create one here.',panel,'empty')
  const grid=element('div','',panel,'grid')
  for(const p of files){
    const card=element('button','',grid,'card')
    artwork(element('div','',card,'art'),p)
    element('h3',p.name,card)
    const label=published?cats[p.c]:p.file+' · '+(p.listed===false?'Private':'Selected work')
    element('small',label,card)
    card.onclick=()=>detail(p,label)
  }
}
function newFolder(){
  const parent=current
  modal('New folder')
  m.innerHTML='<form><label>Folder name<input name="folder" required maxlength="80" autofocus></label><button class="primary pill">Create folder</button><p role="status"></p></form>'
  const form=$('form'),field=form.elements.folder
  field.focus()
  form.onsubmit=async e=>{
    e.preventDefault()
    if(!field.value.trim())return field.focus()
    const submit=form.querySelector('button')
    submit.disabled=true
    try{
      const folder=await api('folders?'+new URLSearchParams({parent,name:field.value}),{method:'POST'})

      folders.push(folder);d.close();location.hash='folder/'+folder.id
    }catch(err){form.querySelector('p').textContent=err.message;submit.disabled=false}
  }
}
const kinds={ps:3,ai:1,cdr:5,pr:4,ae:2}
function pathParts(file){
  return (file.webkitRelativePath||file.name).split('/').slice(0,-1)
}
async function batchImport(files,destination,notify){
  const c=kinds[trail(destination)[0].id]
  const created=new Map(),failed=[]
  let target=destination
  for(const [i,file] of files.entries()){
    const parts=pathParts(file)
    notify(i,file)
    try{
      let folder=destination
      for(const [level,part] of parts.entries()){
        const key=JSON.stringify([folder,part])
        if(!created.has(key)){
          const base=part.trim()||'Untitled'
          let name=base,n=2
          while(folders.some(f=>f.parent===folder&&f.name.toLowerCase()===name.toLowerCase())){
            const suffix=' ('+(n++)+')'
            name=base.slice(0,255-suffix.length)+suffix
          }
          const child=await api('folders?'+new URLSearchParams({parent:folder,name}),{method:'POST'})
          folders.push(child)
          created.set(key,child.id)
        }
        folder=created.get(key)
        if(level===0)target=folder
      }
      const name=(file.name.replace(/\.[^.]+$/,'').trim()||file.name).slice(0,80)
      const q=new URLSearchParams({folder,c,name,file:file.name,size:file.size,listed:0})
      projects.unshift(await api('projects?'+q,{method:'POST',body:file}))
    }catch{failed.push(file.webkitRelativePath||file.name)}
  }
  return {target,failed}
}
function uploadFiles(directory=false){
  modal(directory?'Import folder':'Upload files')
  m.innerHTML='<form><label>Save inside<select></select></label><label class="picker"><strong></strong><input type=file multiple required></label><p class="summary"></p><details hidden><summary>Review file list</summary><ul></ul></details><p>Private by default. You can add covers and publish individual projects later.</p><button class="pill primary" disabled></button><progress hidden></progress><p role=status></p></form>'
  const form=m.querySelector('form'),input=form.querySelector('input'),select=form.querySelector('select')
  const status=form.querySelector('[role=status]'),bar=form.querySelector('progress'),submit=form.querySelector('button')
  const summary=form.querySelector('.summary'),details=form.querySelector('details'),list=form.querySelector('ul')
  for(const [id,label] of Object.entries(software)){
    const group=element('optgroup','',select)
    group.label=label
    const options=folders.map(f=>trail(f.id)).filter(p=>p[0]?.id===id)
    const full=p=>p.map(f=>f.name).join(' / ')
    group.append(new Option(label,id))
    for(const p of options.sort((a,b)=>full(a).localeCompare(full(b))))group.append(new Option(full(p),p.at(-1).id))
  }
  select.value=current
  input.webkitdirectory=directory
  form.querySelector('strong').textContent=directory?'Select a folder from your computer':'Select one or more files'
  submit.textContent=directory?'Import folder':'Upload files'
  if(directory&&!('webkitdirectory' in document.createElement('input'))){
    status.textContent='Use Chrome or Edge to select a folder.'
    input.disabled=true
    return
  }
  function review(){
    const files=Array.from(input.files)
    submit.disabled=!files.length
    details.hidden=!files.length
    list.replaceChildren()
    status.textContent=''
    if(!files.length){summary.textContent='';return}
    const bytes=files.reduce((n,f)=>n+f.size,0)
    const root=pathParts(files[0])[0]
    summary.textContent=(root?root+' · ':'')+files.length+' file'+(files.length===1?'':'s')+' · '+(bytes/1048576).toFixed(2)+' MB'
    if(root&&folders.some(f=>f.parent===select.value&&f.name.toLowerCase()===root.toLowerCase()))status.textContent='A separate numbered copy will be created. Existing files will stay unchanged.'
    for(const file of files)element('li',file.webkitRelativePath||file.name,list)
  }
  select.onchange=input.onchange=review
  form.onsubmit=async e=>{
    e.preventDefault()
    if(busy||!input.files.length)return
    const files=Array.from(input.files)
    busy=input.disabled=select.disabled=submit.disabled=true
    bar.max=files.length;bar.value=0;bar.hidden=false
    details.open=false
    try{
      const result=await batchImport(files,select.value,(i,f)=>{
        bar.value=i
        status.textContent=(i+1)+' / '+files.length+' · '+f.name
      })
      bar.value=files.length
      draw()
      location.hash='folder/'+result.target
      if(!result.failed.length){d.close();return}
      input.value=''
      details.hidden=true
      summary.textContent=(files.length-result.failed.length)+' of '+files.length+' files saved.'
      status.textContent='Could not save these files. Check free space and upload them separately.\n'+result.failed.join('\n')
    }catch{status.textContent='Import stopped. Check your storage and try again.'}
    finally{busy=input.disabled=select.disabled=false;bar.hidden=true;submit.disabled=!input.files.length}
  }
}
let ready=false
setupTools()
draw()
async function init(){
  let data=window.portfolio
  if(!published){
    if(location.protocol!=='file:'){
      try{data=await api('projects',{signal:AbortSignal.timeout(3000)})}catch{}
    }
    if(!data?.studio){
      const note=$('#mode')
      note.hidden=false
      if(location.port==='4321'){
        note.textContent='Studio unavailable. Stop the old server and run Start.bat from the updated folder.'
        return
      }
      note.textContent='Browser storage only · Files stay in this browser. Run Start.bat for your PC library and export.'
      browserStore=await openLibrary()
      data=await browserRequest('projects')
    }
  }
  folders=data.folders||[];projects=data.projects;show=data.show
  ready=true
  draw()
}
init().catch(()=>{$('#mode').hidden=false;$('#mode').textContent='Storage unavailable. Run Start.bat and open http://127.0.0.1:4321.'})
