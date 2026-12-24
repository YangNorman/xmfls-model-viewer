const film=document.getElementById('film'),start=document.getElementById('start'),screen_=document.querySelector('.screen')
// seconds into the film, still, name, station in the panorama tour
const places=[
 [5.4,'gate','主校门','gate'],
 [10.7,'pool','双环水池','pool'],
 [16.6,'motto','进德修业','sage'],
 [21.4,'class','日光教室','class'],
 [30.1,'baskets','篮球场','baskets'],
 [32.1,'ball','田径场','track'],
 [37.4,'stand','主席台','grandstand'],
 [40.1,'dome','行政楼穹顶','dome'],
 [53.4,'star','星灯教室','star']
]
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
function play(at){
 screen_.classList.add('on');film.controls=true
 const go=()=>{if(at!==undefined)film.currentTime=at}
 if(film.readyState>=1)go();else film.addEventListener('loadedmetadata',go,{once:true})
 film.play().catch(()=>{})
}
start.addEventListener('click',()=>{play();film.focus()})
film.addEventListener('ended',()=>{screen_.classList.remove('on');film.controls=false;film.load()})
document.getElementById('places').append(...places.map(([at,still,name,station])=>{
 const li=document.createElement('li'),b=document.createElement('button'),img=new Image(1280,720),t=document.createElement('span'),a=document.createElement('a')
 img.loading='lazy';img.alt='';img.src='./stills/'+still+'.webp';t.textContent=clock(at)
 b.append(img,t);b.setAttribute('aria-label','从 '+clock(at)+' 播放，'+name)
 b.addEventListener('click',()=>{document.getElementById('play').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});play(at)})
 a.href='../#p/'+station;a.textContent=name
 li.append(b,a);return li
}))
const ratio=document.getElementById('ratio'),pair=document.getElementById('pair')
ratio.addEventListener('input',()=>pair.style.setProperty('--share',ratio.value+'%'))
