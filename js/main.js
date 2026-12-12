'use strict';
/* ---------- main update ---------- */
const UP=new THREE.Vector3(0,1,0),_fw={x:0,z:0};
function update(dt){
  G.t+=dt;G.hudT-=dt;
  const live=inArea();
  if(live){G.secT+=dt;if(G.secT>=1){G.secT-=1;addScore(5)}}
  /* movement */
  let mx=0,mz=0;
  if(keys.w||keys.arrowup)mz-=1;if(keys.s||keys.arrowdown)mz+=1;
  if(keys.a||keys.arrowleft)mx-=1;if(keys.d||keys.arrowright)mx+=1;
  mx+=GP.mx+TOUCH.mx;mz+=GP.mz+TOUCH.mz;                       // controle e joystick de toque
  let ml=Math.hypot(mx,mz);if(G.leap)ml=0;
  if(ml>0){const k=ml>1?1/ml:1;mx*=k;mz*=k;const cy=Math.cos(CAMR.yaw),sy=Math.sin(CAMR.yaw),wx=mx*cy+mz*sy,wz=-mx*sy+mz*cy;   // WASD relativo à câmera
    const sp=P.speed*(1+bv('move'));P.pos.x+=wx*sp*dt;P.pos.z+=wz*sp*dt;P.dir.set(wx,0,wz).normalize();P.yawT=Math.atan2(wx,wz)}
  {const d=Math.atan2(Math.sin((P.yawT||0)-(P.yaw||0)),Math.cos((P.yawT||0)-(P.yaw||0)));P.yaw=(P.yaw||0)+d*Math.min(1,dt*14);pSpr.spr.rotation.y=P.yaw}
  if(SEA.on){const s=shoreZ(P.pos.x)+1.2;if(P.pos.z<s)P.pos.z=s}   // não entra no mar
  if(!G.leap)terrCollide(P.pos,.45);                                  // não atravessa pedras e muros
  terrainTick();flowTick(dt);
  playerG.position.copy(P.pos);
  if(G.leap)leapTick(dt);

  setSpr(pSpr,(ml>0?Math.floor(G.t*10)%4:4+Math.floor(G.t*2.2)%2),(P.invuln>0&&Math.floor(G.t*24)%2)?4:0);
  orbGlow.scale.setScalar(2.1+Math.sin(G.t*6)*.25);
  if(ml>0&&Math.random()<dt*10)emit(PNORM,P.pos.x,.1,P.pos.z,rnd(-.6,.6),rnd(.3,1),rnd(-.6,.6),.45,.35,0xb8a070,-1,1);
  let ox=0,oy=0,oz=0;
  if(JUICE.shake>0){const s=JUICE.shake*JUICE.shake*.9;ox=rnd(-s,s);oy=rnd(-s,s)*.5;oz=rnd(-s,s);JUICE.shake=Math.max(0,JUICE.shake-dt*3.2)}
  camTick(dt);camApply(P.pos.x,P.pos.z,zoom,ox,oy,oz);
  worldFollow();
  ambient(dt);atmoTick(dt);revealMap(dt);
  P.invuln-=dt;P.ultInv-=dt;
  P.hp=Math.min(P.maxHp,P.hp+P.regen*dt);
  comboTick(dt);tickBuffs(dt);if(live){eventTick(dt);ascTick(dt)}
  if(G.areaT>=900)unlock('surv15');

  zoneTick(dt);if(G.state!=='play')return;

  /* enemies */
  for(let i=0;i<enemies.length;i++){
    const e=enemies[i];if(e.dead)continue;
    const p=e.g.position;
    if(e.burn>0){e.burn-=dt;e.tick+=dt;dot(e,e.burnDps*dt,e.burnSrc||'fireball');if(e.tick>=.5){e.tick=0;if(!e.dead)showNum(p,e.burnDps*.5,false,'#ff9a3c')}}
    if(e.bleed>0&&!e.dead){e.bleed-=dt;dot(e,e.bleedDps*dt,'lacerate');if(Math.random()<dt*8)emit(PNORM,p.x+rnd(-.4,.4),rnd(.5,1.5),p.z,rnd(-1,1),rnd(0,2),rnd(-1,1),.5,.16,0xa01010,10)}
    if(e.dead)continue;

    if(e.chill>0)e.chill-=dt;if(e.freeze>0)e.freeze-=dt;if(e.shock>0)e.shock-=dt;
    e.flash-=dt;
    e.v=e.flash>0?4:e.freeze>0?2:e.burn>0?1:e.shock>0?3:e.chill>0?5:0;
    if(e.freeze<=0)e.fr=Math.floor((G.t+e.ph)*(e.chill>0?5:8)*(e.boss?.7:1))%4+(e.back&&SPR[e.key].n>=8?4:0);
    if(e.T&&e.T.fly)e.fly=.5+.25*Math.sin(G.t*3+e.ph);
    if(e.aura){e.aura.position.set(p.x,.09,p.z);e.aura.material.opacity=.55+.25*Math.sin(G.t*5+e.ph)}
    if(e.label||e.hpb){const H=SPR[e.key].h*PXU*e.scl,ly=H+.7+e.fly,lz=p.z;
      if(e.label)e.label.position.set(p.x,ly+.35,lz);
      if(e.hpb){e.hpb.g.position.set(p.x,ly-.1,lz);e.hpb.fill.scale.x=1.6*clamp(e.hp/e.maxHp,0,1)}}
    if(e.burn>0&&Math.random()<dt*14)emit(PADD,p.x+rnd(-.5,.5),rnd(.4,2),p.z+rnd(-.5,.5),0,rnd(1.5,3),0,.5,.22,0xff8a2a);
    if(e.freeze>0&&Math.random()<dt*8)emit(PADD,p.x+rnd(-.6,.6),rnd(.4,2),p.z+rnd(-.6,.6),0,rnd(.2,1),0,.5,.2,0xbfeaff);
    if(e.shock>0&&Math.random()<dt*6)emit(PADD,p.x+rnd(-.6,.6),rnd(.4,2),p.z+rnd(-.6,.6),rnd(-2,2),rnd(0,2),rnd(-2,2),.2,.18,0xfff27a);
    if(e.boss)bossAI(e,dt);
    if(e.freeze>0)continue;
    const sp=e.speed*(e.chill>0?.55:1)*(e.cast?.4:1)*(e.dashTo?0:1);
    let tx=P.pos.x,tz=P.pos.z;const CV=EV.cart;   // monstros perto da caravana atacam a caravana
    if(CV){const cdx=CV.x-p.x,cdz=CV.z-p.z,cd=Math.hypot(cdx,cdz);if(cd<8&&cd<Math.hypot(P.pos.x-p.x,P.pos.z-p.z)){tx=CV.x;tz=CV.z;if(cd<e.r+1.6)CV.hp-=e.dmg*dt*1.2}}
    const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz)||1,dP=Math.hypot(P.pos.x-p.x,P.pos.z-p.z);
    const R=e.T&&e.T.ranged;let mv=true;
    if(R){e.shootCd-=dt;if(d<R.range*.8)mv=false;
      if(d<R.range&&e.shootCd<=0){e.shootCd=R.cd*rnd(.8,1.2);enemyShoot(e,R);e.atk=e.atkT=.4;e.wind=.4}}
    if(mv){let ux=dx/d,uz=dz/d;
      if(TERR.on&&!(e.T&&e.T.fly)&&tx===P.pos.x&&tz===P.pos.z&&flowSteer(p,_fw,e)){const wx=_fw.x-p.x,wz=_fw.z-p.z,wd=Math.hypot(wx,wz)||1;ux=wx/wd;uz=wz/wd}   // contorna obstáculos
      p.x+=ux*sp*dt;p.z+=uz*sp*dt}
    if(SEA.on&&!(e.T&&e.T.fly)){const s=shoreZ(p.x)+.6;if(p.z<s)p.z=s}
    if(Math.abs(dx)>.4)e.face=dx>0?1:-1;
    if(Math.abs(dz)>Math.abs(dx)*.7)e.back=dz<0;else if(Math.abs(dx)>Math.abs(dz)*1.2)e.back=false;
    if(e.atk>0)e.atk-=dt;
    if(!e.boss&&!R&&e.atk<=0&&d<e.r+1.6){e.atk=e.atkT=.5;e.wind=.55}
    let rz=0,sy=1,sx=1;
    if(e.atk>0){const k=1-e.atk/e.atkT;
      if(k<e.wind){const w=k/e.wind;rz=.22*w;sy=1+.08*w;sx=1-.05*w}
      else{const w=(k-e.wind)/(1-e.wind),s=Math.sin(w*Math.PI);rz=.22*(1-w)-.38*s;sy=1-.1*s;sx=1+.12*s}}
    if(e.flash>0){sy*=.9;sx*=1.08}
    e.rz=rz;e.sx=sx;e.sy=sy;
    if(dP<e.r+0.55&&hurtPlayer(e.dmg*(e.boss?.6:1),e.face))return;
    if(d>60){const s=TERR.on?terrSpawn(P.pos.x,P.pos.z,34,rnd(0,6.283)):null,a=rnd(0,6.283);if(s){p.x=s.x;p.z=s.z}else{p.x=P.pos.x+Math.cos(a)*34;p.z=P.pos.z+Math.sin(a)*34}}
  }
  // separação com grade espacial
  SEP.clear();
  for(const e of enemies){if(e.dead)continue;const k=Math.floor(e.g.position.x/2.5)*100003+Math.floor(e.g.position.z/2.5);let a=SEP.get(k);if(!a)SEP.set(k,a=[]);a.push(e)}
  for(const a of enemies){if(a.dead)continue;
    const cx=Math.floor(a.g.position.x/2.5),cz=Math.floor(a.g.position.z/2.5);
    for(let ox=-1;ox<=1;ox++)for(let oz=-1;oz<=1;oz++){const cell=SEP.get((cx+ox)*100003+cz+oz);if(!cell)continue;
      for(const b of cell){if(b.id<=a.id||b.dead)continue;
        const dx=b.g.position.x-a.g.position.x,dz=b.g.position.z-a.g.position.z;
        const min=(a.r+b.r)*0.9,d2=dx*dx+dz*dz;
        if(d2<min*min&&d2>0.0001){
          const d=Math.sqrt(d2),push=(min-d)*.5,nx=dx/d*push,nz=dz/d*push;
          if(!a.boss){a.g.position.x-=nx;a.g.position.z-=nz}
          if(!b.boss){b.g.position.x+=nx;b.g.position.z+=nz}
        }}}
  }
  if(TERR.on)for(const e of enemies)if(!e.dead&&!(e.T&&e.T.fly))terrCollide(e.g.position,Math.min(e.r,.44));   // monstros não entram nas pedras (raio pequeno: cabem em vãos de 1 bloco)
  for(let i=enemies.length-1;i>=0;i--)if(enemies[i].dead)enemies.splice(i,1);
  drawEnemies();
  updateEprojs(dt);if(G.state!=='play')return;

  updateTeles(dt);
  /* skills */
  if(G.zone.type!=='town')for(const k in skills){const s=skills[k];if(s.lvl<=0)continue;s.cd-=dt;if(s.cd<=0){CURK=k;CAST[k](s)}}
  updateMinions(dt);updateTotems(dt);updateTraps(dt);updateRain(dt);updateZones(dt);
  updateBanners(dt);updateBrands(dt);updateBlades(dt);updateMines(dt);
  updateProjs(dt);if(G.state!=='play')return;
  updateDrops(dt);

  /* gems */
  const mr=magnetR();
  for(let i=gems.length-1;i>=0;i--){
    const g=gems[i];const m=g.mesh;
    m.rotation.y+=dt*3;m.position.y=.55+Math.sin(G.t*4+g.ph)*.12;
    const dx=P.pos.x-m.position.x,dz=P.pos.z-m.position.z,d=Math.hypot(dx,dz);
    if(d<mr||g.fly){g.fly=true;const sp=18;m.position.x+=dx/(d||1)*sp*dt;m.position.z+=dz/(d||1)*sp*dt}
    g.glow.position.x=m.position.x;g.glow.position.z=m.position.z;g.glow.material.opacity=.65+.3*Math.sin(G.t*6+g.ph);
    if(d<0.9){if(g.cur){META.cur[g.cur]++;saveMeta();toast("+1 "+CURR[g.cur].n);$("toast").style.color=CURR[g.cur].hex;setTimeout(()=>$("toast").style.color="",2300);sfx("loot")}else if(g.orb){gainOrbs(g.v);toast("+"+g.v+" ouro");sfx("gem")}else{addXp(g.v);sfx("gem")}for(let k=0;k<5;k++)emit(PADD,m.position.x,.6,m.position.z,rnd(-2,2),rnd(1,4),rnd(-2,2),.35,.2,g.col,8,1);scene.remove(m,g.glow);m.material.dispose();g.glow.material.dispose();gems.splice(i,1)}
  }

  /* fx */
  for(let i=fxs.length-1;i>=0;i--){if(!fxs[i].update(dt)){fxs[i].kill();fxs.splice(i,1)}}
  updatePS(PADD,dt);updatePS(PNORM,dt);updateDecals(dt);updateCorpses(dt);musicTick();

  updateHud();
}

/* =====================================================================
   CIDADE: painéis dos NPCs (loja, orbs, bancada, baú, missões, saída, Atlas, checkpoints)
   ===================================================================== */
const TP={name:null,state:null,sel:null,stock:null,stockT:0,qTab:0};
function openUI(name){
  if(G.state!=='play')return;
  TP.name=name;TP.state=G.state;G.state='ui';hideTip();$('tp').classList.add('on');document.body.classList.add('tpopen');
  renderTP();sfx('pick');
}
function closeTP(){
  if(!TP.name)return;TP.name=null;$('tp').classList.remove('on');document.body.classList.remove('tpopen');$('ctx').style.display='none';hideTip();
  if(G.state==='ui')G.state='play';
  saveChar();
}
$('tpClose').onclick=closeTP;
function stockFor(){
  const lvl=Math.max(1,(CH.prog.unlocked>0?AREAS[Math.min(CH.prog.unlocked,14)].level:1));
  if(!TP.stock||TP.stockT!==CH.prog.unlocked+':'+G.visit){TP.stockT=CH.prog.unlocked+':'+G.visit;TP.stock=[];
    for(let i=0;i<10;i++){const r=i<4?0:i<8?1:2;TP.stock.push(rollItem(r,pick(TYPES),lvl))}}
  return TP.stock;
}
const cellBtn=(it,where,onL,onR)=>cellEl(it,'',where,onL,onR);
function bagGrid(where,onL,onR,cols){
  const g=document.createElement('div');g.className='ibag tpgrid';if(cols)g.style.gridTemplateColumns=`repeat(${cols},1fr)`;
  for(let i=0;i<BAGMAX;i++){const it=INV.bag[i];g.appendChild(cellEl(it,'',where,()=>it&&onL(i),e=>it&&onR&&onR(i,e)))}
  return g;
}
const goldBar=()=>`<div class="gbar">Ouro: <b>${fmtN(META.orbs)}</b> &nbsp;·&nbsp; `+Object.keys(CURR).map(k=>`<span title="${CURR[k].n}"><img src="${iconURL('c_'+k)}">${META.cur[k]}</span>`).join(' ')+`</div>`;
function renderTP(){
  const B=$('tpBody'),T=$('tpTitle');B.innerHTML='';
  const fn={shop:rShop,orbshop:rOrbShop,bench:rBench,chest:rChest,quests:rQuests,areasel:rAreaSel,atlasui:rAtlasUI,cptravel:rCpTravel,confirm:rConfirm}[TP.name];
  if(fn)fn(B,T);
}
function rShop(B,T){
  T.textContent='Hargan, o Armeiro';
  B.insertAdjacentHTML('beforeend',`<p class="npct">"Equipamentos para quem sobreviver. Itens normais custam pouco; os raros custam uma fortuna."</p>`+goldBar());
  const st=document.createElement('div');st.className='tpcols';
  const a=document.createElement('div');a.innerHTML='<div class="sec">À venda</div>';const ga=document.createElement('div');ga.className='ibag tpgrid';ga.style.gridTemplateColumns='repeat(5,1fr)';
  stockFor().forEach((it,i)=>{ga.appendChild(cellEl(it,'','sell',()=>{
    if(!it)return;const p=itemPrice(it);if(META.orbs<p){toast(`Faltam ${p-META.orbs} de ouro.`);return}
    if(INV.bag.length>=BAGMAX){toast('Mochila cheia.');return}
    META.orbs-=p;saveMeta();INV.bag.push(it);TP.stock[i]=null;sfx('loot');toast('Comprado: '+it.name);saveChar();renderTP()}))});
  a.appendChild(ga);
  const b=document.createElement('div');b.innerHTML='<div class="sec">Sua mochila (clique para vender)</div>';
  b.appendChild(bagGrid('sellbag',i=>{const it=INV.bag[i];sellItem(it);INV.bag.splice(i,1);saveChar();renderTP()}));
  st.append(a,b);B.appendChild(st);
  B.insertAdjacentHTML('beforeend',`<div class="btns"><button class="btn alt" id="sellAll">Vender todos os itens Normais da mochila</button></div>`);
  $('sellAll').onclick=()=>{let n=0,g=0;for(let i=INV.bag.length-1;i>=0;i--){const it=INV.bag[i];if(it.rar===0){g+=itemValue(it);INV.bag.splice(i,1);n++}}
    if(n){gainOrbs(g);toast(`Vendidos ${n} itens: +${g} ouro`);sfx('gem');saveChar()}else toast('Nenhum item Normal na mochila.');renderTP()};
}
function rOrbShop(B,T){
  T.textContent='Nessa, das Moedas';
  B.insertAdjacentHTML('beforeend',`<p class="npct">"Orbs de crafting, direto das Ilhas Perdidas. Pague em ouro."</p>`+goldBar());
  const l=document.createElement('div');l.className='orblist';
  for(const k in CURR){const c=CURR[k];const d=document.createElement('div');d.className='orow';
    d.innerHTML=`<img src="${iconURL('c_'+k)}"><div><b style="color:${c.hex}">${c.n}</b><small>${c.desc}</small></div><span class="own">x${META.cur[k]}</span><button class="btn alt">${c.buy} ouro</button>`;
    d.querySelector('button').onclick=()=>{if(META.orbs<c.buy){toast(`Faltam ${c.buy-META.orbs} de ouro.`);return}META.orbs-=c.buy;META.cur[k]++;saveMeta();sfx('loot');renderTP()};
    l.appendChild(d)}
  B.appendChild(l);
  B.insertAdjacentHTML('beforeend','<p class="npct" style="font-size:12px">Dica: orbs também caem dos monstros. Quanto mais forte o monstro, melhor o orb.</p>');
}
/* bancada de crafting: escolhe um item (equipado ou da mochila) e aplica orbs */
function rBench(B,T){
  T.textContent='Bancada de Crafting';
  B.insertAdjacentHTML('beforeend',goldBar());
  const get=()=>TP.sel&&(TP.sel.w==='eq'?INV.eq[TP.sel.i]:INV.bag[TP.sel.i]);
  if(get()===undefined||get()===null)TP.sel=null;
  const cols=document.createElement('div');cols.className='tpcols';
  const a=document.createElement('div');a.innerHTML='<div class="sec">Escolha o item</div>';
  const eqg=document.createElement('div');eqg.className='benchEq';
  for(const s of SLOTS){const it=INV.eq[s];if(!it)continue;const c=cellEl(it,'','bench',()=>{TP.sel={w:'eq',i:s};renderTP()});if(TP.sel&&TP.sel.w==='eq'&&TP.sel.i===s)c.classList.add('sel');eqg.appendChild(c)}
  a.appendChild(eqg);
  const bg=bagGrid('bench',i=>{TP.sel={w:'bag',i};renderTP()});
  [...bg.children].forEach((c,i)=>{if(TP.sel&&TP.sel.w==='bag'&&TP.sel.i===i)c.classList.add('sel')});a.appendChild(bg);
  const b=document.createElement('div');b.innerHTML='<div class="sec">Item selecionado</div>';
  const it=get();
  if(!it)b.insertAdjacentHTML('beforeend','<p class="npct">Escolha um item ao lado. Itens Normais viram Mágicos com Transmutation, ou Raros com Alchemy.</p>');
  else{
    const box=document.createElement('div');box.className='tpitem';box.innerHTML=itemBody(it);b.appendChild(box);
    for(const k in CURR){const c=CURR[k],ok=craftOk(it,k);const r=document.createElement('button');r.className='cbtn';r.disabled=!ok||META.cur[k]<1;
      r.innerHTML=`<img src="${iconURL('c_'+k)}"><span><b style="color:${c.hex}">${c.n}</b> <small>x${META.cur[k]}</small><br><small>${ok?c.desc:'Não serve neste item'}</small></span>`;
      r.onclick=()=>{craftItem(it,k);renderTP()};b.appendChild(r)}
  }
  cols.append(a,b);B.appendChild(cols);
}
function craftOk(it,k){
  if(it.rar===3)return false;
  return k==='trans'?it.rar===0:k==='alch'?it.rar===0:k==='chaos'?it.rar===2:k==='exalt'?it.rar===2&&it.mods.length<6:k==='div'?it.rar>=1&&it.mods.length>0:false;
}
function craftItem(it,k){
  if(!craftOk(it,k)||META.cur[k]<1)return;META.cur[k]--;
  const il=it.ilvl||1;
  if(k==='trans'){it.rar=1;it.mods=[];const n=1+(Math.random()<.4?1:0);while(it.mods.length<n){const m=rollOneMod(it.slot,il,it.mods.map(x=>x.k),false);if(!m)break;it.mods.push(m)}it.name=it.base+' '+pick(ADJ)}
  else if(k==='alch'){it.rar=2;it.mods=[];const n=3+Math.floor(Math.random()*3);while(it.mods.length<n){const m=rollOneMod(it.slot,il,it.mods.map(x=>x.k),true);if(!m)break;it.mods.push(m)}it.name=pick(RN1)+' '+pick(RN2);unlock('alch')}
  else if(k==='chaos'){const n=it.mods.length;it.mods=[];while(it.mods.length<n){const m=rollOneMod(it.slot,il,it.mods.map(x=>x.k),true);if(!m)break;it.mods.push(m)}}
  else if(k==='exalt'){const m=rollOneMod(it.slot,il,it.mods.map(x=>x.k),true);if(m)it.mods.push(m)}
  else if(k==='div'){for(const m of it.mods){const d=MODS.find(x=>x.k===m.k);if(d){const q=Math.min(1,.28+il/80+Math.random()*.4);m.v=Math.max(1,Math.round(d.a+(d.b-d.a)*Math.min(1,q+Math.random()*.25)))}}}
  recalcItems();recalc();saveMeta();saveChar();sfx('loot');burst(P.pos,CURR[k].col,18,6,.7,.3,1.2);toast(`${CURR[k].n} usado em ${it.name}`);
}
function rChest(B,T){
  T.textContent='Baú de Armazenamento';
  B.insertAdjacentHTML('beforeend','<p class="npct">O que está aqui nunca se perde, nem se você morrer. Clique para mover.</p>');
  const cols=document.createElement('div');cols.className='tpcols';
  const a=document.createElement('div');a.innerHTML=`<div class="sec">Baú (${META.stash.filter(Boolean).length}/${META.stash.length})</div>`;
  const g=document.createElement('div');g.className='ibag tpgrid';g.style.gridTemplateColumns='repeat(10,1fr)';
  META.stash.forEach((it,i)=>g.appendChild(cellEl(it,'','stash',()=>{if(!it)return;if(INV.bag.length>=BAGMAX){toast('Mochila cheia.');return}INV.bag.push(it);META.stash[i]=null;saveMeta();saveChar();sfx('pick');renderTP()})));
  a.appendChild(g);
  const b=document.createElement('div');b.innerHTML='<div class="sec">Mochila</div>';
  b.appendChild(bagGrid('stashbag',i=>{const k=META.stash.indexOf(null);if(k<0){toast('Baú cheio.');return}META.stash[k]=INV.bag[i];INV.bag.splice(i,1);saveMeta();saveChar();sfx('pick');renderTP()},null,8));
  cols.append(a,b);B.appendChild(cols);
}
/* ---------- missões da Capitã Dax ---------- */
const QUESTS=[
  {id:'q1',t:'Primeiro Sangue',d:'Mate 40 monstros.',ev:'kill',n:40,r:{gold:30,cur:{trans:3}}},
  {id:'q2',t:'Guardião da Costa',d:'Derrote o guardião de uma área.',ev:'boss',n:1,r:{gold:60,cur:{trans:3,alch:1}}},
  {id:'q3',t:'Marcos de Wraeclast',d:'Ative 1 checkpoint.',ev:'cp',n:1,r:{gold:40,cur:{alch:1}}},
  {id:'q4',t:'Caçador de Raros',d:'Mate 6 monstros raros.',ev:'rare',n:6,r:{gold:80,cur:{alch:2}}},
  {id:'q5',t:'Ferreiro de Domingo',d:'Use 3 orbs na bancada de crafting.',ev:'craft',n:3,r:{gold:60,cur:{chaos:1}}},
  {id:'q6',t:'Chefe do Ato I',d:'Derrote Hillock, o Brutamontes.',ev:'actboss0',n:1,r:{gold:150,cur:{chaos:2,exalt:1}}},
  {id:'q7',t:'Matador Veterano',d:'Mate 600 monstros.',ev:'kill',n:600,r:{gold:200,cur:{chaos:3}}},
  {id:'q8',t:'Entre as Ondas',d:'Derrote 3 chefes.',ev:'boss',n:3,r:{gold:260,cur:{exalt:1,div:2}}},
  {id:'q9',t:'Caçador de Lendas',d:'Encontre um item Único.',ev:'unique',n:1,r:{gold:300,cur:{exalt:2,div:2}}},
  {id:'q10',t:'Fim do Pesadelo',d:'Derrote Kitava, o Faminto.',ev:'actboss4',n:1,r:{gold:1200,cur:{exalt:4,div:4}}}
];
function questEvent(ev,data){
  if(!CH)return;const Q=CH.quest;
  const bump=(e,n=1)=>{for(const q of QUESTS)if(q.ev===e){const s=Q[q.id]||(Q[q.id]={p:0,done:false,claimed:false});if(!s.done){s.p=Math.min(q.n,s.p+n);if(s.p>=q.n){s.done=true;toast('Missão cumprida: '+q.t+' (fale com a Capitã Dax)');sfx('mile')}}}};
  if(ev==='kill'){bump('kill');if(data&&data.rar===2)bump('rare')}
  else if(ev==='boss'){bump('boss');const z=data.zone;if(z&&z.type==='area'&&z.final)bump('actboss'+z.act)}
  else bump(ev);
}
function rQuests(B,T){
  T.textContent='Capitã Dax — Missões';
  B.insertAdjacentHTML('beforeend',`<p class="npct">"Wraeclast não se salva sozinha. Cumpra as tarefas e eu pago bem."</p>`);
  const l=document.createElement('div');l.className='qlist';
  for(const q of QUESTS){const s=CH.quest[q.id]||{p:0,done:false,claimed:false};
    const rew=`${q.r.gold} ouro`+Object.entries(q.r.cur).map(([k,v])=>` + ${v}× ${CURR[k].n}`).join('');
    const d=document.createElement('div');d.className='q'+(s.claimed?' cl':s.done?' ok':'');
    d.innerHTML=`<div><b>${q.t}</b><small>${q.d}</small><small class="rw">Recompensa: ${rew}</small></div><div class="qp">${s.claimed?'Entregue':s.done?'<button class="btn">Receber</button>':`${s.p}/${q.n}`}</div>`;
    const bt=d.querySelector('button');if(bt)bt.onclick=()=>{s.claimed=true;CH.quest[q.id]=s;gainOrbs(q.r.gold);for(const k in q.r.cur)META.cur[k]+=q.r.cur[k];saveMeta();saveChar();sfx('mile');toast('Recompensa recebida: '+rew);renderTP()};
    l.appendChild(d)}
  B.appendChild(l);
}
/* ---------- porta de saída: escolher a área ---------- */
function frontierIdx(){return Math.min(14,CH.prog.unlocked)}
function rAreaSel(B,T){
  T.textContent='Porta de Saída — Escolha a área';
  const fr=frontierIdx();
  B.insertAdjacentHTML('beforeend','<p class="npct">Você pode entrar na área mais avançada que liberou ou em qualquer área anterior. Cada vez que entra, a área recomeça.</p>');
  const l=document.createElement('div');l.className='arealist';let lastAct=-1;
  for(const a of AREAS){
    if(a.act!==lastAct){lastAct=a.act;l.insertAdjacentHTML('beforeend',`<div class="sec">${a.actName}</div>`)}
    const cp=!!CH.prog.cp[a.id],ok=a.idx<=fr,done=!!CH.prog.beaten[a.id];
    const d=document.createElement('div');d.className='ar'+(ok?'':' lock')+(a.idx===fr?' now':'');
    d.innerHTML=`<div><b>${a.name}</b>${a.final?' <span class="boss">★ Chefe do Ato</span>':''}<small>Nível de monstro ${a.level}${done?' · derrotado':''}${cp?' · ⟡ checkpoint':''}</small></div><div>${ok?'<button class="btn">Entrar</button>':'🔒 bloqueada'}</div>`;
    const bt=d.querySelector('button');if(bt)bt.onclick=()=>{closeTP();G.state='play';enterZone(areaZone(a))};
    l.appendChild(d)}
  B.appendChild(l);
}
/* ---------- checkpoint (dentro de uma área) ---------- */
function rCpTravel(B,T){
  T.textContent='Checkpoint';
  B.insertAdjacentHTML('beforeend','<p class="npct">Viajar abandona esta área e <b>perde o progresso dela</b> (nível, itens e ouro ganhos aqui). O progresso é garantido ao entrar no portal do chefe.</p>');
  const l=document.createElement('div');l.className='arealist';
  const mk=(name,sub,fn)=>{const d=document.createElement('div');d.className='ar';d.innerHTML=`<div><b>${name}</b><small>${sub}</small></div><div><button class="btn">Ir</button></div>`;d.querySelector('button').onclick=()=>{closeTP();G.state='play';fn()};l.appendChild(d)};
  mk('Cidade de Wraeclast','Zona segura',()=>abandonToTown());
  for(const a of AREAS)if(CH.prog.cp[a.id]&&(!G.zone||G.zone.id!==a.id))mk(a.name,`Nível de monstro ${a.level}`,()=>travelToCheckpoint(a.id));
  B.appendChild(l);
}
/* ---------- Cartógrafo: Atlas de mapas ---------- */
const AT={sel:'m1'};
function rAtlasUI(B,T){
  T.textContent='Cartógrafo Ilias — Atlas';
  const sel=MAPS.find(m=>m.id===AT.sel)||MAPS[0];AT.sel=sel.id;
  const box=document.createElement('div');box.id='atlasBox';B.appendChild(box);
  let lines='';for(const m of MAPS)for(const r of m.req){const o=MAPS.find(q=>q.id===r);lines+=`<line x1="${o.x}%" y1="${o.y}%" x2="${m.x}%" y2="${m.y}%" stroke="${META.atlas[r]?'#c9a24a':'#3a2e1a'}" stroke-width="2"/>`}
  const open=mapOpen(sel)||META.atlas[sel.id];
  box.innerHTML=`<div id="atlasArea"><svg>${lines}</svg>${MAPS.map(m=>`<div class="anode t${m.tier}${META.atlas[m.id]?' done':mapOpen(m)?' open':''}${m.id===sel.id?' sel':''}" data-id="${m.id}" style="left:${m.x}%;top:${m.y}%">${m.tier}</div>`).join('')}</div>
    <div class="ainfo"><b>${sel.name}</b> · Tier ${sel.tier} · Nível de monstro ${atlasZone(sel).level} · Chefe: ${BOSSES[sel.boss]}<br>
    ${sel.mods.length?sel.mods.map(k=>MAPMODS.find(q=>q.k===k).name).join(' · '):'Sem modificadores'}<br>
    Pontos x${(1+sel.mods.reduce((s,k)=>s+MAPMODS.find(q=>q.k===k).b,0)+.25*sel.tier).toFixed(2)} · Recompensa: ${50*sel.tier} ouro ·
    ${META.atlas[sel.id]?'<span style="color:#7aff9a">Concluído</span>':open?'<span style="color:#ffd36a">Disponível</span>':'<span style="color:#a05a4a">Bloqueado: conclua um mapa vizinho</span>'}
    <br><small>O chefe aparece aos 2:00. Derrote-o e entre no portal para concluir o mapa.</small></div>
    <div class="btns"><span></span><button class="btn" id="atGo" ${open?'':'disabled style="opacity:.4"'}>Abrir portal do mapa</button></div>`;
  for(const n of box.querySelectorAll('.anode'))n.onclick=()=>{AT.sel=n.dataset.id;renderTP()};
  $('atGo').onclick=()=>{if(!open)return;closeTP();G.state='play';enterZone(atlasZone(sel))};
}
function rConfirm(B,T){T.textContent=TP.ctitle||'Confirmar';B.innerHTML=`<p class="npct">${TP.ctext}</p><div class="btns"><button class="btn alt" id="cfNo">Cancelar</button><button class="btn" id="cfYes">Confirmar</button></div>`;
  $('cfNo').onclick=()=>{closeTP()};$('cfYes').onclick=()=>{const f=TP.cyes;closeTP();G.state='play';f&&f()}}
function askConfirm(title,text,yes){
  if(G.state==='pause'){G.state='play';$('pause').classList.remove('on')}
  TP.ctitle=title;TP.ctext=text;TP.cyes=yes;openUI('confirm');
}

/* ---------- resultado ao sair pelo portal ou ao morrer ---------- */
function showResult(how){
  const win=how==='portal';
  const z=G.zone,score=Math.round(G.score);
  G.state='over';sfx(win?'mile':'die');AU.boss=false;closeAllUI();
  if(G.combo>=10)addScore(G.combo*G.combo*.5);
  const gold=Math.floor(score/500)+(win?G.bossesKilled*20:0);
  if(win){gainOrbs(gold);if(z.type==='atlas'){gainOrbs(50*(MAPS.find(m=>m.id===z.id).tier));unlock('maps1')}}
  saveMeta();
  const h=$('over').querySelector('h1');h.textContent=win?(z.type==='atlas'?'Mapa concluído!':'Área concluída!'):'Você morreu';h.style.color=win?'#7aff9a':'#e0483f';
  const tot=Object.values(G.dmgBy).reduce((a,b)=>a+b,0)||1;
  const dmgRows=Object.entries(G.dmgBy).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([k,v])=>
    `<div class="dmgrow">${ICONS[k]?`<img src="${iconURL(k)}">`:'<span style="width:22px"></span>'}<span style="width:120px">${SRCN[k]||(SK[k]&&SK[k].name)||k}</span><div class="db"><i style="width:${v/tot*100}%"></i></div><b style="width:42px;text-align:right">${Math.round(v/tot*100)}%</b></div>`).join('');
  $('ovStats').innerHTML=`<div class="bigscore">${fmtN(score)}<small>PONTOS${scoreMult()>1?' · bônus x'+scoreMult().toFixed(2):''}</small></div>
    <div class="stgrid"><span>Área</span><b>${z.name}</b><span>Classe</span><b>${CLASSES[RUN.cls].name}</b><span>Tempo</span><b>${fmt(G.areaT)}</b><span>Nível</span><b>${G.level}</b>
      <span>Abates</span><b>${fmtN(G.kills)}</b><span>Maior combo</span><b>x${G.maxCombo}</b><span>Chefes</span><b>${G.bossesKilled}</b><span>Ouro ganho</span><b>+${fmtN(G.orbs+(win?gold:0))}</b></div>
    <div><div style="color:#c9a24a;font-size:12px;letter-spacing:2px;margin-bottom:4px">DANO POR SKILL</div>${dmgRows||'<i>—</i>'}
    <p style="font-size:12px;color:#a89c78;margin-top:8px">${win?'Seu progresso nesta área foi salvo.':(z.type==='beach'&&!G.hadBoss)?'Você perdeu o progresso da praia e recomeça de lá.':z.type==='beach'?'Você derrotou o chefe da praia: seu progresso foi salvo e você segue para a cidade.':'Você perdeu o progresso desta área e voltou à cidade.'}</p></div>`;
  lastEntry={score,cls:RUN.cls,mode:RUN.mode==='atlas'?'atlas':'area',time:Math.round(G.areaT),kills:G.kills,title:META.title||'',how};
  $('ovName').classList.remove('on');$('ovRanks').innerHTML='<p style="text-align:center;color:#8f8460">Carregando recordes...</p>';
  $('restart').textContent=(z.type==='beach'&&!win&&!G.hadBoss)?'Recomeçar a praia':'Voltar à cidade';$('toMenu').textContent='Menu principal';
  $('over').classList.add('on');
  lbLoad().then(list=>{
    const qual=score>0&&(list.length<10||score>list[list.length-1].score);
    if(qual){$('ovName').classList.add('on');$('nameIn').value=localStorage.getItem('ws_name')||'';if(!TOUCH.on)setTimeout(()=>$('nameIn').focus(),50)}
    $('ovRanks').innerHTML='<div class="sec">Top 10</div>'+ranksTable(list);
  });
  if(!win){   // morte: volta ao estado de antes (ou do chefe derrotado) e perde 10% da XP do nível
    const s=G.snapDeath||G.snap;G.snap=null;G.snapDeath=null;
    if(s){restoreSnap(s);if(!G.hadBoss&&CH){const need=xpNeed(G.level);G.xp=Math.max(0,G.xp-need*.1)}saveChar()}
    if(z.type==='beach'&&G.hadBoss&&CH){CH.prog.intro=true;saveChar()}   // já tinha derrotado o chefe da praia: a cidade está liberada
  }
  G.afterResult=(z.type==='beach'&&!(CH&&CH.prog.intro))?()=>enterZone(BEACH_ZONE):()=>enterZone(TOWN_ZONE);   // morreu na praia antes do chefe: recomeça a praia
}
function gameOver(){showResult('death')}
async function submitName(){
  if(!lastEntry||lastEntry.saved)return;
  const name=$('nameIn').value.replace(/[<>&"'`\\]/g,'').trim().slice(0,10)||'Anônimo';
  localStorage.setItem('ws_name',name);
  lastEntry.name=name;lastEntry.saved=true;$('ovName').classList.remove('on');
  await lbSave({name,score:lastEntry.score,cls:lastEntry.cls,mode:lastEntry.mode,time:lastEntry.time,kills:lastEntry.kills,title:lastEntry.title});
  const list=await lbLoad();$('ovRanks').innerHTML='<div class="sec">Top 10</div>'+ranksTable(list,lastEntry);sfx('level');
}
$('nameOk').onclick=submitName;
$('nameIn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')submitName()});
$('nameIn').addEventListener('keyup',e=>e.stopPropagation());
$('restart').onclick=()=>{$('over').classList.remove('on');G.state='play';const f=G.afterResult;G.afterResult=null;f&&f()};

/* ---------- escolha de personagem (uma vaga por classe) e salvamento ---------- */
const SRCN={fireball:'Fireball',arc:'Arc',nova:'Frost Nova',zombie:'Zumbis',spark:'Spark',icespear:'Ice Spear',cleave:'Cleave',slam:'Ground Slam',cry:'Infernal Cry',totem:'Totem',
  split:'Split Arrow',rain:'Rain of Arrows',trap:'Explosive Trap',tornado:'Tornado Shot',storm:'Anel da Tempestade',merveil:'Olhar de Merveil'};
let lastEntry=null;
function showOverlay(id){for(const o of ['menu','newrun','tree','ranks','over','achv'])$(o).classList.toggle('on',o===id)}
let NR={cls:'witch'};
function renderNewRun(){
  const cl=$('clsList');cl.innerHTML='';
  for(const k in CLASSES){const C=CLASSES[k],ch=META.chars[k],d=document.createElement('div');d.className='ccard'+(NR.cls===k?' on':'');
    const cv=document.createElement('canvas');cv.width=40;cv.height=48;cv.getContext('2d').drawImage(spriteCanvas(C.sprite,4,0),0,0);
    d.appendChild(cv);
    d.insertAdjacentHTML('beforeend',`<div class="cn">${C.name}</div><div class="cd">${C.desc}</div><div class="cs">${ch?`<b style="color:#ffd36a">Nível ${ch.level}</b> · ${ch.bosses} chefes · ${Math.floor(ch.playT/60)} min jogados`+(ch.asc?`<br>Ascendência: ${Object.values(ASC).flat().find(a=>a.id===ch.asc).name}`:''):`Vida ${C.hp} · Velocidade ${C.spd} · Começa com ${SK[C.start].name}<br>Ascendências: ${ASC[k].map(a=>a.name).join(' ou ')}`}</div>`);
    d.onclick=()=>{NR.cls=k;renderNewRun()};cl.appendChild(d)}
  $('modeInfo').innerHTML=META.chars[NR.cls]?'Continuar este personagem. Tudo o que você equipou e guardou continua com ele.':'Novo personagem: você chega a uma praia e precisa chegar ao portão da cidade.';
  $('nrGo').textContent=META.chars[NR.cls]?'Continuar':'Criar personagem';
  $('nrDel').style.display=META.chars[NR.cls]?'':'none';
}
$('nrDel').onclick=()=>{if(!META.chars[NR.cls])return;if(!confirm(`Apagar o personagem ${CLASSES[NR.cls].name}? Isso não pode ser desfeito.`))return;delete META.chars[NR.cls];saveMeta();renderNewRun()};
function startRun(){
  RUN={cls:NR.cls,mode:'area',mods:[],area:null,map:null};
  META.stats.cls[RUN.cls]=1;if(Object.keys(META.stats.cls).length>=6)unlock('allcls');saveMeta();
  auInit();showOverlay(null);document.body.classList.remove('menu');
  reset();
  G.visit=0;TP.stock=null;
  G.state='play';playerG.visible=true;
  enterZone(CH.prog.intro?TOWN_ZONE:BEACH_ZONE);
}
/* exportar / importar o save (único jeito de levar o personagem para outro aparelho) */
function exportSave(){
  const data=JSON.stringify({v:1,meta:META});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
  a.download='wraeclast-save.json';document.body.appendChild(a);a.click();a.remove();toast('Save exportado.');
}
function importSave(file){
  const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(!o.meta||!o.meta.chars)throw 0;
    localStorage.setItem('ws_meta',JSON.stringify(o.meta));toast('Save importado! Recarregando...');setTimeout(()=>location.reload(),700)}catch(e){toast('Arquivo de save inválido.')}};r.readAsText(file);
}
$('expBtn').onclick=exportSave;$('impBtn').onclick=()=>$('impFile').click();$('impFile').onchange=e=>{if(e.target.files[0])importSave(e.target.files[0])};

let TREESEL=null;
function renderTree(){
  const area=$('treeArea'),svg=$('treeSvg');
  for(const n of area.querySelectorAll('.tnode'))n.remove();
  $('treeOrbs').innerHTML=`<img src="${iconURL('orb')}" style="width:22px;vertical-align:middle;image-rendering:pixelated"> ${META.orbs} Orbs`;
  let lines='';const W=area.clientWidth,H=area.clientHeight;
  for(const n of TREE)for(const r of n.req){const o=TREE.find(t=>t.id===r),own=META.nodes[n.id]&&META.nodes[r];
    lines+=`<line x1="${o.x/100*W}" y1="${o.y/100*H}" x2="${n.x/100*W}" y2="${n.y/100*H}" stroke="${own?'#ffd36a':'#4a3a20'}" stroke-width="${own?3:2}"/>`}
  svg.innerHTML=lines;
  for(const n of TREE){
    const own=!!META.nodes[n.id],can=!own&&n.req.some(r=>META.nodes[r]),d=document.createElement('div');
    d.className='tnode'+(n.key?' key':'')+(own?' own':can?' can':'');d.style.left=n.x+'%';d.style.top=n.y+'%';
    d.textContent=own?'✓':n.cost||'';
    d.onmouseenter=()=>{$('treeTip').innerHTML=`<b>${n.name}</b>${n.desc?' — '+n.desc:''}<br>${own?'Adquirido':`Custo: ${n.cost} Orbs`+(can?'':' · precisa de um nó vizinho')}`};
    d.onclick=()=>{if(TOUCH.on&&TREESEL!==n.id){TREESEL=n.id;d.onmouseenter();if(can&&!own)$('treeTip').innerHTML+='<br><b>Toque de novo para comprar.</b>';return}
      if(own||!can)return;if(META.orbs<n.cost){$('treeTip').innerHTML=`<b>${n.name}</b> — faltam ${n.cost-META.orbs} Orbs.`;return}
      META.orbs-=n.cost;META.nodes[n.id]=true;saveMeta();sfx('level');if(TREEFROM==='pause')recalc();renderTree()};
    area.appendChild(d);
  }
}
function updOrbsMenu(){$('orbsMenu').innerHTML=`<img src="${iconURL('orb')}" style="width:18px;vertical-align:middle;image-rendering:pixelated"> ${fmtN(META.orbs)} de ouro`}
$('start').onclick=()=>{auInit();renderNewRun();showOverlay('newrun')};
$('nrBack').onclick=()=>{showOverlay('menu');updOrbsMenu()};
$('nrGo').onclick=startRun;
/* a árvore abre pelo menu inicial ou, durante a partida, pela pausa (Esc) ou pela tecla T */
let TREEFROM='menu';
function openTree(from){if(!TREE_ON)return;TREEFROM=from;$('pause').classList.remove('on');showOverlay('tree');renderTree();
  $('treeTip').innerHTML=from==='pause'?'Durante a partida, os nós comprados valem na hora. Orbs ganhos nesta partida entram ao final dela.':''}
function closeTree(){
  if(TREEFROM==='pause'){$('tree').classList.remove('on');$('pause').classList.add('on')}
  else{showOverlay('menu');updOrbsMenu()}
}
if(!TREE_ON){$('treeBtn').style.display='none';$('treeBtn2').style.display='none'}   // sem árvore por enquanto
$('treeBtn').onclick=()=>openTree('menu');
$('treeBtn2').onclick=()=>openTree('pause');
$('quitRun').onclick=()=>{$('pause').classList.remove('on');if(AU.ctx)AU.ctx.resume();G.state='play';
  if(inArea())askConfirm('Voltar à cidade?','Você <b>perderá o progresso desta área</b> (nível, itens, ouro e orbs ganhos aqui). Para manter o progresso, derrote o chefe e entre no portal.',()=>abandonToTown());
  else{saveChar();$('toMenu').click()}};
$('treeBack').onclick=closeTree;
$('treeReset').onclick=()=>{let r=0;for(const n of TREE)if(META.nodes[n.id]&&n.cost){r+=n.cost;delete META.nodes[n.id]}META.orbs+=r;saveMeta();if(TREEFROM==='pause')recalc();renderTree();$('treeTip').textContent=`Árvore reiniciada: ${r} Orbs devolvidos.`};
$('ranksBtn').onclick=()=>{showOverlay('ranks');$('ranksBody').innerHTML='<p style="text-align:center">Carregando...</p>';lbLoad().then(l=>$('ranksBody').innerHTML=ranksTable(l))};
$('ranksBack').onclick=()=>showOverlay('menu');
$('achBtn').onclick=()=>{showOverlay('achv');renderAch()};
$('achBack').onclick=()=>{showOverlay('menu');updOrbsMenu()};
$('toMenu').onclick=()=>{reset();G.state='menu';MENU.t=0;showOverlay('menu');document.body.classList.add('menu');updOrbsMenu()};

/* ---------- câmera estilo FFXIV / WoW: orbita o personagem ----------
   Arraste com o mouse (qualquer botão) para girar, roda para aproximar.
   No celular: arraste um dedo na metade direita da tela; pinça faz zoom.
   No controle: analógico direito. */
const ZMIN=.3,ZMAX=1.9;
const CAMR={yaw:0,pitch:Math.atan2(24,17),drag:null,moved:0};
function camApply(tx,tz,zm,ox=0,oy=0,oz=0){
  const d=29.4*zm,cp=Math.cos(CAMR.pitch),h=1+(1-zm)*.4;
  camera.position.set(tx+Math.sin(CAMR.yaw)*cp*d+ox,h+Math.sin(CAMR.pitch)*d+oy,tz+Math.cos(CAMR.yaw)*cp*d+oz);
  camera.lookAt(tx+ox,h,tz+oz);
}
function camTick(dt){
  if(Math.abs(GP.rx)>.2)CAMR.yaw-=GP.rx*dt*2.6;
  if(Math.abs(GP.ry)>.2)CAMR.pitch=clamp(CAMR.pitch+GP.ry*dt*1.6,.22,1.38);
  if(keys.z)CAMR.yaw+=dt*2.2;if(keys.c)CAMR.yaw-=dt*2.2;
}
function camRot(dx,dy){CAMR.yaw-=dx*.0065;CAMR.pitch=clamp(CAMR.pitch+dy*.0045,.22,1.38)}
{
  const cv=$('c');
  cv.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'&&PINCH.p.size>1)return;
    CAMR.drag={id:e.pointerId,x:e.clientX,y:e.clientY};CAMR.moved=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}
    if(e.pointerType==='mouse')document.body.classList.add('camdrag')});
  cv.addEventListener('pointermove',e=>{const d=CAMR.drag;if(!d||d.id!==e.pointerId)return;
    if(e.pointerType!=='mouse'&&PINCH.on){CAMR.drag=null;return}
    const dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;CAMR.moved+=Math.abs(dx)+Math.abs(dy);
    if(G&&(G.state==='play'||G.state==='levelup'))camRot(dx*(e.pointerType==='mouse'?1:1.3),dy)});
  const up=e=>{if(CAMR.drag&&CAMR.drag.id===e.pointerId)CAMR.drag=null;document.body.classList.remove('camdrag')};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('dblclick',e=>{if(e.target===cv){CAMR.pitch=Math.atan2(24,17);CAMR.yaw=P&&P.yaw!==undefined?P.yaw+Math.PI:0}});   // duplo clique: câmera atrás do personagem
}
/* ---------- input / loop ---------- */
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(['arrowup','arrowdown','arrowleft','arrowright',' ','tab'].includes(k))e.preventDefault();
  keys[k]=true;
  if(k==='m'){auInit();setMute(!AU.muted);return}
  if(k==='g'){setPost(!POST.on);toast(POST.on?'Efeitos de tela: ligados (G)':'Efeitos de tela: desligados (G)');return}
  if(G.state==='levelup'){if(k==='1'||k==='2'||k==='3')pickCard(+k-1);return}
  if(G.state==='ui'){if(k==='escape'||k==='e')closeTP();return}
  if(k==='i'&&G.state==='play'){toggleInv();return}
  if(k==='e'&&G.state==='play'){doInteract();return}
  if($('tree').classList.contains('on')){if(k==='escape'||k==='t')closeTree();return}
  if(TREE_ON&&k==='t'&&G.state==='play'){togglePause();openTree('pause');return}
  if(k==='q')useFlask();

  if(CFGUI.open){if(k==='escape')closeCfg();return}
  if(k==='p'||k==='escape')togglePause();
});
/* ---------- tela de configurações ---------- */
const CFGUI={open:false,from:null,lastPing:0};
function syncCfgUI(){
  for(const el of document.querySelectorAll('#cfg [data-k]')){const k=el.dataset.k;
    if(el.type==='range'){el.value=CFG[k];el.nextElementSibling.textContent=CFG[k]+'%'}
    else if(el.type==='checkbox')el.checked=k==='mute'?AU.muted:!!CFG[k];
    else el.value=String(CFG[k]);}
}
function openCfg(from){
  auInit();if(AU.ctx)AU.ctx.resume();            // deixa o som tocar para ouvir o ajuste
  CFGUI.open=true;CFGUI.from=from;syncCfgUI();
  $(from).classList.remove('on');$('cfg').classList.add('on');
}
function closeCfg(){
  CFGUI.open=false;$('cfg').classList.remove('on');$(CFGUI.from).classList.add('on');
  if(CFGUI.from==='pause'&&AU.ctx)AU.ctx.suspend();
}
for(const el of document.querySelectorAll('#cfg [data-k]')){
  el.addEventListener('input',()=>{
    const k=el.dataset.k;
    if(el.type==='range'){CFG[k]=+el.value;el.nextElementSibling.textContent=el.value+'%';applyAudio();
      const now=performance.now();if(now-CFGUI.lastPing>180&&(k==='sfx'||k==='master')){CFGUI.lastPing=now;sfx('gem')}
      if(k==='amb'&&now-CFGUI.lastPing>900){CFGUI.lastPing=now;sfx('thunder')}}
    else if(el.type==='checkbox'){
      if(k==='mute')setMute(el.checked,true);
      else if(k==='post')setPost(el.checked);
      else{CFG[k]=el.checked;if(k==='weather'&&G.biome!==undefined)setWeather(G.biome)}}
    else{CFG[k]=parseFloat(el.value);if(k==='pixel')applyPixel()}
    saveCfg();
  });
}
$('cfgBtn').onclick=()=>openCfg('pause');
$('cfgBtn2').onclick=()=>openCfg('menu');
$('cfgBack').onclick=closeCfg;
$('cfgReset').onclick=()=>{Object.assign(CFG,CFG_DEF);setMute(false,true);setPost(CFG.post);saveCfg();applyAudio();applyPixel();if(G.biome!==undefined)setWeather(G.biome);syncCfgUI()};
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{keys={}});
addEventListener('wheel',e=>{zoom=clamp(zoom*(e.deltaY>0?1.1:1/1.1),ZMIN,ZMAX)},{passive:true});
addEventListener('keydown',e=>{if(e.key==='+'||e.key==='=')zoom=clamp(zoom-.1,ZMIN,ZMAX);else if(e.key==='-'||e.key==='_')zoom=clamp(zoom+.1,ZMIN,ZMAX)});   // zoom pelo teclado
function togglePause(){
  if(G.state==='play'&&$('inv').classList.contains('on')){toggleInv();return}
  if(G.state==='play'){G.state='pause';$('quitRun').textContent=inArea()?'Voltar à cidade':'Menu principal';$('pause').classList.add('on');if(AU.ctx)AU.ctx.suspend()}
  else if(G.state==='pause'){G.state='play';$('pause').classList.remove('on');if(AU.ctx)AU.ctx.resume()}
}
document.body.classList.add('menu');
$('resume').onclick=togglePause;
document.addEventListener('contextmenu',e=>{if(G&&G.state==='play')e.preventDefault()});

reset();updOrbsMenu();setupTouch();

/* ---------- PWA: instalar como app ---------- */
let DEFERRED=null;
const standalone=matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches||navigator.standalone;
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();DEFERRED=e;if(!standalone)$('installBtn').style.display=''});
addEventListener('appinstalled',()=>{DEFERRED=null;$('installBtn').style.display='none';toast('App instalado! Procure o ícone na tela inicial.')});
$('installBtn').onclick=async()=>{if(!DEFERRED)return;DEFERRED.prompt();await DEFERRED.userChoice;DEFERRED=null;$('installBtn').style.display='none'};
if(!standalone&&/iphone|ipad|ipod/i.test(navigator.userAgent))$('iosHint').style.display='block';
if(standalone)document.body.classList.add('standalone');
let last=performance.now();
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.min(0.05,(now-last)/1000);last=now;
  const t0=performance.now();
  if(G.state==='play'){if(JUICE.stop>0){JUICE.stop-=dt;update(dt*.06)}else update(dt)}
  else if(G.state==='intro')introTick(dt);
  else if(G.state==='menu')menuTick(dt);
  const t1=performance.now();
  renderFrame(now,dt);
  if(typeof perfTick==='function')perfTick(now,t1-t0,performance.now()-t1);
  padTick(dt);
  document.body.classList.toggle('playing',G.state==='play'||G.state==='levelup');
  const showMap=(!!keys.tab||GP.map||TOUCH.map)&&(G.state==='play'||G.state==='levelup');   // mapa só enquanto segura Tab
  $('bigmap').classList.toggle('on',showMap);if(showMap)drawBigMap();
}
requestAnimationFrame(loop);
window.__game={enterZone,areaZone,atlasZone,AREAS,MAPS,TOWN_ZONE,BEACH_ZONE,TELES,update,killEnemy,spawnEnemy,spawnAreaBoss,onBossDead,rollRarity,xpNeed,xpFactor,get CH(){return CH},get TP(){return TP},openUI,closeTP,showResult,abandonToTown,leaveByPortal,craftItem,saveChar,get zone(){return G.zone},INT,doInteract,get G(){return G},get P(){return P},get skills(){return skills},get enemies(){return enemies},get minions(){return minions},get sup(){return sup},get INV(){return INV},get RUN(){return RUN},META,get LINKS(){return LINKS},EV,startEvent,unlock,MAPS,get BUFFS(){return BUFFS},
  camera,setBiome:i=>applyBiome(i),changeBiome:i=>changeBiome(i),rollItem,dropItem,dropOrbs,gameOver,openLevelUp,get zoom(){return zoom},get PINCH(){return PINCH},spriteCanvas,get drops(){return drops},updateDrops,pickupItem};

/* visualizador de sprites: abra o arquivo com #sheet no fim do endereço */
if(location.hash==='#sheet'){
  const w=document.createElement('div');w.style.cssText='position:fixed;inset:0;z-index:99;overflow:auto;background:#6b6048;padding:10px;color:#fff;font:12px sans-serif';
  for(const k in SPR){
    const S=SPR[k],row=document.createElement('div');row.style.cssText='margin:6px 0;display:flex;align-items:flex-end;gap:10px';
    row.innerHTML='<b style="width:70px">'+k+'</b>';
    for(let f=0;f<S.n;f++)for(const v of (f===0?[0,1,2]:[0])){
      const c=document.createElement('canvas');c.width=S.w;c.height=S.h;c.getContext('2d').drawImage(spriteCanvas(k,f,v),0,0);
      const sc=S.w>60?3:S.w>24?4:5;c.style.cssText=`position:static;inset:auto;display:block;width:${S.w*sc}px;height:${S.h*sc}px;image-rendering:pixelated`;row.appendChild(c);
    }
    w.appendChild(row);
  }
  document.body.appendChild(w);
}
