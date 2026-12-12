'use strict';
/* ---------- sprites da cidade ---------- */
function drawNPC(F,o){
  const dy=F%2?-1:0;
  poly([9,20+dy,23,20+dy,26,38,6,38],o.robe);rect(6,36,20,2,o.trim);
  if(o.apron)poly([12,22+dy,20,22+dy,21,36,11,36],o.apron);
  rect(9,26+dy,14,2,o.belt||0x3a2a1a);
  cap(9,22+dy,5,30+dy,2,o.robe);ell(5,31+dy,1.8,1.8,o.skin);cap(23,22+dy,27,30+dy,2,o.robe);ell(27,31+dy,1.8,1.8,o.skin);
  ell(16,13+dy,5,5.5,o.skin);
  if(o.hat==='hood'){poly([9,8+dy,16,2+dy,23,8+dy,22,17+dy,10,17+dy],o.robe);ell(16,14+dy,3.6,4,o.skin)}
  else if(o.hat==='tricorn'){poly([8,9+dy,16,3+dy,24,9+dy,21,10+dy,11,10+dy],0x2a2030);poly([14,3+dy,18,3+dy,19,1+dy,13,1+dy],0xc03030);rect(10,9+dy,12,1,o.trim)}
  else if(o.hat==='bald'){ell(16,9+dy,4,2,o.skin)}
  else{ell(16,9+dy,5,3,o.hair||0x3a2a1a)}
  rect(13,13+dy,2,1,0x1a1010);rect(18,13+dy,2,1,0x1a1010);
  if(o.beard){poly([11,15+dy,21,15+dy,20,22+dy,16,24+dy,12,22+dy],o.beard)}
  if(o.glasses){cap(12,13+dy,15,13+dy,1.2,0x20202a);cap(17,13+dy,20,13+dy,1.2,0x20202a);rect(15,13+dy,2,1,0x20202a)}
  if(o.prop)o.prop(F,dy);
}
defSprite('npc_smith',32,40,2,F=>drawNPC(F,{robe:0x6a4a2a,trim:0x4a3018,skin:0xd8a880,apron:0x2a2018,belt:0x1a1208,hat:'bald',beard:0x8a4a1a,
  prop:(f,dy)=>{cap(28,30+dy,29,14+dy,1,0x5a3a1e);rect(25,10+dy,8,5,0x8a8f9a);rect(25,10+dy,8,1,0xb4bac4)}}));
defSprite('npc_orb',32,40,2,F=>drawNPC(F,{robe:0x4a2a6a,trim:0xc9a24a,skin:0xe8c8a8,hat:'hood',belt:0xc9a24a,
  prop:(f,dy)=>{for(const [x,y,c] of [[3,26,0x7aa8ff],[29,25,0xffd23a],[16,33,0xffa040]]){ell(x,y+dy,2.4,2.4,c);put(x-1,y-1+dy,0xffffff)}}}));
defSprite('npc_quest',32,40,2,F=>drawNPC(F,{robe:0x8a2a2a,trim:0xc9a24a,skin:0xd8a880,hat:'tricorn',belt:0x2a1a10,
  prop:(f,dy)=>{cap(27,31+dy,28,10+dy,.8,0x6a4a2a);poly([28,10+dy,32,12+dy,28,15+dy],0xc03030)}}));
defSprite('npc_carto',32,40,2,F=>drawNPC(F,{robe:0x2a4a6a,trim:0xa8c8e8,skin:0xe8c8a8,hair:0xb0b0b0,glasses:1,belt:0x1a2a3a,
  prop:(f,dy)=>{rect(2,24+dy,10,12,0xe8dcc0);rect(2,24+dy,10,1,0xa8987a);cap(4,28+dy,10,28+dy,.4,0x6a5a3a);cap(4,31+dy,9,31+dy,.4,0x6a5a3a);put(7,33+dy,0xc03030)}}));
defSprite('bench',40,32,2,f=>{
  poly([6,10,34,10,30,16,10,16],0x8a8f9a);poly([6,10,34,10,36,7,4,7],0xb4bac4);rect(14,16,12,10,0x5a5e68);rect(10,26,20,4,0x3a3d46);rect(8,6,5,2,0x6a6e78);
  cap(31,9,36,3,1,0x5a3a1e);rect(34,1,5,4,0x6a6e78);
  if(f){put(20,5,0xffd36a);put(22,4,0xffb040);put(18,4,0xffe080)}
});
defSprite('chest',32,28,2,f=>{
  rect(3,12,26,14,0x7a5a32);rect(3,12,26,2,0x9a7a48);rect(3,24,26,2,0x4a3418);rect(14,12,4,14,0xc9a24a);rect(3,17,26,2,0xc9a24a);
  if(!f){poly([3,12,6,5,26,5,29,12],0x8a6a3a);rect(14,5,4,7,0xc9a24a);rect(15,13,2,3,0x2a1a08)}
  else{poly([4,11,6,3,26,3,28,11],0x6a4a2a);rect(6,11,20,2,0xffd36a);for(const x of [9,14,19,23])ell(x,11,2,1.3,0xffe080)}
});
defSprite('gate_town',64,76,2,f=>{
  rect(4,16,10,58,0x7a7a82);rect(50,16,10,58,0x7a7a82);poly([4,18,32,2,60,18,60,26,32,10,4,26],0x8a8a92);
  rect(4,16,2,58,0x9a9aa2);rect(50,16,2,58,0x9a9aa2);rect(14,24,36,50,0x14102a);
  for(let y=30;y<72;y+=3){rect(14,y,36,3,[0x241a4a,0x2c2060,0x1c1640][((y/3)|0)%3])}
  ell(32,50,8+f,14,0x5a3aa0);ell(32,50,5,10,0x9a7aff);ell(32,50,2,6,0xe8d8ff);
  for(const x of [9,55]){rect(x-1,8,3,10,0x5a3a1e);poly([x-3,8,x,1+f,x+3,8],0xff8a2a);poly([x-1,8,x,4,x+1,8],0xffe080)}
  rect(2,72,60,3,0x5a5a62);
});
defSprite('gate_beach',72,80,2,f=>{
  rect(6,14,12,64,0x6a5a4a);rect(54,14,12,64,0x6a5a4a);rect(6,14,2,64,0x8a7a6a);rect(54,14,2,64,0x8a7a6a);
  poly([4,18,36,2,68,18,68,28,36,12,4,28],0x7a6a5a);rect(18,30,36,48,0x0e0c18);
  for(let y=32;y<76;y+=3)rect(18,y,36,3,[0x1a1630,0x241e44,0x14102a][((y/3)|0)%3]);
  rect(30,10,12,4,0xc9a24a);ell(36,8,4,4,0xe2b857);
  for(const x of [12,60]){rect(x-1,6,3,10,0x5a3a1e);poly([x-3,6,x,0+f,x+3,6],0xff8a2a)}
  rect(4,76,64,3,0x5a4a3a);
});
defSprite('portal',40,60,4,f=>{
  const c=[0x2a4aa0,0x3a6ae0,0x7ab0ff,0xe8f4ff];
  ell(20,32,14,26,c[0]);ell(20,32,11,22,c[1]);ell(20,32,8,17,c[2]);ell(20,32,4,11,c[3]);
  for(let i=0;i<5;i++){const a=f*1.57+i*1.25;cap(20+Math.cos(a)*3,32+Math.sin(a)*8,20+Math.cos(a+1.1)*9,32+Math.sin(a+1.1)*20,.7,c[3])}
},{flat:true,noOutline:true});
/* quadros das lojas: pendurados na parede de fora, ao lado da porta, com o emblema de cada casa */
function drawSign(emblem){
  rect(0,0,32,29,0x3a2410);rect(1,1,30,27,0x9a7430);rect(2,2,28,25,0x4a2e16);rect(3,3,26,23,0x8a6a44);rect(3,3,26,1,0xa88458);   // moldura dourada e tábua
  for(let y=8;y<26;y+=6)rect(4,y,24,1,0x7a5a38);                                        // veios da madeira
  for(const [x,y] of [[1,1],[30,1],[1,27],[30,27]])put(x,y,0xe2b857);                  // cantos dourados
  emblem();
}
const SIGNS={
  smith:()=>{cap(19,5,24,10,.9,0x6a4a2a);rect(14,4,8,3,0x7a7e88);rect(14,4,8,1,0xb4bac4);   // martelo
    poly([6,12,25,12,25,15,20,16,19,19,22,22,10,22,13,19,12,16,6,14],0x3a3e46);rect(7,12,17,1,0x9aa0aa);rect(10,21,12,1,0x2a2c32)},   // bigorna
  orb:()=>{ell(16,15,7.5,7.5,0x5a2a7a);ell(16,15,6,6,0x8a4ac0);ell(13.5,12.5,2.4,2.4,0xe0c8ff);put(12,11,0xffffff);
    for(const [x,y,c] of [[6,6,0xffd23a],[26,7,0x7aa8ff],[25,23,0xffa040],[7,22,0x7aa8ff]])ell(x,y,1.6,1.6,c)},   // orb e moedinhas
  quest:()=>{cap(5,5,27,24,.9,0xc8ccd4);cap(27,5,5,24,.9,0xc8ccd4);                         // espadas cruzadas
    poly([10,7,22,7,22,15,16,22,10,15],0xa83a2a);poly([10,7,22,7,22,9,10,9],0xc9a24a);cap(16,9,16,20,.6,0xc9a24a)},   // escudo
  carto:()=>{ell(16,14.5,9,9,0x6a5a3a);ell(16,14.5,8,8,0xe8dcc0);                           // rosa dos ventos
    poly([16,6,18,14.5,16,23,14,14.5],0x3a4a6a);poly([16,6,18,14.5,14,14.5],0xc03030);poly([7.5,14.5,16,12.5,24.5,14.5,16,16.5],0x6a7a8a);ell(16,14.5,1.4,1.4,0xc9a24a)}
};
for(const k in SIGNS)defSprite('sign_'+k,32,29,1,()=>drawSign(SIGNS[k]),{vflat:true});
defSprite('checkpoint',20,40,2,f=>{
  poly([4,38,16,38,14,12,10,4,6,12],f?0x6a8aa0:0x5a5a64);poly([6,36,10,36,10,6,6,12],f?0x8aaac0:0x7a7a84);rect(2,36,16,3,0x4a4a54);
  if(f){for(const y of [14,20,26,31])rect(8,y,4,2,0x40e0d0);ell(10,8,2,2,0xe8ffff)}else for(const y of [14,20,26,31])rect(8,y,4,2,0x3a3a44);
});

/* ---------- objetos da zona e interação (E / toque / botão A) ---------- */
const ZOBJ=[],STATIC_LIGHTS=[],INT={cur:null},TOWNFX=[];   // TOWNFX: enfeites animados da cidade
function clearZoneObjs(){
  for(const o of ZOBJ){if(o.g)scene.remove(o.g);if(o.extra)for(const x of o.extra)scene.remove(x)}ZOBJ.length=0;STATIC_LIGHTS.length=0;TOWNFX.length=0;INT.cur=null;
  if(G)G.portal=null;const p=$('prompt');if(p)p.style.display='none';const t=$('tAct');if(t)t.style.display='none';
}
function addZObj(spr,x,z,o){
  o=o||{};const sp=makeSpr(spr,{noShadow:o.noShadow});sp.g.position.set(x,0,z);if(o.scale)sp.g.scale.setScalar(o.scale);
  scene.add(sp.g);const zo={g:sp.g,sp,x,z,r:o.r||3,label:o.label,act:o.act,kind:o.kind,anim:o.anim,extra:[],name:o.name};
  if(o.name){const lb=nameLabel(o.name,o.col||'#ffd36a');const H=SPR[spr].h*PXU*(o.scale||1);lb.position.set(x,H+.9,z);lb.scale.set(4.2,.72,1);scene.add(lb);zo.extra.push(lb)}
  if(o.glow){const gl=glowFlat(o.glow,o.gs||4,.5);gl.position.set(x,.09,z);scene.add(gl);zo.extra.push(gl)}
  if(o.light)STATIC_LIGHTS.push({x,z,r:o.light});
  ZOBJ.push(zo);return zo;
}
function interactTick(){
  let best=null,bd=1e9;
  if(G.state==='play')for(const o of ZOBJ){if(!o.act||o.hidden)continue;const d=Math.hypot(P.pos.x-o.x,P.pos.z-o.z);if(d<o.r&&d<bd){bd=d;best=o}}
  INT.cur=best;
  const pr=$('prompt'),ta=$('tAct');
  if(best){pr.style.display='block';pr.textContent=(TOUCH.on?'':'[E] ')+best.label;if(TOUCH.on){ta.style.display='flex';ta.textContent=best.label.length>16?'Usar':best.label}}
  else{pr.style.display='none';ta.style.display='none'}
}
function doInteract(){if(INT.cur&&G.state==='play'&&!G.leap)INT.cur.act()}
function animZObjs(dt){
  for(const o of ZOBJ){
    if(o.anim==='portal'){setSpr(o.sp,Math.floor(G.t*6)%4,0);if(Math.random()<dt*14)emit(PADD,o.x+rnd(-1,1),rnd(.5,3),o.z+rnd(-.5,.5),0,rnd(1,2.5),0,.7,.2,0x7ab0ff)}
    else if(o.anim==='flicker')setSpr(o.sp,Math.floor(G.t*4)%2,0);
    else if(o.anim==='chest'){const near=Math.hypot(P.pos.x-o.x,P.pos.z-o.z)<o.r+1;setSpr(o.sp,near?1:0,0)}
  }
}

/* ---------- entrar numa zona ---------- */
function closeAllUI(){
  for(const id of ['tp','levelup','over','pause','tree','newrun','ranks','achv'])$(id).classList.remove('on');TP.name=null;document.body.classList.remove('tpopen');
  $('inv').classList.remove('on');document.body.classList.remove('invopen');hideTip();$('ctx').style.display='none';CFGUI.open=false;$('cfg').classList.remove('on');
}
function enterZone(z){
  closeAllUI();clearWorld();$('bossintro').classList.remove('on');$('lbox').classList.remove('on');document.body.classList.remove('intro');
  const was=G.zone;
  G.zone=z;G.areaT=0;G.surge=false;G.surgeT=0;G.bossSpawned=false;G.bossEnt=null;G.portal=null;G.spawnAcc=0;G.dropCd=0;G.combo=0;G.comboT=0;G.snapDeath=null;G.hadBoss=false;
  G.score=0;G.kills=0;G.maxCombo=0;G.dmgBy={};G.actT=[];G.orbs=0;G.bossesKilled=0;G.win=false;G.pending=Math.min(G.pending,0);G.minT=0;G.evT=75;G.leap=null;
  RUN.mode=z.type==='atlas'?'atlas':'area';RUN.map=z.type==='atlas'?z.id:null;RUN.mods=z.type==='atlas'?[...MAPS.find(m=>m.id===z.id).mods]:[];RUN.area=z.type==='area'?z.id:null;
  BUFFS=[];CURK=null;
  recalc();
  P.pos.set(0,0,0);P.invuln=1;P.hp=P.maxHp;
  $('boss').style.display='none';$('boss').classList.remove('p2');AU.boss=false;
  applyBiome(z.biome);
  G.snap=(z.type==='area'||z.type==='atlas'||z.type==='beach')?takeSnap():null;   // a praia também: morrer lá recomeça do mesmo ponto
  if(z.type==='town')buildTown();else if(z.type==='beach')buildBeach();else buildArea();
  terrainStart(z);                                                       // rochas e muros da área (nada na cidade e na praia)
  G.state='play';playerG.visible=true;
  if(z.type==='town'||z.type==='beach'){if(z.type==='town')saveChar()}
  buildBottom();updateHud(true);renderInv();
  milestoneText(z.name,'#ffd36a',z.type==='area'||z.type==='atlas'?`Nível de monstro ${z.level} · o guardião chega aos 2:00`:z.type==='town'?'Zona segura':'Sobreviva e derrote o chefe (aos 2:00) para abrir o portal da cidade');
}
function buildBeach(){
  P.pos.set(-15,0,0);   // praia de chegada: 50 unidades até o portão (era 100)
  addZObj('gate_beach',35,0,{r:7,kind:'gate',anim:'flicker',name:'Portão da Cidade',light:12,glow:0xff8a2a,gs:6,
    act:()=>toast('O portão está trancado. Derrote o chefe da praia (aos 2:00) para abrir o portal da cidade.'),label:'Portão trancado'});
}
function buildTown(){
  G.visit=(G.visit||0)+1;TP.stock=null;TOWNFX.length=0;
  P.pos.set(0,0,2);
  const N=(spr,x,z,name,label,ui,extra)=>addZObj(spr,x,z,Object.assign({r:3.6,name,label,act:()=>openUI(ui),glow:0xffd36a,gs:5},extra||{}));
  // cada NPC dentro da própria casa (paredes, móveis e telhado vêm do terreno: HOUSES em terrain.js)
  N('npc_smith',-26,-29.5,'Hargan, o Armeiro','Falar com Hargan (equipamentos)','shop',{anim:'flicker',scale:1.4,glow:0xff8a2a,r:4});
  N('bench',-21,-27,'Bancada de Crafting','Usar a bancada','bench',{scale:1.3});                       // bigorna na forja
  N('npc_orb',26,-31,'Nessa, das Moedas','Falar com Nessa (orbs de crafting)','orbshop',{anim:'flicker',scale:1.4,glow:0xb07aff,r:4.6});
  N('npc_quest',-38,9,'Capitã Dax (missões)','Falar com a Capitã Dax (missões)','quests',{anim:'flicker',scale:1.4,glow:0xff5a3a,r:4});
  N('chest',-44,-1,'Baú de Armazenamento','Abrir o baú','chest',{anim:'chest',scale:1.4,r:3.6});            // baú no quartel
  if(META.kitava)N('npc_carto',36.5,8.5,'Cartógrafo Ilias (Atlas)','Falar com o Cartógrafo (Atlas)','atlasui',{anim:'flicker',scale:1.4,glow:0x5aa8ff,r:4});
  addZObj('gate_town',0,-49.8,{r:4.5,kind:'exit',anim:'flicker',name:'Porta de Saída',label:'Sair da cidade',light:14,glow:0x7a5aff,gs:7,act:()=>openUI('areasel')});
  for(const [x,z] of [[-5,-46],[5,-46],[-10,-10],[10,-10],[-18,24],[18,24],[0,28]]){const b=addZObj('brazier',x,z,{noShadow:false,light:8,scale:1.2});const gl=glowBB(0xff8a2a,3.2,.6);gl.position.set(x,1.7,z-.1);scene.add(gl);b.extra.push(gl)}
  // fonte no meio da praça (a borda de pedra vem do terreno)
  {const g=new THREE.Group();g.position.set(0,0,7);
    const w=new THREE.Mesh(discG,new THREE.MeshBasicMaterial({color:0x3a7ab0,transparent:true,opacity:.85}));w.rotation.x=-Math.PI/2;w.position.y=.72;w.scale.setScalar(1.75);
    const gl=glowFlat(0x6ac8ff,4.5,.35);gl.position.y=.76;const sp=glowBB(0x9fe0ff,1.4,.5);sp.position.y=2;g.add(w,gl,sp);scene.add(g);
    ZOBJ.push({g,x:0,z:7,r:0,kind:'fountain',extra:[]})}
  const fx=(x,z,objs,tick)=>{const g=new THREE.Group();g.position.set(x,0,z);for(const o of objs)g.add(o);scene.add(g);ZOBJ.push({g,x,z,r:0,kind:'deco',extra:[]});if(tick)TOWNFX.push({g,objs,tick});return g};
  const at=(o,x,y,z)=>{o.position.set(x,y,z);return o};
  // FORJA: fornalha acesa (brasa no topo, chamas e faíscas), fumaça saindo pelo telhado
  fx(-32.5,-32.5,[at(glowBB(0xff7a1a,4.4,.8),0,2.4,-.5),at(glowFlat(0xff6a1a,9,.45),0,.1,2)],(f,t)=>{
    f.objs[0].material.opacity=.65+.2*Math.sin(t*11)+rnd(-.08,.08);f.objs[1].material.opacity=.38+.1*Math.sin(t*7);
    if(Math.random()<.6)emit(PADD,-32.5+rnd(-2,2),2.1,-32.8+rnd(-1,1),rnd(-.3,.3),rnd(1,2.4),rnd(-.3,.3),.6,.22,Math.random()<.5?0xff8a2a:0xffd060,-1);   // chamas
    if(Math.random()<.1)emit(PADD,-21,1.4,-27,rnd(-2,2),rnd(2,4),rnd(-2,2),.5,.14,0xffb040,9);                                                     // faíscas da bigorna
    if(Math.random()<.45)emit(PNORM,-32.5+rnd(-.5,.5),10.3,-32.5+rnd(-.5,.5),rnd(-.2,.4),rnd(1,1.6),rnd(-.2,.2),rnd(2,3),.4,0x4a4440,-.15,.2)});     // fumaça
  STATIC_LIGHTS.push({x:-31,z:-31,r:14},{x:-23,z:-26,r:14},{x:-26,z:-17,r:8});
  // LOJA DE ORBS: orbs girando sobre o balcão, cristais brilhando, prateleiras de mercadoria
  const orbs=[0x7aa8ff,0xffd23a,0xffa040].map(c=>glowBB(c,1.3,.9));
  fx(26,-28.5,[...orbs,at(glowBB(0x40e0d0,3,.5),-8,2.2,8),at(glowBB(0x40e0d0,3,.5),8,2.2,8),at(glowFlat(0xb07aff,10,.35),0,.1,5)],(f,t)=>{
    f.objs.slice(0,3).forEach((o,i)=>{const a=t*1.2+i*2.094;o.position.set(Math.cos(a)*3,2.2+Math.sin(t*2+i)*.25,Math.sin(a)*.6)});
    f.objs[3].material.opacity=f.objs[4].material.opacity=.4+.15*Math.sin(t*3);
    if(Math.random()<.3){const o=f.objs[Math.floor(rnd(0,3))];emit(PADD,26+o.position.x,o.position.y,-28.5+o.position.z,rnd(-.4,.4),rnd(-.6,.2),rnd(-.4,.4),.8,.16,0xd8c8ff)}});
  STATIC_LIGHTS.push({x:22,z:-28,r:14},{x:30,z:-28,r:14},{x:26,z:-17,r:8});
  // QUARTEL: estandartes na porta, lampião sobre a mesa de mapas, caixotes de suprimentos
  for(const z of [1.6,6.4])addZObj('banner',-28.2,z,{scale:1.2});
  fx(-38,4,[at(glowBB(0xffc060,2.6,.7),0,1.8,0),at(glowFlat(0xffb050,8,.3),0,.1,0)],(f,t)=>{f.objs[0].material.opacity=.6+.1*Math.sin(t*6)+rnd(-.05,.05)});
  STATIC_LIGHTS.push({x:-38,z:4,r:14},{x:-40,z:-2,r:12},{x:-28,z:4,r:8});
  // CASA DO CARTÓGRAFO: mapa azul brilhando na mesa, farol no telhado
  fx(36.5,4,[at(glowFlat(0x4a9aff,6.5,.55),0,1.06,0),at(glowBB(0x5ab8ff,3,.8),7,11.5,-8)],(f,t)=>{
    f.objs[0].material.opacity=.45+.15*Math.sin(t*1.6);f.objs[1].material.opacity=.55+.3*Math.sin(t*2.4);
    if(Math.random()<.15)emit(PADD,36.5+rnd(-2.3,2.3),1.1,4+rnd(-1.8,1.8),0,rnd(.4,1),0,1,.12,0x9fd8ff)});
  STATIC_LIGHTS.push({x:36,z:4,r:14},{x:40,z:10,r:12},{x:28,z:4,r:8});
  for(const [x,z,s] of [[-14.4,-20,1.1],[-14.8,-21.6,.9],[-27.6,-7.6,1],[-28.4,-8.6,.9],[27.6,16,.9],[14.4,-20.4,1]])addZObj('crate',x,z,{scale:s});
  // quadros com o emblema de cada casa, na parede de fora ao lado da porta (x, z, rotação: virado para fora)
  for(const [k,x,z,ry] of [['smith',-31.5,-17.88,0],['orb',31.5,-17.88,0],['quest',-28.88,-1.5,Math.PI/2],['carto',28.88,-1.5,-Math.PI/2]]){const o=addZObj('sign_'+k,x,z,{scale:1.4,noShadow:true});o.g.position.y=.45;o.g.rotation.y=ry}
  for(const [bx,bz] of TBEDS)for(const ox of [-1.2,0,1.2])addZObj(ox?'tuftg':'fern',bx+ox,bz,{noShadow:true,scale:ox?1.8:2}).g.position.y=1;   // plantas nos canteiros
}
function buildArea(){
  const z=G.zone;
  // checkpoint: pedra a ser encontrada e ativada (ou conquistada ao derrotar o chefe da área)
  const a=rnd(0,6.283),d=rnd(24,42);let cx=Math.cos(a)*d,cz=Math.sin(a)*d;if(SEA.on&&cz<shoreZ(cx)+4)cz=Math.abs(cz);
  const active=!!CH.prog.cp[z.id];
  const cp=addZObj('checkpoint',cx,cz,{r:3.2,kind:'cp',label:active?'Checkpoint ativo':'Ativar checkpoint',noShadow:false,glow:0x40e0d0,gs:5,light:9,scale:1.5,
    act:()=>{if(CH.prog.cp[z.id]){toast('Este checkpoint já está ativo.');return}
      cp.activate();P.hp=P.maxHp;sfx('mile');burst({x:cx,z:cz},0x40e0d0,30,7,.8,.3,1.5);flashFx(cx,2,cz,0x40e0d0,5,.4);
      milestoneText('Checkpoint ativado!','#40e0d0','Você pode viajar para cá pelo menu (Esc)')}});
  cp.activate=()=>{CH.prog.cp[z.id]=true;cp.label='Checkpoint ativo';setSpr(cp.sp,1,0);questEvent('cp',{id:z.id});unlock('cp1')};
  setSpr(cp.sp,active?1:0,0);cp.cpId=z.id;
}
function openPortalAt(x,z){
  const o=addZObj('portal',x,z,{r:3.4,kind:'portal',anim:'portal',scale:1.5,noShadow:true,glow:0x5a8aff,gs:7,light:12,name:'Portal para a Cidade',col:'#9fd0ff',
    label:'Entrar no portal (voltar à cidade)',act:()=>leaveByPortal()});
  G.portal=o;sfx('mile');flashFx(x,2,z,0x7ab0ff,6,.4);burst({x,z},0x7ab0ff,30,8,.9,.3,1.5);
}

/* ---------- saídas: portal do chefe (mantém o progresso), Esc (perde o progresso do mapa), morte ---------- */
function leaveByPortal(){
  if(G.state!=='play')return;
  const z=G.zone;
  if(z.type==='beach'){CH.prog.intro=true;saveChar();enterZone(TOWN_ZONE);toast('Você chegou à cidade! Agora o Esc também leva de volta para cá.');return}   // primeira vez na cidade: só pelo portal do chefe
  if(z.type==='atlas'){const m=MAPS.find(q=>q.id===z.id);if(m&&!META.atlas[m.id]){META.atlas[m.id]=true;const done=MAPS.filter(q=>META.atlas[q.id]).length;if(done>=5)unlock('maps5');if(done>=MAPS.length)unlock('mapsall')}}
  saveChar();showResult('portal');
}
function abandonToTown(){
  if(!G.snap){enterZone(TOWN_ZONE);return}
  restoreSnap(G.snap);G.snap=null;enterZone(TOWN_ZONE);toast('Você voltou à cidade e perdeu o progresso daquele mapa.');
}
function travelToCheckpoint(areaId){
  const a=AREAS.find(q=>q.id===areaId);if(!a)return;
  if(G.snap){restoreSnap(G.snap);G.snap=null}
  enterZone(areaZone(a));
}

/* ---------- lógica de cada zona, a cada quadro ---------- */
function zoneTick(dt){
  const z=G.zone;
  interactTick();animZObjs(dt);
  if(z.type==='town'){
    const r=Math.hypot(P.pos.x,P.pos.z),R=51.2;if(r>R){P.pos.x*=R/r;P.pos.z*=R/r}   // dentro da muralha
    townRoofTick(dt);                                                             // telhado some quando você entra numa casa
    for(const f of TOWNFX)f.tick(f,G.t);                                         // forja, orbs da loja, farol do cartógrafo
    if(Math.random()<dt*30){const a=rnd(0,6.283),s=rnd(.4,1.1);emit(PADD,Math.cos(a)*.2,2.1,7+Math.sin(a)*.2,Math.cos(a)*s,rnd(2.5,3.6),Math.sin(a)*s,rnd(.7,1),.16,0x9fd8ff,7)}   // água da fonte
    return;
  }
  if(z.type==='beach'){
    G.areaT+=dt;
    const cap=aliveCap();G.spawnAcc+=dt*spawnRate();   // mesma quantidade das áreas (spawnRate e aliveCap, em meta.js)
    while(G.spawnAcc>=1){G.spawnAcc-=1;if(enemies.length<cap)spawnEnemy(Math.random()<.6?'crab':'zombie',false,{noRare:true})}
    if(!G.bossSpawned&&G.areaT>=120)spawnAreaBoss();   // o chefe da praia chega aos 2:00
    if(G.surge)G.surgeT+=dt;
    return;
  }
  // área ou mapa do Atlas
  G.areaT+=dt;if(CH)CH.playT+=dt;
  G.spawnAcc+=dt*spawnRate();
  const cap=aliveCap();
  while(G.spawnAcc>=1){G.spawnAcc-=1;if(enemies.length<cap)spawnEnemy(pickType(),false)}
  if(!G.bossSpawned&&G.areaT>=120)spawnAreaBoss();
  if(G.surge)G.surgeT+=dt;
}
function spawnAreaBoss(){
  G.bossSpawned=true;const z=G.zone;let e,nm,label;
  if(z.type==='beach'){e=spawnEnemy('drowned',true,{act:0,hpMul:.45});nm=BOSSES[0];label='Chefe da Praia'}   // Hillock, com vida de guardião (o personagem ainda é fraco)
  else if(z.type==='atlas'){e=spawnEnemy('drowned',true,{act:z.boss});nm=BOSSES[z.boss];label='Chefe do Mapa'}
  else if(z.final){const bi=ACTBOSS[z.act];e=spawnEnemy('drowned',true,{act:bi});nm=BOSSES[bi];label='Chefe do Ato '+ROMANN[z.act]}
  else{const t=pickType();e=spawnEnemy(t,true,{guard:true,type:t});nm='Guardião: '+ETN[t];label='Guardião da Área'}
  G.bossEnt=e;$('boss').style.display='block';$('boss').firstChild.textContent=nm;
  sfx('boss');AU.boss=true;startBossIntro(e,nm,label);
}
/* chefe derrotado: abre o portal e começa a super horda (opcional ficar) */
function onBossDead(e){
  const z=G.zone;G.bossesKilled++;G.bossEnt=null;$('boss').style.display='none';$('boss').classList.remove('p2');AU.boss=false;clearTeles();
  unlock('boss1');
  if(z.type==='area'){CH.prog.beaten[z.id]=true;CH.prog.unlocked=Math.max(CH.prog.unlocked,z.idx+1);
    const cp=ZOBJ.find(o=>o.kind==='cp');if(cp&&!CH.prog.cp[z.id]){cp.activate();toast('Checkpoint da área conquistado!')}   // vencer o chefe conquista o checkpoint, mesmo sem ter achado a pedra
    if(z.final&&z.act===4){META.kitava=true;unlock('kitava');if(!G.flaskUsed)unlock('pure')}}
  questEvent('boss',{zone:z,e});
  G.surge=true;G.surgeT=0;G.snapDeath=takeSnap();G.hadBoss=true;
  openPortalAt(e.g.position.x,e.g.position.z);
  milestoneText('Chefe derrotado!','#ffd36a','Um portal se abriu. Saia agora ou enfrente a super horda!');
  P.hp=Math.min(P.maxHp,P.hp+P.maxHp*.25);
}

/* =====================================================================
   TELEGRAFIAS (estilo FFXIV): áreas vermelhas no chão que enchem e detonam. Quem fica dentro leva muito dano.
   ===================================================================== */
const TELES=[],TEX={};
function ttex(shape,p){
  const key=shape+(p===undefined?'':Math.round(p*100));if(TEX[key])return TEX[key];
  const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d');
  c.fillStyle='rgba(255,255,255,.6)';c.strokeStyle='#fff';c.lineWidth=7;const R=S/2-5;
  if(shape==='circle'){c.beginPath();c.arc(S/2,S/2,R,0,7);c.fill();c.stroke()}
  else if(shape==='donut'){c.beginPath();c.arc(S/2,S/2,R,0,7);c.moveTo(S/2+R*p,S/2);c.arc(S/2,S/2,R*p,0,7,true);c.fill('evenodd');
    c.beginPath();c.arc(S/2,S/2,R,0,7);c.stroke();c.beginPath();c.arc(S/2,S/2,R*p,0,7);c.stroke()}
  else if(shape==='rect'){c.fillRect(3,3,S-6,S-6);c.strokeRect(3,3,S-6,S-6)}
  else if(shape==='cone'){const a=p*Math.PI/180;c.beginPath();c.moveTo(S/2,S/2);c.arc(S/2,S/2,R,-a/2,a/2);c.closePath();c.fill();c.stroke()}
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return TEX[key]=t;
}
function mkTeleMesh(o,inner){
  const tex=o.shape==='donut'?ttex('donut',o.r0/o.r):o.shape==='cone'?ttex('cone',o.arc):ttex(o.shape);
  const mat=new THREE.MeshBasicMaterial({map:tex,color:o.color||0xff3322,transparent:true,opacity:inner?.55:.28,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5});
  const m=new THREE.Mesh(glowG,mat);m.rotation.x=-Math.PI/2;m.renderOrder=3;return m;
}
function addTele(o){
  o.max=o.t;o.ang=o.ang||0;
  const g=new THREE.Group();g.position.set(o.x,.14+(TELES.length%8)*.004,o.z);g.rotation.y=-o.ang;
  o.base=mkTeleMesh(o,false);g.add(o.base);
  if(o.shape!=='donut'){o.inner=mkTeleMesh(o,true);o.inner.position.y=.01;g.add(o.inner)}
  o.g=g;scene.add(g);TELES.push(o);layoutTele(o);return o;
}
function layoutTele(o){
  o.g.position.x=o.x;o.g.position.z=o.z;
  const p=clamp(1-o.t/o.max,0,1);
  if(o.shape==='circle'||o.shape==='cone'||o.shape==='donut'){o.base.scale.set(o.r*2,o.r*2,1);if(o.inner){const s=Math.max(.001,o.r*2*p);o.inner.scale.set(s,s,1)}}
  else{o.base.scale.set(o.len,o.w,1);o.base.position.x=o.len/2;if(o.inner){o.inner.scale.set(Math.max(.001,o.len*p),o.w,1);o.inner.position.x=o.len*p/2}}
  const pulse=o.t<.35?.5+.5*Math.sin(G.t*40):1;
  o.base.material.opacity=(.2+.2*p)*pulse;if(o.inner)o.inner.material.opacity=(.35+.4*p)*pulse;
}
function teleHit(o){
  const dx=P.pos.x-o.x,dz=P.pos.z-o.z,d=Math.hypot(dx,dz),pr=.45;
  if(o.shape==='circle')return d<=o.r+pr;
  if(o.shape==='donut')return d<=o.r+pr&&d>=o.r0-pr;
  if(o.shape==='rect'){const c=Math.cos(o.ang),s=Math.sin(o.ang),al=dx*c+dz*s,pp=-dx*s+dz*c;return al>=-pr&&al<=o.len+pr&&Math.abs(pp)<=o.w/2+pr}
  if(o.shape==='cone'){if(d>o.r+pr)return false;let da=Math.abs(Math.atan2(dz,dx)-o.ang);if(da>Math.PI)da=2*Math.PI-da;return da<=o.arc*Math.PI/360+pr/Math.max(d,1)}
  return false;
}
function bossHit(frac){
  if(G.state!=='play'||P.ultInv>0||G.leap)return;
  const d=Math.max(1,P.maxHp*frac*(1-P.armour*.6));
  P.hp-=d;P.invuln=Math.max(P.invuln,.4);showNum(P.pos,d,false,'#ff6a6a');sfx('hurt');addShake(.7);screenFlash('#ff2020',.32);POST.ab=1.2;hitStop(.08);
  if(itv('fx_frostnova'))frostNovaUnique();
  if(P.hp<=0)gameOver();
}
function teleFx(o){
  const c=o.color===0xffb030?0xffb030:0xff5a2a;
  if(o.shape==='circle'){explosion({x:o.x,z:o.z},Math.max(2,o.r*.8),c,.4);addShake(.25);if(o.r>5)addDecal('dec_scorch',o.x,o.z,o.r*1.6,0xffb0a0,5,.7)}
  else if(o.shape==='donut'){ringFx({x:o.x,z:o.z},o.r,c,.45);addShake(.5);for(let i=0;i<24;i++){const a=rnd(0,6.283),r=rnd(o.r0,o.r);emit(PADD,o.x+Math.cos(a)*r,.4,o.z+Math.sin(a)*r,0,rnd(2,5),0,.6,.3,c)}}
  else if(o.shape==='rect'){const n=Math.min(6,Math.ceil(o.len/6));for(let k=0;k<n;k++){const d=(k+.5)/n*o.len;explosion({x:o.x+Math.cos(o.ang)*d,z:o.z+Math.sin(o.ang)*d},Math.max(1.4,o.w*.45),c,.3)}addShake(.4)}
  else if(o.shape==='cone'){for(let i=0;i<28;i++){const a=o.ang+rnd(-.5,.5)*o.arc*Math.PI/180,r=rnd(1,o.r);emit(PADD,o.x+Math.cos(a)*r,.5,o.z+Math.sin(a)*r,Math.cos(a)*3,rnd(1,4),Math.sin(a)*3,.5,.32,c)}
    explosion({x:o.x+Math.cos(o.ang)*o.r*.5,z:o.z+Math.sin(o.ang)*o.r*.5},o.r*.35,c,.35);addShake(.45)}
  sfx(o.shape==='circle'?'boom':'slam');
}
function updateTeles(dt){
  for(let i=TELES.length-1;i>=0;i--){
    const o=TELES[i];o.t-=dt;
    // a área fica parada onde foi marcada: começou a carregar, não segue mais o personagem (dá para fugir correndo)
    if(o.t<=0){
      teleFx(o);const hit=teleHit(o);
      scene.remove(o.g);o.base.material.dispose();if(o.inner)o.inner.material.dispose();TELES.splice(i,1);
      if(hit)bossHit(o.frac);
      if(o.after)o.after(o);
    }else layoutTele(o);
  }
}
function clearTeles(){for(const o of TELES){scene.remove(o.g);o.base.material.dispose();if(o.inner)o.inner.material.dispose()}TELES.length=0}
const Tc=(x,z,r,t,f,o)=>addTele(Object.assign({shape:'circle',x,z,r,t,frac:f},o));
const Td=(x,z,r0,r1,t,f,o)=>addTele(Object.assign({shape:'donut',x,z,r:r1,r0,t,frac:f},o));
const Tr=(x,z,ang,len,w,t,f,o)=>addTele(Object.assign({shape:'rect',x,z,ang,len,w,t,frac:f},o));
const Tk=(x,z,ang,arc,r,t,f,o)=>addTele(Object.assign({shape:'cone',x,z,ang,arc,r,t,frac:f},o));

/* ---------- inteligência dos chefes ---------- */
const angTo=e=>Math.atan2(P.pos.z-e.g.position.z,P.pos.x-e.g.position.x);
function dash(e,a,len){const p=e.g.position;e.dashTo={fx:p.x,fz:p.z,tx:p.x+Math.cos(a)*len,tz:p.z+Math.sin(a)*len,t:0,dur:.28}}
function spawnAdd(e,type,n){
  for(let i=0;i<n;i++){const a=spawnEnemy(type,false,{noRare:true,dist:rnd(3,7),origin:e.g.position});a.xp*=.3}
  burst(e.g.position,0xff8a3a,24,8,.8,.3,1.5);addShake(.5);
}
const GUARD_ATK=[
  {n:'Golpe Pesado',w:3,fn:e=>{Tc(P.pos.x,P.pos.z,5,1.8,.45,{follow:1,lock:.6});return 1.8}},
  {n:'Varredura',w:3,fn:e=>{const p=e.g.position;Tk(p.x,p.z,angTo(e),100,12,1.7,.45);return 1.7}},
  {n:'Investida',w:2,fn:e=>{const a=angTo(e),p=e.g.position;Tr(p.x,p.z,a,20,4,1.8,.45,{after:()=>dash(e,a,18)});return 1.8}},
  {n:'Pancada Dupla',w:3,p2:1,fn:e=>{Tc(P.pos.x,P.pos.z,4.5,1.6,.45,{follow:1,lock:.5});Tc(P.pos.x+rnd(-9,9),P.pos.z+rnd(-9,9),5.5,2.4,.45);return 2.4}}
];
const ATKS=[
 /* 0 · HILLOCK, o Brutamontes */
 [{n:'Pancada Sísmica',w:3,fn:e=>{Tc(P.pos.x,P.pos.z,7,2.1,.5,{follow:1,lock:.8});return 2.1}},
  {n:'Onda de Choque',w:2,fn:e=>{const p=e.g.position;Td(p.x,p.z,5,16,2.3,.5);return 2.3}},
  {n:'Investida Brutal',w:2,fn:e=>{const a=angTo(e),p=e.g.position;Tr(p.x,p.z,a,24,5.5,1.9,.55,{after:()=>dash(e,a,22)});return 1.9}},
  {n:'Martelada em Cadeia',w:2,fn:e=>{const a=angTo(e),p=e.g.position;for(let i=0;i<5;i++)Tc(p.x+Math.cos(a)*(5+i*5),p.z+Math.sin(a)*(5+i*5),4,1.5+i*.3,.4);return 3}},
  {n:'Grito de Guerra',w:1,p2:1,fn:e=>{spawnAdd(e,'zombie',4);return 1.6}},
  {n:'Fúria',w:2,p2:1,fn:e=>{const p=e.g.position;Tc(P.pos.x,P.pos.z,6,1.9,.5,{follow:1,lock:.7});Td(p.x,p.z,5,16,3,.5);return 3}}],
 /* 1 · BRUTUS, o Diretor */
 [{n:'Martelada Frontal',w:3,fn:e=>{const p=e.g.position;Tk(p.x,p.z,angTo(e),110,14,1.9,.55);return 1.9}},
  {n:'Corrente de Ferro',w:2,fn:e=>{const a=angTo(e),p=e.g.position;for(const s of [-.5,0,.5])Tr(p.x,p.z,a+s,28,3.2,2.1,.5);return 2.1}},
  {n:'Chuva de Ferro',w:2,fn:e=>{for(let i=0;i<8;i++)Tc(P.pos.x+(i?rnd(-10,10):0),P.pos.z+(i?rnd(-10,10):0),3.4,1.3+i*.22,.4);return 3.1}},
  {n:'Cruz de Ferro',w:2,fn:e=>{const p=e.g.position,a=angTo(e);for(let k=0;k<2;k++){const b=a+k*Math.PI/2;Tr(p.x-Math.cos(b)*16,p.z-Math.sin(b)*16,b,32,4.6,2.2,.55)}return 2.2}},
  {n:'Convocar Guardas',w:1,p2:1,fn:e=>{spawnAdd(e,'skel',5);return 1.6}},
  {n:'Carga do Diretor',w:2,p2:1,fn:e=>{const a=angTo(e),p=e.g.position,ex=p.x+Math.cos(a)*26,ez=p.z+Math.sin(a)*26;
    Tr(p.x,p.z,a,26,5,1.7,.55,{after:()=>dash(e,a,24)});Tc(ex,ez,6.5,2.4,.55);return 2.4}}],
 /* 2 · MERVEIL, a Sereia */
 [{n:'Gêiseres',w:3,fn:e=>{for(let i=0;i<7;i++)Tc(P.pos.x+(i?rnd(-9,9):0),P.pos.z+(i?rnd(-9,9):0),3.3,1.3+i*.18,.42,{color:0x2a8aff});return 2.4}},
  {n:'Maré Crescente',w:2,fn:e=>{const a=angTo(e),b=a+Math.PI/2;for(const off of [-9,0,9])Tr(P.pos.x+Math.cos(a)*off-Math.cos(b)*18,P.pos.z+Math.sin(a)*off-Math.sin(b)*18,b,36,4.2,2.2,.5,{color:0x2a8aff});return 2.2}},
  {n:'Círculo d\'Água',w:2,fn:e=>{const p=e.g.position;Td(p.x,p.z,5,17,2.3,.5,{color:0x2a8aff});return 2.3}},
  {n:'Onda Marinha',w:2,fn:e=>{const p=e.g.position;Tk(p.x,p.z,angTo(e),95,18,1.9,.5,{color:0x2a8aff});return 1.9}},
  {n:'Canto Hipnótico',w:2,fn:e=>{Tc(P.pos.x,P.pos.z,4.8,3.1,.6,{follow:1,lock:.6});for(let i=0;i<4;i++)Tc(P.pos.x+rnd(-10,10),P.pos.z+rnd(-10,10),3.4,2+i*.3,.4);return 3.1}},
  {n:'Anel de Ondas',w:2,p2:1,fn:e=>{const p=e.g.position;for(let i=0;i<10;i++){const a=i/10*6.283;Tc(p.x+Math.cos(a)*9,p.z+Math.sin(a)*9,3.4,1.9,.45,{color:0x2a8aff})}Tc(P.pos.x,P.pos.z,5,2.6,.5,{follow:1,lock:.6});return 2.6}},
  {n:'Tsunami',w:2,p2:1,fn:e=>{const p=e.g.position;Tr(p.x,p.z,angTo(e),44,11,2.5,.6,{color:0x2a8aff});return 2.5}}],
 /* 3 · VAAL OVERSOUL */
 [{n:'Raio Vaal',w:3,fn:e=>{const a=angTo(e),p=e.g.position;for(const s of [-.35,0,.35])Tr(p.x,p.z,a+s,34,3,1.9,.5,{color:0x40e0d0});return 1.9}},
  {n:'Pilares de Luz',w:3,fn:e=>{const a=angTo(e),p=e.g.position;for(let i=0;i<9;i++)Tc(p.x+Math.cos(a)*(4+i*3.4),p.z+Math.sin(a)*(4+i*3.4),2.7,1.3+i*.15,.4,{color:0x40e0d0});return 2.7}},
  {n:'Disco Solar',w:2,fn:e=>{const p=e.g.position;Td(p.x,p.z,6,18,2.4,.55,{color:0xffd040});return 2.4}},
  {n:'Julgamento',w:2,fn:e=>{Tc(P.pos.x,P.pos.z,6,3.2,.65,{follow:1,lock:.8,color:0xffd040});for(let i=0;i<4;i++)Tc(P.pos.x+rnd(-11,11),P.pos.z+rnd(-11,11),3.2,2.4,.4);return 3.2}},
  {n:'Estrela',w:2,fn:e=>{const p=e.g.position;for(let i=0;i<6;i++)Tr(p.x,p.z,i*Math.PI/3+.2,26,3.2,2.4,.5,{color:0x40e0d0});return 2.4}},
  {n:'Estrela Dupla',w:2,p2:1,fn:e=>{const p=e.g.position;for(let i=0;i<6;i++)Tr(p.x,p.z,i*Math.PI/3,26,3.2,2.2,.5,{color:0x40e0d0});later(1.3,()=>{if(e.dead)return;for(let i=0;i<6;i++)Tr(p.x,p.z,i*Math.PI/3+Math.PI/6,26,3.2,2,.5,{color:0x40e0d0})});return 3.3}},
  {n:'Cruz de Luz',w:2,p2:1,fn:e=>{const p=e.g.position,a=angTo(e);for(let k=0;k<2;k++){const b=a+k*Math.PI/2;Tr(p.x-Math.cos(b)*20,p.z-Math.sin(b)*20,b,40,5,2.2,.55,{color:0xffd040})}Tc(P.pos.x,P.pos.z,5,2.8,.6,{follow:1,lock:.6});return 2.8}}],
 /* 4 · KITAVA, o Faminto */
 [{n:'Meteoros',w:3,fn:e=>{for(let i=0;i<10;i++){const a=rnd(0,6.283),r=i?rnd(0,11):0;Tc(P.pos.x+Math.cos(a)*r,P.pos.z+Math.sin(a)*r,3.3,1.2+i*.17,.42,{color:0xff8a1a})}return 2.9}},
  {n:'Sopro Infernal',w:2,fn:e=>{const p=e.g.position;Tk(p.x,p.z,angTo(e),140,22,2.1,.6,{color:0xff6a1a});return 2.1}},
  {n:'Chão em Chamas',w:2,fn:e=>{const p=e.g.position;Td(p.x,p.z,7,21,2.4,.55,{color:0xff6a1a});return 2.4}},
  {n:'Garras Abissais',w:3,fn:e=>{const a=angTo(e),p=e.g.position;for(const s of [-.5,-.25,0,.25,.5])Tr(p.x,p.z,a+s,30,3.2,2,.5,{color:0xff3a1a});return 2}},
  {n:'Devorar',w:2,p2:1,fn:e=>{Tc(P.pos.x,P.pos.z,5.5,2.9,.85,{follow:1,lock:.7,color:0xc00000});return 2.9}},
  {n:'Apocalipse',w:2,p2:1,fn:e=>{const p=e.g.position;for(let i=0;i<14;i++){const a=rnd(0,6.283),r=rnd(0,13);Tc(P.pos.x+Math.cos(a)*r,P.pos.z+Math.sin(a)*r,3.2,1.2+i*.15,.45,{color:0xff8a1a})}Td(p.x,p.z,8,22,3.4,.55,{color:0xff3a1a});return 3.4}}]
];
function startCast(e){
  const list=(e.guard?GUARD_ATK:ATKS[e.bi]).filter(a=>!a.p2||e.phase2);
  const pool=list.filter(a=>a.n!==e.lastAtk),use=pool.length?pool:list,tot=use.reduce((s,a)=>s+a.w,0);let r=Math.random()*tot,a=use[0];
  for(const x of use){r-=x.w;if(r<=0){a=x;break}}
  const dur=a.fn(e)||2;e.cast={n:a.n,t:dur,max:dur};e.lastAtk=a.n;
  e.atk=e.atkT=Math.min(1.3,dur);e.wind=.65;flashFx(e.g.position.x,2,e.g.position.z,0xff5a2a,3,.25);sfx('cleave');
}
function bossAI(e,dt){
  if(e.dashTo){const d=e.dashTo;d.t+=dt;const k=Math.min(1,d.t/d.dur);e.g.position.x=d.fx+(d.tx-d.fx)*k;e.g.position.z=d.fz+(d.tz-d.fz)*k;if(k>=1)e.dashTo=null}
  if(e.cast){e.cast.t-=dt;if(e.cast.t<=0){e.cast=null;e.atkCd=e.phase2?1.2:2.1}}
  else{e.atkCd-=dt;if(e.atkCd<=0&&e.freeze<=0&&G.state==='play')startCast(e)}
  if(!e.phase2&&e.hp<e.maxHp*.5)bossPhase2(e);
}

