'use strict';
/* ---------- util ---------- */
const $ = id => document.getElementById(id);
const IS_TOUCH=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window)||/[?&]touch=1/.test(location.search);   // celular/tablet (ou ?touch=1 para testar)
const rnd = (a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');

/* ---------- three setup ---------- */
const renderer = new THREE.WebGLRenderer({canvas:$('c'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene = new THREE.Scene();
const SKY=0x9fb5bd;
scene.background=new THREE.Color(SKY);
scene.fog=new THREE.Fog(SKY,45,125);
const FOV=50;
const camera = new THREE.PerspectiveCamera(FOV,1,0.1,300);
const ELEV=Math.atan2(24,17);            // inclinação da câmera: sprites ficam virados para ela
const PS_U={value:1};
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();PS_U.value=renderer.domElement.height/(2*Math.tan(FOV*Math.PI/360))}
addEventListener('resize',resize);resize();
scene.add(new THREE.HemisphereLight(0xffffff,0x9a8a60,0.95));
const sun=new THREE.DirectionalLight(0xfff0cf,0.9);sun.position.set(30,50,20);scene.add(sun);

const M=(c,e=0)=>new THREE.MeshLambertMaterial({color:c,flatShading:true,emissive:e});
const boxG=new THREE.BoxGeometry(1,1,1);
const sphG=new THREE.SphereGeometry(1,8,6);
const coneG=new THREE.ConeGeometry(1,1,7);
const cylG=new THREE.CylinderGeometry(1,1,1,7);
const octG=new THREE.OctahedronGeometry(1);
const ringG=new THREE.RingGeometry(0.92,1,40);
const discG=new THREE.CircleGeometry(1,28);
const dodG=new THREE.DodecahedronGeometry(1);

