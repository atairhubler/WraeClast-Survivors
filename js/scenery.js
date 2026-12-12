'use strict';
/* ---- cenário ---- */
function wrapNoise(g,seed){
  srand(seed);const r=[];for(let i=0;i<g*g;i++)r.push(rand());
  const sm=t=>t*t*(3-2*t);
  return (u,v)=>{const x=u*g,y=v*g,xi=Math.floor(x),yi=Math.floor(y),xf=sm(x-xi),yf=sm(y-yi);
    const a=r[(yi%g)*g+(xi%g)],b=r[(yi%g)*g+((xi+1)%g)],c=r[((yi+1)%g)*g+(xi%g)],d=r[((yi+1)%g)*g+((xi+1)%g)];
    const t=a+(b-a)*xf,u2=c+(d-c)*xf;return t+(u2-t)*yf};
}
function makeGroundCanvas(){
  const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;
  const c=cv.getContext('2d'),im=c.createImageData(N,N),d=im.data;
  const n1=wrapNoise(4,11),n2=wrapNoise(8,22),n3=wrapNoise(16,33),n4=wrapNoise(64,44);
  const T=[0xa8925c,0xb6a066,0xc4ad70,0xd0ba7c,0xdbc78b],bay=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const px=(x,y,col)=>{x=((x%N)+N)%N;y=((y%N)+N)%N;const i=(y*N+x)*4;d[i]=col>>16&255;d[i+1]=col>>8&255;d[i+2]=col&255;d[i+3]=255};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const u=x/N,v=y/N;
    let val=.42*n1(u,v)+.28*n2(u,v)+.18*n3(u,v)+.12*n4(u,v);
    val+=Math.sin((v*46+n1(u,v)*7)*Math.PI)*.03;                  // ondulações de vento
    val+=(bay[(y&3)*4+(x&3)]/16-.5)*.1;
    px(x,y,T[Math.max(0,Math.min(4,Math.floor((val-.28)*12.5)))]);
  }
  srand(77);
  for(let i=0;i<150;i++){                                          // pedrinhas
    const x=Math.floor(rand()*N),y=Math.floor(rand()*N),rx=1+Math.floor(rand()*3),ry=Math.max(1,rx-1),g=rand()<.5?0x8e8a80:0x76726a;
    for(let j=-ry;j<=ry+1;j++)for(let k=-rx;k<=rx+1;k++){
      const e1=(k/ (rx+.5))**2+(j/(ry+.5))**2;
      if(e1<=1)px(x+k,y+j,e1<.25&&k<=0&&j<=0?0xb4b0a4:g);
      else if((k-1)**2/((rx+.5)**2)+(j-1)**2/((ry+.5)**2)<=1)px(x+k,y+j,0x6a5a38);
    }
  }
  for(let i=0;i<34;i++){                                           // algas secas
    let x=Math.floor(rand()*N),y=Math.floor(rand()*N);const dx=rand()<.5?1:-1,len=4+Math.floor(rand()*8);
    for(let k=0;k<len;k++){px(x,y,k%3?0x4a5a30:0x5f7038);x+=dx;if(rand()<.4)y+=rand()<.5?1:-1}
  }
  for(let i=0;i<50;i++){const x=Math.floor(rand()*N),y=Math.floor(rand()*N);px(x,y,0xeee6d2);if(rand()<.5)px(x+1,y,0xcfc6ae)}   // conchinhas
  for(let i=0;i<22;i++){const x=Math.floor(rand()*N),y=Math.floor(rand()*N),l=3+Math.floor(rand()*7);for(let k=0;k<l;k++)px(x+k,y+(k>>1),0x8f7a48)} // rachaduras
  c.putImageData(im,0,0);return cv;
}
const gtex=canvasTex(makeGroundCanvas());
gtex.wrapS=gtex.wrapT=THREE.RepeatWrapping;gtex.minFilter=THREE.LinearMipmapLinearFilter;gtex.generateMipmaps=true;
gtex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const GT=32;gtex.repeat.set(600/GT,600/GT);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.MeshBasicMaterial({map:gtex}));
ground.rotation.x=-Math.PI/2;scene.add(ground);

/* poças (água / areia molhada): decalques no chão */
function drawPuddle(kind,seed){
  const N=128;srand(seed);
  const s1=rand()*6,s2=rand()*6,s3=rand()*6,water=kind==='water';
  const cols=water?{edge:0xe8f0ea,rim:0x3a6f8c,a:0x4a8fae,b:0x5fa8c9,hi:0xb4e0ee}:{edge:0x9a8654,rim:0x8c784a,a:0x9f8b58,b:0xa89462,hi:0xb8a470};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const dx=(x+.5-N/2)/(N/2),dy=(y+.5-N/2)/(N/2),dd=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
    const R=.78+.12*Math.sin(3*a+s1)+.07*Math.sin(5*a+s2)+.04*Math.sin(9*a+s3);
    if(dd>R)continue;
    let c;
    if(dd>R-.07)c=cols.edge;else if(dd>R-.16)c=cols.rim;
    else{const n=Math.sin(x*.21+s1)+Math.sin(y*.37+s2)+Math.sin((x+y)*.13+s3);c=n>.6?cols.b:cols.a;
      if(water&&((y%9===3&&((x+(y>>2)*7)%23)<8)||(y%13===7&&((x*3+y)%29)<6)))c=cols.hi}
    put(x,y,c);
  }
}
const FLAT={flat:true,noOutline:true,center:true};
defSprite('puddle_water1',128,128,1,()=>drawPuddle('water',3),FLAT);
defSprite('puddle_water2',128,128,1,()=>drawPuddle('water',9),FLAT);
defSprite('puddle_wet1',128,128,1,()=>drawPuddle('wet',5),FLAT);
defSprite('puddle_wet2',128,128,1,()=>drawPuddle('wet',12),FLAT);

function drawRock(w,h,seed,moss,base=0x7e7a72){
  srand(seed);
  const pts=[],cx=w/2,cy=h*.58,rx=w/2-2,ry=h*.42;
  for(let i=0;i<13;i++){const a=i/13*Math.PI*2,k=rr(.82,1.05);let y=cy+Math.sin(a)*ry*k;if(y>h-3)y=h-3;pts.push(cx+Math.cos(a)*rx*k,y)}
  poly(pts,base);
  poly(pts.map((v,i)=>i%2?cy-(cy-v)*.72-2:cx-(cx-v)*.72-1.5),shade(base,1.22));
  poly(pts.map((v,i)=>i%2?cy-(cy-v)*.4-4:cx-(cx-v)*.4-3),shade(base,1.4));
  for(let i=0;i<3;i++){const x=rr(w*.25,w*.75),y=rr(h*.35,h*.8);cap(x,y,x+rr(-4,4),y+rr(3,7),.5,0x4e4a46)}
  if(moss)for(let i=0;i<14;i++)put(rr(w*.2,w*.8),rr(h*.2,h*.45),i%2?0x5a7a3a:0x6f8f45);
}
defSprite('rock1',32,24,1,()=>drawRock(32,24,5,true));
defSprite('rock2',44,32,1,()=>drawRock(44,32,8,false));
defSprite('rock3',22,16,1,()=>drawRock(22,16,13,true));

defSprite('palm',64,96,1,()=>{
  qcurve([28,94],[26,60],[32,30],3.8,2.2,0x7a5a33,34);
  qcurve([29,94],[27,60],[33,30],1.2,.8,0x9a7a48,34);
  for(let i=1;i<15;i++){const a=qpt([28,94],[26,60],[32,30],i/15);cap(a[0]-3.2,a[1],a[0]+2.4,a[1]+1,.5,0x4e3a20)}
  const F=[[-1,12],[-.8,4],[.8,4],[1,12],[-.45,-7],[.45,-7],[0,-14],[-.2,8],[.2,8]];
  F.forEach(([dir,ey],k)=>{
    const end=[32+dir*25,28+ey],ctrl=[32+dir*13,28-13+Math.min(0,ey)*.3];
    qcurve([32,28],ctrl,end,1.7,.6,k%2?0x2f5f26:0x3a6a2a,18);
    for(let t=.12;t<=1;t+=.07){const p=qpt([32,28],ctrl,end,t),L=5*(1-t*.45);
      cap(p[0],p[1],p[0]-2.4,p[1]+L,.7,0x4f8f3a,.3);cap(p[0],p[1],p[0]+2.4,p[1]+L-1,.7,0x6aa84a,.3)}
  });
  ell(30,32,2.2,2.2,0x5a3a1a);ell(35,33,2.2,2.2,0x4a2e14);put(29,31,0x8a6a3a);
});
defSprite('tuft',16,14,1,()=>{for(let i=0;i<9;i++){const x=rr(4,12);cap(8,12,x+rr(-3,3),rr(1,8),.7,i%2?0x8a9a3a:0xa8b04a,.2)}});
defSprite('crate',24,24,1,()=>{
  poly([2,8,10,3,22,6,14,11],0xa8845a);poly([2,8,14,11,14,22,2,19],0x7a5a38);poly([14,11,22,6,22,17,14,22],0x6a4c2e);
  cap(2,13,14,16.5,.4,0x4a3622);cap(14,16.5,22,11.5,.4,0x3e2c1a);cap(6,6,18,9,.4,0x8a6a44);
  put(4,10,0x2a2018);put(12,13,0x2a2018);put(20,9,0x2a2018);
});
defSprite('shiprib',48,64,1,()=>{
  rect(4,46,34,4,0x5a3e24);rect(10,30,24,3,0x4e3420);
  for(let k=0;k<3;k++){const x0=8+k*14;
    qcurve([x0,62],[x0-9,34],[x0+8,8+k*7],3.6,1.8,0x6a4a2e,30);
    qcurve([x0-1,62],[x0-10,34],[x0+6,9+k*7],1,.6,0x8a6a44,30);
    for(let i=0;i<3;i++)put(x0+rr(-3,3),rr(20,56),0xd8d0b8);
  }
  for(let i=0;i<6;i++)cap(6+i*6,10+i%3*5,5+i*6,18+i%3*5,.7,0x2f5f2a,.3);
});
defSprite('bone',24,8,1,()=>{cap(5,4,19,4,1.5,0xe8e0c8);for(const x of [4,20]){ell(x,2.8,2.1,2.1,0xe8e0c8);ell(x,5.2,2.1,2.1,0xe8e0c8)}},{center:true});
defSprite('plank',40,10,1,()=>{rect(1,2,38,6,0x8a6a44);rect(1,2,38,1,0xa88458);rect(1,7,38,1,0x5a4228);cap(5,4,14,5,.4,0x5a4228);cap(20,5,32,4,.4,0x5a4228);put(3,4,0x2a2018);put(36,5,0x2a2018);rect(30,2,3,6,0x4e3a20)},{center:true});
defSprite('skull',14,14,1,()=>{ell(7,6,5,5,0xe6e1cd);rect(4,9,6,3,0xe6e1cd);rect(4,5,2,2,0x1a1018);rect(8,5,2,2,0x1a1018);put(7,8,0x1a1018)});
/* cenário dos biomas */
defSprite('tuftg',16,14,1,()=>{for(let i=0;i<9;i++){const x=rr(4,12);cap(8,12,x+rr(-3,3),rr(1,8),.7,i%2?0x4f8f3a:0x6aa84a,.2)}});
defSprite('fern',28,20,1,()=>{for(const [dir,ey] of [[-1,3],[-.6,-4],[0,-9],[.6,-4],[1,3]]){const end=[14+dir*12,16+ey],ctrl=[14+dir*6,8];
  qcurve([14,18],ctrl,end,1,.4,0x2f6f2a,10);
  for(let t=.2;t<=1;t+=.12){const p=qpt([14,18],ctrl,end,t);cap(p[0],p[1],p[0]-1.8,p[1]+2.5,.6,0x4f9f3a,.2);cap(p[0],p[1],p[0]+1.8,p[1]+2.5,.6,0x6aa84a,.2)}}});
defSprite('pillar',22,46,1,()=>{rect(2,40,18,5,0x6a6a6e);rect(3,38,16,2,0x7a7a7e);poly([4,38,18,38,18,12,15,8,13,11,10,6,7,10,4,9],0x8a8a8e);
  for(const x of [7,11,15])rect(x,13,1,25,0x6a6a70);cap(9,20,12,28,.5,0x4a4a50);rect(4,22,3,2,0x5a7a3a);rect(15,31,2,2,0x5a7a3a)});
defSprite('brazier',16,30,1,()=>{cap(4,28,8,18,.8,0x3a3a40);cap(12,28,8,18,.8,0x3a3a40);cap(8,28,8,18,.8,0x2a2a30);
  poly([2,14,14,14,12,19,4,19],0x4a4a52);rect(2,13,12,2,0x6a6a72);
  poly([3,13,5,6,7,10,8,2,10,9,12,5,13,13],0xff7a1a);poly([5,13,7,8,8,11,9,6,11,13],0xffc04a);ell(8,12,1.5,1.5,0xfff0b0)});
defSprite('obelisk',24,58,1,()=>{poly([5,56,19,56,17,12,7,12],0x8a7a5a);poly([7,12,17,12,12,2],0x9a8a6a);rect(4,52,16,5,0x6a5a40);
  for(let y=16;y<50;y+=6){rect(9,y,6,1,0x40e0d0);put(9,y+2,0x40e0d0);put(14,y+3,0x40e0d0)}
  cap(16,20,15,40,.5,0x5a4a32);for(let i=0;i<8;i++)put(rr(7,17),rr(30,54),0x5a7a3a)});
defSprite('spike',18,34,1,()=>{poly([3,32,15,32,11,10,9,1,7,12],0x1e1a1e);poly([9,2,7,12,3,32,8,32],0x34303a);cap(10,14,11,28,.5,0xff5a1a);put(9,20,0xffb030);rect(2,30,14,3,0x2a2026)});
defSprite('rockd1',32,24,1,()=>drawRock(32,24,5,false,0x3e3438));
defSprite('rockd2',44,32,1,()=>drawRock(44,32,8,false,0x3e3438));
function drawLava(seed){
  const N=128;srand(seed);const s1=rand()*6,s2=rand()*6,s3=rand()*6;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const dx=(x+.5-N/2)/(N/2),dy=(y+.5-N/2)/(N/2),dd=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
    const R=.78+.12*Math.sin(3*a+s1)+.07*Math.sin(5*a+s2)+.04*Math.sin(9*a+s3);
    if(dd>R)continue;
    const n=Math.sin(x*.19+s1)+Math.sin(y*.31+s2)+Math.sin((x-y)*.11+s3);
    put(x,y,dd>R-.08?0x2a1a14:dd>R-.16?0x6a1e08:n>1.6?0xf8c060:n>.5?0xe0801e:0xc04a12);
  }
}
defSprite('lava1',128,128,1,()=>drawLava(7),FLAT);
defSprite('lava2',128,128,1,()=>drawLava(19),FLAT);

/* ---- brilhos e texturas auxiliares ---- */
const glowTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d');
  const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=g;c.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t})();
const teleTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');
  const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,40,30,.05)');g.addColorStop(.8,'rgba(255,50,30,.5)');g.addColorStop(.93,'rgba(255,200,160,1)');g.addColorStop(1,'rgba(255,60,40,0)');
  c.fillStyle=g;c.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t})();
const glowG=new THREE.PlaneGeometry(1,1);
function glowMat(color,op=1){return new THREE.MeshBasicMaterial({map:glowTex,color,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})}
function glowBB(color,size,op){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.scale.set(size,size,1);return m}
function glowFlat(color,size,op){const m=new THREE.Mesh(glowG,glowMat(color,op));m.scale.setScalar(size);m.rotation.x=-Math.PI/2;return m}

/* vento: palmeiras, grama e samambaias balançam (shader no material do cenário) */
var WIND={value:0};
function swayMat(mat,amp){
  mat.onBeforeCompile=sh=>{sh.uniforms.uWind=WIND;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uWind;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed.x+=(sin(uWind*1.7+modelMatrix[3].x*.35+modelMatrix[3].z*.21)+.4*sin(uWind*3.1+modelMatrix[3].x))*uv.y*uv.y*${amp.toFixed(3)};`)};
  mat.customProgramCacheKey=()=>'sway'+amp;
}
/* ---- decoração (infinita por "wrap") ---- */
const decor=[];const DS=150;const DGLOW=[];
const DECOR={
  palm:{keys:['palm'],n:30,bb:1},
  rock:{keys:['rock1','rock2','rock3'],n:46,bb:1},
  rib:{keys:['shiprib'],n:8,bb:1},
  crate:{keys:['crate'],n:10,bb:1},
  skull:{keys:['skull'],n:8,bb:1},
  tuft:{keys:['tuft'],n:80,bb:1,noShadow:1},
  wood:{keys:['plank'],n:22,y:.06},
  wet:{keys:['puddle_wet1','puddle_wet2'],n:30,y:.04,sc:[.45,1.0]},
  water:{keys:['puddle_water1','puddle_water2'],n:14,y:.07,sc:[.4,.85]},
  bone:{keys:['bone'],n:22,y:.08},
  tuftg:{keys:['tuftg'],n:70,bb:1,noShadow:1},
  fern:{keys:['fern'],n:40,bb:1},
  pillar:{keys:['pillar'],n:22,bb:1},
  brazier:{keys:['brazier'],n:14,bb:1,glow:0xff8a2a,gy:(30-9)*PXU,gs:3},
  obelisk:{keys:['obelisk'],n:12,bb:1,glow:0x40e0d0,gy:(58-30)*PXU,gs:3.2},
  spike:{keys:['spike'],n:30,bb:1},
  rockd:{keys:['rockd1','rockd2'],n:40,bb:1},
  lava:{keys:['lava1','lava2'],n:12,y:.07,sc:[.4,.8],glow:0xff6a1a}
};
const decMats={};
const SWAY={palm:.28,tuft:.1,tuftg:.1,fern:.12};   // quanto cada planta balança com o vento
function decMat(key,flat){
  const id=key+(flat?'f':'b');
  if(decMats[id])return decMats[id];
  const m=decMats[id]=new THREE.MeshBasicMaterial(Object.assign({map:spriteTex(key,0,0),alphaTest:.5},flat?{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}:{}));
  if(SWAY[key])swayMat(m,SWAY[key]);
  return m;
}
function decVMat(key){const id=key+'v';if(decMats[id])return decMats[id];const m=decMats[id]=VMAT.clone();if(SWAY[key])swayMat(m,SWAY[key]*.6);return m}
function addDecor(kind){
  const D=DECOR[kind],key=D.keys[Math.floor(Math.random()*D.keys.length)],S=SPR[key];
  const g=new THREE.Group();
  const m=D.bb?new THREE.Mesh(voxGeo(key,0),decVMat(key)):new THREE.Mesh(S.geo,decMat(key,true));
  if(D.bb){
    m.rotation.y=rnd(0,6.283);g.add(m);
    if(!D.noShadow){const sh=new THREE.Mesh(discG,mShadow);sh.rotation.x=-Math.PI/2;sh.position.set(0,.04,0);sh.scale.set(S.w*PXU*.4,S.w*PXU*.3,1);g.add(sh)}
  }else{
    m.rotation.x=-Math.PI/2;m.position.y=D.y;g.add(m);g.rotation.y=rnd(0,6.28);
    if(D.sc)g.scale.setScalar(rnd(D.sc[0],D.sc[1]));
  }
  if(D.glow){
    const gl=D.bb?glowBB(D.glow,D.gs,.6):glowFlat(D.glow,8,.22);
    if(D.bb){gl.rotation.x=0;gl.position.set(0,D.gy,.05);m.add(gl);gl.userData.light=true}else{gl.position.y=.12;g.add(gl)}
    gl.userData.op=gl.material.opacity;gl.userData.ph=rnd(0,6);DGLOW.push(gl);
    if(D.bb){const gf=glowFlat(D.glow,7,.3);gf.position.y=.1;g.add(gf);gf.userData.op=.3;gf.userData.ph=gl.userData.ph;DGLOW.push(gf)}   // luz do fogo no chão
  }
  g.userData.bx=rnd(-DS/2,DS/2);g.userData.bz=rnd(-DS/2,DS/2);g.userData.kind=kind;
  scene.add(g);decor.push(g);
}
for(const k in DECOR)for(let i=0;i<DECOR[k].n;i++)addDecor(k);

/* ---------- player ---------- */
const playerG=new THREE.Group();
const pSpr=makeSpr('witch');playerG.add(pSpr.g);
const orbGlow=glowBB(0x7fe8ff,2.2,.8);orbGlow.position.set((31-20)*PXU,(48-6)*PXU,.05);pSpr.spr.add(orbGlow);
scene.add(playerG);

