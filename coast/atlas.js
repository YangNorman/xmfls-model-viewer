import {views,panoById,atlas,campusURL,xyz} from './catalog.js'
import {draw} from './icons.js'
import {createTour} from './sphere.js'
import {compare,slide,resizePair} from './compare.js'
import {viewOptions} from '../places.js'
const $=id=>document.getElementById(id)
const $all=sel=>Array.from(document.querySelectorAll(sel))
const thumb=id=>'./coast/thumbs/'+id+'.webp'
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
const aliases={courtyard:'eastcourt',gate:'inside',pool:'motto',gym:'gymwide',stand:'oval',sports:'oval'}
const allModels=[...atlas]
for(const [id,name] of [['film','影片教室'],['room','公开课室'],['garden','庭园小景']]){
 const selections=viewOptions[id].map(x=>({...x,name,extra:true,eye:xyz(x.eye),target:xyz(x.target),interior:id!=='garden'}))
 if(id==='garden'){
   Object.assign(selections.find(s=>s.id==='bamboo'),{eye:[-.64,.02,1.60],target:[5.72,-.10,1.46]})
   Object.assign(selections.find(s=>s.id==='wood-canopy'),{eye:[0,-5.3,1.39],target:[0,1.4,3.29]})
 }
 allModels.push({id,name,choices:selections,image:selections[0].image,extra:true})
}
// Preserve named routes from the first tour, re-aimed to the rebuilt geometry.
const registered={
 'gate-front':[[162.14,142.41,2.37],[145,114,5.61],45],
 'gate-reverse':[[122.6,89.6,8.8],[145,113.5,5.2],44],
 'motto':[[106.25,91,3.3],[64,91.8,10.6],37],
 'court-statue':[[91,98.8,1.79],[84.86,95.46,2.08],39],
 'court-panorama':[[132,103,8.7],[77,97,14.5],54],
 'plaza-screen':[[77.4,63,3.05],[78.25,51.5,4.6],48],
 'stage-field-oblique':[[-151,-7,2.37],[-83,44,6.63],22],
 'stage-field-longlens':[[-171,12,1.67],[-83,44,6.39],17.8],
 'stage-courts-reverse':[[-56.6,51.3,2.1],[-83.1,45.3,6.21],47.5]
}
for(const model of atlas){
 model.plan=model.id==='plan'
 model.interior=['classroom','stars','corridor'].includes(model.id)
 const old=(viewOptions[model.id]||[]).filter(t=>!t.file||!t.file.includes('room'))
 if(old.length)model.choices=[{...model,label:'主视角'},...old.map(s=>{
   const pose=registered[s.id]
   const [eye,target,fov]=pose||[xyz(s.eye),xyz(s.target),s.fov]
   return {...model,...s,name:model.name,file:campusURL,eye,target,fov,ratio:pose?1.46:s.ratio}
 })]
}
const models=Object.fromEntries(allModels.map(m=>[m.id,m]))
const mobile=()=>matchMedia('(max-width:750px)').matches
let mode,selected,current,angle,tour,space,driver,routeId=0,waitTimer,toastTimer,dispose,refresh
let panning=false,markers=true,spinning=false,brightness=1,loading=false
const btnTab=key=>document.querySelector('[data-tab='+key+']')
const msg=text=>{
 $('toast').textContent=text;$('toast').hidden=false
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2600)
}
function pending(txt='正在打开…'){
 $('wait-message').textContent=txt
 $('retry').hidden=true;loading=true
 $('waiting').hidden=true
 clearTimeout(waitTimer);waitTimer=setTimeout(()=>{if(loading)$('waiting').hidden=false},750)
}
function ready(){
 loading=false;clearTimeout(waitTimer);$('waiting').hidden=true;$('poster').classList.add('ready')
 $('foot').classList.remove('static')
 document.body.dataset.ready='1'
}
function error(e){
 console.warn(e)
 clearTimeout(waitTimer);loading=false
 $('waiting').hidden=false;$('retry').hidden=false
 $('wait-message').textContent=e.message?.includes('WebGL')?'三维模型需要 WebGL，可切换全景':'画面加载失败'
 if(mode==='m'){
   $('foot').classList.add('static')
   const preview=current.extra?current.image:'./coast/screens/'+(current.pano||'court')+'.webp'
   $('poster').querySelector('source').srcset=preview
   $('poster').querySelector('img').src=preview
   $('poster').querySelector('img').alt=current.name+'渲染预览'
   $('poster').classList.remove('ready')
 }
}
const pad=n=>String(n).padStart(2,'0')
function route(m,id,sub){
 const path='#'+m+'/'+id+(sub?'/'+sub:'')
 if(location.hash===path)driver?.reset()
 else location.hash=path
}
function keyForPlace(id){
 return mode==='m'?models[id]?.pano||'court':mode==='compare'?selected.pano:id
}
function setTabs(){
 const here=keyForPlace(selected.id)
 btnTab('p').href='#p/'+here
 const model=panoById[here]?.model||'overview'
 // A first visit opens a full model. After choosing a station, preserve its context across modes.
 btnTab('m').href='#m/'+(mode==='p'&&selected.id==='court'&&!location.hash?'overview':model)
 const group=aliases[model]||(model==='overview'||model==='gardens'?'overview':'eastcourt')
 btnTab('compare').href='#compare/'+group+'/origin/city'
 for(const t of $all('[data-tab]')){
  if(t.dataset.tab===mode)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current')
 }
 $('index').hidden=mode==='compare'
}
function makeCard(item,m,currentId){
 const el=document.createElement('a'),img=new Image(),label=document.createElement('span')
 el.href='#'+m+'/'+item.id
 el.className='card'
 img.alt='';img.decoding='async';img.draggable=false
 img.src=item.thumb||(m==='m'?'./coast/models/'+item.id+'.webp':thumb(item.id))
 label.textContent=item.name
 el.append(img,label)
 if(item.id===currentId)el.setAttribute('aria-current','true')
 el.addEventListener('click',()=>{
   if($('library').open)$('library').close()
   if(location.hash===el.hash&&!loading)driver?.reset()
 })
 return el
}
function currentList(){return mode==='m'?allModels:views}
function scrollActive(){
 const row=$('slides'),active=row.querySelector('[aria-current]')
 if(!active||row.clientWidth===0)return
 const styles=getComputedStyle(row),gap=parseFloat(styles.columnGap)
 const wide=row.clientWidth-parseFloat(styles.paddingLeft)*2
 const target=innerHeight<=610&&innerWidth>innerHeight?94:Math.max(105,Math.min(173,innerWidth*.096))
 const count=mobile()&&innerHeight>innerWidth?3:Math.max(3,Math.round((wide+gap)/(target+gap)))
 const width=(wide-gap*(count-1))/count
 row.style.setProperty('--card-width',width+'px')
 const i=Array.from(row.children).indexOf(active)
 const left=Math.max(0,i-Math.floor((count-1)/2))*(active.getBoundingClientRect().width+gap)
 row.scrollTo({left,behavior:reduced()?'instant':'smooth'})
}
let lastRail
function rail(){
 const items=currentList()
 const n=items.indexOf(selected)
 const count=$('count')
 count.replaceChildren(pad(n+1),document.createElement('i'))
 const small=document.createElement('small')
 small.textContent=pad(items.length);count.append(small)
 const list=$('slides')
 if(lastRail!==mode){
   list.replaceChildren(...items.map(t=>makeCard(t,mode,selected.id)))
   lastRail=mode
 }else{
   for(const [i,c] of Array.from(list.children).entries()){
     if(i===n)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current')
   }
 }
 $('title').textContent=selected.name
 document.title=selected.name+' · '+(mode==='p'?'全景漫游':'三维模型')+' · 厦外海沧'
 const sub=$('angle'),opts=selected.choices
 sub.hidden=!opts
 if(!opts)sub.replaceChildren()
 else{
  sub.replaceChildren(...opts.map(o=>new Option(o.family?o.family+' · '+o.label:o.label,o.id)))
  sub.value=angle?.id||opts[0].id
 }
 requestAnimationFrame(scrollActive)
}
function index(){
 const body=$('index-body')
 const rows=mode==='m'?[['校园建筑',atlas],['独立场景',allModels.filter(m=>m.extra)]]:[['校园漫游',views]]
 body.replaceChildren()
 for(const [title,items] of rows){
  if(rows.length>1){const h=document.createElement('h3');h.textContent=title;body.append(h)}
  const list=document.createElement('div')
  list.className='list';list.append(...items.map(t=>makeCard(t,mode,selected.id)))
  body.append(list)
 }
 $('library').showModal()
}
function change(dir){
 if(mode==='compare'){slide(dir);return}
 const items=currentList(),i=(items.indexOf(selected)+dir+items.length)%items.length
 route(mode,items[i].id)
}
function showPoster(item){
 const poster=$('poster'),source=poster.querySelector('source'),img=poster.querySelector('img')
 const main=item.id==='court'
 const url=main?'./coast/opening.webp':'./coast/screens/'+item.id+'.webp'
 source.srcset=main?'./coast/portrait.webp':url
 img.src=url;img.alt=item.name+' · 全景渲染'
 poster.classList.remove('ready')
}
async function navigate(){
 const id=++routeId
 clearTimeout(dispose);clearTimeout(refresh);clearTimeout(waitTimer)
 const parts=location.hash.slice(1).split('/').filter(Boolean)
 if(parts[0]&&parts[0]!=='p'&&parts[0]!=='compare'&&parts[0]!=='m'){
    const historic=parts[0]==='campus'?'overview':parts[0]
    parts.splice(0,1,'m',models[historic]?historic:'overview')
 }
 const before=mode
 mode=parts[0]||'p'
 $('library').close();$('notes').close()
 $('toast').hidden=true
 document.body.dataset.mode=mode;document.body.dataset.ready='0';document.body.dataset.dark='false';document.body.dataset.inside='false'
 $('sphere').hidden=mode!=='p';$('space').hidden=mode!=='m';$('exhibit').hidden=mode!=='compare'
 $('pins').hidden=mode!=='p'||!markers
 $('pose').hidden=mode!=='p';$('pan').hidden=mode!=='m'
 $('waiting').hidden=true;loading=false;$('foot').classList.remove('static')
 if(mode!=='p'&&before==='p')tour?.hide()
 if(mode!=='m'&&space){space.hide();dispose=setTimeout(()=>{if(mode!=='m'&&space){space.dispose();space=null}},mobile()?600:35000)}
 driver=null;angle=null
 if(mode==='compare'){
  selected=compare(parts);setTabs()
  document.body.dataset.ready='1';return
 }
 if(mode==='p'){
  selected=panoById[parts[1]]||views[0]
  rail();setTabs();showPoster(selected);pending('正在打开全景…')
  try{
   if(!tour)tour=createTour($('sphere'),$('pins'),s=>{if(mode==='p'&&selected===s)ready()},error)
   driver=tour;tour.exposure(brightness);tour.spin(spinning)
   await tour.show(selected)
  }catch(e){if(id===routeId)error(e)}
 }else{
  selected=models[parts[1]]||atlas[0]
  if(parts[2]==='plaza-round')selected=models.hall
  if(selected.choices){
   angle=selected.choices.find(v=>v.id===parts[2])||selected.choices[0]
  }
  current=angle||selected
  document.body.dataset.dark=String(['corridor','stars','star-night'].includes(current.id))
  document.body.dataset.inside=String(!!(current.extra||current.interior))
  rail();setTabs()
  $('poster').classList.add('ready')
  pending('正在加载三维模型…')
  try{
    if(!space){
      const {createModel}=await import('./space.js')
      if(id!==routeId)return
      space=createModel($('space'),msg)
    }
    driver=space
    space.pan(panning)
    await space.show(current,val=>{if(id===routeId&&val)$('wait-message').textContent='正在加载三维模型 · '+val+'%'})
    if(id!==routeId)return
    space.exposure(brightness);space.spin(spinning);space.shadow($('shadow').checked)
    ready()
  }catch(e){if(id===routeId)error(e)}
 }
}
$('angle').onchange=e=>route('m',selected.id,e.target.value===selected.id?null:e.target.value)
$('index').onclick=index
$('slides').addEventListener('wheel',e=>{
 if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){
  e.preventDefault();const el=e.currentTarget
  el.scrollLeft+=e.deltaY
 }
},{passive:false})
$('prev').onclick=()=>change(-1);$('next').onclick=()=>change(1)
$('plus').onclick=()=>driver?.zoom(.82);$('minus').onclick=()=>driver?.zoom(1/.82)
$('home').onclick=()=>{spinning=false;$('spin').checked=false;driver?.spin(false);driver?.reset()}
$('pose').onclick=()=>{markers=!markers;$('pins').hidden=!markers;$('pose').setAttribute('aria-pressed',String(markers));tour.request()}
$('pan').onclick=()=>{panning=!panning;$('pan').setAttribute('aria-pressed',String(panning));space?.pan(panning)}
$('retry').onclick=navigate
$('fold').onclick=()=>{
 const folded=$('foot').classList.toggle('folded')
 const b=$('fold');b.setAttribute('aria-expanded',String(!folded));b.title=(folded?'展开':'收起')+'地点列表';b.setAttribute('aria-label',b.title)
 if(!folded)scrollActive()
 tour?.request()
}
$('expand').onclick=async()=>{
 if(!document.fullscreenEnabled){document.body.classList.toggle('focus-mode');full();return}
 try{if(document.fullscreenElement)await document.exitFullscreen();else await $('app').requestFullscreen()}catch{document.body.classList.toggle('focus-mode');full()}
}
function full(){
 const isFull=!!document.fullscreenElement||document.body.classList.contains('focus-mode')
 draw($('expand'),isFull?'shrink':'expand')
 $('expand').title=isFull?'退出全屏':'全屏';$('expand').setAttribute('aria-label',$('expand').title)
 driver?.resize();resizePair()
}
document.addEventListener('fullscreenchange',full)
$('about').onclick=()=>{
 const instructions={m:'拖动旋转，滚轮或双指缩放。右键或双指拖动可平移。点击下方缩略图切换机位。',p:'拖动画面环视，滚轮或双指缩放。点画面上的圆点，或者用下方缩略图前往下一处。',compare:'拖动分界线对比两个版本。在画面下方切换版本和地点。各版采用相同机位、焦距与日光。'}
 $('use').textContent=instructions[mode]
 $('snapshot').hidden=$('light-controls').hidden=mode==='compare'
 $('shade-toggle').hidden=mode!=='m'||current?.extra
 const dl=$('download')
 dl.href=mode==='m'?current.file:campusURL
 dl.lastChild.textContent=mode==='m'&&current.extra?'下载场景':'下载模型'
 $('notes').showModal()
}
for(const dlg of $all('dialog')){
 dlg.querySelector('[data-close]').onclick=()=>dlg.close()
 dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}})
}
$('light').oninput=e=>{brightness=+e.target.value;driver?.exposure(brightness)}
$('spin').onchange=e=>{spinning=e.target.checked;driver?.spin(spinning)}
$('shadow').onchange=e=>space?.shadow(e.target.checked)
$('copy').onclick=async()=>{
 const link=location.hash?location.href:location.href.split('#')[0]+'#p/court'
 try{await navigator.clipboard.writeText(link);$('notes').close();msg('链接已复制')}
 catch{window.prompt('复制此处链接',link)}
}
$('snapshot').onclick=()=>{
 $('notes').close()
 if(!driver||loading){msg('请等画面载入后再保存');return}
 try{
  const a=document.createElement('a')
  a.href=driver.capture();a.download='厦外海沧-'+selected.name+(mode==='p'?'.jpg':'.png');a.click()
 }catch{msg('当前画面暂时无法保存')}
}
document.addEventListener('keydown',e=>{
 if($('library').open||$('notes').open||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT/.test(e.target.tagName))return
 const keys={'ArrowLeft':[-1,0],'ArrowRight':[1,0],'ArrowUp':[0,1],'ArrowDown':[0,-1]}
 if(e.key==='Escape'&&document.body.classList.contains('focus-mode')){document.body.classList.remove('focus-mode');full()}
 if(e.key in keys){
   e.preventDefault()
   if(mode==='compare'||e.shiftKey)change(keys[e.key][0]||-keys[e.key][1])
   else driver?.move(...keys[e.key])
 }else if(e.key==='+'||e.key==='=')driver?.zoom(.85)
 else if(e.key==='-')driver?.zoom(1/.85)
 else if(e.key==='0')driver?.reset()
})
window.addEventListener('hashchange',navigate)
window.addEventListener('resize',()=>{clearTimeout(refresh);refresh=setTimeout(()=>{scrollActive();resizePair()},135)})
navigate()
