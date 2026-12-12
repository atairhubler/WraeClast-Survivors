'use strict';
/* =====================================================================
   BIOMAS (um por ato; muda ao derrotar cada chefe)
   ===================================================================== */
const BIOMES=[
  {name:'Ato I — Costa de Wraeclast',sky:0x1c2636,ground:'sand',seed:1,tint:[.78,.86,1.12],sat:.88,con:1.08,amb:'sand',
   decor:['palm','rock','rib','crate','skull','tuft','wood','wet','water','bone']},
  {name:'Ato II — Ilha da Maré',sky:0x86a7a4,ground:'sand',seed:2,grass:true,tint:[.95,1.03,1.02],sat:1.1,con:1.05,amb:'spray',
   tones:[0x7c8656,0x88925e,0x949c68,0xa2a874,0xb0b482],peb:[0x7a7a70,0x62625a],
   decor:['palm','rock','tuftg','fern','water','wet','crate','rib']},
  {name:'Ato III — Prisão Superior',sky:0x66707a,ground:'tiles',seed:3,tint:[.95,.98,1.08],sat:.88,con:1.08,amb:'dust',
   tones:[0x666870,0x72747a,0x7e8086,0x8a8c90,0x96989a],mortar:0x26272a,dirt:[0x4a4034,0x56493a,0x605040],
   decor:['pillar','brazier','skull','bone','rock','crate']},
  {name:'Ato IV — Templo Vaal',sky:0x9a8a62,ground:'tiles',seed:4,moss:true,tint:[1.07,1.0,.88],sat:1.08,con:1.08,amb:'motes',
   tones:[0x86704c,0x917a54,0x9c845c,0xa88e66,0xb39870],mortar:0x3e3222,dirt:[0x4a5a2a,0x5a6a30,0x6a5a3a],
   decor:['obelisk','fern','tuftg','rock','skull','pillar']},
  {name:'Ato V — Domínio de Kitava',sky:0x3a2024,ground:'lava',seed:5,tint:[1.12,.9,.86],sat:1.0,con:1.15,amb:'embers',
   tones:[0x1e1a1a,0x262020,0x2e2626,0x372c2a,0x40322e],peb:[0x4a3a36,0x34282a],
   decor:['spike','rockd','bone','skull','lava','brazier']},
  {name:'Cidade de Wraeclast',sky:0x151822,ground:'tiles',seed:6,tint:[1.06,.98,.88],sat:.95,con:1.06,amb:'embers',
   tones:[0x5a564f,0x66625a,0x726e66,0x7e7a72,0x8a867e],mortar:0x1e1c1a,dirt:[0x3a3028,0x463a30,0x524438],decor:[]}
];
function makeGroundB(B){
  const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;
  const c=cv.getContext('2d'),im=c.createImageData(N,N),d=im.data,T=B.tones;
  const n1=wrapNoise(4,B.seed*11),n2=wrapNoise(8,B.seed*13),n3=wrapNoise(16,B.seed*17),n4=wrapNoise(64,B.seed*19);
  const bay=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const px=(x,y,col)=>{x=((x%N)+N)%N;y=((y%N)+N)%N;const i=(y*N+x)*4;d[i]=col>>16&255;d[i+1]=col>>8&255;d[i+2]=col&255;d[i+3]=255};
  srand(B.seed*7);
  if(B.ground==='tiles'){
    const TS=32,cols=N/TS,tv=[];for(let i=0;i<cols*cols;i++)tv.push(rand());
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const row=Math.floor(y/TS),off=(row%2)*TS/2,tx=Math.floor(((x+off)%N)/TS),lx=(x+off)%TS,ly=y%TS,r=tv[row*cols+tx];
      const u=x/N,v=y/N;let col;
      if(r>.93)col=B.dirt[Math.max(0,Math.min(2,Math.floor(n4(u,v)*3)))];
      else if(lx<2||ly<2)col=B.mortar;
      else{const val=.3+r*.35+.3*n3(u,v)+(bay[(y&3)*4+(x&3)]/16-.5)*.1;col=T[Math.max(0,Math.min(4,Math.floor(val*5)))];
        if(lx===2||ly===2)col=shade(col,1.15);else if(lx===TS-1||ly===TS-1)col=shade(col,.78)}
      if(B.moss&&n2(u,v)>.6&&(lx<5||ly<5||rand()<.12))col=rand()<.5?0x4f6a2a:0x5f7a34;
      px(x,y,col);
    }
    for(let i=0;i<50;i++){let x=Math.floor(rand()*N),y=Math.floor(rand()*N);const L=6+rand()*12;for(let k=0;k<L;k++){px(x,y,shade(T[0],.55));x+=rand()<.6?1:0;y+=rand()<.6?1:0}}
  }else{
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const u=x/N,v=y/N;
      let val=.42*n1(u,v)+.28*n2(u,v)+.18*n3(u,v)+.12*n4(u,v)+Math.sin((v*46+n1(u,v)*7)*Math.PI)*.03+(bay[(y&3)*4+(x&3)]/16-.5)*.1;
      let col=T[Math.max(0,Math.min(4,Math.floor((val-.28)*12.5)))];
      if(B.ground==='lava'){const r1=1-Math.abs(2*n2(u,v)-1),r2=(1-Math.abs(2*n3(u,v)-1))*.97,m=Math.max(r1,r2);
        if(m>.988)col=0xf0a040;else if(m>.976)col=0xc8461a;else if(m>.955)col=0x4a1408}
      px(x,y,col);
    }
    for(let i=0;i<150;i++){const x=Math.floor(rand()*N),y=Math.floor(rand()*N),rx=1+Math.floor(rand()*3),ry=Math.max(1,rx-1),g=B.peb[rand()<.5?0:1];
      for(let j=-ry;j<=ry+1;j++)for(let k=-rx;k<=rx+1;k++){const e=(k/(rx+.5))**2+(j/(ry+.5))**2;
        if(e<=1)px(x+k,y+j,e<.25&&k<=0&&j<=0?shade(g,1.35):g);else if((k-1)**2/((rx+.5)**2)+(j-1)**2/((ry+.5)**2)<=1)px(x+k,y+j,shade(T[0],.6))}}
    if(B.grass)for(let i=0;i<500;i++){const x=Math.floor(rand()*N),y=Math.floor(rand()*N);px(x,y,0x4f7a2a);px(x,y-1,0x6a9a3a);if(rand()<.5)px(x+1,y,0x3f6a22)}
  }
  c.putImageData(im,0,0);return cv;
}
const GTEX=[gtex];
function biomeTex(i){
  if(GTEX[i])return GTEX[i];
  const t=canvasTex(makeGroundB(BIOMES[i]));
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=gtex.anisotropy;t.repeat.set(600/GT,600/GT);
  return GTEX[i]=t;
}
function applyBiome(i){
  const B=BIOMES[i];G.biome=i;
  ground.material.map=biomeTex(i);ground.material.needsUpdate=true;
  scene.background.setHex(B.sky);scene.fog.color.setHex(B.sky);
  for(const d of decor)d.visible=d.userData.bv=B.decor.includes(d.userData.kind);
  setWeather(i);
  for(const s of (SPAWNS[i]||[]))batch(ET[s[0]].sk);   // prepara os tipos do ato (evita travadinha no 1º spawn)
  POST.grade.uniforms.uTint.value.set(B.tint[0],B.tint[1],B.tint[2]);POST.grade.uniforms.uSat.value=B.sat;POST.grade.uniforms.uCon.value=B.con;
  $('zone').textContent=(G.zone&&G.zone.name)||B.name;
}
function changeBiome(i){
  if(i===G.biome)return;
  const f=$('flash');f.style.transition='opacity .5s';f.style.background='#000';f.style.opacity=1;
  setTimeout(()=>{applyBiome(i);f.style.transition='opacity .9s';f.style.opacity=0;toast(BIOMES[i].name)},520);
}
function ambient(dt){
  const a=BIOMES[G.biome||0].amb,R={sand:10,spray:6,dust:8,motes:6,embers:18}[a]||0,n=R*dt;
  const cnt=Math.floor(n)+(Math.random()<n%1?1:0);
  for(let i=0;i<cnt;i++){
    const x=P.pos.x+rnd(-26,26),z=P.pos.z+rnd(-22,18);
    if(a==='sand')emit(PNORM,x,rnd(.2,1.5),z,rnd(3,6),0,rnd(-.5,.5),rnd(1.5,3),.14,0xd8c48a);
    else if(a==='spray')emit(PADD,x,rnd(.2,1),z,rnd(-.3,.3),rnd(.3,.8),rnd(-.3,.3),2.5,.16,0x8fc8d8);
    else if(a==='dust')emit(PNORM,x,rnd(.3,3),z,rnd(.2,.6),rnd(-.1,.1),rnd(-.2,.2),rnd(2,4),.12,0x9a9a9a);
    else if(a==='motes')emit(PADD,x,rnd(.5,3),z,rnd(-.4,.4),rnd(.1,.5),rnd(-.4,.4),rnd(2,4),.18,0x40e0d0);
    else if(a==='embers')emit(PADD,x,rnd(0,1),z,rnd(-.6,.6),rnd(1.5,3.2),rnd(-.6,.6),rnd(1.5,2.8),.16,Math.random()<.5?0xff7a2a:0xffb040);
  }
  for(const m of DGLOW)if(m.parent&&m.parent.visible!==false)m.material.opacity=m.userData.op*(.8+.2*Math.sin(G.t*9+m.userData.ph)+rnd(-.08,.08));
}

/* =====================================================================
   PÓS-PROCESSAMENTO: bloom, correção de cor por bioma, vinheta,
   vinheta vermelha com vida baixa e distorção ao levar dano
   ===================================================================== */
const POST={on:CFG.post,ab:0};
{
  const rt=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType,samples:4});
  const composer=new EffectComposer(renderer,rt);
  composer.addPass(new RenderPass(scene,camera));
  const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.45,.4,.86);composer.addPass(bloom);
  const grade=new ShaderPass({
    uniforms:{tDiffuse:{value:null},uTint:{value:new THREE.Vector3(1,1,1)},uSat:{value:1.06},uCon:{value:1.06},uLow:{value:0},uAb:{value:0},uTime:{value:0},
      uDark:{value:0},uAsp:{value:1},uL:{value:Array.from({length:20},()=>new THREE.Vector3())},uLN:{value:0}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D tDiffuse;uniform vec3 uTint;uniform float uSat,uCon,uLow,uAb,uTime,uDark,uAsp;uniform vec3 uL[20];uniform int uLN;varying vec2 vUv;
      void main(){
        vec2 c=vUv-.5;float ab=uAb*.012;
        vec3 col=vec3(texture2D(tDiffuse,vUv+c*ab).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-c*ab).b);
        float l=dot(col,vec3(.2126,.7152,.0722));
        col=mix(vec3(l),col,uSat);
        col=max((col-.18)*uCon+.18,0.)*uTint;
        if(uDark>0.){                       // escuridão com luzes (Witch, fogo, braseiros, explosões)
          float li=0.;
          for(int i=0;i<20;i++){if(i>=uLN)break;vec2 dd=(vUv-uL[i].xy)*vec2(uAsp,1.);li=max(li,1.-smoothstep(uL[i].z*.3,uL[i].z,length(dd)));}
          col*=mix(1.-uDark,1.,li);col+=vec3(.05,.025,0.)*li*uDark;
        }
        float v=length(c*vec2(1.,.85));
        col*=mix(.5,1.,smoothstep(.78,.3,v));
        float p=.6+.4*sin(uTime*7.);
        col=mix(col,vec3(.28,0.,0.),uLow*smoothstep(.25,.75,v)*p);
        gl_FragColor=vec4(col,1.);
      }`
  });
  composer.addPass(grade);composer.addPass(new OutputPass());
  POST.composer=composer;POST.grade=grade;
  const pr=()=>{composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(innerWidth,innerHeight)};POST.resize=pr;
  addEventListener('resize',pr);pr();
}
function setPost(on){POST.on=CFG.post=on;saveCfg();$('vig').style.display=on?'none':'block'}
setPost(POST.on);
/* modo pixel: renderiza em resolução menor e amplia sem suavizar */
function applyPixel(){
  const k=+CFG.pixel||1;
  renderer.setPixelRatio(k>1?1/k:Math.min(devicePixelRatio,IS_TOUCH?1.5:2));   // no celular, resolução um pouco menor = mais FPS e menos bateria
  $('c').style.imageRendering=k>1?'pixelated':'auto';
  resize();POST.resize();
}
applyPixel();
function renderFrame(now,dt){
  if(!POST.on){renderer.render(scene,camera);return}
  const u=POST.grade.uniforms;POST.ab=Math.max(0,POST.ab-dt*2.5);
  u.uTime.value=now/1000;u.uAb.value=POST.ab;
  u.uLow.value=(G&&G.state!=='menu')?clamp((.35-P.hp/P.maxHp)/.35,0,1):0;
  lightsTick(u,dt);
  POST.composer.render();
}

/* =====================================================================
   ATMOSFERA: mar animado, chuva, relâmpagos, nuvens, névoa, vento, luzes
   ===================================================================== */
const WEATHER=[
  {sea:true,clouds:.22,mist:0,rain:0,bolt:[10,20],boltCol:'#e8f0ff',dark:.68},   // noite na praia
  {sea:true,clouds:.3,mist:.12,mistCol:0xd0e0e0,rain:.85,bolt:[6,12],boltCol:'#e0ecff',dark:.12},
  {sea:false,clouds:0,mist:.1,mistCol:0x8a8a90,rain:0,bolt:null,dark:.78},
  {sea:false,clouds:.18,mist:.28,mistCol:0xe8f0d0,rain:0,bolt:null,dark:0},
  {sea:false,clouds:0,mist:.22,mistCol:0xff6a3a,rain:0,bolt:[9,18],boltCol:'#ff5030',dark:.3},
  {sea:false,clouds:0,mist:.1,mistCol:0xa08a70,rain:0,bolt:null,dark:.55}
];
let WX=WEATHER[0];
const shoreZ=x=>-40+4*Math.sin(x*.05)+2*Math.sin(x*.13+1);
const SEA={on:false};
const seaMat=new THREE.ShaderMaterial({
  uniforms:{uT:{value:0},uFog:{value:new THREE.Color()},uFogN:{value:45},uFogF:{value:125}},transparent:true,depthWrite:false,
  vertexShader:'varying vec3 vW;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mv=viewMatrix*w;vD=-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:`uniform float uT,uFogN,uFogF;uniform vec3 uFog;varying vec3 vW;varying float vD;
    float shore(float x){return -40.+4.*sin(x*.05)+2.*sin(x*.13+1.);}
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){
      vec2 w=(floor(vW.xz*8.)+.5)/8.;
      float d=shore(w.x)-w.y,L=d+.6*sin(uT*1.1+w.x*.15),f=smoothstep(uFogN,uFogF,vD);
      if(L<-2.2)discard;
      vec3 c;float a=1.;
      if(L<0.){c=vec3(.02,.015,.005);a=.3*(1.+L/2.2);}                 // areia molhada
      else{
        c=mix(vec3(.16,.43,.46),vec3(.03,.19,.3),smoothstep(0.,6.,d));
        c=mix(c,vec3(.012,.06,.11),smoothstep(6.,28.,d));
        if(L<.7)c=vec3(.83,.89,.85);                                    // espuma
        else if(L<1.3&&h(w)<.45)c=mix(c,vec3(.83,.89,.85),.75);
        float cr=fract(d*.16-uT*.22+sin(w.x*.08)*.35);
        if(cr<.05&&d>2.)c=mix(c,vec3(.51,.75,.77),.65);                 // cristas das ondas
        if(h(w+floor(uT*4.))>.9988)c=vec3(.9);                          // brilhos
      }
      gl_FragColor=vec4(mix(c,uFog,f),a);
      #include <colorspace_fragment>
    }`
});
const sea=new THREE.Mesh(new THREE.PlaneGeometry(400,400),seaMat);sea.rotation.x=-Math.PI/2;sea.position.y=.03;sea.renderOrder=-1;scene.add(sea);
/* nuvens (sombras no chão) e névoa (camada flutuando) */
function noiseTex(seed,lo,hi,rgb){
  const N=256,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d'),im=c.createImageData(N,N),d=im.data;
  const a=wrapNoise(4,seed),b=wrapNoise(8,seed+1),e=wrapNoise(16,seed+2);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,n=.55*a(u,v)+.3*b(u,v)+.15*e(u,v),k=Math.min(1,Math.max(0,(n-lo)/(hi-lo))),i=(y*N+x)*4;
    d[i]=rgb[0];d[i+1]=rgb[1];d[i+2]=rgb[2];d[i+3]=255*k*k*(3-2*k)}
  c.putImageData(im,0,0);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,5);return t;
}
const cloudMat=new THREE.MeshBasicMaterial({map:noiseTex(91,.45,.72,[0,0,0]),transparent:true,opacity:.22,depthWrite:false,fog:false});
const clouds=new THREE.Mesh(new THREE.PlaneGeometry(300,300),cloudMat);clouds.rotation.x=-Math.PI/2;clouds.position.y=.04;clouds.renderOrder=1;scene.add(clouds);
const mistMat=new THREE.MeshBasicMaterial({map:noiseTex(93,.35,.8,[255,255,255]),transparent:true,opacity:.2,depthWrite:false});
const mist=new THREE.Mesh(new THREE.PlaneGeometry(300,300),mistMat);mist.rotation.x=-Math.PI/2;mist.position.y=2.2;mist.renderOrder=2;scene.add(mist);
/* chuva */
const RN=900,rainPos=new Float32Array(RN*6),rainD=[];
for(let i=0;i<RN;i++)rainD.push({x:rnd(-30,30),y:rnd(0,22),z:rnd(-28,18)});
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0xb0cce0,transparent:true,opacity:.5,fog:false,depthWrite:false}));
rain.frustumCulled=false;rain.renderOrder=3;scene.add(rain);
/* luzes: posições na tela passadas para o shader de escuridão */
const LIGHTS=[],_pv=new THREE.Vector3(),_wp=new THREE.Vector3();
function isVis(o){while(o){if(!o.visible)return false;o=o.parent}return true}
function lightsTick(u,dt){
  for(let i=LIGHTS.length-1;i>=0;i--){LIGHTS[i].t+=dt;if(LIGHTS[i].t>=LIGHTS[i].max)LIGHTS.splice(i,1)}
  const dk=G?WX.dark*(G.state==='menu'?.85:1):0;u.uDark.value=dk;u.uAsp.value=innerWidth/innerHeight;
  if(!dk){u.uLN.value=0;return}
  let n=0;const z=1/zoom;
  const add=(x,y,zz,r)=>{if(n>=20)return;_pv.set(x,y,zz).project(camera);if(Math.abs(_pv.x)>1.3||Math.abs(_pv.y)>1.3)return;u.uL.value[n++].set(_pv.x*.5+.5,_pv.y*.5+.5,r*z)};
  add(P.pos.x,1.4,P.pos.z,.24);
  for(const l of STATIC_LIGHTS)add(l.x,.8,l.z,l.r*.018);
  for(const l of LIGHTS)add(l.x,.5,l.z,l.r*(1-l.t/l.max));
  for(const p of projs)add(p.mesh.position.x,p.mesh.position.y,p.mesh.position.z,.14);
  for(const m of DGLOW)if(m.userData.light&&isVis(m)){m.getWorldPosition(_wp);add(_wp.x,_wp.y,_wp.z,.2)}
  u.uLN.value=n;
}
function addLight(x,z,r,max){if(LIGHTS.length<20)LIGHTS.push({x,z,r,t:0,max})}
function setWeather(i){
  WX=WEATHER[i];SEA.on=WX.sea;sea.visible=WX.sea;
  clouds.visible=WX.clouds>0;cloudMat.opacity=WX.clouds;
  mist.visible=WX.mist>0&&CFG.weather;mistMat.opacity=WX.mist;if(WX.mist)mistMat.color.setHex(WX.mistCol);
  rain.visible=WX.rain>0&&CFG.weather;rainGeo.setDrawRange(0,Math.floor(RN*WX.rain)*2);
  G.boltT=WX.bolt?rnd(WX.bolt[0]*.5,WX.bolt[1]):0;
}
function doBolt(){
  const a=rnd(0,6.283),d=rnd(10,28),x=P.pos.x+Math.cos(a)*d,z=P.pos.z+Math.sin(a)*d;
  screenFlash(WX.boltCol,.42);lineFx([new THREE.Vector3(x+rnd(-4,4),40,z-6),new THREE.Vector3(x,0,z)],WX.boltCol==='#ff5030'?0xff6a3a:0xe8f0ff);
  flashFx(x,.5,z,0xe8f0ff,6,.4);addLight(x,z,.5,.5);addDecal('dec_scorch',x,z,2.5,0xffffff,6,.6);
  setTimeout(()=>sfx('thunder'),rnd(250,900));
}
function worldFollow(){   // chão e cenário acompanham a posição atual (mundo infinito)
  ground.position.set(P.pos.x,0,P.pos.z);ground.material.map.offset.set(P.pos.x/GT,-P.pos.z/GT);
  for(const d of decor){
    d.position.x=d.userData.bx+DS*Math.round((P.pos.x-d.userData.bx)/DS);
    d.position.z=d.userData.bz+DS*Math.round((P.pos.z-d.userData.bz)/DS);
    d.visible=d.userData.bv&&!(SEA.on&&d.position.z<shoreZ(d.position.x)+1.5)&&!(TERR.on&&(solidAt(d.position.x,d.position.z)||solidAt(d.position.x+1.2,d.position.z)||solidAt(d.position.x-1.2,d.position.z)||solidAt(d.position.x,d.position.z+1.2)||solidAt(d.position.x,d.position.z-1.2)));   // nada de palmeira no mar nem dentro das pedras
  }
}
/* menu inicial: a câmera passeia pela praia à noite atrás do título */
const MENU={t:0};
function menuTick(dt){
  MENU.t+=dt;const t=MENU.t;
  playerG.visible=false;
  P.pos.set(t*2.2,0,-17+Math.sin(t*.15)*3);
  camera.position.set(P.pos.x,19,P.pos.z+18);camera.lookAt(P.pos.x,0,P.pos.z-5);
  worldFollow();ambient(dt);atmoTick(dt,t);
  if(Math.random()<dt*6)emit(PADD,P.pos.x+rnd(-20,20),rnd(0,1),P.pos.z+rnd(-4,14),rnd(-.4,.4),rnd(1,2.2),rnd(-.4,.4),rnd(2,3.5),.16,Math.random()<.5?0xff8a2a:0xffc060);
  for(let i=fxs.length-1;i>=0;i--){if(!fxs[i].update(dt)){fxs[i].kill();fxs.splice(i,1)}}
  updatePS(PADD,dt);updatePS(PNORM,dt);updateDecals(dt);
}
function atmoTick(dt,tt){
  const t=tt===undefined?G.t:tt;WIND.value=t;
  if(SEA.on){seaMat.uniforms.uT.value=t;seaMat.uniforms.uFog.value.copy(scene.fog.color);sea.position.x=P.pos.x;sea.position.z=P.pos.z}
  if(clouds.visible){clouds.position.set(P.pos.x,.04,P.pos.z);cloudMat.map.offset.set(P.pos.x/60+t*.012,-P.pos.z/60+t*.006)}
  if(mist.visible){mist.position.set(P.pos.x,2.2,P.pos.z);mistMat.map.offset.set(P.pos.x/60-t*.01,-P.pos.z/60+t*.004)}
  if(rain.visible){
    const n=Math.floor(RN*WX.rain);
    for(let i=0;i<n;i++){const r=rainD[i];r.y-=30*dt;r.x+=4*dt;
      if(r.y<0){if(Math.random()<.08)emit(PNORM,r.x,.1,r.z,rnd(-.6,.6),rnd(.8,1.6),rnd(-.6,.6),.25,.14,0xc8dcf0,6);r.y=rnd(16,24);r.x=P.pos.x+rnd(-32,28);r.z=P.pos.z+rnd(-30,18)}
      const k=i*6;rainPos[k]=r.x;rainPos[k+1]=r.y;rainPos[k+2]=r.z;rainPos[k+3]=r.x-.15;rainPos[k+4]=r.y+1.1;rainPos[k+5]=r.z}
    rainGeo.attributes.position.needsUpdate=true;
  }
  if(WX.bolt){G.boltT-=dt;if(G.boltT<=0){G.boltT=rnd(WX.bolt[0],WX.bolt[1]);doBolt()}}
}

