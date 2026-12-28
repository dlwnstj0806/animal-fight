// 물 효과: 물대포 줄기와 해일. 질감은 벨루가 원본 사진의 물에서 가져온다
'use strict';
const WVS=`attribute vec3 k;varying vec2 u;varying vec3 vk;void main(){u=uv;vk=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const WFS=`uniform sampler2D map;uniform float t,op;varying vec2 u;varying vec3 vk;
void main(){float v=u.y/max(vk.y,.001),d=abs(v*2.-1.);
  float a=texture2D(map,vec2(u.x*.42-t*1.3,v*.8+.1)).r,b=texture2D(map,vec2(u.x*.9-t*2.1,v*.5+.3)).r,n=texture2D(map,vec2(u.x*1.6-t*3.,v*.25)).r;
  float l=a*.65+b*.45,e=smoothstep(1.02,.62,d+(n-.5)*.75);
  vec3 c=mix(vec3(.25,.46,.54),vec3(.72,.87,.91),smoothstep(.25,.72,l));c=mix(c,vec3(1.),smoothstep(.66,.95,l)+smoothstep(.55,.95,d+(n-.5)*.7)*.75);
  gl_FragColor=vec4(c,e*vk.x*op*(.72+.28*l));}`;
const waterMat=(tex,op)=>new THREE.ShaderMaterial({uniforms:{map:{value:tex},t:{value:0},op:{value:op}},vertexShader:WVS,fragmentShader:WFS,transparent:true,depthWrite:false,side:2});
class Jet{
  constructor(scene,tex){this.n=96;this.a=[];this.len=0;this.cd=0;this.m=[];this.scene=scene;tex.wrapS=THREE.RepeatWrapping;tex.wrapT=THREE.MirroredRepeatWrapping;
    for(const [w,op,z] of [[1.75,.4,.5],[1,1,.55]]){const g=new THREE.BufferGeometry,n=this.n;for(const [k,s] of[['position',3],['uv',2],['k',3]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*2*s),s));const I=[];for(let i=0;i<n-1;i++)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(I);const m=new THREE.Mesh(g,waterMat(tex,op));m.frustumCulled=false;m.visible=false;m.renderOrder=3;scene.add(m);this.m.push({m,w,z})}}
  emit(x,y,vx,vy,w,j,dir){this.len+=Math.hypot(vx,vy)*.011;const f=this.a[0];this.a.unshift({x,y,vx,vy,w,j,dir,t:0,u:this.len,gap:!f||f.t>.05});if(this.a.length>this.n)this.a.pop()}
  dispose(){for(const {m} of this.m){this.scene.remove(m);m.geometry.dispose()}}
  update(dt,f,live){this.cd-=dt;const o=f.o,a=this.a;if(!a.length){for(const q of this.m)q.m.visible=false;return}
    const H=o.hurt(),solid=o!=f&&!['down','up','ko'].includes(o.st),can=live&&o.inv<=0&&solid;
    for(const p of a){p.t+=dt;if(p.dead){p.dead+=dt;continue}if(p.t>(p.j.life||9)){p.dead=.001;if(Math.random()<.5)f.W.fx.splash(p.x,p.y,p.dir,rnd(.6,1),.25);continue}p.vy-=(p.j.g??3.2)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      const W=p.w*(.5+p.t*1.5);
      if(p.y<.05){p.dead=.001;p.y=.05;if(Math.random()<.4)f.W.fx.splash(p.x,.25,p.dir,.7,.3);continue}
      if(solid)for(const c of H){const dx=c.x-p.x,dy=c.y-p.y,R=c.r*.8+W*.4;if(dx*dx+dy*dy<R*R){p.dead=.001;
          if(Math.random()<.35){f.W.fx.splash(p.x,p.y,Math.random()<.6?p.dir:-p.dir,rnd(.7,1.3)*(1+p.w),.3);for(let i=0;i<2;i++)f.W.fx.add('sweat',p.x,p.y,rnd(0,.8),{l:.6,vx:rnd(-3,3),vy:rnd(0,5),g:10,s0:rnd(.05,.12),s1:.03})}
          if(can&&this.cd<=0){this.cd=p.j.int;f.jn=(f.jn||0)+1;const last=f.jn>=p.j.max;const h=[0,0,'water',.3,last?p.j.end:p.j.dmg,last?p.j.kx:1.5,last?p.j.ky:.5,.34,last&&p.j.kd?1:0];h.jet=1;const s=f.stop,d=f.dir;f.dir=p.dir;o.hitBy(f,h,p.x,p.y);f.dir=d;f.stop=s;if(o.hp>0)o.stop=Math.min(o.stop,last?.08:.025);if(last)f.jn=0}
          break}}}
    while(a.length&&(a[a.length-1].t>1.1||a[a.length-1].dead>.12))a.pop();if(!a.length){for(const q of this.m)q.m.visible=false;return}
    for(const {m,w,z} of this.m){m.visible=a.length>1;m.material.uniforms.t.value+=dt*.35;const P=m.geometry.attributes.position.array,U=m.geometry.attributes.uv.array,K=m.geometry.attributes.k.array;
      for(let i=0;i<this.n;i++){const p=a[Math.min(i,a.length-1)],q=a[Math.min(i+1,a.length-1)],r=a[Math.max(0,Math.min(i,a.length)-1)];let dx=(r?r.x:p.x)-q.x,dy=(r?r.y:p.y)-q.y;if(!dx&&!dy){dx=p.vx;dy=p.vy}const l=Math.hypot(dx,dy)||1,s=(p.dir>0?1:-1),W=p.w*(.32+Math.min(1,p.t*9)*.3+p.t*1.35)*w,nx=-dy/l*W*s,ny=dx/l*W*s;
        P.set([p.x+nx,p.y+ny,z,p.x-nx,p.y-ny,z],i*6);U.set([p.u,1,p.u,0],i*4);const al=(p.dead||p.gap&&i<a.length-1&&0||i>=a.length)?0:Math.min(1,(1.1-p.t)*3)*(p.gap?0:1);K.set([al,1,0,al,1,0],i*6)}
      for(const k of ['position','uv','k'])m.geometry.attributes[k].needsUpdate=true}}
}
class Wave{ // 해일
  constructor(scene,tex){const nx=26,nz=10;this.nx=nx;this.nz=nz;const g=this.g=new THREE.BufferGeometry,n=(nx+1)*(nz+1);for(const [k,s] of[['position',3],['uv',2],['k',3]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*s),s));const I=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;I.push(a,b,a+1,b,b+1,a+1)}g.setIndex(I);
    this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{map:{value:tex},t:{value:0},op:{value:1}},vertexShader:WVS,transparent:true,depthWrite:true,side:2,fragmentShader:`uniform sampler2D map;uniform float t,op;varying vec2 u;varying vec3 vk;void main(){
      float a=texture2D(map,vec2(u.y*.55,u.x*1.5-t*1.1)).r,b=texture2D(map,vec2(u.y*1.1+.3,u.x*2.6-t*1.9)).r,l=a*.6+b*.5;float f=smoothstep(.66,.97,u.x+(b-.5)*.5)+smoothstep(.12,.0,u.x+(a-.5)*.12);
      vec3 c=mix(vec3(.05,.27,.36),vec3(.24,.62,.7),smoothstep(.2,.75,l)*.7+u.x*.4);c=mix(c,vec3(.8,.95,.97),smoothstep(.62,.9,l)*.7);c=mix(c,vec3(1.),clamp(f,0.,1.));gl_FragColor=vec4(c,op*(.9-.12*l)*vk.x);}`}));
    this.m.frustumCulled=false;this.m.visible=false;scene.add(this.m);this.on=false;
    // 옆면: 물마루 아래를 채우는 벽
    const c=this.c=new THREE.BufferGeometry,N=(nx+1)*6;for(const [k,s] of[['position',3],['uv',2],['k',3]])c.setAttribute(k,new THREE.BufferAttribute(new Float32Array(N*s),s));const J=[];for(let i=0;i<nx;i++)for(let j=0;j<5;j++){const a=i*6+j;J.push(a,a+1,a+6,a+1,a+7,a+6)}c.setIndex(J);
    const cm=this.m.material.clone();cm.uniforms=this.m.material.uniforms;cm.depthWrite=false;cm.fragmentShader=`uniform sampler2D map;uniform float t,op;varying vec2 u;varying vec3 vk;void main(){float q=clamp(u.y*2./vk.z,0.,1.),fr=.12+.9*pow(1.-q,3.)+.75*smoothstep(.7,1.,q)-u.x*2.;if(fr<0.)discard;float a=texture2D(map,vec2(u.y*.5+u.x*.25,u.x*.4-u.y*.3-t*.5)).r,b=texture2D(map,vec2(u.y*1.+.3-t*.4,u.x*.8)).r,l=a*.6+b*.5;
      vec3 c=mix(vec3(.04,.24,.32),vec3(.2,.56,.64),vk.y*.75+smoothstep(.3,.8,l)*.35);c=mix(c,vec3(.85,.96,.98),smoothstep(.66,.92,l)*.65);c=mix(c,vec3(1.),smoothstep(.84,1.,vk.y+(b-.5)*.22)*.9+smoothstep(.12,.0,vk.y+(a-.5)*.2)*.6+smoothstep(.3,.0,fr+(b-.5)*.3)*.85);gl_FragColor=vec4(c,op*(.86-.2*l)*vk.x);}`;
    this.w=new THREE.Mesh(c,cm);this.w.frustumCulled=false;this.w.renderOrder=2;this.m.add(this.w)}
  start(f){this.on=true;this.f=f;this.dir=f.dir;this.t=0;this.x=f.x-f.dir*6.5;this.cd=0;this.n=0;Snd.play('wave')}
  update(dt){if(!this.on)return;this.t+=dt;const f=this.f,o=f.o,W=f.W,d=this.dir,sp=7.6;this.x+=d*sp*dt;const life=clamp(this.t/.35,0,1)*clamp((2.35-this.t)/.4,0,1),h=2.75*life;this.m.visible=true;this.m.material.uniforms.t.value+=dt;this.m.material.uniforms.op.value=clamp(life*1.4,0,1);
    const P=this.g.attributes.position.array,U=this.g.attributes.uv.array,K=this.g.attributes.k.array,nx=this.nx,nz=this.nz;let q=0;
    for(let j=0;j<=nz;j++){const z=lerp(-2.2,.95,j/nz),wob=Math.sin(z*2.1+this.t*5)*.16+Math.sin(z*4.7-this.t*7)*.07,hh=h*(1+wob*.5)*(1-.1*Math.max(0,z));
      for(let i=0;i<=nx;i++,q++){const s=i/nx;let x,y;if(s<.62){const a=s/.62;x=-3.6*Math.pow((1-a),1.4);y=hh*ease.io(a)*.98}else{const a=(s-.62)/.38*2.5;x=Math.sin(a)*.72;y=hh*.98-(1-Math.cos(a))*.5*hh*.5}
        P[q*3]=this.x+d*(x+wob);P[q*3+1]=Math.max(.02,y+Math.sin(s*14-this.t*11+z)*.03);P[q*3+2]=z;U[q*2]=s;U[q*2+1]=z*.5;K[q*3]=1}}
    for(const k of['position','uv','k'])this.g.attributes[k].needsUpdate=true;
    {const A=this.c.attributes,row=nz*(nx+1)*3,hf=Math.max(.02,h);for(let i=0;i<=nx;i++){const s=i/nx,tx=P[row+i*3],ty=P[row+i*3+1];let bx=tx,by=0,TX=tx,TY=ty;if(s>.62){const a=(s-.62)/.38,w=a*1.5708,k0=Math.round(nx*.62)*3;TX=P[row+k0]+d*Math.sin(w)*.72;TY=P[row+k0+1]-(1-Math.cos(w))*.25*hf;bx=P[row+k0]+d*a*1.05}
      for(let j=0;j<6;j++){const v=j/5,q=i*6+j,X=lerp(bx,TX,v),Y=lerp(by,TY,v);A.position.setXYZ(q,X,Y,.97);A.uv.setXY(q,(X-this.x)*d*.5,Y*.5);A.k.setXYZ(q,clamp(s*9,0,1),clamp(Y/Math.max(.3,TY),0,1),hf)}}for(const k in A)A[k].needsUpdate=true}
    if(h>.6){for(let i=0;i<2;i++)if(Math.random()<dt*60){const z=rnd(-1.5,.9);W.fx.add('sweat',this.x+d*rnd(.2,.9),h*rnd(.75,1.05),z,{l:.9,vx:d*rnd(3,9),vy:rnd(0,4),g:9,s0:rnd(.07,.2),s1:.05})}if(Math.random()<dt*24)W.fx.splash(this.x+d*.5,h*rnd(.6,1),d,rnd(1,1.9),.35);if(Math.random()<dt*22)W.fx.splash(this.x+d*.7,.3,d,1.3,.3);W.shake(.07)}
    // 벨루가는 파도를 타고, 상대는 휩쓸린다
    this.cd-=dt;const rel=(o.x-this.x)*d;const lost=this.n>0&&this.cd<1&&(rel<=-1||rel>=1.6||this.t>1.9);if(W.live&&(rel<1.15&&rel>-1&&h>1&&this.cd<=0||lost)&&o.st!='ko'){const fl=o.st=='down'||o.st=='up';this.cd=.12;this.n++;const last=lost||this.n>=8||Math.abs(this.x)>5.2&&this.n>2||this.t>1.9,h=[0,0,'water',.3,last?300-22*(this.n-1):22,last?6:sp*.92,last?7:fl?3:1.4,.45,last||fl?1:0];h.jet=h.ult=1;const s=f.stop;f.dir=d;o.hitBy(f,h,o.x-d*.2,o.center().y);f.stop=s;if(o.hp>0)o.stop=Math.min(o.stop,.02);if(last)this.cd=9}
    if(this.t>2.4){this.on=false;this.m.visible=false}}
  stop(){this.on=false;this.m.visible=false}
}
/* 핑크 담요: 입에서 뱉어 날아가 상대 머리를 덮는다. 덮인 동안 상대는 앞을 보지 못한다 */
let CLOTH;const clothTex=()=>CLOTH||(CLOTH=texCanvas(256,256,g=>{g.fillStyle='#f28bb6';g.fillRect(0,0,256,256);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=i*32+16,y=j*32+16,q=g.createRadialGradient(x-4,y-5,1,x,y,21);q.addColorStop(0,'rgba(255,206,226,.75)');q.addColorStop(1,'rgba(214,92,143,.28)');g.fillStyle=q;g.fillRect(i*32,j*32,32,32)}
  g.strokeStyle='rgba(255,240,247,.8)';g.lineWidth=1.6;g.setLineDash([4,3.4]);for(let i=1;i<8;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,256);g.moveTo(0,i*32);g.lineTo(256,i*32);g.stroke()}g.setLineDash([]);
  g.fillStyle='#fff3f8';for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2){const x=i*32+16,y=j*32+17;g.beginPath();g.moveTo(x,y+6);g.bezierCurveTo(x-11,y-2,x-6,y-9,x,y-3.5);g.bezierCurveTo(x+6,y-9,x+11,y-2,x,y+6);g.fill()}
  g.lineWidth=15;g.strokeStyle='#ffd9e8';g.strokeRect(6,6,244,244);g.lineWidth=2;g.strokeStyle='#e0709f';g.strokeRect(14,14,228,228)}));
class Blanket{
  constructor(f){this.f=f;this.id=0;this.on=false;this.t=9;const N=this.N=17;this.geo=new THREE.PlaneGeometry(2,2,N-1,N-1);this.uv=Float32Array.from(this.geo.attributes.position.array);
    this.m=new THREE.Mesh(this.geo,new THREE.MeshPhongMaterial({map:clothTex(),side:2,shininess:12,specular:0x3a2028,emissive:0x2a0d18}));this.m.castShadow=true;this.m.frustumCulled=false;this.m.visible=false;f.W.scene.add(this.m)}
  put(p){if(this.m.parent!==p)p.add(this.m)}
  dispose(){if(this.m.parent)this.m.parent.remove(this.m);this.geo.dispose()}
  stop(){if(this.v)this.v.bl=0;this.on=false;this.v=null;this.fall=false;this.m.visible=false;this.put(this.f.W.scene)}
  start(d){this.stop();this.on=true;this.id++;this.fly=false;this.t=0;this.g=d;this.dir=this.f.dir;this.tm=0;Snd.play('blow')}
  // 천의 모양: q=0 펄럭이며 날아가는 천, q=1 머리를 덮고 늘어진 천
  shape(q,R,L){const P=this.geo.attributes.position,U=this.uv,t=this.tm;for(let i=0;i<P.count;i++){const a=U[i*3]*L,b=U[i*3+1]*L,s=Math.sqrt(a*a+b*b),ph=Math.atan2(b,a);
      const th=Math.min(s/R,1.4),h=s-th*R,rad=Math.sin(th)*R*1.05+h*(.1+.17*Math.sin(ph*7+1)),sw=h*Math.sin(t*6.5+ph)*.09,x1=Math.cos(ph)*rad+sw,y1=Math.cos(th)*R-h,z1=Math.sin(ph)*rad;
      const w=Math.sin(a/L*3.4+t*11)*.13+Math.sin(b/L*4.2-t*9)*.1,x0=a*.8-Math.abs(b)*.2,y0=b*.85+w*.5,z0=w*1.5*L+a*.35;P.setXYZ(i,x0+(x1-x0)*q,y0+(y1-y0)*q,z0+(z1-z0)*q)}P.needsUpdate=true;this.geo.computeVertexNormals()}
  drop(vx=0){if(this.v){this.v.bl=0;const p=_J;this.m.getWorldPosition(p);this.x=p.x;this.y=p.y}this.on=false;this.v=null;this.fly=false;this.fall=true;this.t=0;this.vx=vx;this.vy=1.4;this.put(this.f.W.scene);this.m.rotation.set(0,0,0);this.m.scale.setScalar(1);Snd.play('swing',.5)}
  update(dt){const f=this.f,o=f.o,W=f.W,d=this.dir,m=this.m;this.tm+=dt;
    if(this.fall){this.t+=dt;this.vy-=dt*7;this.vy=Math.max(this.vy,-2.6);this.x+=this.vx*dt;this.y=Math.max(.05,this.y+this.vy*dt);const g=clamp((.5-this.y)*3,0,1);m.position.set(this.x,this.y,.3);m.rotation.x=-1.45*g;m.scale.set(1,1,1-g*.75);this.shape(0,.4,.75);const k=clamp((1.7-this.t)*3,0,1);m.scale.multiplyScalar(Math.max(.01,k));if(this.t>1.7){this.fall=false;m.visible=false}return}
    if(!this.on)return;this.t+=dt;
    if(this.v){const C=o.C.wig,R=C[4]*(o.C.gun?1.85:1.62);if(o.bl<=0||['ko','trap'].includes(o.st)||!W.live){this.drop(-o.r.want*1.2);return}this.x=o.x;this.y=o.y+1;this.q+=(1-this.q)*(1-Math.exp(-dt*16));this.shape(this.q,R,R*2.75);m.quaternion.copy(o.r.b[C[0]].quaternion).invert().multiply(_q.setFromAxisAngle(Z,Math.sin(this.tm*17)*.14*(o.bk||0)));o.bk=(o.bk||0)*Math.exp(-dt*7);return}
    if(!this.fly){if(f.st!='atk'||f.mn!='sp'){this.drop(0);return}const p=f.r.mouth(_J),q=clamp(this.t/this.g,0,1),s=.12+q*.34;this.x=p.x+d*(s*.55);this.y=p.y-.04;m.visible=true;m.position.set(this.x,this.y,.25);m.scale.setScalar(s);m.rotation.set(0,0,Math.sin(this.tm*22)*.15);this.shape(0,.4,.75);
      if(q>=1){this.fly=true;this.t=0;this.vx=d*9.5;Snd.play('pop',1);Snd.play('swing',1.2);W.fx.splash(p.x,p.y,d,.7,.22)}return}
    const c=o.r.world('head',_S),k=Math.exp(-dt*1.5);this.vx=d*Math.max(4.2,Math.abs(this.vx)*k);this.x+=this.vx*dt;this.y+=clamp((c.y-this.y)*5,-3.2,3.2)*dt;m.position.set(this.x,this.y,.3);m.scale.setScalar(Math.min(1,.46+this.t*4));m.rotation.set(0,d*-.5,-d*.25+Math.sin(this.tm*9)*.12);this.shape(0,.4,.75);
    if(!W.live||this.t>1.25||Math.abs(this.x)>6.6){this.drop(this.vx*.3);return}
    // 상대의 공격에 닿으면 떨어진다
    if(o.st=='atk')for(const h of o.mv.hits)if(o.t>h[0]&&o.t<h[1]){const p=o.r.world(h[2],_S);if(Math.hypot(p.x-this.x,p.y-this.y)<.4+h[3]){W.fx.block(this.x,this.y);this.drop(-d*2);return}}
    if(o.inv<=0&&!['down','up','ko','fall','trap'].includes(o.st))for(const h of o.hurt())if(Math.hypot(h.x-this.x,h.y-this.y)<h.r*.8+.3){const od=f.dir,s=f.stop,g=o.guarding;f.dir=d;o.hitBy(f,[0,0,'cloth',.3,52,1.6,.5,.36,0],this.x,this.y);f.dir=od;f.stop=s;
        if(g||o.hp<=0){this.drop(-d*1.6);return}this.v=o;o.bl=2.7;o.bk=1;this.q=0;this.t=0;const C=o.C.wig;this.put(o.r.b[C[0]]);m.position.set(C[1],C[2]-C[4]*(o.C.gun?.95:.45),C[3]);m.rotation.set(0,0,0);m.scale.setScalar(1);Snd.play('trap',.8);Snd.play(o.C.voice,1.2);W.cheer(.6);break}}
}
