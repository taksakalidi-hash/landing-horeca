import * as THREE from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';import {R,tex} from './w3d.js';import {cv,T} from './lib.js';
const pm=new THREE.PMREMGenerator(R);
export const HD={};export async function hdr(n){if(HD[n])return HD[n];const t=await new HDRLoader().loadAsync('assets/'+n+'.hdr');t.mapping=THREE.EquirectangularReflectionMapping;return HD[n]={map:t,env:pm.fromEquirectangular(t).texture}}
export async function loadCar(variant='Carmine'){const g=await new GLTFLoader().loadAsync('assets/carconcept/CarConcept.gltf');const m=g.scene;const c=new THREE.Group(),b=new THREE.Group();c.add(b);b.add(m);m.updateMatrixWorld(true);let bx=new THREE.Box3().setFromObject(m);const sz=bx.getSize(new THREE.Vector3());
 const hl=m.getObjectByName('BodyHeadlights'),hb=new THREE.Box3().setFromObject(hl).getCenter(new THREE.Vector3()),ce=bx.getCenter(new THREE.Vector3());m.position.set(-ce.x,-bx.min.y,-ce.z);
 // длинная ось -> +x
 b.rotation.y=sz.z>sz.x?(hb.z>ce.z?Math.PI/2:-Math.PI/2):(hb.x>ce.x?0:Math.PI);c.size=sz;
 const mats=new Set;m.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;(Array.isArray(o.material)?o.material:[o.material]).forEach(q=>mats.add(q));if(/Glass/.test(o.material.name))o.castShadow=false}});c.mats={};for(const q of mats){c.mats[q.name]=q;if(q.transmission>0){q.transmission=0;q.transparent=true;q.opacity=.42;q.color.set('#0a0f14');q.roughness=.02;q.metalness=.2;q.depthWrite=false}}
 const lt=tex(cv(512,128,g=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,512,128);g.fillStyle='#1740b0';g.fillRect(0,0,58,128);T(g,'AX STUDIO',285,68,84,'osw','#111')}));lt.flipY=false;c.lic=lt;if(c.mats.License){c.mats.License.map=null;c.mats.License.color.set('#15151a')}
 c.wh=[];for(const n of['WheelFrontL','WheelFrontR','WheelRearL','WheelRearR']){const o=m.getObjectByName(n);const x=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());c.wh.push(o)}
 c.model=m;c.body=b;return c}
