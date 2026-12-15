// Thin-lens focus on an actual depth attachment. A bounded, deterministic foreground/background gather.
// Keep type and line art in the compositor after this pass.
export function makeLens({T,renderer},width,height,{samples=2}={}){
  const gl=renderer.getContext();
  const half=gl.getExtension('EXT_color_buffer_float')!=null;
  const rt=new T.WebGLRenderTarget(width,height,{
    type:half?T.HalfFloatType:T.UnsignedByteType,
    minFilter:T.LinearFilter,magFilter:T.LinearFilter,
    depthBuffer:true,stencilBuffer:false,
    samples:Math.min(samples,gl.getParameter(gl.MAX_SAMPLES)),
    depthTexture:new T.DepthTexture(width,height,T.UnsignedIntType)
  });
  const U={beamAnchor:{value:new T.Vector3()},axis:{value:new T.Vector3()},beamColor:{value:new T.Color()},
    beamStrength:{value:0},beamRadius:{value:1},invProjection:{value:new T.Matrix4()},worldBasis:{value:new T.Matrix3()},eye:{value:new T.Vector3()},
    image:{value:rt.texture},depthTex:{value:rt.depthTexture},near:{value:.1},far:{value:50},focus:{value:4},
    aperture:{value:10},maxRadius:{value:16},pixel:{value:new T.Vector2(1/1920,1/1080)}};
  const shader=new T.ShaderMaterial({
    uniforms:U,depthWrite:false,depthTest:false,toneMapped:true,
    vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:[
      'varying vec2 st;',
      'uniform sampler2D image,depthTex;',
      'uniform float near,far,focus,aperture,maxRadius;',
      'uniform vec2 pixel;',
      'uniform float beamStrength,beamRadius;',
      'uniform vec3 beamAnchor,axis,beamColor,eye;',
      'uniform mat4 invProjection; uniform mat3 worldBasis;',
      'float distAt(vec2 p){float d=texture2D(depthTex,p).r;return near*far/(far-(far-near)*d);}',
      'void main(){',
      '  float center=distAt(st);',
      '  float r=min(maxRadius,abs(center-focus)*aperture/center);',
      '  vec4 c=texture2D(image,st);',
      '  if(r>0.38){',
      '    vec4 accum=c; float total=1.;',
      '    vec2 v=vec2(1.,0.);',
      '    for(int i=0;i<25;i++){',
      '      v=mat2(-.73736888,.67549029,-.67549029,-.73736888)*v;',
      '      vec2 p=clamp(st+sqrt((float(i)+.5)/25.)*v*pixel*r,0.,1.);',
      '      float z=distAt(p);',
      '      float weight=.14+.86*smoothstep(-.6,-.035,z-center);',
      '      vec4 sampleColor=texture2D(image,p);',
      '      weight*=1.+.4*min(5.,dot(sampleColor.rgb,vec3(.21,.72,.07)));',
      '      accum+=weight*sampleColor;total+=weight;',
      '    }',
      '    c=accum/total;',
      '  }',
      // Integrate a cylindrical shaft of light only between the eye and the first opaque surface.
      '  if(beamStrength>0.){',
      '    vec4 view=invProjection*vec4(st*2.-1.,-1.,1.);',
      '    vec3 ray=worldBasis*(view.xyz/(-view.z));',
      '    float ds=min(12.,center)/12.,amount=0.;',
      '    for(int i=0;i<12;i++){',
      '      vec3 p=eye+ray*((float(i)+.5)*ds)-beamAnchor;',
      '      vec3 radial=p-axis*dot(p,axis);',
      '      float d2=dot(radial,radial)/(beamRadius*beamRadius);',
      '      amount+=exp(-2.7*d2);',
      '    }',
      '    float tau=amount*ds*length(ray)*beamStrength;',
      '    c.rgb=mix(c.rgb,beamColor,1.-exp(-tau));',
      '  }',
      '  gl_FragColor=c;',
      '  #include <tonemapping_fragment>',
      '  #include <colorspace_fragment>',
      '}'].join('\n')
  });
  const scene=new T.Scene(),view=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),shader);
  quad.frustumCulled=false;scene.add(quad);
  return {
    render(world,camera,{focus=5,aperture=10,maxRadius=16,exposure=1,beam=null}={}){
      if(gl.isContextLost())throw Error('景深 pass 丢失了 WebGL 上下文');
      U.beamStrength.value=beam?.strength??0;
      if(beam){
        if(!camera.isPerspectiveCamera||!Number.isFinite(beam.radius)||beam.radius<=0)throw Error('体积光需要透视相机和正半径');
        camera.updateMatrixWorld();
        U.invProjection.value.copy(camera.projectionMatrixInverse);
        U.worldBasis.value.setFromMatrix4(camera.matrixWorld);U.eye.value.setFromMatrixPosition(camera.matrixWorld);
        U.axis.value.fromArray(beam.direction).normalize();U.beamAnchor.value.fromArray(beam.origin);
        U.beamRadius.value=beam.radius;U.beamColor.value.set(beam.color);
      }
      U.focus.value=focus;U.near.value=camera.near;U.far.value=camera.far;
      U.aperture.value=aperture;U.maxRadius.value=maxRadius;
      renderer.setRenderTarget(rt);renderer.clear();renderer.render(world,camera);
      renderer.setRenderTarget(null);renderer.toneMappingExposure=exposure;
      renderer.clear();renderer.render(scene,view);
      return renderer.domElement;
    },
    dispose(){rt.dispose();shader.dispose();quad.geometry.dispose()}
  };
}
