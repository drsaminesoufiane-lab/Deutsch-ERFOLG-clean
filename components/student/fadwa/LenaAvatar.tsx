'use client'
import {useEffect,useRef,useState} from 'react'
import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

type Mode='idle'|'thinking'|'talking'|'happy'|'explain'
export default function LenaAvatar({mode,portrait=false}:{mode:Mode;portrait?:boolean}){
 const host=useRef<HTMLDivElement>(null),current=useRef(mode);current.current=mode
 const [failed,setFailed]=useState(false)
 useEffect(()=>{
  const el=host.current;if(!el)return;let disposed=false;let frame=0;let model:THREE.Object3D|undefined;let mixer:THREE.AnimationMixer|undefined;let renderer:THREE.WebGLRenderer|undefined
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(31,1,.01,100),clock=new THREE.Clock()
  let last:Mode|undefined,active:THREE.AnimationAction|undefined;const actions:Partial<Record<Mode,THREE.AnimationAction>>={};const faces:THREE.Mesh[]=[]
  const disposeModel=(root:THREE.Object3D)=>{const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>();root.traverse(o=>{if(o instanceof THREE.Mesh){geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material])){materials.add(m);for(const v of Object.values(m))if(v instanceof THREE.Texture)textures.add(v)}}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose())}
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;el.appendChild(renderer.domElement)}catch{setFailed(true);return}
  const ambient=new THREE.HemisphereLight(0xffffff,0x9a8a75,2.2),key=new THREE.DirectionalLight(0xffffff,2.2),fill=new THREE.DirectionalLight(0xe1eaff,1.2);key.position.set(3,4,5);fill.position.set(-3,2,1);scene.add(ambient,key,fill)
  const resize=()=>{if(!renderer||disposed)return;const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};const observer=new ResizeObserver(resize);observer.observe(el);resize()
  new GLTFLoader().load('/lena/lena.glb',g=>{
   if(disposed){disposeModel(g.scene);return}model=g.scene;scene.add(model);model.updateMatrixWorld(true)
   const bounds=new THREE.Box3().setFromObject(model),height=bounds.max.y-bounds.min.y,center=bounds.getCenter(new THREE.Vector3());if(!Number.isFinite(height)||height<=0){setFailed(true);return}
   /* DE463_SOFT_BUST_CAMERA */ const target=new THREE.Vector3(center.x,bounds.min.y+height*.80,center.z);camera.position.set(target.x,target.y,target.z+height*1.02);camera.lookAt(target);camera.updateProjectionMatrix()
   if(portrait){const faceTarget=new THREE.Vector3(center.x,bounds.min.y+height*.865,center.z);camera.position.set(faceTarget.x,faceTarget.y,faceTarget.z+height*.66);camera.lookAt(faceTarget);camera.updateProjectionMatrix()}
   mixer=new THREE.AnimationMixer(model);const map={idle:'Idle',thinking:'Look around',talking:'Talk',happy:'Cheer',explain:'Point'} as const;for(const name of Object.keys(map) as Mode[]){const clip=THREE.AnimationClip.findByName(g.animations,map[name]);if(clip)actions[name]=mixer.clipAction(clip)}
   model.traverse(o=>{if(o instanceof THREE.Mesh&&o.morphTargetDictionary&&o.morphTargetInfluences)faces.push(o)})
   let lastFrame=0;const render=(now=0)=>{if(disposed||!renderer)return;frame=requestAnimationFrame(render);if(now-lastFrame<32&&lastFrame!==0)return;lastFrame=now;const dt=Math.min(clock.getDelta(),.08),modeNow=reduced?'idle':current.current;if(last!==modeNow){const next=actions[modeNow]||actions.idle;if(next&&active!==next){next.reset().setEffectiveWeight(1).play();if(active)active.crossFadeTo(next,.25,false);active=next}last=modeNow}if(!reduced)mixer?.update(dt);else mixer?.update(0);const t=clock.elapsedTime;for(const face of faces){const index=face.morphTargetDictionary?.jawOpen;if(index!==undefined&&face.morphTargetInfluences)face.morphTargetInfluences[index]=modeNow==='talking'?Math.max(0,Math.sin(t*18)*.19+.13):0}renderer.render(scene,camera)};render()
  },undefined,()=>{if(!disposed)setFailed(true)})
  return()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();mixer?.stopAllAction();if(model){mixer?.uncacheRoot(model);disposeModel(model)}renderer?.dispose();renderer?.domElement.remove()}
 },[portrait])
 return <div className="de46-avatar" aria-hidden="true"><div ref={host} className="de46-canvas"/>{failed&&<span className="de46-fallback">Pr. Fadwa</span>}</div>
}

// DE50_SHARED_TOOLS_AVATAR

// DE51_HELP_CHAT_PORTRAIT
