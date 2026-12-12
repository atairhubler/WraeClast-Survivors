'use strict';
/* =====================================================================
   ARTE PROCEDURAL (pixel art gerado por código, 100% grátis, sem arquivos)
   ===================================================================== */
const PXU=1/16;                          // 1 pixel de arte = 1/16 de unidade do mundo
let _s=1;
function srand(s){_s=s>>>0}
function rand(){_s=(_s+0x6D2B79F5)>>>0;let t=_s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}
const rr=(a,b)=>a+rand()*(b-a);
let BW=0,BH=0,BUF=null;
function newBuf(w,h){BW=w;BH=h;BUF=new Uint8ClampedArray(w*h*4)}
const shade=(c,f)=>{const r=Math.min(255,(c>>16&255)*f),g=Math.min(255,(c>>8&255)*f),b=Math.min(255,(c&255)*f);return ((r<<16)|(g<<8)|b)>>>0};
function put(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=BW||y>=BH)return;const i=(y*BW+x)*4;BUF[i]=c>>16&255;BUF[i+1]=c>>8&255;BUF[i+2]=c&255;BUF[i+3]=255}
function rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c)}
function ell(cx,cy,rx,ry,c){for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)put(x,y,c)}}
function poly(p,c){
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}
  for(let y=Math.floor(y0);y<=Math.ceil(y1);y++)for(let x=Math.floor(x0);x<=Math.ceil(x1);x++){
    const px=x+.5,py=y+.5;let ins=false;
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const xi=p[i],yi=p[i+1],xj=p[j],yj=p[j+1];if((yi>py)!==(yj>py)&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)ins=!ins}
    if(ins)put(x,y,c);
  }
}
function cap(x0,y0,x1,y1,r,c,r1){
  if(r1===undefined)r1=r;
  const m=Math.max(r,r1)+1,dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy||1;
  for(let y=Math.floor(Math.min(y0,y1)-m);y<=Math.ceil(Math.max(y0,y1)+m);y++)for(let x=Math.floor(Math.min(x0,x1)-m);x<=Math.ceil(Math.max(x0,x1)+m);x++){
    const px=x+.5,py=y+.5;let t=((px-x0)*dx+(py-y0)*dy)/l2;t=t<0?0:t>1?1:t;
    const cx=x0+dx*t,cy=y0+dy*t,r_=r+(r1-r)*t;
    if((px-cx)*(px-cx)+(py-cy)*(py-cy)<=r_*r_)put(x,y,c);
  }
}
function qcurve(a,b,c,r0,r1,col,steps=16){
  let px=a[0],py=a[1];
  for(let i=1;i<=steps;i++){const t=i/steps,u=1-t;
    const x=u*u*a[0]+2*u*t*b[0]+t*t*c[0],y=u*u*a[1]+2*u*t*b[1]+t*t*c[1];
    cap(px,py,x,y,r0+(r1-r0)*(i-1)/steps,col,r0+(r1-r0)*i/steps);px=x;py=y;
  }
}
const qpt=(a,b,c,t)=>{const u=1-t;return[u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]]};
/* pós-processamento: luz vinda de cima/esquerda, gradiente, grão e contorno escuro */
function finish(o={}){
  const w=BW,h=BH,out=new Uint8ClampedArray(BUF.length);
  const A=(x,y)=>(x<0||y<0||x>=w||y>=h)?0:BUF[(y*w+x)*4+3];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    if(BUF[i+3]){
      let f=1;
      if(!o.flat){
        f=1.1-0.16*y/h;
        if(!A(x,y-1))f*=1.2;else if(!A(x-1,y))f*=1.08;
        if(!A(x,y+1))f*=.72;else if(!A(x+1,y))f*=.88;
        f+=(rand()-.5)*.07;
      }
      out[i]=BUF[i]*f;out[i+1]=BUF[i+1]*f;out[i+2]=BUF[i+2]*f;out[i+3]=255;
    }else if(!o.noOutline&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1))){
      out[i]=22;out[i+1]=12;out[i+2]=20;out[i+3]=255;
    }
  }
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const c=cv.getContext('2d');c.putImageData(new ImageData(out,w,h),0,0);
  return cv;
}
function canvasTex(cv){const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t}

/* registro de sprites: cada um tem N frames e variantes de cor (status) geradas sob demanda */
const SPR={};
const TINT=[null,[255,122,26,.5],[150,225,255,.6],[255,240,110,.55],[255,255,255,.9],[170,220,255,.32],[28,16,12,.62]]; // 0 normal,1 burn,2 frozen,3 shock,4 flash,5 chill,6 carbonizado
function defSprite(key,w,h,n,draw,o={}){
  const geo=new THREE.PlaneGeometry(w*PXU,h*PXU);if(!o.center)geo.translate(0,h*PXU/2,0);
  SPR[key]={key,w,h,n,draw,o,geo,cv:{},tex:{}};
}
function spriteCanvas(key,f,v){
  const S=SPR[key],id=f*8+v;
  if(S.cv[id])return S.cv[id];
  let base=S.cv[f*8];
  if(!base){
    let hs=0;for(let i=0;i<key.length;i++)hs=(hs*31+key.charCodeAt(i))>>>0;
    srand(hs+f*977);
    if(S.o.raw)base=S.cv[f*8]=S.draw(f);
    else{newBuf(S.w,S.h);S.draw(f);base=S.cv[f*8]=finish(S.o)}
  }
  if(v===0)return base;
  const t=TINT[v],cv=document.createElement('canvas');cv.width=S.w;cv.height=S.h;
  const c=cv.getContext('2d');c.drawImage(base,0,0);c.globalCompositeOperation='source-atop';
  c.fillStyle=`rgba(${t[0]},${t[1]},${t[2]},${t[3]})`;c.fillRect(0,0,S.w,S.h);
  return S.cv[id]=cv;
}
function spriteTex(key,f,v){const S=SPR[key],id=f*8+v;return S.tex[id]||(S.tex[id]=canvasTex(spriteCanvas(key,f,v)))}
const mShadow=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28,depthWrite:false});
/* =====================================================================
   VOXELS: cada quadro de pixel art vira um modelo 3D de blocos.
   A espessura vem da distância até a borda (mais grosso no meio), e as faces
   da frente e de trás são mescladas em tiras da mesma cor para ficar leve.
   ===================================================================== */
const VXC={},_vc=new THREE.Color();
const VB=.62;                                  // compensa a luz (hemisfério + sol) para manter as cores da pixel art
const VMAT=new THREE.MeshLambertMaterial({vertexColors:true,color:new THREE.Color(VB,VB,VB)});
function voxPixels(key,f){
  const S=SPR[key];let cv;
  if(S.o.raw)cv=spriteCanvas(key,f,0);
  else{let hs=0;for(let i=0;i<key.length;i++)hs=(hs*31+key.charCodeAt(i))>>>0;srand(hs+f*977);newBuf(S.w,S.h);S.draw(f);cv=finish(Object.assign({},S.o,{noOutline:true}))}
  return cv.getContext('2d').getImageData(0,0,S.w,S.h).data;
}
function voxGeo(key,f){
  const S=SPR[key];f=Math.max(0,Math.min(S.n-1,f|0));const id=key+'|'+f;if(VXC[id])return VXC[id];
  const w=S.w,h=S.h,px=voxPixels(key,f),V=PXU,K=S.o.vk||Math.max(2,Math.min(9,Math.round(Math.min(w,h)/4.5)));   // profundidade máxima (em pixels, para cada lado)
  const A=new Uint8Array(w*h),D=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++)A[i]=px[i*4+3]>128?1:0;
  const at=(x,y)=>(x<0||y<0||x>=w||y>=h)?0:A[y*w+x];
  // distância até a borda (chamfer em duas passadas)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!A[i]){D[i]=0;continue}
    D[i]=Math.min(K,1+Math.min(x>0?D[i-1]:0,y>0?D[i-w]:0))}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(!A[i])continue;
    D[i]=Math.min(D[i],1+Math.min(x<w-1?D[i+1]:0,y<h-1?D[i+w]:0))}
  // perfil arredondado: cada parte vira um "cilindro" com profundidade igual à metade da própria largura.
  // r = maior distância à borda por perto (filtro de máximo separável); profundidade = quarto de elipse de raio r.
  if(!S.o.flat&&!S.o.vflat){
    const M1=new Uint8Array(w*h),R=new Uint8Array(w*h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let m=0;for(let k=Math.max(0,x-K);k<=Math.min(w-1,x+K);k++)if(D[y*w+k]>m)m=D[y*w+k];M1[y*w+x]=m}
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let m=0;for(let k=Math.max(0,y-K);k<=Math.min(h-1,y+K);k++)if(M1[k*w+x]>m)m=M1[k*w+x];R[y*w+x]=m}
    for(let i=0;i<w*h;i++)if(A[i]){const r=Math.max(D[i],Math.min(R[i],D[i]*3)),e=r-D[i];D[i]=Math.max(1,Math.round(Math.sqrt(r*r-e*e)))}
  }
  if(S.o.flat||S.o.vflat)for(let i=0;i<w*h;i++)if(A[i])D[i]=1;
  const T=(x,y)=>(x<0||y<0||x>=w||y>=h)?0:D[y*w+x];
  const pos=[],nor=[],col=[],uv=[],idx=[];
  const oy=S.o.center?h/2:h;
  const X=x=>(x-w/2)*V,Y=y=>(oy-y)*V;
  const C=i=>{_vc.setRGB(px[i*4]/255,px[i*4+1]/255,px[i*4+2]/255,THREE.SRGBColorSpace);return _vc};
  const quad=(p,n,c,vy)=>{const b=pos.length/3;for(let k=0;k<4;k++){pos.push(p[k*3],p[k*3+1],p[k*3+2]);nor.push(n[0],n[1],n[2]);col.push(c.r,c.g,c.b);uv.push(.5,vy)}
    idx.push(b,b+1,b+2,b,b+2,b+3)};
  // frente e trás: tiras horizontais da mesma cor e espessura.
  // A face de trás usa o quadro "de costas" do sprite (quando existe), senão o rosto aparecia dos dois lados.
  const fb=S.n===12&&f<6?f+6:S.n===8&&f<4?f+4:-1,pb=fb>=0?voxPixels(key,fb):px;
  const BK=new Uint32Array(w*h);for(let i=0;i<w*h;i++){const q=pb[i*4+3]>128?pb:px;BK[i]=q[i*4]<<16|q[i*4+1]<<8|q[i*4+2]}
  const FR=new Uint32Array(w*h);for(let i=0;i<w*h;i++)FR[i]=px[i*4]<<16|px[i*4+1]<<8|px[i*4+2];
  const CH_=v=>{_vc.setRGB((v>>16&255)/255,(v>>8&255)/255,(v&255)/255,THREE.SRGBColorSpace);return _vc};
  for(const [CC,s] of [[FR,1],[BK,-1]])for(let y=0;y<h;y++){let x=0;while(x<w){const i=y*w+x;if(!A[i]){x++;continue}
    const cv=CC[i],t=D[i];let e=x+1;
    while(e<w){const j=y*w+e;if(!A[j]||D[j]!==t||CC[j]!==cv)break;e++}
    const c=CH_(cv),z=t*V,x0=X(x),x1=X(e),y0=Y(y+1),y1=Y(y),vy=1-y/h;
    if(s>0)quad([x0,y0,z, x1,y0,z, x1,y1,z, x0,y1,z],[0,0,1],c,vy);
    else quad([x1,y0,-z, x0,y0,-z, x0,y1,-z, x1,y1,-z],[0,0,-1],c,vy);
    x=e}}
  // laterais: onde o vizinho é mais fino (ou vazio)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!A[i])continue;const t=D[i],c=C(i),vy=1-y/h;
    const x0=X(x),x1=X(x+1),y0=Y(y+1),y1=Y(y);
    const side=(tn,mk)=>{if(tn>=t)return;if(tn===0)mk(-t*V,t*V);else{mk(tn*V,t*V);mk(-t*V,-tn*V)}};
    side(T(x+1,y),(za,zb)=>quad([x1,y0,zb, x1,y0,za, x1,y1,za, x1,y1,zb],[1,0,0],c,vy));
    side(T(x-1,y),(za,zb)=>quad([x0,y0,za, x0,y0,zb, x0,y1,zb, x0,y1,za],[-1,0,0],c,vy));
    side(T(x,y-1),(za,zb)=>quad([x0,y1,zb, x1,y1,zb, x1,y1,za, x0,y1,za],[0,1,0],c,vy));
    side(T(x,y+1),(za,zb)=>quad([x0,y0,za, x1,y0,za, x1,y0,zb, x0,y0,zb],[0,-1,0],c,vy));
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeBoundingSphere();
  return VXC[id]=g;
}
/* tingimento por estado (queimando, congelado, choque, golpe, frio, carbonizado) */
const TINTC=[[1,1,1],[1.6,.8,.45],[.65,1.05,1.7],[1.6,1.6,.65],[4,4,4],[.82,1,1.35],[.22,.18,.16]];
/* quadros "de costas" não são usados no 3D: o modelo gira para a direção em que anda */
const frontF=(key,f)=>{const n=SPR[key].n;return n===12&&f>=6?f-6:n===8&&f>=4?f-4:f};   // a parte de trás do modelo já vem do quadro de costas
const BACKS=new Set();
function makeSpr(key,o={}){
  const S=SPR[key];
  const mat=VMAT.clone();
  const spr=new THREE.Mesh(voxGeo(key,0),mat);
  const g=new THREE.Group();g.add(spr);
  if(!o.noShadow){const sh=new THREE.Mesh(discG,mShadow);sh.rotation.x=-Math.PI/2;sh.position.set(0,.04,0);sh.scale.set(S.w*PXU*.34,S.w*PXU*.26,1);g.add(sh)}
  return {g,spr,mat,key,k:0};
}
function setSpr(o,f,v){f=frontF(o.key,f);const k=f*8+v;if(o.k!==k){o.k=k;o.spr.geometry=voxGeo(o.key,f);const t=TINTC[v]||TINTC[0];o.mat.color.setRGB(t[0]*VB,t[1]*VB,t[2]*VB)}}

