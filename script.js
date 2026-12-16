import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas=document.querySelector('#world');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;

const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x0a0d12,.025);
const camera=new THREE.PerspectiveCamera(36,innerWidth/innerHeight,.1,150);
camera.position.set(0,5.5,15);
const hemi=new THREE.HemisphereLight(0xdce8ff,0x252a31,2.0);scene.add(hemi);
const key=new THREE.DirectionalLight(0xffffff,3.2);key.position.set(-5,10,8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);scene.add(key);
const rim=new THREE.DirectionalLight(0x8da9d2,2.3);rim.position.set(7,5,-8);scene.add(rim);
const redLight=new THREE.PointLight(0xd71920,35,18);redLight.position.set(-5,2,3);scene.add(redLight);

const mat=(color,metalness=.2,roughness=.55)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
const black=mat(0x11151b,.75,.3),dark=mat(0x252b33,.65,.36),silver=mat(0xb8c1cb,.8,.25),white=mat(0xe8edf2,.55,.3),red=mat(0xd71920,.35,.28),glass=new THREE.MeshPhysicalMaterial({color:0x1b2c3d,metalness:.55,roughness:.12,transparent:true,opacity:.88}),rubber=mat(0x080a0d,.05,.92),gold=mat(0xb9a36e,.7,.28);
const groundMat=mat(0x171c23,.25,.78);
function box(parent,w,h,d,material,x=0,y=0,z=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cylinder(parent,r1,r2,h,material,x,y,z,rotX=0,rotZ=0){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,24),material);m.position.set(x,y,z);m.rotation.x=rotX;m.rotation.z=rotZ;m.castShadow=true;parent.add(m);return m}
function group(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
function planeShape(parent,points,depth,material){const s=new THREE.Shape();s.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)s.lineTo(points[i][0],points[i][1]);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.06,bevelThickness:.05});const m=new THREE.Mesh(geo,material);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function addGround(){const g=box(scene,200,.2,200,groundMat,0,-.35,0);g.receiveShadow=true;return g}
addGround();

// ROAD: detailed tractor unit, trailer, axles and asphalt strip.
const road=group(scene,0,-.15,0);
const roadDeck=box(road,22,.18,8,mat(0x171b20,.15,.9),0,-.08,0);
for(let x=-9;x<10;x+=2.2)box(road,.9,.025,.12,mat(0xd5d8d9,.1,.8),x,.025,2.25);
const truck=group(road,-.2,.15,0);
box(truck,6.5,1.9,2.5,red,-1.2,1.65,0); // trailer body
box(truck,6.55,.12,2.56,silver,-1.2,.72,0);
for(let x=-4.15;x<1.7;x+=.65){box(truck,.035,1.78,.035,black,x,1.65,1.27);box(truck,.035,1.78,.035,black,x,1.65,-1.27)}
box(truck,1.55,1.85,2.35,white,3.0,1.55,0);
box(truck,1.25,.9,2.38,glass,3.13,2.05,0);
box(truck,.1,.85,2.42,black,2.35,1.65,0);
box(truck,.5,.14,2.42,silver,3.0,.62,0);
box(truck,.3,.18,.16,red,3.82,1.15,1.18);box(truck,.3,.18,.16,red,3.82,1.15,-1.18);
const wheels=[];
for(const x of [-3.7,-2.1,-.5,2.3])for(const z of [-1.28,1.28]){const w=cylinder(truck,.48,.48,.25,rubber,x,.48,z,Math.PI/2);const hub=cylinder(truck,.22,.22,.27,silver,x,.48,z,Math.PI/2);wheels.push(w,hub)}
// small WG-inspired red stripe on trailer
box(truck,6.35,.09,.03,white,-1.2,1.02,1.29);
const roadGlow=new THREE.PointLight(0xd71920,18,12);roadGlow.position.set(-2,3,3);road.add(roadGlow);

// SEA: container ship with tapered hull, deck, containers, bridge and wake.
const sea=group(scene,0,-.1,0);
const water=box(sea,24,.25,10,mat(0x102d42,.65,.24),0,-.1,0);
const hullShape=new THREE.Shape();hullShape.moveTo(-6,-.55);hullShape.lineTo(5.6,-.55);hullShape.lineTo(4.6,-1.55);hullShape.lineTo(-4.9,-1.55);hullShape.lineTo(-6,-.55);
const hullGeo=new THREE.ExtrudeGeometry(hullShape,{depth:2.7,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.1,bevelThickness:.1});
const hull=new THREE.Mesh(hullGeo,black);hull.rotation.x=Math.PI/2;hull.position.set(0,.65,-1.35);hull.castShadow=true;sea.add(hull);
box(sea,10.4,.25,2.9,white,0,.68,0);
const containerColors=[red,blueMat(0x233e59),silver,mat(0x8b3033),mat(0x28323d)];
for(let row=0;row<2;row++)for(let i=0;i<5;i++){const c=box(sea,1.85,1.05,1.25,containerColors[(i+row)%containerColors.length],-3.7+i*1.85,1.28+row*1.08, row%2?-.62:.62);for(let k=-.75;k<=.75;k+=.25)box(sea,.018,.94,.018,black,-3.7+i*1.85+k,1.28+row*1.08, (row%2?-.62:.62)+.635)}
box(sea,1.3,2.3,2.1,white,4.2,1.65,0);box(sea,1.05,.8,2.12,glass,4.2,2.2,0);
function blueMat(c){return mat(c,.55,.38)}
// wave ribbons
for(let i=0;i<8;i++){const curve=new THREE.Mesh(new THREE.TorusGeometry(2.3+i*.35,.018,6,100,Math.PI*1.15),mat(0x79a9c6,.3,.35));curve.rotation.x=Math.PI/2;curve.position.set(-5.8-i*.18,.1,0);sea.add(curve)}

// AIR: commercial jet assembled from fuselage, swept wings, tail, engines.
const air=group(scene,0,0,0);
const fus=cylinder(air,.48,.48,9.8,white,0,0,0,0,Math.PI/2);fus.rotation.z=Math.PI/2;
const nose=new THREE.Mesh(new THREE.ConeGeometry(.48,1.7,32),white);nose.rotation.z=-Math.PI/2;nose.position.set(5.7,0,0);nose.castShadow=true;air.add(nose);
const tailCone=new THREE.Mesh(new THREE.ConeGeometry(.48,1.1,32),white);tailCone.rotation.z=Math.PI/2;tailCone.position.set(-5.35,0,0);air.add(tailCone);
planeShape(air,[[-2.5,0],[-.9,.12],[1.7,3.9],[.9,4.05],[-1.1,1.1],[-2.8,.25]],.22,silver).position.z=-.12;
planeShape(air,[[-2.5,0],[-.9,.12],[1.7,3.9],[.9,4.05],[-1.1,1.1],[-2.8,.25]],.22,silver).position.z=-.12;
const wing2=planeShape(air,[[-2.5,0],[-.9,.12],[1.7,3.9],[.9,4.05],[-1.1,1.1],[-2.8,.25]],.22,silver);wing2.rotation.y=Math.PI;wing2.position.z=0.12;
const tailWing=planeShape(air,[[-4.2,0],[-3.6,.1],[-2.7,1.3],[-3.3,1.35]],.14,red);tailWing.position.y=.15;tailWing.position.z=-.12;
const fin=planeShape(air,[[-4.8,0],[-3.8,0],[-3.4,1.65],[-4.05,1.55]],.16,red);fin.rotation.y=Math.PI/2;fin.position.set(-4.55,.3,0);
for(const z of [-1.35,1.35]){const eng=cylinder(air,.42,.42,1.35,black,-.55,-.38,z,Math.PI/2);const intake=cylinder(air,.3,.3,.04,silver,-.55,-.38,z+Math.sign(z)*.69,Math.PI/2)}
for(let i=0;i<24;i++){const w=box(air,.08,.035,.035,glass,4.2-i*.35,.24,.49);w.rotation.z=0}

// A dramatic industrial container crane as a second visual element in the sea scene.
const crane=group(sea,-7,0,-2.6);
box(crane,.22,5.2,.22,red,0,2.5,0);box(crane,.22,5.2,.22,red,2.7,2.5,0);
box(crane,3.3,.24,.28,silver,1.35,5.1,0);
box(crane,1.2,.18,.22,black,1.3,5.45,0);
for(const x of [0,2.7]){box(crane,.55,.3,.5,black,x,.2,0);cylinder(crane,.34,.34,.18,rubber,x,.15,.32,Math.PI/2)}
box(crane,.1,2.1,.1,silver,1.7,4.05,0);
box(crane,1.15,.12,1.15,red,1.7,2.95,0);

// subtle floating dust / stars
const particles=new THREE.BufferGeometry(),positions=[];
for(let i=0;i<260;i++)positions.push((Math.random()-.5)*45,Math.random()*18-2,(Math.random()-.5)*35);
particles.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
const stars=new THREE.Points(particles,new THREE.PointsMaterial({color:0x9ca9b9,size:.035,transparent:true,opacity:.45}));scene.add(stars);

// Cinematic scroll choreography: five chapters, one continuous 3D stage.
const sections=[...document.querySelectorAll('.story')];
const sceneNumber=document.querySelector('#sceneNumber'),sceneName=document.querySelector('#sceneName');
const labels=['A WORLD IN MOTION','ROAD FREIGHT','SEA SHIPPING','AIR CARGO','WG — THE JOURNEY'];
let active=-1,scrollProgress=0;
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const logoTexture=new THREE.TextureLoader().load('assets/wg-emblem.png');
logoTexture.colorSpace=THREE.SRGBColorSpace;
const logoMat=new THREE.MeshBasicMaterial({map:logoTexture,transparent:true,side:THREE.DoubleSide,depthWrite:false});
const logoPlane=new THREE.Mesh(new THREE.PlaneGeometry(4.2,4.2),logoMat);logoPlane.position.set(0,3.0,-1);scene.add(logoPlane);logoPlane.visible=false;
function currentChapter(){
 let best=0,dist=Infinity;
 sections.forEach((el,i)=>{const d=Math.abs((el.getBoundingClientRect().top+el.offsetHeight*.5)-innerHeight*.5);if(d<dist){dist=d;best=i}});
 return best;
}
function updateScroll(){
 const max=document.documentElement.scrollHeight-innerHeight;
 scrollProgress=max>0?window.scrollY/max:0;
 document.querySelector('#progressBar').style.width=(scrollProgress*100)+'%';
 const idx=currentChapter();
 if(idx!==active){active=idx;sceneNumber.textContent=String(idx).padStart(2,'0');sceneName.textContent=labels[idx];}
}
window.addEventListener('scroll',updateScroll,{passive:true});window.addEventListener('resize',updateScroll);updateScroll();
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const t=clock.getElapsedTime();
 const idx=Math.max(0,active);
 road.visible=idx===0||idx===1;
 sea.visible=idx===2;
 air.visible=idx===3;
 logoPlane.visible=idx===4;
 // Slow camera moves and restrained object motion make scrolling feel like a film edit.
 if(idx===0){camera.position.lerp(new THREE.Vector3(-2.0,5.2,17),.035);road.position.set(0,-.15,0);road.rotation.y=-.18+Math.sin(t*.22)*.025;}
 if(idx===1){camera.position.lerp(new THREE.Vector3(1.0,4.2,13.5),.035);road.position.set(-.4,-.15,0);road.rotation.y=-.08+Math.sin(t*.28)*.02;}
 if(idx===2){camera.position.lerp(new THREE.Vector3(-1.5,7.2,19),.035);sea.position.set(0,-.1,0);sea.rotation.y=-.2+Math.sin(t*.18)*.025;}
 if(idx===3){camera.position.lerp(new THREE.Vector3(1.2,5.8,17),.035);air.position.set(0,.1,0);air.rotation.z=-.08;air.rotation.y=.36+Math.sin(t*.2)*.025;}
 if(idx===4){camera.position.lerp(new THREE.Vector3(0,3.1,12),.035);logoPlane.position.y=3+Math.sin(t*.45)*.08;logoPlane.rotation.z=Math.sin(t*.2)*.018;}
 camera.lookAt(idx===4?new THREE.Vector3(0,2.8,0):new THREE.Vector3(0,1,0));
 wheels.forEach(w=>{w.rotation.x=t*1.15});truck.position.y=.15+Math.sin(t*1.2)*.018;
 sea.position.y=idx===2?-.1+Math.sin(t*.45)*.08:-.1;
 air.position.y=idx===3?.1+Math.sin(t*.55)*.18:.1;
 stars.rotation.y=t*.008;
 renderer.render(scene,camera);
}
animate();
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));}
window.addEventListener('resize',resize);
