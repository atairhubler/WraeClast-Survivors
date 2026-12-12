'use strict';
/* =====================================================================
   DESEMPENHO: painel (F3) e teste de horda máxima.
   - F3 mostra FPS, tempo de lógica e de desenho por quadro, monstros,
     partículas, chamadas de desenho, triângulos, chunks do terreno e flow field.
   - Teste: abra o jogo com ?bench no endereço, ou digite bench() no console.
     Ele entra numa área do Ato V, enche a tela com a horda máxima, deixa o
     personagem invulnerável e mede 10 segundos.
   ===================================================================== */
const PERF={on:/[?&]perf\b/.test(location.search),el:null,acc:{n:0,ft:0,up:0,rd:0,worst:0},last:0,shown:0,calls:0,tris:0};
renderer.info.autoReset=false;                 // somamos todas as passadas do quadro (cena + bloom + correção de cor)
function perfEl(){
  if(PERF.el)return PERF.el;
  const d=document.createElement('div');
  d.style.cssText='position:fixed;left:8px;top:8px;z-index:60;pointer-events:none;font:12px/1.45 Consolas,monospace;color:#d8f0c8;background:rgba(0,0,0,.72);padding:6px 9px;border:1px solid #3a5a2a;border-radius:4px;white-space:pre';
  document.body.appendChild(d);return PERF.el=d;
}
function perfTick(now,upMs,rdMs){
  const A=PERF.acc,ft=PERF.last?now-PERF.last:16.7;PERF.last=now;
  A.n++;A.ft+=ft;A.up+=upMs;A.rd+=rdMs;A.worst=Math.max(A.worst,ft);
  PERF.calls=renderer.info.render.calls;PERF.tris=renderer.info.render.triangles;renderer.info.reset();
  if(PERF.bench)PERF.bench.push(ft,upMs,rdMs,PERF.calls);
  if(!PERF.on){if(PERF.el)PERF.el.style.display='none';A.n=A.ft=A.up=A.rd=A.worst=0;return}
  if(now-PERF.shown<500)return;
  PERF.shown=now;
  const n=A.n||1,fps=1000/(A.ft/n),el=perfEl();el.style.display='block';
  const live=enemies?enemies.filter(e=>!e.dead).length:0;
  el.textContent=
    `FPS ${fps.toFixed(0).padStart(4)}   quadro ${(A.ft/n).toFixed(1)} ms (pior ${A.worst.toFixed(0)})\n`+
    `lógica ${(A.up/n).toFixed(2)} ms   desenho (CPU) ${(A.rd/n).toFixed(2)} ms\n`+
    `monstros ${live}   partículas ${PADD.list.length+PNORM.list.length}   gemas ${gems?gems.length:0}\n`+
    `draw calls ${PERF.calls}   triângulos ${(PERF.tris/1000).toFixed(0)}k\n`+
    `terreno ${TERR.on?[...TERR.meshes.values()].filter(Boolean).length+' chunks':'desligado'}   flow field ${TERR.on?FLOW.ms.toFixed(2)+' ms':'-'}`+
    (PERF.result?`\n\n${PERF.result}`:'');
  A.n=A.ft=A.up=A.rd=A.worst=0;
}
addEventListener('keydown',e=>{if(e.key==='F3'){e.preventDefault();PERF.on=!PERF.on}});

/* teste de horda máxima: devolve médias e percentis do tempo de quadro */
async function bench(secs=10,areaIdx=12){
  if(PERF.bench)return 'já está medindo';
  closeAllUI();document.body.classList.remove('menu');$('menu').classList.remove('on');
  enterZone(areaZone(AREAS[areaIdx]));
  G.areaT=600;                                  // pressão alta: limite de monstros no máximo
  const keep=setInterval(()=>{if(G.state!=='play'&&G.state!=='levelup')return;P.invuln=5;P.hp=P.maxHp;
    if(G.state==='levelup'){$('levelup').classList.remove('on');G.pending=0;G.state='play'}},100);
  for(let i=0;i<MAXMON;i++)spawnEnemy(pickType(),false,{dist:rnd(6,34)});
  PERF.on=true;PERF.result='medindo...';
  await new Promise(r=>setTimeout(r,1500));      // deixa os chunks e shaders carregarem
  PERF.bench=[];
  // anda em círculos para o terreno e o flow field trabalharem de verdade
  const walk=setInterval(()=>{const a=performance.now()/1600;keys.w=Math.sin(a)>0;keys.s=!keys.w;keys.d=Math.cos(a)>0;keys.a=!keys.d},200);
  await new Promise(r=>setTimeout(r,secs*1000));
  clearInterval(walk);clearInterval(keep);keys={};
  const B=PERF.bench;PERF.bench=null;
  const ft=[],up=[],rd=[];let calls=0;for(let i=0;i<B.length;i+=4){ft.push(B[i]);up.push(B[i+1]);rd.push(B[i+2]);calls+=B[i+3]}
  const avg=a=>a.reduce((s,v)=>s+v,0)/a.length,pct=(a,p)=>[...a].sort((x,y)=>x-y)[Math.floor(a.length*p)];
  const r={fps:+(1000/avg(ft)).toFixed(1),quadro_ms:+avg(ft).toFixed(2),p95_ms:+pct(ft,.95).toFixed(2),p99_ms:+pct(ft,.99).toFixed(2),
    logica_ms:+avg(up).toFixed(2),desenho_ms:+avg(rd).toFixed(2),draw_calls:Math.round(calls/ft.length),monstros:enemies.filter(e=>!e.dead).length,
    tela:`${innerWidth}x${innerHeight} @${renderer.getPixelRatio()}`,flow_ms:+FLOW.ms.toFixed(2)};
  PERF.result=`TESTE: ${r.fps} FPS · p95 ${r.p95_ms} ms · lógica ${r.logica_ms} ms · desenho ${r.desenho_ms} ms`;
  console.log('[bench]',r);
  return r;
}
if(/[?&]bench\b/.test(location.search))setTimeout(()=>bench(),800);
