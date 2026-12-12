'use strict';
/* ---------- game state ---------- */
/* =====================================================================
   CLASSES, SKILLS, GEMAS E PASSIVAS
   ===================================================================== */
const CLASSES={
  witch:{name:'Witch',sprite:'witch',hp:100,spd:7,skills:['fireball','arc','nova','zombie','spark','icespear'],start:'fireball',
    desc:'Magias elementais e lacaios. Frágil, mas com muito dano em área.'},
  marauder:{name:'Marauder',sprite:'marauder',hp:150,spd:6.5,skills:['cleave','slam','cry','totem'],start:'cleave',
    desc:'Corpo a corpo. Muita vida e golpes que esmagam multidões.'},
  ranger:{name:'Ranger',sprite:'ranger',hp:90,spd:7.8,skills:['split','rain','trap','tornado'],start:'split',
    desc:'Arco e armadilhas. Rápida, ataca de longe e perfura inimigos.'},
  duelist:{name:'Duelist',sprite:'duelist',hp:120,spd:7.4,skills:['lacerate','cyclone','leap','banner'],start:'lacerate',
    desc:'Espadachim ágil. Cortes que sangram, giros e saltos no meio da horda.'},
  templar:{name:'Templar',sprite:'templar',hp:130,spd:6.6,skills:['smite','brand','conpath','htotem'],start:'smite',
    desc:'Guerreiro sagrado. Raios divinos, marcas e chão consagrado que cura.'},
  shadow:{name:'Shadow',sprite:'shadow',hp:85,spd:8,skills:['vortex','mine','caustic','knives'],start:'knives',
    desc:'Assassino furtivo. Lâminas giratórias, minas em cadeia e veneno.'}
};
const SK={
  fireball:{name:'Fireball',desc:'Projéteis que explodem e causam Burning.',evo:{sup:'multi',name:'Vaal Fireball',desc:'Bolas maiores e, a cada 3 lançamentos, um anel de 10 bolas de fogo.'}},
  arc:{name:'Arc',desc:'Raio que salta entre inimigos e causa Shock (+30% de dano recebido).',evo:{sup:'crit',name:'Vaal Arc',desc:'+5 saltos e +50% de dano.'}},
  nova:{name:'Frost Nova',desc:'Onda de gelo ao seu redor: Chill e Frozen. Fogo em inimigo congelado = Shatter (+50%).',evo:{sup:'area',name:'Vaal Cold Snap',desc:'+50% de dano e deixa gelo no chão que congela quem pisa.'}},
  zombie:{name:'Raise Zombie',desc:'Zumbis aliados que ficam perto de você e atacam inimigos.',evo:{sup:'minion',name:'Vaal Summon Skeletons',desc:'+4 esqueletos guerreiros e +50% de dano dos lacaios.'}},
  spark:{name:'Spark',desc:'Faíscas que correm erraticamente, perfuram e podem dar Shock.',evo:{sup:'multi',name:'Vaal Spark',desc:'+6 faíscas que duram o dobro.'}},
  icespear:{name:'Ice Spear',desc:'Lança de gelo veloz que perfura 2 inimigos e congela.',evo:{sup:'crit',name:'Vaal Ice Spear',desc:'Perfura todos e cada acerto explode em estilhaços.'}},
  cleave:{name:'Cleave',desc:'Golpe de machado em arco à sua frente.',evo:{sup:'area',name:'Vaal Cleave',desc:'Golpe em 360° com +50% de dano.'}},
  slam:{name:'Ground Slam',desc:'Fissura em linha que esmaga e retarda inimigos.',evo:{sup:'multi',name:'Vaal Ground Slam',desc:'Três fissuras em leque.'}},
  cry:{name:'Infernal Cry',desc:'Grito que queima e retarda tudo ao redor.',evo:{sup:'focus',name:'Vaal Infernal Cry',desc:'Raio 60% maior e inimigos atingidos explodem ao morrer.'}},
  totem:{name:'Ancestral Warchief',desc:'Totem ancestral que golpeia inimigos próximos.',evo:{sup:'minion',name:'Vaal Ancestral Warchief',desc:'Dois totens maiores e +50% de dano.'}},
  split:{name:'Split Arrow',desc:'Leque de flechas que perfuram.',evo:{sup:'multi',name:'Vaal Split Arrow',desc:'+4 flechas com perfuração extra.'}},
  rain:{name:'Rain of Arrows',desc:'Chuva de flechas sobre os inimigos.',evo:{sup:'area',name:'Vaal Rain of Arrows',desc:'O dobro de flechas por chuva.'}},
  trap:{name:'Explosive Trap',desc:'Armadilhas que explodem quando um inimigo pisa.',evo:{sup:'cast',name:'Vaal Explosive Trap',desc:'Cada explosão gera mais 3 explosões em volta.'}},
  tornado:{name:'Tornado Shot',desc:'Flecha que se divide em 4 ao acertar.',evo:{sup:'crit',name:'Vaal Tornado Shot',desc:'Divide em 6 flechas que também se dividem.'}},
  lacerate:{name:'Lacerate',desc:'Dois cortes cruzados à frente que causam sangramento.',evo:{sup:'area',name:'Vaal Lacerate',desc:'Cortes em 360° e sangramento 2x mais forte.'}},
  cyclone:{name:'Cyclone',desc:'Gira sem parar, cortando tudo ao seu redor.',evo:{sup:'multi',name:'Vaal Cyclone',desc:'Raio 50% maior e puxa os inimigos para perto.'}},
  leap:{name:'Leap Slam',desc:'Salta sobre o grupo mais próximo e esmaga ao cair. Fica invulnerável no ar.',evo:{sup:'cast',name:'Vaal Leap Slam',desc:'Salta duas vezes seguidas.'}},
  banner:{name:'War Banner',desc:'Finca um estandarte: +30% de dano perto dele e inimigos ficam lentos.',evo:{sup:'focus',name:'Vaal War Banner',desc:'+60% de dano e o estandarte fere os inimigos em volta.'}},
  smite:{name:'Smite',desc:'Golpe sagrado que também derruba um raio num inimigo próximo.',evo:{sup:'crit',name:'Vaal Smite',desc:'Três raios por golpe.'}},
  brand:{name:'Storm Brand',desc:'Marca que gruda num inimigo e solta raios em volta. Pula ao hospedeiro morrer.',evo:{sup:'multi',name:'Vaal Storm Brand',desc:'+2 marcas e cada uma atinge mais inimigos.'}},
  conpath:{name:'Consecrated Path',desc:'Linha de chão sagrado que fere inimigos e cura você.',evo:{sup:'area',name:'Vaal Consecrated Path',desc:'Três linhas, mais largas e fortes.'}},
  htotem:{name:'Holy Flame Totem',desc:'Totem que dispara chamas sagradas nos inimigos.',evo:{sup:'minion',name:'Vaal Holy Flame Totem',desc:'+1 totem e +50% de dano.'}},
  vortex:{name:'Blade Vortex',desc:'Lâminas giram ao seu redor. Cada lançamento soma uma lâmina.',evo:{sup:'crit',name:'Vaal Blade Vortex',desc:'Até 16 lâminas e +50% de dano.'}},
  mine:{name:'Pyroclast Mine',desc:'Joga minas que explodem perto de inimigos, em cadeia.',evo:{sup:'minion',name:'Vaal Pyroclast Mine',desc:'Joga 3 minas por vez e +50% de dano.'}},
  caustic:{name:'Caustic Arrow',desc:'Flecha que deixa uma nuvem de veneno no chão.',evo:{sup:'area',name:'Vaal Caustic Arrow',desc:'Nuvem 60% maior que dura mais.'}},
  knives:{name:'Ethereal Knives',desc:'Explosão de facas em todas as direções.',evo:{sup:'multi',name:'Vaal Ethereal Knives',desc:'Duas ondas com o dobro de facas.'}}
};
const SUP={
  focus:{name:'Elemental Focus',desc:'+30% de dano de todas as skills.'},
  cast:{name:'Faster Casting',desc:'+15% de velocidade de ataque e conjuração.'},
  area:{name:'Increased Area of Effect',desc:'+20% de área. Também aumenta o alcance de golpes, zumbis e totens.'},
  multi:{name:'Greater Multiple Projectiles',desc:'+1 projétil, salto ou flecha.'},
  minion:{name:'Minion Damage',desc:'+30% de dano de lacaios, totens e armadilhas, e +1 lacaio.'},
  crit:{name:'Increased Critical Strikes',desc:'+10% de chance de crítico.'}
};
function supName(k){return SUP[k].name}   // as mesmas gemas de suporte, com os mesmos nomes, para todas as classes
const MAXSK=4;   // no máximo 4 skills ativas por personagem (todas as skills podem aparecer para qualquer classe)
const activeSkills=()=>Object.keys(skills).filter(k=>skills[k].lvl>0);
const PAS={
  life:{name:'Constituição',desc:'+25 de vida máxima e cura 25.'},
  regen:{name:'Regeneração',desc:'+1 de vida por segundo.'},
  move:{name:'Passos Ágeis',desc:'+7% de velocidade de movimento.'},
  magnet:{name:'Coletor',desc:'+40% de raio de coleta de XP e itens.'},
  armour:{name:'Pele de Ferro',desc:'5% menos dano recebido.'}
};
ICONS.armour=ICONS.i_armour;

let G,P,skills,sup,pas,enemies,projs,gems,fxs,minions,slams,keys={};
let zoom=1,numCount=0;
let RUN={cls:'witch',mode:'area',mods:[],area:null,map:null};

/* ---------- dados salvos: conta (ouro, baú, conquistas...) e personagens ---------- */
const META=Object.assign({orbs:0,nodes:{start:true}},JSON.parse(localStorage.getItem('ws_meta')||'{}'));
META.chars=META.chars||{};
META.stash=META.stash||[];while(META.stash.length<60)META.stash.push(null);
META.cur=Object.assign({trans:0,alch:0,chaos:0,exalt:0,div:0},META.cur||{});
function saveMeta(){localStorage.setItem('ws_meta',JSON.stringify(META))}
/* orbs = OURO (moeda da cidade); cur = orbs de crafting (Transmutation, Alchemy, Chaos, Exalted, Divine) */
const TREE=[
  {id:'start',x:50,y:50,cost:0,req:[],name:'Exilado',desc:'Ponto de partida.'},
  {id:'l1',x:38,y:50,cost:3,req:['start'],k:'life',v:15,name:'+15 de vida'},
  {id:'l2',x:28,y:40,cost:5,req:['l1'],k:'regen',v:1,name:'+1 de vida por segundo'},
  {id:'l3',x:28,y:60,cost:8,req:['l1'],k:'life',v:25,name:'+25 de vida'},
  {id:'l4',x:17,y:50,cost:12,req:['l2','l3'],k:'armour',v:6,name:'6% menos dano recebido'},
  {id:'k_blood',x:6,y:50,cost:20,req:['l4'],key:1,name:'Sede de Sangue',desc:'Cada abate cura 1 de vida.'},
  {id:'d1',x:50,y:37,cost:3,req:['start'],k:'dmg',v:8,name:'+8% de dano'},
  {id:'d2',x:41,y:26,cost:5,req:['d1'],k:'crit',v:3,name:'+3% de chance de crítico'},
  {id:'d3',x:59,y:26,cost:8,req:['d1'],k:'dmg',v:12,name:'+12% de dano'},
  {id:'d4',x:50,y:15,cost:12,req:['d2','d3'],k:'spd',v:8,name:'+8% de velocidade de ataque e conjuração'},
  {id:'k_power',x:50,y:4,cost:20,req:['d4'],key:1,name:'Poder Bruto',desc:'+30% de dano, mas 15% menos vida.'},
  {id:'u1',x:62,y:50,cost:3,req:['start'],k:'move',v:5,name:'+5% de velocidade de movimento'},
  {id:'u2',x:72,y:40,cost:5,req:['u1'],k:'magnet',v:25,name:'+25% de raio de coleta'},
  {id:'u3',x:72,y:60,cost:8,req:['u1'],k:'xp',v:10,name:'+10% de experiência'},
  {id:'u4',x:83,y:50,cost:12,req:['u2','u3'],k:'area',v:10,name:'+10% de área'},
  {id:'k_fortune',x:94,y:50,cost:20,req:['u4'],key:1,name:'Fortuna',desc:'+60% de chance de encontrar itens.'},
  {id:'s1',x:50,y:63,cost:3,req:['start'],k:'flask',v:25,name:'Frasco recarrega 25% mais rápido'},
  {id:'s2',x:41,y:74,cost:5,req:['s1'],k:'minion',v:15,name:'+15% de dano de lacaios, totens e armadilhas'},
  {id:'s4',x:50,y:85,cost:14,req:['s2'],k:'proj',v:1,name:'+1 projétil'},
  {id:'k_rebirth',x:50,y:96,cost:24,req:['s4'],key:1,name:'Segunda Chance',desc:'Uma vez por partida, ao morrer, volta com metade da vida.'}
];
const TREE_ON=false;   // árvore de passivas desativada por enquanto: mude para true para religar (os nós já comprados ficam guardados)
const nodeOn=id=>TREE_ON&&!!META.nodes[id];
function metaStat(k){if(!TREE_ON)return 0;let v=0;for(const n of TREE)if(n.k===k&&META.nodes[n.id])v+=n.v;return v}

/* ---------- modificadores de mapa (Atlas) ---------- */
const MAPMODS=[
  {k:'fast',name:'Monstros 25% mais rápidos',b:.2},
  {k:'hp',name:'Monstros com +50% de vida',b:.25},
  {k:'noregen',name:'Sem regeneração de vida',b:.2},
  {k:'horde',name:'+50% de monstros',b:.3},
  {k:'elite',name:'Mágicos e raros 3x mais comuns',b:.2},
  {k:'glass',name:'40% menos vida máxima',b:.35},
  {k:'boss',name:'Chefes com o dobro de vida',b:.2}
];
const hasMod=k=>RUN.mods.includes(k);
function scoreMult(){const m=RUN.mode==='atlas'&&MAPS.find(q=>q.id===RUN.map);return 1+RUN.mods.reduce((s,k)=>s+((MAPMODS.find(q=>q.k===k)||{b:0}).b),0)+(m?.25*m.tier:0)}

/* =====================================================================
   ITENS: 10 espaços, bases com atributo próprio (item Normal vale algo), nível do item
   ===================================================================== */
const SLOTS=['weapon','offhand','helmet','armour','gloves','boots','belt','amulet','ring','ring2'];
const TYPES=['weapon','offhand','helmet','armour','gloves','boots','belt','amulet','ring'];
const SLOTN={weapon:'Arma',offhand:'Mão secundária',helmet:'Elmo',armour:'Armadura',gloves:'Luvas',boots:'Botas',belt:'Cinto',amulet:'Amuleto',ring:'Anel',ring2:'Anel'};
const WB={witch:['Cajado de Teixo','Cajado Serpentino','Cajado Ancestral'],marauder:['Machado de Pedra','Machado de Guerra','Malho Brutal'],ranger:['Arco Curto','Arco Longo','Arco de Osso'],
  duelist:['Espada Curta','Sabre de Corsário','Lâmina Gêmea'],templar:['Maça de Ferro','Cetro Sagrado','Martelo Templário'],shadow:['Adaga Sombria','Garra de Ladrão','Kris Envenenado']};
const OB={witch:['Tomo Antigo','Grimório','Orbe de Foco'],marauder:['Escudo de Madeira','Escudo de Ferro','Baluarte'],ranger:['Aljava de Couro','Aljava Longa','Aljava de Caçador'],
  duelist:['Broquel','Escudo Redondo','Escudo de Aço'],templar:['Escudo Sagrado','Égide','Baluarte Divino'],shadow:['Adaga Auxiliar','Lâmina Sombria','Estilete']};
const BASEN={helmet:['Capuz de Couro','Elmo de Ferro','Elmo de Guerra'],armour:['Túnica de Seda','Peitoral de Couro','Couraça de Placas'],gloves:['Luvas de Pano','Luvas de Couro','Manoplas'],
  boots:['Sandálias','Botas de Couro','Botas Reforçadas'],belt:['Cinto de Corda','Cinto de Couro','Cinto de Ferro'],amulet:['Amuleto de Coral','Amuleto de Jade','Amuleto de Âmbar'],
  ring:['Anel de Ferro','Anel de Rubi','Anel de Safira','Anel de Topázio']};
/* atributo implícito de cada base: [afixo, valor no nível 1, ganho por nível do item] */
const IMPL={weapon:['dmg',5,1.2],helmet:['life',8,2.2],armour:['armour',3,.55],gloves:['spd',2,.28],boots:['move',3,.32],belt:['life',6,1.9],amulet:['dmg',3,.45],ring:['life',5,1.1]};
const OIMPL={witch:['area',3,.4],marauder:['armour',2,.35],ranger:['spd',3,.35],duelist:['armour',2,.35],templar:['armour',2,.35],shadow:['crit',1,.14]};
const ADJ=['Feroz','Ágil','Brilhante','Sombrio','Ardente','Gélido','Voltaico','Robusto','Antigo','Maldito'];
const sg=v=>(v>0?'+':'')+v;
const MODS=[
  {k:'dmg',a:8,b:25,s:'weapon ring amulet gloves',t:v=>`${sg(v)}% de dano`},
  {k:'fire',a:10,b:35,s:'weapon ring amulet gloves',t:v=>`${sg(v)}% de dano de fogo`},
  {k:'cold',a:10,b:35,s:'weapon ring amulet gloves',t:v=>`${sg(v)}% de dano de gelo`},
  {k:'light',a:10,b:35,s:'weapon ring amulet gloves',t:v=>`${sg(v)}% de dano de raio`},
  {k:'phys',a:10,b:35,s:'weapon ring amulet gloves',t:v=>`${sg(v)}% de dano físico`},
  {k:'chaos',a:10,b:35,s:'weapon ring amulet gloves',t:v=>`${sg(v)}% de dano de caos`},
  {k:'spd',a:5,b:15,s:'weapon gloves ring amulet',t:v=>`${sg(v)}% de velocidade de ataque e conjuração`},
  {k:'area',a:6,b:18,s:'weapon offhand amulet helmet',t:v=>`${sg(v)}% de área`},
  {k:'proj',a:1,b:1,s:'weapon',t:v=>`${sg(v)} projétil`,rare:1},
  {k:'crit',a:3,b:8,s:'weapon gloves ring offhand',t:v=>`${sg(v)}% de chance de crítico`},
  {k:'life',a:15,b:45,s:'armour helmet belt boots ring amulet',t:v=>`${sg(v)} de vida máxima`},
  {k:'regen',a:1,b:4,s:'armour helmet belt amulet',t:v=>`${sg(v)} de vida por segundo`},
  {k:'move',a:4,b:12,s:'boots armour',t:v=>`${sg(v)}% de velocidade de movimento`},
  {k:'armour',a:4,b:14,s:'armour helmet gloves boots offhand belt',t:v=>`${v}% menos dano recebido`},
  {k:'minion',a:10,b:30,s:'weapon amulet offhand',t:v=>`${sg(v)}% de dano de lacaios, totens e armadilhas`},
  {k:'xp',a:5,b:15,s:'ring amulet belt helmet',t:v=>`${sg(v)}% de experiência`},
  {k:'magnet',a:15,b:40,s:'belt boots ring amulet',t:v=>`${sg(v)}% de raio de coleta`}
];
const UNIQ=[
  {name:'Lâmina Infernal',slot:'weapon',mods:[['fire',40],['dmg',15]],fx:'firepool',fxt:'Fireball, Cleave e armadilhas deixam o chão em chamas.'},
  {name:'Coração de Kitava',slot:'amulet',mods:[['life',60],['regen',3]],fx:'leech',fxt:'Cada abate cura 1 de vida.'},
  {name:'Anel da Tempestade',slot:'ring',mods:[['light',35],['crit',6]],fx:'storm',fxt:'Abates têm 10% de chance de invocar um raio.'},
  {name:'Couraça do Brutamontes',slot:'armour',mods:[['armour',25],['life',50],['move',-6]]},
  {name:'Aljava Sem Fundo',slot:'ring',mods:[['proj',1],['phys',25]]},
  {name:'Olhar de Merveil',slot:'amulet',mods:[['cold',35],['area',15]],fx:'frostnova',fxt:'Ao levar dano, solta uma Frost Nova (a cada 2s).'},
  {name:'Elmo do Carrasco',slot:'helmet',mods:[['life',40],['armour',12],['phys',20]]},
  {name:'Botas do Vento Norte',slot:'boots',mods:[['move',18],['spd',6]]},
  {name:'Luvas Rúnicas',slot:'gloves',mods:[['spd',14],['phys',25]]},
  {name:'Cinto da Fênix',slot:'belt',mods:[['life',70],['regen',4]]},
  {name:'Égide do Guardião',slot:'offhand',mods:[['armour',22],['life',40]]}
];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const curIlvl=()=>(G&&G.zone&&G.zone.level)||1;
function baseTier(il){return Math.min(2,Math.floor(il/10))}
function baseFor(type,il){
  const t=baseTier(il);
  if(type==='weapon')return (WB[RUN.cls]||WB.witch)[t];
  if(type==='offhand')return (OB[RUN.cls]||OB.witch)[t];
  const b=BASEN[type];return b[Math.min(t,b.length-1)];
}
function impFor(type,il){
  const d=type==='offhand'?OIMPL[RUN.cls]||OIMPL.witch:IMPL[type];
  return {k:d[0],v:Math.max(1,Math.round(d[1]+d[2]*il))};
}
function modText(m){const d=MODS.find(x=>x.k===m.k);return d?d.t(m.v):m.k}
function rollOneMod(type,ilvl,exclude,rare){
  const pool=MODS.filter(m=>m.s.includes(type)&&(!m.rare||rare)&&!exclude.includes(m.k));if(!pool.length)return null;
  const m=pick(pool),q=Math.min(1,.28+ilvl/80+Math.random()*.4);
  return {k:m.k,v:Math.max(1,Math.round(m.a+(m.b-m.a)*q))};
}
/* rar: 0 Normal (só a base), 1 Mágico, 2 Raro, 3 Único */
function rollItem(rar,type,ilvl){
  ilvl=ilvl||curIlvl();
  if(rar===3){const pool=UNIQ.filter(u=>!type||u.slot===type),u=pick(pool.length?pool:UNIQ);
    return {slot:u.slot,rar:3,name:u.name,base:baseFor(u.slot,ilvl),ilvl,imp:impFor(u.slot,ilvl),mods:u.mods.map(([k,v])=>({k,v})),fx:u.fx,fxt:u.fxt}}
  type=type||pick(TYPES);
  const n=rar===0?0:rar===1?1+(Math.random()<.45?1:0):3+Math.floor(Math.random()*3),mods=[];
  while(mods.length<n){const m=rollOneMod(type,ilvl,mods.map(x=>x.k),rar===2);if(!m)break;mods.push(m)}
  const base=baseFor(type,ilvl);
  return {slot:type,rar,name:rar===0?base:rar===1?base+' '+pick(ADJ):pick(RN1)+' '+pick(RN2),base,ilvl,imp:impFor(type,ilvl),mods};
}
/* sorteia a raridade conforme o nível da área: no começo quase tudo é Normal; mais adiante melhora um pouco */
function rollRarity(src,lvl){
  const r=Math.random(),m=Math.min(.45,.10+.012*(lvl-1)),ra=Math.min(.12,.005+.0035*(lvl-1));
  if(src==='boss'){return r<.10?3:r<.10+.35+ra*3?2:r<.85?1:0}
  if(src==='rare'){return r<.02?3:r<.02+ra*2?2:r<.5?1:0}
  if(src==='magic'){return r<ra?2:r<.30+m?1:0}
  return r<ra*.5?2:r<m?1:0;
}
const itemValue=it=>Math.max(1,Math.round([1,4,14,60][it.rar]*(1+(it.ilvl||1)*.15)));   // ouro ao vender
const itemPrice=it=>itemValue(it)*4+(it.rar?4:0);                                         // ouro ao comprar
let INV={eq:{},bag:[]},IT={};
for(const s of SLOTS)INV.eq[s]=null;
const BAGMAX=40;
function recalcItems(){IT={};for(const s in INV.eq){const it=INV.eq[s];if(!it)continue;
  if(it.imp)IT[it.imp.k]=(IT[it.imp.k]||0)+it.imp.v;
  for(const m of it.mods)IT[m.k]=(IT[m.k]||0)+m.v;if(it.fx)IT['fx_'+it.fx]=1}}
const itv=k=>IT[k]||0;
function eqSlotFor(it){if(it.slot!=='ring')return it.slot;return !INV.eq.ring?'ring':!INV.eq.ring2?'ring2':'ring'}

/* ---------- gemas ligadas: cada suporte vale só para a skill em que foi ligado ---------- */
const MAXLV=20;                                    // teto de nível de skills e de gemas
const gemEff=l=>l<=5?l:5+(l-5)*.45;                // do nível 5 em diante cada nível rende menos
let LINKS={},CURK=null;
function rawL(s,k){const l=LINKS[k];return l?(l[s]||0):0}
function L(s,k){k=k||CURK;return gemEff(rawL(s,k))}
function sockets(k){const l=slvl(k);return l<=0?0:Math.min(5,1+Math.floor(l/4))}
function usedSockets(k){return Object.keys(LINKS[k]||{}).length}
function canLink(s,k){const v=rawL(s,k);return slvl(k)>0&&(v>0?v<MAXLV:usedSockets(k)<sockets(k))}

/* ---------- ascendências (escolha no nível 20) ---------- */
const ASC={
  witch:[{id:'elem',name:'Elementalist',desc:'+40% de dano elemental e Shock duas vezes mais forte.'},{id:'necro',name:'Necromancer',desc:'+3 lacaios, +60% de dano de lacaios e cadáveres podem explodir.'}],
  marauder:[{id:'jugg',name:'Juggernaut',desc:'+60 de vida, 30% menos dano recebido e +3 de vida por segundo.'},{id:'berserk',name:'Berserker',desc:'Abaixo de 50% de vida: +50% de dano e +30% de velocidade. Abates curam 2.'}],
  ranger:[{id:'deadeye',name:'Deadeye',desc:'+2 projéteis e as flechas perfuram mais 1 inimigo.'},{id:'pathfinder',name:'Pathfinder',desc:'Frasco enche 2x mais rápido e dá +30% de dano e velocidade por 6s.'}],
  duelist:[{id:'glad',name:'Gladiator',desc:'20% de chance de bloquear golpes e revidar com um corte.'},{id:'slayer',name:'Slayer',desc:'Abates curam 3 e +30% de dano contra raros e chefes.'}],
  templar:[{id:'inquis',name:'Inquisitor',desc:'+8% de chance de crítico e críticos causam 2,2x de dano.'},{id:'hiero',name:'Hierophant',desc:'+1 totem e uma aura sagrada que fere inimigos próximos.'}],
  shadow:[{id:'assassin',name:'Assassin',desc:'+12% de chance de crítico e críticos causam 2,4x de dano.'},{id:'sabot',name:'Saboteur',desc:'+3 armadilhas ou minas, explosões 30% maiores e mais fortes.'}]
};
const hasAsc=id=>!!G&&G.asc===id;

/* ---------- bônus temporários (santuários, Pathfinder, estandarte) ---------- */
let BUFFS=[];
function addBuff(id,name,t,fx,col){const b=BUFFS.find(x=>x.id===id);if(b){b.t=Math.max(b.t,t);b.max=Math.max(b.max,t);return}BUFFS.push(Object.assign({id,name,t,max:t,col:col||'#ffd36a'},fx))}
const bv=k=>BUFFS.reduce((s,b)=>s+(b[k]||0),0);
function tickBuffs(dt){for(let i=BUFFS.length-1;i>=0;i--){BUFFS[i].t-=dt;if(BUFFS[i].t<=0)BUFFS.splice(i,1)}}

/* ---------- atributos derivados (classe + passivas + itens + árvore + mapa + ascendência) ---------- */
function recalc(){
  const C=CLASSES[RUN.cls],ratio=P.maxHp?P.hp/P.maxHp:1;
  let mh=C.hp+25*pas.life+itv('life')+metaStat('life')+(hasAsc('jugg')?60:0);
  if(nodeOn('k_power'))mh*=.85;if(hasMod('glass'))mh*=.6;
  P.maxHp=Math.max(10,Math.round(mh));P.hp=Math.min(P.maxHp,Math.max(1,ratio*P.maxHp));
  P.speed=C.spd*Math.pow(1.07,pas.move)*(1+(itv('move')+metaStat('move'))/100);
  P.regen=hasMod('noregen')?0:.5+pas.regen+itv('regen')+metaStat('regen')+(hasAsc('jugg')?3:0);
  P.armour=Math.min(hasAsc('jugg')?.75:.6,(5*pas.armour+itv('armour')+metaStat('armour')+(hasAsc('jugg')?30:0))/100);
}
const lowLife=()=>P.hp<P.maxHp*.5;
function dmgMul(tag){
  let m=(1+0.3*L('focus'))*(1+G.level*0.05)*(1+(itv('dmg')+(tag?itv(tag):0)+metaStat('dmg'))/100);
  if(nodeOn('k_power'))m*=1.3;
  if(tag==='minion')m*=(1+(itv('minion')+metaStat('minion'))/100)*(hasAsc('necro')?1.6:1);
  if(hasAsc('elem')&&(tag==='fire'||tag==='cold'||tag==='light'))m*=1.4;
  if(hasAsc('berserk')&&lowLife())m*=1.5;
  if(hasAsc('sabot')&&(CURK==='trap'||CURK==='mine'))m*=1.3;
  return m*(1+bv('dmg'));
}
function castMul(){return (1+0.15*L('cast'))*(1+(itv('spd')+metaStat('spd'))/100)*(hasAsc('berserk')&&lowLife()?1.3:1)*(1+bv('cd'))}
function areaMul(){return (1+0.2*L('area'))*(1+(itv('area')+metaStat('area'))/100)*(hasAsc('sabot')&&(CURK==='trap'||CURK==='mine')?1.3:1)}
function critChance(k){return 0.05+0.1*L('crit',k)+(itv('crit')+metaStat('crit'))/100+(hasAsc('inquis')?.08:0)+(hasAsc('assassin')?.12:0)}
function critMult(){return hasAsc('assassin')?2.4:hasAsc('inquis')?2.2:1.6}
function magnetR(){return 5*(1+0.4*pas.magnet+(itv('magnet')+metaStat('magnet'))/100)}
function projN(){return L('multi')+itv('proj')+metaStat('proj')+(hasAsc('deadeye')?2:0)}
function xpMul(){return 1+(itv('xp')+metaStat('xp'))/100}
function slvl(k){return skills[k]?skills[k].lvl:0}
function lvlMul(k){const l=slvl(k);return 1+0.35*(Math.min(l,10)-1)+0.12*Math.max(0,l-10)}
const isEvo=()=>false;   // evoluções Vaal removidas

