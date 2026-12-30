import * as T from 'three'

// Two projections shared by all exhibits. Recompute only when the object changes.
// The first pass sees the object from a high warm window, the second looks up
// from underneath it. The latter keeps tiny feet in contact with the floor.
export class LightStage {
 constructor(lightweight=false){
  const sizes=lightweight?[1024,256]:matchMedia('(pointer:coarse)').matches?[1280,384]:[1536,512]
  this.maps=sizes.map(n=>{
   const out=new T.WebGLRenderTarget(n,n,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
   out.depthTexture=new T.DepthTexture(n,n,T.UnsignedIntType)
   return out
  })
  this.light=new T.OrthographicCamera(-1,1,1,-1,.1,10)
  this.simple=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
  this.mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{
   floorMap:{value:this.maps[1].depthTexture},
   depthExtent:{value:0},scale:{value:0}
  },vertexShader:`
    varying vec2 tex,screen;
    void main(){
     tex=vec2(uv.x,1.-uv.y);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     screen=gl_Position.xy/gl_Position.w;
    }
   `,
   fragmentShader:`
    varying vec2 tex,screen;
    uniform sampler2D floorMap;uniform float depthExtent,scale;
    void main(){
     vec2 delta=tex-.5;
     float edge=clamp(9.*(.48-max(abs(delta.x),abs(delta.y))),0.,1.);
     vec2 feather=1.-smoothstep(vec2(.72,.82),vec2(.995),abs(screen));
     edge*=feather.x*feather.y*smoothstep(.015,.11,scale);
     if(edge<.002) discard;
     float vis=0.;
     for(int i=0;i<21;i++){
      float a=float(i)*2.39996;
      float r=(float(i)+.5)/21.;
      vec2 uv=tex+vec2(cos(a),sin(a))*(.003+.049*r*r);
      float dist=texture2D(floorMap,uv).r*depthExtent;
      vis+=exp(-dist*11.);
     }
     float ambient=.375*exp(-20.*dot(delta,delta));
     float ao=.76*vis/21.;
     gl_FragColor=vec4(.029,.013,.006,edge*min(.97,ao+ambient));
    }
   `})
  this.floor=new T.Mesh(new T.PlaneGeometry(1,1),this.mat)
  this.floor.rotation.x=-Math.PI*.5
  this.floor.renderOrder=99
 }
 direct(renderer,scene,piece){
  const {group,dim,obj}=piece
  const span=dim.length()*.53
  const cam=this.light
  const shadow=new T.Matrix4()
  this.floor.removeFromParent()
  group.rotation.set(0,0,0);group.updateMatrixWorld(true)
  scene.overrideMaterial=this.simple
  for(let i=0;i<2;i++){
    const high=!i,frustum=high?span:Math.max(dim.x,dim.z)*.814
    cam.left=-frustum;cam.right=frustum;cam.top=frustum;cam.bottom=-frustum
    if(high){
     cam.up.set(0,1,0)
     cam.position.set(-.7,1.28,.74).normalize().multiplyScalar(4)
     cam.near=4-span;cam.far=4+span
    }else{
     cam.up.set(0,0,1)
     cam.position.set(0,-dim.y*.5-.11,0)
     cam.near=.109;cam.far=dim.y+.16
     this.mat.uniforms.depthExtent.value=cam.far-cam.near
     this.floor.scale.setScalar(frustum*2);this.floor.position.y=-dim.y*.5+.001
    }
    cam.lookAt(0,0,0);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
    if(high)shadow.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    renderer.setRenderTarget(this.maps[i])
    renderer.clear()
    renderer.render(scene,cam)
  }
  renderer.setRenderTarget(null)
  scene.overrideMaterial=null
  obj.traverse(mesh=>{
   if(mesh.isMesh){
    mesh.material.uniforms.lightV.value=shadow
    mesh.material.uniforms.lightDepth.value=this.maps[0].depthTexture
   }
  })
  group.add(this.floor)
 }
 tilt(rx){this.floor.visible=rx>.015;this.floor.material.uniforms.scale.value=rx}
 dispose(){
  this.floor.removeFromParent()
  this.maps.forEach(map=>map.dispose())
  this.floor.geometry.dispose()
  this.simple.dispose()
  this.mat.dispose()
 }
}
