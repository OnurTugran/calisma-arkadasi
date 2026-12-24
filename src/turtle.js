import { pose } from "./poses.js";
// Walk cycles a second: at 6 px a step this keeps up with the window (45 px/s, 3 px a sprite pixel), so his feet don't skate.
const WALK_HZ=1.25;
// Tosbi, 56 x 56 RGBA. Original sprite based on the Neon / Nano Banana study. The feet stay at row 50.
export function turtle(px,face,stage,outfit,time,dir=1,weather="clear") {
  px.fill(0);
  const baby=stage===0, adult=stage===2;
  const waving=face==="wave";
  const ease=v=>{const n=Math.max(0,Math.min(1,v));return n*n*(3-2*n)};
  const rise=waving&&time<3.52?ease(time/.58):0;
  const fold=waving?ease((time-3.25)/.27)*(1-ease((time-4.44)/.16)):0;
  const squash=waving?Math.round(4*ease((time-3.12)/.23)*(1-ease((time-3.35)/.17))
    +3*ease((time-4.4)/.11)*(1-ease((time-4.51)/.28))):0;
  const motion=["wave","hide","munch"].includes(face)?pose(face,waving?Math.min(time,3.99):time,baby):null;
  const retract=Math.max(motion?.retract||0,fold);
  const tuck=waving?(time>=4.44?fold:0):motion?.tuck||0;
  let headLayer=false, inHole=null;
  const pull=Math.round(retract*(16+stage)+rise*8);
  const ink=0x142b24, skin=0x8ce39d, light=0xb6f5b8, shade=0x5ec27b, gold=0xf7d85c, pink=0xf28b82;
  // "step": dancing while the window travels, so the feet have to step along. One unit of dance time is two beats.
  const dance=face==="dance"||face==="step", sleep=face==="sleepy", jump=["hop","laugh","starry"].includes(face);
  const beat=dance?Math.cos(time*6.283):Math.sin(time*6.283), bounce=Math.abs(beat);
  const step=face==="walk"||(waving&&time>=4.55&&time<5.12), dangle=["held","fall","chute"].includes(face);
  const dizzy=face==="dizzy"||face==="shaken";
  // Out of the shell again after the flip, or hiding: the head goes in through the opening at the shell's right end.
  const hiding=(retract>0||tuck>0)&&(!waving||time>=4.44);
  const y0=50-Math.round(jump?bounce*7:face==="fly"?6:0);
  // Dancing keeps the feet planted: only the body above them bobs down on the beat and sways.
  const sway=dance?Math.round(beat*3):0;
  let dip=0;
  let planted=false;
  const x0=28+(waving&&time>=4.44?Math.round(6*(1-ease((time-4.44)/.68))):0);
  function r(x,y,w,h,c){
    const top=y+y0+(planted?0:dip);
    for(let j=top;j<top+h;j++) for(let i=x;i<x+w;i++){
      const folding=headLayer && waving && fold>0 && !hiding;
      const local=folding?Math.round((i-10)*(1-fold)+10-rise*8-6*fold):headLayer?i-pull:i;
      const row=folding?Math.round(j*(1-fold)+(y0-12)*fold):j;
      const k=x0+(planted?0:sway)+(dir<0?-local-1:local);
      if(row<0||row>=56||k<0||k>=56||(headLayer&&hiding&&(row>=50||(inHole&&!inHole(local,row-y0))))) continue;
      const a=4*(56*row+k);px[a]=c>>16;px[a+1]=(c>>8)&255;px[a+2]=c&255;px[a+3]=255;
    }
  }
  function box(x,y,w,h,c){
    r(x+2,y,w-4,h,ink);r(x,y+2,w,h-4,ink);r(x+1,y+1,w-2,h-2,ink);
    r(x+2,y+1,w-4,h-2,c);r(x+1,y+2,w-2,h-4,c);
  }
  // The body's height over the feet: high when they hang in the air, twice a cycle when walking, slow in sleep.
  const up=dangle?2:face==="hide"?Math.round(1-tuck):jump?Number(bounce>.5):step?Number((time*WALK_HZ)%.5>=.25):Math.round((1+Math.sin(time*(sleep?1.6:3.14)))/2);
  if(face==="chute"){
    for(let i=-22;i<=22;i++)r(i,-45+Math.floor(i*i/34),1,5,Math.floor(i/5)%2?pink:gold);
    // Lines run outside the sprout to the shell; the right one tucks behind the head.
    for(let i=0;i<24;i++)for(const d of [-1,1]) r(Math.round(d*21+(d<0?7:-17)*i/23),Math.round(-28+(d<0?11:10)*i/23),1,2,ink);
  }
  if(face==="normal"&&weather==="rain"){
    for(let i=0;i<12;i++)r(-25+(i*17)%49,-49+Math.floor((time*26+i*13)%9),1,3,0x86caff);
    r(-2,-42,1,22,ink);
    for(let i=-21;i<=21;i++)r(i-2,-46+Math.floor(i*i/58),1,9-Math.floor(i*i/64),Math.abs(i)<8?gold:pink);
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
  // Fold into a shell, arc about the centre of mass and rotate forward.
  if(waving && time>=3.38 && time<4.44){
    const t=Math.max(0,(time-3.52)/.92), turn=2*Math.PI*t;
    const cs=Math.cos(turn), sn=Math.sin(turn);
    const cx=Math.round(-2+8*t), cy=-11-stage-Math.round(4*t*(1-t)*19);
    const rx=13+stage,ry=10+stage;
    for(let y=-16;y<=16;y++)for(let x=-16;x<=16;x++){
      const u=cs*x+sn*y,v=cs*y-sn*x;
      const d=(u/rx)**2+(v/ry)**2;
      if(d>.98)continue;
      let color=0x2b8a67;
      if(v>1)color=v<2?ink:v<4?gold:v<5?0xa26f32:0x1e634d;
      else{
        const seam=Math.abs((u+50+Math.abs(v+4)*.45)%10-5)<.65;
        if(seam||Math.abs(v+6)<.55)color=0x1e634d;
        if(v< -5 && Math.abs(u)<5)color=0xf2b544;
        if(adult&&(Math.abs(u)-7)**2+(v+3)**2<5)color=0xf7bf54;
        if(baby&&(((Math.abs(u)-1.5)**2+(v+3)**2<2.6)||(Math.abs(u)<1.2&&Math.abs(v+1)<1.2)))color=0xa3e89b;
        if(x<-3&&y<-3&&d>.5)color=0x86d688;
      }
      if(d>.82)color=ink;
      r(cx+x,cy+y,1,1,color);
    }
    if(t>.15&&t<.88){
      for(const i of [0,1]){
        const xx=cx-17-i*3,yy=cy+3+i*4;
        r(xx,yy,4,1,0xffdc86);
      }
    }
    return px;
  }

  const reading=face==="focus",sit=reading||face==="fish",upright=dance||sit;
  const blend=(a,b,t)=>Math.round(a+(b-a)*t);
  const low=sleep?3:Math.round(3*tuck);
  if(dance)dip=Math.min(Math.round(2*bounce),1+up); // the belly never sinks below the feet
  if(face==="land")dip=3;
  if(jump)dip=Math.round(2*Math.max(0,1-bounce*3));
  const by=-11-up+low-Math.round(2*rise)+squash, sx=blend(upright?-7:-6-stage,-4,rise);
  // Where a foot is now, [x, lift]. Walking, it stays put on the ground for half a cycle (sliding back under him at the
  // window's pace) and swings forward for the other half; diagonal pairs go together. Feet: 0 hind, 1 front, 2 far hind, 3 far front.
  function foot(i){
    if(step){
      const p=(time*WALK_HZ+(i===0||i===3?0:.5))%1, q=p*2-1;
      return p<.5?[Math.round(3-12*p),0]:[Math.round(-3+6*ease(q)),Math.round(3*Math.sin(q*Math.PI))];
    }
    if(dangle){
      const k=Math.sin(time*6.283*{held:2.5,fall:4,chute:.6}[face]+i*1.9), out=face==="fall"?[-1,1,0,0][i]:0;
      return [out+Math.round(2*k),Math.max(0,Math.round(-2*k))];
    }
    if(i===1&&(face==="angry"||face==="huffy"))return [0,time%.5<.2?2:0]; // tapping his foot
    return [0,0];
  }
  function leg(x,y,far=false) {
    planted=true;
    const green=far?0x449769:skin;
    r(x-2,y-7,5,8,ink);r(x-3,y-5,7,6,ink);r(x-3,y-3,8,4,ink);
    r(x-1,y-6,3,3,green);r(x-2,y-4,5,4,green);r(x+3,y-2,1,2,green);
    r(x-2,y-1,6,1,far?0x367e5b:shade);
    if(!far)r(x-1,y-5,2,2,light);
    for(let toe=0;toe<=3;toe+=2)r(x+toe,y-1,1,1,far?0x92cb8f:0xffedbd);
    planted=false;
  }
  // Draw a continuous shoulder, elbow and rounded forefoot, then the highlights.
  function arm(x,y,ex,ey,tx,ty) {
    const joints=[];
    for(let i=0;i<=12;i++){
      const t=i/12,v=1-t;
      joints.push([Math.round(v*v*x+2*t*v*ex+t*t*tx),Math.round(v*v*y+2*t*v*ey+t*t*ty)]);
    }
    for(const [radius,col] of [[3,ink],[2,shade]]){
      for(const [a,b] of joints) oval(a,b,radius,radius,col,col);
    }
    for(const [a,b] of joints)r(a-1,b-1,3,2,skin);
    r(tx-1,ty-2,3,2,light);
  }
  // Hiding pulls the feet in under the shell as it sinks to the floor; they stay in while he peeks.
  const legUp=Math.round(3*tuck);
  if(tuck<.6&&!upright&&!rise){
    const [hx,hy]=foot(2),[fx,fy]=foot(3);
    leg(-5+hx+Math.round(3*tuck),-2-legUp-hy,true);
    if(!sleep&&tuck<.3)leg(10+fx-Math.round(9*tuck),-2-legUp-fy,true);
    if(tuck>0){leg(-12-stage+Math.round(6*tuck),-1-legUp);leg(2-Math.round(4*tuck),-1-legUp)}
  }
  const h=blend((sleep?-17:face==="sulk"?-20:upright?-27:-24)-up-stage,-34-stage,rise)+Math.round((hiding?(7+stage)*Math.max(retract,tuck):6*retract)-2*(motion?.bob||0)*(1-tuck))+squash;
  if(hiding){if(tuck<.4)belly();if(retract<.93)head()}
  if(upright || rise>.55){
    // A standing turtle carries its shell vertically, hugging the spine.
    const rows=[
      "       #######",
      "     ##hhhaa##",
      "    #hgggaay#",
      "   #hgggdayy#",
      "  #hgggddy##",
      "  #dddddyy#",
      " #dgggdayy#",
      " #ghggday#",
      " #gggdayy#",
      "#dgggday#",
      "#ddddayy#",
      "#gggday#",
      "#ggdayy#",
      "#dgdyy#",
      " #dday#",
      " #dday#",
      "  #dayy#",
      "   ####"
    ];
    const palette={"#":ink,h:0x62c991,g:0x2b8a67,d:0x1e634d,a:0xd98e32,y:gold};
    const left=(upright?-10:-11)-stage, top=by-10;
    rows.forEach((line,j)=>{
      for(let i=0;i<line.length;i++)if(line[i]!==" ")r(left+i,top+j,1,1,palette[line[i]]);
    });
    if(adult){r(left+2,top+7,3,1,gold);r(left+3,top+6,1,3,gold)}
    if(baby){r(left+2,top+7,1,1,light);r(left+4,top+7,1,1,light);r(left+3,top+8,1,1,light)}
  }else{
    if(tuck<.8){
      const t=Math.round(5*tuck);
      r(sx-13+t,by+2,7,3,ink);r(sx-12+t,by+3,5,1,skin);
    }
    if(low===3&&!sleep){r(sx-7-stage,-4,15+2*stage,4,ink);r(sx-6-stage,-3,13+2*stage,2,0xd6a73a)} // flat on the floor
    else oval(-3,by+4,8,3,0xd6a73a);

    oval(sx,by-2-stage,10+stage,8+stage,0x1e634d);
    oval(sx-5,by-3-stage,3,4,0x2b8a67,0x19583f);
    oval(sx+5,by-4-stage,4,4,0x2b8a67,0x19583f);
    oval(sx,by-2,5,4,0x2b8a67,0x19583f);
    r(sx-3,by-4,4,1,0x4bb586);
    oval(sx+1,by-8-stage*2,5,3,0xf2b544,0x6a542b);
    r(sx-1,by-10-stage*2,5,1,0xffdf76);
    // A young shell has a heart-shaped marking. Adults grow amber side scutes.
    if(baby){
      r(sx-2,by-3,2,2,0xa3e89b);r(sx+1,by-3,2,2,0xa3e89b);
      r(sx-1,by-2,3,2,0xa3e89b);r(sx,by,1,1,0xa3e89b);
    }else if(adult){
      for(const side of [-1,1])oval(sx+side*6,by-5,2,2,0xf7bf54,0x805327);
      r(sx-2,by-3,5,1,0x98d570);r(sx,by-5,1,5,0x98d570);
    }
    for(let i=-10-stage;i<=10+stage;i++){
      const y=by+3-Math.round(i*i/33);
      r(sx+i,y,1,4,ink);r(sx+i,y+1,1,2,i< -6?0xd6a73a:gold);
    }
  }
  if(hiding&&!rise)opening();
  // The dark way in, under the shell's overhang. Out of it the head is in front of the shell; the further in, the
  // closer it is cut to the opening. In deep, only his eyes show.
  function opening(){
    const k=ease(retract*2.5), w=baby?4:5, rx=Math.round(w*k), ry=Math.round((5+stage/2)*k), cx=sx+10+stage-w, cy=by-1;
    if(rx>1)oval(cx,cy,rx,ry,0x0e2a24);
    if(retract<.93){
      const out=1-retract;
      inHole=(x,y)=>((x-cx)/(x<cx?Math.max(1,rx-.4):rx+.9+20*out))**2+((y-cy)/(ry+.9+6*out))**2<1;
      head();inHole=null;
    }else if(time%2>.12)for(const x of [cx-1,cx+2])r(x,cy-1,1,2,0xffffff);
  }
  if(!hiding)belly();
  function belly(){
    const bx=blend(upright?4:6,1,rise)-(hiding?Math.round(10*retract):0), bellyY=blend(by+1,-14+Math.min(2,squash),rise);
    oval(bx,bellyY,upright?8:blend(6,8,rise),upright?8:blend(5,10,rise),gold);
    r(bx-4,bellyY+2,9,1,0xd6a73a);
    if(upright||rise>.35){
      r(bx,bellyY-5,1,11,0xd6a73a);r(bx-6,bellyY-2,13,1,0xd6a73a);
      r(bx-3,bellyY-5,6,1,0xffed9e);
    }
  }
  if(upright){
    const s=face==="step"?beat:0;
    leg(-4,-1-Math.round(2*Math.max(0,s)));leg(10,-1-Math.round(2*Math.max(0,-s)));
    if(dance){ // one arm up, the other out, changing on the beat
      arm(-2,-11,-7,-11,-10,-16-Math.round(beat*5));
      arm(11,-11,17,-10,19,-16+Math.round(beat*5));
    }else{arm(1,-14,-5,-13,2,-10);arm(9,-14,14,-13,15,-11)}
  }else if(!tuck&&!(waving&&fold>.5)){
    const [hx,hy]=foot(0),[fx,fy]=foot(1);
    leg(blend(-12-stage+hx,-6,rise),-1-hy);
    if(rise>0){
      leg(7,-1);
      // Lift the balancing arm before moving it across the hind foot.
      const clearFeet=Math.min(1,rise*2.8);
      const shoulder=blend(-10,-17,clearFeet)+Math.min(2,squash);
      arm(blend(3,-5,rise),shoulder,blend(blend(2,-10,rise),-3,fold),shoulder-1,
          blend(blend(2,-14,rise),-2,fold),blend(-4,-14,clearFeet)+Math.min(1,squash));
    }else leg(2+fx,-1-fy);
  }
  if(!hiding)head();
  function head(){
  headLayer=true;
  const gear=hiding?Math.round(11*ease(retract*1.5)):0; // sprout or hat folds down behind the head on the way in
  if(hiding&&retract<.7)headgear(h+gear);
  if(!sleep&&retract<.3)oval(7,h+14,5,5,shade);

  oval(10,h+8,9,8,shade);
  oval(10,h+8,8,7,skin,skin);
  r(6,h+3,2,1,light);r(8,h+2,3,1,light);r(14,h+2,2,1,light);
  const mad=["angry","huffy","sulk"].includes(face), sad=["worry","cry","sad"].includes(face);
  const happy=jump||dance,closed=motion?.blink||sleep||(time%4>3.83&&!dangle)||happy||face==="land";
  for(const x of [7,15]){
    if(dizzy){for(let i=0;i<4;i++){r(x-1+i,h+6+i,1,1,ink);r(x+2-i,h+6+i,1,1,ink)}}
    else if(closed){r(x,h+8,3,1,ink);if(happy)r(x+1,h+7,1,1,ink);if(sleep)r(x+1,h+9,1,1,ink)}
    else {r(x,h+6,3,4,ink);r(x+1,h+5,1,1,ink);r(x+1,h+6,1,1,0xffffff)}
    if(mad){r(x-1,h+4,4,1,ink);r(x+(x===7?2:-1),h+5,2,1,ink)}
    if(sad)r(x,h+10+Math.floor((time*1.5+x/16)%1*4),2,3,0x86dafa);
    else r(x===7?5:17,h+10,x===7?3:2,2,pink);
  }
  r(11,h+12,4,happy||["surprised","held","fall"].includes(face)?2:1,ink);
  if(happy)r(12,h+13,2,1,pink);
  if(!mad&&!sad){r(10,h+11,1,1,ink);r(15,h+11,1,1,ink)}
  if(!hiding)headgear(h);
  function headgear(h){
  if((!outfit||["scarf","bow","fener","headphones"].includes(outfit))){
    const leaf=9+Math.round(beat);
    if(baby){
      r(9,h-3,2,4,ink);r(10,h-2,1,2,shade);oval(11,h-4,3,2,0xb7e562);r(12,h-5,1,1,light);
    }else{
    r(9,h-4,2,5,ink);r(10,h-3,1,3,shade);
    oval(leaf-2,h-5,3,2,0x87c94f);
    oval(leaf+3,h-6,3,2,0x9ee457);
    r(leaf+3,h-7,2,1,0xd9f180);r(leaf-3,h-5,2,1,0xbbe765);
  }
    }
  if(outfit)wear(h);
  }
  if(face==="detective"||face==="cool"){
    for(const x of [5,13]){r(x,h+4,7,1,ink);r(x,h+10,7,1,ink);r(x,h+5,1,5,ink);r(x+6,h+5,1,5,ink);if(face==="cool")r(x,h+5,7,5,ink)}
    r(12,h+6,1,1,ink);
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
  if(sleep){const b=1+up;oval(18+b,h+10,b,b,0xc5e9fa,0x76b6d4);if(up)r(19,h+9,1,1,0xffffff)}


  function wear(h){
    if(outfit==="santa"){ // the tip flops over the back of his head
      r(4,h-6,13,6,ink);r(5,h-8,10,3,ink);r(2,h-10,11,4,ink);r(1,h-8,5,5,ink);
      r(5,h-5,11,4,0xe23b3b);r(6,h-7,8,3,0xe23b3b);r(4,h-9,8,3,0xe23b3b);r(6,h-9,5,1,0xff6b62);r(12,h-5,3,3,0xb8262f);
      r(2,h-7,3,3,0xffffff);r(2,h-1,17,4,ink);r(3,h-1,15,3,0xffffff);r(3,h+1,15,1,0xd3e3f2);
      return;
    }
    if(outfit==="wizard"){
      r(1,h-2,19,4,ink);r(4,h-6,12,5,ink);r(6,h-9,9,4,ink);r(9,h-11,8,3,ink);
      r(2,h-1,17,2,0x5b3fc4);r(5,h-5,10,3,0x5b3fc4);r(7,h-8,7,4,0x5b3fc4);r(10,h-10,6,2,0x5b3fc4);r(13,h-5,2,3,0x432c98);
      r(5,h-3,10,1,gold);r(8,h-6,2,1,gold);r(11,h-8,1,2,gold);return;
    }
    if(outfit==="chef"){
      r(4,h-4,13,6,ink);r(2,h-10,17,7,ink);r(4,h-11,13,2,ink);
      r(5,h-3,11,4,0xffffff);r(3,h-9,15,5,0xffffff);r(5,h-10,11,2,0xffffff);r(5,h-3,11,1,0xd3d9ea);r(7,h-7,1,3,0xd3d9ea);r(12,h-7,1,3,0xd3d9ea);return;
    }
    if(outfit==="cowboy"){
      r(0,h-3,21,5,ink);r(4,h-8,13,6,ink);
      r(1,h-2,19,2,0xa8683a);r(1,h-3,2,2,0xa8683a);r(18,h-3,2,2,0xa8683a);r(3,h,15,1,0x85502b);r(5,h-7,11,5,0xa8683a);r(9,h-8,3,2,ink);r(6,h-6,2,2,0xcf8d55);r(5,h-3,11,1,0xe2453c);return;
    }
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
  headLayer=false;
  }
  if(waving && rise>0 && fold<.4){
    const swing=motion.swing;
    const lift=motion.lift*(1-ease((time-3.08)/.24));
    const x=blend(blend(10,17+Math.round(4*swing),rise),1,fold);
    const y=blend(-5,-13-11*lift+Math.round(2*Math.abs(swing)),Math.min(1,rise*2.8));
    arm(7,blend(-9,-15+squash,rise),blend(14,5,fold),blend(-7,-14+Math.min(1,squash),rise),x,y);
    if(lift>.7 && swing>.25){
      r(x+2,y-6,5,1,gold);r(x+4,y-8,1,5,gold);
    }
  }
  if(waving&&time>4.44&&time<4.78){
    const puff=Math.floor((time-4.44)*12);
    r(-18-puff,-3-puff,3,2,0xffde97);r(14+puff,-3-puff,3,2,0xffde97);
  }
  if(face==="munch"){
    const bite=Math.round(3*motion.bite), y=h+12;
    if(bite){r(11,y,5,bite,ink);r(12,y+bite-1,3,1,pink)}
    const length=Math.round(11*motion.leaf);
    for(let i=0;i<length;i++){
      const half=Math.min(3,i,length-1-i),dy=y-Math.floor(i/3)+Math.floor(bite/2);
      r(14+i,dy-half,1,2*half+1,0x29582b);
      if(half)r(14+i,dy-half+1,1,2*half-1,0x9bd841);
      r(14+i,dy,1,1,0xd6ea74);
    }
    if(bite>1){r(19,y+4,2,1,0x95c14e);r(16,y+6,1,1,0xd4eb74)}
  }
  if(face==="fly"){box(-20,-3,40,8,pink);r(-10,0,17,4,gold);{const p=Math.sin(time*50)>0?7:3;r(20,1-p,2,2*p,ink)};r(-20,-8,5,8,pink)}
  if(face==="love"||face==="shy"){const y=-31-2*stage-Math.round(3*(time*.8%1));r(-7,y,3,3,pink);r(-3,y,3,3,pink);r(-6,y+2,5,2,pink);r(-5,y+4,3,1,pink);r(-4,y+5,1,1,pink)}
  function star(x,y,big){r(x-big,y,1+2*big,1,gold);r(x,y-big,1,1+2*big,gold)}
  if(dance||face==="starry")for(const x of [-12,-4])star(x,-24-2*stage+(x===-4?-4:0),(x===-4)===(beat>0)?2:1);
  if(dizzy)for(const a of [0,Math.PI])star(10+Math.round(12*Math.cos(time*5+a)),h-1+Math.round(2*Math.sin(time*5+a)),Math.sin(time*5+a)>0?2:1);
  if(sleep)for(const i of [0,1]){ // Z's drift up from his head, one after the other
    const p=(time*.4+i/2)%1,x=1-Math.round(9*p),y=-24-2*stage-Math.round(12*p),n=p<.4?3:4;
    r(x,y,n,1,ink);r(x,y+n-1,n,1,ink);for(let k=1;k<n-1;k++)r(x+n-1-k,y+k,1,1,ink);
  }
  if(face==="fish"){
    for(let i=0;i<16;i++)r(9+i,-5-i,2,2,0x8b5329);
    oval(15,-11,2,2,skin);r(14,-12,2,1,light);
    r(24,-20,1,20+Math.round(beat),0x467083);
    r(23,Math.round(beat),3,3,0xef4837);r(23,Math.round(beat)+1,3,1,0xffffff);r(20,4,7,1,0x57aacc);
  }
  if(sleep&&!outfit&&weather==="rain"){r(3,h-2,15,3,0xc3b5ff);r(6,h-5,10,3,0x7664cb);r(14,h-5,4,2,0x7664cb);r(17,h-4,3,3,0xffffff)}
  if(face==="birthday"){r(-12,-7,14,6,pink);r(-12,-8,14,2,0xffefd3);r(-6,-12,2,4,0xffffff);r(-6,-14,2,2,gold)}
  return px;
}

/** snow over a drawn 56 x 56 frame, only where it is still see-through */
export function snow(px,time){
  for(let i=0;i<14;i++){
    const y=Math.floor(time*(5+i%3*2)+i*23)%50, x=Math.floor(i*17+3*Math.sin(time*.8+i)+3)%56, big=i%4===0?2:1;
    for(let j=0;j<big;j++)for(let k=0;k<big;k++){
      const a=4*(56*(y+j)+x+k);
      if(x+k>=56||y+j>=50||px[a+3])continue;
      px[a]=i%3?255:190;px[a+1]=i%3?255:220;px[a+2]=255;px[a+3]=255;
    }
  }
}

export function room(canvas,pet,s,now,working,ratio=1){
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
  if(has("Gitar")){r(37,27,2,12,dark);r(36,25,4,3,wood);r(34,38,8,5,"#e0893f");r(33,42,10,7,"#e0893f");r(36,42,4,3,dark);r(37,28,1,20,cream);r(35,47,6,1,wood)}
  if(has("Disko topu")){
    r(88,0,1,3,dark);r(85,3,7,7,"#7f8fb3");r(86,2,5,9,"#7f8fb3");const spin=Math.floor(now/200);
    for(let i=0;i<6;i++)r(85+(i*2+spin)%7,3+i,1,1,i%2?"#ffffff":"#c9d6f2");
    for(let i=0;i<7;i++)r((i*19+spin*2)%126,6+(i*11)%38,2,2,["#ff7dbb88","#ffe36a88","#7de0ff88"][i%3]);
  }
  if(has("Kedi")){r(21,51,13,6,"#f7ad56");r(20,46,8,7,"#f7ad56");for(let i of [20,26]){r(i,44,2,3,"#f7ad56");r(i+1,49,1,1,dark)}r(33,48,2,7,"#f7ad56")}
  r(80,43,43,4,dark);for(let x of [82,118])r(x,47,3,11,wood);
  if(has("Bilgisayar")){r(97,30,19,11,dark);r(99,32,15,7,"#62c2bd");r(105,41,3,2,dark)}
  if(has("Kahve")){r(85,36,8,7,cream);r(87,31+Math.floor(now/500)%2,1,4,"#fff9de")}
  if(!pet)return; // the house on the desktop (house.js): he is there himself
  c.imageSmoothingEnabled=false;const size=Math.round(56*ratio);
  c.drawImage(pet,(working?41:28)+Math.round((56-size)/2),58-Math.round(50*ratio),size,size);
  if(working){r(68,45,17,2,cream);r(68,47,13,2,wood)}
  else {r(39,56,34,4,"#94577c");r(37,48,6,12,"#ab6889")}
  for(let i=0;i<Math.min(12,s.sessions);i++){r(3+i*11,68,2,4,mint);r(2+i*11,66,4,3,cream)}
}
