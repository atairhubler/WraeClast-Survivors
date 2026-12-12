'use strict';
/* ---------- áudio procedural (WebAudio, sem arquivos) ---------- */
/* ---------- configurações salvas (mixer de áudio, vídeo) ---------- */
const CFG_DEF={master:80,music:60,sfx:80,amb:70,mute:false,post:true,weather:true,nums:true,shake:1,pixel:1};
const CFG=Object.assign({},CFG_DEF,JSON.parse(localStorage.getItem('ws_cfg')||'{}'));
if(localStorage.getItem('ws_post')==='0'&&!localStorage.getItem('ws_cfg'))CFG.post=false;
function saveCfg(){localStorage.setItem('ws_cfg',JSON.stringify(CFG))}
const AU={ctx:null,master:null,out:null,noise:null,muted:CFG.mute,last:{},combo:0,comboT:0,boss:false,nextNote:0};
function applyAudio(){
  if(!AU.ctx)return;
  AU.master.gain.value=AU.muted?0:(CFG.master/100)*.7;
  AU.sfx.gain.value=CFG.sfx/100;AU.mus.gain.value=CFG.music/100;AU.amb.gain.value=CFG.amb/100;
}
function auInit(){
  if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return}
  const C=AU.ctx=new (window.AudioContext||window.webkitAudioContext)();
  AU.master=C.createGain();
  AU.sfx=C.createGain();AU.mus=C.createGain();AU.amb=C.createGain();   // canais do mixer
  AU.sfx.connect(AU.master);AU.mus.connect(AU.master);AU.amb.connect(AU.master);
  const comp=C.createDynamicsCompressor();AU.master.connect(comp);comp.connect(C.destination);
  AU.out=AU.sfx;
  const nb=C.createBuffer(1,C.sampleRate*2,C.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noise=nb;
  // reverb simples (eco com realimentação)
  const dl=C.createDelay(1),fb=C.createGain(),wet=C.createGain(),lp=C.createBiquadFilter();
  dl.delayTime.value=.23;fb.gain.value=.38;wet.gain.value=.3;lp.type='lowpass';lp.frequency.value=2200;
  dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(AU.master);AU.rev=dl;
  // vento
  const wn=C.createBufferSource();wn.buffer=nb;wn.loop=true;
  const wf=C.createBiquadFilter();wf.type='bandpass';wf.frequency.value=500;wf.Q.value=.8;
  const wg=C.createGain();wg.gain.value=.05;
  const l1=C.createOscillator(),l1g=C.createGain();l1.frequency.value=.13;l1g.gain.value=300;l1.connect(l1g);l1g.connect(wf.frequency);l1.start();
  const l2=C.createOscillator(),l2g=C.createGain();l2.frequency.value=.09;l2g.gain.value=.03;l2.connect(l2g);l2g.connect(wg.gain);l2.start();
  wn.connect(wf);wf.connect(wg);wg.connect(AU.amb);wn.start();
  // ondas do mar
  const on=C.createBufferSource();on.buffer=nb;on.loop=true;on.playbackRate.value=.5;
  const of=C.createBiquadFilter();of.type='lowpass';of.frequency.value=380;
  const og=C.createGain();og.gain.value=.06;
  const l3=C.createOscillator(),l3g=C.createGain();l3.frequency.value=.1;l3g.gain.value=.055;l3.connect(l3g);l3g.connect(og.gain);l3.start();
  on.connect(of);of.connect(og);og.connect(AU.amb);on.start();
  // drone sombrio
  const df=C.createBiquadFilter();df.type='lowpass';df.frequency.value=260;
  const dg=C.createGain();dg.gain.value=.07;df.connect(dg);dg.connect(AU.mus);
  for(const [f,dt] of [[55,0],[55.4,0],[82.4,0],[110,-6]]){const o=C.createOscillator();o.type=f>100?'triangle':'sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(df);o.start()}
  const l4=C.createOscillator(),l4g=C.createGain();l4.frequency.value=.07;l4g.gain.value=120;l4.connect(l4g);l4g.connect(df.frequency);l4.start();
  applyAudio();
}
const auBus=o=>o.bus==='mus'?AU.mus:o.bus==='amb'?AU.amb:AU.sfx;
const auRevGain=o=>o.rev*(o.bus==='mus'?CFG.music:o.bus==='amb'?CFG.amb:CFG.sfx)/100;
function auTone(o){
  const C=AU.ctx;if(!C)return;
  const t0=C.currentTime+(o.delay||0),osc=C.createOscillator(),g=C.createGain();
  osc.type=o.type||'sine';osc.frequency.setValueAtTime(o.f,t0);
  if(o.f2)osc.frequency.exponentialRampToValueAtTime(Math.max(1,o.f2),t0+o.t);
  const v=o.v??.25;g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+(o.a||.006));g.gain.exponentialRampToValueAtTime(.0001,t0+o.t);
  osc.connect(g);g.connect(auBus(o));if(o.rev&&AU.rev){const r=C.createGain();r.gain.value=auRevGain(o);g.connect(r);r.connect(AU.rev)}
  osc.start(t0);osc.stop(t0+o.t+.05);
}
function auNoise(o){
  const C=AU.ctx;if(!C)return;
  const t0=C.currentTime+(o.delay||0),s=C.createBufferSource();s.buffer=AU.noise;s.playbackRate.value=o.rate||1;
  const f=C.createBiquadFilter();f.type=o.type||'lowpass';f.frequency.setValueAtTime(o.f,t0);f.Q.value=o.q||1;
  if(o.f2)f.frequency.exponentialRampToValueAtTime(Math.max(20,o.f2),t0+o.t);
  const g=C.createGain(),v=o.v??.25;g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,t0+o.t);
  s.connect(f);f.connect(g);g.connect(auBus(o));if(o.rev&&AU.rev){const r=C.createGain();r.gain.value=auRevGain(o);g.connect(r);r.connect(AU.rev)}
  s.start(t0,Math.random()*1.5);s.stop(t0+o.t+.05);
}
const AU_GAP={hit:.05,kill:.045,gem:.03,fire:.08,arc:.08,hurt:.12,summon:.15,eshot:.06,splash:.1,slam:.08,boom:.04,ck:.035,cleave:.06,shatter:.05,loot:.2,mile:.3};
function sfx(n){
  if(!AU.ctx||AU.muted)return;
  const now=performance.now()/1000,gap=AU_GAP[n]||0;
  if(gap&&AU.last[n]&&now-AU.last[n]<gap)return;AU.last[n]=now;
  switch(n){
    case 'fire':auNoise({f:400,f2:1500,type:'bandpass',q:1.5,t:.28,v:.16,a:.05});auTone({f:200,f2:90,type:'sawtooth',t:.22,v:.07});break;
    case 'boom':auNoise({f:1100,f2:70,t:.5,v:.4,rev:.3});auTone({f:95,f2:38,t:.45,v:.4});break;
    case 'arc':for(let i=0;i<4;i++)auNoise({f:3500,type:'highpass',t:.05,v:.12,delay:i*.035,rate:1.5});auTone({f:1400,f2:300,type:'square',t:.14,v:.06});break;
    case 'nova':auTone({f:1000,f2:180,t:.55,v:.16,rev:.35});auNoise({f:5000,f2:900,type:'highpass',t:.45,v:.12,rev:.3});auTone({f:60,f2:45,t:.4,v:.25});break;
    case 'shatter':auNoise({f:5500,type:'highpass',t:.16,v:.22});auTone({f:2400,f2:900,type:'triangle',t:.14,v:.1});break;
    case 'hit':auNoise({f:1800,type:'bandpass',q:2,t:.05,v:.1});auTone({f:240+Math.random()*80,f2:110,type:'square',t:.05,v:.05});break;
    case 'kill':auNoise({f:700,f2:200,t:.13,v:.16});auTone({f:150,f2:55,t:.13,v:.16});break;
    case 'gem':{AU.combo=(now-AU.comboT<.45)?Math.min(AU.combo+1,14):0;AU.comboT=now;
      const sc=[0,2,4,7,9,12,14,16,19,21,24,26,28,31,33],f=660*Math.pow(2,sc[AU.combo]/12);
      auTone({f,t:.09,v:.07,type:'triangle',rev:.2});auTone({f:f*1.5,t:.08,v:.03,delay:.04});break}
    case 'hurt':auNoise({f:900,f2:150,t:.22,v:.35});auTone({f:130,f2:55,type:'sawtooth',t:.25,v:.25});break;
    case 'level':[523,659,784,1047,1319].forEach((f,i)=>auTone({f,t:.35,v:.14,delay:i*.07,type:'triangle',rev:.4}));break;
    case 'pick':auTone({f:520,f2:1040,t:.14,v:.14,type:'triangle'});auTone({f:1560,t:.18,v:.06,delay:.08});break;
    case 'boss':auTone({f:62,f2:48,type:'sawtooth',t:1.6,v:.35,a:.15,rev:.4});auTone({f:93,f2:70,type:'sawtooth',t:1.5,v:.2,a:.2});auNoise({f:200,t:1.4,v:.3,a:.3});break;
    case 'slam':auNoise({f:600,f2:40,t:.7,v:.55,rev:.35});auTone({f:70,f2:28,t:.6,v:.5});break;
    case 'summon':auTone({f:220,f2:520,type:'sine',t:.35,v:.14,rev:.4});auTone({f:330,f2:90,type:'sawtooth',t:.3,v:.05,delay:.05});break;
    case 'ult':auNoise({f:3500,type:'highpass',t:.12,v:.5});auNoise({f:2600,f2:60,t:1.3,v:.55,rev:.4,a:.03});auTone({f:55,f2:30,t:1.2,v:.45});break;
    case 'flask':auTone({f:300,f2:520,t:.1,v:.14});auTone({f:340,f2:600,t:.1,v:.14,delay:.12});auTone({f:900,f2:1300,t:.2,v:.08,delay:.24,rev:.3});break;
    case 'ck':{const f=420*Math.pow(2,Math.min(G.combo,72)/24);auTone({f,t:.06,v:.05,type:'triangle'});if(G.combo>=25)auTone({f:f*1.5,t:.05,v:.025,type:'square',delay:.02});break}
    case 'mile':[0,4,7,12,16].forEach((s,i)=>auTone({f:392*Math.pow(2,s/12),t:.5,v:.11,delay:i*.055,type:i%2?'square':'triangle',rev:.5}));auNoise({f:600,f2:5000,type:'bandpass',t:.6,v:.12,a:.2});auTone({f:98,f2:196,t:.6,v:.2,type:'sawtooth'});break;
    case 'cend':auTone({f:660,f2:330,t:.35,v:.08,type:'triangle',rev:.4});break;
    case 'cleave':auNoise({f:800,f2:3000,type:'bandpass',q:1.5,t:.18,v:.22,a:.03});auTone({f:160,f2:90,t:.12,v:.1,type:'sawtooth'});break;
    case 'cry':auTone({f:110,f2:70,type:'sawtooth',t:.7,v:.3,a:.05,rev:.4});auTone({f:165,f2:100,type:'square',t:.6,v:.12,a:.05});auNoise({f:500,t:.6,v:.25});break;
    case 'loot':[0,7,12].forEach((s,i)=>auTone({f:880*Math.pow(2,s/12),t:.4,v:.08,delay:i*.07,type:'triangle',rev:.5}));break;
    case 'thunder':auNoise({f:900,f2:50,t:2.6,v:.5,a:.04,rev:.5,rate:.5,bus:'amb'});auNoise({f:3000,type:'highpass',t:.15,v:.18,bus:'amb'});auTone({f:50,f2:30,t:2,v:.25,a:.1,bus:'amb'});break;
    case 'eshot':auTone({f:700,f2:300,type:'triangle',t:.12,v:.05});auNoise({f:2000,type:'bandpass',q:3,t:.06,v:.04});break;
    case 'splash':auNoise({f:1400,f2:250,type:'bandpass',q:1.2,t:.45,v:.35,rev:.3});auTone({f:180,f2:70,t:.3,v:.2});break;
    case 'die':auTone({f:240,f2:35,type:'sawtooth',t:1.2,v:.3,rev:.4});auNoise({f:600,f2:60,t:1,v:.3});break;
    case 'bossdie':auNoise({f:1400,f2:50,t:1,v:.5,rev:.4});auTone({f:80,f2:30,t:.9,v:.5});[784,659,523,392].forEach((f,i)=>auTone({f,t:.5,v:.12,delay:.25+i*.12,type:'triangle',rev:.5}));break;
  }
}
/* música: notas esparsas numa escala menor, mais rápidas durante chefes */
const MUS=[110,130.8,146.8,164.8,196,220,261.6,293.7];
function musicTick(){
  if(!AU.ctx||AU.muted||G.state!=='play')return;
  const now=AU.ctx.currentTime;
  if(now<AU.nextNote)return;
  const f=MUS[Math.floor(Math.random()*MUS.length)]*(Math.random()<.25?2:1);
  auTone({f,t:2.2,v:AU.boss?.06:.04,type:'triangle',a:.05,rev:.7,bus:'mus'});
  if(Math.random()<.4)auTone({f:f*1.5,t:1.6,v:.02,type:'sine',delay:.12,rev:.7,bus:'mus'});
  const p2=G.bossEnt&&G.bossEnt.phase2;AU.nextNote=now+(p2?rnd(.18,.4):AU.boss?rnd(.4,.9):rnd(1.6,3.4));
}
function setMute(m,quiet){AU.muted=CFG.mute=m;saveCfg();applyAudio();if(!quiet)toast(m?'🔇 Som desligado (M)':'🔊 Som ligado (M)')}

