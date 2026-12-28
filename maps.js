// 경기장: 원화 네 장을 바닥, 앞뒤 물체, 먼 풍경으로 나눠 입체로 세우고 물, 잎, 기차, 눈을 움직인다
'use strict';
const MAPS=window.MAPS||(window.MAPS={});
const MAPINFO=[{id:1,name:'수산시장 부둣가'},{id:2,name:'지하철 폐역 격투장'},{id:3,name:'고대 정글 유적'},{id:4,name:'북극 연구 기지 빙하'}];
// 원화를 그린 가상의 카메라: 높이 HC, 위치 ZC, 세로 화각 SV, 지평선 높이 HZ
const HC=2.3,ZC=9,SV=.838,SH=SV*1340/752,HZ=.475,depthAt=y=>HC/((y-HZ)*SV),picX=(u,D)=>(u-.5)*D*SH,picY=(v,D)=>HC-(v-HZ)*D*SV;
const LOOK={
  1:{hemi:[0xeef6ff,0x9a7c5c,.78],sun:[0xfff0d6,.62,[-5,9,5]],shadow:.42,rim:0xe8f4ff,under:0x0d1f22},
  2:{hemi:[0xdfe6da,0x3a332a,.52],sun:[0xf2f5e4,.5,[1.5,10,4]],shadow:.55,rim:0xdfe8d8,under:0x080807},
  3:{hemi:[0xf0f6e4,0x55623a,.72],sun:[0xfff0c8,.62,[-3,9,6]],shadow:.5,rim:0xf4f7d8,under:0x0c0f09},
  4:{hemi:[0xf2f8ff,0xb9c8d8,.86],sun:[0xfff4e2,.5,[4,9,5]],shadow:.36,rim:0xffffff,under:0x141c24}};
const MATTE_FS=`precision highp float;varying vec3 vW;varying vec2 vU;uniform sampler2D map,mA,mB;uniform vec4 box,gb;uniform float t,aqua,plate,hype,dim,op,seed,wind,flick;uniform vec3 fogc;
float n1(float x){return fract(sin(x*127.1)*43758.5);}
vec4 pic(vec2 p){if(plate>.5)return texture2D(map,p);p.x=1.-abs(1.-mod(p.x,2.));return texture2D(map,clamp((p-box.xy)/box.zw,.001,.999));}
void main(){vec2 p;if(plate>.5){float d=max(.5,${ZC.toFixed(1)}-vW.z);p=vec2(.5+vW.x/(d*${SH.toFixed(5)}),${HZ}-(vW.y-${HC})/(d*${SV}));}else p=gb.xy+vec2(vU.x,1.-vU.y)*gb.zw;
  vec2 m=1.-abs(1.-mod(p,2.));vec3 A=texture2D(mA,m).rgb,B=texture2D(mB,m).rgb;A.b*=aqua;
  // 바람: 큰 돌풍 위에 잔떨림
  float g=.55+.45*sin(t*.43+p.x*3.1+sin(t*.19)*2.)+hype*.7,s=sin(t*1.25+p.x*8.+p.y*4.)*.62+sin(t*2.3+p.x*29.+p.y*19.)*.26+sin(t*4.1+p.x*71.-p.y*53.)*.12;
  vec2 o=vec2(s,s*.32+sin(t*1.9+p.x*37.+p.y*11.)*.16)*A.r*g*.0052*wind;
  // 물결: 가까울수록 크게 일렁인다
  float q=clamp((p.y-.46)*5.5,.12,1.2);float w1=sin(p.y/q*150.-t*1.7+sin(p.x*17.+t*.6)*1.4),w2=sin(p.x*46./q+t*1.25+p.y*60.);
  o+=A.b*q*vec2(w1*.0030+w2*.0009,w2*.0011+w1*.0008);
  vec2 f=(B.rg-.5)*2.;float fw=B.b;vec4 c;
  if(fw>.02){float sp=length(f),k=sp>.8?.95:sp>.5&&f.y<0.?.16:.42;if(f.y>-.2&&abs(f.y)<.2)k=.055;f*=k>.9?.052:k>.4?.026:.034;float a=fract(t*k),b=fract(t*k+.5);vec4 c1=pic(p+o-f*(a-.5)),c2=pic(p+o-f*(b-.5));c=mix(pic(p+o),mix(c1,c2,abs(a*2.-1.)),min(1.,fw*1.25));}
  else c=pic(p+o);
  float L=dot(c.rgb,vec3(.3,.59,.11));
  if(A.b>.02){float z=sin(p.x*210./q+w1*2.+t*2.1)*sin(p.y/q*330.-t*2.6+w2);c.rgb+=A.b*smoothstep(.80,1.,z)*(.05+.26*L)+A.b*w1*.018;}
  // 등불: 구역마다 따로 깜빡인다
  float id=n1(floor(p.x*14.)+floor(p.y*11.)*17.+seed),bz=step(.86,id)*step(.55,n1(floor(t*13.)+id*91.))*step(.5,sin(t*.7+id*40.));
  c.rgb*=1.-A.g*flick*(.55*bz+.05*sin(t*31.+id*30.));c.rgb+=A.g*(1.-flick)*(.10+.10*sin(t*1.7+id*30.))*vec3(1.,.72,.35);
  c.rgb=mix(fogc,c.rgb,dim);gl_FragColor=vec4(c.rgb,c.a*op);}`;
const MATTE_VS='varying vec3 vW;varying vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}';
// 떠다니는 알갱이: 눈, 먼지, 꽃가루, 불티. 움직임은 모두 그래픽 장치가 계산한다
const DUST_VS='attribute vec4 r;uniform float t,sz,px;uniform vec3 lo,hi,v,wob;varying float a;varying float h;void main(){vec3 s=hi-lo,p=r.xyz*s+v*t*(.6+.8*r.w)+wob*vec3(sin(t*(.6+r.w)+r.x*40.),sin(t*(.5+r.y)+r.w*50.),sin(t*.7+r.z*40.));p=lo+mod(p,s);vec3 e=min(p-lo,hi-p)/s;a=smoothstep(0.,.06,min(e.x,min(e.y,e.z)));h=r.w;vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=min(sz*px*(.5+r.w)/-q.z,px*40.);gl_Position=projectionMatrix*q;}';
const DUST_FS='uniform vec3 c;uniform float o,t,tw;varying float a;varying float h;void main(){float d=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,.15,d)*a*o*mix(1.,.5+.5*sin(t*(1.+h*2.)+h*90.),tw);if(k<.01)discard;gl_FragColor=vec4(c,k);}';
class Stage{
  constructor(scene){this.scene=scene;this.hype=0;this.id=0;this.t=0;
    this.hemi=new THREE.HemisphereLight(0xffffff,0x888888,.7);const s=this.sun=new THREE.DirectionalLight(0xffffff,.6);s.castShadow=true;s.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches?1024:2048);const c=s.shadow.camera;c.left=-7;c.right=7;c.top=5;c.bottom=-4;c.near=1;c.far=24;s.shadow.bias=-.0012;s.shadow.normalBias=.03;s.shadow.radius=4;this.sx=-4;scene.add(this.hemi,s,s.target);
    const f=this.floor=new THREE.Mesh(new THREE.PlaneGeometry(40,14),new THREE.ShadowMaterial({color:0x07090c,opacity:.45,fog:false}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;f.renderOrder=-40;scene.add(f);
    this.tx={glow:texCanvas(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)},false),
      mist:texCanvas(256,128,g=>{for(let i=0;i<26;i++){const x=rnd(50,206),y=rnd(40,88),r=rnd(18,40),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.16)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,256,128)}},false),
      leaf:texCanvas(32,32,g=>{g.fillStyle='#7f9a45';g.beginPath();g.moveTo(3,29);g.quadraticCurveTo(4,6,29,3);g.quadraticCurveTo(27,26,3,29);g.fill();g.strokeStyle='#4c6428';g.lineWidth=1.5;g.beginPath();g.moveTo(3,29);g.lineTo(25,7);g.stroke()})}}
  cheer(v){this.hype=Math.max(this.hype,v)}
  clear(){if(!this.G)return;this.scene.remove(this.G);this.G.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose()});this.own.forEach(t=>t.dispose());this.G=null}
  async set(id){const M=MAPS[id],tk=this.tk=(this.tk||0)+1;if(this.id==id&&this.G)return;
    const img=(s,mir)=>new Promise((o,e)=>new THREE.TextureLoader().load(s,t=>{t.encoding=THREE.LinearEncoding;t.anisotropy=8;if(mir)t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.flipY=false;(t.image.decode?Promise.race([t.image.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]):Promise.resolve()).then(()=>o(t))},0,e));
    const [pl,A,B,...L]=await Promise.all([img(M.plate,true),img(M.A),img(M.B),...M.layers.map(l=>img(l.src))]);if(tk!=this.tk){[pl,A,B,...L].forEach(t=>t.dispose());return}
    A.generateMipmaps=B.generateMipmaps=false;A.minFilter=B.minFilter=THREE.LinearFilter;this.clear();this.id=id;const K=LOOK[id],G=this.G=new THREE.Group;this.own=[pl,A,B,...L];this.P=[];this.fn=[];this.scene.add(G);
    this.hemi.color.set(K.hemi[0]);this.hemi.groundColor.set(K.hemi[1]);this.hemi.intensity=K.hemi[2];this.sun.color.set(K.sun[0]);this.sun.intensity=K.sun[1];this.sun.position.set(...K.sun[2]);this.sx=K.sun[2][0];RIM.value.set(K.rim);this.scene.background=new THREE.Color(K.under).convertSRGBToLinear();this.scene.fog=null;
    const zf=ZC-depthAt(M.edge),zb=ZC-depthAt(.662);this.floor.geometry.dispose();this.floor.geometry=new THREE.PlaneGeometry(20,zf-zb);this.floor.position.set(0,.006,(zf+zb)/2);this.floor.material.opacity=K.shadow;
    const mat=(map,o={})=>{const m=new THREE.ShaderMaterial({vertexShader:MATTE_VS,fragmentShader:MATTE_FS,uniforms:{map:{value:map},mA:{value:A},mB:{value:B},box:{value:new THREE.Vector4(0,0,1,1)},t:{value:0},plate:{value:1},aqua:{value:1},gb:{value:new THREE.Vector4(0,0,1,1)},hype:{value:0},dim:{value:1},op:{value:1},seed:{value:id},wind:{value:id==3?1:.8},flick:{value:id==2?1:0},fogc:{value:new THREE.Color(0x0b0d0e)}},side:2,...o});this.P.push(m);return m};
    // 먼 풍경과 바닥은 한 장의 그림을 상자 모양 무대에 비춘다
    const base=mat(pl,{depthWrite:false}),quad=(w,h,x,y,z,rx=0,ry=0,ord=-100)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),base);m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.renderOrder=ord;m.frustumCulled=false;G.add(m)};
    if(M.far){const zz=ZC-depthAt(M.far),D=ZC-zz;quad(D*2.6,zf-zz,0,0,(zf+zz)/2,-Math.PI/2);quad(D*2.6,D*.9,0,D*.45,zz)}
    else{const X=9,Y=6.06,zz=ZC-44,l=zf+3-zz,c=(zf+3+zz)/2;quad(X*2,zf-zz,0,0,(zf+zz)/2,-Math.PI/2);quad(X*2,l,0,Y,c,-Math.PI/2);quad(l,Y,-X,Y/2,c,0,Math.PI/2);quad(l,Y,X,Y/2,c,0,Math.PI/2);quad(X*2,Y,0,Y/2,zz)}
    // 싸움터 바닥은 뒤편 물체보다 나중에 그려 그 밑동을 가린다
    const nf=M.layers.findIndex(l=>l.n=='front'||depthAt(l.base)<=depthAt(.6615));quad(M.far?60:18,zf-zb,0,0,(zf+zb)/2,-Math.PI/2,0,-90+nf-.5);
    this.L={};M.layers.forEach((l,i)=>{const [bx,y,bw,h]=l.box,e0=bx<.01?.16:0,e1=bx+bw>.99?.16:0,x=bx-e0,w=bw+e0+e1,D=l.n=='front'?depthAt(M.edge):l.n=='bulbs'?10.8:depthAt(l.base),m=mat(L[i],{transparent:true,depthWrite:false});m.uniforms.plate.value=0;m.uniforms.aqua.value=l.n=='front'||l.n=='mid'?1:0;m.uniforms.box.value.set(...l.box);m.uniforms.gb.value.set(x,y,w,h);m.uniforms.seed.value=i*3+id;
      const s=new THREE.Mesh(new THREE.PlaneGeometry(w*D*SH,h*D*SV),m);s.position.set(picX(x+w/2,D),picY(y+h/2,D),ZC-D+(l.n=='front'?.01:0));s.renderOrder=l.n=='front'?6:-90+i;s.frustumCulled=false;G.add(s);this.L[l.n]={s,m,D,x:s.position.x,y:s.position.y,z:s.position.z}});
    // 무대 아래 그늘
    const DF=depthAt(M.edge),yb=picY(1,DF),un=new THREE.Mesh(new THREE.PlaneGeometry(40,9),new THREE.MeshBasicMaterial({color:new THREE.Color(K.under).convertSRGBToLinear(),fog:false,toneMapped:false}));un.position.set(0,yb-4.5+.035,ZC-DF+.016);un.renderOrder=7;G.add(un);
    {const g=texCanvas(4,64,(g)=>{const q=g.createLinearGradient(0,0,0,64),c=new THREE.Color(K.under),r=[c.r,c.g,c.b].map(v=>v*255|0).join();q.addColorStop(0,`rgba(${r},0)`);q.addColorStop(1,`rgba(${r},1)`);g.fillStyle=q;g.fillRect(0,0,4,64)}),m=new THREE.Mesh(new THREE.PlaneGeometry(40,.5),new THREE.MeshBasicMaterial({map:g,transparent:true,depthWrite:false,fog:false}));this.own.push(g);m.position.set(0,yb+.27,ZC-DF+.02);m.renderOrder=7;G.add(m)}
    this['m'+id]();G.traverse(o=>o.layers.set(o.renderOrder<0?1:0))}
  /* 소품 */
  glow(x,y,z,s,c,o=1){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:this.tx.glow,color:c,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:o,fog:false}));m.position.set(x,y,z);m.scale.setScalar(s);m.renderOrder=-60;this.G.add(m);return m}
  lamp(u,v,D,s,c,o){return this.glow(picX(u,D),picY(v,D),ZC-D+.05,s,c,o)}
  dust(n,o){const g=new THREE.BufferGeometry,r=new Float32Array(n*4).map(()=>Math.random());g.setAttribute('r',new THREE.BufferAttribute(r,4));g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const V=a=>({value:new V3(...a)}),m=new THREE.ShaderMaterial({vertexShader:DUST_VS,fragmentShader:DUST_FS,transparent:true,depthWrite:false,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{t:{value:0},px:{value:1},sz:{value:o.s},lo:V(o.lo),hi:V(o.hi),v:V(o.v),wob:V(o.w||[0,0,0]),c:{value:new THREE.Color(o.c)},o:{value:o.o},tw:{value:o.tw||0}}});const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=o.front?8:-30;this.G.add(p);this.P.push(m);return p}
  mist(n,f){const a=[];for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:this.tx.mist,transparent:true,depthWrite:false,opacity:0,fog:false}));s.renderOrder=-55;this.G.add(s);a.push({s,p:Math.random(),q:rnd(0,9)})}this.fn.push((t,dt)=>a.forEach((m,i)=>f(m,i,t,dt)))}
  // 날갯짓하며 떼 지어 나는 새
  birds(n,o){const mk=c=>new THREE.MeshBasicMaterial({color:c,side:2,fog:false}),M=mk(o.c),body=new THREE.BufferGeometry,wing=new THREE.BufferGeometry,set=(g,a)=>g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(a),3));
    if(o.big){set(body,[.95,.05,0,.3,.1,.05,.3,-.05,-.05,.3,.1,.05,-.5,0,0,.3,-.05,-.05,.3,.1,0,.05,.32,0,.42,.02,0]);set(wing,[.32,0,0,-.18,0,0,.12,.05,.75, .32,0,0,.12,.05,.75,.22,.06,.72, -.18,0,0,-.12,.0,.4,.12,.05,.75, .22,.06,.72,.12,.05,.75,-.25,0,1.6])}
    else{set(body,[.42,.0,0,.1,.06,0,.1,-.05,0,.1,.06,0,-.4,.0,0,.1,-.05,0]);set(wing,[.16,0,0,-.12,0,0,.1,.03,.5, -.12,0,0,-.02,.02,.5,.1,.03,.5, .1,.03,.5,-.02,.02,.5,-.16,0,1.05])}
    const a=[];for(let i=0;i<n;i++){const g=new THREE.Group,b=new THREE.Mesh(body,M),l=new THREE.Mesh(wing,M),r=new THREE.Mesh(wing,M);r.scale.z=-1;g.add(b,l,r);g.scale.setScalar(o.s*rnd(.8,1.2));this.G.add(g);g.traverse(m=>m.renderOrder=-70);a.push({g,l,r,p:rnd(0,9),x:rnd(-1,1)*o.R,y:rnd(0,1),z:rnd(0,1),d:o.one||(Math.random()<.5?1:-1),v:rnd(.8,1.2)*o.v,f:rnd(.85,1.2)*o.f})}
    this.fn.push((t,dt)=>{for(const b of a){b.x+=b.d*b.v*dt*(1+this.hype*1.2);if(Math.abs(b.x)>o.R){b.x=-b.d*o.R;b.y=Math.random()}const gl=Math.max(0,Math.sin(t*.37+b.p)),fl=Math.sin(t*b.f+b.p)*(1-gl*.85)*.75+.15;b.g.position.set(b.x,lerp(o.y[0],o.y[1],b.y)+Math.sin(t*.6+b.p)*.4-Math.cos(t*b.f+b.p)*.06*(1-gl),lerp(o.z[0],o.z[1],b.z));b.g.rotation.set(0,b.d>0?-.15:Math.PI+.15,Math.sin(t*.6+b.p)*.1);b.l.rotation.x=-fl;b.r.rotation.x=fl}})}
  /* 1. 부둣가: 배가 출렁이고 전구가 깜빡이고 갈매기가 난다 */
  m1(){const {boat,dinghy,bulbs}=this.L;this.fn.push(t=>{boat.s.position.y=boat.y+Math.sin(t*.8)*.09;boat.s.position.x=boat.x+Math.sin(t*.31)*.1;boat.s.rotation.z=Math.sin(t*.62+1)*.012;dinghy.s.position.y=dinghy.y+Math.sin(t*1.3+2)*.06;dinghy.s.position.x=dinghy.x+Math.sin(t*.5)*.07;dinghy.s.rotation.z=Math.sin(t*1.05)*.028;bulbs.s.rotation.z=Math.sin(t*.7)*.006});
    const B=[[.622,.018],[.675,.05],[.727,.075],[.778,.09],[.827,.103],[.875,.11],[.921,.11],[.965,.098]].map(([u,v],i)=>({s:this.lamp(u,v,10.7,.62,0xffc163,.6),i}));this.fn.push(t=>B.forEach(({s,i})=>{s.material.opacity=.42+.16*Math.sin(t*1.9+i*2.1)+(Math.sin(t*.9+i*37)>.985?-.35:0)+this.hype*.25}));
    this.birds(7,{c:0xf4f6f7,s:.62,R:26,y:[7.5,13.5],z:[-34,-14],v:2.1,f:7});this.dust(50,{lo:[-9,.1,-5],hi:[9,5,2],v:[.25,.03,0],w:[.3,.3,.2],s:16,c:0xffffff,o:.28,tw:1})}
  /* 2. 폐역: 기차가 어둠 속으로 떠났다가 전조등을 켜고 돌아온다 */
  m2(){const mk=(l,T0,off,lx)=>{const h=lx.map(u=>this.lamp(u,l.n==0?0:l.v,l.D,.9,0xffedc4,0));return{l,T0,off,h,hx:h.map(q=>q.position.x-l.x),hy:h.map(q=>q.position.y-l.y)}};this.L.trainR.v=.564;this.L.trainL.v=.543;const T=[mk(this.L.trainR,26,5,[.545,.584]),mk(this.L.trainL,34,-9,[.447,.476])];
    this.rum=0;this.fn.push((t,dt)=>{this.rum=0;for(const k of T){const c=((t+k.off)%k.T0+k.T0)%k.T0,E=k.T0;let q,mv=0;if(c<9)q=0;else if(c<15){const u=(c-9)/6;q=u*u;mv=u}else if(c<E-6)q=1;else{const u=(E-c)/6;q=u*u;mv=u}
        const z=lerp(k.l.z,-34,q),vis=1-smooth(.72,1,q);k.l.s.position.set(k.l.x,k.l.y+(mv?Math.sin(t*41)*.006*mv:0),z);k.l.m.uniforms.dim.value=lerp(1,.12,q);k.l.m.uniforms.op.value=vis;k.l.s.visible=vis>.01;const near=(1-q)*(mv?1:0);this.rum=Math.max(this.rum,near);k.h.forEach((s,i)=>{s.position.set(k.l.x+k.hx[i],k.l.y+k.hy[i],z+.1);s.scale.setScalar(.7+(mv?1.1:0)+Math.sin(t*17+i)*.03);s.material.opacity=(.35+(mv?.5:0))*(q>.97?0:1)})}});
    this.mist(9,(m,i,t)=>{const u=(m.p+t*.012*(1+i%3*.4))%1;m.s.position.set(lerp(-8,8,u),.5+i%4*.9,-7-i*2.6);m.s.scale.set(9+i,3.2,1);m.s.material.color.setHex(0xa9b6b4);m.s.material.opacity=.20*Math.sin(u*Math.PI)});
    this.dust(130,{lo:[-8,.1,-6],hi:[8,5.4,2.4],v:[.10,-.05,0],w:[.35,.25,.3],s:13,c:0xe9e4cf,o:.42,tw:1,add:1});
    // 형광등이 이따금 불꽃을 튀긴다
    const sp=[...Array(14)].map(()=>({s:this.glow(0,-9,0,.07,0xffd68a,0),t:9}));let nx=4;this.fn.push((t,dt)=>{nx-=dt;if(nx<0){nx=rnd(3,8);const D=10.5,u=Math.random()<.5?.355:.645,x=picX(u,D),y=picY(.17,D);for(const p of sp)Object.assign(p,{t:0,l:rnd(.4,.9),x,y,z:ZC-D,vx:rnd(-1.4,1.4),vy:rnd(-.4,1.2)})}for(const p of sp){p.t+=dt;if(p.t<p.l){p.vy-=dt*7;p.x+=p.vx*dt;p.y+=p.vy*dt;p.s.position.set(p.x,p.y,p.z);p.s.material.opacity=1-p.t/p.l}else p.s.material.opacity=0}})}
  /* 3. 정글: 폭포와 화산 연기가 흐르고 나뭇잎이 떨어진다 */
  m3(){this.mist(10,(m,i,t)=>{const D=22,big=i<6,u=(m.p+t*.07)%1,x=big?lerp(.27,.335,(i*.37)%1):lerp(.47,.55,(i*.41)%1),y=big?.575:.555;m.s.position.set(picX(x+u*.03,D),picY(y-u*.09,D),ZC-D+.2);m.s.scale.set((big?5:3.4)*(.6+u),(big?2.6:1.6)*(.6+u),1);m.s.material.opacity=(big?.5:.4)*Math.sin(u*Math.PI)});
    const D=58,cr=this.lamp(.598,.148,D,7,0xff6a24,.4);this.fn.push(t=>{cr.material.opacity=.34+.16*Math.sin(t*1.3)+.1*Math.sin(t*3.7)+this.hype*.4;cr.scale.setScalar(6.5+Math.sin(t*1.1)+this.hype*4)});
    this.dust(26,{lo:[picX(.585,D),picY(.15,D),ZC-D],hi:[picX(.612,D),picY(.04,D),ZC-D+1],v:[.1,1.7,0],w:[.5,.1,0],s:300,c:0xff8a3a,o:.9,tw:1,add:1});
    this.birds(4,{c:0x39443c,s:1.5,R:30,y:[13,19],z:[-46,-30],v:2.4,f:2.6,big:1});
    this.dust(70,{lo:[-8,.2,-5],hi:[8,5,2],v:[.12,.04,0],w:[.5,.4,.3],s:15,c:0xf6ffb0,o:.6,tw:1,add:1});
    const lf=[...Array(18)].map(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.15,.15),new THREE.MeshBasicMaterial({map:this.tx.leaf,transparent:true,side:2,depthWrite:false,color:new THREE.Color().setHSL(rnd(.12,.28),.35,rnd(.5,.85)),fog:false}));m.renderOrder=-20;this.G.add(m);return{m,x:rnd(-7.5,7.5),y:rnd(0,7),z:rnd(-4.8,1.4),p:rnd(0,9),v:rnd(.45,.8)}});
    this.fn.push((t,dt)=>{for(const l of lf){l.y-=l.v*dt;l.x+=(Math.sin(t*1.3+l.p)*.7+.18)*dt;if(l.y<.02){l.g=(l.g||0)+dt;l.y=.02;if(l.g>2.5){l.g=0;l.y=rnd(5.5,7.5);l.x=rnd(-7.5,7.5)}}else l.m.rotation.set(t*1.7+l.p,t*.9+l.p,Math.sin(t*1.3+l.p)*.9);if(l.g)l.m.rotation.x=-1.45;l.m.position.set(l.x,l.y,l.z)}})}
  /* 4. 북극: 눈보라, 떠다니는 유빙, 투광등과 항공 표시등 */
  m4(){const {floe,tape}=this.L;this.fn.push(t=>{floe.s.position.x=floe.x+Math.sin(t*.085)*1.5;floe.s.position.y=floe.y+Math.sin(t*.9)*.035;floe.s.rotation.z=Math.sin(t*.55)*.01});
    this.dust(520,{lo:[-13,0,-11],hi:[13,9,-.6],v:[-.95,-1.15,.1],w:[.35,.1,.3],s:34,c:0xffffff,o:.9});this.dust(70,{lo:[-9,-.2,.8],hi:[9,7,4.5],v:[-1.4,-1.5,0],w:[.3,.1,.2],s:42,c:0xffffff,o:.75,front:1});
    const D=this.L.lamp.D,A=[[.2275,.222],[.26,.227],[.226,.257],[.259,.258],[.717,.23],[.751,.221],[.72,.26],[.753,.258]].map(([u,v])=>this.lamp(u,v,D,1.5,0xffdc9c,.5)),H=[this.lamp(.243,.24,D,6,0xffd9a0,.3),this.lamp(.736,.24,D,6,0xffd9a0,.3)];this.fn.push(t=>{A.forEach((s,i)=>s.material.opacity=.14+.03*Math.sin(t*9+i*2)+this.hype*.12);H.forEach((s,i)=>{s.material.opacity=.085+.025*Math.sin(t*1.4+i)+this.hype*.08})});
    const r=[this.lamp(.947,.012,this.L.side.D,.7,0xff3020,0),this.lamp(.874,.05,this.L.side.D,.45,0xff3020,0)];this.fn.push(t=>r.forEach((s,i)=>s.material.opacity=Math.max(0,Math.sin(t*2.6+i*1.7))**6));
    this.mist(8,(m,i,t)=>{const u=(m.p+t*(.05+i%3*.014))%1;m.s.position.set(lerp(10,-10,u),.22+i%2*.15,-5+i*.75);m.s.scale.set(6,.75,1);m.s.material.opacity=.55*Math.sin(u*Math.PI)});this.birds(3,{c:0x5b6b78,s:.6,R:28,y:[9,14],z:[-38,-22],v:1.8,f:6})}
  update(t,dt){this.t+=dt;this.hype=Math.max(0,this.hype-dt*.6);if(!this.G)return;const px=innerHeight*1.7*Math.min(devicePixelRatio||1,2)/1000;for(const m of this.P){m.uniforms.t.value=this.t;if(m.uniforms.hype)m.uniforms.hype.value=this.hype;if(m.uniforms.px)m.uniforms.px.value=px}for(const f of this.fn)f(this.t,dt)}
}
const smooth=(a,b,x)=>{const q=clamp((x-a)/(b-a),0,1);return q*q*(3-2*q)};
/* 경기장 파일은 뒤에서 하나씩 받아 둔다 */
const MapLoader={p:{},last:0,
  get(id){return this.p[id]||(this.p[id]=new Promise((o,e)=>{if(MAPS[id])return o(id);const s=document.createElement('script'),no=()=>{clearTimeout(w);delete this.p[id];s.remove();e(Error('map'+id))},w=setTimeout(no,12000);s.src='map'+id+'.js';s.onload=()=>{clearTimeout(w);MAPS[id]?o(id):no()};s.onerror=no;document.head.append(s)}))},
  // 직전 경기장은 빼고 무작위로
  roll(){const a=MAPINFO.map(m=>m.id).filter(i=>i!=this.last);return this.last=a[Math.random()*a.length|0]},
  async warm(){for(const m of MAPINFO)try{await this.get(m.id)}catch(e){}}};
/* 경기장 소리: 파도와 갈매기, 지하 울림과 물방울, 폭포와 새, 눈보라 */
const Amb={id:0,g:null,
  stop(){if(!this.g)return;const g=this.g,s=this.s,t=Snd.c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.2);setTimeout(()=>{s.forEach(n=>{try{n.stop()}catch(e){}});g.disconnect()},1200);this.g=null;this.id=0},
  start(id){this.stop();const c=Snd.c,g=this.g=c.createGain();this.id=id;this.s=[];this.nx=2;this.v=0;g.gain.value=0;g.connect(Snd.m);
    const bed=(type,f,q,v,lf,ld,lg)=>{const n=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain();n.buffer=Snd.nb;n.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;a.gain.value=v;n.connect(b);b.connect(a);a.connect(g);n.start(0,Math.random());this.s.push(n);if(lf){const o=c.createOscillator(),d=c.createGain(),e=c.createGain();o.frequency.value=lf;d.gain.value=ld;e.gain.value=lg;o.connect(d);d.connect(b.frequency);o.connect(e);e.connect(a.gain);o.start();this.s.push(o)}return a};
    if(id==1){bed('lowpass',520,.4,.10,.11,220,.05);bed('bandpass',1500,.6,.016,.17,300,.012)}
    if(id==2){bed('lowpass',150,.8,.13,.07,30,.03);this.tr=bed('lowpass',260,1.2,.0)}
    if(id==3){bed('bandpass',850,.35,.075,.05,120,.012);bed('highpass',3800,.4,.008)}
    if(id==4){bed('bandpass',520,2.4,.17,.09,230,.07);bed('bandpass',1150,5,.05,.13,340,.035)}},
  tone(f0,f1,l,v,type='sine',at=0){const c=Snd.c,t=c.currentTime+.02+at,o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+l);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+l*.2);a.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(a);a.connect(this.g);o.start(t);o.stop(t+l+.02)},
  tick(id,play,st,dt){if(!Snd.c)return;if(!id){this.stop();return}if(this.id!=id)this.start(id);const w=play?1:0;if(w!=this.v){this.v=w;this.g.gain.setTargetAtTime(w,Snd.c.currentTime,.35)}if(!play||!Snd.on)return;
    if(this.tr)this.tr.gain.setTargetAtTime(id==2?(st.rum||0)*.42:0,Snd.c.currentTime,.12);this.nx-=dt;if(this.nx>0)return;
    if(id==1){const n=1+Math.random()*3|0;for(let i=0;i<n;i++)this.tone(rnd(1500,1750),rnd(850,1000),.26,.016,'triangle',i*.31);this.nx=rnd(4,9)}
    if(id==2){this.tone(rnd(1300,2100),rnd(900,1100),.09,.03);this.nx=rnd(1.6,5)}
    if(id==3){const f=rnd(2100,3600),n=2+Math.random()*4|0;for(let i=0;i<n;i++)this.tone(f*rnd(.95,1.1),f*rnd(1.1,1.35),.09,.013,'sine',i*.13);this.nx=rnd(1.4,4.5)}
    if(id==4)this.nx=9}};
