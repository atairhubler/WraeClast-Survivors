'use strict';
/* ---------- fx ---------- */
function explosion(pos,r,color,dur=0.35){
  addLight(pos.x,pos.z,Math.min(.45,.14+r*.03),dur*1.8);
  const flat=glowFlat(color,1,.95),bb=glowBB(color,1,.85);
  flat.position.set(pos.x,.12,pos.z);bb.position.set(pos.x,.9,pos.z);scene.add(flat,bb);
  burst(pos,color,Math.min(30,8+Math.floor(r*3)),r*2.4,.55,.28);
  for(let i=0;i<Math.min(10,3+r);i++){const a=rnd(0,6.283),s=rnd(.5,1.4);emit(PNORM,pos.x,.8,pos.z,Math.cos(a)*s,rnd(1,2.5),Math.sin(a)*s,rnd(.5,.9),rnd(.3,.6),0x5a524a,-1.2,1.2)} // fumaça
  const f={t:0,max:dur,update(dt){this.t+=dt;const k=Math.min(1,this.t/this.max),s=.5+2*r*Math.sqrt(k);flat.scale.setScalar(s*1.1);bb.scale.setScalar(s*.75);flat.material.opacity=.95*(1-k);bb.material.opacity=.85*(1-k)*(1-k);return this.t<this.max},
    kill(){scene.remove(flat,bb);flat.material.dispose();bb.material.dispose()}};
  fxs.push(f);
}
function ringFx(pos,r,color,dur=0.5){
  const mat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false});
  const m=new THREE.Mesh(ringG,mat);m.rotation.x=-Math.PI/2;m.position.set(pos.x,.15,pos.z);scene.add(m);
  const fl=glowFlat(color,1,.5);fl.position.set(pos.x,.1,pos.z);scene.add(fl);
  const n=Math.min(48,Math.floor(r*5));
  for(let i=0;i<n;i++){const a=i/n*6.283+rnd(-.1,.1),v=r/dur*.92;emit(PADD,pos.x+Math.cos(a)*.3,rnd(.3,1.2),pos.z+Math.sin(a)*.3,Math.cos(a)*v,rnd(.2,1.6),Math.sin(a)*v,dur*.9,.26,color,0,0)}
  const f={t:0,max:dur,update(dt){this.t+=dt;const k=this.t/this.max;m.scale.setScalar(.3+r*k);mat.opacity=.8*(1-k);fl.scale.setScalar(2*(.3+r*k));fl.material.opacity=.5*(1-k);return k<1},
    kill(){scene.remove(m,fl);mat.dispose();fl.material.dispose()}};
  fxs.push(f);
}
function shatter(pos){explosion(pos,2.2,0xbfeaff,.3);sfx('shatter')}
function lineFx(pts,color){
  const a=pts[0],b=pts[1],len=a.distanceTo(b),segs=Math.max(3,Math.ceil(len/1.5)),j=Math.min(.9,.35+len*.02);
  const lines=[];
  for(let k=0;k<3;k++){
    const arr=[];
    for(let i=0;i<=segs;i++){const t=i/segs,mid=i>0&&i<segs;
      arr.push(new THREE.Vector3(a.x+(b.x-a.x)*t+(mid?rnd(-j,j):0),a.y+(b.y-a.y)*t+(mid?rnd(-j,j):0),a.z+(b.z-a.z)*t+(mid?rnd(-j,j):0)));
      if(k===0&&mid&&Math.random()<.5)emit(PADD,arr[i].x,arr[i].y,arr[i].z,rnd(-3,3),rnd(-1,3),rnd(-3,3),.25,.18,color,6,1);
    }
    const geo=new THREE.BufferGeometry().setFromPoints(arr);
    const mat=new THREE.LineBasicMaterial({color:k===0?0xffffff:color,transparent:true,opacity:k===0?1:.6,blending:THREE.AdditiveBlending,depthWrite:false});
    const l=new THREE.Line(geo,mat);scene.add(l);lines.push(l);
  }
  const f={t:0,max:.18,update(dt){this.t+=dt;const k=1-this.t/this.max;for(const l of lines)l.material.opacity=Math.max(0,k);return this.t<this.max},
    kill(){for(const l of lines){scene.remove(l);l.geometry.dispose();l.material.dispose()}}};
  fxs.push(f);
}

/* ---------- impacto: tremor de tela, micro-pausa, clarão ---------- */
const JUICE={shake:0,stop:0};
function addShake(a){a*=CFG.shake;if(a>0)JUICE.shake=Math.min(1.4,Math.max(JUICE.shake,a))}
function hitStop(t){JUICE.stop=Math.max(JUICE.stop,t)}
function screenFlash(color,op){const f=$('flash');f.style.transition='none';f.style.background=color;f.style.opacity=op;void f.offsetWidth;f.style.transition='opacity .4s ease-out';f.style.opacity=0}
function flashFx(x,y,z,color,size,dur=.15){
  const m=glowBB(color,size,1);m.position.set(x,y,z);scene.add(m);
  fxs.push({t:0,update(dt){this.t+=dt;const k=this.t/dur;m.material.opacity=1-k;m.scale.setScalar(size*(1+k*.4));return k<1},kill(){scene.remove(m);m.material.dispose()}});
}

/* ---------- marcas no chão (queimado, gelo, sangue) ---------- */
function decalBlob(N,seed,fn){srand(seed);const s=[rand()*6,rand()*6,rand()*6];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(x+.5-N/2)/(N/2),dy=(y+.5-N/2)/(N/2),r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);const c=fn(r,a,s,x,y);if(c!==null)put(x,y,c)}}
defSprite('dec_scorch',64,64,1,()=>decalBlob(64,21,(r,a,s)=>{
  const R=.62+.1*Math.sin(5*a+s[0])+.06*Math.sin(9*a+s[1]),ray=R+.32*Math.pow(Math.max(0,Math.sin(11*a+s[2])),8);
  if(r>Math.max(R,ray))return null;
  if(r<R*.35)return rand()<.04?0xff7a1a:0x161210;if(r<R*.7)return 0x26201a;if(r<R)return 0x3a3024;return 0x4a3e2c}),FLAT);
defSprite('dec_frost',64,64,1,()=>decalBlob(64,31,(r,a,s)=>{
  const R=.42+.52*Math.pow(Math.abs(Math.cos(3*a+s[0]*.1)),6)+.05*Math.sin(13*a+s[1]);
  if(r>R)return null;
  if(rand()<.05)return 0xffffff;if(r<R*.4)return 0xe4f7ff;if(r<R*.75)return 0xb0e0f2;return 0x78b8d6}),FLAT);
for(const [k,sd] of [['dec_splat1',41],['dec_splat2',57]])defSprite(k,64,64,1,()=>{
  decalBlob(64,sd,(r,a,s)=>{const R=.42+.1*Math.sin(5*a+s[0])+.07*Math.sin(8*a+s[1]);return r<R?(r<R*.6?0xffffff:0xc8c8c8):null});
  for(let i=0;i<7;i++){const a=rand()*6.283,d=rr(.55,.9)*32,rad=rr(1.5,3.5);ell(32+Math.cos(a)*d,32+Math.sin(a)*d,rad,rad,0xd8d8d8)}
},FLAT);
const decals=[];
function addDecal(key,x,z,size,color=0xffffff,life=6,op=.85){
  if(decals.length>=140){const o=decals.shift();scene.remove(o.m);o.m.material.dispose()}
  const S=SPR[key];
  const mat=new THREE.MeshBasicMaterial({map:spriteTex(key,0,0),transparent:true,depthWrite:false,color,opacity:op,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const m=new THREE.Mesh(S.geo,mat);m.rotation.x=-Math.PI/2;m.rotation.z=rnd(0,6.28);m.scale.setScalar(size/(S.w*PXU));
  m.position.set(x,.06+(decals.length%25)*.003,z);scene.add(m);
  decals.push({m,t:0,life,op});
}
function updateDecals(dt){
  for(let i=decals.length-1;i>=0;i--){const d=decals[i];d.t+=dt;const k=d.t/d.life;
    if(k>=1){scene.remove(d.m);d.m.material.dispose();decals.splice(i,1)}else if(k>.6)d.m.material.opacity=d.op*(1-(k-.6)/.4)}
}

/* ---------- corpos: animação de queda gerada a partir do sprite ---------- */
function deathKey(key){
  const dk=key+'#d';if(SPR[dk])return dk;
  const S=SPR[key],W=Math.max(S.w,S.h)*2,H=S.h;
  defSprite(dk,W,H,7,f=>{
    const base=spriteCanvas(key,0,0),cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
    const a=[0,.35,.85,1.3,1.5708,1.5708,1.5708][f];
    c.translate(W/2,H-1-(S.w/2)*Math.sin(a)*.9);c.rotate(a);c.drawImage(base,-S.w/2,-S.h+1);
    c.setTransform(1,0,0,1,0,0);
    if(f>=3){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(30,14,14,.25)';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over'}
    if(f>=5){const im=c.getImageData(0,0,W,H),d=im.data,th=f===5?.45:.8;for(let i=3;i<d.length;i+=4)if(rand()<th)d[i]=0;c.putImageData(im,0,0)}
    return cv;
  },{raw:true});
  return dk;
}
const corpses=[];
function addCorpse(e,v){
  if(corpses.length>=60){const o=corpses.shift();scene.remove(o.sp.g);o.sp.mat.dispose()}
  const sp=makeSpr(e.key,{noShadow:true});setSpr(sp,0,v||0);
  sp.g.position.copy(e.g.position);sp.g.position.y=0;sp.g.rotation.y=e.yaw||0;sp.g.scale.setScalar(e.scl||1);scene.add(sp.g);
  corpses.push({sp,t:0,v,hold:e.boss?6:2.6,dir:Math.random()<.5?1:-1});
}
function updateCorpses(dt){
  for(let i=corpses.length-1;i>=0;i--){
    const c=corpses[i];c.t+=dt;
    if(c.t>c.hold+.9){scene.remove(c.sp.g);c.sp.mat.dispose();corpses.splice(i,1);continue}
    const k=Math.min(1,c.t/.36),fall=k*k;
    c.sp.spr.rotation.x=-Math.PI/2*fall;c.sp.spr.rotation.z=.25*c.dir*fall;        // tomba para trás
    c.sp.spr.position.y=.12*fall;
    if(c.t>c.hold)c.sp.g.position.y=-(c.t-c.hold)*.9;                               // afunda no chão
  }
}

/* ---------- golpes (meia-lua) e estilhaços de gelo ---------- */
defSprite('slash',24,24,3,f=>{
  for(let y=0;y<24;y++)for(let x=0;x<24;x++){
    const dx=x+.5-12,dy=y+.5-12,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
    if(a<-2.5||a>.7)continue;
    const w=Math.max(0,1-Math.abs(a+.9)/1.6)*(3.6-f*1.1);
    if(r<=10.5&&r>=10.5-w)put(x,y,r>10.5-w*.45?0xffffff:0xb8f4ff);
  }
},{flat:true,noOutline:true,center:true});
function slashFx(x,z,color,flip,scale=1){
  const mat=new THREE.MeshBasicMaterial({map:spriteTex('slash',0,0),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color});
  const m=new THREE.Mesh(SPR.slash.geo,mat);m.rotation.x=-Math.PI/2;m.position.set(x,1.1,z);m.scale.set(flip*scale*1.4,scale*1.4,1);scene.add(m);
  fxs.push({t:0,update(dt){this.t+=dt;const f=Math.floor(this.t/.05);if(f>2)return false;mat.map=spriteTex('slash',f,0);return true},kill(){scene.remove(m);mat.dispose()}});
}
defSprite('shard',10,16,1,()=>{poly([5,0,9,9,5,15,1,9],0x7ab8d8);poly([5,0,5,15,1,9],0xbfeaff);poly([5,1,4,9,2,9],0xffffff)});
const mShard=new THREE.MeshBasicMaterial({map:spriteTex('shard',0,0),alphaTest:.5});
function shardFx(x,z,delay){
  const m=new THREE.Mesh(SPR.shard.geo,mShard);m.rotation.x=-Math.PI/2;const s=rnd(1.1,1.9),rz=rnd(-.45,.45);
  m.position.set(x,0,z);m.scale.set(s,.01,1);m.visible=false;scene.add(m);
  fxs.push({t:-delay,update(dt){this.t+=dt;if(this.t<0)return true;m.visible=true;m.rotation.z=rz;
    const t=this.t,k=t<.08?t/.08:t<.42?1:Math.max(0,1-(t-.42)/.15);m.scale.set(s,s*k,1);return t<.57},kill(){scene.remove(m)}});
}

/* ---------- chefes: entrada cinematográfica e ataques únicos ---------- */
const SEP=new Map();
const teleTexW=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');
  const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.06)');g.addColorStop(.8,'rgba(255,255,255,.45)');g.addColorStop(.93,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=g;c.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t})();
function tele(x,z,r,t,color,kind,dmg){
  const sm=new THREE.Mesh(glowG,new THREE.MeshBasicMaterial({map:teleTexW,color,transparent:true,opacity:.5,depthWrite:false,fog:false}));
  sm.rotation.x=-Math.PI/2;sm.position.set(x,.1+(slams.length%10)*.004,z);sm.scale.setScalar(r*2);scene.add(sm);
  slams.push({mesh:sm,t,max:t,x,z,r,dmg,color,kind});
}
function bossAttack(e){
  const p=e.g.position,dx=P.pos.x-p.x,dz=P.pos.z-p.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,D=e.dmg*1.5;
  switch(e.bi){
    case 0:tele(P.pos.x,P.pos.z,8,1.2,0xff4a2a,'slam',D);break;                                                   // Hillock: pancada no chão
    case 1:for(let i=0;i<4;i++){const s=(i+1)*d/3;tele(p.x+ux*s,p.z+uz*s,4,1+i*.25,0xff8a3a,'slam',D*.8)}break;    // Brutus: martelo em sequência
    case 2:for(let i=0;i<6;i++){const a=rnd(0,6.283),r=i?rnd(2.5,8):0;tele(P.pos.x+Math.cos(a)*r,P.pos.z+Math.sin(a)*r,3.2,1+i*.15,0x40b8ff,'water',D*.7)}break; // Merveil: gêiseres
    case 3:for(let i=0;i<9;i++){const s=3+i*2.8;tele(p.x+ux*s,p.z+uz*s,2.4,1.3,0x40e0d0,'beam',D*.8)}break;        // Vaal: raio em linha
    case 4:for(let i=0;i<9;i++){const a=rnd(0,6.283),r=i?rnd(2,9):0;tele(P.pos.x+Math.cos(a)*r,P.pos.z+Math.sin(a)*r,3,.9+i*.18,0xff8a2a,'meteor',D*.7)}break; // Kitava: chuva de fogo
  }
  if(e.phase2){   // fase 2: ataques extras de cada chefe
    switch(e.bi){
      case 0:tele(P.pos.x+rnd(-3,3),P.pos.z+rnd(-3,3),7,2.2,0xff2a1a,'slam',D);break;                                   // segunda pancada atrasada
      case 1:for(const side of [-.5,.5]){const a=Math.atan2(uz,ux)+side;for(let i=1;i<=3;i++)tele(p.x+Math.cos(a)*i*4,p.z+Math.sin(a)*i*4,3.5,1.2+i*.2,0xff8a3a,'slam',D*.7)}break;
      case 2:for(let i=0;i<10;i++){const a=i/10*6.283;tele(p.x+Math.cos(a)*7,p.z+Math.sin(a)*7,2.6,1.4,0x40b8ff,'water',D*.6)}break;      // anel de ondas
      case 3:for(const side of [-.55,.55]){const a=Math.atan2(uz,ux)+side;for(let i=0;i<8;i++){const s=3+i*2.8;tele(p.x+Math.cos(a)*s,p.z+Math.sin(a)*s,2.4,1.3,0x40e0d0,'beam',D*.7)}}break;
      case 4:for(let i=0;i<6;i++){const a=rnd(0,6.283),r=rnd(3,10);tele(P.pos.x+Math.cos(a)*r,P.pos.z+Math.sin(a)*r,3.2,1.2+i*.12,0xff4a1a,'meteor',D*.7)}break;
    }
  }
  e.atk=e.atkT=1.25;e.wind=.85;
}
function detonate(s){
  const pos={x:s.x,z:s.z};
  if(s.kind==='slam'){
    explosion(pos,s.r,s.color,.4);sfx('slam');addShake(s.r>6?1:.6);addDecal('dec_scorch',s.x,s.z,s.r*1.5,0xffb0a0,8,.85);
    for(let k=0;k<(s.r>6?16:8);k++){const a=rnd(0,6.283),q=rnd(2,9);emit(PNORM,s.x+Math.cos(a)*2,.3,s.z+Math.sin(a)*2,Math.cos(a)*q,rnd(4,9),Math.sin(a)*q,rnd(.6,1),rnd(.25,.45),0x7a6a50,22)}
  }else if(s.kind==='water'){
    explosion(pos,s.r,0x40b8ff,.45);sfx('splash');addShake(.45);addDecal('dec_splat1',s.x,s.z,s.r*1.6,0x3a8aa8,5,.7);
    for(let k=0;k<14;k++){const a=rnd(0,6.283),q=rnd(1,5);emit(PNORM,s.x,.3,s.z,Math.cos(a)*q,rnd(5,10),Math.sin(a)*q,rnd(.6,1),rnd(.18,.32),k%2?0x8ad0ff:0xe0f4ff,22)}
  }else if(s.kind==='beam'){
    lineFx([new THREE.Vector3(s.x,14,s.z),new THREE.Vector3(s.x,0,s.z)],0x40e0d0);explosion(pos,s.r,0x40e0d0,.35);sfx('arc');addShake(.35);
    addDecal('dec_scorch',s.x,s.z,s.r*1.4,0x80fff0,5,.6);
  }else if(s.kind==='meteor'){
    lineFx([new THREE.Vector3(s.x+7,26,s.z-7),new THREE.Vector3(s.x,0,s.z)],0xff8a2a);explosion(pos,s.r,0xff6a1a,.45);sfx('boom');addShake(.6);
    addDecal('dec_scorch',s.x,s.z,s.r*1.6,0xffffff,8,.85);
  }
}
const ROMAN=['I','II','III','IV','V'];
function startBossIntro(e,nm,label){
  G.state='intro';G.intro={t:0,e,roar:false};
  const bi=$('bossintro');bi.innerHTML=`<div class="bi-t">${label||'Chefe'}</div><div class="bi-n">${nm}</div>`;
  bi.classList.add('on');$('lbox').classList.add('on');document.body.classList.add('intro');
}
const smooth=t=>t*t*(3-2*t);
function introTick(dt){
  const I=G.intro;I.t+=dt;
  const bp=I.e.g.position,t=I.t;
  const k=t<.7?smooth(t/.7):t<2?1:t<2.7?1-smooth((t-2)/.7):0;
  const tx=P.pos.x+(bp.x-P.pos.x)*k,tz=P.pos.z+(bp.z-P.pos.z)*k,zm=zoom*(1-.3*k);
  camApply(tx,tz,zm);
  I.e.fr=Math.floor(t*6)%4;I.e.rz=(t>.9&&t<1.6)?Math.sin(t*30)*.04:0;I.e.sy=(t>.9&&t<1.6)?1.06:1;drawEnemies();
  if(t>.9&&!I.roar){I.roar=true;addShake(.9);flashFx(bp.x,2,bp.z,I.e.pc,8,.5);burst(bp,I.e.pc,24,8,.8,.35,1.5)}
  if(JUICE.shake>0)JUICE.shake=Math.max(0,JUICE.shake-dt*3.2);
  updatePS(PADD,dt);updatePS(PNORM,dt);
  if(t>=2.7){G.state='play';$('bossintro').classList.remove('on');$('lbox').classList.remove('on');document.body.classList.remove('intro')}
}

