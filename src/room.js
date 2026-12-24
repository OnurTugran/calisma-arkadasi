// His room: the picture in Odam and the inside of the house on the desktop (house.js). 128x72; what he owns is in s.items.
// The floor starts at row 49, his feet stand on row 58; the house shows rows 0-58 and its eaves hide rows 0-2.
const K="#462f3f",CREAM="#ffe3a1",PAPER="#fff3d6",CORAL="#ec7565",MINT="#62bd83";
const WOOD=["#5f3440","#8f5142","#b56a4a","#d89063"]; // shade to light
const PAL={k:K,w:PAPER,c:CREAM,
  o:"#f4a654",O:"#d27a43",l:"#ffc27a",p:"#ff9d94", // cat
  d:WOOD[0],b:WOOD[1],B:WOOD[2],h:WOOD[3],
  g:MINT,G:"#3d8a6a",L:"#9fdc8f", // leaves
  y:"#c99a55",Y:"#e3bd70",n:"#8d6440", // wilted leaves
  r:"#de7545",R:"#b4523d",s:"#f59a62", // terracotta
  t:"#e8a04c",T:"#c4703a",u:"#ffc772", // guitar
  m:CORAL,M:"#bd4f55",P:"#ffa092",
};

const CAT=[
  "..k.....k..",
  ".klk...klk.",
  ".kpokkkopk.",
  "klooooooook",
  "klooooooook",
  "kookooookok",
  "koowwpwwook",
  ".kowwwwwok.",
  ".kloowwoOk.",
  "kloowwwwoOk",
  "kloowwwwoOk",
  "kowwkOkwwOk",
  ".kkkkkkkkk.",
];
const TAIL=[
  [".......",".......",".......",".......","....kk.","...kook","...kOOk",".kkkook","kooooOk","kkkkkk."],
  [".......",".......","...kk..","..kllk.","..kook.","...kOOk","...kook",".kkkook","kooooOk","kkkkkk."],
];
const GUITAR=[
  ".........kkk.",
  "........kbbhk",
  "........wbbbw",
  "........kbbbk",
  "........kbhk.",
  "........kbhk.",
  "........kcck.",
  "........kbhk.",
  "........kbhk.",
  "........kcck.",
  "........kbhk.",
  ".......kbhk..",
  ".......kcck..",
  "...kkk.kbhk..",
  "..kuuukkbhkk.",
  ".kuutttkbhttk",
  ".kuttttkbhtTk",
  ".kuttttkbhTTk",
  "..kutttttttk.",
  "..kuttkkkTTk.",
  ".kuutkdddkTTk",
  "kuuttkdddktTk",
  "kuutttkkkttTk",
  "kuttttttttTTk",
  "kuttkbbbkttTk",
  "kuttttttttTTk",
  ".kTTtttTTTTk.",
  "..kkTTTTTkk..",
  "....kkkkk....",
];
const PLANT=[
  "......kk.......",
  ".....kLgk......",
  "..kk.kLgk..kk..",
  ".kLLkkggk.kLGk.",
  ".kLggkkGkkLgGk.",
  "..kggGkGkLggk..",
  "kkk.kGGGkgGGk..",
  "kLgkkkGGkkkkkk.",
  ".kgggkkGkLgggk.",
  "..kGGGkGkggGGGk",
  "...kkkkGkkkkkk.",
  "......kGk......",
];
const WILTED=[ // drawn over the pot: the leaves hang past its rim
  ".................",
  ".......k.........",
  "......kYk........",
  "....kkkYkkk......",
  "..kkYYknkYYYkk...",
  ".kYYYykkkyyYYYk..",
  "kYYyk.kkk.kyYYyk.",
  "kYYk........kYYk.",
  "kYynk......knyyk.",
  "kynk........knnk.",
  ".kk..........kk..",
];
const FALLEN=[
  ".kkk..",
  "kYynnk",
  ".kkk..",
];
const POT=[
  "kkkkkkkkkkk",
  "ksssssssrRk",
  "kkkkkkkkkkk",
  ".ksrrrrrRk.",
  ".kswrrwrRk.",
  ".ksrwwrrRk.",
  "..ksrrrRk..",
  "..kkkkkkk..",
];
const MUG=[
  ".kkkkk...",
  "kbbbbbk..",
  "kwwwwwkk.",
  "kwwwwwk.k",
  "kmmmmmk.k",
  "kwwwwwkk.",
  ".kkkkk...",
];
const PENS=[
  ".m...g.",
  ".km.kgk",
  "..kmkg.",
  ".kkkkk.",
  ".kwcck.",
  ".kwcck.",
  ".kkkkk.",
];
const SPROUT=[
  ".LL.gg.",
  "..Lgg..",
  "...G...",
  "kkkkkkk",
  "kssrrRk",
  ".ksrRk.",
  ".kkkkk.",
];

let cache=null,cacheKey="",c=null,dim=false;

// Night for the parts that move: the still picture gets one blue wash, these have to match it.
function tone(col){
  if(!dim||col.length!==7)return col;
  const n=parseInt(col.slice(1),16),f=(v,t)=>Math.round(v*.7+t*.3);
  return `rgb(${f(n>>16,30)},${f(n>>8&255,30)},${f(n&255,84)})`;
}
function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function box(x,y,w,h,fill,edge=K){r(x+1,y,w-2,h,edge);r(x,y+1,w,h-2,edge);r(x+1,y+1,w-2,h-2,fill)}
function oval(cx,cy,rx,ry,col){
  c.fillStyle=col;
  for(let dy=-ry;dy<=ry;dy++){const w=Math.round(rx*Math.sqrt(1-(dy/(ry+.5))**2));c.fillRect(cx-w,cy+dy,2*w+1,1)}
}
function sprite(x,y,rows,move=false){
  rows.forEach((row,j)=>{for(let i=0,n;i<row.length;i=n){
    for(n=i+1;row[n]===row[i];n++);
    if(row[i]!==".")r(x+i,y+j,n-i,1,move?tone(PAL[row[i]]):PAL[row[i]]);
  }});
}
const shadow=(x,y,w)=>{r(x+2,y-1,w-4,1,"#2a142430");r(x,y,w,2,"#2a142440");r(x+2,y+2,w-4,1,"#2a142426")};

function wall(night){
  const [base,stripe,motif,leaf]=night?["#6668a6","#5e609c","#8587c0","#56589a"]:["#efbb89","#e9b07f","#fbd5a6","#d9966f"];
  r(0,0,128,49,base);
  for(let x=2;x<128;x+=12){r(x,0,5,49,stripe);r(x+8,0,1,49,stripe)}
  for(let y=6,row=0;y<42;y+=9,row++)for(let x=4+(row%2)*6;x<128;x+=12){
    r(x,y-1,1,1,motif);r(x-1,y,3,1,motif);r(x,y+1,1,1,motif);r(x,y,1,1,leaf);r(x,y+2,1,1,leaf);
  }
  r(0,0,128,3,"#3a1c3022");
  // skirting board
  r(0,44,128,1,K);r(0,45,128,1,PAPER);r(0,46,128,2,"#f0d3a4");r(0,48,128,1,"#c99c7c");r(0,49,128,1,K);
}

function floor(){
  r(0,50,128,22,WOOD[2]);
  const ends=[50,54,59,65,72]; // planks get wider towards us
  for(let i=0;i<4;i++){
    const y=ends[i],h=ends[i+1]-y;
    for(let x=-((i*17)%31),n=0;x<128;x+=31,n++){
      if((n+i)%3===0)r(x,y,31,h,"#a85f46");
      if((n+i)%3===1)r(x,y,31,h,"#bd724f");
      r(x,y,1,h-1,WOOD[1]);r(x+1,y,1,h-1,WOOD[3]);
      r(x+6+(n*7)%9,y+1+(h>>1),7,1,"#8f514270");r(x+19,y+1,4,1,"#d8906380");
    }
    r(0,y,128,1,"#d89063a0");r(0,y+h-1,128,1,WOOD[1]);
  }
  r(0,50,128,2,"#3a1c3040"); // under the skirting
}

function rug(){
  const row=(y,x,w,col)=>r(x,y,w,1,col);
  for(let y=53;y<=64;y++){
    const inset=y===53||y===64?2:y===54||y===63?1:0,x=19+inset,w=90-2*inset;
    row(y,x-1,w+2,K);row(y,x,w,y<55||y>62?"#a8434f":y===55||y===62?CREAM:"#cf6258");
    if(y>55&&y<62){row(y,x+2,1,CREAM);row(y,x+w-3,1,CREAM)}
  }
  row(52,21,86,K);row(65,21,86,K);row(66,22,84,"#2a142440");
  for(let x=27;x<102;x+=12){ // woven diamonds
    for(const [dy,half] of [[56,0],[57,1],[58,3],[59,3],[60,1],[61,0]])row(dy,x-half,2*half+1,"#e98a6f");
    r(x-1,58,3,2,CREAM);r(x+6,58,1,2,"#3f8f86");
  }
  for(let x=22;x<106;x+=3){r(x,54,1,1,"#e98a6f");r(x,63,1,1,"#e98a6f")}
  for(let y=54;y<64;y+=2){r(15,y,3,1,CREAM);r(110,y,3,1,CREAM)}
}

function frame(x,y,w,h){
  r(x+2,y+h,w-1,1,"#2a142430");r(x+w,y+2,1,h-2,"#2a142430");
  box(x,y,w,h,WOOD[2]);r(x+1,y+1,w-2,1,WOOD[3]);r(x+2,y+2,w-4,h-4,WOOD[0]);r(x+3,y+3,w-6,h-6,"#a9dbe4");
}
function smallPicture(){ // a heart on cream
  r(34,7,1,2,K);frame(29,8,11,12);r(32,11,5,6,PAPER);
  r(32,12,2,2,CORAL);r(35,12,2,2,CORAL);r(32,13,5,1,CORAL);r(33,14,3,1,CORAL);r(34,15,1,1,CORAL);
}
function bigPicture(){ // hills and a sun, where the window will be
  r(63,6,1,3,K);r(58,8,11,1,"#8f514280");frame(49,9,29,21);
  r(65,13,4,4,CREAM);r(66,12,2,6,CREAM);
  for(let x=52;x<75;x++){const a=Math.round(20+2*Math.sin(x/3.5)),b=Math.round(23+2*Math.sin(x/4+3));r(x,a,1,27-a,"#8cc9a0");r(x,b,1,27-b,"#4f9b79")}
  r(54,13,5,1,PAPER);r(55,12,3,1,PAPER);
}

function windowPane(night,season){
  r(46,6,36,28,"#2a142430"); // its shade on the wall
  box(45,5,36,27,PAPER);
  const x0=47,y0=7,w=32,h=23;
  if(night){
    r(x0,y0,w,h,"#222e5e");r(x0,y0+9,w,h-9,"#2c3a70");r(x0,y0+15,w,h-15,"#3b4a80");
    r(68,10,5,7,CREAM);r(67,11,7,5,CREAM);r(70,10,4,5,"#222e5e");r(71,11,4,3,"#222e5e");
  }else{
    r(x0,y0,w,h,"#80cbe3");r(x0,y0+11,w,h-11,"#a6deea");r(x0,y0+17,w,h-17,"#cdeef0");
    if(season===2){r(68,10,6,6,CREAM);r(69,9,4,8,CREAM);r(67,11,8,4,CREAM);r(69,11,3,3,PAPER)}
    else{r(68,10,5,5,CREAM);r(69,9,3,7,CREAM)}
    r(51,11,8,2,"#fff");r(53,10,4,1,"#fff");r(66,18,7,1,"#fff");r(68,17,3,1,"#fff");
  }
  const [far,near,crown,crownLight]=[
    ["#c5ddf0","#eef7ff","#3f7470","#9cc7cc"], // winter
    ["#8fd39b",MINT,"#f59fb8","#ffd0dc"],       // spring
    ["#59aa78","#318b62","#2f7a54",MINT],       // summer
    ["#e0a05a","#c4673f","#d87141","#f4b04c"],  // autumn
  ][season];
  for(let x=x0;x<x0+w;x++){
    const a=Math.round(22+2.4*Math.sin((x-x0)/5+1)),b=Math.round(26+2*Math.sin((x-x0)/4+4));
    r(x,a,1,y0+h-a,far);r(x,b,1,y0+h-b,near);
  }
  r(53,20,2,8,WOOD[0]);
  if(season===0){[1,2,3,2,3,4,5].forEach((half,i)=>{r(54-half,20+i,2*half,1,crown);if(i===0||i===3)r(54-half,20+i,2*half,1,crownLight)})}
  else{r(51,16,6,7,crown);r(50,17,8,5,crown);r(52,15,4,1,crown);r(51,17,3,2,crownLight);r(55,20,2,1,crownLight)}
  if(season===1||season===2)for(const [x,y,col] of [[60,28,CREAM],[66,27,"#ff9d94"],[71,28,PAPER],[76,27,CREAM]])r(x,y,1,1,col);
  if(night)r(x0,15,w,15,"#10163a99");
  r(x0,y0,w,1,K);r(x0,y0,1,h,K);r(x0+1,y0+1,w-1,1,"#2a142440");
  r(62,7,2,23,PAPER);r(x0,18,w,2,PAPER);r(64,7,1,23,"#2a142440");r(x0,20,w,1,"#2a142430");
  if(!night)for(const [x,y] of [[50,9],[66,22]]){r(x+3,y,1,2,"#ffffff90");r(x+2,y+2,1,2,"#ffffff90");r(x+1,y+4,1,2,"#ffffff90")}
  // sill
  box(43,30,40,4,WOOD[2]);r(44,31,38,1,WOOD[3]);r(45,34,36,1,"#2a142438");
  // rod and curtains, tied back
  r(38,3,50,1,WOOD[0]);r(38,4,50,1,K);r(37,2,2,4,K);r(87,2,2,4,K);
  for(const [x,dir] of [[40,1],[86,-1]]){
    const strip=(y,n,dx,col)=>r(dir>0?x+dx:x-dx-n+1,y,n,1,col);
    for(let y=5;y<39;y++){
      const n=y<19?9-Math.floor((y-5)/4):y<23?4:Math.min(8,5+Math.floor((y-23)/4));
      strip(y,n+1,0,K);strip(y,n,0,"#e8776b");strip(y,1,1,PAL.P);strip(y,1,n-2,PAL.M);if(n>5)strip(y,1,4,PAL.M);
    }
    strip(39,9,0,K);strip(20,5,0,CREAM);strip(21,5,0,"#d9a455");
    for(let n=1;n<8;n+=3)strip(5,1,n,CREAM);
  }
}

function sunPool(){
  for(let y=50;y<68;y++){
    const x=Math.round(52-(y-50)*.9),a=y<52||y>65?"#ffe9a018":"#ffe9a030";
    r(x,y,13,1,a);r(x+16,y,13,1,a);
  }
}

function bookcase(){
  shadow(2,53,27);
  box(3,12,24,42,WOOD[1]);r(4,13,22,2,WOOD[3]);r(4,15,1,37,WOOD[2]);r(25,15,1,37,WOOD[2]);r(26,13,1,40,WOOD[0]);
  const books=[CORAL,MINT,CREAM,"#5f8fc4","#b98ad0",PAPER,"#e0893f"];
  let n=2;
  for(const floorY of [26,38,50]){
    r(5,floorY-10,20,10,WOOD[0]);r(5,floorY-10,20,2,"#3d2234");
    r(5,floorY,20,1,WOOD[3]);r(5,floorY+1,20,1,K);
    const end=floorY===26?18:floorY===38?24:17;
    for(let x=5;x<end;n++){
      const w=2+(n*5)%2,h=6+(n*3)%4,col=books[(n*3)%books.length];
      r(x,floorY-h,w,h,col);r(x,floorY-h,w,1,"#ffffff60");r(x+w-1,floorY-h,1,h,"#2a142445");
      r(x,floorY-h+2,w,1,n%2?"#fff3d6b0":"#46304080");x+=w;
    }
  }
  // ornaments: a round vase with a sprig, a tiny globe, a leaning book and a box
  r(21,21,3,5,"#7cc4c9");r(20,22,5,3,"#7cc4c9");r(21,22,1,2,"#d8f4f0");r(22,18,1,3,"#3d8a6a");r(21,18,1,1,"#9fdc8f");r(23,17,1,2,"#9fdc8f");
  for(let i=0;i<7;i++)r(19+Math.floor(i/3),43+i,3,1,"#5f8fc4");
  r(6,13,1,1,CREAM);r(19,49,5,1,WOOD[3]);
  // on top of it
  r(6,9,6,3,K);r(7,10,4,2,"#b98ad0");r(17,5,7,7,K);r(18,6,5,5,"#7cc4c9");r(18,7,2,2,MINT);r(21,9,2,2,MINT);
  r(3,53,3,2,K);r(24,53,3,2,K);
}

function floorShade(lit){
  for(let i=0;i<9;i++){const half=4+Math.floor(i*.7);r(14-half-1,13+i,2*half+2,1,K);r(14-half,13+i,2*half,1,lit?"#ffe27e":CREAM);r(14-half,13+i,2,1,PAPER);r(14+half-2,13+i,2,1,lit?"#ffbe55":"#e8b866");if(lit&&i>1)r(17-half,13+i,2*half-6,1,"#fff6c4")}
  r(9,12,10,1,K);r(5,22,18,1,K);r(7,20,14,1,CORAL);
}
function floorLamp(){ // until there is a bookcase
  shadow(6,54,17);
  r(13,22,2,31,K);r(14,24,1,28,WOOD[2]);r(9,52,10,3,K);r(10,52,8,1,WOOD[3]);
  floorShade();r(18,23,1,4,K);r(17,27,3,2,CREAM);
}

function plant(wilted){
  shadow(25,56,15);
  if(!wilted)sprite(25,37,PLANT);
  sprite(27,48,POT);
  if(wilted){sprite(24,42,WILTED);sprite(39,55,FALLEN)}
}

function desk(){
  shadow(79,56,46);
  for(const x of [81,120]){r(x,45,4,13,K);r(x+1,45,2,12,WOOD[1]);r(x+1,45,1,12,WOOD[2])}
  r(84,45,36,3,K);r(84,45,36,2,WOOD[0]);
  box(78,41,49,5,WOOD[2]);r(79,42,47,1,WOOD[3]);r(79,44,47,1,WOOD[1]);
  r(79,46,47,1,"#2a142440");
}

function deskShade(lit){
  const [body,shine,side]=lit?["#ffe27e","#fff6c4","#ffbe55"]:["#6fbfae","#b4e6d6","#4a938c"];
  for(let i=0;i<6;i++){const half=2+Math.floor(i/2);r(84-half-1,28+i,2*half+2,1,K);r(84-half,28+i,2*half,1,body);r(84-half,28+i,1,1,shine);r(84+half-2,28+i,2,1,side)}
  r(82,27,4,1,K);r(80,34,8,1,lit?PAPER:CREAM);if(lit)r(82,30,3,3,shine);
}
function deskLamp(){
  r(79,39,8,2,K);r(80,39,6,1,"#5f9e96");
  r(82,34,1,5,K);r(83,33,1,2,K);
  deskShade();
}

function monitor(){
  r(101,39,8,2,K);r(103,37,4,3,K);
  box(95,23,20,15,"#6a5a72");r(96,24,18,1,"#9484a0");r(97,25,16,10,K);
}

function shelfAquarium(){
  r(98,28,26,1,"#2a142430");
  box(96,25,30,3,WOOD[2]);r(97,26,28,1,WOOD[3]);
  for(const x of [99,121]){r(x,28,2,4,K);r(x+(x<110?2:-2),28,2,2,K)}
  box(97,7,28,19,"#4199b6");
  r(99,6,24,3,K);r(100,7,22,1,"#8a7a92");
  r(98,9,26,3,"#6fbfd4");r(98,11,26,1,"#cdeef0");r(98,20,26,5,"#347f9e");
  r(98,22,26,3,"#e8c27e");for(let i=99;i<123;i+=4){r(i,23,2,1,"#c99a55");r(i+2,22,1,1,PAPER)}
  r(114,20,6,3,K);r(115,19,4,1,K);r(115,20,4,2,"#9a8a94"); // a rock
  r(99,10,1,10,"#ffffff45");r(101,10,1,3,"#ffffff45");
}

function mirrorBall(){
  r(90,0,1,5,K);r(89,4,3,2,K);
  oval(90,10,5,5,K);oval(90,10,4,4,"#8796bd");
  for(let y=6;y<15;y+=2)for(let x=86;x<95;x+=2)if((x-90)**2+(y-10)**2<17)r(x,y,1,1,(x+y)%4?"#aebbdd":"#6a769f");
  r(87,8,2,1,"#fff");r(88,7,1,2,"#fff");
}

function cushion(x){
  oval(x+19,59,20,3,"#2a142430");
  r(x+3,53,32,1,K);r(x+1,54,36,6,K);r(x+3,60,32,1,K);
  r(x+3,54,32,6,"#ab6889");r(x+2,55,34,4,"#ab6889");r(x+4,54,30,2,"#cb89a4");r(x+3,58,32,2,"#85507a");
  for(let i=x+8;i<x+34;i+=8)r(i,57,2,1,CREAM);
}

// Night: a blue wash, except in flat warm rings around the lamps and in what shines by itself (the tank's water).
function nightfall(has){
  const lamps=[[84,35,32,27]];if(!has("Kitaplık"))lamps.push([14,19,24,24]);
  const water=(x,y)=>has("Akvaryum")&&x>=98&&x<124&&y>=9&&y<25&&!(has("Bilgisayar")&&x>=95&&x<115&&y>=23);
  const glass=(x,y)=>has("Pencere")&&x>=47&&x<79&&y>=7&&y<30;
  for(let y=0;y<72;y++)for(let x=0;x<128;x++){
    if(water(x,y))continue;
    const d=glass(x,y)?1:Math.min(...lamps.map(([lx,ly,rx,ry])=>Math.hypot((x-lx)/rx,(y-ly)/ry)));
    const wall=y<44;
    r(x,y,1,1,d<.4?(wall?"#ffc0668c":"#ffb45c30"):d<.68?(wall?"#f7a26252":"#ff9c4820"):d<1?(wall?"#c4708038":"#5a243018"):"#141a4a55");
  }
}

function still(has,night,season,wilted){
  wall(night);floor();rug();
  if(!night&&has("Pencere"))sunPool();
  smallPicture();
  has("Pencere")?windowPane(night,season):bigPicture();
  has("Kitaplık")?bookcase():floorLamp();
  if(has("Akvaryum"))shelfAquarium();
  else{ // a plain shelf with little things
    box(99,18,24,3,WOOD[2]);r(100,19,22,1,WOOD[3]);r(102,21,2,3,K);r(118,21,2,3,K);
    box(102,10,4,9,CORAL);box(105,9,4,10,MINT);box(108,11,4,8,CREAM);
    box(115,13,6,6,"#7cc4c9");r(117,9,1,4,"#3d8a6a");r(115,9,2,2,"#9fdc8f");r(118,8,2,2,MINT);
  }
  if(has("Disko topu"))mirrorBall();
  desk();deskLamp();
  if(has("Bilgisayar"))monitor();
  else{r(96,39,18,2,K);r(97,39,16,1,PAPER);r(98,37,14,2,K);r(99,37,12,1,MINT);r(100,35,10,2,K);r(101,35,8,1,CORAL)} // a pile of books
  if(!has("Guitar")&&!has("Gitar"))sprite(116,34,PENS);
  if(has("Çiçek"))plant(wilted);
  if(has("Kedi")){shadow(91,57,19);sprite(93,45,CAT)}
  if(has("Gitar")){shadow(111,57,15);sprite(113,29,GUITAR)}
  if(has("Kahve"))sprite(89,35,MUG);
  if(night){
    nightfall(has);
    deskShade(true);if(!has("Kitaplık"))floorShade(true);
    if(has("Pencere")){r(68,11,4,5,"#ffe3a170");r(70,11,2,4,"#222e5e")}
  }
}

export function room(canvas,pet,s,now,working,ratio=1){
  const ctx=canvas.getContext("2d"), date=new Date(), hr=date.getHours(), night=hr>=20||hr<6;
  const has=id=>s.items.includes(id), season=Math.floor(((date.getMonth()+1)%12)/3);
  const wilted=!!s.history.length && Date.now()-s.history.at(-1).end>3*86400000;
  const key=[...s.items,night,season,wilted].join();
  if(key!==cacheKey){
    cache??=document.createElement("canvas");cache.width=128;cache.height=72;
    c=cache.getContext("2d");still(has,night,season,wilted);cacheKey=key;
  }
  c=ctx;c.imageSmoothingEnabled=false;c.drawImage(cache,0,0);
  dim=night;
  const tick=ms=>Math.floor(now/ms);
  if(has("Pencere")){
    const glass=(x,y,col)=>{if(x!==62&&x!==63&&y!==18&&y!==19)r(x,y,1,1,col)}; // behind the bars
    if(night)[[50,10],[57,13],[60,9],[66,15],[74,9],[76,20],[53,8]].forEach(([x,y],i)=>glass(x,y,(tick(600)+i*3)%7?"#fff3d6":"#fff3d650"));
    if(season===0)for(let i=0;i<9;i++)glass(48+(i*7+tick(900+i*40)%3)%30,8+(i*11+tick(220))%21,tone("#ffffff"));
  }
  if(has("Akvaryum")){
    for(const [x,h] of [[102,9],[105,6],[111,4]])for(let i=0;i<h;i++)r(x+((Math.floor(i/2)+tick(700))%2),21-i,i%3?1:2,1,i%2?"#3d8a6a":MINT);
    const fish=(mid,y,speed,phase,body,fin)=>{
      const a=now/speed+phase,x=Math.round(mid+7*Math.sin(a)),d=Math.cos(a)>0?1:-1,yy=y+Math.round(Math.sin(a*3)*.6);
      const part=(dx,dy,w,h,col)=>r(d>0?x+dx:x-dx-w+1,yy+dy,w,h,col);
      part(-3,-1,1,3,fin);part(-2,0,1,1,fin);part(-1,-1,4,3,body);part(3,0,1,1,body);part(0,-2,2,1,fin);part(2,-1,1,1,K);part(0,1,2,1,CREAM);
    };
    fish(110,14,1100,0,"#ffa44d","#e0703f");fish(112,19,1500,2.4,"#ff8fa3","#d85f7c");
    for(let i=0;i<4;i++){const u=(now/1800+i*.27)%1;r(119+(i%2),Math.round(20-u*9),1,1,"#d8f4f0")}
  }
  if(has("Disko topu")){
    const spin=tick(220);
    for(let i=0;i<5;i++)r(87+(i*3+spin)%7,8+(i*2)%6,1,1,i%2?"#ffffff":"#ffe36a");
    for(let i=0;i<9;i++){
      const x=(i*29+Math.floor(now/160))%126,y=5+(i*13)%37+Math.round(2*Math.sin(now/900+i)),col=["#ff7dbb","#ffe36a","#7de0ff"][i%3];
      r(x,y,2,2,col+(night?"90":"70"));r(x-1,y,4,1,col+"30");r(x,y-1,2,4,col+"30");
    }
  }
  if(has("Bilgisayar")){
    r(98,26,14,8,"#2f5f7a");
    const row=tick(1400)%2;
    [[99,27,6,CREAM],[101,29,8,"#7de0c0"],[101,31,5,CORAL],[99,33,7,"#9fdc8f"]].forEach(([x,y,w,col],i)=>r(x,y,i===3&&row?w-4:w,1,col));
    if(tick(500)%2)r(row?103:107,33,1,1,PAPER);
    r(97,25,16,1,"#62c2bd");r(97,34,16,1,"#62c2bd");r(97,26,1,8,"#62c2bd");r(112,26,1,8,"#62c2bd");
    r(111,36,1,1,"#9fdc8f");
    if(night){r(96,24,18,12,"#7de0ff18");r(94,22,22,16,"#7de0ff10");r(97,42,16,1,"#7de0ff50")}
  }
  if(has("Kahve"))for(let i=0;i<3;i++){const u=(now/1600+i/3)%1;r(91+i%2+Math.round(Math.sin(u*7+i)),33-Math.round(u*8),1,2,u<.6?"#ffffffd0":"#ffffff70")}
  if(has("Kedi")){
    const up=tick(900)%5<2?1:0;sprite(102,48,TAIL[up]);
    if(now%3600<160)for(const x of [96,100]){r(x-1,50,3,1,PAL.o);r(x-1,51,3,1,K)}
    else for(const x of [96,100]){r(x,49,1,2,night?"#ffe36a":K)}
  }
  if(!pet)return; // the house on the desktop (house.js): he is there himself
  cushion(working?50:37);
  const size=Math.round(56*ratio);
  c.drawImage(pet,(working?41:28)+Math.round((56-size)/2),58-Math.round(50*ratio),size,size);
  if(working){ // an open book in front of him
    box(59,50,21,9,"#4f86a8");r(61,51,8,6,PAPER);r(70,51,8,6,PAPER);r(69,51,1,7,K);r(61,57,8,1,"#e3bd70");r(70,57,8,1,"#e3bd70");
    for(let y=52;y<56;y+=2){r(62,y,6,1,"#a08a94");r(71,y,y>53?4:6,1,"#a08a94")}
  }
  const grown=Math.min(12,s.sessions);
  if(grown){r(2,71,grown*10+1,1,"#2a142450");for(let i=0;i<grown;i++)sprite(3+i*10,64,SPROUT,true)}
}
