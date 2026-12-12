'use strict';
/* ---------- skills ---------- */
const UPV=new THREE.Vector3(0,1,0);
function nearestDir(maxR){const t=nearest(P.pos,maxR);if(!t)return null;const dx=t.g.position.x-P.pos.x,dz=t.g.position.z-P.pos.z,d=Math.hypot(dx,dz)||1;return {t,x:dx/d,z:dz/d,d}}
function disposeGroup(g){g.traverse(o=>{if(o.material&&!o.material.userData.shared)o.material.dispose()})}
function later(t,fn){delayed.push({t,fn})}
function scrAng(x,z){return Math.atan2(-z,x)}   // ângulo no chão de uma direção do mundo (efeitos deitados)
/* zonas no chão: fogo (queima) e gelo (congela) */
const ZCOL={fire:0xff6a1a,frost:0x9fe3ff,holy:0xffd36a,poison:0x6ac83a},ZOP={fire:.5,frost:.35,holy:.4,poison:.45};
function addZone(kind,x,z,r,t,dmg,src){
  if(zones.length>=40){const o=zones.shift();if(o.mesh)scene.remove(o.mesh)}
  const mesh=glowFlat(ZCOL[kind],r*2.2,ZOP[kind]);mesh.position.set(x,.1,z);scene.add(mesh);
  addDecal(kind==='fire'?'dec_scorch':kind==='poison'?'dec_splat1':'dec_frost',x,z,r*2,kind==='holy'?0xffe080:kind==='poison'?0x4a8a2a:0xffffff,t+1,.7);
  zones.push({kind,x,z,r,t,max:t,tick:0,dmg,src,mesh});
}
function updateZones(dt){
  for(let i=zones.length-1;i>=0;i--){const z=zones[i];z.t-=dt;z.tick-=dt;
    z.mesh.material.opacity=ZOP[z.kind]*Math.min(1,z.t/.6)*(.8+.2*Math.sin(G.t*12+i));
    if(z.kind==='fire'&&Math.random()<dt*10)emit(PADD,z.x+rnd(-z.r,z.r),.2,z.z+rnd(-z.r,z.r),0,rnd(1.5,3),0,.5,.22,0xff8a2a);
    if(z.kind==='poison'&&Math.random()<dt*12)emit(PNORM,z.x+rnd(-z.r,z.r),rnd(.2,1),z.z+rnd(-z.r,z.r),0,rnd(.3,1),0,1,.3,0x5aa83a,-.5);
    if(z.kind==='holy'&&Math.random()<dt*8)emit(PADD,z.x+rnd(-z.r,z.r),.2,z.z+rnd(-z.r,z.r),0,rnd(1,2.5),0,.6,.2,0xffe080);
    if(z.tick<=0){z.tick=.3;
      if(z.kind==='holy'&&Math.hypot(P.pos.x-z.x,P.pos.z-z.z)<z.r+.5)P.hp=Math.min(P.maxHp,P.hp+1.2);   // chão sagrado cura
      for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-z.x,dz=e.g.position.z-z.z;if(dx*dx+dz*dz>(z.r+e.r)*(z.r+e.r))continue;
        if(z.kind==='fire'){dot(e,z.dmg*.3,z.src);if(!e.dead){e.burn=Math.max(e.burn,1);e.burnDps=Math.max(e.burnDps,z.dmg*.2);e.burnSrc=z.src}}
        else if(z.kind==='holy'||z.kind==='poison')dot(e,z.dmg*.3,z.src);
        else{e.chill=2;if(!e.boss)e.freeze=Math.max(e.freeze,.6)}}}
    if(z.t<=0){scene.remove(z.mesh);z.mesh.material.dispose();zones.splice(i,1)}
  }
}
/* ---- Witch ---- */
function mkFireball(x,z,dir,dmg,r,big){
  const m=new THREE.Group();m.position.set(x,1.4,z);
  const fs=makeSpr('fireball',{noShadow:true});fs.spr.scale.setScalar(big?2.1:1.5);m.add(fs.spr);
  const gl=glowBB(0xff7a1a,big?4.6:3.6,.7);gl.position.z=-.05;m.add(gl);
  const gf=glowFlat(0xff7a1a,5,.3);gf.position.y=-1.3;m.add(gf);scene.add(m);
  projs.push({kind:'fire',mesh:m,fs,ph:rnd(0,4),vel:dir.clone().multiplyScalar(24),life:1.6,dmg,r,src:'fireball'});
}
function castFireball(s){
  s.cd=.95/castMul();
  const n=1+projN()+Math.floor((s.lvl-1)/2),tgts=[],used=new Set();
  for(let i=0;i<n;i++){const t=nearest(P.pos,30,used);if(!t)break;used.add(t);tgts.push(t)}
  if(!tgts.length){s.cd=.2;return}
  sfx('fire');
  const dmg=16*lvlMul('fireball')*dmgMul('fire')*(s.evo?1.3:1),r=(3+0.3*s.lvl)*areaMul();
  for(let i=0;i<n;i++){
    const t=tgts[i%tgts.length],dir=new THREE.Vector3(t.g.position.x-P.pos.x,0,t.g.position.z-P.pos.z).normalize();
    if(i>=tgts.length)dir.applyAxisAngle(UPV,(i-tgts.length+1)*0.25*(i%2?1:-1));
    mkFireball(P.pos.x,P.pos.z,dir,dmg,r,s.evo);
  }
  if(s.evo&&(++s.n)%3===0){for(let i=0;i<10;i++){const a=i/10*6.283;mkFireball(P.pos.x,P.pos.z,new THREE.Vector3(Math.cos(a),0,Math.sin(a)),dmg*.8,r,true)}
    flashFx(P.pos.x,1.4,P.pos.z,0xff7a1a,4,.25);addShake(.25)}
}
function explodeFire(p,pos,primary){
  explosion(pos,p.r,0xff7a1a,.4);sfx('boom');
  addShake(Math.min(.4,.14+p.r*.03));addDecal('dec_scorch',pos.x,pos.z,p.r*1.3,0xffffff,7,.8);
  if(itv('fx_firepool'))addZone('fire',pos.x,pos.z,p.r*.6,2.5,p.dmg*.5,'fireball');
  for(const e of enemies){if(e.dead)continue;
    const dx=e.g.position.x-pos.x,dz=e.g.position.z-pos.z;
    if(dx*dx+dz*dz<(p.r+e.r)*(p.r+e.r)){
      hitEnemy(e,e===primary?p.dmg:p.dmg*0.7,{fire:true,src:p.src||'fireball'});
      if(!e.dead){e.burn=3;e.burnDps=Math.max(e.burnDps,p.dmg*0.35);e.burnSrc=p.src||'fireball'}
    }}
}
function castArc(s){
  let cur=nearest(P.pos,20);if(!cur){s.cd=.2;return}
  s.cd=1.2/castMul();sfx('arc');addShake(.12);
  const col=s.evo?0xd08aff:0xfff27a,cs=s.evo?'#e0b0ff':'#fff27a';
  flashFx(P.pos.x,1.4,P.pos.z,col,1.8,.12);
  const chain=3+s.lvl+projN()+(s.evo?5:0),hit=new Set();let prev=new THREE.Vector3(P.pos.x,1.4,P.pos.z);
  const dmg=13*lvlMul('arc')*dmgMul('light')*(s.evo?1.5:1);
  for(let i=0;i<chain&&cur;i++){
    hit.add(cur);
    const pos=new THREE.Vector3(cur.g.position.x,1.2,cur.g.position.z);
    lineFx([prev,pos],col);flashFx(pos.x,pos.y,pos.z,col,2.6,.16);
    hitEnemy(cur,dmg*Math.pow(0.9,i),{color:cs,src:'arc'});
    if(!cur.dead)cur.shock=3;
    prev=pos;cur=nearest(cur.g.position,10*areaMul(),hit);
  }
}
function castNova(s){
  const r=(7+0.6*s.lvl)*areaMul();
  if(!nearest(P.pos,r*.85)){s.cd=.3;return}
  s.cd=Math.max(1.6,4.2-0.3*s.lvl)/castMul();
  ringFx(P.pos,r,0x9fe3ff,.55);sfx('nova');addShake(.18);
  const ns=Math.min(22,Math.round(r*1.8));
  for(let i=0;i<ns;i++){const a=i/ns*6.283+rnd(-.15,.15),d=r*rnd(.55,1);shardFx(P.pos.x+Math.cos(a)*d,P.pos.z+Math.sin(a)*d,d/r*.5)}
  if(s.evo)addZone('frost',P.pos.x,P.pos.z,r*.6,3,0,'nova');
  const dmg=10*lvlMul('nova')*dmgMul('cold')*(s.evo?1.5:1);let fd=0;
  for(const e of enemies){if(e.dead)continue;
    const dx=e.g.position.x-P.pos.x,dz=e.g.position.z-P.pos.z;
    if(dx*dx+dz*dz<(r+e.r)*(r+e.r)){
      if(fd++<8)addDecal('dec_frost',e.g.position.x,e.g.position.z,e.boss?5:2,0xffffff,2.6,.75);
      hitEnemy(e,dmg,{color:'#9fe3ff',src:'nova'});
      if(!e.dead){if(e.chill>0)e.freeze=1.4;e.chill=2.5}
    }}
}
function mkOrbProj(kind,x,z,dir,speed,col,size){
  const m=new THREE.Group();m.position.set(x,1.2,z);
  m.add(glowBB(col,size,.9),glowBB(0xffffff,size*.35,1));scene.add(m);
  return {kind,mesh:m,vel:dir.clone().multiplyScalar(speed)};
}
function castSpark(s){
  s.cd=1.4/castMul();
  const n=3+projN()+Math.floor(s.lvl/2)+(s.evo?6:0),t=nearestDir(25);
  const base=t?Math.atan2(t.z,t.x):rnd(0,6.283);
  const dmg=7*lvlMul('spark')*dmgMul('light');sfx('arc');
  for(let i=0;i<n;i++){const a=base+(i-(n-1)/2)*.22+rnd(-.1,.1);
    const p=mkOrbProj('spark',P.pos.x,P.pos.z,new THREE.Vector3(Math.cos(a),0,Math.sin(a)),11,0x5aa8ff,1.3);
    Object.assign(p,{life:s.evo?3.2:1.6,dmg,src:'spark',hits:new Map(),col:'#9fd0ff'});projs.push(p)}
}
const mShard2=new THREE.MeshBasicMaterial({map:spriteTex('shard',0,0),alphaTest:.5});mShard2.userData.shared=true;
function castIceSpear(s){
  const t=nearestDir(30);if(!t){s.cd=.2;return}
  s.cd=1.1/castMul();sfx('shatter');
  const n=1+projN(),dmg=20*lvlMul('icespear')*dmgMul('cold');
  for(let i=0;i<n;i++){const a=Math.atan2(t.z,t.x)+(i-(n-1)/2)*.12,dir=new THREE.Vector3(Math.cos(a),0,Math.sin(a));
    const m=new THREE.Group();m.position.set(P.pos.x,1.2,P.pos.z);
    const sh=new THREE.Mesh(SPR.shard.geo,mShard2);sh.rotation.x=-Math.PI/2;sh.rotation.z=scrAng(dir.x,dir.z)-Math.PI/2;sh.scale.set(1.3,1.8,1);sh.position.y=-.5;
    m.add(sh,glowBB(0x9fe3ff,1.8,.6));scene.add(m);
    projs.push({kind:'ice',mesh:m,vel:dir.multiplyScalar(30),life:.9,dmg,pierce:s.evo?99:2,hit:new Set(),src:'icespear',col:'#9fe3ff'})}
}
function minionMax(){return slvl('zombie')===0?0:Math.min(17,1+slvl('zombie')+L('minion','zombie')+Math.floor(L('multi','zombie')/2)+(isEvo('zombie')?4:0)+(G.asc==='necro'?3:0))}
function spawnZombie(){
  const skel=isEvo('zombie')&&minions.filter(m=>m.skel).length<4;
  const sp=makeSpr(skel?'skelm':'minion');sfx('summon');
  sp.g.position.set(P.pos.x+rnd(-2,2),0,P.pos.z+rnd(-2,2));scene.add(sp.g);
  for(let i=0;i<10;i++)emit(PADD,sp.g.position.x,rnd(.2,1.5),sp.g.position.z,rnd(-2,2),rnd(1,4),rnd(-2,2),.6,.24,0x7fe8ff,2,1);
  minions.push({g:sp.g,sp,cd:0,ang:rnd(0,6.28),ph:rnd(0,10),mv:false,skel});
}
function updateMinions(dt){
  CURK='zombie';
  const sk=skills.zombie;
  if(sk&&sk.lvl>0){
    if(minions.length<minionMax()&&(sk.sc=(sk.sc||0)-dt)<=0){spawnZombie();sk.sc=2.2/castMul()}
    while(minions.length>minionMax()){const m=minions.pop();scene.remove(m.g)}
  }
  const dmg=14*lvlMul('zombie')*(1+0.3*L('minion'))*dmgMul('minion')*(isEvo('zombie')?1.5:1);
  for(const m of minions){
    m.cd-=dt;
    // zumbis ficam numa "coleira" em volta do personagem; alcance e área do golpe crescem com Increased Area of Effect
    const am=areaMul(),leash=6,reach=1.3*am,splash=1.6*am;
    const t=nearest(P.pos,leash+reach+1);
    let tx,tz,sp=6.5;
    const pdx=P.pos.x-m.g.position.x,pdz=P.pos.z-m.g.position.z,pd=Math.hypot(pdx,pdz);
    if(t){
      tx=t.g.position.x;tz=t.g.position.z;
      const ox=tx-P.pos.x,oz=tz-P.pos.z,od=Math.hypot(ox,oz);
      if(od>leash){tx=P.pos.x+ox/od*leash;tz=P.pos.z+oz/od*leash}
    }else{m.ang+=dt*.5;tx=P.pos.x+Math.cos(m.ang)*2.2;tz=P.pos.z+Math.sin(m.ang)*2.2;sp=7}
    if(pd>leash+2)sp=11;
    const ex0=t?t.g.position.x-m.g.position.x:0,ez0=t?t.g.position.z-m.g.position.z:0,de=Math.hypot(ex0,ez0);
    const inReach=t&&de<t.r+reach;
    const dx=tx-m.g.position.x,dz=tz-m.g.position.z,d=Math.hypot(dx,dz)||1;
    m.mv=d>0.8&&!(inReach&&de<t.r+reach*.75);
    if(m.mv){m.g.position.x+=dx/d*sp*dt;m.g.position.z+=dz/d*sp*dt}
    const fx=t&&inReach?ex0:dx;if(Math.abs(fx)>.3)m.sp.spr.scale.x=fx>0?1:-1;
    if(m.mv){if(Math.abs(dz)>Math.abs(dx)*.7)m.back=dz<0;else m.back=false}
    setSpr(m.sp,(m.mv?Math.floor((G.t+m.ph)*9)%4:0)+(m.back?4:0),0);
    if(m.atk>0){m.atk-=dt;const s=Math.sin((1-m.atk/.3)*Math.PI),fc=m.sp.spr.scale.x>0?1:-1;m.sp.spr.rotation.z=-.4*s*fc}else m.sp.spr.rotation.z=0;
    if(inReach&&m.cd<=0){
      m.cd=.55;m.atk=.3;slashFx(t.g.position.x,t.g.position.z,0x9ff3ff,ex0>0?1:-1,(t.boss?2:1)*Math.sqrt(am));
      for(const e of enemies){if(e.dead)continue;
        const ex=e.g.position.x-t.g.position.x,ez=e.g.position.z-t.g.position.z;
        if(ex*ex+ez*ez<(e.r+splash)*(e.r+splash))hitEnemy(e,dmg,{color:'#a8f0d0',src:'zombie'});
      }
    }
  }
}
/* ---- Marauder ---- */
function castCleave(s){
  const am=areaMul(),reach=3.2*am,t=nearestDir(reach+1.5);
  if(!t){s.cd=.15;return}
  s.cd=.9/castMul();sfx('cleave');
  const dmg=22*lvlMul('cleave')*dmgMul('phys')*(s.evo?1.5:1),ang=Math.atan2(t.z,t.x);
  for(const e of enemies){if(e.dead)continue;
    const dx=e.g.position.x-P.pos.x,dz=e.g.position.z-P.pos.z,d=Math.hypot(dx,dz);
    if(d>reach+e.r)continue;
    let da=Math.abs(Math.atan2(dz,dx)-ang);if(da>Math.PI)da=2*Math.PI-da;
    if(s.evo||da<1.3||d<1.2)hitEnemy(e,dmg,{src:'cleave'});
  }
  if(s.evo){for(let k=0;k<4;k++){const a=k*Math.PI/2;slashFx(P.pos.x+Math.cos(a)*1.6,P.pos.z+Math.sin(a)*1.6,0xffd8a0,Math.cos(a)>=0?1:-1,reach*.75)}}
  else slashFx(P.pos.x+t.x*1.6,P.pos.z+t.z*1.6,0xffe0b0,t.x>=0?1:-1,reach*.8);
  for(let i=0;i<10;i++){const a=ang+rnd(-1.2,1.2);emit(PADD,P.pos.x+Math.cos(a)*reach*.7,1,P.pos.z+Math.sin(a)*reach*.7,Math.cos(a)*4,rnd(0,2),Math.sin(a)*4,.3,.2,0xffe0b0,6,2)}
  if(itv('fx_firepool'))addZone('fire',t.t.g.position.x,t.t.g.position.z,1.6,2,dmg*.5,'cleave');
  addShake(.1);
}
function castSlam(s){
  const t=nearestDir(11);if(!t){s.cd=.2;return}
  s.cd=1.8/castMul();sfx('slam');addShake(.4);
  const am=areaMul(),L=9*am,W=1.5*am,n=s.evo?3:1,dmg=30*lvlMul('slam')*dmgMul('phys');
  for(let f=0;f<n;f++){
    const a=Math.atan2(t.z,t.x)+(f-(n-1)/2)*.45,ux=Math.cos(a),uz=Math.sin(a);
    for(const e of enemies){if(e.dead)continue;
      const dx=e.g.position.x-P.pos.x,dz=e.g.position.z-P.pos.z,along=dx*ux+dz*uz,perp=Math.abs(-dx*uz+dz*ux);
      if(along>-.5&&along<L+e.r&&perp<W+e.r){hitEnemy(e,dmg,{src:'slam'});if(!e.dead)e.chill=Math.max(e.chill,1.2)}}
    for(let k=1;k<=6;k++){const d=k/6*L,x=P.pos.x+ux*d,z=P.pos.z+uz*d;
      later(k*.045,()=>{explosion({x,z},1.1*am,0xb89a6a,.3);addDecal('dec_scorch',x,z,1.8*am,0x8a7a6a,5,.75);
        for(let q=0;q<4;q++)emit(PNORM,x,.3,z,rnd(-2,2),rnd(3,7),rnd(-2,2),rnd(.5,.9),rnd(.2,.35),0x7a6a50,22)})}
  }
}
function castCry(s){
  const r=6*areaMul()*(s.evo?1.6:1);
  if(!nearest(P.pos,r)){s.cd=.3;return}
  s.cd=4/castMul();sfx('cry');addShake(.3);
  ringFx(P.pos,r,0xff7a2a,.5);flashFx(P.pos.x,1.5,P.pos.z,0xff6a1a,5,.3);
  const dmg=14*lvlMul('cry')*dmgMul('fire');
  for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-P.pos.x,dz=e.g.position.z-P.pos.z;
    if(dx*dx+dz*dz<(r+e.r)*(r+e.r)){hitEnemy(e,dmg,{fire:true,src:'cry'});
      if(!e.dead){e.burn=3;e.burnDps=Math.max(e.burnDps,dmg*.4);e.burnSrc='cry';e.chill=Math.max(e.chill,1.5);if(s.evo)e.cryMark=true}}}
}
function cryExplode(e){
  CURK='cry';
  const p=e.g.position,r=3*areaMul();explosion(p,r,0xff6a1a,.3);
  const dmg=25*lvlMul('cry')*dmgMul('fire');
  for(const o of enemies){if(o.dead||o===e)continue;const dx=o.g.position.x-p.x,dz=o.g.position.z-p.z;if(dx*dx+dz*dz<(r+o.r)*(r+o.r))hitEnemy(o,dmg,{fire:true,src:'cry'})}
}
/* totens e estandartes acompanham o personagem: se você se afasta demais, eles são reinvocados onde você está
   (com o tempo de duração renovado). */
const FAR={totem:14,banner:13};
function followPlayer(o,leash,life){
  if(G.leap||Math.hypot(P.pos.x-o.x,P.pos.z-o.z)<=leash)return false;
  burst({x:o.x,z:o.z},0x8a6a4a,10,3,.5,.22,1);                          // fumaça onde estava
  let x=P.pos.x+rnd(-1.5,1.5),z=P.pos.z+rnd(-1.5,1.5);if(TERR.on)({x,z}=terrFree(x,z));
  o.x=x;o.z=z;o.g.position.set(x,0,z);o.t=Math.max(o.t,life);
  burst({x,z},0xffb040,14,4,.6,.25,1);sfx('summon');return true;
}
function castTotem(s){
  s.cd=5/castMul();
  const max=(s.evo?2:1)+Math.floor(L('minion')/2)+(hasAsc('hiero')?1:0);
  if(totems.length>=max){totems[0].t=Math.max(totems[0].t,6);s.cd=.5;return}
  const sp=makeSpr('totem');sp.g.scale.setScalar(s.evo?1.3:1);
  const x=P.pos.x+rnd(-1.5,1.5),z=P.pos.z+rnd(-1.5,1.5);sp.g.position.set(x,0,z);scene.add(sp.g);
  burst({x,z},0xffb040,14,4,.6,.25,1);sfx('summon');
  totems.push({g:sp.g,sp,x,z,t:12,cd:.3});
}
function updateTotems(dt){
  CURK='totem';
  const am=areaMul(),dmg=18*lvlMul('totem')*dmgMul('minion')*(1+.3*L('minion'))*(isEvo('totem')?1.5:1);
  for(let i=totems.length-1;i>=0;i--){const o=totems[i];o.t-=dt;o.cd-=dt;
    if(followPlayer(o,FAR.totem,12))o.cd=Math.max(o.cd,.3);
    setSpr(o.sp,Math.floor(G.t*4)%2,0);
    if(o.kind==='flame'){   // Holy Flame Totem: dispara chamas
      if(o.cd<=0){CURK='htotem';const t=nearest({x:o.x,z:o.z},14);
        if(t){o.cd=.6/castMul();const dir=V3(t.g.position.x-o.x,0,t.g.position.z-o.z).normalize();
          mkFireball(o.x,o.z,dir,14*lvlMul('htotem')*dmgMul('fire')*(1+.3*L('minion'))*(isEvo('htotem')?1.5:1),1.8*areaMul(),false);projs[projs.length-1].src='htotem'}
        else o.cd=.2;CURK='totem'}
      if(o.t<=0){burst({x:o.x,z:o.z},0xff8a2a,12,3,.6,.25,1);scene.remove(o.g);o.sp.mat.dispose();totems.splice(i,1)}
      continue;
    }
    if(o.cd<=0){const t=nearest({x:o.x,z:o.z},5.5*am);
      if(t){o.cd=.8/castMul();const tp=t.g.position,r=2.2*am;
        slashFx(tp.x,tp.z,0xffc060,tp.x>o.x?1:-1,1.4*Math.sqrt(am));explosion(tp,r*.6,0xffb040,.25);addShake(.08);
        for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-tp.x,dz=e.g.position.z-tp.z;if(dx*dx+dz*dz<(r+e.r)*(r+e.r))hitEnemy(e,dmg,{src:'totem'})}
      }else o.cd=.2}
    if(o.t<=0){burst({x:o.x,z:o.z},0x8a6a4a,12,3,.6,.25,1);scene.remove(o.g);o.sp.mat.dispose();totems.splice(i,1)}
  }
}
/* ---- Ranger ---- */
const mArrow2=new THREE.MeshBasicMaterial({map:spriteTex('arrow',0,0),alphaTest:.5});mArrow2.userData.shared=true;
function mkArrow(x,z,dir,dmg,pierce,kind,src,hit){
  const m=new THREE.Group();m.position.set(x,1.2,z);
  const a=new THREE.Mesh(SPR.arrow.geo,mArrow2);a.rotation.x=-Math.PI/2;a.rotation.z=scrAng(dir.x,dir.z);a.scale.setScalar(1.7);m.add(a);scene.add(m);
  projs.push({kind,mesh:m,vel:dir.clone().multiplyScalar(26),life:.95,dmg,pierce:pierce+(hasAsc('deadeye')&&kind==='arrow'?1:0),hit:hit||new Set(),src,col:'#e8dcc0'});
}
function castSplit(s){
  const t=nearestDir(22);if(!t){s.cd=.2;return}
  s.cd=1/castMul();sfx('eshot');
  const n=3+projN()+Math.floor((s.lvl-1)/2)+(s.evo?4:0),spread=Math.min(1.3,.18*n),base=Math.atan2(t.z,t.x);
  const dmg=11*lvlMul('split')*dmgMul('phys');
  for(let i=0;i<n;i++){const a=base+(n>1?(i/(n-1)-.5)*spread:0);mkArrow(P.pos.x,P.pos.z,new THREE.Vector3(Math.cos(a),0,Math.sin(a)),dmg,1+(s.evo?1:0),'arrow','split')}
}
function castRain(s){
  const t=nearest(P.pos,20);if(!t){s.cd=.3;return}
  s.cd=2.2/castMul();sfx('eshot');
  const am=areaMul(),n=(8+2*s.lvl)*(s.evo?2:1),R=3.5*am,dmg=12*lvlMul('rain')*dmgMul('phys');
  for(let i=0;i<n;i++){const a=rnd(0,6.283),d=Math.sqrt(Math.random())*R;rainDrops.push({x:t.g.position.x+Math.cos(a)*d,z:t.g.position.z+Math.sin(a)*d,t:rnd(.05,.7),dmg,r:1.1*am})}
}
function updateRain(dt){
  for(let i=rainDrops.length-1;i>=0;i--){const r=rainDrops[i];r.t-=dt;if(r.t>0)continue;
    lineFx([new THREE.Vector3(r.x+.9,7,r.z-.9),new THREE.Vector3(r.x,0,r.z)],0xd8c8a8);
    for(let q=0;q<3;q++)emit(PNORM,r.x,.2,r.z,rnd(-1.5,1.5),rnd(1,3),rnd(-1.5,1.5),.4,.18,0x9a8a6a,14);
    for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-r.x,dz=e.g.position.z-r.z;if(dx*dx+dz*dz<(r.r+e.r)*(r.r+e.r))hitEnemy(e,r.dmg,{src:'rain'})}
    rainDrops.splice(i,1);
  }
}
function castTrap(s){
  s.cd=1.6/castMul();
  const max=3+s.lvl+L('minion');if(traps.length>=max){s.cd=.3;return}
  const sp=makeSpr('trap',{noShadow:true}),x=P.pos.x+rnd(-1.2,1.2),z=P.pos.z+rnd(-1.2,1.2);
  sp.g.position.set(x,0,z);sp.g.scale.setScalar(1.3);scene.add(sp.g);
  traps.push({g:sp.g,sp,x,z,arm:.4});
}
function trapBoom(x,z,r,dmg,small,src='trap'){
  explosion({x,z},r,0xff7a1a,.35);sfx('boom');if(!small)addShake(.25);
  addDecal('dec_scorch',x,z,r*1.4,0xffffff,6,.8);
  if(itv('fx_firepool')&&!small)addZone('fire',x,z,r*.6,2.5,dmg*.4,src);
  for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-x,dz=e.g.position.z-z;
    if(dx*dx+dz*dz<(r+e.r)*(r+e.r)){hitEnemy(e,dmg,{fire:true,src});if(!e.dead){e.burn=2;e.burnDps=Math.max(e.burnDps,dmg*.25);e.burnSrc=src}}}
}
function updateTraps(dt){
  CURK='trap';
  const am=areaMul(),dmg=35*lvlMul('trap')*dmgMul('fire')*(1+.3*L('minion')+itv('minion')/100);
  for(let i=traps.length-1;i>=0;i--){const o=traps[i];o.arm-=dt;
    setSpr(o.sp,o.arm<=0&&Math.floor(G.t*4)%2?1:0,0);
    if(o.arm>0)continue;
    if(nearest({x:o.x,z:o.z},1.5)){
      trapBoom(o.x,o.z,3*am,dmg,false);
      if(isEvo('trap'))for(let k=0;k<3;k++){const a=k*2.094+rnd(-.3,.3),x=o.x+Math.cos(a)*2.4*am,z=o.z+Math.sin(a)*2.4*am;later(.15+k*.07,()=>trapBoom(x,z,1.8*am,dmg*.5,true))}
      scene.remove(o.g);o.sp.mat.dispose();traps.splice(i,1);
    }
  }
}
function castTornado(s){
  const t=nearestDir(22);if(!t){s.cd=.2;return}
  s.cd=1.3/castMul();sfx('eshot');
  const n=1+projN(),dmg=14*lvlMul('tornado')*dmgMul('phys');
  for(let i=0;i<n;i++){const a=Math.atan2(t.z,t.x)+(i-(n-1)/2)*.15;mkArrow(P.pos.x,P.pos.z,new THREE.Vector3(Math.cos(a),0,Math.sin(a)),dmg,0,'tarrow','tornado')}
}
function splitTornado(p,e){
  const n=p.kind==='tarrow'?(isEvo('tornado')?6:4):3,kind=(p.kind==='tarrow'&&isEvo('tornado'))?'tarrow2':'arrow';
  const base=Math.atan2(p.vel.z,p.vel.x),dmg=9*lvlMul('tornado')*dmgMul('phys');
  for(let k=0;k<n;k++){const a=base+(k-(n-1)/2)*.38;mkArrow(e.g.position.x,e.g.position.z,new THREE.Vector3(Math.cos(a),0,Math.sin(a)),dmg,0,kind,'tornado',new Set([e]))}
  flashFx(e.g.position.x,1.2,e.g.position.z,0xe8dcc0,1.6,.12);
}
/* ---- Duelist ---- */
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
function castLacerate(s){
  const am=areaMul(),reach=3.6*am,t=nearestDir(reach+1.5);if(!t){s.cd=.15;return}
  s.cd=1/castMul();sfx('cleave');addShake(.1);
  const dmg=18*lvlMul('lacerate')*dmgMul('phys'),ang=Math.atan2(t.z,t.x);
  for(const e of enemies){if(e.dead)continue;
    const dx=e.g.position.x-P.pos.x,dz=e.g.position.z-P.pos.z,d=Math.hypot(dx,dz);if(d>reach+e.r)continue;
    let da=Math.abs(Math.atan2(dz,dx)-ang);if(da>Math.PI)da=2*Math.PI-da;
    if(s.evo||da<1.05||d<1.2){hitEnemy(e,dmg,{src:'lacerate',color:'#ff9090'});if(!e.dead){e.bleed=3;e.bleedDps=Math.max(e.bleedDps||0,dmg*(s.evo?.6:.3))}}}
  const n=s.evo?4:1;
  for(let k=0;k<n;k++){const a=ang+k*Math.PI/2,x=P.pos.x+Math.cos(a)*1.6,z=P.pos.z+Math.sin(a)*1.6;slashFx(x,z,0xffb0b0,1,reach*.75);slashFx(x,z,0xff5050,-1,reach*.7)}
}
function castCyclone(s){
  const r=2.6*areaMul()*(s.evo?1.5:1);
  if(!nearest(P.pos,r+1)){s.cd=.15;return}
  s.cd=.25/castMul();
  const dmg=9*lvlMul('cyclone')*dmgMul('phys');let hit=0;
  for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-P.pos.x,dz=e.g.position.z-P.pos.z,d=Math.hypot(dx,dz);
    if(d<r+e.r){if(hit++<40)hitEnemy(e,dmg,{src:'cyclone'});if(s.evo&&!e.boss&&d>1){e.g.position.x-=dx/d*.3;e.g.position.z-=dz/d*.3}}}
  const a0=G.t*14;for(let k=0;k<3;k++){const a=a0+k*2.094;slashFx(P.pos.x+Math.cos(a)*r*.6,P.pos.z+Math.sin(a)*r*.6,0xd8dce4,Math.cos(a)>=0?1:-1,r*.45)}
  if(hit)sfx('cleave');
}
function castLeap(s){
  const t=nearest(P.pos,14);if(!t||G.leap){s.cd=.3;return}
  s.cd=3.5/castMul();startLeap(t.g.position.x,t.g.position.z,s.evo?1:0);
}
function startLeap(x,z,extra){G.leap={fx:P.pos.x,fz:P.pos.z,tx:x,tz:z,t:0,dur:.38,extra};P.invuln=Math.max(P.invuln,.5);sfx('cleave')}
function leapTick(dt){
  const Lp=G.leap;Lp.t+=dt;const k=Math.min(1,Lp.t/Lp.dur);
  P.pos.x=Lp.fx+(Lp.tx-Lp.fx)*k;P.pos.z=Lp.fz+(Lp.tz-Lp.fz)*k;
  playerG.position.set(P.pos.x,Math.sin(k*Math.PI)*3,P.pos.z);
  if(k>=1){playerG.position.y=0;G.leap=null;CURK='leap';leapLand(Lp.tx,Lp.tz);
    if(Lp.extra>0){const t=nearest(P.pos,12);if(t)later(.12,()=>{if(!G.leap)startLeap(t.g.position.x,t.g.position.z,Lp.extra-1)})}}
}
function leapLand(x,z){
  const r=3*areaMul(),dmg=40*lvlMul('leap')*dmgMul('phys');
  explosion({x,z},r,0xd8b080,.35);sfx('slam');addShake(.6);addDecal('dec_scorch',x,z,r*1.5,0x8a7a6a,6,.8);
  for(let q=0;q<12;q++){const a=rnd(0,6.283),v=rnd(3,8);emit(PNORM,x,.3,z,Math.cos(a)*v,rnd(3,7),Math.sin(a)*v,rnd(.5,.9),rnd(.2,.35),0x7a6a50,22)}
  for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-x,dz=e.g.position.z-z;if(dx*dx+dz*dz<(r+e.r)*(r+e.r)){hitEnemy(e,dmg,{src:'leap'});if(!e.dead)e.chill=Math.max(e.chill,1.5)}}
}
const banners=[];
function castBanner(s){
  s.cd=10/castMul();const x=P.pos.x,z=P.pos.z,r=6*areaMul();
  const sp=makeSpr('banner');sp.g.position.set(x,0,z);scene.add(sp.g);
  const ring=glowFlat(0xffb040,r*2,.22);ring.position.set(x,.08,z);scene.add(ring);
  banners.push({g:sp.g,sp,ring,x,z,t:8,r,tick:0,evo:s.evo});sfx('summon');burst({x,z},0xffb040,16,5,.6,.25,1.2);
}
function updateBanners(dt){
  CURK='banner';
  for(let i=banners.length-1;i>=0;i--){const b=banners[i];b.t-=dt;b.tick-=dt;setSpr(b.sp,Math.floor(G.t*3)%2,0);
    if(followPlayer(b,Math.max(FAR.banner,b.r*1.7),8)){b.ring.position.set(b.x,.08,b.z);b.tick=0}
    b.ring.material.opacity=.18+.08*Math.sin(G.t*4);
    if(Math.hypot(P.pos.x-b.x,P.pos.z-b.z)<b.r)addBuff('banner','War Banner',.3,{dmg:b.evo?.6:.3},'#ffb040');
    for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-b.x,dz=e.g.position.z-b.z;if(dx*dx+dz*dz<b.r*b.r){e.chill=Math.max(e.chill,.4);
      if(b.evo&&b.tick<=0)hitEnemy(e,8*lvlMul('banner')*dmgMul('phys'),{src:'banner',color:'#ffd36a'})}}
    if(b.tick<=0)b.tick=.6;
    if(b.t<=0){scene.remove(b.g,b.ring);b.sp.mat.dispose();b.ring.material.dispose();banners.splice(i,1)}
  }
}
/* ---- Templar ---- */
function castSmite(s){
  const reach=3*areaMul(),t=nearestDir(reach+1.4);if(!t){s.cd=.15;return}
  s.cd=.85/castMul();sfx('arc');
  const dmg=20*lvlMul('smite')*dmgMul('light'),ang=Math.atan2(t.z,t.x);
  slashFx(P.pos.x+t.x*1.4,P.pos.z+t.z*1.4,0xfff0a0,t.x>=0?1:-1,reach*.7);
  for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-P.pos.x,dz=e.g.position.z-P.pos.z,d=Math.hypot(dx,dz);if(d>reach+e.r)continue;
    let da=Math.abs(Math.atan2(dz,dx)-ang);if(da>Math.PI)da=2*Math.PI-da;if(da<1.1||d<1.2)hitEnemy(e,dmg,{src:'smite',color:'#fff27a'})}
  const n=s.evo?3:1,used=new Set();
  for(let k=0;k<n;k++){const e=nearest(P.pos,9,used);if(!e)break;used.add(e);const p=e.g.position;
    lineFx([V3(p.x,22,p.z),V3(p.x,0,p.z)],0xfff27a);flashFx(p.x,.6,p.z,0xfff27a,2.6,.2);hitEnemy(e,dmg,{src:'smite',color:'#fff27a'});if(!e.dead)e.shock=2}
}
const brands=[];
function castBrand(s){
  s.cd=1.2/castMul();const max=1+Math.floor(s.lvl/2)+(s.evo?2:0)+L('multi');
  if(brands.length>=max){s.cd=.4;return}
  const t=nearest(P.pos,15,new Set(brands.map(b=>b.host)));if(!t){s.cd=.3;return}
  const m=glowBB(0x5aa8ff,1.5,.9);scene.add(m);brands.push({host:t,m,t:4,zap:.2,evo:s.evo});sfx('arc');
}
function updateBrands(dt){
  CURK='brand';const dmg=9*lvlMul('brand')*dmgMul('light');
  for(let i=brands.length-1;i>=0;i--){const b=brands[i];b.t-=dt;
    if(b.host.dead){const n=nearest(b.host.g.position,10);if(n)b.host=n;else b.t=0}
    if(b.t<=0){scene.remove(b.m);b.m.material.dispose();brands.splice(i,1);continue}
    const p=b.host.g.position;b.m.position.set(p.x,2.4+Math.sin(G.t*6)*.2,p.z);b.m.material.opacity=.7+.3*Math.sin(G.t*20);
    b.zap-=dt;
    if(b.zap<=0){b.zap=.45/castMul();const hits=new Set([b.host]);
      hitEnemy(b.host,dmg,{src:'brand',color:'#9fd0ff'});
      for(let k=0;k<2+(b.evo?2:0);k++){const e=nearest(p,6*areaMul(),hits);if(!e)break;hits.add(e);
        lineFx([V3(p.x,1.6,p.z),V3(e.g.position.x,1.2,e.g.position.z)],0x9fd0ff);hitEnemy(e,dmg,{src:'brand',color:'#9fd0ff'})}}
  }
}
function castConpath(s){
  const t=nearestDir(12);if(!t){s.cd=.3;return}
  s.cd=2.6/castMul();sfx('nova');
  const am=areaMul(),n=s.evo?3:1,dmg=16*lvlMul('conpath')*dmgMul('fire')*(s.evo?1.5:1),ang=Math.atan2(t.z,t.x);
  for(let f=0;f<n;f++){const a=ang+(f-(n-1)/2)*.6;
    for(let k=0;k<5;k++){const d=k*1.8+1;addZone('holy',P.pos.x+Math.cos(a)*d,P.pos.z+Math.sin(a)*d,1.3*am*(s.evo?1.3:1),3,dmg,'conpath')}}
}
function castHtotem(s){
  s.cd=5/castMul();
  const mine=totems.filter(o=>o.kind==='flame'),max=1+(s.evo?1:0)+Math.floor(L('minion')/2)+(hasAsc('hiero')?1:0);
  if(mine.length>=max){mine[0].t=Math.max(mine[0].t,6);s.cd=.5;return}
  const sp=makeSpr('totem'),x=P.pos.x+rnd(-1.5,1.5),z=P.pos.z+rnd(-1.5,1.5);sp.g.position.set(x,0,z);scene.add(sp.g);
  const gl=glowBB(0xff8a2a,2.4,.6);gl.rotation.x=0;gl.position.set(0,40*PXU,.05);sp.spr.add(gl);
  burst({x,z},0xff8a2a,14,4,.6,.25,1);sfx('summon');
  totems.push({g:sp.g,sp,x,z,t:12,cd:.3,kind:'flame'});
}
/* ---- Shadow ---- */
const blades=[];
const mBlade=new THREE.MeshBasicMaterial({map:spriteTex('blade',0,0),alphaTest:.5});mBlade.userData.shared=true;
function castVortex(s){
  s.cd=.9/castMul();const max=s.evo?16:Math.min(10,4+s.lvl+L('multi'));
  if(blades.length>=max){blades[0].t=6;s.cd=.5;return}
  const m=new THREE.Mesh(SPR.blade.geo,mBlade);m.rotation.x=-Math.PI/2;m.scale.setScalar(1.6);scene.add(m);
  blades.push({m,t:6,hits:new Map()});sfx('cleave');
}
function updateBlades(dt){
  CURK='vortex';const r=2.4*areaMul(),dmg=8*lvlMul('vortex')*dmgMul('phys')*(isEvo('vortex')?1.5:1),n=blades.length;
  for(let i=n-1;i>=0;i--){const b=blades[i];b.t-=dt;
    if(b.t<=0){scene.remove(b.m);blades.splice(i,1);continue}
    const a=G.t*4+i/n*6.283,x=P.pos.x+Math.cos(a)*r,z=P.pos.z+Math.sin(a)*r;b.m.position.set(x,1.1,z);b.m.rotation.z=G.t*14;
    if(b.hits.size>150)b.hits.clear();
    for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-x,dz=e.g.position.z-z;if(dx*dx+dz*dz>(e.r+.7)*(e.r+.7))continue;
      const l=b.hits.get(e);if(l!==undefined&&G.t-l<.35)continue;b.hits.set(e,G.t);hitEnemy(e,dmg,{src:'vortex'})}
  }
}
const mines=[];
function castMine(s){
  s.cd=1.3/castMul();const max=6+s.lvl+(hasAsc('sabot')?3:0),t=nearest(P.pos,16);
  for(let k=0;k<(s.evo?3:1);k++){if(mines.length>=max){s.cd=.4;break}
    const x=(t?t.g.position.x:P.pos.x)+rnd(-2,2),z=(t?t.g.position.z:P.pos.z)+rnd(-2,2);
    const sp=makeSpr('mine',{noShadow:true});sp.g.position.set(x,0,z);sp.g.scale.setScalar(1.3);scene.add(sp.g);
    mines.push({g:sp.g,sp,x,z,arm:.5,life:6,boom:false})}
  sfx('eshot');
}
function updateMines(dt){
  CURK='mine';const r=2.6*areaMul(),dmg=30*lvlMul('mine')*dmgMul('fire')*(1+.3*L('minion'))*(isEvo('mine')?1.5:1);
  for(let i=mines.length-1;i>=0;i--){const o=mines[i];o.arm-=dt;o.life-=dt;setSpr(o.sp,o.arm<=0&&Math.floor(G.t*5)%2?1:0,0);
    if(o.arm>0)continue;
    if(o.boom||o.life<=0||nearest({x:o.x,z:o.z},1.8)){
      trapBoom(o.x,o.z,r,dmg,false,'mine');
      for(const q of mines)if(q!==o&&Math.hypot(q.x-o.x,q.z-o.z)<4){q.boom=true;q.arm=Math.min(q.arm,.12)}   // explosão em cadeia
      scene.remove(o.g);o.sp.mat.dispose();mines.splice(i,1);
    }
  }
}
function castCaustic(s){
  const t=nearestDir(20);if(!t){s.cd=.3;return}
  s.cd=1.4/castMul();sfx('eshot');
  const n=1+projN(),dmg=10*lvlMul('caustic')*dmgMul('chaos'),zr=2.6*areaMul()*(s.evo?1.6:1);
  for(let i=0;i<n;i++){const a=Math.atan2(t.z,t.x)+(i-(n-1)/2)*.2;mkArrow(P.pos.x,P.pos.z,V3(Math.cos(a),0,Math.sin(a)),dmg,0,'caustic','caustic');
    const p=projs[projs.length-1];p.life=.75;p.zr=zr;p.zt=s.evo?6:4;p.zd=12*lvlMul('caustic')*dmgMul('chaos')}
}
function castKnives(s){
  if(!nearest(P.pos,14)){s.cd=.2;return}
  s.cd=1.1/castMul();sfx('eshot');
  const n=8+projN()*2,dmg=10*lvlMul('knives')*dmgMul('phys');
  for(let w=0;w<(s.evo?2:1);w++)later(w*.12,()=>{for(let i=0;i<n;i++){const a=i/n*6.283+w*.2;mkArrow(P.pos.x,P.pos.z,V3(Math.cos(a),0,Math.sin(a)),dmg,1,'arrow','knives');projs[projs.length-1].life=.55}});
}
/* ascendências com efeito contínuo */
let auraMesh=null;
function ascTick(dt){
  if(hasAsc('hiero')){
    if(!auraMesh){auraMesh=glowFlat(0xffd36a,9,.25);auraMesh.position.y=.09;scene.add(auraMesh)}
    auraMesh.visible=true;auraMesh.position.x=P.pos.x;auraMesh.position.z=P.pos.z;auraMesh.material.opacity=.18+.08*Math.sin(G.t*3);
    G.auraT=(G.auraT||0)-dt;
    if(G.auraT<=0){G.auraT=.5;CURK=null;const d=6*dmgMul('fire');
      for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-P.pos.x,dz=e.g.position.z-P.pos.z;if(dx*dx+dz*dz<16)hitEnemy(e,d,{src:'aura',color:'#ffd36a'})}}
  }else if(auraMesh)auraMesh.visible=false;
}
const CAST={fireball:castFireball,arc:castArc,nova:castNova,zombie:s=>{s.cd=.2},spark:castSpark,icespear:castIceSpear,
  cleave:castCleave,slam:castSlam,cry:castCry,totem:castTotem,split:castSplit,rain:castRain,trap:castTrap,tornado:castTornado,
  lacerate:castLacerate,cyclone:castCyclone,leap:castLeap,banner:castBanner,smite:castSmite,brand:castBrand,conpath:castConpath,htotem:castHtotem,
  vortex:castVortex,mine:castMine,caustic:castCaustic,knives:castKnives};
/* projéteis do jogador */
function updateProjs(dt){
  for(let i=projs.length-1;i>=0;i--){
    const p=projs[i],pm=p.mesh.position;
    if(p.kind==='spark'){const a=Math.atan2(p.vel.z,p.vel.x)+rnd(-7,7)*dt,sp=Math.hypot(p.vel.x,p.vel.z);p.vel.set(Math.cos(a)*sp,0,Math.sin(a)*sp)}
    pm.x+=p.vel.x*dt;pm.z+=p.vel.z*dt;p.life-=dt;
    if(p.kind==='fire'){
      let hit=null;
      for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-pm.x,dz=e.g.position.z-pm.z;if(dx*dx+dz*dz<(e.r+.5)*(e.r+.5)){hit=e;break}}
      setSpr(p.fs,Math.floor((G.t+p.ph)*16)%4,0);
      emit(PADD,pm.x,1.3,pm.z,rnd(-1,1),rnd(0,1.5),rnd(-1,1),.35,.3,Math.random()<.5?0xff9a3a:0xffd060,0,1);
      if(Math.random()<.5)emit(PNORM,pm.x,1.2,pm.z,rnd(-.5,.5),rnd(.3,1),rnd(-.5,.5),.5,.28,0x3a3430,-.8,1);
      if(hit||p.life<=0){if(hit)explodeFire(p,pm,hit);scene.remove(p.mesh);disposeGroup(p.mesh);projs.splice(i,1)}
      continue;
    }
    if(p.kind==='spark'&&Math.random()<.7)emit(PADD,pm.x,1.1,pm.z,rnd(-.5,.5),rnd(0,1),rnd(-.5,.5),.25,.16,0x9fd0ff);
    if(p.kind==='ice'&&Math.random()<.6)emit(PADD,pm.x,1.1,pm.z,0,rnd(0,.5),0,.3,.16,0xcff2ff);
    let done=p.life<=0;
    if(!done)for(const e of enemies){if(e.dead)continue;
      const dx=e.g.position.x-pm.x,dz=e.g.position.z-pm.z;if(dx*dx+dz*dz>(e.r+.6)*(e.r+.6))continue;
      if(p.kind==='spark'){const l=p.hits.get(e);if(l!==undefined&&G.t-l<.5)continue;p.hits.set(e,G.t)}
      else{if(p.hit.has(e))continue;p.hit.add(e)}
      CURK=p.src;hitEnemy(e,p.dmg,{src:p.src,color:p.col});
      if(!e.dead){
        if(p.kind==='spark'&&Math.random()<.3)e.shock=2;
        if(p.kind==='ice'){if(e.chill>0&&!e.boss)e.freeze=1;e.chill=2.5}
      }
      if(p.kind==='ice'&&isEvo('icespear')){explosion(e.g.position,1.6,0xbfeaff,.25);for(const o of enemies){if(o.dead||o===e)continue;const ox=o.g.position.x-e.g.position.x,oz=o.g.position.z-e.g.position.z;if(ox*ox+oz*oz<(1.8+o.r)**2)hitEnemy(o,p.dmg*.4,{src:'icespear',color:p.col})}}
      if(p.kind==='tarrow'||p.kind==='tarrow2'){splitTornado(p,e);done=true;break}
      if(p.kind!=='spark'){p.pierce--;if(p.pierce<0){done=true;break}}
    }
    if(done){if(p.kind==='caustic'){CURK='caustic';addZone('poison',pm.x,pm.z,p.zr,p.zt,p.zd,'caustic')}
      scene.remove(p.mesh);disposeGroup(p.mesh);projs.splice(i,1)}
  }
  for(let i=delayed.length-1;i>=0;i--){delayed[i].t-=dt;if(delayed[i].t<=0){const f=delayed[i].fn;delayed.splice(i,1);f()}}
}
/* efeitos de itens únicos */
function stormStrike(){
  const t=nearest(P.pos,18);if(!t)return;const p=t.g.position;
  lineFx([new THREE.Vector3(p.x,26,p.z),new THREE.Vector3(p.x,0,p.z)],0xfff27a);flashFx(p.x,.6,p.z,0xfff27a,3,.25);
  hitEnemy(t,40*dmgMul('light'),{color:'#fff27a',src:'storm'});
}
function frostNovaUnique(){
  if(G.t<G.novaT)return;G.novaT=G.t+2;
  const r=6*areaMul();ringFx(P.pos,r,0x9fe3ff,.45);sfx('nova');
  for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-P.pos.x,dz=e.g.position.z-P.pos.z;
    if(dx*dx+dz*dz<(r+e.r)*(r+e.r)){hitEnemy(e,15*dmgMul('cold'),{color:'#9fe3ff',src:'merveil'});if(!e.dead){e.chill=2.5;if(!e.boss)e.freeze=1}}}
}
function useFlask(){
  if(P.flask<100||G.state!=='play')return;
  P.flask=0;P.hp=Math.min(P.maxHp,P.hp+P.maxHp*0.6);sfx('flask');G.flaskUsed=true;
  if(hasAsc('pathfinder'))addBuff('path','Pathfinder',6,{dmg:.3,move:.3,cd:.3},'#9fe88a');
  ringFx(P.pos,3,0xff6a6a,.5);
}

