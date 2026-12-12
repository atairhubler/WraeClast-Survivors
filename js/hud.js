'use strict';
/* =====================================================================
   HUD estilo PoE: orbes, minimapa e ícones em pixel art
   ===================================================================== */
const ICONS={
  fireball:()=>{poly([3,21,9,11,13,15],0xff5a10);poly([5,22,12,13,14,17],0xff9a3a);ell(14,10,6.5,6.5,0xff7a1a);ell(14,10,4.5,4.5,0xffb43a);ell(14.5,9.5,2.3,2.3,0xfff0b0)},
  arc:()=>{const p=[[16,1],[8,11],[14,12],[6,23]];for(let i=0;i<3;i++)cap(p[i][0],p[i][1],p[i+1][0],p[i+1][1],1.8,0xffd23a);for(let i=0;i<3;i++)cap(p[i][0],p[i][1],p[i+1][0],p[i+1][1],.7,0xffffff);put(19,6,0xfff27a);put(3,15,0xfff27a);put(19,17,0xfff27a)},
  nova:()=>{for(let i=0;i<6;i++){const a=i*Math.PI/3;cap(12,12,12+Math.cos(a)*10,12+Math.sin(a)*10,1.1,0x9fe3ff);const mx=12+Math.cos(a)*6,my=12+Math.sin(a)*6;
    cap(mx,my,mx+Math.cos(a+.7)*3,my+Math.sin(a+.7)*3,.7,0xcff2ff);cap(mx,my,mx+Math.cos(a-.7)*3,my+Math.sin(a-.7)*3,.7,0xcff2ff)}ell(12,12,2.5,2.5,0xffffff)},
  zombie:()=>{ell(12,11,7,8,0x7fc4a8);ell(12,15,5,3.5,0x4f8f78);rect(8,9,3,3,0x9ff3ff);rect(14,9,3,3,0x9ff3ff);rect(9,15,7,2,0x1a2a22);put(10,15,0xe8e0c8);put(13,15,0xe8e0c8);rect(13,3,3,2,0x8a2020)},
  flask:()=>{rect(10,2,5,3,0x8a6a3a);rect(10,5,5,4,0xd8d0c0);ell(12.5,15,7,7,0xd8d0c0);ell(12.5,16,6,5.5,0xc0302a);ell(10,13,1.5,2,0xff8a80)},
  ult:()=>{ell(8,8,5,4,0x6a5a8a);ell(14,7,6,5,0x7a6a9a);ell(18,9,4,3.5,0x6a5a8a);rect(5,9,16,3,0x5a4a7a);cap(13,12,9,18,1.4,0xfff27a);cap(9,18,14,18,1.4,0xfff27a);cap(14,18,10,23,1.4,0xfff27a);cap(13,12,9,18,.5,0xffffff)},
  focus:()=>{poly([12,2,21,10,12,22,3,10],0x2fa890);poly([12,2,12,22,3,10],0x3fd0b3);poly([12,3,8,10,12,10],0xb8fff0)},
  cast:()=>{for(const o of [0,7]){cap(4+o,5,11+o,12,1.6,0x4d9bff);cap(11+o,12,4+o,19,1.6,0x4d9bff)}},
  area:()=>{for(const [r,c] of [[10,0x2a6ab8],[7,0x4d9bff],[4,0x8ac4ff]])ell(12,12,r,r,c);ell(12,12,1.5,1.5,0xffffff)},
  multi:()=>{for(const a of [-.55,0,.55]){const x=12+Math.sin(a)*9,y=20-Math.cos(a)*16;cap(12,21,x,y,1,0xb8b8c8);poly([x-2.5,y+3,x+Math.sin(a)*3,y-Math.cos(a)*3,x+2.5,y+3],0xe8e8f8)}},
  minion:()=>{ell(12,10,8,8,0xe6e1cd);rect(8,16,8,5,0xe6e1cd);rect(7,8,4,4,0x1a1018);rect(13,8,4,4,0x1a1018);put(8,9,0x7fffa0);put(14,9,0x7fffa0);put(12,14,0x1a1018);for(let i=0;i<4;i++)put(9+i*2,19,0x3a3028)},
  crit:()=>{ell(12,12,9,9,0xc03020);ell(12,12,7,7,0x1a0a08);ell(12,12,5,5,0xe04030);ell(12,12,2.5,2.5,0xffe066);rect(11,1,2,5,0xffe066);rect(11,18,2,5,0xffe066);rect(1,11,5,2,0xffe066);rect(18,11,5,2,0xffe066)},
  life:()=>{ell(8,9,5,5,0xd02a2a);ell(16,9,5,5,0xd02a2a);poly([3,11,21,11,12,21],0xd02a2a);ell(7,7,1.5,1.5,0xff9a9a)},
  regen:()=>{poly([4,20,6,9,14,3,20,4,19,12,12,19],0x4f9f3a);cap(5,20,17,6,.7,0x2f6f2a);ell(8,9,1,2,0xa8e08a)},
  move:()=>{rect(7,3,7,12,0x8a5a2a);poly([7,15,20,15,21,20,7,20],0x8a5a2a);rect(7,19,14,2,0x3a2410);rect(7,6,7,1,0xc9a24a);poly([2,8,6,6,6,10],0xe8e0c8);poly([2,13,6,11,6,15],0xe8e0c8)},
  spark:()=>{for(const [x,y] of [[6,8],[16,6],[11,17]]){ell(x,y,3,3,0x3a8aff);ell(x,y,1.5,1.5,0xe8f4ff)}cap(6,8,11,12,.6,0x9fd0ff);cap(11,12,16,6,.6,0x9fd0ff);cap(11,17,19,19,.6,0x9fd0ff)},
  icespear:()=>{poly([3,21,17,7,21,3,17,7],0x7ab8d8);cap(4,20,17,7,1.6,0x9fe3ff);poly([16,5,22,2,19,8],0xffffff);for(const [x,y] of [[6,14],[11,19],[14,13]])put(x,y,0xcff2ff)},
  cleave:()=>{qcurve([3,18],[10,2],[21,8],1.6,.6,0xe8e8f0);cap(12,22,17,11,1.3,0x6b4a2a);poly([14,10,21,5,22,13,17,15],0x9aa0a8);rect(21,5,1,8,0xd8dce4)},
  slam:()=>{ell(12,8,5,5,0xc8946a);rect(7,8,10,5,0xc8946a);for(const [a,b,c,d] of [[12,14,6,22],[12,14,18,22],[12,14,12,23],[12,14,3,17],[12,14,21,17]])cap(a,b,c,d,.6,0x5a4a3a);ell(12,15,3,1.5,0xb8a070)},
  cry:()=>{ell(9,12,6,7,0xc8946a);rect(6,13,6,4,0x3a0a0a);rect(6,13,6,1,0xe8e0d0);for(let i=0;i<3;i++)qcurve([15+i*3,5],[19+i*3,12],[15+i*3,19],.6,.6,[0xff9a2a,0xff6a1a,0xc03020][i])},
  totem:()=>{rect(9,6,7,17,0x6a4a2a);ell(12.5,8,5,4,0x6a4a2a);rect(10,7,2,2,0xff5a2a);rect(14,7,2,2,0xff5a2a);for(let i=0;i<4;i++)poly([8+i*3,5,9+i*3,0,10+i*3,5],[0xc03020,0xe8c040,0x3a8ac0,0xe8c040][i])},
  split:()=>{for(const a of [-.6,-.2,.2,.6]){const x=12+Math.sin(a)*10,y=21-Math.cos(a)*17;cap(12,21,x,y,.6,0x8a6a3a);poly([x-2,y+2,x+Math.sin(a)*3,y-Math.cos(a)*3,x+2,y+2],0xc8ccd4)}},
  rain:()=>{for(const [x,y] of [[5,4],[11,8],[17,3],[8,14],[15,13],[20,10]]){cap(x,y,x-2,y+6,.5,0x8a6a3a);poly([x-3,y+5,x-2,y+9,x-1,y+5],0xc8ccd4)}rect(2,21,20,2,0x6a5a3a)},
  trap:()=>{poly([2,17,22,17,19,11,5,11],0x5a5e66);for(let i=0;i<6;i++)poly([5+i*2.6,11,6.3+i*2.6,6,7.6+i*2.6,11],0xa0a4ae);ell(12,14,2,2,0xff3a1a);for(const [x,y] of [[4,6],[20,5],[12,3]])put(x,y,0xffb040)},
  tornado:()=>{for(let i=0;i<4;i++)ell(12,5+i*4,8-i*1.6,1.6,[0xb8c8d0,0x98aab8,0x7a8c9a,0x5a6c7a][i]);cap(2,20,16,10,.6,0x8a6a3a);poly([15,8,20,7,17,12],0xc8ccd4)},
  lacerate:()=>{cap(3,4,21,20,1.2,0xe8e8f0);cap(21,4,3,20,1.2,0xe8e8f0);for(const [x,y] of [[8,14],[15,9],[12,18]])ell(x,y,1.2,1.6,0xc02020)},
  cyclone:()=>{for(let i=0;i<3;i++)qcurve([12+Math.cos(i*2.1)*9,12+Math.sin(i*2.1)*9],[12+Math.cos(i*2.1+1)*11,12+Math.sin(i*2.1+1)*11],[12+Math.cos(i*2.1+2)*6,12+Math.sin(i*2.1+2)*6],1.2,.5,0xd8dce4);ell(12,12,2.5,2.5,0x8a2a2a)},
  leap:()=>{qcurve([3,21],[10,0],[19,16],.7,.7,0xd8c8a0);ell(19,18,4,2.5,0xb89a6a);for(const [a,b] of [[13,20],[25,20],[19,23]])cap(19,18,a,b,.5,0x6a5a40);ell(10,6,2.5,2.5,0x8a2a2a)},
  banner:()=>{cap(6,2,6,22,1,0x6a4a2a);poly([7,3,21,4,20,15,14,12,7,16],0x8a2a2a);poly([9,6,18,7,17,10,9,10],0xc9a24a)},
  smite:()=>{ell(10,15,5,5,0x9aa0aa);cap(10,15,4,22,1.2,0x6a4a2a);const p=[[18,1],[13,9],[17,10],[12,19]];for(let i=0;i<3;i++)cap(p[i][0],p[i][1],p[i+1][0],p[i+1][1],1.2,0xfff27a)},
  brand:()=>{ell(12,12,8,8,0x3a8aff);ell(12,12,6,6,0x0a1a3a);poly([12,5,16,12,12,19,8,12],0x9fd0ff);ell(12,12,1.6,1.6,0xffffff)},
  conpath:()=>{for(let i=0;i<4;i++){ell(4+i*5,18-i*4,4,2,0xffd36a);ell(4+i*5,17.5-i*4,2.5,1.2,0xfff4c0)}cap(4,18,20,6,.5,0xffffff)},
  htotem:()=>{rect(9,8,7,15,0xd8d0b8);ell(12.5,9,5,4,0xd8d0b8);rect(10,8,2,2,0xffb040);rect(14,8,2,2,0xffb040);poly([9,4,12,-1,16,4,12,6],0xff8a2a);poly([11,4,12,1,14,4],0xffe080)},
  vortex:()=>{for(let i=0;i<4;i++){const a=i*Math.PI/2,x=12+Math.cos(a)*7,y=12+Math.sin(a)*7;poly([x+Math.cos(a+1.6)*4,y+Math.sin(a+1.6)*4,x+Math.cos(a)*1.5,y+Math.sin(a)*1.5,x-Math.cos(a+1.6)*4,y-Math.sin(a+1.6)*4],0xd8dce4)}ell(12,12,2,2,0x5a2a6a)},
  mine:()=>{for(const [x,y] of [[7,15],[17,13],[12,6]]){ell(x,y,4,2.6,0x3a3a44);ell(x,y-1,1.3,1.3,0xff6a1a)}cap(7,15,12,6,.4,0xffb040);cap(17,13,12,6,.4,0xffb040)},
  caustic:()=>{ell(13,15,8,6,0x4a8a2a);ell(10,13,4,3,0x7ac83a);ell(16,16,3,2,0x6aaa30);cap(2,3,12,12,.6,0x8a6a3a);poly([11,10,14,13,15,9],0xc8ccd4)},
  knives:()=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;cap(12+Math.cos(a)*3,12+Math.sin(a)*3,12+Math.cos(a)*10,12+Math.sin(a)*10,.8,0xd8dce4)}ell(12,12,2.5,2.5,0x7aff9a)},
  ach:()=>{ell(12,10,8,8,0xd1a63a);ell(12,10,6,6,0xf0cf6a);poly([12,5,14,9,18,9,15,12,16,16,12,14,8,16,9,12,6,9,10,9],0xfff4c0);poly([7,16,5,23,9,21,12,23,10,16],0x8a2a2a);poly([17,16,19,23,15,21,12,23,14,16],0xa03030)},
  atlas:()=>{ell(12,12,10,10,0x3a6a8a);ell(12,12,8,8,0x2a4a6a);for(const [x,y] of [[8,8],[15,7],[11,15],[17,15]])ell(x,y,1.6,1.6,0xffd36a);cap(8,8,15,7,.5,0xc9a24a);cap(15,7,17,15,.5,0xc9a24a);cap(8,8,11,15,.5,0xc9a24a)},
  i_weapon:()=>{cap(5,20,16,6,1.2,0x7a5a32);poly([14,4,21,2,19,9],0xb8bcc4);ell(18,5,1.5,1.5,0xe8f4ff);rect(4,19,4,3,0x4a3018)},
  i_armour:()=>{poly([5,4,10,6,14,6,19,4,21,10,18,11,18,21,6,21,6,11,3,10],0x8a8f9a);rect(11,7,2,13,0x6a6e78);ell(12,9,2.5,1.5,0xb4bac4);rect(6,17,12,1,0x5a5e66)},
  i_ring:()=>{ell(12,13,7,7,0xd1a63a);ell(12,13,4.5,4.5,0);ell(12,6,3,3,0xc03030);ell(11,5,1,1,0xffa0a0)},
  i_amulet:()=>{qcurve([4,2],[12,14],[20,2],.7,.7,0xc9a24a);ell(12,15,5,6,0xd1a63a);ell(12,15,3,4,0x2fa890);ell(11,13,1,1.5,0xb8fff0)},
  i_offhand:()=>{poly([4,3,20,3,20,13,12,22,4,13],0x6a4a2a);poly([6,5,18,5,18,12,12,19,6,12],0x8a8f9a);poly([6,5,12,5,12,19,6,12],0xb4bac4);rect(11,5,2,14,0xc9a24a);rect(6,10,12,2,0xc9a24a)},
  i_helmet:()=>{poly([4,13,4,8,8,4,16,4,20,8,20,13,17,13,17,19,7,19,7,13],0x8a8f9a);poly([6,9,8,6,12,5,12,13,6,13],0xb4bac4);rect(7,13,10,3,0x3a3d46);rect(11,5,2,14,0x6a6e78);rect(9,15,2,2,0x1a1a22);rect(13,15,2,2,0x1a1a22)},
  i_gloves:()=>{poly([6,10,6,4,9,4,9,9,10,3,13,3,13,9,14,3,17,3,17,10,19,8,22,10,19,16,17,21,7,21,6,16],0x8a6a3a);poly([7,10,8,10,8,5,7,5],0xb88a50);rect(7,17,10,3,0x5a3e1e);rect(6,16,12,1,0xc9a24a)},
  i_boots:()=>{poly([7,3,15,3,15,13,21,15,21,21,5,21,5,15,7,15],0x6a4a2a);poly([7,3,10,3,10,15,7,15],0x8a6a3a);rect(5,19,16,2,0x3a2410);rect(7,8,8,1,0xc9a24a);rect(7,11,8,1,0xc9a24a)},
  i_belt:()=>{rect(2,9,20,6,0x5a3e1e);rect(2,9,20,1,0x8a6a3a);rect(2,14,20,1,0x3a2410);rect(9,7,6,10,0xc9a24a);rect(10,8,4,8,0x6a4a14);rect(11,10,2,4,0xe2b857);for(const x of [4,6,17,19])put(x,12,0x2a1a0a)},
  orb:()=>{ell(12,12,8,8,0xd8a83a);ell(12,12,6,6,0xf0d070);for(let i=0;i<3;i++){const a=i*2.09;cap(12,12,12+Math.cos(a)*6,12+Math.sin(a)*6,1,0x8a5a1a)}ell(12,12,2,2,0xfff4c0)},
  magnet:()=>{cap(6,4,6,13,2.5,0xc03020);cap(18,4,18,13,2.5,0xc03020);qcurve([6,13],[6,21],[12,21],2.5,2.5,0xc03020);qcurve([12,21],[18,21],[18,13],2.5,2.5,0xc03020);rect(4,2,5,3,0xd8d8e0);rect(16,2,5,3,0xd8d8e0)}
};
const ICONURL={};
const TYPES_ICON=['weapon','offhand','helmet','armour','gloves','boots','belt','amulet','ring'];
function iconURL(k){if(ICONURL[k])return ICONURL[k];srand(k.length*991+k.charCodeAt(0));newBuf(24,24);ICONS[k]();return ICONURL[k]=finish().toDataURL()}
for(const s of TYPES_ICON)defSprite('loot_'+s,24,24,1,()=>ICONS['i_'+s]());
const HDPR=Math.min(devicePixelRatio||1,2);
for(const [id,s] of [['orbL',150],['orbR',150],['mini',160]]){const c=$(id);c.width=c.height=Math.round(s*HDPR)}
function drawOrb(cv,frac,c1,c2,txt,sub,t,pulse){
  const S=cv.width,c=cv.getContext('2d'),R=S*.38,cx=S/2,cy=S/2;
  c.clearRect(0,0,S,S);
  const fr=c.createRadialGradient(cx,cy,R*.92,cx,cy,R*1.24);
  fr.addColorStop(0,'#2a1e0e');fr.addColorStop(.3,'#b08a3a');fr.addColorStop(.5,'#4a3414');fr.addColorStop(.78,'#d8b058');fr.addColorStop(1,'#1a1208');
  c.fillStyle=fr;c.beginPath();c.arc(cx,cy,R*1.22,0,7);c.fill();
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,x=cx+Math.cos(a)*R*1.24,y=cy+Math.sin(a)*R*1.24;
    c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#d8b058';c.beginPath();c.moveTo(R*.18,0);c.lineTo(0,R*.08);c.lineTo(-R*.06,0);c.lineTo(0,-R*.08);c.fill();c.restore()}
  c.save();c.beginPath();c.arc(cx,cy,R,0,7);c.clip();
  c.fillStyle='#0a0606';c.fillRect(0,0,S,S);
  const lvl=cy+R-2*R*clamp(frac,0,1);
  const lg=c.createLinearGradient(0,cy-R,0,cy+R);lg.addColorStop(0,c1);lg.addColorStop(1,c2);
  c.fillStyle=lg;c.beginPath();c.moveTo(cx-R,cy+R);
  for(let x=-R;x<=R;x+=2)c.lineTo(cx+x,lvl+Math.sin(x*.08/HDPR+t*2.5)*2.5*HDPR+Math.sin(x*.05/HDPR-t*1.7)*1.5*HDPR);
  c.lineTo(cx+R,cy+R);c.fill();
  c.fillStyle='rgba(255,255,255,.22)';
  for(let i=0;i<6;i++){const bx=cx+Math.sin(t*.7+i*2.1)*R*.6,by=cy+R-((t*14*HDPR+i*37*HDPR)%(2*R));if(by>lvl+4){c.beginPath();c.arc(bx,by,(1.2+i%2)*HDPR,0,7);c.fill()}}
  const sh=c.createRadialGradient(cx,cy,R*.45,cx,cy,R);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.7)');c.fillStyle=sh;c.fillRect(0,0,S,S);
  c.fillStyle='rgba(255,255,255,.17)';c.beginPath();c.ellipse(cx-R*.3,cy-R*.45,R*.45,R*.24,-.5,0,7);c.fill();
  c.restore();
  if(pulse>0){c.strokeStyle=`rgba(255,40,30,${pulse})`;c.lineWidth=4*HDPR;c.beginPath();c.arc(cx,cy,R*1.08,0,7);c.stroke()}
  c.textAlign='center';c.lineJoin='round';c.strokeStyle='#000';c.lineWidth=3.5*HDPR;
  c.font=`bold ${Math.round(S*.13)}px "Palatino Linotype",Georgia,serif`;c.fillStyle='#fff';
  c.strokeText(txt,cx,cy+S*.03);c.fillText(txt,cx,cy+S*.03);
  if(sub){c.font=`${Math.round(S*.075)}px "Palatino Linotype",Georgia,serif`;c.strokeText(sub,cx,cy+S*.14);c.fillStyle='#e8dfc8';c.fillText(sub,cx,cy+S*.14)}
}
/* ---------- mapa grande (segure Tab): área explorada + posição em tempo real ---------- */
const EXP=new Map(),EXC=6;                 // células de 6 unidades já vistas: valor = bioma (ou 9 = mar)
const BCOL=['#b8a26c','#8c9662','#6a6c72','#9c8660','#3e2c28'];
let expT=0,expB={x0:0,x1:0,z0:0,z1:0};
function revealMap(dt){
  expT-=dt;if(expT>0)return;expT=.25;
  const R=24,cx=Math.floor(P.pos.x/EXC),cz=Math.floor(P.pos.z/EXC),n=Math.ceil(R/EXC);
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
    if(i*i+j*j>n*n)continue;const x=cx+i,z=cz+j,k=x*100003+z;if(EXP.has(k))continue;
    const wx=(x+.5)*EXC,wz=(z+.5)*EXC;
    EXP.set(k,{x,z,b:SEA.on&&wz<shoreZ(wx)?9:(G.biome||0),r:solidAt(wx,wz)||solidAt(wx-1.5,wz-1.5)||solidAt(wx+1.5,wz+1.5)});
    expB.x0=Math.min(expB.x0,wx);expB.x1=Math.max(expB.x1,wx);expB.z0=Math.min(expB.z0,wz);expB.z1=Math.max(expB.z1,wz);
  }
}
function drawBigMap(){
  const cv=$('bigmap'),css=cv.clientWidth;if(!css)return;
  const S=Math.round(css*HDPR);if(cv.width!==S){cv.width=cv.height=S}
  const c=cv.getContext('2d'),pad=S*.07;
  c.clearRect(0,0,S,S);
  // moldura
  c.fillStyle='rgba(12,9,6,.86)';c.fillRect(0,0,S,S);
  c.strokeStyle='#8a6d32';c.lineWidth=3*HDPR;c.strokeRect(1.5*HDPR,1.5*HDPR,S-3*HDPR,S-3*HDPR);
  c.strokeStyle='#3a2a10';c.lineWidth=1*HDPR;c.strokeRect(6*HDPR,6*HDPR,S-12*HDPR,S-12*HDPR);
  // enquadra tudo que já foi explorado (mínimo 110 unidades)
  const span=Math.max(110,expB.x1-expB.x0+30,expB.z1-expB.z0+30),mx=(expB.x0+expB.x1)/2,mz=(expB.z0+expB.z1)/2;
  const sc=(S-pad*2)/span,W=(x,z)=>[S/2+(x-mx)*sc,S/2+(z-mz)*sc];
  // área explorada
  const cs=EXC*sc+1;
  for(const e of EXP.values()){const [x,y]=W(e.x*EXC,e.z*EXC);c.fillStyle=e.b===9?'#2e6e8c':e.r?'#4a3e30':BCOL[e.b];c.fillRect(x,y,cs,cs)}   // células com pedra ficam escuras
  // grade leve
  c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1;
  for(let g=Math.ceil((mx-span/2)/20)*20;g<mx+span/2;g+=20){const [x]=W(g,0);c.beginPath();c.moveTo(x,pad);c.lineTo(x,S-pad);c.stroke()}
  for(let g=Math.ceil((mz-span/2)/20)*20;g<mz+span/2;g+=20){const [,y]=W(0,g);c.beginPath();c.moveTo(pad,y);c.lineTo(S-pad,y);c.stroke()}
  const dotp=(x,z,col,r)=>{const [a,b]=W(x,z);if(a<pad||b<pad||a>S-pad||b>S-pad)return;c.fillStyle=col;c.fillRect(a-r/2,b-r/2,r,r)};
  for(const g of gems)dotp(g.mesh.position.x,g.mesh.position.z,'#5dffa0',2*HDPR);
  for(const e of enemies){if(e.dead||e.boss)continue;const dx=e.g.position.x-P.pos.x,dz=e.g.position.z-P.pos.z;
    if(e.rar===2)dotp(e.g.position.x,e.g.position.z,'#ffc040',5*HDPR);else if(dx*dx+dz*dz<50*50)dotp(e.g.position.x,e.g.position.z,e.rar?'#6aa8ff':'#e04030',2.5*HDPR)}
  for(const m of minions)dotp(m.g.position.x,m.g.position.z,'#7fe8ff',3*HDPR);
  for(const s of EV.shrines)dotp(s.x,s.z,s.S.col,7*HDPR);if(EV.breach)dotp(EV.breach.x,EV.breach.z,'#c03aff',9*HDPR);if(EV.cart)dotp(EV.cart.x,EV.cart.z,'#7aff9a',8*HDPR);
  // início
  {const [a,b]=W(0,0);c.strokeStyle='#e2b857';c.lineWidth=2*HDPR;c.beginPath();c.moveTo(a,b+5*HDPR);c.lineTo(a,b-9*HDPR);c.stroke();
    c.fillStyle='#e2b857';c.beginPath();c.moveTo(a,b-9*HDPR);c.lineTo(a+8*HDPR,b-6*HDPR);c.lineTo(a,b-3*HDPR);c.fill()}
  // chefe
  if(G.bossEnt&&!G.bossEnt.dead){const [a,b]=W(G.bossEnt.g.position.x,G.bossEnt.g.position.z);
    c.fillStyle='#ffb030';c.strokeStyle='#000';c.lineWidth=2*HDPR;c.beginPath();c.arc(a,b,7*HDPR,0,7);c.fill();c.stroke();
    c.fillStyle='#000';c.fillRect(a-3*HDPR,b-2*HDPR,2*HDPR,2*HDPR);c.fillRect(a+1*HDPR,b-2*HDPR,2*HDPR,2*HDPR)}
  // você: seta na direção do movimento, com pulso
  {const [a,b]=W(P.pos.x,P.pos.z),ang=Math.atan2(P.dir.z,P.dir.x),t=performance.now()/1000,pr=(9+4*Math.sin(t*5))*HDPR;
    c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1.5*HDPR;c.beginPath();c.arc(a,b,pr,0,7);c.stroke();
    c.save();c.translate(a,b);c.rotate(ang);c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=1.5*HDPR;
    c.beginPath();c.moveTo(8*HDPR,0);c.lineTo(-5*HDPR,5*HDPR);c.lineTo(-2*HDPR,0);c.lineTo(-5*HDPR,-5*HDPR);c.closePath();c.fill();c.stroke();c.restore()}
  // textos
  c.textAlign='center';c.font=`${Math.round(16*HDPR)}px "Palatino Linotype",Georgia,serif`;c.fillStyle='#e2b857';
  c.fillText(BIOMES[G.biome||0].name,S/2,pad*.62);
  c.textAlign='left';c.font=`${Math.round(11*HDPR)}px "Segoe UI",sans-serif`;c.fillStyle='#cdbf98';
  const lg=[['#fff','Você'],['#e2b857','Início'],['#ffb030','Chefe'],['#ffc040','Raro'],['#e04030','Monstros'],['#7fe8ff','Zumbis']];
  let lx=pad;const ly=S-pad*.4;for(const [col,txt] of lg){c.fillStyle=col;c.fillRect(lx,ly-7*HDPR,7*HDPR,7*HDPR);c.fillStyle='#cdbf98';c.fillText(txt,lx+11*HDPR,ly);lx+=c.measureText(txt).width+26*HDPR}
  const bar=20*sc;c.fillStyle='#cdbf98';c.fillRect(S-pad-bar,ly-4*HDPR,bar,2*HDPR);c.textAlign='right';c.fillText('20 m',S-pad,ly-8*HDPR);
}
function drawMini(){
  const cv=$('mini'),S=cv.width,c=cv.getContext('2d'),R=S/2-4*HDPR,sc=R/45,h=S/2;
  c.clearRect(0,0,S,S);c.save();c.translate(h,h);c.rotate(CAMR.yaw);c.translate(-h,-h);   // minimapa gira junto com a câmera
  c.save();c.beginPath();c.arc(h,h,R,0,7);c.clip();
  c.fillStyle='rgba(10,8,6,.74)';c.fillRect(0,0,S,S);
  if(SEA.on){c.fillStyle='rgba(40,110,150,.6)';c.beginPath();c.moveTo(0,0);
    for(let px=0;px<=S;px+=4){const wz=shoreZ(P.pos.x+(px-h)/sc);c.lineTo(px,h+(wz-P.pos.z)*sc)}c.lineTo(S,0);c.fill()}
  if(TERR.on){c.fillStyle='rgba(150,130,100,.55)';const n=Math.ceil(45),bx=Math.floor(P.pos.x),bz=Math.floor(P.pos.z),cw=Math.max(1,sc)+.5;   // pedras e muros do terreno
    for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){if(i*i+j*j>n*n||!terrH(bx+i,bz+j))continue;c.fillRect(h+(bx+i-P.pos.x)*sc,h+(bz+j-P.pos.z)*sc,cw,cw)}}
  c.strokeStyle='rgba(200,170,100,.12)';c.lineWidth=1;for(const rr_ of [R*.33,R*.66]){c.beginPath();c.arc(h,h,rr_,0,7);c.stroke()}
  const dotp=(x,z,col,r)=>{const dx=(x-P.pos.x)*sc,dz=(z-P.pos.z)*sc;if(dx*dx+dz*dz>R*R)return;c.fillStyle=col;c.fillRect(h+dx-r/2,h+dz-r/2,r,r)};
  for(const g of gems)dotp(g.mesh.position.x,g.mesh.position.z,'#5dffa0',2*HDPR);
  for(const e of enemies)if(!e.dead&&!e.boss)dotp(e.g.position.x,e.g.position.z,'#e04030',2.5*HDPR);
  for(const m of minions)dotp(m.g.position.x,m.g.position.z,'#7fe8ff',3*HDPR);
  for(const s of EV.shrines)dotp(s.x,s.z,s.S.col,7*HDPR);if(EV.breach)dotp(EV.breach.x,EV.breach.z,'#c03aff',9*HDPR);if(EV.cart)dotp(EV.cart.x,EV.cart.z,'#7aff9a',8*HDPR);
  c.restore();
  if(G.bossEnt&&!G.bossEnt.dead){let dx=(G.bossEnt.g.position.x-P.pos.x)*sc,dz=(G.bossEnt.g.position.z-P.pos.z)*sc;const d=Math.hypot(dx,dz);
    if(d>R-6*HDPR){dx*=(R-6*HDPR)/d;dz*=(R-6*HDPR)/d}
    c.fillStyle='#ffb030';c.strokeStyle='#000';c.lineWidth=1.5*HDPR;c.beginPath();c.arc(h+dx,h+dz,5*HDPR,0,7);c.fill();c.stroke()}
  c.fillStyle='#fff';c.beginPath();c.arc(h,h,3*HDPR,0,7);c.fill();
  c.strokeStyle='#c9a24a';c.lineWidth=3*HDPR;c.beginPath();c.arc(h,h,R,0,7);c.stroke();
  c.strokeStyle='#3a2a10';c.lineWidth=1.5*HDPR;c.beginPath();c.arc(h,h,R-2.5*HDPR,0,7);c.stroke();
  c.restore();
}

