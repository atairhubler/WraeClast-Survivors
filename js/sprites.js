'use strict';
/* ---- personagem: Witch ---- */
defSprite('witch',40,48,12,F=>{   // 0-3 andar, 4-5 parada, 6-11 o mesmo de costas
  const back=F>=6,f=back?F-6:F;
  const walk=f<4,dy=walk?[0,-1,0,-1][f]:(f===5?-1:0),hs=walk?[0,-1,0,1][f]:0;
  const lf=walk&&f===1?2:0,rf=walk&&f===3?2:0;
  const SKIN=0xf0c9a2,ROBE=0x5a2a7a,HAIR=0x241528;
  cap(31,12+dy,31,44,1,0x6b4a2a);                                  // cajado
  rect(13,42-lf,5,3,0x2a1a22);rect(22,42-rf,5,3,0x2a1a22);          // botas
  poly([13,14+dy,27,14+dy,29,28+dy,11,28+dy],HAIR);                  // cabelo atrás
  poly([15,21+dy,25,21+dy,31+hs,43,9+hs,43],ROBE);                   // manto
  cap(18,27+dy,15+hs,42,.7,0x43205c);cap(22,27+dy,25+hs,42,.7,0x43205c);cap(20,31+dy,20+hs,42,.6,0x43205c);
  cap(16,24+dy,12+hs,41,.6,0x7a3fa0);
  rect(10+hs,41,21,2,0xc9a24a);                                      // barra dourada
  rect(15,29+dy,11,2,0x2b1740);if(!back)rect(19,29+dy,3,2,0xe2b857);   // cinto
  ell(20,22+dy,6.5,3,0x6a3590);                                      // ombros
  cap(14,23+dy,11,32+dy,2,ROBE);ell(11,33+dy,1.8,1.8,SKIN);          // braço esq.
  cap(26,23+dy,30,30+dy,2,ROBE);ell(31,31+dy,1.8,1.8,SKIN);          // braço dir. (segura cajado)
  if(!back){
    ell(20,17+dy,5,5.5,SKIN);                                        // cabeça
    rect(18,19+dy,1,2,0x1b1022);rect(22,19+dy,1,2,0x1b1022);rect(20,22+dy,1,1,0xb86a6a);
    rect(15,13+dy,3,5,HAIR);rect(23,13+dy,3,5,HAIR);
  }else{                                                             // de costas: cabelo longo cobre a nuca
    poly([14,15+dy,26,15+dy,27,31+dy,20,34+dy,13,31+dy],HAIR);ell(20,17+dy,5.5,5.5,HAIR);
    cap(17,20+dy,16,30+dy,.5,0x3a2440);cap(23,20+dy,24,30+dy,.5,0x3a2440);
  }
  ell(31,6+dy,3.2,3.2,0x7fe0f0);ell(31,5.5+dy,1.8,1.8,0xe8ffff);    // orbe
  cap(28,9+dy,29,5+dy,.8,0x6b4a2a);cap(34,9+dy,33,5+dy,.8,0x6b4a2a);
  poly([14,13+dy,17,8+dy,21,4+dy,26,1+dy,24,6+dy,26,13+dy],0x2e1740); // chapéu
  rect(15,10+dy,10,1,0xc9a24a);
  ell(20,13.5+dy,10,3,0x24122f);ell(20,13+dy,8,1.5,0x3a1c52);
});

/* ---- zumbis (inimigo e aliado) ---- */
const ZPAL={skin:0x6d8a55,skinD:0x4a6540,cloth:0x6a5a45,pants:0x4a4034,eye:0xe8e060};
const MPAL={skin:0x7fc4a8,skinD:0x4f8f78,cloth:0x3a4a66,pants:0x2a3550,eye:0x9ff3ff};
function drawZombie(F,p){
  const back=F>=4,f=F%4;
  const dy=[0,-1,0,-1][f],l0=f===1?2:0,l1=f===3?2:0,sw=[-1,0,1,0][f];
  rect(10,26,5,11-l0,p.pants);rect(18,26,5,11-l1,p.pants);
  rect(9,36-l0,6,2,p.skinD);rect(17,36-l1,6,2,p.skinD);
  rect(11,31,3,1,p.skinD);rect(19,33,3,1,p.skinD);                    // rasgos nas calças
  if(back){                                                           // de costas: braços esticados para frente quase somem
    cap(9,16+dy,7,22+dy+sw,1.9,p.skin);cap(23,16+dy,25,22+dy-sw,1.9,p.skin);
    poly([9,14+dy,23,14+dy,22,27,10,27],p.cloth);
    poly([13,17+dy,19,16+dy,18,24+dy,14,25+dy],p.skinD);for(let i=0;i<4;i++)put(16,17+i*2+dy,shade(p.skinD,.7));
    ell(16,9+dy,5.6,6,p.skinD);rect(12,4+dy,3,2,0x2a2a1a);rect(17,3+dy,3,2,0x2a2a1a);rect(14,7+dy,2,1,0x2a2a1a);
    rect(18,10+dy,2,2,0x8a2020);return;
  }
  poly([9,14+dy,23,14+dy,22,27,10,27],p.cloth);                       // camisa rasgada
  rect(12,25,3,3,p.skinD);rect(18,26,3,2,p.skinD);rect(16,25,2,3,p.cloth);
  ell(17,21+dy,2.2,2.2,0x6a1a1a);put(17,21+dy,0x3a0a0a);
  cap(9,16+dy,5,25+dy+sw,1.9,p.skin);ell(4.5,27+dy+sw,2,2.2,p.skinD);
  cap(23,16+dy,27,25+dy-sw,1.9,p.skin);ell(27.5,27+dy-sw,2,2.2,p.skinD);
  ell(16,9+dy,5.6,6,p.skin);ell(16,12.5+dy,4,3,p.skinD);
  rect(12,2+dy,3,2,0x2a2a1a);rect(17,3+dy,3,1,0x2a2a1a);              // cabelo ralo
  rect(13,8+dy,2,2,p.eye);rect(18,8+dy,2,2,p.eye);put(14,9+dy,0x201808);put(19,9+dy,0x201808);
  rect(14,12+dy,5,2,0x2a0f0f);put(15,12+dy,0xe8e0c8);put(17,12+dy,0xe8e0c8);
  rect(19,4+dy,2,3,0x8a2020);                                         // ferida
}
const dot2=(x,y,c)=>put(x,y,c);
defSprite('zombie',32,40,8,f=>drawZombie(f,ZPAL));
defSprite('minion',32,40,8,f=>{drawZombie(f,MPAL);rect(11,16,10,1,0x7fe0f0)});

/* ---- esqueleto ---- */
function drawSkel(F,weapon,eye=0xff5a3a){
  const back=F>=4,f=F%4;
  const dy=[0,-1,0,-1][f],lx=[-1,0,1,0][f],B=0xe6e1cd,BD=0xb8b29a;
  cap(12,29,11-lx,37,1,B);cap(17,29,18+lx,37,1,B);ell(11-lx,33,1.3,1.3,BD);ell(18+lx,33,1.3,1.3,BD);
  rect(9-lx,36,4,2,BD);rect(16+lx,36,4,2,BD);
  poly([10,25,19,25,18,30,11,30],BD);
  rect(13,15+dy,2,10,BD);
  for(let i=0;i<4;i++)rect(9+(i>2?1:0),16+i*2+dy,10-(i>2?2:0),1,back?BD:B);
  if(back)for(let i=0;i<5;i++)rect(13,15+i*2+dy,2,1,B);               // vértebras
  cap(9,17+dy,6,26+dy,1,B);cap(19,17+dy,22,25+dy,1,B);
  if(weapon==='bow'){                                                 // arco do arqueiro
    qcurve([5,8+dy],[0,20+dy],[5,32+dy],1,1,0x7a5a32);cap(5,8+dy,5,32+dy,.4,0xd8d0b8);
    if(!back){cap(5,20+dy,12,20+dy,.5,0x8a6a3a);poly([4,19+dy,2,20+dy,4,21+dy],0x9aa0a8)}
  }else{
    const tx=23+[0,1,2,1][f];
    cap(22,26+dy,tx,9,1.2,0x9aa0a8);rect(tx-1,12,1,3,0x8a5a3a);rect(20,25+dy,5,1,0x6a4a2a);put(22,27+dy,0x6a4a2a); // espada enferrujada
  }
  ell(14,8+dy,5,5.5,B);rect(11,12+dy,7,3,B);
  if(back){cap(11,6+dy,13,10+dy,.4,BD);return}
  rect(11,7+dy,3,3,0x1a1018);rect(15,7+dy,3,3,0x1a1018);put(12,8+dy,eye);put(16,8+dy,eye);
  put(14,10+dy,0x1a1018);
  for(let i=0;i<4;i++)put(11+i*2,13+dy,0x3a3028);
  if(weapon==='bow')rect(10,3+dy,8,2,0x4a3a5a);                       // capuz
}
defSprite('skel',28,40,8,f=>drawSkel(f,'sword'));
defSprite('archer',28,40,8,f=>drawSkel(f,'bow'));
defSprite('skelm',28,40,8,f=>{drawSkel(f,'sword',0x7fe8ff);rect(9,21,11,1,0x7fe0f0)});   // esqueleto aliado (Vaal Summon Skeletons)

/* ---- classes jogáveis ---- */
defSprite('marauder',40,48,12,F=>{
  const back=F>=6,f=back?F-6:F,walk=f<4,dy=walk?[0,-1,0,-1][f]:(f===5?-1:0);
  const lf=walk&&f===1?2:0,rf=walk&&f===3?2:0,SK=0xc8946a,SKD=0xa07050,FUR=0x6a4a2a,IR=0x7a7e88;
  cap(32,13+dy,32,44,1.1,0x5a3a1e);                                                        // cabo do machado
  rect(13,34,6,9-lf,SKD);rect(21,34,6,9-rf,SKD);rect(12,41-lf,8,3,0x3a2a1a);rect(20,41-rf,8,3,0x3a2a1a);
  poly([11,28+dy,29,28+dy,31,38,9,38],FUR);for(let i=0;i<5;i++)rect(11+i*4,36,2,2,0x8a6a42);
  rect(11,27+dy,18,3,0x3a2a1a);if(!back)rect(18,27+dy,4,3,0xc9a24a);
  ell(20,21+dy,10,8,back?SKD:SK);
  if(!back){ell(16,19+dy,4,3,0xd8a47a);ell(24,19+dy,4,3,0xd8a47a);rect(19,20+dy,2,6,SKD);cap(13,15+dy,26,27+dy,1.2,0x4a2e1e)}
  else{cap(13,15+dy,27,27+dy,1.2,0x4a2e1e);rect(19,15+dy,2,11,shade(SKD,.85))}
  ell(11,16+dy,5,4,IR);poly([8,14+dy,10,9+dy,12,14+dy],0xa0a4ae);
  cap(10,18+dy,8,29+dy,2.6,SK);ell(8,31+dy,2.4,2.4,SKD);
  cap(30,18+dy,32,26+dy,2.6,SK);ell(32,27+dy,2.4,2.4,SKD);
  poly([31,8+dy,37,5+dy,37,17+dy,31,14+dy],0x9aa0a8);rect(37,5+dy,1,12,0xd8dce4);poly([31,9+dy,27,7+dy,28,13+dy,31,13+dy],0x7a7e88);
  if(!back){ell(20,10+dy,5,5.5,SK);rect(17,10+dy,2,1,0x1a1010);rect(22,10+dy,2,1,0x1a1010);rect(18,13+dy,5,1,0x6a3a2a);rect(16,4+dy,9,3,0x4a2a1a);rect(15,7+dy,11,2,0xa02020)}
  else{ell(20,10+dy,5,5.5,0x4a2a1a);rect(15,7+dy,11,2,0xa02020);poly([24,8+dy,29,12+dy,27,13+dy,23,9+dy],0xa02020)}
});
defSprite('ranger',40,48,12,F=>{
  const back=F>=6,f=back?F-6:F,walk=f<4,dy=walk?[0,-1,0,-1][f]:(f===5?-1:0);
  const lf=walk&&f===1?2:0,rf=walk&&f===3?2:0,CL=0x2f5a3a,CLD=0x214432,LE=0x7a5a3a,SK=0xe8c09a;
  qcurve([9,8+dy],[2,24+dy],[9,40+dy],1.1,1.1,0x7a5a32);cap(9,8+dy,9,40+dy,.4,0xd8d0b8);   // arco
  rect(15,33,4,10-lf,LE);rect(21,33,4,10-rf,LE);rect(14,40-lf,6,4,0x3a2a1a);rect(20,40-rf,6,4,0x3a2a1a);
  poly([13,17+dy,27,17+dy,30,38,10,38],back?CL:CLD);
  if(!back){poly([16,18+dy,24,18+dy,25,34,15,34],LE);rect(15,26+dy,10,2,0x4a3220);rect(26,12+dy,3,8,0x5a3a1e);put(27,11+dy,0xc03020)}
  else{rect(21,10+dy,4,15,0x5a3a1e);for(let i=0;i<3;i++)cap(22+i,10+dy,23+i,5+dy,.4,0xd8d0b8);put(22,5+dy,0xc03020);put(24,5+dy,0xc03020)}
  cap(14,19+dy,10,24+dy,1.8,CL);ell(9.5,24+dy,1.6,1.6,SK);
  cap(26,19+dy,28,28+dy,1.8,CL);ell(28,29+dy,1.6,1.6,SK);
  ell(20,13+dy,6,6.5,CL);
  if(!back){ell(20,14.5+dy,4,4,SK);rect(18,14+dy,1,2,0x1a1010);rect(21,14+dy,1,2,0x1a1010);poly([14,12+dy,20,4+dy,26,12+dy,20,9+dy],CLD)}
  else{poly([14,10+dy,20,3+dy,26,10+dy],CLD);cap(20,10+dy,20,30+dy,.5,CLD)}
});
defSprite('totem',26,44,2,f=>{                     // Ancestral Warchief
  const W=0x6a4a2a,WD=0x4a3018;
  rect(10,10,7,32,W);rect(9,40,9,3,WD);for(let y=14;y<40;y+=6)rect(10,y,7,1,WD);
  ell(13.5,12,6,5,W);rect(10,10,2,2,0xff5a2a);rect(15,10,2,2,0xff5a2a);rect(11,14,5,1,0x2a1a0a);
  for(let i=0;i<5;i++)poly([8+i*2.5,8,9+i*2.5,1+(i%2)*2+f,10+i*2.5,8],[0xc03020,0xe8c040,0x3a8ac0,0xe8c040,0xc03020][i]);
  cap(17,20,23,16,1.2,WD);poly([21,11,25,13,24,20,20,18],0x9aa0a8);
});
defSprite('duelist',40,48,12,F=>{
  const back=F>=6,f=back?F-6:F,walk=f<4,dy=walk?[0,-1,0,-1][f]:(f===5?-1:0);
  const lf=walk&&f===1?2:0,rf=walk&&f===3?2:0,SK=0xd8a882,CO=0x8a2a2a,COD=0x5a1a1a,LE=0x5a4030;
  cap(31,14+dy,35,40,1,0xc8ccd4);rect(30,26+dy,4,2,0xc9a24a);                              // espada direita
  rect(15,33,4,10-lf,LE);rect(21,33,4,10-rf,LE);rect(14,40-lf,6,4,0x2a1a10);rect(20,40-rf,6,4,0x2a1a10);
  poly([13,17+dy,27,17+dy,29,36,11,36],back?COD:CO);if(!back){poly([17,18+dy,23,18+dy,22,30+dy,18,30+dy],0xe8dcc8);rect(13,27+dy,14,2,0x3a2414);rect(19,27+dy,2,2,0xc9a24a)}
  else rect(13,27+dy,14,2,0x3a2414);
  cap(14,19+dy,9,27+dy,1.8,CO);ell(8.5,28+dy,1.6,1.6,SK);cap(8,28+dy,4,40+dy,.9,0xc8ccd4);rect(6,27+dy,4,1,0xc9a24a);   // espada esquerda
  cap(26,19+dy,30,26+dy,1.8,CO);ell(30.5,27+dy,1.6,1.6,SK);
  ell(20,13+dy,5,5.5,back?0x3a2414:SK);
  if(!back){rect(17,13+dy,2,1,0x1a1010);rect(22,13+dy,2,1,0x1a1010);rect(19,16+dy,3,1,0x8a4a3a);poly([14,11+dy,20,6+dy,27,10+dy,25,8+dy,20,8+dy,15,12+dy],0x3a2414)}
  else{poly([14,10+dy,20,6+dy,26,10+dy,25,16+dy,15,16+dy],0x3a2414)}
  poly([13,9+dy,27,9+dy,25,7+dy,22,4+dy,18,4+dy,15,7+dy],0x2a2a3a);poly([22,5+dy,30,2+dy,24,7+dy],0xc03030);   // chapéu com pena
});
defSprite('templar',40,48,12,F=>{
  const back=F>=6,f=back?F-6:F,walk=f<4,dy=walk?[0,-1,0,-1][f]:(f===5?-1:0),hs=walk?[0,-1,0,1][f]:0;
  const lf=walk&&f===1?2:0,rf=walk&&f===3?2:0,SK=0xe0b898,W=0xe8e2d0,WD=0xb8b0a0,GO=0xc9a24a,IR=0x9aa0aa;
  cap(32,12+dy,32,40,1.1,0x6a4a2a);ell(32,10+dy,3.6,3.6,IR);for(const [x,y] of [[29,8],[35,8],[32,6]])put(x,y+dy,0xd8dce4);   // maça
  rect(14,40-lf,6,4,0x3a3a44);rect(21,40-rf,6,4,0x3a3a44);
  poly([14,18+dy,26,18+dy,31+hs,42,9+hs,42],back?WD:W);
  if(!back){rect(18,18+dy,4,24,GO);poly([16,24+dy,24,24+dy,24,26+dy,16,26+dy],GO)}else{rect(19,18+dy,2,22,GO)}
  ell(12,18+dy,5,4,IR);ell(28,18+dy,5,4,IR);
  cap(12,20+dy,10,30+dy,2.2,IR);ell(10,31+dy,2,2,SK);
  cap(28,20+dy,31,27+dy,2.2,IR);ell(31.5,28+dy,2,2,SK);
  ell(20,12+dy,5.5,6,IR);
  if(!back){rect(16,11+dy,8,2,0x1a1a22);rect(17,11+dy,2,1,0x9fe3ff);rect(21,11+dy,2,1,0x9fe3ff);rect(19,13+dy,2,4,0x6a6e78)}
  poly([15,7+dy,20,2+dy,25,7+dy],GO);
});
defSprite('shadow',40,48,12,F=>{
  const back=F>=6,f=back?F-6:F,walk=f<4,dy=walk?[0,-1,0,-1][f]:(f===5?-1:0);
  const lf=walk&&f===1?2:0,rf=walk&&f===3?2:0,CL=0x2a2438,CLD=0x1a1626,LE=0x3a3040;
  rect(15,33,4,10-lf,LE);rect(21,33,4,10-rf,LE);rect(14,40-lf,6,4,0x141018);rect(20,40-rf,6,4,0x141018);
  poly([13,17+dy,27,17+dy,30,37,10,37],back?CL:CLD);
  if(!back){poly([16,19+dy,24,19+dy,23,32,17,32],0x4a3a58);for(let i=0;i<3;i++)rect(17,22+i*3+dy,6,1,0x2a2030)}
  cap(14,19+dy,10,27+dy,1.7,CL);ell(9.5,28+dy,1.5,1.5,0xc8a080);cap(9,28+dy,6,22+dy,.7,0xc8ccd4);    // adagas
  cap(26,19+dy,30,27+dy,1.7,CL);ell(30.5,28+dy,1.5,1.5,0xc8a080);cap(31,28+dy,34,22+dy,.7,0xc8ccd4);
  ell(20,13+dy,6,6.5,CL);
  if(!back){ell(20,14+dy,4,4,0x1a1622);rect(17,13+dy,2,1,0x7aff9a);rect(21,13+dy,2,1,0x7aff9a);poly([14,12+dy,20,4+dy,26,12+dy,20,9+dy],CLD)}
  else{poly([14,10+dy,20,3+dy,26,10+dy],CLD);cap(20,10+dy,20,32+dy,.6,CLD)}
  cap(14,16+dy,8,26+dy,.8,0x5a2a6a);                                                                // cachecol
});
defSprite('blade',12,12,1,()=>{poly([6,0,8,6,6,12,4,6],0xd8dce4);poly([6,0,6,12,4,6],0xffffff)},{center:true});
defSprite('mine',14,10,2,f=>{ell(7,6,5,3,0x3a3a44);ell(7,5,3.5,2,0x5a5e66);ell(7,4,1.4,1.4,f?0xff6a1a:0x8a2a0a);for(const x of [3,11])rect(x,7,1,2,0x2a2a30)});
defSprite('cart',44,34,2,f=>{
  poly([4,12,40,12,38,24,6,24],0x7a5a32);for(let x=8;x<38;x+=6)rect(x,13,1,10,0x5a3e20);rect(4,11,36,2,0x9a7a48);
  poly([8,4,36,4,38,12,6,12],0x8a2a2a);rect(14,6,16,4,0xc9a24a);                                    // carga coberta
  for(const cx of [11,33]){ell(cx,27,6,6,0x4a3418);ell(cx,27,4,4,0x6a4a2a);ell(cx,27,1.4,1.4,0x2a1a0a);cap(cx,22,cx,32,.4,0x2a1a0a);cap(cx-5,27,cx+5,27,.4,0x2a1a0a)}
  rect(0,16,5,2,0x5a3e20);put(2,15-f,0xffd36a);
});
defSprite('shrine',24,40,1,()=>{
  rect(3,34,18,5,0x6a6a70);rect(5,31,14,3,0x7a7a80);rect(7,14,10,17,0x7a7a80);rect(7,14,2,17,0x9a9aa0);
  poly([12,1,17,9,12,14,7,9],0x9fe3ff);poly([12,1,12,14,7,9],0xd8f6ff);
  for(let y=17;y<30;y+=4)rect(9,y,6,1,0x40e0d0);
});
defSprite('banner',18,48,2,f=>{
  cap(4,6,4,46,1,0x6a4a2a);rect(1,44,7,3,0x4a3018);ell(4,4,2,2,0xc9a24a);
  poly([5,7,17,8+f,16,26+f,11,22,5,26],0x8a2a2a);poly([7,10,15,11+f,14,15+f,7,14],0xc9a24a);
});
defSprite('trap',18,12,2,f=>{                      // armadilha explosiva
  poly([2,9,16,9,14,5,4,5],0x5a5e66);rect(3,8,12,2,0x3a3d44);
  for(let i=0;i<5;i++)poly([4+i*2.4,5,5+i*2.4,2,6+i*2.4,5],0xa0a4ae);
  ell(9,7,1.6,1.6,f?0xff3a1a:0x8a1a0a);
});

/* ---- afogado ---- */
defSprite('drowned',40,44,8,F=>{
  const back=F>=4,f=F%4;
  const dy=[0,-1,0,-1][f],l0=f===1?2:0,l1=f===3?2:0,sw=[-1,0,1,0][f],S=0x3d6a8a,SD=0x2f566f,SL=0x6a96ae,H=0x5f90b0;
  rect(11,33,7,8-l0,SD);rect(22,33,7,8-l1,SD);rect(10,39-l0,9,2,0x234455);rect(21,39-l1,9,2,0x234455);
  if(back){                                                           // de costas: corcunda coberta de algas e cracas
    cap(10,22+dy,6,32+sw,2.8,S);cap(30,22+dy,34,32-sw,2.8,S);
    ell(20,25+dy,12,11,S);poly([10,18+dy,30,18+dy,28,32+dy,20,35+dy,12,32+dy],0x2a5a3a);
    for(let i=0;i<7;i++)cap(12+i*2.7,19+dy,11+i*2.8,30+dy+(i%2)*3,.6,0x3a7a4a);
    for(const [x,y] of [[15,22],[24,25],[19,28],[27,20]])ell(x,y+dy,1.3,1.3,0xd8d4c0);
    ell(20,12+dy,6.8,6,SD);cap(14,8+dy,12+sw,17+dy,1,0x2a5a3a);cap(26,8+dy,28-sw,17+dy,1,0x2a5a3a);cap(20,6+dy,20,15+dy,1,0x2a5a3a);
    return;
  }
  ell(20,26+dy,11.5,10,S);ell(20,29+dy,7.5,6,SL);
  poly([10,17+dy,18,19+dy,15,30+dy,11,27+dy],0x2a5a3a);poly([30,17+dy,24,19+dy,28,31+dy,31,27+dy],0x2a5a3a); // algas nos ombros
  cap(10,22+dy,6,32+sw,2.8,S);ell(6,34+sw,3,2.8,SD);
  cap(30,22+dy,34,32-sw,2.8,S);ell(34,34-sw,3,2.8,SD);
  rect(4,36+sw,1,2,SD);rect(8,36+sw,1,2,SD);rect(32,36-sw,1,2,SD);rect(36,36-sw,1,2,SD);
  ell(20,12+dy,6.8,6,H);
  cap(14,8+dy,11+sw,17+dy,1,0x2a5a3a);cap(26,8+dy,29-sw,17+dy,1,0x2a5a3a);cap(20,5+dy,21,13+dy,.8,0x2a5a3a);
  ell(17,11+dy,2.2,2.2,0xe8f4ff);ell(23,11+dy,2.2,2.2,0xe8f4ff);put(17,11+dy,0x101820);put(23,12+dy,0x101820);
  rect(16,16+dy,9,2,0x1a2a35);for(let i=0;i<4;i++)put(17+i*2,16+dy,0xd8d4c0);
  put(13,25+dy,0xd8d4c0);put(24,22+dy,0xd8d4c0);put(27,27+dy,0xd8d4c0);put(16,22+dy,0x9fd0e8);put(22,31+dy,0x9fd0e8);
});

/* ---- inimigos dos atos ---- */
defSprite('crab',30,22,4,f=>{                       // caranguejo da costa
  const lg=[0,1,0,-1][f],C=0xd06030,CD=0x9a3a1a;
  for(let i=0;i<3;i++){const y=14+i*2;cap(9,y,3,y+3+((i+f)%2?lg:-lg),.7,CD);cap(21,y,27,y+3-((i+f)%2?lg:-lg),.7,CD)}
  cap(9,11,5,7,1.2,C);cap(21,11,25,7,1.2,C);
  ell(4,5,3,2.6,C);poly([1,3,4,1+f%2,4,4],0xe8804a);ell(26,5,3,2.6,C);poly([29,3,26,1+f%2,26,4],0xe8804a);
  ell(15,14,9.5,5.5,C);ell(14,12.5,6.5,3,0xe8804a);
  cap(12,9,12,6,.5,CD);cap(18,9,18,6,.5,CD);put(12,5,0x101010);put(18,5,0x101010);
  for(const x of [10,15,20])put(x,15,CD);
});
defSprite('goat',32,42,4,f=>{                       // Goatman
  const dy=[0,-1,0,-1][f],l0=f===1?2:0,l1=f===3?2:0,F=0x8a6a4a,FD=0x6a4e34,FL=0xa8885e;
  cap(12,28,10,34-l0,2,FD);cap(10,34-l0,12,39-l0,1.6,FD);rect(10,38-l0,4,2,0x2a2018);
  cap(20,28,22,34-l1,2,FD);cap(22,34-l1,20,39-l1,1.6,FD);rect(18,38-l1,4,2,0x2a2018);
  poly([10,15+dy,22,15+dy,23,29,9,29],F);ell(16,22+dy,4,5,FL);
  cap(10,17+dy,6,27+dy,2,F);ell(5.5,28+dy,2,2,FD);
  cap(22,17+dy,25,24+dy,2,F);cap(26,28+dy,28,8+dy,1.3,0x6b4a2a);ell(28,8+dy,2.5,2.5,0x5a3a1a);ell(25.5,25+dy,2,2,FD);   // clava
  ell(16,10+dy,5,6,F);ell(16,14+dy,3,3,FL);
  qcurve([12,7+dy],[6,5+dy],[7,1+dy],1.3,.5,0xd8c8a8);qcurve([20,7+dy],[26,5+dy],[25,1+dy],1.3,.5,0xd8c8a8);
  rect(13,9+dy,2,2,0xff4030);rect(18,9+dy,2,2,0xff4030);rect(15,15+dy,2,2,0x2a1a10);
  rect(14,17+dy,4,2,0xc8b898);                      // barbicha
});
defSprite('seawitch',30,42,4,f=>{                   // Sea Witch (atira orbes)
  const dy=[0,-1,0,-1][f],sw=[0,1,0,-1][f],SK=0x5fb8a8,HA=0x1f4a52,RB=0x2f6a4a;
  poly([8,22+dy,22,22+dy,26+sw,40,4+sw,40],RB);
  for(let i=0;i<6;i++)cap(6+i*3.5+sw,34,5+i*3.5+sw,40+(i%2),.8,0x3f8a5a);
  poly([9,8+dy,21,8+dy,24,30+dy,6,30+dy],HA);
  ell(15,24+dy,6,6,SK);ell(13,23+dy,2,2,0xe8c0a0);ell(17,23+dy,2,2,0xe8c0a0);
  cap(9,20+dy,4,26+dy,1.6,SK);cap(21,20+dy,26,12+dy,1.6,SK);
  ell(26.5,10+dy,2.8,2.8,0x5fd0ff);ell(26.5,9.5+dy,1.4,1.4,0xe8ffff);
  ell(15,12+dy,4.6,5,SK);rect(13,12+dy,2,1,0xffe070);rect(17,12+dy,2,1,0xffe070);
  poly([11,8+dy,13,3+dy,15,7+dy,17,2+dy,19,8+dy],0xe8805a);
});
defSprite('rhoa',38,40,4,f=>{                       // Rhoa (ave grande que investe)
  const l0=[0,3,0,-3][f],dy=[0,-1,0,-1][f],B=0x8a8a7a,BD=0x6a6a5a,BL=0xa8a898;
  cap(16,26,15+l0,37,1,0xd8a040);cap(22,26,23-l0,37,1,0xd8a040);rect(13+l0,37,5,1,0xd8a040);rect(21-l0,37,5,1,0xd8a040);
  ell(19,22+dy,11,8,B);ell(17,20+dy,7,4,BL);poly([8,18+dy,2,14+dy,4,22+dy],BD);   // corpo e cauda
  for(let i=0;i<5;i++)cap(10+i*3,25+dy,9+i*3,28+dy,.6,BD);
  cap(27,18+dy,31,8+dy,2,B);ell(31,7+dy,3.5,3,B);
  poly([33,5+dy,38,8+dy,33,10+dy],0xd8602a);rect(34,8+dy,3,1,0x8a2a10);
  put(31,6+dy,0xffd040);put(32,6+dy,0x101010);
  poly([24,17+dy,29,14+dy,27,22+dy],BD);
});
defSprite('spirit',28,42,4,f=>{                     // espírito Vaal (flutua)
  const sw=[0,1,0,-1][f],T=0x2fb0a0,TL=0x7ff0e0,TD=0x1a6a62;
  poly([7,14,21,14,22,28,17+sw,36,14+sw*2,41,11+sw,36,6,28],T);
  cap(10,28,9+sw,36,.8,TL);cap(18,28,19+sw,34,.8,TL);
  ell(14,12,7,8,T);ell(14,10,6,6,TD);
  ell(14,11,4.2,4.6,0xd1a63a);rect(11,10,2,1,0xffffff);rect(15,10,2,1,0xffffff);rect(13,13,2,1,0x6a4a1a);
  cap(7,18,3,26+sw,1.4,T);cap(21,18,25,26-sw,1.4,T);
  for(const [x,y] of [[9,22],[18,25],[13,31]])put(x,y,TL);
});
defSprite('demon',28,32,4,f=>{                      // cria de Kitava
  const dy=[0,-1,0,-1][f],l0=f===1?2:0,l1=f===3?2:0,R=0xb02a20,RD=0x7a1a14,W=0x3a1014;
  poly([10,12+dy,2,6+dy,4,16+dy],W);poly([18,12+dy,26,6+dy,24,16+dy],W);       // asas
  qcurve([18,22],[25,26],[24,18],.8,.5,RD);poly([23,16,26,17,24,19],RD);       // cauda
  rect(10,22,3,8-l0,RD);rect(15,22,3,8-l1,RD);rect(9,29-l0,4,2,0x2a0a08);rect(15,29-l1,4,2,0x2a0a08);
  ell(14,17+dy,6,6.5,R);cap(8,15+dy,5,21+dy,1.3,R);cap(20,15+dy,23,21+dy,1.3,R);
  put(4,22+dy,0xe8d8c0);put(24,22+dy,0xe8d8c0);
  ell(14,9+dy,4.5,4.5,R);poly([10,7+dy,8,1+dy,12,6+dy],0x2a1a14);poly([18,7+dy,20,1+dy,16,6+dy],0x2a1a14);
  rect(11,8+dy,2,2,0xffd040);rect(15,8+dy,2,2,0xffd040);rect(12,12+dy,4,1,0x2a0a08);
});
defSprite('golem',46,54,4,f=>{                      // golem de lava
  const dy=[0,-1,0,-1][f],l0=f===1?2:0,l1=f===3?2:0,K=0x3a2e2c,KL=0x54443e,L=0xff6a1a;
  rect(13,38,8,14-l0,K);rect(25,38,8,14-l1,K);rect(12,49-l0,10,3,0x241c1a);rect(24,49-l1,10,3,0x241c1a);
  ell(23,28+dy,14,12,K);ell(20,24+dy,8,6,KL);
  cap(10,22+dy,5,36,4,K);ell(5,39,5,4.5,KL);cap(36,22+dy,41,36,4,K);ell(41,39,5,4.5,KL);
  for(const c of [[16,22,22,32],[22,32,19,38],[28,20,30,30],[8,26,6,34],[38,26,40,33]])cap(c[0],c[1]+dy,c[2],c[3]+dy,.7,L);
  ell(23,12+dy,7,6,K);ell(22,10+dy,4,3,KL);rect(19,11+dy,3,2,0xffc040);rect(25,11+dy,3,2,0xffc040);
});
defSprite('arrow',16,6,1,()=>{cap(1,3,12,3,.5,0x8a6a3a);poly([11,1,16,3,11,5],0xb8bcc4);poly([0,1,4,3,0,5],0xc03020)},{center:true});

/* ---- CHEFES (80x88) ---- */
defSprite('hillock',80,88,4,f=>{
  const dy=[0,-1,0,-1][f],l0=f===1?2:0,l1=f===3?2:0,sw=[0,-1,0,1][f];
  const SK=0xb88a60,SKD=0x946a46,SKL=0xd2a678,FUR=0x6a4a2a;
  rect(26,62,12,22-l0,SK);rect(42,62,12,22-l1,SK);
  rect(25,79-l0,14,5,0x3a2a1a);rect(41,79-l1,14,5,0x3a2a1a);rect(26,70,12,2,0x5a3a1e);rect(42,70,12,2,0x5a3a1e);
  poly([24,54,56,54,58,70,52,66,46,73,40,66,34,73,28,66,22,70],FUR);
  for(let i=0;i<9;i++)rect(26+i*3,58+(i%3)*3,2,1,0x8a6a42);
  rect(24,51,32,4,0x3a2a1a);ell(40,53,3,3,0xe8e0c8);put(39,52,0x1a1018);put(41,52,0x1a1018);
  cap(23,30+dy,12,48+sw,6,SK,5);ell(11,53+sw,5.5,5.5,SKD);ell(22,29+dy,7,7,SK);
  ell(40,40+dy,19,16,SK);ell(33,36+dy,8,6,SKL);ell(47,36+dy,8,6,SKL);
  rect(39,40+dy,2,12,SKD);rect(33,44+dy,14,1,SKD);rect(33,48+dy,14,1,SKD);
  cap(28,30+dy,36,41+dy,.6,0xe8c8a8);cap(50,33+dy,56,44+dy,.6,0xe8c8a8);
  cap(66,28+sw*2,69,13,2,0x5a3a1e);                                               // cabo
  ell(70,9,8,10,0x6e6a62);ell(67,6,4,5,0x8e8a82);cap(71,2,73,16,.5,0x3a3834);
  for(const [x,y] of [[62,6],[63,14],[77,6],[78,13],[70,-0]])put(x,y+1,0x4a4844);
  cap(57,30+dy,65,26+sw*2,6,SK,5);ell(22+44,27+sw*2,5.5,5.5,SKD);ell(57,29+dy,7,7,SK);
  ell(40,19+dy,9,9,SK);ell(40,26+dy,7,4,SK);rect(31,17+dy,18,3,SKD);
  rect(34,19+dy,3,2,0xff5030);rect(43,19+dy,3,2,0xff5030);rect(39,21+dy,2,3,SKD);
  rect(35,25+dy,10,2,0x2a1010);rect(35,23+dy,2,3,0xf0e8d0);rect(43,23+dy,2,3,0xf0e8d0);
  ell(30.5,20+dy,2,3,SKD);ell(49.5,20+dy,2,3,SKD);cap(35,11+dy,41,14+dy,.5,0xe8c8a8);
});
defSprite('brutus',80,88,4,f=>{
  const dy=[0,-1,0,-1][f],l0=f===1?2:0,l1=f===3?2:0,sw=[0,-1,0,1][f];
  const SK=0xc9a08a,SKD=0xa0786a,SKL=0xe0b8a2,PANT=0x3a3d46,IRON=0x7a7e88;
  rect(26,58,12,26-l0,PANT);rect(42,58,12,26-l1,PANT);rect(25,78-l0,14,6,0x1e1e24);rect(41,78-l1,14,6,0x1e1e24);
  rect(26,66,12,1,0x2a2c34);rect(42,70,12,1,0x2a2c34);
  rect(24,51,32,5,0x4a2e1e);rect(37,51,6,5,0xe2b857);
  cap(23,30+dy,12,48+sw,6,SK,5);ell(11,53+sw,5.5,5.5,SKD);
  for(let i=0;i<8;i++)ell(10+(i%4)*1.5,56+sw+Math.floor(i/4)*0,1,1,IRON);  // grilhão/corrente
  ell(40,40+dy,19,16,SK);ell(33,36+dy,8,6,SKL);ell(47,36+dy,8,6,SKL);
  cap(26,25+dy,52,50+dy,2,0x4a2e1e);cap(54,25+dy,28,50+dy,2,0x4a2e1e);
  for(let i=0;i<5;i++){put(30+i*5,28+dy+i*4.5,0xe2b857);put(50-i*5,28+dy+i*4.5,0xe2b857)}
  ell(21,28+dy,9,7,IRON);poly([15,25+dy,17,17+dy,20,24+dy],0xa0a4ae);poly([21,23+dy,24,15+dy,26,24+dy],0xa0a4ae);ell(19,26+dy,3,2,0x9a9ea8);
  cap(66,28+sw*2,68,9,2,0x5a3a1e);                                                  // martelo
  rect(58,1,22,12,0x8a8f9a);rect(58,1,22,2,0xb4bac4);rect(58,6,22,1,0x5a5e68);rect(58,12,22,1,0x5a5e68);
  for(const x of [60,66,72,77])put(x,9,0x3a3d46);
  cap(57,30+dy,65,26+sw*2,6,SK,5);ell(66,27+sw*2,5.5,5.5,SKD);ell(57,29+dy,7,7,SK);
  ell(40,19+dy,9,9,SK);ell(40,26+dy,7.5,4.5,SK);
  cap(31,12+dy,49,24+dy,1,0x14141a);ell(36,19+dy,3.6,3.2,0x14141a);rect(43,18+dy,3,2,0xff3030);
  rect(34,16+dy,6,2,SKD);rect(35,26+dy,10,2,0x2a1010);for(let i=0;i<4;i++)put(36+i*2,26+dy,0xe0d8c0);
  for(let i=0;i<6;i++)put(34+i*2,29+dy,0x8a6a5a);                                  // barba rala
  ell(30.5,20+dy,2,3,SKD);ell(49.5,20+dy,2,3,SKD);
});
defSprite('merveil',80,88,4,f=>{
  const dy=[0,-1,0,-1][f],sw=[0,3,0,-3][f],TAIL=0x2f8f86,TD=0x1f6a66,SKIN=0x6fc0b0,HAIR=0x1f4a52;
  qcurve([40,50],[20+sw,68],[36,80],8,5,TAIL);qcurve([36,80],[56,88-1],[66,74],5,2,TAIL);
  qcurve([40,52],[24+sw,68],[37,79],3,2,0x7fd0b8);                                   // barriga
  poly([64,73,77,62,75,72,79,80,66,78],0x3aa89c);cap(66,75,76,66,.5,TD);cap(67,76,77,78,.5,TD);
  for(let i=0;i<14;i++){const t=i/14,a=qpt([40,50],[20+sw,68],[36,80],t);put(a[0]+((i%2)?3:-3),a[1],0x58c8b8);put(a[0]+((i%2)?-2:2),a[1]+2,TD)}
  poly([28,18+dy,52,18+dy,57,50,52,66,46,52,34,52,28,66,23,50],HAIR);               // cabelo
  for(let i=0;i<6;i++)cap(30+i*4,22+dy,28+i*5,52+(i%2)*6,.6,0x2f6a72);
  ell(40,38+dy,9,11,SKIN);ell(36,34+dy,3,3,0xe8c0a0);ell(44,34+dy,3,3,0xe8c0a0);   // tronco + conchas
  rect(31,44+dy,18,2,0xe8805a);
  cap(32,30+dy,22,47+dy,3,SKIN,2);poly([20,46,18,53,22,48],0xd8f0e8);poly([22,48,22,55,25,49],0xd8f0e8); // garras
  cap(48,30+dy,58,23+dy,3,SKIN,2);ell(60,21+dy,4.5,4.5,0x7fe0f0);ell(60,20+dy,2.2,2.2,0xe8ffff);
  ell(40,20+dy,7,8,SKIN);poly([32,18+dy,27,12+dy,33,24+dy],0x3aa89c);poly([48,18+dy,53,12+dy,47,24+dy],0x3aa89c);
  rect(36,19+dy,3,2,0xffe070);rect(42,19+dy,3,2,0xffe070);rect(39,25+dy,3,1,0x2a5a4a);
  poly([34,13+dy,36,5+dy,38,13+dy],0xe8805a);poly([38,12+dy,40,3+dy,42,12+dy],0xf09a6a);poly([42,13+dy,44,5+dy,46,13+dy],0xe8805a);
});
defSprite('vaal',80,88,4,f=>{
  const dy=[0,-1,0,-1][f],l0=f===1?2:0,l1=f===3?2:0,sw=[0,-1,0,1][f];
  const G=0xd1a63a,GD=0x8a6a1e,GL=0xf0cf6a,RED=0x7a1a1a,TEAL=0x40e0d0;
  poly([22,26,58,26,64,82,16,82],0x4a1010);                                          // capa
  rect(29,60,9,24-l0,G);rect(42,60,9,24-l1,G);rect(28,80-l0,11,4,GD);rect(41,80-l1,11,4,GD);
  rect(30,68,7,1,GD);rect(43,68,7,1,GD);
  poly([27,52,53,52,55,68,25,68],RED);rect(25,66,30,2,G);for(let i=0;i<5;i++)put(28+i*6,60,G);
  poly([25,28+dy,55,28+dy,50,54,30,54],G);poly([27,30+dy,40,30+dy,38,52,31,52],GL);
  for(let i=0;i<4;i++)rect(32,36+i*4+dy,16,1,GD);
  ell(40,40+dy,3.4,4.4,TEAL);ell(40,39+dy,1.6,2,0xe8ffff);
  ell(24,30+dy,7.5,5.5,G);ell(56,30+dy,7.5,5.5,G);
  poly([19,27+dy,21,19+dy,25,26+dy],GL);poly([55,26+dy,59,19+dy,61,27+dy],GL);
  cap(22,32+dy,14,52+sw,4,G,3.5);ell(13,54+sw,3.8,3.8,GD);
  cap(58,32+dy,64,50-sw,4,G,3.5);ell(64,52-sw,3.8,3.8,GD);
  cap(66,6,66,82,1.3,0x6b4a2a);poly([63,12,66,0+1,69,12],TEAL);ell(66,12,2,2.4,0xe8ffff);   // lança
  for(let i=-4;i<=4;i++){const a=-Math.PI/2+i*0.33,L=18+(i%2?0:5),c=i%3===0?TEAL:(i%2?RED:G);
    poly([40+Math.cos(a-.12)*8,16+dy+Math.sin(a-.12)*8,40+Math.cos(a)*L,16+dy+Math.sin(a)*L,40+Math.cos(a+.12)*8,16+dy+Math.sin(a+.12)*8],c)}
  ell(40,18+dy,7,9,GL);rect(35,16+dy,4,1,TEAL);rect(42,16+dy,4,1,TEAL);rect(39,19+dy,2,4,GD);rect(36,25+dy,8,1,GD);
});
defSprite('kitava',80,88,4,f=>{
  const dy=[0,-1,0,-1][f],l0=f===1?2:0,l1=f===3?2:0,sw=[0,-2,0,2][f];
  const B=0x2a0f14,BL=0x4a1a1e,LAVA=0xff5a1a,HORN=0x9a8a78;
  rect(26,60,12,24-l0,B);rect(42,60,12,24-l1,B);rect(24,80-l0,14,4,0x1a0a0c);rect(42,80-l1,14,4,0x1a0a0c);
  cap(28,66,33,76,.6,LAVA);cap(50,62,46,74,.6,LAVA);
  cap(22,34+dy,10,50+sw*2,5,B,4);cap(10,50+sw*2,6,60,3.5,B,2);                       // braços (4)
  cap(58,34+dy,70,50-sw*2,5,B,4);cap(70,50-sw*2,74,60,3.5,B,2);
  cap(24,28+dy,12,34+sw,4,B,3);cap(12,34+sw,6,44+sw,3,B,1.5);
  cap(56,28+dy,68,34-sw,4,B,3);cap(68,34-sw,74,44-sw,3,B,1.5);
  for(const [x,y] of [[5,60],[7,61],[75,60],[73,61],[6,45],[74,45]])put(x,y,0xd8d0c0);  // garras
  ell(40,44+dy,21,19,B);ell(34,38+dy,10,8,BL);
  for(const c of [[30,30,36,42],[36,42,32,52],[48,32,44,44],[44,44,50,54],[40,36,40,48]])cap(c[0],c[1]+dy,c[2],c[3]+dy,.8,LAVA);
  ell(40,20+dy,10.5,10,B);ell(36,16+dy,5,4,BL);
  qcurve([32,14+dy],[18,14+dy],[18,3+dy],3.2,1,HORN);qcurve([48,14+dy],[62,14+dy],[62,3+dy],3.2,1,HORN);
  rect(34,18+dy,4,3,0xffb030);rect(43,18+dy,4,3,0xffb030);put(35,19+dy,0xffffff);put(44,19+dy,0xffffff);
  rect(33,26+dy,14,4,0x1a0508);for(let i=0;i<5;i++){poly([34+i*3,26+dy,35.5+i*3,29.5+dy,37+i*3,26+dy],0xe8e0d0)}
  rect(36,22+dy,2,2,0x1a0508);rect(42,22+dy,2,2,0x1a0508);
});

/* ---- versões de costas dos inimigos novos e dos chefes: desenha a frente e cobre o rosto ---- */
const BACK={
  crab:f=>{put(12,5,0x9a3a1a);put(18,5,0x9a3a1a);cap(10,13,20,13,.4,0x9a3a1a)},
  goat:f=>{const dy=[0,-1,0,-1][f];ell(16,10+dy,5,6,0x6a4e34);ell(16,13+dy,3.4,3,0x6a4e34);rect(14,17+dy,4,2,0x8a6a4a);
    qcurve([12,7+dy],[6,5+dy],[7,1+dy],1.3,.5,0xd8c8a8);qcurve([20,7+dy],[26,5+dy],[25,1+dy],1.3,.5,0xd8c8a8)},
  seawitch:f=>{const dy=[0,-1,0,-1][f];poly([9,9+dy,21,9+dy,23,31+dy,7,31+dy],0x1f4a52);ell(15,12+dy,5,5.5,0x1f4a52);
    for(let i=0;i<4;i++)cap(11+i*2.5,12+dy,10+i*2.7,30+dy,.5,0x2f6a72);cap(21,20+dy,26,12+dy,1.6,0x5fb8a8);ell(26.5,10+dy,2.8,2.8,0x5fd0ff)},
  rhoa:f=>{const dy=[0,-1,0,-1][f];put(31,6+dy,0x8a8a7a);put(32,6+dy,0x8a8a7a)},
  spirit:f=>{ell(14,11,4.6,5,0x0e3a36)},
  demon:f=>{const dy=[0,-1,0,-1][f];ell(14,9+dy,4.5,4.5,0x7a1a14);ell(14,17+dy,6,6.5,0x8a2018);
    poly([10,12+dy,2,6+dy,4,16+dy],0x3a1014);poly([18,12+dy,26,6+dy,24,16+dy],0x3a1014);for(let i=0;i<3;i++)put(14,14+i*2+dy,0x4a0a08)},
  golem:f=>{const dy=[0,-1,0,-1][f];rect(19,11+dy,3,2,0x3a2e2c);rect(25,11+dy,3,2,0x3a2e2c);cap(23,18+dy,23,36+dy,.8,0xff6a1a);cap(16,26+dy,30,30+dy,.6,0xff6a1a)},
  hillock:f=>{const dy=[0,-1,0,-1][f];ell(40,19+dy,9.5,9.5,0x946a46);ell(40,26+dy,7,4,0x946a46);cap(34,14+dy,44,22+dy,.6,0xe8c8a8)},
  brutus:f=>{const dy=[0,-1,0,-1][f];ell(40,19+dy,9.5,9.5,0xa0786a);ell(40,26+dy,7.5,4.5,0xa0786a);cap(31,17+dy,49,17+dy,1,0x14141a)},
  merveil:f=>{const dy=[0,-1,0,-1][f];ell(40,38+dy,9,11,0x5fa898);poly([33,24+dy,47,24+dy,46,42+dy,34,42+dy],0x1f4a52);ell(40,20+dy,7.5,8.5,0x1f4a52);
    poly([34,13+dy,36,5+dy,38,13+dy],0xe8805a);poly([38,12+dy,40,3+dy,42,12+dy],0xf09a6a);poly([42,13+dy,44,5+dy,46,13+dy],0xe8805a)},
  vaal:f=>{const dy=[0,-1,0,-1][f];poly([22,26,58,26,64,82,16,82],0x4a1010);cap(40,28,40,80,.6,0x3a0a0a);
    for(let i=-4;i<=4;i++){const a=-Math.PI/2+i*0.33,L=18+(i%2?0:5),c=i%3===0?0x40e0d0:(i%2?0x7a1a1a:0xd1a63a);
      poly([40+Math.cos(a-.12)*8,16+dy+Math.sin(a-.12)*8,40+Math.cos(a)*L,16+dy+Math.sin(a)*L,40+Math.cos(a+.12)*8,16+dy+Math.sin(a+.12)*8],c)}
    ell(40,18+dy,7,9,0x8a6a1e)},
  kitava:f=>{const dy=[0,-1,0,-1][f];ell(40,20+dy,10.5,10,0x2a0f14);ell(40,26+dy,8,5,0x2a0f14);cap(36,34+dy,44,52+dy,.8,0xff5a1a);cap(44,36+dy,50,44+dy,.6,0xff5a1a);
    qcurve([32,14+dy],[18,14+dy],[18,3+dy],3.2,1,0x9a8a78);qcurve([48,14+dy],[62,14+dy],[62,3+dy],3.2,1,0x9a8a78)}
};
for(const k in BACK){const S=SPR[k],d=S.draw;S.n=8;S.draw=F=>{d(F%4);if(F>=4)BACK[k](F%4)}}

/* ---- projétil: bola de fogo (animada) ---- */
defSprite('fireball',16,16,4,f=>{
  const a=f*.8;
  for(let i=0;i<5;i++){const g=a+i*1.2566;poly([8+Math.cos(g)*7.5,8+Math.sin(g)*7.5,8+Math.cos(g+1.1)*4,8+Math.sin(g+1.1)*4,8+Math.cos(g-1.1)*4,8+Math.sin(g-1.1)*4],0xff5a10)}
  ell(8,8,5,5,0xff7a1a);ell(8,8,3.6,3.6,0xffb43a);ell(8,8,2,2,0xfff0b0);
},{flat:true,noOutline:true,center:true});

