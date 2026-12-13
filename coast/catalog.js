// Metres east, north, up. The model and the two shooting sets have separate registrations.
export const campusURL = './coast/haicang.glb'
export const views = [
 // ID, label, longitude, latitude, vertical angle, 3D counterpart, visible connections (station, longitude, latitude)
 ['court','教学广场',-54,2,52,'courtyard',[['pool',-25,-18],['dome',-35,17],['corridor',-109,-5],['gate',18,-6],['lane',-73,-11]]],
 ['gate','主校门',-123,10.5,58,'gate',[['court',-124,0],['dome',-91,28]]],
 ['dome','行政楼穹顶',138,-15,53,'tower',[['court',131,-31],['gate',113,-24],['west',-116,6],['class',-162,-18]]],
 ['pool','双环水池',-124,5,60,'pool',[['court',162,9],['gate',47,1],['dome',-51,32],['corridor',-143,6],['class',-94,9]]],
 ['class','日光教室',86,-2,64,'classroom',[['desk',85,-6],['lane',-6,1]]],
 ['desk','讲台回望',-95,-4,62,'classroom',[['class',-95,-7],['lane',-30,0]]],
 ['lane','林荫道',174,-1,63,'avenue',[['baskets',-159,-3],['court',75,5],['class',14,2]]],
 ['baskets','篮球场',-47,3,64,'baskets',[['arch',-118,7],['lane',80,1],['class',106,9]]],
 ['field','田径场',79.2,3,46,'sports',[['arch',79,-3],['gold',179,4],['west',-47,29]]],
 ['arch','主席台',84,7,58,'stand',[['field',-101,-4],['baskets',70,-1],['dome',68,12],['gold',-171,4]]],
 ['gold','体育馆',30.4,16.7,59,'gym',[['field',-10,1],['air',66,11]]],
 ['west','校园上空',94,-20,56,'overview',[['field',121,-55],['dome',74,-9],['baskets',85,-33],['gold',162,-20],['air',123,-13]]],
 ['air','四翼庭院',57,-38,61,'gardens',[['field',-58,-55],['dome',49,-24],['class',52,-49],['gold',-154,-44],['arch',-20,-60]]],
 ['corridor','南翼晚廊',-3,4,57,'corridor',[['star',-154,-5],['dome',0,16],['court',-14,-9]]],
 ['star','星灯教室',188,-28,64,'stars',[['corridor',3,-3]]]
].map(([id,name,yaw,pitch,fov,model,links])=>({id,name,yaw,pitch,fov,model,links}))
export const panoById = Object.fromEntries(views.map(x=>[x.id,x]))
export const comparisons = [
 ['eastcourt','教学广场','court'],['inside','主校门','gate'],['motto','校训墙','pool'],['oval','操场主席台','arch'],['gymwide','体育馆','gold'],['overview','校园鸟瞰','west']
].map(([id,name,pano])=>({id,name,pano}))
export const editions=[
 ['origin','校园初模','10.25'],['details','立面细化','10.25'],['photo','实拍校正','10.29'],['sport','运动区重建','11.19'],['plaza','校门与广场','11.20'],['city','电影版校园','12.13']
].map(([id,name,date])=>({id,name,date}))
// Positions are stored in the same XYZ convention as Blender. Fields of view are vertical angles on a wide viewport.
export const atlas=[
 ['overview','全校鸟瞰',[354,332,305],[33,36,-20],40.2,'west'],
 ['gate','主校门',[158.7,122.7,2.05],[144,112.4,5.8],60,'gate'],
 ['courtyard','教学广场',[127.12,55.30,14.91],[82,88,16.4],51,'court'],
 ['tower','行政楼',[124,64,26],[81,121,23],48,'dome'],
 ['pool','双环水池',[128,106,9],[106,88,2.1],40,'pool'],
 ['avenue','林荫道',[-31,62.4,27],[15,67.2,9],46,'lane'],
 ['gardens','四翼庭院',[-64,-23,94],[21,59,7],49,'air'],
 ['hall','圆厅',[136,101,17],[162,66.5,4.5],49,'court'],
 ['clock','钟楼',[-18.7,35,22.2],[2,22.2,16.2],45,'air'],
 ['baskets','篮球场',[-67,14,21],[-57,60,1],48,'baskets'],
 ['sports','田径场',[-275,168,159],[-121,32,0],48,'field'],
 ['stand','主席台',[-142,33.5,2.65],[-90,43,6.4],37,'arch'],
 ['gym','体育馆',[-145,-159,1.85],[-114,-106,19],62,'gold'],
 ['classroom','日光教室',[1.26,43.76,8.98],[7.7,44.23,9.02],61,'class'],
 ['corridor','南翼晚廊',[84.46,44.80,13.09],[81,121,20],58,'corridor'],
 ['stars','星灯教室',[84.47,42.91,12.63],[84.26,42.01,12.28],62,'star'],
 ['plan','校园平面',[0,0,610],[0,0,0],41.3,'air']
].map(([id,name,eye,target,fov,pano])=>({id,name,eye,target,fov,pano,file:campusURL}))
export const byId=Object.fromEntries(atlas.map(m=>[m.id,m]))
export const xyz=([x,y,z])=>[x,-z,y]
export function viewAngle(s,aspect){
 const baseline=s.fov
 return Math.min(89,Math.max(28,baseline+(aspect<1?17:aspect<1.35?7:0)-(aspect>2.1?4:0)))
}
export function initial(s,aspect){
 const portrait=aspect<.95
 return {yaw:portrait?({court:-46,gate:-125,pool:-115,dome:138,field:79.2,star:181}[s.id]??s.yaw):s.yaw,pitch:s.pitch,fov:viewAngle(s,aspect)}
}
export function basis(yaw,pitch){
 const rad=Math.PI/180,θ=yaw*rad,φ=pitch*rad,c=Math.cos(θ),s=Math.sin(θ),h=Math.cos(φ),v=Math.sin(φ)
 return [[s*h,c*h,v],[c,-s,0],[-s*v,-c*v,h]]
}
