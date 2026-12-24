// Local east/north/up metres. Angles in degrees, clockwise from north.
export const views=[
 ["court","教学广场","校门与广场",-54,2,52,"courtyard",[127.12,55.3,14.91],51,[["pool",-25,-18],["dome",-35,17],["sage",-44,-7],["star",-109,-5],["gate",18,-6],["lane",-73,-11]]],
 ["gate","主校门","校门与广场",-123,10.5,58,"gate",[158.7,122.7,2.05],17,[["court",-124,0],["dome",-91,28]]],
 ["pool","双环水池","校门与广场",-124,5,60,"pool",[118,94.5,3.3],30,[["court",162,9],["gate",47,1],["dome",-50,32],["sage",-84,0],["clocktower",-125,3]]],
 ["sage","孔子园","校门与广场",-112,14.5,59,"courtyard",[91.0,98.8,1.86],7,[["dome",-21,32],["pool",116,-3]]],
 ["dome","行政楼穹顶","校门与广场",138,-15,53,"tower",[41.7,166.15,53.99],48,[["court",131,-31],["gate",113,-24],["west",-116,6],["class",-162,-18]]],
 ["clocktower","钟楼","教学区",122,-13,52,"clock",[-18.7,35,22.2],24,[["faces",90,-7],["class",73,-25],["track",-97,-8],["west",-83,22]]],
 ["faces","棕榈庭院","教学区",-102,-5,56,"gardens",[43.4,36.928,16.75],40,[["clocktower",-110,5],["class",-78,-6],["lane",-72,-14]]],
 ["class","日光教室","教学区",86,-2,64,"classroom",[1.2601,43.7564,8.984],6,[["faces",-27,-1],["lane",54,0],["clocktower",145,-4]]],
 ["star","星灯教室","教学区",188,-28,64,"stars",[84.1114,42.6447,12.7993],1.58,[["court",40,1],["dome",1,16]]],
 ["lane","林荫道","教学区",174,-1,63,"avenue",[-40.3,63.3,2.7],37,[["baskets",-159,-3],["class",112,3],["clocktower",141,10]]],
 ["baskets","篮球场","运动场",-47,3,64,"baskets",[-58,60,2.02],30,[["grandstand",-118,7],["lane",80,1],["class",106,9]]],
 ["track","田径场","运动场",175,-1,55,"sports",[-180.6794,67.8347,1.57],50,[["gold",171,0],["grandstand",106,4]]],
 ["grandstand","主席台","运动场",79,15,70,"stand",[-100.6022,41.371,1.83],15,[["track",-110,-2],["baskets",55,3],["gymnorth",-164,2]]],
 ["gymnorth","升旗台","运动场",171,14,64,"gym",[-117.5539,-39.7176,3.5879],38,[["gold",174,15],["track",-37,0],["west",-29,28]]],
 ["gold","体育馆","运动场",30.4,16.7,59,"gym",[-144.85,-158.21,1.58],58,[["gymnorth",27,2],["track",-10,1]]],
 ["west","校园鸟瞰","校园上空",94,-20,56,"overview",[-161.91,51.649,80.238],145,[["track",121,-55],["dome",74,-9],["baskets",85,-33],["gold",162,-20]]],
].map(([id,name,area,yaw,pitch,fov,model,eye,distance,links])=>({id,name,area,yaw,pitch,fov,model,eye,distance,links}))
// Places that were folded into a neighbour; old links still open.
export const moved={"door":"gate","lawn":"court","home":"court","towers":"dome","shade":"sage","arches":"court","corridor":"court","between":"faces","hills":"west","air":"west","skyline":"west","youth":"west","balcony":"class","window":"class","desk":"class","frontcourt":"baskets","field":"track","arch":"grandstand","onstage":"grandstand","lantern":"star"}
