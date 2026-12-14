import {comparisons,editions} from './catalog.js?v=1214'
const $=id=>document.getElementById(id)
let current
const clean=(id,fallback)=>editions.find(v=>v.id===id)||editions.at(fallback)
const photo=(shot,ed)=>'./coast/history/'+ed+'-'+shot+'.webp'
const dest=(k,a,b)=>'#compare/'+k+'/'+a+'/'+b
const sel=($el,items)=>$el.replaceChildren(...items.map(({id,name})=>new Option(name,id)))
const later=$('later'),earlier=$('earlier'),range=$('ratio'),holder=$('compare-place')
export function resizePair(){
 if(!current||$('exhibit').hidden)return
 const w=Math.floor(Math.min(holder.clientWidth,holder.clientHeight*5/3))
 $('pair').style.width=w+'px';$('pair').style.height=(w*.6)+'px'
 $('choose-editions').style.width=w+'px'
}
new ResizeObserver(resizePair).observe(holder)
sel($('before'),editions);sel($('after'),editions)
function divide(n){
 const val=Math.max(0,Math.min(100,n));range.value=val
 $('pair').style.setProperty('--share',val+'%')
 range.setAttribute('aria-valuetext','左侧 '+Math.round(val)+'%')
}
range.oninput=()=>divide(+range.value)
range.ondblclick=()=>divide(50)
function eventX(e){let b=range.getBoundingClientRect();return (e.clientX-b.x)*100/b.width}
range.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();range.focus({preventScroll:true});range.setPointerCapture(e.pointerId);divide(eventX(e))}
range.onpointermove=e=>{if(range.hasPointerCapture(e.pointerId))divide(eventX(e))}
function change(left,right,side){
 if(left===right){if(side==='before')right=current.a.id;else left=current.b.id}
 location.hash=dest(current.place.id,left,right)
}
$('before').onchange=e=>change(e.target.value,current.b.id,'before')
$('after').onchange=e=>change(current.a.id,e.target.value,'after')
$('swap').onclick=()=>change(current.b.id,current.a.id)
export function slide(dir){
 const {place,a,b}=current
 const next=comparisons[(comparisons.indexOf(place)+dir+comparisons.length)%comparisons.length]
 location.hash=dest(next.id,a.id,b.id)
}
export function compare(parts){
 let place=comparisons.find(s=>s.id===parts[1])||comparisons[0]
 let a=clean(parts[2],0),b=clean(parts[3],-1)
 if(a===b)b=editions[a===editions.at(-1)?0:editions.length-1]
 current={place,a,b}
 $('subject').textContent=place.name
 document.title=place.name+' · 模型演进 · 厦外海沧'
 $('before').value=a.id;$('after').value=b.id
 $('before-date').textContent=a.date;$('after-date').textContent=b.date
 for(const [node,v] of [[earlier,a],[later,b]]){
   node.src=photo(place.id,v.id)
   node.alt=place.name+'，'+v.date+' '+v.name
 }
 $('landmarks').replaceChildren(...comparisons.map(c=>{
    let item=document.createElement('a'),thumb=new Image()
    item.href=dest(c.id,a.id,b.id)
    thumb.src='./coast/thumbs/'+c.pano+'.webp';thumb.alt=''
    if(c===place)item.setAttribute('aria-current','true')
    item.append(thumb,document.createTextNode(c.name));return item
 }))
 if(+range.value<3||+range.value>97)divide(50);else divide(+range.value)
 resizePair()
 return place
}
