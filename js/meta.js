'use strict';
/* =====================================================================
   PLACAR (top 10). Para placar GLOBAL no GitHub Pages, preencha LB.url e
   LB.key com os dados do seu projeto Supabase (veja o README).
   Sem isso, os recordes ficam salvos no navegador do jogador.
   ===================================================================== */
const LB={url:'',key:''};
const lbLocal=()=>JSON.parse(localStorage.getItem('ws_lb')||'[]');
async function lbLoad(){
  if(LB.url){try{const r=await fetch(`${LB.url}/rest/v1/scores?select=name,score,cls,mode,time,kills,title&order=score.desc&limit=10`,{headers:{apikey:LB.key,Authorization:'Bearer '+LB.key}});
    if(r.ok)return await r.json()}catch(e){}}
  return lbLocal().sort((a,b)=>b.score-a.score).slice(0,10);
}
async function lbSave(en){
  if(LB.url){try{const r=await fetch(`${LB.url}/rest/v1/scores`,{method:'POST',headers:{apikey:LB.key,Authorization:'Bearer '+LB.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(en)});if(r.ok)return}catch(e){}}
  const l=lbLocal();l.push(en);l.sort((a,b)=>b.score-a.score);localStorage.setItem('ws_lb',JSON.stringify(l.slice(0,10)));
}
const MODEN={campaign:'Campanha',map:'Mapa',daily:'Diário',atlas:'Atlas'};
function ranksTable(list,me){
  if(!list.length)return '<p style="text-align:center;color:#8f8460">Nenhum recorde ainda. Seja o primeiro!</p>';
  return `<table class="rtab"><tr><th>#</th><th>Nome</th><th>Pontos</th><th>Classe</th><th>Modo</th><th>Tempo</th><th>Abates</th></tr>`+
    list.map((r,i)=>`<tr class="${me&&r.name===me.name&&r.score===me.score?'me':''}"><td class="pos">${i+1}</td><td class="nm">${esc(r.name)}${r.title?`<small class="ttl">${esc(r.title)}</small>`:''}</td><td class="sc">${fmtN(r.score)}</td><td>${(CLASSES[r.cls]||{name:r.cls}).name}</td><td>${MODEN[r.mode]||r.mode}</td><td>${fmt(r.time)}</td><td>${fmtN(r.kills)}</td></tr>`).join('')+'</table>';
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* =====================================================================
   EVENTOS NO MEIO DA PARTIDA: Santuário, Brecha e Caravana
   ===================================================================== */
const EV={shrines:[],breach:null,cart:null};
const SHRINES=[
  {id:'pot',name:'Santuário da Potência',buff:{dmg:.5},col:'#ff6a3a',hex:0xff6a3a,desc:'+50% de dano por 30s'},
  {id:'cel',name:'Santuário da Celeridade',buff:{move:.35,cd:.2},col:'#7aff9a',hex:0x7aff9a,desc:'+35% de movimento e +20% de velocidade por 30s'},
  {id:'for',name:'Santuário da Fortaleza',buff:{armour:.4},col:'#9fd0ff',hex:0x9fd0ff,desc:'40% menos dano recebido por 30s'},
  {id:'res',name:'Santuário da Ressonância',buff:{cd:.6},col:'#d08aff',hex:0xd08aff,desc:'+60% de velocidade das skills por 30s'}
];
function clearExtras(){
  for(const s of EV.shrines)scene.remove(s.g);EV.shrines.length=0;
  if(EV.breach){scene.remove(EV.breach.g);EV.breach=null}
  if(EV.cart){scene.remove(EV.cart.g,EV.cart.hpb.g);EV.cart=null}
  for(const a of [banners,brands,mines]){for(const o of a){if(o.g)scene.remove(o.g);if(o.m)scene.remove(o.m);if(o.ring)scene.remove(o.ring)}a.length=0}
  for(const b of blades)scene.remove(b.m);blades.length=0;
  if(auraMesh)auraMesh.visible=false;$('event').textContent='';
}
function randAround(d){const a=rnd(0,6.283);let x=P.pos.x+Math.cos(a)*d,z=P.pos.z+Math.sin(a)*d;if(SEA.on&&z<shoreZ(x)+3)z=P.pos.z+Math.abs(Math.sin(a))*d;return TERR.on?terrFree(x,z):{x,z}}
function startEvent(kind){
  if(kind==='shrine'){
    const S=pick(SHRINES),p=randAround(15),g=new THREE.Group();g.position.set(p.x,0,p.z);
    const sp=makeSpr('shrine');g.add(sp.g);const gl=glowBB(S.hex,4,.7);gl.position.set(0,2,-.6);g.add(gl);
    const fl=glowFlat(S.hex,5,.4);fl.position.y=.08;g.add(fl);const lb=nameLabel(S.name,S.col);lb.position.set(0,3.4,-1.2);lb.scale.set(4.4,.75,1);g.add(lb);
    scene.add(g);EV.shrines.push({g,S,x:p.x,z:p.z,t:45});
    milestoneText('Um santuário surgiu!',S.col,'Siga o marcador no minimapa');sfx('loot');
  }else if(kind==='breach'){
    const p=randAround(11),g=new THREE.Group();g.position.set(p.x,0,p.z);
    const fl=glowFlat(0xb03aff,9,.7);fl.position.y=.09;const ring=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:0xd08aff,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));
    ring.rotation.x=-Math.PI/2;ring.position.y=.12;ring.scale.setScalar(3.6);const core=glowBB(0xc05aff,5,.8);core.position.y=1.5;g.add(fl,ring,core);scene.add(g);
    EV.breach={g,ring,x:p.x,z:p.z,t:20,acc:0,kills:0};
    milestoneText('Uma Brecha se abriu!','#c03aff','Mate 20 criaturas da Brecha em 20s');sfx('boss');addShake(.4);
  }else{
    let a=rnd(0,6.283);if(SEA.on)a=rnd(.3,2.8);
    const CL=45;                            // distância que a caravana percorre
    if(TERR.on){const clear=b=>{for(let s=0;s<=CL+4;s+=1.5){const px=P.pos.x+Math.cos(b)*s,pz=P.pos.z+Math.sin(b)*s;for(const [ox,oz] of [[0,0],[1.4,0],[-1.4,0],[0,1.4],[0,-1.4]])if(solidAt(px+ox,pz+oz))return false}return true};   // caminho livre de pedras para a caravana
      for(let t=0;t<32&&!clear(a);t++)a=SEA.on?rnd(.3,2.8):rnd(0,6.283)}
    const ux=Math.cos(a),uz=Math.sin(a),x=P.pos.x+ux*4,z=P.pos.z+uz*4;
    const sp=makeSpr('cart');sp.g.scale.setScalar(1.15);sp.g.position.set(x,0,z);scene.add(sp.g);sp.spr.scale.x=ux>=0?1:-1;
    const hp=400*(1+G.t/300);
    EV.cart={g:sp.g,sp,x,z,ux,uz,left:CL,len:CL,hp,max:hp,hpb:mkHpBar(0x7aff9a)};
    milestoneText('Escolte a caravana!','#7aff9a','Fique perto dela: ela só anda com você junto');sfx('summon');
  }
}
function eventTick(dt){
  G.evT-=dt;
  if(G.evT<=0&&!EV.breach&&!EV.cart&&!G.bossEnt){G.evT=rnd(70,110);startEvent(pick(['shrine','breach','caravan']))}
  let txt='';
  for(let i=EV.shrines.length-1;i>=0;i--){const s=EV.shrines[i];s.t-=dt;
    if(Math.hypot(P.pos.x-s.x,P.pos.z-s.z)<2){addBuff(s.S.id,s.S.name.replace('Santuário da ',''),30,s.S.buff,s.S.col);milestoneText(s.S.name,s.S.col,s.S.desc);sfx('mile');
      burst({x:s.x,z:s.z},s.S.hex,30,8,.8,.3,1.5);unlock('shrine');scene.remove(s.g);EV.shrines.splice(i,1);continue}
    if(s.t<=0){scene.remove(s.g);EV.shrines.splice(i,1)}
  }
  const B=EV.breach;
  if(B){B.t-=dt;B.acc+=dt;B.ring.scale.setScalar(3.6+Math.sin(G.t*6)*.3);B.ring.rotation.z+=dt*2;
    if(Math.random()<dt*20)emit(PADD,B.x+rnd(-3,3),rnd(.2,2),B.z+rnd(-3,3),0,rnd(1,3),0,.7,.25,0xc05aff);
    while(B.acc>.3){B.acc-=.3;if(enemies.length<MAXMON){const e=spawnEnemy(pickType(),false);
      e.g.position.set(B.x+rnd(-3,3),0,B.z+rnd(-3,3));e.breach=true;e.xp*=2;
      if(!e.aura){e.aura=glowFlat(0xb03aff,e.r*5,.7);scene.add(e.aura)}else e.aura.material.color.setHex(0xb03aff)}}
    txt=`Brecha: ${B.kills}/20 · ${Math.ceil(B.t)}s`;
    if(B.t<=0){
      if(B.kills>=20){dropItem(rollItem(Math.random()<.2?3:2),B.x,B.z);gainOrbs(5);milestoneText('Brecha selada!','#c03aff',`${B.kills} abates · +5 Orbs e um item`);sfx('mile');unlock('breach')}
      else{toast('A Brecha se fechou.')}
      scene.remove(B.g);EV.breach=null;
    }
  }
  const C=EV.cart;
  if(C){
    const near=Math.hypot(P.pos.x-C.x,P.pos.z-C.z)<10;
    if(near&&C.left>0){const st=2.4*dt;C.x+=C.ux*st;C.z+=C.uz*st;C.left-=st;C.g.position.set(C.x,0,C.z);setSpr(C.sp,Math.floor(G.t*6)%2,0)}
    C.hpb.g.position.set(C.x,2.6,C.z-1.2);C.hpb.fill.scale.x=1.6*clamp(C.hp/C.max,0,1);
    txt=`Caravana: ${Math.round(100-C.left/C.len*100)}%`+(near?'':' · volte para perto dela!');
    if(C.hp<=0){explosion({x:C.x,z:C.z},3,0xff6a1a,.5);toast('A caravana foi destruída!');scene.remove(C.g,C.hpb.g);EV.cart=null}
    else if(C.left<=0){dropItem(rollItem(Math.random()<.3?3:2),C.x,C.z);gainOrbs(8);milestoneText('Caravana entregue!','#7aff9a','+8 Orbs e um item');sfx('mile');unlock('caravan');
      scene.remove(C.g,C.hpb.g);EV.cart=null}
  }
  const ev=$('event');if(ev.textContent!==txt)ev.textContent=txt;
}

/* =====================================================================
   CHEFES: FASE 2 (abaixo de 50% de vida)
   ===================================================================== */
const PHASE=[['Fúria de Hillock','Ele está enlouquecido!','#ff4a2a'],['O Diretor chama os guardas','Brutus convoca reforços!','#ff8a3a'],
  ['Forma de Sereia','Merveil revela sua verdadeira forma!','#40b8ff'],['Ascensão do Oversoul','O poder Vaal transborda!','#40e0d0'],['Kitava devora sua carne','Metade da sua vida foi arrancada!','#ff3a1a']];
function bossPhase2(e){
  e.phase2=true;e.speed*=1.25;e.atkCd=Math.min(e.atkCd||1,.8);const ph=e.guard?['Fúria do Guardião','O guardião está enlouquecido!','#ff4a2a']:PHASE[e.bi];
  milestoneText(ph[0],ph[2],ph[1]);screenFlash(ph[2],.4);addShake(1.1);hitStop(.25);sfx('boss');
  $('boss').classList.add('p2');$('boss').firstChild.textContent=(e.guard?'Guardião':BOSSES[e.bi])+' · Fase 2';
  burst(e.g.position,parseInt(ph[2].slice(1),16),40,10,.9,.4,2);
  if(!e.guard&&e.bi===1)spawnAdd(e,'skel',4);
  if(!e.guard&&e.bi===2){e.scl*=1.3;e.r*=1.3}
  if(!e.guard&&e.bi===4){P.hp=Math.max(1,P.hp*.6);screenFlash('#a00000',.6);POST.ab=2}
}

/* =====================================================================
   CONQUISTAS E TÍTULOS
   ===================================================================== */
META.ach=META.ach||{};META.atlas=META.atlas||{};META.title=META.title||'';
META.stats=Object.assign({kills:0,sk:{},cls:{}},META.stats||{});
const ACH=[
  {id:'k100',name:'Primeiro Sangue',desc:'100 abates numa área.',orbs:3,title:'Novato'},
  {id:'k1000',name:'Exterminador',desc:'1.000 abates numa área.',orbs:15,title:'Exterminador'},
  {id:'c100',name:'Imparável',desc:'Combo de 100 abates.',orbs:10,title:'Imparável'},
  {id:'c300',name:'Furacão de Aço',desc:'Combo de 300 abates.',orbs:25,title:'Furacão'},
  {id:'boss1',name:'Caçador de Chefes',desc:'Derrote um chefe.',orbs:5,title:'Caçador'},
  {id:'kitava',name:'Matador de Deuses',desc:'Derrote Kitava.',orbs:30,title:'Matador de Deuses'},
  {id:'pure',name:'Puro',desc:'Derrote Kitava sem usar o frasco na área.',orbs:40,title:'Puro'},
  {id:'skill1000',name:'Mestre de Ofício',desc:'1.000 abates com uma mesma skill (somando partidas).',orbs:10,title:'Mestre'},
  {id:'surv15',name:'Sobrevivente',desc:'Fique 15 minutos numa mesma área.',orbs:15,title:'Sobrevivente'},
  {id:'maps1',name:'Primeiro Mapa',desc:'Conclua um mapa do Atlas.',orbs:10,title:'Explorador'},
  {id:'cp1',name:'Marco de Wraeclast',desc:'Ative um checkpoint.',orbs:5,title:'Viajante'},
  {id:'maps5',name:'Cartógrafo',desc:'Conclua 5 mapas do Atlas.',orbs:20,title:'Cartógrafo'},
  {id:'mapsall',name:'Senhor do Atlas',desc:'Conclua todos os mapas do Atlas.',orbs:60,title:'Senhor do Atlas'},
  {id:'unique',name:'Afortunado',desc:'Encontre um item único.',orbs:8,title:'Afortunado'},
  {id:'alch',name:'Artesão',desc:'Transforme um item em raro com Orb of Alchemy.',orbs:5,title:'Artesão'},
  {id:'breach',name:'Selador de Brechas',desc:'Feche uma Brecha com sucesso.',orbs:10,title:'Selador'},
  {id:'caravan',name:'Guardião da Estrada',desc:'Escolte uma caravana até o fim.',orbs:10,title:'Guardião'},
  {id:'shrine',name:'Devoto',desc:'Ative um santuário.',orbs:3,title:'Devoto'},
  {id:'asc',name:'Ascendido',desc:'Escolha uma ascendência.',orbs:5,title:'Ascendido'},
  {id:'allcls',name:'Versátil',desc:'Jogue com as 6 classes.',orbs:20,title:'Versátil'}
];
function unlock(id){
  if(META.ach[id])return;const a=ACH.find(x=>x.id===id);if(!a)return;
  META.ach[id]=true;gainOrbs(a.orbs);
  const el=$('achpop');el.innerHTML=`<img src="${iconURL('ach')}"><div><b>Conquista: ${a.name}</b><span>+${a.orbs} Orbs · título "${a.title}"</span></div>`;
  restartAnim(el,'on');sfx('loot');
}
function renderAch(){
  $('achHead').innerHTML=`<span>Título atual: <b>${META.title||'nenhum'}</b> (clique numa conquista desbloqueada para usar o título)</span><span class="ao"><img src="${iconURL('orb')}"> ${META.orbs} Orbs</span>`;
  $('achList').innerHTML=ACH.map(a=>{const ok=META.ach[a.id];return `<div class="achc${ok?' ok':''}${META.title===a.title&&ok?' sel':''}" data-id="${a.id}">
    <img src="${iconURL('ach')}"><div><b>${a.name}</b><span>${a.desc}</span><i>+${a.orbs} Orbs · título "${a.title}"</i></div></div>`}).join('');
  for(const el of $('achList').children)el.onclick=()=>{const a=ACH.find(x=>x.id===el.dataset.id);if(!META.ach[a.id])return;META.title=META.title===a.title?'':a.title;saveMeta();renderAch()};
}

/* =====================================================================
   ATLAS DE MAPAS
   ===================================================================== */
const MAPS=[
  {id:'m1',name:'Costa Sangrenta',biome:0,boss:0,tier:1,x:8,y:72,mods:[],req:[]},
  {id:'m2',name:'Destroços do Naufrágio',biome:0,boss:1,tier:1,x:24,y:86,mods:['fast'],req:['m1']},
  {id:'m3',name:'Ilha da Maré',biome:1,boss:2,tier:1,x:24,y:56,mods:['horde'],req:['m1']},
  {id:'m4',name:'Gruta das Sereias',biome:1,boss:2,tier:2,x:40,y:42,mods:['hp','elite'],req:['m3']},
  {id:'m5',name:'Prisão Superior',biome:2,boss:1,tier:2,x:42,y:80,mods:['noregen'],req:['m2']},
  {id:'m6',name:'Fosso dos Condenados',biome:2,boss:0,tier:2,x:58,y:68,mods:['fast','horde'],req:['m5']},
  {id:'m7',name:'Templo Vaal',biome:3,boss:3,tier:3,x:58,y:30,mods:['elite','boss'],req:['m4','m6']},
  {id:'m8',name:'Câmara do Oversoul',biome:3,boss:3,tier:3,x:74,y:18,mods:['hp','glass'],req:['m7']},
  {id:'m9',name:'Ruínas de Lava',biome:4,boss:4,tier:3,x:74,y:60,mods:['fast','hp'],req:['m6']},
  {id:'m10',name:'Coração de Kitava',biome:4,boss:4,tier:4,x:88,y:36,mods:['horde','elite','boss'],req:['m8','m9']},
  {id:'m11',name:'Abismo Esquecido',biome:2,boss:4,tier:4,x:90,y:76,mods:['glass','noregen','fast'],req:['m9']},
  {id:'m12',name:'Trono de Wraeclast',biome:4,boss:4,tier:4,x:96,y:56,mods:['hp','horde','elite','boss','fast'],req:['m10','m11'],reqAll:true}
];
const mapOpen=m=>!m.req.length||(m.reqAll?m.req.every(r=>META.atlas[r]):m.req.some(r=>META.atlas[r]));
const curMap=()=>RUN.mode==='atlas'?MAPS.find(m=>m.id===RUN.map):null;
/* Orbs no chão: moeda da árvore de passivas e do crafting (salva ao pegar) */
function dropOrbs(x,z,n){
  for(let i=0;i<Math.min(n,6);i++){const v=i===0?n-Math.min(n,6)+1:1,m=new THREE.Mesh(octG,new THREE.MeshBasicMaterial({color:0xffc040}));
    m.scale.setScalar(.34);m.position.set(x+rnd(-1.2,1.2),.5,z+rnd(-1.2,1.2));const glow=glowFlat(0xffc040,1.5,.9);glow.position.set(m.position.x,.08,m.position.z);
    scene.add(m,glow);gems.push({mesh:m,glow,v,col:0xffc040,ph:rnd(0,6),orb:true})}
}
/* =====================================================================
   MENU DE UM ITEM (botão direito, ou toque no celular): equipar, guardar ou vender
   ===================================================================== */
function openCtx(it,where,idx,x,y){
  const c=$('ctx');hideTip();
  const act=where==='bag'?'Equipar':'Guardar na mochila',v=itemValue(it),town=G.zone&&(G.zone.type==='town');
  const cur=where==='bag'?INV.eq[eqSlotFor(it)]:null;
  const head=TOUCH.on?`<div style="text-align:center;font-size:12px;margin-bottom:6px">${itemBody(it)}${cur?'<div class="tcmp" style="margin-top:6px;color:#8f8460;font-size:10px">EQUIPADO AGORA:</div>'+itemBody(cur):''}</div>`:`<div class="ch c${it.rar}">${it.name}</div>`;
  c.innerHTML=head+`<button data-a="use">${act}</button><button data-a="dis" class="red">Vender (+${v} ouro)</button>`+
    `<div class="cf">${town?'Use a bancada de crafting para aplicar orbs.':'Orbs de crafting são usados na bancada da cidade.'}</div>`;
  c.style.display='block';c.style.left=Math.max(4,Math.min(innerWidth-c.offsetWidth-8,x-c.offsetWidth-10))+'px';c.style.top=Math.max(4,Math.min(innerHeight-c.offsetHeight-8,y))+'px';
  for(const b of c.querySelectorAll('button'))b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();const a=b.dataset.a;c.style.display='none';
    if(a==='use'){if(where==='bag')equipFromBag(idx);else unequip(idx);renderInv()}
    else if(a==='dis'){sellItem(it);if(where==='bag')INV.bag.splice(idx,1);else INV.eq[idx]=null;recalcItems();recalc();renderInv()}};
}
addEventListener('pointerdown',e=>{const c=$('ctx');if(c.style.display==='block'&&!c.contains(e.target))c.style.display='none'});

/* =====================================================================
   ESCOLHA DE ASCENDÊNCIA (nível 20) E LIGAÇÃO DE GEMAS
   ===================================================================== */
function openAscend(){
  G.state='levelup';G.ascOffered=true;const opts=ASC[RUN.cls],el=$('cards');el.innerHTML='';
  $('levelup').querySelector('h1').textContent='Ascendência';
  opts.forEach((a,i)=>{const d=document.createElement('div');d.className='card asc';
    d.innerHTML=`<img class="pi" src="${iconURL('ach')}"><div class="tp">Ascendência · ${CLASSES[RUN.cls].name}</div><div class="nm">${a.name}</div><div class="ds">${a.desc}</div><div class="k">[${i+1}]</div>`;
    d.onclick=()=>pickAscend(i);el.appendChild(d)});
  curCards=opts.map(a=>({kind:'asc',key:a.id}));
  $('levelup').classList.add('on');sfx('mile');
}
function pickAscend(i){
  const a=ASC[RUN.cls][i];G.asc=a.id;recalc();P.hp=P.maxHp;
  $('levelup').classList.remove('on');$('levelup').querySelector('h1').textContent='Level up!';
  milestoneText(a.name,'#ffd36a','Ascendência escolhida');screenFlash('#ffd36a',.4);addShake(.6);unlock('asc');
  G.state='play';buildBottom();if(G.pending>0)openLevelUp();
}
function openLinkChooser(s){
  const el=$('cards');el.innerHTML='';$('levelup').querySelector('h1').textContent='Ligar gema: '+supName(s);
  const ks=Object.keys(skills).filter(k=>canLink(s,k));
  curCards=ks.map(k=>({kind:'link',key:k,sup:s}));
  ks.forEach((k,i)=>{const d=document.createElement('div');d.className='card link';
    const ls=Object.entries(LINKS[k]).map(([q,v])=>`<img src="${iconURL(q)}" title="${supName(q)} ${v}"><b>${v}</b>`).join('');
    d.innerHTML=`<img class="pi" src="${iconURL(k)}"><div class="tp">Soquetes ${usedSockets(k)}/${sockets(k)}</div><div class="nm">${SK[k].name}</div>
      <div class="ds">${rawL(s,k)?`Sobe ${supName(s)} para o nível ${rawL(s,k)+1} nesta skill.`:`Liga ${supName(s)} a esta skill.`}<div class="lk">${ls||'<i>sem gemas ligadas</i>'}</div></div><div class="k">[${i+1}]</div>`;
    d.onclick=()=>pickCard(i);el.appendChild(d)});
}

/* =====================================================================
   CONTROLE (gamepad) E TOQUE (celular)
   ===================================================================== */
const GP={mx:0,mz:0,rx:0,ry:0,prev:[],fi:-1,rep:0,map:false,ov:null};
const TOUCH={mx:0,mz:0,id:null,ox:0,oy:0,map:false,on:IS_TOUCH};
function visibleOverlay(){
  if(CFGUI.open)return $('cfg');
  for(const id of ['tp','levelup','tree','newrun','ranks','achv','over','pause','menu'])if($(id).classList.contains('on'))return $(id);
  return null;
}
function focusables(ov){return [...ov.querySelectorAll('.card,.ccard,.icell:not(.flk),.cbtn:not(:disabled),.ar .btn,.orow .btn,.q .btn,#atGo,.anode.open,.anode.done,.tnode.can,.achc.ok,#nameIn,.btn,input[type=checkbox],input[type=range],select')].filter(e=>e.offsetParent!==null)}
function setFocus(list,i){for(const e of document.querySelectorAll('.gpf'))e.classList.remove('gpf');GP.fi=(i+list.length)%list.length;const el=list[GP.fi];if(el){el.classList.add('gpf');el.scrollIntoView({block:'nearest'})}}
function padTick(dt){
  const pads=navigator.getGamepads?navigator.getGamepads():[];let gp=null;for(const p of pads)if(p&&p.connected){gp=p;break}
  if(!gp){GP.mx=GP.mz=GP.rx=GP.ry=0;GP.map=false;return}
  const ax=gp.axes[0]||0,ay=gp.axes[1]||0,mag=Math.hypot(ax,ay),b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed),dn=i=>b(i)&&!GP.prev[i];
  const ov=visibleOverlay();
  if(ov){
    GP.mx=GP.mz=0;GP.map=false;
    const list=focusables(ov);if(ov!==GP.ov){GP.ov=ov;GP.fi=-1}
    const dir=(b(12)||b(14)||ay<-.6||ax<-.6)?-1:(b(13)||b(15)||ay>.6||ax>.6)?1:0;
    GP.rep-=dt;
    if(dir&&GP.rep<=0&&list.length){GP.rep=GP.held?.14:.32;GP.held=true;setFocus(list,GP.fi<0?0:GP.fi+dir)}
    if(!dir){GP.held=false;GP.rep=0}
    if(dn(0)&&list.length){const el=list[Math.max(0,GP.fi)];
      if(el.tagName==='SELECT'){el.selectedIndex=(el.selectedIndex+1)%el.options.length;el.dispatchEvent(new Event('input'))}
      else if(el.type==='range'){el.value=(+el.value+10)%110;el.dispatchEvent(new Event('input'))}
      else if(el.id==='nameIn')submitName();else if(el.classList.contains('icell'))el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}));else el.click()}
    if(dn(1)){if(ov.id==='tp')closeTP();else if(ov.id==='cfg')closeCfg();else if(ov.id==='tree')closeTree();else if(ov.id==='newrun')$('nrBack').click();else if(ov.id==='ranks')$('ranksBack').click();
      else if(ov.id==='achv')$('achBack').click();else if(ov.id==='pause')togglePause();else if(ov.id==='over')$('toMenu').click()}
    if(dn(9)&&ov.id==='pause')togglePause();
  }else{
    GP.ov=null;for(const e of document.querySelectorAll('.gpf'))e.classList.remove('gpf');
    GP.mx=mag>.22?ax:0;GP.mz=mag>.22?ay:0;GP.map=b(4);GP.rx=gp.axes[2]||0;GP.ry=gp.axes[3]||0;
    if(dn(2))useFlask();if(dn(0)||dn(3))doInteract();if(dn(9))togglePause();
    if(dn(5)&&G.state==='play')toggleInv();
    if(TREE_ON&&dn(8)&&G.state==='play'){togglePause();openTree('pause')}
  }
  GP.prev=gp.buttons.map(x=>x.pressed);
}
function toggleFull(){
  const d=document,el=d.documentElement;
  if(!d.fullscreenElement&&!d.webkitFullscreenElement){
    const p=(el.requestFullscreen||el.webkitRequestFullscreen||(()=>Promise.reject())).call(el,{navigationUI:'hide'});
    Promise.resolve(p).then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>toast('Seu navegador não permite tela cheia aqui. No iPhone, use "Adicionar à Tela de Início".'));
  }else (d.exitFullscreen||d.webkitExitFullscreen).call(d);
}
const zoomBy=v=>{zoom=clamp(zoom+v,ZMIN,ZMAX)};
function setupTouch(){
  $('fullBtn').onclick=toggleFull;$('fullBtn2').onclick=toggleFull;
  $('invClose').onclick=()=>{if($('inv').classList.contains('on'))toggleInv()};
  if(!TOUCH.on)return;document.body.classList.add('touch');
  if(innerHeight>innerWidth)zoom=1.25;   // em pé: câmera um pouco mais longe para ver mais
  else if(innerHeight<520)zoom=.85;      // deitado em tela baixa: um pouco mais perto
  $('tFlask').innerHTML=`<img src="${iconURL('flask')}">`;
  $('tMap').insertAdjacentHTML('afterbegin',`<img src="${iconURL('atlas')}">`);$('tInv').insertAdjacentHTML('afterbegin',`<img src="${iconURL('i_armour')}">`);
  const zone=$('tzone'),base=$('tjoy'),knob=$('tknob');
  // joystick: aparece onde o dedo encosta, na metade esquerda da tela
  zone.addEventListener('pointerdown',e=>{if(TOUCH.id!==null||G.state!=='play'||PINCH.on)return;TOUCH.id=e.pointerId;TOUCH.ox=e.clientX;TOUCH.oy=e.clientY;
    base.style.left=e.clientX+'px';base.style.top=e.clientY+'px';base.classList.add('on');knob.style.transform='translate(-50%,-50%)';try{zone.setPointerCapture(e.pointerId)}catch(_){}});
  zone.addEventListener('pointermove',e=>{if(e.pointerId!==TOUCH.id)return;let dx=e.clientX-TOUCH.ox,dy=e.clientY-TOUCH.oy;const d=Math.hypot(dx,dy),R=56;
    if(d>R){TOUCH.ox+=dx-dx*R/d;TOUCH.oy+=dy-dy*R/d;base.style.left=TOUCH.ox+'px';base.style.top=TOUCH.oy+'px';dx*=R/d;dy*=R/d}   // a base segue o dedo
    TOUCH.mx=dx/R;TOUCH.mz=dy/R;knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`});
  const end=e=>{if(e.pointerId!==TOUCH.id)return;TOUCH.id=null;TOUCH.mx=TOUCH.mz=0;base.classList.remove('on')};
  zone.addEventListener('pointerup',end);zone.addEventListener('pointercancel',end);
  const tap=(id,fn)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn()});
  tap('tFlask',useFlask);tap('tAct',doInteract);
  tap('tPause',()=>{if(G.state==='play'){if($('inv').classList.contains('on'))toggleInv();togglePause()}});
  tap('tInv',()=>{if(G.state==='play'){TOUCH.map=false;toggleInv()}});
  tap('tMap',()=>{if(G.state==='play')TOUCH.map=!TOUCH.map});      // toque abre, toque de novo fecha
  tap('tZin',()=>zoomBy(-.12));tap('tZout',()=>zoomBy(.12));
  $('bigmap').style.pointerEvents='none';
  // pinça com dois dedos = zoom
  addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;PINCH.p.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(PINCH.p.size===2&&G.state==='play'){const [a,b]=[...PINCH.p.values()];PINCH.d0=Math.hypot(a.x-b.x,a.y-b.y);PINCH.z0=zoom;PINCH.on=true;
      TOUCH.id=null;TOUCH.mx=TOUCH.mz=0;base.classList.remove('on')}},true);
  addEventListener('pointermove',e=>{if(!PINCH.p.has(e.pointerId))return;PINCH.p.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(PINCH.on&&PINCH.p.size>=2){const [a,b]=[...PINCH.p.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(PINCH.d0>10)zoom=clamp(PINCH.z0*PINCH.d0/d,ZMIN,ZMAX)}},true);
  const up=e=>{PINCH.p.delete(e.pointerId);if(PINCH.p.size<2)PINCH.on=false};
  addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
  addEventListener('contextmenu',e=>e.preventDefault());
}
const PINCH={p:new Map(),d0:0,z0:1,on:false};
function touchHud(){
  if(!TOUCH.on)return;
  const f=$('tFlask');f.style.setProperty('--p',P.flask);
  f.classList.toggle('ready',P.flask>=100);
  $('tMap').style.borderColor=TOUCH.map?'#7fe8ff':'';
}

/* =====================================================================
   ZONAS: praia inicial, cidade, 15 áreas (5 atos × 3) e mapas do Atlas
   ===================================================================== */
const ETN={zombie:'Zumbi Podre',skel:'Esqueleto',drowned:'Afogado',crab:'Caranguejo Gigante',goat:'Goatman',seawitch:'Sea Witch',archer:'Arqueiro Maldito',rhoa:'Rhoa',spirit:'Espírito Vaal',demon:'Cria de Kitava',golem:'Golem de Lava'};
const ACTBOSS=[0,2,1,3,4];   // chefe de cada ato (índice em BOSS_SK): Hillock, Merveil, Brutus, Vaal Oversoul, Kitava
const ROMANN=['I','II','III','IV','V'];
const AREAS=[];
{
  const A=[
    ['Ato I — Costa de Wraeclast',0,[['Praia Sangrenta',1],['Baía dos Afogados',2],['Penhasco do Naufrágio',3]]],
    ['Ato II — Ilha da Maré',1,[['Charco Salgado',5],['Selva Encharcada',7],['Gruta das Sereias',9]]],
    ['Ato III — Prisão Superior',2,[['Pátio da Prisão',11],['Galerias Sombrias',13],['Sala do Diretor',15]]],
    ['Ato IV — Templo Vaal',3,[['Ruínas Vaal',17],['Corredor dos Obeliscos',19],['Câmara do Oversoul',21]]],
    ['Ato V — Domínio de Kitava',4,[['Planícies de Cinzas',23],['Rio de Lava',25],['Trono de Kitava',27]]]];
  A.forEach((a,ai)=>a[2].forEach((r,ri)=>AREAS.push({id:'a'+(ai+1)+'_'+(ri+1),idx:AREAS.length,act:ai,actName:a[0],biome:a[1],name:r[0],level:r[1],final:ri===2})));
}
const areaZone=a=>({type:'area',id:a.id,idx:a.idx,name:a.name,level:a.level,act:a.act,biome:a.biome,final:a.final});
const atlasZone=m=>({type:'atlas',id:m.id,name:m.name,level:29+8*(m.tier-1),act:m.biome,biome:m.biome,tier:m.tier,final:true,boss:m.boss});
const TOWN_ZONE={type:'town',id:'town',name:'Cidade de Wraeclast',level:1,act:0,biome:5};
const BEACH_ZONE={type:'beach',id:'beach',name:'Costa de Wraeclast (chegada)',level:1,act:0,biome:0};
const MS=l=>Math.pow(1.11,l-1);                   // multiplicador de vida por nível do monstro
const zoneLevel=()=>(G.zone&&G.zone.level)||1;
const inArea=()=>!!G.zone&&(G.zone.type==='area'||G.zone.type==='atlas');
/* pressão: quanto mais tempo na área, mais fortes e numerosos os monstros (a XP por monstro não muda) */
function pressure(){const t=G.areaT/60;let p=1+.32*t+.035*t*t;if(G.surge){const s=G.surgeT/60;p+=.5*s+.12*s*s}return p}
const DENS=4,MAXMON=600;   // densidade: 4x mais monstros que o original; limite de monstros vivos ao mesmo tempo
function spawnRate(){const t=G.areaT/60;let r=.9+.55*t;if(G.bossEnt)r*=.35;if(G.surge)r*=1+G.surgeT/45;return r*DENS*(hasMod('horde')?1.5:1)}
function aliveCap(){return Math.min(MAXMON,(70+G.areaT*.9+(G.surge?G.surgeT*1.2:0))*DENS*(hasMod('horde')?1.3:1))}

