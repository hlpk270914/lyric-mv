// A single optional 3D context for custom artists and self-contained glTF animation.
import {curve} from './stage.mjs';
export async function space(width,height,layers){
  const T=await import('three');
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  renderer.setSize(width,height,false);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.setClearColor(0,0);
  const models=new Map();
  const world=(scene,camera)=>{
    if(renderer.getContext().isContextLost())throw Error('三维上下文已丢失');
    renderer.setRenderTarget(null);
    renderer.render(scene,camera);
    return renderer.domElement;
  };
  if(layers.length){
    const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
    for(const l of layers){
      const manager=new T.LoadingManager();
      manager.setURLModifier(url=>{
        if(!/^(blob:|data:)/.test(url))throw Error('GLB 必须内嵌模型和贴图');
        return url;
      });
      const src=await fetch('/assets/'+encodeURIComponent(l.model));
      if(!src.ok)throw Error('找不到三维素材 '+l.model);
      const gltf=await new GLTFLoader(manager).parseAsync(await src.arrayBuffer(),'');
      const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,width/height,.01,2000);
      const group=new T.Group(),pivot=new T.Group();
      pivot.add(gltf.scene);group.add(pivot);scene.add(group);
      const box=new T.Box3().setFromObject(gltf.scene);
      if(box.isEmpty())throw Error('GLB 没有可见模型 '+l.model);
      pivot.position.copy(box.getCenter(new T.Vector3())).negate();
      group.scale.setScalar(2/Math.max(.001,...box.getSize(new T.Vector3()).toArray()));
      const key=new T.DirectionalLight(l.light??0xffe2bb,l.intensity??3.4);
      key.position.fromArray(l.lightAt??[-3,4,5]);
      const rim=new T.DirectionalLight(l.rim??0xabcfff,2);
      rim.position.set(4,3,-4);
      scene.add(key,rim,new T.HemisphereLight(l.sky??0xcddfff,0x493023,l.ambient??1.55));
      const mixer=new T.AnimationMixer(gltf.scene);
      if(gltf.animations.length||l.clip!=null){
        const clip=l.clip!=null?T.AnimationClip.findByName(gltf.animations,l.clip):gltf.animations[0];
        if(!clip)throw Error('模型内没有动作 '+l.clip);
        const action=mixer.clipAction(clip);
        if(!l.loop){action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true}
        action.play();
      }
      models.set(l,t=>{
        group.rotation.set(...['pitch','yaw','roll'].map(k=>curve(l[k],t)*Math.PI/180));
        camera.position.set(curve(l.eyeX,t),curve(l.eyeY,t),curve(l.distance,t,4.2));
        camera.lookAt(0,0,0);
        for(const action of gltf.animations){
          const a=mixer.existingAction(action);
          if(a){a.paused=false;a.enabled=true}
        }
        mixer.setTime(Math.max(0,t-(l.from??0))*(l.speed??1)+(l.offset??0));
        renderer.toneMappingExposure=l.exposure??1;
        return world(scene,camera);
      });
    }
  }
  return {T,renderer,world,paint:(l,t)=>models.get(l)(t)};
}
