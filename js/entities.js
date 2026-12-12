'use strict';
/* =====================================================================
   PERSONAGEM PERMANENTE (um por classe) — salvo ao entrar na cidade, sair pelo portal e ao morrer
   ===================================================================== */
let CH=null;
const NEWPROG=()=>({intro:false,unlocked:0,beaten:{},cp:{}});
function newChar(cls){const C=CLASSES[cls];
  return {cls,level:1,xp:0,skills:{[C.start]:1},links:{},pas:{life:0,regen:0,move:0,magnet:0,armour:0},asc:null,ascOffered:false,eq:{},bag:[],prog:NEWPROG(),quest:{},kills:0,bosses:0,playT:0,created:Date.now()}}
function applyChar(ch){
  CH=ch;const C=CLASSES[ch.cls];
  G.level=ch.level;G.xp=ch.xp;G.asc=ch.asc;G.ascOffered=ch.ascOffered;
  skills={};LINKS={};for(const k in SK){skills[k]={lvl:(ch.skills&&ch.skills[k])||0,cd:0,evo:false,n:0};LINKS[k]=Object.assign({},(ch.links&&ch.links[k])||{})}
  pas=Object.assign({life:0,regen:0,move:0,magnet:0,armour:0},ch.pas||{});
  INV={eq:{},bag:[]};for(const s of SLOTS)INV.eq[s]=(ch.eq&&ch.eq[s])?JSON.parse(JSON.stringify(ch.eq[s])):null;
  INV.bag=(ch.bag||[]).map(i=>JSON.parse(JSON.stringify(i)));
  ch.prog=ch.prog||NEWPROG();ch.quest=ch.quest||{};
  recalcItems();
  for(const k in skills)if(skills[k].lvl>0)skills[k].cd=.3;
}
function snapChar(){
  return {cls:RUN.cls,level:G.level,xp:G.xp,skills:Object.fromEntries(Object.entries(skills).map(([k,s])=>[k,s.lvl])),links:JSON.parse(JSON.stringify(LINKS)),pas:Object.assign({},pas),
    asc:G.asc,ascOffered:G.ascOffered,eq:JSON.parse(JSON.stringify(INV.eq)),bag:JSON.parse(JSON.stringify(INV.bag)),prog:JSON.parse(JSON.stringify(CH.prog)),quest:JSON.parse(JSON.stringify(CH.quest)),
    kills:CH.kills,bosses:CH.bosses,playT:CH.playT,created:CH.created};
}
function saveChar(){if(!CH)return;META.chars[RUN.cls]=snapChar();saveMeta()}
const takeSnap=()=>JSON.stringify({char:snapChar(),gold:META.orbs,cur:META.cur});
function restoreSnap(s){const o=JSON.parse(s),cp=CH?Object.assign({},CH.prog.cp):{};META.orbs=o.gold;META.cur=o.cur;applyChar(o.char);Object.assign(CH.prog.cp,cp);recalc();P.hp=P.maxHp;saveMeta()}

const drops=[],totems=[],traps=[],zones=[],rainDrops=[],delayed=[];
function clearArr(arr){for(const o of arr){const m=o.g||o.mesh;if(m)scene.remove(m);if(o.glow)scene.remove(o.glow);if(o.aura)scene.remove(o.aura);if(o.label)scene.remove(o.label);if(o.hpb)scene.remove(o.hpb.g)}arr.length=0}
function clearWorld(){
  if(enemies){clearArr(enemies);clearArr(projs);clearArr(gems);clearArr(minions);for(const f of fxs)f.kill(true);fxs.length=0;slams.forEach(s=>scene.remove(s.mesh));slams.length=0;PADD.list.length=0;PNORM.list.length=0;
    for(const d of decals){scene.remove(d.m);d.m.material.dispose()}decals.length=0;
    for(const c of corpses){scene.remove(c.sp.g);c.sp.mat.dispose()}corpses.length=0;JUICE.shake=0;JUICE.stop=0;clearEprojs();drawEnemies()}
  for(const a of [drops,totems,traps]){for(const o of a)scene.remove(o.g);a.length=0}
  for(const z of zones)if(z.mesh)scene.remove(z.mesh);zones.length=0;rainDrops.length=0;delayed.length=0;
  if(typeof clearExtras==='function')clearExtras();
  if(typeof clearZoneObjs==='function')clearZoneObjs();
  if(typeof terrainClear==='function')terrainClear();
  EXP.clear();expB={x0:0,x1:0,z0:0,z1:0};expT=0;
}
const newG=()=>({t:0,kills:0,level:1,xp:0,pending:0,state:'menu',bossN:0,spawnAcc:0,hudT:0,bossEnt:null,bossesKilled:0,
  score:0,combo:0,comboT:0,maxCombo:0,dmgBy:{},actT:[],orbs:0,cycle:0,revived:false,secT:0,novaT:0,
  asc:null,ascOffered:false,flaskUsed:false,leap:null,evT:60,win:false,uniq:false,
  zone:null,areaT:0,surge:false,surgeT:0,bossSpawned:false,portal:null,dropCd:0,biome:0,minT:0,goldMap:0});
const newP=()=>({pos:new THREE.Vector3(),hp:0,maxHp:0,speed:7,regen:.5,armour:0,invuln:0,flask:0,ult:0,ultInv:0,dir:new THREE.Vector3(0,0,1),back:false});
function reset(){
  clearWorld();
  G=newG();P=newP();
  applyChar(META.chars[RUN.cls]?JSON.parse(JSON.stringify(META.chars[RUN.cls])):newChar(RUN.cls));
  BUFFS=[];CURK=null;
  enemies=enemies||[];projs=projs||[];gems=gems||[];fxs=fxs||[];minions=minions||[];slams=slams||[];
  recalc();P.hp=P.maxHp;
  const C=CLASSES[RUN.cls];pSpr.key=C.sprite;pSpr.k=-1;orbGlow.visible=RUN.cls==='witch';
  playerG.position.set(0,0,0);playerG.visible=true;
  $('inv').classList.remove('on');$('tip').style.display='none';
  $('boss').classList.remove('p2');
  applyBiome(0);buildBottom();updateHud(true);renderInv();
}

/* ---------- partículas (quadradinhos de pixel, aditivas ou normais) ---------- */
const PMAX=900;
function mkPS(additive){
  const geo=new THREE.BufferGeometry();
  const pos=new Float32Array(PMAX*3),col=new Float32Array(PMAX*4),siz=new Float32Array(PMAX);
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('col',new THREE.BufferAttribute(col,4));
  geo.setAttribute('size',new THREE.BufferAttribute(siz,1));
  geo.setDrawRange(0,0);
  const mat=new THREE.ShaderMaterial({
    uniforms:{uS:PS_U},transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,
    vertexShader:'attribute float size;attribute vec4 col;varying vec4 vc;uniform float uS;void main(){vc=col;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=max(1.,size*uS/-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying vec4 vc;void main(){gl_FragColor=vc;\n#include <colorspace_fragment>\n}'
  });
  const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);
  return {geo,pos,col,siz,list:[],add:additive};
}
const PADD=mkPS(true),PNORM=mkPS(false);
function emit(ps,x,y,z,vx,vy,vz,life,size,c,grav=0,drag=0){
  if(ps.list.length>=PMAX)return;
  ps.list.push({x,y,z,vx,vy,vz,life,max:life,size,r:((c>>16&255)/255)**2.2,g:((c>>8&255)/255)**2.2,b:((c&255)/255)**2.2,grav,drag});
}
function updatePS(ps,dt){
  const L=ps.list;let n=0;
  for(let i=L.length-1;i>=0;i--){
    const p=L[i];p.life-=dt;
    if(p.life<=0){L[i]=L[L.length-1];L.pop();continue}
    p.vy-=p.grav*dt;if(p.drag){const k=Math.max(0,1-p.drag*dt);p.vx*=k;p.vy*=k;p.vz*=k}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
    if(p.y<.05&&p.grav){p.y=.05;p.vy*=-.3;p.vx*=.6;p.vz*=.6}
  }
  for(let i=0;i<L.length;i++){
    const p=L[i],k=p.life/p.max;
    ps.pos[n*3]=p.x;ps.pos[n*3+1]=p.y;ps.pos[n*3+2]=p.z;
    ps.col[n*4]=p.r;ps.col[n*4+1]=p.g;ps.col[n*4+2]=p.b;ps.col[n*4+3]=ps.add?k:Math.min(1,k*2.5);
    ps.siz[n]=p.size*(.45+.55*k);n++;
  }
  ps.geo.setDrawRange(0,n);
  ps.geo.attributes.position.needsUpdate=ps.geo.attributes.col.needsUpdate=ps.geo.attributes.size.needsUpdate=true;
}
function burst(pos,color,n,speed,life,size,y=.8){
  for(let i=0;i<n;i++){const a=rnd(0,6.283),s=rnd(.3,1)*speed;
    emit(PADD,pos.x,y,pos.z,Math.cos(a)*s,rnd(.5,3.5),Math.sin(a)*s,life*rnd(.6,1.1),size*rnd(.7,1.3),color,6,1.5)}
}

/* ---------- enemies ---------- */
const ET={
  zombie:{w:.9,h:1.5,hp:22,spd:2.7,dmg:8,xp:1,sk:'zombie',pc:0x7a9a60,spl:0x6a1a14},
  skel:{w:.6,h:1.6,hp:14,spd:3.9,dmg:6,xp:1,sk:'skel',pc:0xe8e4d0,spl:0xbab29a},
  drowned:{w:1.25,h:1.8,hp:55,spd:2.1,dmg:13,xp:3,sk:'drowned',pc:0x5f90b0,spl:0x2a5a6a},
  crab:{w:.75,h:.8,hp:10,spd:4.6,dmg:5,xp:1,sk:'crab',pc:0xd06030,spl:0x8a3a1a},
  goat:{w:.8,h:1.7,hp:30,spd:3.8,dmg:10,xp:2,sk:'goat',pc:0x8a6a4a,spl:0x6a1a14},
  seawitch:{w:.7,h:1.7,hp:26,spd:2.6,dmg:7,xp:3,sk:'seawitch',pc:0x4aa89a,spl:0x2a6a6a,ranged:{range:11,cd:2.8,spd:9,dmg:9,color:0x5fd0ff,kind:'orb'}},
  archer:{w:.6,h:1.6,hp:18,spd:3.2,dmg:6,xp:2,sk:'archer',pc:0xe8e4d0,spl:0xbab29a,ranged:{range:13,cd:2.2,spd:17,dmg:8,color:0xd8c8a0,kind:'arrow'}},
  rhoa:{w:1.1,h:1.6,hp:45,spd:5.2,dmg:14,xp:3,sk:'rhoa',pc:0x8a8a7a,spl:0x6a1a14},
  spirit:{w:.7,h:1.6,hp:22,spd:4.4,dmg:9,xp:2,sk:'spirit',pc:0x40e0d0,spl:0x2a8a8a,fly:true},
  demon:{w:.7,h:1.2,hp:28,spd:5,dmg:11,xp:2,sk:'demon',pc:0xc03020,spl:0x3a0a08},
  golem:{w:1.4,h:2.2,hp:120,spd:1.8,dmg:20,xp:6,sk:'golem',pc:0xff6a1a,spl:0x3a0a08}
};
/* quem aparece em cada ato: [tipo, peso, tempo mínimo] */
const SPAWNS=[
  [['zombie',5,0],['crab',3,0],['skel',3,50],['drowned',2,180]],
  [['zombie',3,0],['crab',3,0],['goat',4,0],['seawitch',2,0],['drowned',2,0]],
  [['skel',4,0],['archer',3,0],['zombie',3,0],['goat',1,0],['drowned',1,0]],
  [['spirit',4,0],['rhoa',3,0],['skel',2,0],['archer',2,0],['goat',1,0]],
  [['demon',5,0],['spirit',2,0],['skel',2,0],['archer',1,0],['golem',1.5,0]],
  [['zombie',1,0]]
];
function pickType(){
  const tb=(SPAWNS[G.biome||0]||SPAWNS[0]).filter(s=>G.areaT>=s[2]),tot=tb.reduce((a,s)=>a+s[1],0);let r=Math.random()*tot;
  for(const s of tb){r-=s[1];if(r<=0)return s[0]}return tb[0][0];
}
/* ---------- renderização instanciada: todos os monstros de um tipo em 1 chamada de desenho ---------- */
const EI={},VI={},_m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_eu=new THREE.Euler(0,0,0,'YXZ'),_v3=new THREE.Vector3(),_s3=new THREE.Vector3();
/* um InstancedMesh por (tipo de monstro, quadro): todos os monstros iguais saem em 1 chamada de desenho */
function vbatch(key,f){
  const id=key+'|'+f;if(VI[id])return VI[id];
  const S=SPR[key],cap=S.w>60?8:450;
  const mesh=new THREE.InstancedMesh(voxGeo(key,f),VMAT,cap);mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);
  return VI[id]={mesh,cap,count:0};
}
function batch(key){if(EI[key])return EI[key];const S=SPR[key];for(let f=0;f<Math.min(S.n,S.n>=8?4:S.n);f++)vbatch(key,f);return EI[key]={S}}
const shadowIM=new THREE.InstancedMesh(discG,mShadow,700);shadowIM.frustumCulled=false;shadowIM.count=0;scene.add(shadowIM);
function drawEnemies(){
  for(const k in VI)VI[k].count=0;let sc=0;
  for(const e of enemies){if(e.dead)continue;
    const S=batch(e.key).S,f=S.n>=8?(e.fr%4):e.fr%S.n,B=vbatch(e.key,f);if(B.count>=B.cap)continue;const i=B.count++,p=e.g.position,s=e.scl;
    const ya=Math.atan2(P.pos.x-p.x,P.pos.z-p.z);e.yaw=e.yaw===undefined?ya:e.yaw+Math.atan2(Math.sin(ya-e.yaw),Math.cos(ya-e.yaw))*.2;
    _eu.set(-e.rz*.9,e.yaw,0);_q.setFromEuler(_eu);_v3.set(p.x,e.fly,p.z);_s3.set(e.sx*s,e.sy*s,e.sx*s);
    _m4.compose(_v3,_q,_s3);B.mesh.setMatrixAt(i,_m4);
    const t=TINTC[e.v]||TINTC[0];B.mesh.instanceColor.setXYZ(i,t[0],t[1],t[2]);
    if(sc<700){_eu.set(-Math.PI/2,0,0);_q.setFromEuler(_eu);_v3.set(p.x,.04,p.z);const w=S.w*PXU*s*(e.fly?.6:1);_s3.set(w*.34,w*.26,1);
      _m4.compose(_v3,_q,_s3);shadowIM.setMatrixAt(sc++,_m4)}
  }
  for(const k in VI){const B=VI[k];B.mesh.count=B.count;B.mesh.instanceMatrix.needsUpdate=true;B.mesh.instanceColor.needsUpdate=true}
  shadowIM.count=sc;shadowIM.instanceMatrix.needsUpdate=true;
}
/* nomes de monstros raros, no estilo PoE */
const RN1=['Gloom','Doom','Blood','Grim','Rot','Storm','Dread','Bone','Ash','Tide','Morbid','Vile','Corpse','Hate','Miasma'];
const RN2=['Gnaw','Bane','Maw','Shriek','Rend','Thirst','Grasp','Howl','Scourge','Wound','Spawn','Fang','Clutch'];
function nameLabel(txt,col='#ffd36a'){
  const cv=document.createElement('canvas');cv.width=320;cv.height=56;const c=cv.getContext('2d');
  c.font='bold 30px "Palatino Linotype",Georgia,serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#000';c.strokeText(txt,160,38);c.fillStyle=col;c.fillText(txt,160,38);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false}));s.scale.set(4.6,.8,1);s.renderOrder=20;return s;
}
const RAR=[{hp:1,dmg:1,xp:1,scl:1,spd:1},{hp:2.5,dmg:1.25,xp:3,scl:1.12,spd:1.05},{hp:6,dmg:1.6,xp:10,scl:1.28,spd:1.12}];
/* projéteis dos inimigos (orbes e flechas) */
const eprojs=[];
const mArrow=new THREE.MeshBasicMaterial({map:spriteTex('arrow',0,0),alphaTest:.5});
function enemyShoot(e,R){
  const p=e.g.position,dx=P.pos.x-p.x,dz=P.pos.z-p.z,d=Math.hypot(dx,dz)||1;
  const g=new THREE.Group();g.position.set(p.x,1.2,p.z);
  if(R.kind==='orb'){g.add(glowBB(R.color,1.7,.9),glowBB(0xffffff,.55,1))}
  else{const m=new THREE.Mesh(SPR.arrow.geo,mArrow);m.rotation.x=-Math.PI/2;m.rotation.z=Math.atan2(-dz,dx);m.scale.setScalar(1.6);g.add(m)}
  scene.add(g);
  eprojs.push({g,vx:dx/d*R.spd,vz:dz/d*R.spd,life:R.range/R.spd*1.6,dmg:R.dmg*(1+G.t/300)*e.rm,kind:R.kind,color:R.color});
  sfx('eshot');
}
function clearEprojs(){for(const q of eprojs){scene.remove(q.g);q.g.traverse(o=>{if(o.material&&o.material!==mArrow)o.material.dispose()})}eprojs.length=0}
function hurtPlayer(dmg,face){
  if(P.invuln>0||P.ultInv>0)return false;
  dmg*=(1-P.armour)*(1-Math.min(.8,bv('armour')));
  if(hasAsc('glad')&&Math.random()<.2){P.invuln=.3;showNum(P.pos,0,false,'#9fd0ff');toast('Bloqueio!');CURK=null;
    slashFx(P.pos.x,P.pos.z,0x9fd0ff,face||1,1.6);for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-P.pos.x,dz=e.g.position.z-P.pos.z;if(dx*dx+dz*dz<9)hitEnemy(e,25*dmgMul('phys'),{src:'glad'})}return false}
  P.hp-=dmg;P.invuln=.45;sfx('hurt');
  slashFx(P.pos.x,P.pos.z,0xff5040,face||1,1);addShake(.35);screenFlash('#ff2020',.18);POST.ab=1;
  showNum(P.pos,dmg,false,'#ff6a6a');
  if(itv('fx_frostnova'))frostNovaUnique();
  if(P.hp<=0&&nodeOn('k_rebirth')&&!G.revived){   // Segunda Chance (árvore de passivas)
    G.revived=true;P.hp=P.maxHp*.5;P.invuln=2.5;screenFlash('#ffd36a',.6);addShake(.8);ringFx(P.pos,10,0xffd36a,.6);
    milestoneText('Segunda Chance!','#ffd36a','A morte não é o fim');sfx('mile');return false}
  if(P.hp<=0){gameOver();return true}
  return false;
}
function updateEprojs(dt){
  for(let i=eprojs.length-1;i>=0;i--){
    const q=eprojs[i];q.g.position.x+=q.vx*dt;q.g.position.z+=q.vz*dt;q.life-=dt;
    if(q.kind==='orb'&&Math.random()<.6)emit(PADD,q.g.position.x,1.2,q.g.position.z,rnd(-.5,.5),rnd(0,.8),rnd(-.5,.5),.35,.22,q.color);
    const hit=Math.hypot(q.g.position.x-P.pos.x,q.g.position.z-P.pos.z)<.8;
    if(!hit&&TERR.on&&terrH(Math.floor(q.g.position.x),Math.floor(q.g.position.z))>=2){burst(q.g.position,q.color,6,3,.3,.2,1.2);q.life=0}   // muros e pedras altas bloqueiam tiros inimigos
    if(hit||q.life<=0){
      if(hit){if(q.kind==='orb')burst(q.g.position,q.color,8,4,.4,.24,1.2);if(hurtPlayer(q.dmg,q.vx>0?1:-1))return}
      scene.remove(q.g);q.g.traverse(o=>{if(o.material&&o.material!==mArrow)o.material.dispose()});eprojs.splice(i,1);
    }
  }
}
const BOSS_SPL=[0x6a1a14,0x6a1a14,0x2a6a6a,0xb08a30,0x3a0a08];
const BOSSES=['Hillock, o Brutamontes','Brutus, o Diretor','Merveil, a Sereia','Vaal Oversoul','Kitava, o Faminto'];
const BOSS_SK=['hillock','brutus','merveil','vaal','kitava'];
const BOSS_PC=[0xb88a60,0xc9a08a,0x6fc0b0,0xd1a63a,0xff5a1a];

function enemyScale(){
  // vida por nível do monstro (da área) e pressão pelo tempo na área; o mapa do Atlas e os modificadores somam por cima
  return MS(zoneLevel())*pressure()*(hasMod('hp')?1.5:1);
}
let eSeq=0;
function spawnEnemy(type,boss,o){
  o=o||{};
  const T=ET[type]||ET.zombie,L=zoneLevel();
  const org=o.origin||P.pos;
  const a=rnd(0,6.283),d=o.dist!==undefined?o.dist:boss?rnd(14,17):rnd(28,36);
  let x=org.x+Math.cos(a)*d,z=org.z+Math.sin(a)*d;
  if(SEA.on&&z<shoreZ(x)+1)z=Math.max(shoreZ(x)+1,2*org.z-z);   // não nasce dentro do mar
  if(TERR.on){const s=o.origin?terrFree(x,z):terrSpawn(org.x,org.z,d,a);x=s.x;z=s.z}   // não nasce dentro da pedra
  const guard=!!o.guard,big=boss&&!guard;
  const bossMul=boss?(guard?1.9:2.4):1;
  const bi=big?(o.act!==undefined?o.act:0):0;
  let rar=0;
  if(!boss&&!o.noRare){const r=Math.random(),el=hasMod('elite')?3:1;const t=G.areaT;if(r<Math.min(.04,.006+t/12000)*el)rar=2;else if(r<Math.min(.16,.05+t/4000)*el)rar=1}
  const RM=RAR[rar];
  const g=new THREE.Object3D();g.position.set(x,0,z);
  const sc=enemyScale();
  let hp=T.hp*sc*RM.hp,dmgM=(1+.09*(L-1))*(1+(pressure()-1)*.35);
  if(boss){
    const base=guard?3000:5600;
    hp=base*MS(L)*(guard?1:1.25)*(hasMod('boss')?2:1)*(1+(pressure()-1)*.3)*(o.hpMul||1);
    dmgM=(1+.075*(L-1));
  }
  const xpv=boss?(guard?25:60)*(1+.16*(L-1)):T.xp*RM.xp*(1+.16*(L-1))*1.5;
  const e={g,key:big?BOSS_SK[bi]:T.sk,T:big?null:T,id:++eSeq,bi,type,hp,maxHp:hp,mlvl:L,
    speed:(boss?T.spd*(guard?1.05:1.2):T.spd*(0.9+Math.random()*0.25))*RM.spd*(hasMod('fast')?1.25:1),dmg:T.dmg*dmgM*(boss?1.4:1)*RM.dmg,rm:RM.dmg,
    r:T.w*0.6*bossMul*RM.scl,xp:xpv,burn:0,burnDps:0,chill:0,freeze:0,shock:0,tick:0,boss:!!boss,dead:false,slamT:4,
    ph:rnd(0,10),fr:0,v:0,flash:0,pc:big?BOSS_PC[bi]:T.pc,spl:big?BOSS_SPL[bi]:T.spl,face:1,atk:0,atkT:1,wind:.55,
    rz:0,sx:1,sy:1,scl:RM.scl*(guard?2.1:1),fly:0,back:false,shootCd:rnd(1,2.5),rar,guard,atkCd:2.6,cast:null,phase2:false};
  if(rar){
    e.aura=glowFlat(rar===2?0xffc040:0x4d9bff,T.w*4.2*RM.scl,.75);e.aura.position.set(x,.09,z);scene.add(e.aura);
    if(rar===2){e.label=nameLabel(RN1[Math.floor(Math.random()*RN1.length)]+' '+RN2[Math.floor(Math.random()*RN2.length)]);scene.add(e.label)}
    e.hpb=mkHpBar(rar===2?0xffc040:0x6aa8ff);
  }
  enemies.push(e);return e;
}
function nearest(pos,maxR,skip){
  let best=null,bd=maxR*maxR;
  for(const e of enemies){if(e.dead||(skip&&skip.has(e)))continue;
    const dx=e.g.position.x-pos.x,dz=e.g.position.z-pos.z,d=dx*dx+dz*dz;
    if(d<bd){bd=d;best=e}}
  return best;
}
function showNum(pos,amt,crit,color){
  if(numCount>34||!CFG.nums)return;
  const v=new THREE.Vector3(pos.x,2.2,pos.z).project(camera);
  if(v.z>1)return;
  const d=document.createElement('div');d.className='num'+(crit?' c':'')+(color==='#ff6a6a'?' h':'');
  d.textContent=Math.round(amt)+(crit?'!':'');d.style.color=color||'#fff';d.style.setProperty('--dx',rnd(-28,28).toFixed(0)+'px');
  d.style.left=((v.x*.5+.5)*innerWidth)+'px';d.style.top=((-v.y*.5+.5)*innerHeight)+'px';
  $('nums').appendChild(d);numCount++;
  setTimeout(()=>{d.remove();numCount--},900);
}
function hitEnemy(e,base,o={}){
  if(e.dead)return;
  let d=base,crit=false;
  if(Math.random()<critChance(o.src)){d*=critMult();crit=true}
  if(e.shock>0)d*=hasAsc('elem')?1.6:1.3;
  if(hasAsc('slayer')&&(e.rar===2||e.boss))d*=1.3;
  e.lastSrc=o.src;
  if(o.fire&&e.freeze>0){d*=1.5;e.freeze=0;shatter(e.g.position)}
  e.hp-=d;e.flash=.07;if(e.hp>0)sfx('hit');
  showNum(e.g.position,d,crit,o.color||(o.fire?'#ffb066':'#fff'));
  const p=e.g.position,hc=o.fire?0xffa040:(o.color?parseInt(o.color.slice(1),16):0xffffff);
  for(let i=0;i<(crit?5:2);i++)emit(PADD,p.x,rnd(.8,1.8),p.z,rnd(-4,4),rnd(1,4),rnd(-4,4),.3,.2,hc,12,1);
  const src=o.src||'outros';G.dmgBy[src]=(G.dmgBy[src]||0)+Math.min(d,Math.max(0,e.hp+d));
  if(e.hp<=0)killEnemy(e);
}
function dot(e,d,src){if(e.dead)return;e.hp-=d;const s=src||'fireball';G.dmgBy[s]=(G.dmgBy[s]||0)+d;if(e.hp<=0)killEnemy(e)}
function deathFx(e){
  const p=e.g.position,n=e.boss?40:9;
  for(let i=0;i<n;i++){
    const a=rnd(0,6.283),s=rnd(1,e.boss?9:5);
    emit(PNORM,p.x,rnd(.4,1.6),p.z,Math.cos(a)*s,rnd(3,9),Math.sin(a)*s,rnd(.6,1.1),e.boss?rnd(.25,.5):rnd(.15,.3),i%3?e.pc:shade(e.pc,.55),22);
  }
  for(let i=0;i<(e.boss?20:4);i++){const a=rnd(0,6.283),s=rnd(1,5);emit(PADD,p.x,1,p.z,Math.cos(a)*s,rnd(1,5),Math.sin(a)*s,.45,.22,0xffe9b0,8,1)}
}
function killEnemy(e){
  if(e.dead)return;
  e.dead=true;G.kills++;deathFx(e);sfx(e.boss?'bossdie':'kill');if(e.boss)AU.boss=false;
  if(e.aura){scene.remove(e.aura);e.aura.material.dispose()}
  if(e.label){scene.remove(e.label);e.label.material.map.dispose();e.label.material.dispose()}
  if(e.hpb)scene.remove(e.hpb.g);
  if(e.rar===2){addShake(.45);hitStop(.05);flashFx(e.g.position.x,1,e.g.position.z,0xffc040,4,.3)}
  onKill(e);
  const x=e.g.position.x,z=e.g.position.z,L=e.mlvl||1,fort=1+(nodeOn('k_fortune')?.6:0);
  {  // ---- drops: equipamento raro, orbs de crafting e ouro ----
    const src=e.boss?'boss':e.rar===2?'rare':e.rar===1?'magic':'norm';
    const ch=e.boss?(e.guard?.55:.9):e.rar===2?.07:e.rar===1?.014:.0011;
    if(Math.random()<ch*fort&&G.t>=(G.dropCd||0)){G.dropCd=G.t+(e.boss?0:25);
      const r=rollRarity(src,L);dropItem(rollItem(r,pick(TYPES),L),x+rnd(-1,1),z+rnd(-1,1))}
    if(e.boss&&!e.guard&&Math.random()<.5)dropItem(rollItem(2,pick(TYPES),L),x+rnd(-2,2),z+rnd(-2,2));
    // orbs de crafting: Transmutation é comum, os outros ficam mais raros
    const cm=e.boss?4:e.rar===2?2.2:e.rar===1?1.1:.3,roll=Math.random()*100/cm;
    if(roll<3)dropCur(x,z,'trans');else if(roll<4.2)dropCur(x,z,'alch');else if(roll<5)dropCur(x,z,L>=8?'chaos':'trans');else if(roll<5.35&&L>=12)dropCur(x,z,'exalt');else if(roll<5.6&&L>=10)dropCur(x,z,'div');
    // ouro
    const gv=e.boss?(e.guard?25:60):e.rar===2?6:e.rar===1?2:Math.random()<.18?1:0;
    if(gv)dropOrbs(x,z,Math.max(1,Math.round(gv*(1+.12*(L-1)))));
    if(e.boss)for(let i=0;i<(e.guard?1:3);i++)dropCur(x,z,pick(L>=10?['alch','chaos','chaos','div']:['trans','trans','alch']));
  }
  {const p=e.g.position;
    if(e.freeze>0){for(let i=0;i<(e.boss?30:12);i++){const a=rnd(0,6.283),s=rnd(2,6);emit(PNORM,p.x,rnd(.5,1.8),p.z,Math.cos(a)*s,rnd(3,7),Math.sin(a)*s,rnd(.5,.9),rnd(.18,.32),i%2?0xcfefff:0x8ac8e8,22)}
      addDecal('dec_frost',p.x,p.z,e.boss?6:2.2,0xffffff,3,.8);sfx('shatter')}
    else addCorpse(e,e.burn>0?6:0);
    addDecal(Math.random()<.5?'dec_splat1':'dec_splat2',p.x,p.z,e.boss?7:rnd(1.6,2.4),e.spl,8,.75);
    if(e.boss){addShake(1.3);hitStop(.35);screenFlash('#ffffff',.55)}}
  P.flask=Math.min(100,P.flask+(e.boss?25:1.5)*(1+metaStat('flask')/100)*(hasAsc('pathfinder')?2:1));
  const xv=e.xp*xpFactor(e.mlvl||1);
  if(gems.length<260){
    const n=e.boss?10:e.rar===2?6:e.rar===1?2:1;
    for(let i=0;i<n;i++){
      const col=xv>1.6?0x6aa8ff:0x5dffa0;
      const m=new THREE.Mesh(octG,new THREE.MeshBasicMaterial({color:col}));
      m.scale.setScalar(e.boss?.38:(xv>1.6?.3:.22));
      m.position.set(e.g.position.x+rnd(-1,1)*(n>1?3:0),.5,e.g.position.z+rnd(-1,1)*(n>1?3:0));
      const glow=glowFlat(col,e.boss?1.8:1.1,.9);glow.position.set(m.position.x,.08,m.position.z);
      scene.add(m,glow);gems.push({mesh:m,glow,v:xv/n,col,ph:rnd(0,6)});
    }
  }else addXp(xv);
  if(e.boss){clearTeles();onBossDead(e)}
}

