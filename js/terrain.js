'use strict';
/* =====================================================================
   TERRENO EM VOXELS: rochas, ruínas e muralhas geradas por ruído (FastNoiseLite).
   - O mundo é dividido em chunks de 32×32 blocos (1 bloco = 1 unidade).
   - Cada chunk vira UMA malha, montada com greedy meshing: faces vizinhas
     iguais são fundidas num retângulo só, então o terreno pesa pouco.
   - O mesmo ruído decide colisão (jogador e monstros) e o flow field: um mapa
     de distâncias até o jogador que faz a horda contornar os obstáculos.
   Cada área tem uma semente fixa, então o mapa é o mesmo toda vez que você volta.
   ===================================================================== */
const TC_S=32,TC_H=4,TERR_R=3;                 // tamanho do chunk, altura máxima, raio de chunks visíveis
const ARENA_R=60;                              // raio de cada área: além disso, paredões de rocha fecham o mapa
const TERR={on:false,biome:0,nz:null,data:new Map(),meshes:new Map(),clears:[],lastK:NaN,last:null,roofs:[]};
/* estilo de cada ato: rochas espalhadas ou muros de ruína, cores do corpo e do topo (3 tons cada) */
const TSTYLE=[
  {kind:'rocks',th:.5,maxH:2,cols:[0xa8926a,0xb49e74,0x9c8862],cap:[0xcab486,0xd4be90,0xbea87c]},    // I: arenito da costa
  {kind:'rocks',th:.46,maxH:3,cols:[0x66665e,0x72726a,0x5c5c56],cap:[0x4f7a2e,0x5e8a36,0x46702a]},    // II: pedra com musgo
  {kind:'walls',th:.62,maxH:3,cols:[0x6e7078,0x7a7c82,0x64666e],cap:[0x8e9098,0x9a9ca2,0x84868e]},    // III: muros da prisão
  {kind:'walls',th:.58,maxH:3,cols:[0x8a7450,0x967e58,0x7e6a48],cap:[0x5f7a34,0xa88e60,0x4f6a2a]},    // IV: templo Vaal
  {kind:'rocks',th:.44,maxH:4,cols:[0x3c3234,0x463a3a,0x342c2e],cap:[0x4e3e3a,0x6a3422,0x564438]},    // V: basalto com brasas
  {kind:'town',maxH:4,   // cidade: tons 0-7 muralha, torres, canteiros, casas de fora, fonte; 8+ casas dos NPCs e móveis (veja HOUSES)
   cols:[0x8a8478,0x969084,0x6e6a64,0x6a4a2e,0xc8b89a,0xb8a888,0xa89878,0xa8a49a,
         0x7e766c,0xffa040,0x5a2a20,0x5a3a24,  0xb8a8cc,0x9fd8ff,0x4a2a3a,0x6a4a3a,0x40e0d0,  0xa88a60,0xe8c070,0x5a3a24,0x6a4a2e,  0xd0c8b0,0xe8f0ff,0x5a3a24,0x4a3a2a],
   cap: [0xa8a294,0xb4ae9e,0x86827a,0x4f8a34,0x9a3a2a,0x7a4a2a,0x4a5262,0xc8c4b8,
         0x948c80,0x948c80,0xffa040,0x9aa0a8,  0xc8b8dc,0xc8b8dc,0x7aa8ff,0x7a3aa0,0x9ffff0,  0xb89a70,0xb89a70,0xa83a2a,0xd8c8a0,  0xe0d8c0,0xe0d8c0,0x6a5a9a,0x5a9ad8]}
];
/* textura de um bloco (16×16 em pixel art): chanfro claro em cima/esquerda, escuro embaixo/direita, granulado.
   As coordenadas de textura vêm da posição no mundo, então um retângulo fundido pelo greedy meshing
   continua mostrando um bloco por unidade. */
const TTEX=(()=>{
  const N=16,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d'),im=c.createImageData(N,N),d=im.data;
  srand(4242);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let v=.93+rand()*.07;
    if(x===0||y===0)v=1.04;else if(x===N-1||y===N-1)v=.72;else if(x===N-2||y===N-2)v=.86;
    if(rand()<.06)v*=.82;
    const i=(y*N+x)*4,g=Math.min(255,Math.round(245*v));d[i]=d[i+1]=d[i+2]=g;d[i+3]=255;
  }
  c.putImageData(im,0,0);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapLinearFilter;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t})();
const TMAT=new THREE.MeshLambertMaterial({vertexColors:true,map:TTEX,color:new THREE.Color(VB*1.25,VB*1.25,VB*1.25)});

function terrNoise(seed){
  const FN=FastNoiseLite,mk=(s,f,type)=>{const n=new FN(seed*7919+s);n.SetNoiseType(type||FN.NoiseType.OpenSimplex2);n.SetFrequency(f);return n};
  const mask=mk(1,.045);mask.SetFractalType(FN.FractalType.FBm);mask.SetFractalOctaves(3);
  const cell=mk(2,.03,FN.NoiseType.Cellular);cell.SetCellularReturnType(FN.CellularReturnType.Distance2Sub);cell.SetCellularDistanceFunction(FN.CellularDistanceFunction.Euclidean);
  const houseE=mk(8,.085,FN.NoiseType.Cellular);houseE.SetCellularReturnType(FN.CellularReturnType.Distance2Sub);
  const houseV=mk(8,.085,FN.NoiseType.Cellular);houseV.SetCellularReturnType(FN.CellularReturnType.CellValue);
  return {mask,cell,houseE,houseV,wx:mk(3,.025),wz:mk(4,.025),hgt:mk(5,.09),gap:mk(6,.07),tone:mk(7,.4,FN.NoiseType.Value)};
}
/* uma célula do mundo: altura (0 a 4; 0 = chão livre) nos 3 bits de baixo e tom (0 a 31) nos de cima */
function terrGen(ix,iz){
  const S=TSTYLE[TERR.biome],N=TERR.nz,x=ix+.5,z=iz+.5;
  if(S.kind==='town')return townGen(x,z,N);
  for(const c of TERR.clears){const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz<c.r*c.r)return 0}
  if(SEA.on&&z<shoreZ(x)+5)return 0;                                     // nada de pedra no mar nem na areia molhada
  const hv0=TERR.nz.hgt.GetNoise(x,z)*.5+.5,rr=Math.hypot(x,z),edge=ARENA_R+TERR.nz.wx.GetNoise(x*.7,z*.7)*4;
  if(rr>edge){const t=Math.min(2,Math.floor((TERR.nz.tone.GetNoise(x,z)*.5+.5)*3));return (rr>edge+1.5||hv0>.45?4:3)|t<<3}   // borda da área: paredão
  const wx=x+N.wx.GetNoise(x,z)*9,wz=z+N.wz.GetNoise(x,z)*9;              // domain warp: contornos orgânicos
  let h=0;
  const m=N.mask.GetNoise(wx,wz),hv=N.hgt.GetNoise(x,z)*.5+.5;
  if(m>S.th)h=1+Math.floor((m-S.th)/(1-S.th)*S.maxH*2.2+hv*.8);
  if(S.kind==='walls'){                                                   // muros: bordas das células de Voronoi, com brechas
    const e=N.cell.GetNoise(wx*.6+x*.4,wz*.6+z*.4);
    if(e<-.93&&N.gap.GetNoise(x,z)<.25)h=Math.max(h,hv>.55?3:2);
    else if(e<-.9&&hv>.7)h=Math.max(h,1);                                 // restos de muro
  }
  h=Math.min(h,S.maxH);if(!h)return 0;
  const t=Math.min(2,Math.floor((N.tone.GetNoise(x,z)*.5+.5)*3));
  return h|t<<3;
}
/* ---------- cidade: praça murada (raio 24,6), torres, fonte, canteiros e casas do lado de fora ---------- */
/* casas dos NPCs, com interior: paredes de 3 blocos com porta aberta e janelas (terreno, com colisão),
   móveis por dentro (também terreno) e telhado separado, que some quando você entra.
   [x0,x1)×[z0,z1); porta: s = +z, e = +x, w = -x; tons: parede, janela; roof = cor do telhado; furn = móveis [x0,x1,z0,z1,altura,tom] */
const HOUSES=[
  {id:'smith',name:'Forja',x0:-36,x1:-16,z0:-35,z1:-18,door:'s',wall:8,win:9,roof:0x50525e,floor:0x4a4440,
   furn:[[-35,-30,-34,-31,2,10],[-35,-33,-31,-28,1,10],[-23,-20,-34,-32,2,10],                 // fornalha grande, carvoeira, fundição
         [-29,-24,-34,-33,2,11],[-18,-17,-32,-24,2,11],[-35,-32,-24,-22,1,11],[-29,-25,-27,-25,1,11]]},   // estantes de armas, bancada de ferramentas, mesa de trabalho
  {id:'orb',name:'Loja de Orbs',x0:16,x1:36,z0:-35,z1:-18,door:'s',wall:12,win:13,roof:0x5a2a7a,floor:0x3a2a48,
   furn:[[17,35,-34,-33,2,14],[17,18,-32,-24,2,14],[34,35,-32,-24,2,14],[21,31,-29,-28,1,15],  // prateleiras (fundo e laterais), balcão
         [17,19,-21,-20,2,16],[33,35,-21,-20,2,16],[25,27,-24,-23,1,16]]},                     // cristais na entrada e no pedestal
  {id:'quest',name:'Quartel',x0:-46,x1:-29,z0:-6,z1:14,door:'e',wall:17,win:18,roof:0x8a2a22,floor:0x5a4030,
   furn:[[-45,-43,-5,-2,1,19],[-45,-43,0,3,1,19],[-45,-43,5,8,1,19],[-45,-43,10,13,1,19],    // beliches
         [-40,-36,2,6,1,20],[-41,-33,-5,-4,2,11]]},                                              // mesa de mapas, estante de armas
  {id:'carto',name:'Casa do Cartógrafo',x0:29,x1:46,z0:-6,z1:14,door:'w',wall:21,win:22,roof:0x2a4a7a,floor:0x4a4038,
   furn:[[44,45,-5,13,2,23],[30,44,-5,-4,2,23],[38,44,12,13,2,23],[34,39,2,6,1,24],[41,42,8,9,1,24]]}   // estantes de livros, mesa de mapas, globo
];
function houseCell(x,z){
  for(const H of HOUSES){
    if(x<H.x0||x>=H.x1||z<H.z0||z>=H.z1)continue;
    for(const f of H.furn)if(x>=f[0]&&x<f[1]&&z>=f[2]&&z<f[3])return f[4]|f[5]<<3;
    const e=Math.min(x-H.x0,H.x1-x,z-H.z0,H.z1-z);
    if(e>1)return 0;                                                                      // chão de dentro
    const front=H.door==='s'?z>H.z1-1:H.door==='e'?x>H.x1-1:x<H.x0+1;
    if(front){const a=Math.abs(H.door==='s'?x-(H.x0+H.x1)/2:z-(H.z0+H.z1)/2);
      if(a<1.1)return 0;                                                                  // porta aberta (2 blocos)
      if(a>2.4&&a<4.1)return 3|H.win<<3}                                                  // janelas da frente
    return 3|H.wall<<3;
  }
  return -1;
}
const TOWN_R=52,TBEDS=[[-12,18],[12,18],[-22,-10],[22,-10],[-8,38],[8,38]];
function townGen(x,z,N){
  const r=Math.hypot(x,z),T=(h,t)=>h|t<<3;
  {const d=Math.hypot(x,z-7);if(d<2.7)return d>1.7?T(1,7):d<.6?T(2,7):0}           // fonte: borda, água e coluna no meio
  for(const [bx,bz] of TBEDS)if(Math.abs(x-bx)<2.2&&Math.abs(z-bz)<1.1)return T(1,3);    // canteiros
  {const h=houseCell(x,z);if(h>=0)return h}                                              // casas dos NPCs
  if(r<TOWN_R)return 0;                                                                  // praça livre
  for(let k=0;k<16;k++){const a=k*Math.PI/8+Math.PI/16;if(Math.hypot(x-Math.cos(a)*53.4,z-Math.sin(a)*53.4)<2.6)return T(4,2)}   // torres
  for(const sx of [-4.6,4.6])if(Math.hypot(x-sx,z+53)<2.2)return T(4,2);                  // torres do portão
  if(r<55){                                                                               // muralha com ameias
    const a=Math.atan2(z,x),n=Math.floor((a+Math.PI)*54/1.4),merlon=r>54&&n%2===0;
    return T(merlon?3:2,N.tone.GetNoise(x,z)>0?1:0)}
  if(r<57||r>95)return 0;                                                                // rua junto da muralha
  if(N.houseE.GetNoise(x,z)<-.84)return 0;                                               // ruas entre as casas
  const v=N.houseV.GetNoise(x,z)*.5+.5;
  return T(2+Math.min(2,Math.floor(v*3)),4+Math.floor(v*997)%3);                       // casas: altura e telhado pela "casa" (célula)
}
/* telhado (degraus de voxel, duas águas no lado comprido) e piso de madeira/pedra de cada casa */
function townRoofs(){
  for(const H of HOUSES){
    const W=H.x1-H.x0+2,D=H.z1-H.z0+2,alongX=W>=D,S=alongX?D:W,RH=Math.ceil(S/3);
    const V=(x,y,z)=>{if(y<0||x<0||z<0||x>=W||z>=D)return 0;const e=alongX?Math.min(z,D-1-z):Math.min(x,W-1-x);const top=Math.min(RH,1+Math.floor(e/1.5));return y<top?(y===top-1?2:1):0};
    const c=new THREE.Color(H.roof),cl=c.clone().multiplyScalar(1.25);
    const g=greedyGeo([W,RH,D],V,ty=>ty===2?cl.getHex():c.getHex(),H.x0-1,3,H.z0-1);
    const roof=new THREE.Mesh(g,TMAT);scene.add(roof);
    const ft=TTEX.clone();ft.needsUpdate=true;ft.repeat.set(H.x1-H.x0,H.z1-H.z0);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(H.x1-H.x0-.02,H.z1-H.z0-.02),new THREE.MeshLambertMaterial({map:ft,color:H.floor}));
    fl.rotation.x=-Math.PI/2;fl.position.set((H.x0+H.x1)/2,.03,(H.z0+H.z1)/2);scene.add(fl);
    TERR.roofs.push({H,roof,fl,op:1});
  }
}
/* telhado some (devagar) quando o personagem está dentro da casa */
function townRoofTick(dt){
  for(const R of TERR.roofs){const H=R.H,inside=P.pos.x>H.x0&&P.pos.x<H.x1&&P.pos.z>H.z0&&P.pos.z<H.z1;
    R.op=Math.max(0,Math.min(1,R.op+(inside?-dt:dt)*4));R.roof.visible=R.op>.02;
    if(R.roof.material===TMAT&&R.op<1){R.roof.material=TMAT.clone();R.roof.material.transparent=true}
    if(R.roof.material!==TMAT)R.roof.material.opacity=R.op;
    // nomes e brilhos de quem está dentro só aparecem com você lá dentro (senão vazavam pelo telhado)
    for(const o of ZOBJ)if(o.extra.length&&o.x>H.x0&&o.x<H.x1&&o.z>H.z0&&o.z<H.z1)for(const e of o.extra)e.visible=R.op<.5}
}
function terrData(cx,cz,k){
  const d=new Uint8Array(TC_S*TC_S),x0=cx*TC_S,z0=cz*TC_S;
  for(let j=0;j<TC_S;j++)for(let i=0;i<TC_S;i++)d[j*TC_S+i]=terrGen(x0+i,z0+j);
  TERR.data.set(k,d);return d;
}
const terrKey=(cx,cz)=>(cx+32768)*65536+cz+32768;
function terrCell(ix,iz){
  if(!TERR.on)return 0;
  const cx=Math.floor(ix/TC_S),cz=Math.floor(iz/TC_S),k=terrKey(cx,cz);
  let d;if(k===TERR.lastK)d=TERR.last;else{d=TERR.data.get(k)||terrData(cx,cz,k);TERR.lastK=k;TERR.last=d}
  return d[(iz-cz*TC_S)*TC_S+ix-cx*TC_S];
}
const terrH=(ix,iz)=>terrCell(ix,iz)&7;
const solidAt=(x,z)=>TERR.on&&terrH(Math.floor(x),Math.floor(z))>0;

/* ---------- malha de um chunk (greedy meshing) ---------- */
const _tc=new THREE.Color();
function terrMesh(cx,cz){
  const S=TSTYLE[TERR.biome],ox=cx*TC_S,oz=cz*TC_S;
  // tipo do voxel: 0 vazio, ímpar = corpo, par = topo da coluna (cor do "cap"), 99 = chão abaixo do mundo
  const V=(x,y,z)=>{if(y<0)return 99;if(y>=TC_H)return 0;const c=terrCell(ox+x,oz+z),h=c&7;if(y>=h)return 0;return 1+(c>>3)*2+(y===h-1?1:0)};   // 1 + tom*2 (+1 se for o topo da coluna)
  const g=greedyGeo([TC_S,TC_H,TC_S],V,ty=>(ty-1)&1?S.cap[(ty-1)>>1]:S.cols[(ty-1)>>1],ox,0,oz);
  if(!g)return null;
  const m=new THREE.Mesh(g,TMAT);m.matrixAutoUpdate=false;scene.add(m);
  return m;
}
/* greedy meshing genérico: dims [x,y,z], V(x,y,z) = tipo do voxel (0 vazio, 99 sólido sem face), hex(tipo) = cor; origem em ox,oy,oz */
function greedyGeo(dims,V,hex,ox,oy,oz){
  const pos=[],nor=[],col=[],uv=[],idx=[];
  for(let d=0;d<3;d++){
    const u=(d+1)%3,v=(d+2)%3,x=[0,0,0],q=[0,0,0];q[d]=1;
    const W=dims[u],H=dims[v],mask=new Int16Array(W*H);
    for(x[d]=-1;x[d]<dims[d];){
      let n=0;
      for(x[v]=0;x[v]<H;x[v]++)for(x[u]=0;x[u]<W;x[u]++,n++){
        const a=V(x[0],x[1],x[2]),b=V(x[0]+q[0],x[1]+q[1],x[2]+q[2]);
        // a face pertence ao voxel sólido, e só entra se esse voxel for deste chunk
        mask[n]=(a&&!b&&a!==99&&x[d]>=0)?a:(!a&&b&&b!==99&&x[d]<dims[d]-1)?-b:0;
      }
      x[d]++;n=0;
      for(let j=0;j<H;j++)for(let i=0;i<W;){
        const c=mask[n];if(!c){i++;n++;continue}
        let w=1;while(i+w<W&&mask[n+w]===c)w++;
        let h=1;
        grow:for(;j+h<H;h++)for(let k=0;k<w;k++)if(mask[n+k+h*W]!==c)break grow;
        x[u]=i;x[v]=j;
        const du=[0,0,0],dv=[0,0,0];du[u]=w;dv[v]=h;
        const b=pos.length/3,ty=Math.abs(c);
        for(const [a1,a2] of [[0,0],[1,0],[1,1],[0,1]]){const px=ox+x[0]+du[0]*a1+dv[0]*a2,py=oy+x[1]+du[1]*a1+dv[1]*a2,pz=oz+x[2]+du[2]*a1+dv[2]*a2;
          pos.push(px,py,pz);if(d===1)uv.push(px,pz);else if(d===0)uv.push(pz,py);else uv.push(px,py)}   // UV em unidades do mundo: 1 bloco = 1 textura
        const nn=[0,0,0];nn[d]=c>0?1:-1;
        _tc.setHex(hex(ty));
        const f=d===1?(c>0?1.08:.6):d===0?.86:.78;                       // topo mais claro, laterais mais escuras
        for(let k=0;k<4;k++){nor.push(nn[0],nn[1],nn[2]);col.push(_tc.r*f,_tc.g*f,_tc.b*f)}
        if(c>0)idx.push(b,b+1,b+2,b,b+2,b+3);else idx.push(b,b+2,b+1,b,b+3,b+2);
        for(let l=0;l<h;l++)for(let k=0;k<w;k++)mask[n+k+l*W]=0;
        i+=w;n+=w;
      }
    }
  }
  if(!idx.length)return null;
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();
  return g;
}

/* ---------- liga/desliga por zona e carrega os chunks em volta do jogador ---------- */
function terrainClear(){
  for(const m of TERR.meshes.values())if(m){scene.remove(m);m.geometry.dispose()}
  for(const R of TERR.roofs){scene.remove(R.roof,R.fl);R.roof.geometry.dispose();if(R.roof.material!==TMAT)R.roof.material.dispose();R.fl.geometry.dispose();R.fl.material.map.dispose();R.fl.material.dispose()}TERR.roofs.length=0;
  TERR.meshes.clear();TERR.data.clear();TERR.clears.length=0;TERR.on=false;TERR.town=false;TERR.lastK=NaN;TERR.last=null;FLOW.ok=false;
}
function terrainStart(z){
  terrainClear();
  const town=z&&z.type==='town';
  if(!z||(z.type!=='area'&&z.type!=='atlas'&&z.type!=='beach'&&!town)||!TSTYLE[z.biome])return;   // a praia de chegada também é uma arena (raio ARENA_R)
  let s=0;for(const ch of z.id+':'+z.biome)s=(s*31+ch.charCodeAt(0))>>>0;
  TERR.biome=z.biome;TERR.nz=terrNoise(s%100000);TERR.on=true;TERR.town=town;
  if(town){terrainTick(99);townRoofs();return}                            // cidade: muralha, casas e telhados; sem flow field
  TERR.clears.push({x:P.pos.x,z:P.pos.z,r:13});                          // começo livre
  for(const o of ZOBJ)TERR.clears.push({x:o.x,z:o.z,r:6});                // checkpoint e outros objetos
  terrainTick(99);flowBuild();
}
function terrainTick(budget=2){
  if(!TERR.on)return;
  const pcx=Math.floor(P.pos.x/TC_S),pcz=Math.floor(P.pos.z/TC_S);
  for(const [k,m] of TERR.meshes){const cx=Math.floor(k/65536)-32768,cz=k%65536-32768;
    if(Math.abs(cx-pcx)>TERR_R+1||Math.abs(cz-pcz)>TERR_R+1){if(m){scene.remove(m);m.geometry.dispose()}TERR.meshes.delete(k)}}
  for(let r=0;r<=TERR_R&&budget>0;r++)for(let i=-r;i<=r&&budget>0;i++)for(let j=-r;j<=r&&budget>0;j++){
    if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;
    const k=terrKey(pcx+i,pcz+j);if(TERR.meshes.has(k))continue;
    TERR.meshes.set(k,terrMesh(pcx+i,pcz+j));budget--;
  }
}

/* ---------- colisão: círculo contra os blocos ---------- */
function terrFree(x,z,maxR=12){
  if(!solidAt(x,z))return {x,z};
  const ix=Math.floor(x),iz=Math.floor(z);
  for(let r=1;r<=maxR;r++){let best=null,bd=1e9;
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(Math.max(Math.abs(i),Math.abs(j))!==r||terrH(ix+i,iz+j))continue;
      const cx=ix+i+.5,cz=iz+j+.5,d=(cx-x)**2+(cz-z)**2;if(d<bd){bd=d;best={x:cx,z:cz}}}
    if(best)return best}
  return {x,z};
}
function terrCollide(p,r){
  if(!TERR.on)return;
  if(solidAt(p.x,p.z)){const f=terrFree(p.x,p.z);p.x=f.x;p.z=f.z}
  for(let gx=Math.floor(p.x-r);gx<=Math.floor(p.x+r);gx++)for(let gz=Math.floor(p.z-r);gz<=Math.floor(p.z+r);gz++){
    if(!terrH(gx,gz))continue;
    const qx=Math.max(gx,Math.min(gx+1,p.x)),qz=Math.max(gz,Math.min(gz+1,p.z)),dx=p.x-qx,dz=p.z-qz,d2=dx*dx+dz*dz;
    if(d2<r*r&&d2>1e-9){const d=Math.sqrt(d2),k=(r-d)/d;p.x+=dx*k;p.z+=dz*k}
  }
}
/* ponto livre e alcançável para nascer um monstro (tenta outros ângulos se cair na pedra) */
function terrSpawn(ox,oz,d,a){
  for(let t=0;t<10;t++){const x=ox+Math.cos(a)*d,z=oz+Math.sin(a)*d;if(!solidAt(x,z)&&flowReach(x,z))return {x,z};a+=2.4}
  return terrFree(ox+Math.cos(a)*d,oz+Math.sin(a)*d);
}

/* =====================================================================
   FLOW FIELD: distância (Dijkstra, 8 direções) de cada célula até o jogador,
   numa grade de 112×112 em volta dele. Recalculado algumas vezes por segundo;
   cada monstro só olha os vizinhos da própria célula, então o custo não cresce com a horda.
   ===================================================================== */
const FW=112,FN=FW*FW,FLOW={d:new Int32Array(FN),b:new Uint8Array(FN),ox:0,oz:0,t:0,ok:false,
  q:[0,1,2,3].map(()=>new Int32Array(FN)),ql:new Int32Array(4),ms:0};
const FBIG=1<<30;
/* custo inteiro: 2 em linha reta, 3 na diagonal (≈ 2·√2). Com custos pequenos dá para usar
   o algoritmo de Dial (4 filas em rodízio) em vez de um heap: bem mais rápido. Distância real ≈ d/2. */
const FN8=[[1,0,2],[-1,0,2],[0,1,2],[0,-1,2],[1,1,3],[1,-1,3],[-1,1,3],[-1,-1,3]];
const FDX=Int32Array.from(FN8,v=>v[0]),FDZ=Int32Array.from(FN8,v=>v[1]),FDW=Int32Array.from(FN8,v=>v[2]);
function flowBuild(){
  if(!TERR.on){FLOW.ok=false;return}
  const t0=performance.now();
  const ox=Math.floor(P.pos.x)-FW/2,oz=Math.floor(P.pos.z)-FW/2,D=FLOW.d,B=FLOW.b,Q=FLOW.q,QL=FLOW.ql;
  FLOW.ox=ox;FLOW.oz=oz;D.fill(FBIG);
  // células bloqueadas: copia direto dos dados de cada chunk
  for(let j=0;j<FW;j++){const gz=oz+j,cz=Math.floor(gz/TC_S),lz=gz-cz*TC_S;
    for(let i=0;i<FW;){const gx=ox+i,cx=Math.floor(gx/TC_S),lx=gx-cx*TC_S,k=terrKey(cx,cz);
      const d=TERR.data.get(k)||terrData(cx,cz,k),n=Math.min(TC_S-lx,FW-i),row=lz*TC_S+lx,o=j*FW+i;
      for(let q=0;q<n;q++)B[o+q]=d[row+q]&7?1:0;
      i+=n}}
  const s=(FW/2)*FW+FW/2;D[s]=0;QL.fill(0);Q[0][0]=s;QL[0]=1;
  let left=1;
  for(let cur=0;left>0;cur++){
    const qb=Q[cur&3];
    for(let p=0;p<QL[cur&3];p++){
      const c=qb[p];left--;if(D[c]!==cur)continue;
      const cx=c%FW,cz=(c-cx)/FW;
      for(let q=0;q<8;q++){
        const dx=FDX[q],dz=FDZ[q],nx=cx+dx,nz=cz+dz;if(nx<0||nz<0||nx>=FW||nz>=FW)continue;
        const n=nz*FW+nx;if(B[n])continue;
        if(dx&&dz&&(B[cz*FW+nx]||B[nz*FW+cx]))continue;                // não corta quina de pedra
        const nd=cur+FDW[q];
        if(nd<D[n]){D[n]=nd;const b=nd&3;Q[b][QL[b]++]=n;left++}
      }
    }
    QL[cur&3]=0;
  }
  FLOW.ok=true;FLOW.t=0;FLOW.ms=performance.now()-t0;
}
function flowTick(dt){if(!TERR.on||TERR.town)return;FLOW.t+=dt;if(FLOW.t>=.2)flowBuild()}
function flowReach(x,z){
  if(!FLOW.ok)return true;
  const i=Math.floor(x)-FLOW.ox,j=Math.floor(z)-FLOW.oz;
  if(i<0||j<0||i>=FW||j>=FW)return true;
  return FLOW.d[j*FW+i]<FBIG;
}
/* linha de visão na grade do flow field, com folga lateral (o corpo do monstro também precisa passar) */
function flowLOS(x0,z0,x1,z1){
  const B=FLOW.b,dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);if(L<.01)return true;
  const n=Math.ceil(L/.4),px=-dz/L*.42,pz=dx/L*.42;
  const blk=(x,z)=>{const i=Math.floor(x)-FLOW.ox,j=Math.floor(z)-FLOW.oz;return i>=0&&j>=0&&i<FW&&j<FW&&B[j*FW+i]===1};
  for(let k=1;k<=n;k++){const x=x0+dx*k/n,z=z0+dz*k/n;if(blk(x,z)||blk(x+px,z+pz)||blk(x-px,z-pz))return false}
  return true;
}
/* para onde andar: false = caminho livre (vai reto até o jogador); true = segue o ponto em out.
   A linha de visão de cada monstro é testada ~4 vezes por segundo e guardada nele. */
function flowSteer(p,out,e){
  if(!FLOW.ok)return false;
  const i=Math.floor(p.x)-FLOW.ox,j=Math.floor(p.z)-FLOW.oz;
  if(i<1||j<1||i>=FW-1||j>=FW-1)return false;
  const D=FLOW.d,B=FLOW.b,c=j*FW+i,dv=D[c];
  if(dv>=FBIG)return false;
  if(dv*.5>Math.hypot(P.pos.x-p.x,P.pos.z-p.z)*1.15+1)e.los=false;        // caminho bem mais longo que a reta: com certeza há obstáculo
  else if(!(e.losAt>G.t)){e.losAt=G.t+.22+Math.random()*.1;e.los=flowLOS(p.x,p.z,P.pos.x,P.pos.z)}
  if(e.los)return false;                                                  // nada no caminho: reto
  let best=-1,bd=dv;
  for(let q=0;q<8;q++){const dx=FDX[q],dz=FDZ[q],n=(j+dz)*FW+i+dx;if(D[n]<bd&&!(dx&&dz&&(B[j*FW+i+dx]||B[(j+dz)*FW+i]))){bd=D[n];best=n}}
  if(best<0)return false;
  out.x=FLOW.ox+best%FW+.5;out.z=FLOW.oz+((best/FW)|0)+.5;return true;
}
