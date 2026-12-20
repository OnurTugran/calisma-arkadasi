// Tosbi, 56 x 56 RGBA. Original sprite based on the Neon / Nano Banana study. The feet stay at row 50.
export function turtle(px,face,stage,outfit,time,dir=1,weather="clear") {
  px.fill(0);
  const ink=0x142b24, skin=0x8ce39d, light=0xb6f5b8, shade=0x5ec27b, gold=0xf7d85c, pink=0xf28b82;
  const beat=Math.sin(time*6.283), bounce=Math.abs(beat);
  const step=face==="walk", dance=face==="dance", sleep=face==="sleepy", jump=["hop","laugh","starry"].includes(face);
  const y0=50-Math.round(jump?bounce*7:dance?bounce*4:face==="fly"?6:0);
  const x0=28+(dance?Math.round(beat*3):0);
  function r(x,y,w,h,c){
    for(let j=y+y0;j<y+y0+h;j++) for(let i=x;i<x+w;i++){
      const k=x0+(dir<0?-i-1:i);
      if(j<0||j>=56||k<0||k>=56) continue;
      const a=4*(56*j+k);px[a]=c>>16;px[a+1]=(c>>8)&255;px[a+2]=c&255;px[a+3]=255;
    }
  }
  function box(x,y,w,h,c){
    r(x+2,y,w-4,h,ink);r(x,y+2,w,h-4,ink);r(x+1,y+1,w-2,h-2,ink);
    r(x+2,y+1,w-4,h-2,c);r(x+1,y+2,w-2,h-4,c);
  }
  const up=Math.round((1+Math.sin(time*3.14))/2);
  if(face==="chute"){
    for(let i=-16;i<=16;i++)r(i,-45+Math.floor(i*i/34),1,5,Math.floor(i/5)%2?pink:gold);
    for(let i=0;i<24;i++)for(const d of [-1,1]) r(d*(16-Math.floor(i*.65)),-34+i,1,2,ink);
  }
  // Rounded scanlines keep a one-pixel contour at every animation frame.
  function oval(cx,cy,rx,ry,color,edge=ink){
    for(let j=-ry;j<=ry;j++){
      const w=Math.floor((rx+.45)*Math.sqrt(1-(j/(ry+.3))**2));
      const inside=Math.abs(j)<ry?Math.floor((rx-.55)*Math.sqrt(1-(j/(ry-.7))**2)):-1;
      r(cx-w,cy+j,2*w+1,1,edge);
      if(inside>=0)r(cx-inside,cy+j,2*inside+1,1,color);
    }
  }
  const reading=face==="focus",sit=reading||face==="fish",upright=dance||sit;
  const tuck=sleep?4:0, stride=step?Math.round(beat*3):0;
  const by=-10-up+tuck, sx=upright?-7:-6-stage;
  r(sx-13,by+2,7,3,ink);r(sx-12,by+3,5,1,skin);
  oval(9-stride,-5+tuck/2,4,sleep?2:3,shade);
  oval(-3,by+4,8,3,0xd6a73a);
  oval(sx,by-2-stage,upright?8:10+stage,8+stage,0x1e634d);
  oval(sx-5,by-3-stage,3,4,0x2b8a67,0x19583f);
  oval(sx+5,by-4-stage,4,4,0x2b8a67,0x19583f);
  oval(sx,by-2,5,4,0x2b8a67,0x19583f);
  r(sx-3,by-4,4,1,0x4bb586);
  oval(sx+1,by-8-stage*2,5,3,0xf2b544,0x6a542b);
  r(sx-1,by-10-stage*2,5,1,0xffdf76);
  for(let i=-10-stage;i<=10+stage;i++){
    const y=by+3-Math.round(i*i/33);
    r(sx+i,y,1,4,ink);r(sx+i,y+1,1,2,i< -6?0xd6a73a:gold);
  }
  oval(upright?4:6,by+1,upright?8:6,upright?8:5,gold);
  r(2,by+3,9,1,0xd6a73a);
  if(upright){r(5,by-3,1,9,0xd6a73a);r(0,by,11,1,0xd6a73a)}
  function foot(x,y,w,h){
    oval(x,y,w,h,shade);
    oval(x+1,y-1,w-1,h-1,skin,skin);
    r(x+1,y-h+1,2,2,light);
    for(let d of [-1,1])r(x+d,y+h-1,1,1,light);
  }
  foot((upright?-5:-12-stage)-stride,-4-(stride>0?2:0)+(sleep?1:0),4,3);
  foot((upright?11:2)+stride,-4-(stride<0?2:0)+(sleep?1:0),sleep?5:4,3);
  const h=(sleep?-15:face==="sulk"?-19:upright?-27:-24)-up-stage;
  oval(7,h+14,5,5,shade);
  if(upright){
    foot(-1,dance?-14-Math.round(beat*3):-9,4,4);
    foot(13,dance?-14+Math.round(beat*3):-9,3,3);
  }
  oval(10,h+8,9,8,shade);
  oval(10,h+8,8,7,skin,skin);
  r(6,h+3,2,1,light);r(8,h+2,3,1,light);r(14,h+2,2,1,light);
  const mad=["angry","huffy","sulk"].includes(face), sad=["worry","cry","sad"].includes(face);
  const happy=jump||dance,closed=sleep||time%4>3.83||happy;
  for(const x of [7,15]){
    if(closed){r(x,h+8,3,1,ink);if(happy)r(x+1,h+7,1,1,ink);if(sleep)r(x+1,h+9,1,1,ink)}
    else {r(x,h+6,3,4,ink);r(x+1,h+5,1,1,ink);r(x+1,h+6,1,1,0xffffff)}
    if(mad){r(x-1,h+4,4,1,ink);r(x+(x===7?2:-1),h+5,2,1,ink)}
    if(sad)r(x,h+10,2,3,0x86dafa);
    else r(x===7?5:17,h+10,x===7?3:2,2,pink);
  }
  r(11,h+12,4,happy||face==="surprised"?2:1,ink);
  if(happy)r(12,h+13,2,1,pink);
  if(!mad&&!sad){r(10,h+11,1,1,ink);r(15,h+11,1,1,ink)}
  if(!outfit||["scarf","bow","fener","headphones"].includes(outfit)){
    const leaf=9+Math.round(beat);
    r(9,h-4,2,5,ink);r(10,h-3,1,3,shade);
    oval(leaf-2,h-5,3,2,0x87c94f);
    oval(leaf+3,h-6,3,2,0x9ee457);
    r(leaf+3,h-7,2,1,0xd9f180);r(leaf-3,h-5,2,1,0xbbe765);
  }
  if(face==="detective"||face==="cool"){
    for(const x of [5,13]){r(x,h+5,6,1,ink);r(x,h+10,6,1,ink);r(x,h+6,1,4,ink);r(x+5,h+6,1,4,ink);if(face==="cool")r(x,h+5,6,5,ink)}
    r(11,h+6,2,1,ink);
  }
  if(reading){
    for(let i=0;i<22;i++){
      const y=-6+Math.floor(Math.abs(i-11)/6);
      r(i,y,1,6,0x713d34);r(i,y,1,4,0xffedc8);
    }
    r(10,-6,2,5,0xc38958);
    r(2,-4,6,1,0xc5a47d);r(14,-4,6,1,0xc5a47d);
    if(time%5<.7)r(10+Math.floor(time%5*12),-8,2,5,0xfffcee);
  }
  if(sleep){oval(22,h+2-up,2,2,0xc5e9fa,0x76b6d4);r(22,h+1-up,1,1,0xffffff)}


  if(outfit){
    const color=({fener:gold,headphones:0x9873cf,beret:0xdd5358,cat:0xe39659,frog:shade,flowers:pink,party:0x9e8bea,scarf:0xef584d,bow:pink,mushroom:0xee5847,strawberry:0xff4c63})[outfit]||gold;
    if(outfit==="scarf"||outfit==="fener"){r(1,h+12,8,3,color);r(1,h+14,3,4,color);if(outfit==="fener"){r(4,h+12,2,3,0x234477);r(1,h+15,3,2,0x234477)}}
    else if(outfit==="headphones"){r(5,h-2,12,2,ink);for(const x of [1,17])box(x,h+3,5,7,color)}
    else {
      r(3,h-1,15,2,ink);r(5,h-4,11,4,color);
      if(["cat","frog","bow"].includes(outfit))for(const x of [5,13]){r(x,h-6,3,3,color);r(x+1,h-5,1,1,ink)}
      if(outfit==="party") {r(8,h-7,5,3,pink);r(9,h-9,3,2,gold)}
      if(outfit==="grad"){r(2,h-5,17,2,ink);r(17,h-5,1,6,gold)}
      if(outfit==="crown")for(let x of [5,9,14])r(x,h-7,2,4,gold);
      if(outfit==="pirate"){r(4,h-4,13,4,ink);r(9,h-4,3,3,0xffffff)}
      if(outfit==="viking"){for(let x of [3,15])r(x,h-7,3,5,0xffedd0)}
      if(outfit==="beret")r(11,h-6,3,2,ink);
      if(outfit==="flowers"||outfit==="mushroom")for(const x of [6,10,14])r(x,h-3,2,2,0xffefcf);
      if(outfit==="strawberry")r(9,h-6,4,2,shade);
    }
  }
  if(face==="fly"){box(-20,-3,40,8,pink);r(-10,0,17,4,gold);r(21,-6,2,beat>0?14:8,ink);r(-20,-8,5,8,pink)}
  if(face==="love"||face==="shy"){r(-6,-27-up,3,3,pink);r(-2,-27-up,3,3,pink);r(-5,-25-up,5,3,pink);r(-4,-22-up,3,1,pink)}
  if(sleep||dance||face==="starry"||face==="dizzy"||face==="shaken"){
    for(const x of [-14,-6]){const y=-24-up+(x===-6?-4:0);r(x,y,5,1,gold);r(x+2,y-2,1,5,gold)}
  }
  if(face==="fish"){
    for(let i=0;i<16;i++)r(9+i,-7-i,2,2,0x8b5329);
    r(24,-22,1,22+Math.round(beat),0x467083);
    r(23,Math.round(beat),3,3,0xef4837);r(23,Math.round(beat)+1,3,1,0xffffff);r(20,4,7,1,0x57aacc);
  }
  if(face==="normal"&&weather==="rain"){
    for(let i=0;i<12;i++)r(-25+(i*17)%49,-49+Math.floor((time*26+i*13)%9),1,3,0x86caff);
    r(-2,-42,1,30,ink);
    for(let i=-21;i<=21;i++)r(i-2,-46+Math.floor(i*i/58),1,9-Math.floor(i*i/64),Math.abs(i)<8?gold:pink);
  }
  if(sleep&&!outfit&&weather==="rain"){r(3,h-2,15,3,0xc3b5ff);r(6,h-5,10,3,0x7664cb);r(14,h-5,4,2,0x7664cb);r(17,h-4,3,3,0xffffff)}
  if(face==="birthday"){r(-12,-7,14,6,pink);r(-12,-8,14,2,0xffefd3);r(-6,-12,2,4,0xffffff);r(-6,-14,2,2,gold)}
  return px;
}

export function room(canvas,pet,s,now,working){
  const c=canvas.getContext("2d"), date=new Date(), hr=date.getHours(), night=hr>=20||hr<6;
  const has=id=>s.items.includes(id);
  function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  const wood="#8f5142",dark="#462f3f",cream="#ffe3a1",mint="#62bd83";
  r(0,0,128,72,night?"#374065":"#efbb89");
  for(let x=0;x<128;x+=8)r(x,0,1,52,"#0000000a");
  r(0,49,128,23,wood);for(let y=51;y<72;y+=5)r(0,y,128,1,"#bc7150");
  r(25,54,80,12,dark);r(28,55,74,9,"#c15b50");r(30,56,70,1,cream);
  if(has("Pencere")){
    r(46,4,37,26,dark);r(48,6,33,22,night?"#222e5e":"#80cbe3");r(70,9,6,6,cream);
    for(let i=0;i<33;i++)r(48+i,24-Math.floor(3*Math.sin(i/5)),1,4+Math.floor(3*Math.sin(i/5)),["#e6f4fe",mint,"#318b62","#d87141"][Math.floor(((date.getMonth()+1)%12)/3)]);
    r(64,5,2,24,wood);r(45,29,39,2,wood);
  }
  if(has("Kitaplık"))for(let y=10;y<41;y+=12){r(4,y,27,12,dark);for(let i=0;i<6;i++)r(6+i*4,y+i%3,3,10-i%3,[mint,cream,"#ec7565"][i%3]);r(3,y+10,29,2,wood)}
  if(has("Akvaryum")){r(93,9,30,19,dark);r(95,11,26,15,"#4199b6");r(99+Math.round(6+5*Math.sin(now/900)),17,6,3,"#ffa44d");r(116,20,2,6,mint)}
  if(has("Çiçek")){const leaf=s.history.length && Date.now()-s.history.at(-1).end>3*86400000?"#b08046":mint;r(7,49,9,7,"#de7545");r(11,38,1,11,leaf);r(6,40,6,4,leaf);r(12,36,6,5,leaf);r(9,34,4,4,cream)}
  if(has("Kedi")){r(21,51,13,6,"#f7ad56");r(20,46,8,7,"#f7ad56");for(let i of [20,26]){r(i,44,2,3,"#f7ad56");r(i+1,49,1,1,dark)}r(33,48,2,7,"#f7ad56")}
  r(80,43,43,4,dark);for(let x of [82,118])r(x,47,3,11,wood);
  if(has("Bilgisayar")){r(97,30,19,11,dark);r(99,32,15,7,"#62c2bd");r(105,41,3,2,dark)}
  if(has("Kahve")){r(85,36,8,7,cream);r(87,31+Math.floor(now/500)%2,1,4,"#fff9de")}
  c.imageSmoothingEnabled=false;c.drawImage(pet,working?41:28,8);
  if(working){r(68,45,17,2,cream);r(68,47,13,2,wood)}
  else {r(39,56,34,4,"#94577c");r(37,48,6,12,"#ab6889")}
  for(let i=0;i<Math.min(12,s.sessions);i++){r(3+i*11,68,2,4,mint);r(2+i*11,66,4,3,cream)}
}
