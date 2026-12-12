'use strict';
/* ---------- xp / cards ---------- */
const MAXPLV=100;
function xpNeed(l){return Math.floor(8+6*Math.pow(l,1.6))}
/* penalidade (monstro bem abaixo do seu nível) e bônus (acima), no estilo PoE */
function xpFactor(mlvl){const d=G.level-mlvl;if(d>3)return Math.max(.04,1-.16*(d-3));if(d<0)return 1+Math.min(.5,-d*.06);return 1}
function addXp(v){
  if(G.level>=MAXPLV)return;
  G.xp+=v*xpMul();
  while(G.level<MAXPLV&&G.xp>=xpNeed(G.level)){G.xp-=xpNeed(G.level);G.level++;G.pending++}
  if(G.level>=MAXPLV)G.xp=0;
  if(G.pending>0&&G.state==='play')openLevelUp();
}
let curCards=[];
function buildCards(){
  const pool=[],act=activeSkills().length,full=act>=MAXSK;
  const nNew=Object.keys(skills).filter(k=>skills[k].lvl===0).length,wNew=Math.min(4,20/Math.max(1,nNew));   // o peso total das "novas" fica parecido, mesmo com muitas skills
  for(const k in skills){const s=skills[k];if(s.lvl>=MAXLV)continue;
    if(s.lvl===0){if(!full)pool.push({kind:'skill',key:k,w:wNew})}                  // skill nova: só enquanto houver vaga (máx. 4 ativas)
    else pool.push({kind:'skill',key:k,w:3})}
  for(const k in SUP)if(Object.keys(skills).some(q=>canLink(k,q)))pool.push({kind:'sup',key:k,w:2.5});
  for(const k in PAS)if(pas[k]<10)pool.push({kind:'pas',key:k,w:2});
  const out=[];
  while(out.length<3&&pool.length){
    const tot=pool.reduce((s,c)=>s+c.w,0);let r=Math.random()*tot,i=0;
    for(;i<pool.length;i++){r-=pool[i].w;if(r<=0)break}
    out.push(pool.splice(Math.min(i,pool.length-1),1)[0]);
  }
  return out;
}
function openLevelUp(){
  if(G.pending<=0)return;
  if(G.level>=20&&!G.ascOffered){openAscend();return}       // ascendência no nível 20
  G.state='levelup';$('levelup').querySelector('h1').textContent='Level up!';
  curCards=buildCards();sfx('level');
  if(!curCards.length){G.pending=0;G.state='play';return}
  const el=$('cards');el.innerHTML='';
  curCards.forEach((c,i)=>{
    const d=document.createElement('div');d.className='card '+c.kind;
    let name,desc,tp;
    if(c.kind==='skill'){const l=skills[c.key].lvl;name=SK[c.key].name;tp=l===0?'Nova skill · '+(activeSkills().length+1)+'/'+MAXSK:'Skill · Nv '+l+' → '+(l+1);desc=SK[c.key].desc}
    else if(c.kind==='sup'){name=supName(c.key);tp='Gema de suporte';desc=SUP[c.key].desc+'<br><i style="color:#3fd0b3">Vale só para a skill em que você ligar. Cada soquete aceita uma gema (até o nível '+MAXLV+').</i>'}
    else{name=PAS[c.key].name;tp='Passiva · '+pas[c.key]+' → '+(pas[c.key]+1);desc=PAS[c.key].desc}
    d.innerHTML=`<img class="pi" src="${iconURL(c.key)}"><div class="tp">${tp}</div><div class="nm">${name}</div><div class="ds">${desc}</div><div class="k">[${i+1}]</div>`;
    d.onclick=()=>pickCard(i);
    el.appendChild(d);
  });
  $('levelup').classList.add('on');
}
function pickCard(i){
  if(G.state!=='levelup'||!curCards[i])return;
  const c=curCards[i];
  if(c.kind==='asc'){pickAscend(i);return}
  sfx('pick');
  if(c.kind==='sup'){openLinkChooser(c.key);return}            // segundo passo: escolher a skill
  if(c.kind==='link'){LINKS[c.key][c.sup]=(LINKS[c.key][c.sup]||0)+1}
  else if(c.kind==='skill'){skills[c.key].lvl++;if(skills[c.key].lvl===1)skills[c.key].cd=0.2}
  else{pas[c.key]++;recalc();if(c.key==='life')P.hp=Math.min(P.maxHp,P.hp+25)}
  G.pending--;
  $('levelup').classList.remove('on');$('levelup').querySelector('h1').textContent='Level up!';
  G.state='play';
  buildBottom();
  if(G.pending>0)openLevelUp();
}

/* ---------- pontuação e COMBO de abates ---------- */
const fmtN=n=>Math.round(n).toLocaleString('pt-BR');
const KILLSC=[10,30,100];
const MILESTONES=[[10,'Matança!','#ffd36a'],[25,'Carnificina!','#ffb040'],[50,'Massacre!','#ff7a2a'],[100,'Genocídio!','#ff3a3a'],[150,'Devastação!','#ff3a9a'],
  [200,'Apocalipse!','#c03aff'],[300,'Cataclismo!','#7a6aff'],[500,'Divindade!','#3ad8ff'],[750,'Lenda de Wraeclast!','#7aff9a'],[1000,'IMORTAL!','#ffffff']];
function addScore(v){G.score+=v*scoreMult()}
function restartAnim(el,cls){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
function milestoneText(txt,col,sub){
  const m=$('msg');m.innerHTML=`<span style="color:${col};text-shadow:0 0 26px ${col},0 0 8px ${col},0 5px 4px #000">${txt}</span><small style="color:#fff;text-shadow:0 2px 3px #000">${sub}</small>`;
  restartAnim(m,'on');
}
function onKill(e){
  G.combo++;G.comboT=2.4;if(G.combo>G.maxCombo)G.maxCombo=G.combo;
  addScore((e.boss?2000:KILLSC[e.rar||0])*(1+G.combo/25));
  restartAnim($('combo'),'pop');restartAnim($('kills').firstChild,'pop');
  sfx('ck');
  const m=MILESTONES.find(q=>q[0]===G.combo);
  if(m){milestoneText(m[1],m[2],`${m[0]} abates em sequência · +${fmtN(m[0]*20*scoreMult())} pts`);addScore(m[0]*20);
    sfx('mile');screenFlash(m[2],.16);addShake(.35);burst(P.pos,parseInt(m[2].slice(1),16),34,11,.9,.35,1.5)}
  let heal=0;if(itv('fx_leech'))heal++;if(nodeOn('k_blood'))heal++;if(hasAsc('berserk'))heal+=2;if(hasAsc('slayer'))heal+=3;
  if(heal)P.hp=Math.min(P.maxHp,P.hp+heal);
  if(itv('fx_storm')&&Math.random()<.1)stormStrike();
  if(e.cryMark){e.cryMark=false;cryExplode(e)}
  if(hasAsc('necro')&&Math.random()<.15){const p=e.g.position,r=2.5;explosion(p,r,0x7aff9a,.3);CURK=null;
    for(const o of enemies){if(o.dead||o===e)continue;const dx=o.g.position.x-p.x,dz=o.g.position.z-p.z;if(dx*dx+dz*dz<(r+o.r)**2)hitEnemy(o,20*dmgMul('minion'),{src:'necro',color:'#a8f0d0'})}}
  if(e.breach&&EV.breach)EV.breach.kills++;
  // estatísticas, missões e conquistas
  const S=META.stats;S.kills++;const src=e.lastSrc||'outros';S.sk[src]=(S.sk[src]||0)+1;
  if(CH){CH.kills++;if(e.boss)CH.bosses++}
  if(typeof questEvent==='function')questEvent('kill',e);
  if(S.sk[src]>=1000&&SK[src])unlock('skill1000');
  if(G.kills>=100)unlock('k100');if(G.kills>=1000)unlock('k1000');
  if(G.combo>=100)unlock('c100');if(G.combo>=300)unlock('c300');
}
function comboTick(dt){
  if(G.combo<=0)return;
  G.comboT-=dt;
  if(G.comboT<=0){
    if(G.combo>=10){const b=G.combo*G.combo*.5;addScore(b);toast(`Combo x${G.combo}  ·  +${fmtN(b*scoreMult())} pts`);sfx('cend')}
    G.combo=0;
  }
}

/* ---------- moedas: ouro (cidade) e orbs de crafting ---------- */
const CURR={
  trans:{n:'Orb of Transmutation',col:0x7aa8ff,hex:'#7aa8ff',desc:'Transforma um item Normal em Mágico.',buy:3},
  alch:{n:'Orb of Alchemy',col:0xffd23a,hex:'#ffd23a',desc:'Transforma um item Normal em Raro.',buy:10},
  chaos:{n:'Chaos Orb',col:0xffa040,hex:'#ffa040',desc:'Sorteia de novo todos os afixos de um item Raro.',buy:14},
  exalt:{n:'Exalted Orb',col:0xe8e8ff,hex:'#e8e8ff',desc:'Adiciona 1 afixo a um item Raro (máx. 6).',buy:40},
  div:{n:'Divine Orb',col:0xfff0b0,hex:'#fff0b0',desc:'Sorteia de novo os valores dos afixos (Mágico ou Raro).',buy:8}
};
for(const k in CURR)ICONS['c_'+k]=()=>{ell(12,12,8,8,CURR[k].col);ell(12,12,6,6,shade(CURR[k].col,.75));ell(10,9,2.5,2,0xffffff);ell(12,12,1.2,1.2,shade(CURR[k].col,1.3))};
function gainOrbs(n){META.orbs+=n;if(G)G.orbs+=n;saveMeta()}   // ouro ganho já fica salvo
const gainGold=gainOrbs;
function dropCur(x,z,type){
  const m=new THREE.Mesh(octG,new THREE.MeshBasicMaterial({color:CURR[type].col}));m.scale.setScalar(.3);m.position.set(x+rnd(-.8,.8),.55,z+rnd(-.8,.8));
  const glow=glowFlat(CURR[type].col,1.6,.9);glow.position.set(m.position.x,.08,m.position.z);scene.add(m,glow);
  gems.push({mesh:m,glow,v:1,col:CURR[type].col,ph:rnd(0,6),cur:type});
}

/* ---------- itens no chão ---------- */
const RARC=['#d8d8d8','#8888ff','#ffff77','#d0702a'],RARH=[0xd8d8d8,0x8888ff,0xffff77,0xd0702a];
const RARN=['Normal','Mágico','Raro','Único'];
function dropItem(it,x,z){
  if(TERR.on)({x,z}=terrFree(x,z));                                     // item nunca fica preso dentro da pedra
  const g=new THREE.Group();g.position.set(x,0,z);
  const sp=makeSpr('loot_'+it.slot,{noShadow:true});sp.spr.position.y=.2;g.add(sp.g);
  const beam=glowBB(RARH[it.rar],1,.6);beam.scale.set(.7,it.rar===3?11:it.rar===2?8:it.rar===1?5:3,1);beam.position.y=2.5;g.add(beam);
  const fl=glowFlat(RARH[it.rar],2.6,.6);fl.position.y=.08;g.add(fl);
  const lb=nameLabel(it.name,RARC[it.rar]);lb.position.set(0,2.2,-.9);lb.scale.set(4,.7,1);g.add(lb);
  scene.add(g);drops.push({it,g,beam,x,z,t:0});
  if(it.rar>=2){sfx('loot');burst({x,z},RARH[it.rar],it.rar===3?30:16,6,.7,.28,1)}
}
function updateDrops(dt){
  const mr=Math.max(1.6,magnetR()*.35);
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.t+=dt;
    d.beam.material.opacity=.45+.25*Math.sin(d.t*4);
    if(Math.hypot(P.pos.x-d.x,P.pos.z-d.z)<mr&&pickupItem(d.it)){scene.remove(d.g);disposeGroup(d.g);drops.splice(i,1)}
  }
}
function pickupItem(it){
  if(it.rar===3)unlock('unique');
  const es=eqSlotFor(it);
  if(!INV.eq[es]){INV.eq[es]=it;recalcItems();recalc()}
  else if(INV.bag.length<BAGMAX)INV.bag.push(it);
  else{if(!G.fullWarn||G.t-G.fullWarn>4){G.fullWarn=G.t;toast('Mochila cheia! Venda itens ou guarde no baú da cidade.')}return false}
  toast(`${RARN[it.rar]}: ${it.name}`);$('toast').style.color=RARC[it.rar];setTimeout(()=>$('toast').style.color='',2300);
  sfx('pick');if($('inv').classList.contains('on'))renderInv();return true;
}
function itemBody(it){
  return `<div class="tn c${it.rar}">${it.name}</div><div class="tb">${RARN[it.rar]} · ${it.base} · ${SLOTN[it.slot]} · nível ${it.ilvl||1}</div>`+
    (it.imp?`<div class="ti">${modText(it.imp)}</div>`:'')+
    it.mods.map(m=>`<div class="tm">${modText(m)}</div>`).join('')+(it.fxt?`<div class="tu">${it.fxt}</div>`:'');
}
function itemTip(it,where){
  const v=itemValue(it);
  let h=itemBody(it);
  if(where==='bag'){
    h+=`<div class="ta">Clique: equipar · Botão direito: vender (+${v} ouro)</div>`;
    const cur=INV.eq[eqSlotFor(it)];
    if(cur)h+=`<div class="tcmp">Equipado agora:</div>`+itemBody(cur);
  }else if(where==='eq')h+=`<div class="ta">Clique: guardar na mochila · Botão direito: mais opções</div>`;
  else if(where==='sell')h+=`<div class="ta">Clique: comprar por ${itemPrice(it)} ouro</div>`;
  else if(where==='sellbag')h+=`<div class="ta">Clique: vender por ${v} ouro</div>`;
  else if(where==='stash'||where==='stashbag')h+=`<div class="ta">Clique: ${where==='stash'?'pegar do baú':'guardar no baú'}</div>`;
  else if(where==='bench')h+=`<div class="ta">Clique: escolher para o crafting</div>`;
  return h;
}
function showTip(html,ev){const t=$('tip');t.innerHTML=html;t.style.display='block';moveTip(ev)}
function moveTip(ev){const t=$('tip');t.style.left=Math.max(4,Math.min(innerWidth-t.offsetWidth-8,ev.clientX-t.offsetWidth-16))+'px';t.style.top=Math.max(4,Math.min(innerHeight-t.offsetHeight-8,ev.clientY+12))+'px'}
function hideTip(){$('tip').style.display='none'}
function cellEl(it,label,where,onL,onR){
  const d=document.createElement('div');d.className='icell'+(it?' r'+it.rar:'');
  d.innerHTML=(it?`<img src="${iconURL('i_'+it.slot)}" draggable="false">`:'')+(label&&!it?`<div class="sl">${label}</div>`:'');
  if(it){d.onmouseenter=e=>showTip(itemTip(it,where),e);d.onmousemove=moveTip;d.onmouseleave=hideTip}
  // pointerdown em vez de click: o clique não se perde se a tela for redesenhada
  d.onpointerdown=e=>{e.preventDefault();e.stopPropagation();hideTip();if(e.button===2||(e.pointerType==='touch'&&onR))onR&&onR(e);else if(e.button===0)onL&&onL()};
  d.oncontextmenu=e=>e.preventDefault();
  return d;
}
function sellItem(it){const v=itemValue(it);gainOrbs(v);toast(`Vendido: +${v} ouro`);sfx('gem')}
function equipFromBag(i){
  const it=INV.bag[i];if(!it)return;const es=eqSlotFor(it),old=INV.eq[es];
  INV.eq[es]=it;INV.bag.splice(i,1);if(old)INV.bag.splice(i,0,old);   // troca: o antigo fica no mesmo lugar
  recalcItems();recalc();sfx('pick');toast('Equipado: '+it.name);$('toast').style.color=RARC[it.rar];setTimeout(()=>$('toast').style.color='',2300);
}
function unequip(s){
  const it=INV.eq[s];if(!it)return;
  if(INV.bag.length>=BAGMAX){toast('Mochila cheia: venda algo com o botão direito.');return}
  INV.bag.push(it);INV.eq[s]=null;recalcItems();recalc();sfx('pick');toast('Guardado: '+it.name);
}
const CTXHOOK={fn:null};
function renderInv(){
  const root=$('inv'),eq=root.querySelector('.ieq'),bag=root.querySelector('.ibag'),st=root.querySelector('.istats'),fl=root.querySelector('.iflask');
  eq.innerHTML='';bag.innerHTML='';fl.innerHTML='';
  for(const s of SLOTS){const it=INV.eq[s];
    const c=cellEl(it,SLOTN[s],'eq',()=>{unequip(s);renderInv()},e=>{if(it)openCtx(it,'eq',s,e.clientX,e.clientY)});
    c.dataset.s=s;eq.appendChild(c)}
  for(let i=0;i<BAGMAX;i++){const it=INV.bag[i];
    bag.appendChild(cellEl(it,'','bag',()=>{if(!it)return;equipFromBag(i);renderInv()},e=>{if(it)openCtx(it,'bag',i,e.clientX,e.clientY)}))}
  const f0=document.createElement('div');f0.className='icell flk on';f0.innerHTML=`<img src="${iconURL('flask')}"><div class="fq"><i style="height:${Math.min(100,P.flask)}%"></i></div>`;f0.title='Life Flask (Q): enche ao abater monstros';fl.appendChild(f0);
  for(let i=1;i<5;i++){const c=document.createElement('div');c.className='icell flk off';c.title='Espaço de frasco (em breve)';fl.appendChild(c)}
  const lines=[];for(const k in IT){if(k.startsWith('fx_'))continue;const m=MODS.find(x=>x.k===k);if(m)lines.push(m.t(IT[k]))}
  for(const s of SLOTS){const it=INV.eq[s];if(it&&it.fxt)lines.push(`<span class="c3">${it.fxt}</span>`)}
  st.innerHTML=(lines.length?lines.join('<br>'):'<i>Sem bônus de itens ainda.</i>')+`<div class="gold">Ouro: <b>${fmtN(META.orbs)}</b> · Mochila ${INV.bag.length}/${BAGMAX}</div>`;
}
function toggleInv(){const on=!$('inv').classList.contains('on');$('inv').classList.toggle('on',on);document.body.classList.toggle('invopen',on);hideTip();if(on)renderInv()}

/* ---------- barras de vida de monstros mágicos e raros ---------- */
const hpBgMat=new THREE.SpriteMaterial({color:0x000000,depthTest:false,transparent:true,opacity:.75});
const hpMats={};
function mkHpBar(col){
  const g=new THREE.Group(),bg=new THREE.Sprite(hpBgMat);bg.scale.set(1.7,.2,1);bg.renderOrder=18;
  const fill=new THREE.Sprite(hpMats[col]||(hpMats[col]=new THREE.SpriteMaterial({color:col,depthTest:false,transparent:true})));
  fill.center.set(0,.5);fill.position.x=-.8;fill.scale.set(1.6,.12,1);fill.renderOrder=19;g.add(bg,fill);scene.add(g);
  return {g,fill};
}

/* ---------- HUD ---------- */
let toastT=0;
function toast(s){const t=$('toast');t.textContent=s;t.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>t.style.opacity=0,2200)}
function buildBottom(){
  const b=$('bottom');b.innerHTML='';
  const mk=(id,icon,name,lv,key,dim,evo,sk)=>{const d=document.createElement('div');d.className='slot'+(dim?' dim':'');if(id)d.id=id;
    if(evo)d.style.cssText='border-color:#ff5a3a;box-shadow:inset 0 0 0 1px #000,0 0 14px #ff3a1a99';
    let links='';
    if(sk&&slvl(sk)>0){const ls=Object.entries(LINKS[sk]||{});links=`<div class="links">${ls.map(([q,v])=>`<img src="${iconURL(q)}">`).join('')}</div><div class="sock">${ls.length}/${sockets(sk)}</div>`;
      name+=ls.length?' · '+ls.map(([q,v])=>supName(q)+' '+v).join(', '):' · soquetes livres: '+sockets(sk)}
    d.title=name;
    d.innerHTML=(id?'<div class="fill"></div>':'')+(key?`<div class="key">${key}</div>`:'')+`<img src="${iconURL(icon)}">`+(lv?`<div class="lv">${lv}</div>`:'')+links+`<div class="nm">${name}</div>`;
    b.appendChild(d)};
  const act=activeSkills();for(const k of act)mk(null,k,SK[k].name,skills[k].lvl,null,false,false,k);   // só as skills que você tem
  for(let i=act.length;i<MAXSK;i++){const d=document.createElement('div');d.className='slot dim';d.title='Vaga de skill livre (máx. '+MAXSK+')';b.appendChild(d)}   // vagas livres
  const sp=document.createElement('div');sp.className='sep';b.appendChild(sp);
  mk('flask','flask','Life Flask','','Q');
}
let miniT=0;
function updateHud(force){
  const tt=performance.now()/1000,fr=P.hp/P.maxHp,need=xpNeed(G.level);
  drawOrb($('orbL'),fr,'#e8483c','#4a0606',String(Math.ceil(Math.max(0,P.hp))),'/ '+P.maxHp,tt,fr<.3?(.3-fr)/.3*(.5+.5*Math.sin(tt*8)):0);
  drawOrb($('orbR'),G.xp/need,'#5dd0ff','#08245a','Nv '+G.level,Math.floor(G.xp/need*100)+'% XP',tt*.8,0);
  if(force||tt-miniT>.1){miniT=tt;drawMini()}
  $('time').textContent=(inArea()||(G.zone&&G.zone.type==='beach'))?fmt(G.areaT):'';
  $('kills').firstChild.textContent=fmtN(G.kills);
  $('score').textContent=(inArea()?fmtN(G.score)+' pts  ·  ':'')+fmtN(META.orbs)+' ouro';
  const cb=$('combo');cb.classList.toggle('on',G.combo>=3);
  if(G.combo>=3){cb.firstChild.textContent='x'+G.combo;cb.dataset.t=G.combo<10?1:G.combo<25?2:G.combo<50?3:G.combo<100?4:5;
    cb.querySelector('.cbar i').style.width=(clamp(G.comboT/2.4,0,1)*100)+'%'}
  const fl=$('flask');
  if(fl){fl.firstChild.style.height=P.flask+'%';fl.classList.toggle('ready',P.flask>=100)}
  touchHud();
  if(G.bossEnt&&!G.bossEnt.dead){$('bossHp').firstChild.style.width=(clamp(G.bossEnt.hp/G.bossEnt.maxHp,0,1)*100)+'%';
    $('bossCh').firstChild.style.width=(G.bossEnt.cast?clamp(1-G.bossEnt.cast.t/G.bossEnt.cast.max,0,1)*100:0)+'%'}
  if(force||G.hudT<=0){
    G.hudT=.3;
    const chip=(k,n,nm)=>`<div class="chip" title="${nm}"><img src="${iconURL(k)}"><b>${n}</b></div>`;
    const lrows=Object.keys(skills).filter(k=>Object.keys(LINKS[k]||{}).length).map(k=>`<div class="lrow" title="Gemas ligadas a ${SK[k].name}"><img src="${iconURL(k)}">`+
      Object.entries(LINKS[k]).map(([q,v])=>`<img class="s" src="${iconURL(q)}" title="${supName(q)}"><b>${v}</b>`).join('')+'</div>');
    const all=lrows.concat(Object.keys(PAS).filter(k=>pas[k]>0).map(k=>chip(k,pas[k],PAS[k].name)));
    $('sups').style.display=all.length?'flex':'none';
    $('sups').innerHTML=all.join('');
    $('buffs').innerHTML=BUFFS.filter(b=>b.max>1).map(b=>`<span style="color:${b.col}">${b.name} ${Math.ceil(b.t)}s</span>`).join('');
  }
}

