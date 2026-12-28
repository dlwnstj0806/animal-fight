// 캐릭터 리그: 원본 사진 메쉬 + 뼈대 + 역운동학(IK) + 스프링 물리
'use strict';
const V3=THREE.Vector3,Qn=THREE.Quaternion,D2R=Math.PI/180;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
const ease={
  o:t=>1-Math.pow((1-t),3), i:t=>t*t*t, io:t=>t*t*(3-2*t), x:t=>t>=1?1:1-Math.pow(2,(-10*t)), l:t=>t,
};
function dec(s,T){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)}

let g_s=null;const GEO=new Map;
// 형상은 캐릭터마다 한 번만 풀어서 계속 다시 쓴다
function makeGeo(d,ox,oy,S,flipZ){const k=flipZ?'z':'n';let e=GEO.get(d);if(!e)GEO.set(d,e={});return e[k]||(e[k]=buildGeo(d,ox,oy,S,flipZ))}
function buildGeo(d,ox,oy,S,flipZ){
  const p=dec(d.p,Int16Array),n=dec(d.n,Int8Array),t=dec(d.t,Uint16Array),u=dec(d.u,Uint16Array),si=dec(d.i,Uint8Array),w=dec(d.w,Uint8Array);
  const c=p.length/3,P=new Float32Array(c*3),N=new Float32Array(c*3),U=new Float32Array(c*2),W=new Float32Array(c*4),I=new Uint16Array(c*4);
  const f=flipZ?-1:1;
  for(let i=0;i<c;i++){
    P[i*3]=(p[i*3]/8-ox)/S;P[i*3+1]=(p[i*3+1]/8+oy)/S;P[i*3+2]=p[i*3+2]/8/S*f+(d.z0||0)*f;
    N[i*3]=n[i*3]/127;N[i*3+1]=n[i*3+1]/127;N[i*3+2]=n[i*3+2]/127*f;
    U[i*2]=u[i*2]/65535;U[i*2+1]=u[i*2+1]/65535;
    let s=0;for(let k=0;k<4;k++)s+=w[i*4+k];
    for(let k=0;k<4;k++){W[i*4+k]=w[i*4+k]/s;I[i*4+k]=si[i*4+k]+(flipZ&&W[i*4+k]>0?3:0)}
  }
  if(d.s)g_s=new THREE.BufferAttribute(Float32Array.from(dec(d.s,Uint16Array),v=>v/65535),2);
  const T=new Uint16Array(t);if(flipZ)for(let i=0;i<T.length;i+=3){const a=T[i];T[i]=T[i+1];T[i+1]=a}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));
  g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));
  g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));if(d.s)g.setAttribute('side',g_s);g.setIndex(new THREE.BufferAttribute(T,1));return g;
}
const RIM={value:new THREE.Color(1.0,.86,.62)};
function charMat(tex,{rim,eyes,side,puff,mouth,...opt}){
  const m=new THREE.MeshPhongMaterial(Object.assign({map:tex},opt));
  const un={uBlink:{value:0},uFlash:{value:0},uRim:{value:rim},uRimC:RIM,uMouth:{value:0},uPuff:{value:0}};m.userData.un=un;
  const ck='char'+JSON.stringify([eyes,!!side,puff,mouth]);m.customProgramCacheKey=()=>ck;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,un);
    // 패딩 부풀리기: 코트 부분을 공 모양으로 밀어낸다 [아래, 위, 중심 높이, 반지름]
    if(puff)s.vertexShader='uniform float uPuff;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      if(uPuff>.002){float k=smoothstep(${puff[0].toFixed(2)},${(puff[0]+.1).toFixed(2)},position.y)*(1.-smoothstep(${(puff[1]-.14).toFixed(2)},${puff[1].toFixed(2)},position.y))*uPuff;vec3 c=vec3(0.,${puff[2].toFixed(2)},0.),d=position-c;vec3 ball=c+normalize(d)*${puff[3].toFixed(2)}*(1.+.035*sin(position.y*46.));transformed=mix(position,ball,k);}`);
    if(side){s.vertexShader='attribute vec2 side;varying vec2 vSide;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvSide=side;');s.fragmentShader='varying vec2 vSide;\n'+s.fragmentShader}
    s.fragmentShader='uniform float uBlink,uFlash,uRim,uMouth;uniform vec3 uRimC;\n'+s.fragmentShader;
    if(eyes)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      vec2 uvp=vUv;
      if(uBlink>.01){vec2 px=vec2(vUv.x*${eyes.w}.,(1.-vUv.y)*${eyes.h}.),q;
        ${eyes.at.map(([x,y,rx,ry,dy])=>`q=(px-vec2(${x}.,${y}.))/vec2(${rx}.,${ry}.);if(dot(q,q)<1.&&q.y<-1.+2.*uBlink)uvp.y=1.-(${y}.+${dy}.+q.y*5.)/${eyes.h}.;`).join('')}}
      ${mouth?`float inM=0.;vec2 mp=vec2(vUv.x*${eyes.w}.,(1.-vUv.y)*${eyes.h}.);float mu=(mp.x-299.)/49.,md=uMouth*max(0.,1.-mu*mu),ml=266.-(mp.x-252.)*.15+14.*(1.-mu*mu);
      if(uMouth>.3&&abs(mu)<1.&&mp.y>ml&&mp.y<326.&&vSide.y<.5){if(mp.y<ml+md)inM=1.;else uvp.y=1.-mix(ml,326.,(mp.y-ml-md)/(326.-ml-md))/${eyes.h}.;}`:''}
      vec4 sdc=${side?'mix(texture2D(map,uvp),texture2D(map,vec2(vSide.x,vUv.y)),vSide.y)':'texture2D(map,uvp)'};${mouth?'if(inM>.5){float tg=smoothstep(.45,.62,(mp.y-ml)/max(md,1.)-mu*mu*.4);sdc.rgb=mix(vec3(.07,.012,.014),vec3(.5,.13,.13),tg);}':''}diffuseColor*=sdc;`);
    s.fragmentShader=s.fragmentShader.replace('#include <output_fragment>',`
      float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.4);
      outgoingLight+=uRimC*fr*uRim*(.35+.65*clamp(normal.y+.35,0.,1.));
      outgoingLight=outgoingLight*(1.+uFlash*1.6)+vec3(.16,.09,.04)*uFlash;
      #include <output_fragment>`);
  };
  return m;
}
// 감쇠 스프링 묶음: 포즈의 모든 값이 이걸 거쳐서 끊김 없이 이어진다
class Springs{
  constructor(keys,base,freq){this.k=keys;this.x={...base};this.v={};for(const k of keys)this.v[k]=0;this.f=freq}
  step(tgt,dt,mul,z=.78){for(const k of this.k){const w=this.f(k)*mul,x=this.x[k],v=this.v[k];
    // 반암시적 적분 (안정적)
    const a=1+2*dt*z*w,h=dt*w*w,g=1/(a+dt*h);this.x[k]=(a*x+dt*v+dt*h*tgt[k])*g;this.v[k]=(v+h*(tgt[k]-x))*g}}
  kick(k,v){this.v[k]+=v}
}
class Jiggle{ // 살, 귀 출렁임
  constructor(w,z,max){this.p=new V3;this.v=new V3;this.w=w;this.z=z;this.m=max;this.first=true}
  step(t,dt){if(this.first||this.p.distanceTo(t)>1.2){this.p.copy(t);this.v.set(0,0,0);this.first=false}
    const a=_a.copy(t).sub(this.p).multiplyScalar(this.w*this.w).addScaledVector(this.v,-2*this.z*this.w);this.v.addScaledVector(a,dt);this.p.addScaledVector(this.v,dt);
    _a.copy(this.p).sub(t);const l=_a.length();if(l>this.m){_a.multiplyScalar(this.m/l);this.p.copy(t).add(_a)}return _a}
}
const _a=new V3,_b=new V3,_c=new V3,_d=new V3,_e=new V3,_q=new Qn,_q2=new Qn,_q3=new Qn,X=new V3(1,0,0),Y=new V3(0,1,0),Z=new V3(0,0,1);
const rotQ=(out,yaw,lean,side)=>out.setFromAxisAngle(Z,-lean*D2R).multiply(_q3.setFromAxisAngle(X,side*D2R)).multiply(_q3.setFromAxisAngle(Y,yaw*D2R));

function sampleKeys(keys,base,t,out,from){ // 키프레임: 각 채널이 독립적으로 앞뒤 키를 찾는다
  for(const k in base){let t0=0,v0=from&&k in from?from[k]:base[k],done=false;
    for(const K of keys){if(!(k in K.p)&&!K.all)continue;const v1=k in K.p?K.p[k]:base[k];
      if(t<K.t){out[k]=lerp(v0,v1,ease[K.e||'io'](clamp((t-t0)/(K.t-t0),0,1)));done=true;break}t0=K.t;v0=v1}
    if(!done)out[k]=v0}
  return out;
}
// 그림자용 간단한 형상: 정점은 그대로 쓰고 가까운 정점끼리 묶어 삼각형 수만 줄인다
const LOD=new WeakMap,noDraw=(a,b,c,g)=>g.setDrawRange(0,0),reDraw=(a,b,c,g)=>g.setDrawRange(0,Infinity);
function lodOf(g){let q=LOD.get(g);if(q)return q;const P=g.attributes.position.array,I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array,n=P.length/3,R=new Uint32Array(n),M=new Map,C=.05,t=g.index.array,o=[];
  for(let i=0;i<n;i++){let b=0;for(let k=1;k<4;k++)if(W[i*4+k]>W[i*4+b])b=k;const k=((Math.round(P[i*3]/C)+200)*1e3+Math.round(P[i*3+1]/C)+200)*1e5+(Math.round(P[i*3+2]/C)+200)*1e2+I[i*4+b];let r=M.get(k);if(r===undefined)M.set(k,r=i);R[i]=r}
  for(let i=0;i<t.length;i+=3){const a=R[t[i]],b=R[t[i+1]],c=R[t[i+2]];if(a!=b&&b!=c&&a!=c)o.push(a,b,c)}
  q=new THREE.BufferGeometry;for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(o):new Uint16Array(o),1));LOD.set(g,q);return q}
/* 몸 충돌체: 메쉬를 뼈마다 잘라 공으로 채운다. 자세를 그대로 따라간다 */
const BODIES={};
function bodyOf(id,rig,arm){if(BODIES[id])return BODIES[id];const names=Object.keys(rig.b),P=names.map(()=>[]),v=new V3;
  rig.g.traverse(m=>{if(!m.isSkinnedMesh||m.lod)return;const G=m.geometry.attributes,W=G.skinWeight.array,I=G.skinIndex.array,n=G.position.count;for(let i=0;i<n;i+=3){let b=0,w=-1;for(let k=0;k<4;k++)if(W[i*4+k]>w){w=W[i*4+k];b=I[i*4+k]}if(names[b])P[b].push(new V3().fromBufferAttribute(G.position,i).sub(rig.rest[names[b]]))}});
  const out=[];names.forEach((n,b)=>{const p=P[b];if(p.length<24)return;const lo=new V3(9,9,9),hi=new V3(-9,-9,-9);p.forEach(q=>{lo.min(q);hi.max(q)});const e=v.copy(hi).sub(lo),ax=e.x>e.y&&e.x>e.z?'x':e.y>e.z?'y':'z',o=['x','y','z'].filter(a=>a!=ax),L=e[ax],thin=Math.max(.1,(e[o[0]]+e[o[1]])/4),N=clamp(Math.round(L/(thin*.9)),1,6);
    for(let i=0;i<N;i++){const a=lo[ax]+L*i/N,c=lo[ax]+L*(i+1)/N,s=p.filter(q=>q[ax]>=a-.02&&q[ax]<=c+.02);if(s.length<6)continue;const l2=new V3(9,9,9),h2=new V3(-9,-9,-9);s.forEach(q=>{l2.min(q);h2.max(q)});const m=l2.clone().add(h2).multiplyScalar(.5);const d=s.map(q=>Math.hypot(q[o[0]]-m[o[0]],q[o[1]]-m[o[1]])).sort((x,y)=>x-y),r=d[d.length*.72|0];if(r>.05)out.push({b:n,p:m,r:Math.min(r,.62),arm:arm.test(n)})}});
  return BODIES[id]=out}
class Rig{
  build(meshes,bones,mat,ox,oy,S){
    this.g=new THREE.Group;this.b={};this.rest={};const list=[];
    for(const b of bones){const o=new THREE.Bone;o.position.set((b[2]-ox)/S,(oy-b[3])/S,b[4]/S);this.rest[b[0]]=o.position.clone();this.b[b[0]]=o;this.g.add(o);list.push(o)}
    this.g.updateMatrixWorld(true);const sk=new THREE.Skeleton(list);this.mat=mat;
    for(const geo of meshes){const m=new THREE.SkinnedMesh(geo,mat);m.receiveShadow=true;m.frustumCulled=false;this.g.add(m);m.updateMatrixWorld(true);m.bind(sk);
      const s=new THREE.SkinnedMesh(lodOf(geo),mat);s.lod=s.castShadow=true;s.frustumCulled=false;s.onBeforeRender=noDraw;s.onAfterRender=reDraw;this.g.add(s);s.updateMatrixWorld(true);s.bind(sk)}
    this.un=mat.userData.un;this.turn=1;this.want=1;this.blinkT=2;this.time=rnd(0,9);
  }
  turnStep(dt,rate){const s0=Math.sign(this.turn)||1;this.turn+=clamp(this.want-this.turn,-rate*dt,rate*dt);const s1=Math.sign(this.turn)||s0;if(s0!==s1)this.flip();this.face=s1;this.g.scale.x=s1;return Math.abs(this.turn)}
  setFace(f){this.want=this.turn=this.face=f;this.g.scale.x=f}
  world(name,out){return out.copy(this.b[name].position).multiply(_e.set(this.g.scale.x,1,1)).add(this.g.position)}
}
/* ---------------- 두 발로 서는 선수 공용 리그 ---------------- */
const PIGB={hx:0,hy:-.1,hz:0,hY:43,hL:3,hS:0,cY:37,cL:9,cS:0,nY:44,nL:3,nS:0,lx:.66,ly:.33,lz:-.2,rx:.42,ry:.24,rz:.46,la:0,ra:0,le:.15,re:.2,
  flx:.34,fly:0,flz:-.24,frx:-.32,fry:0,frz:.24,plant:1,lw:0,rw:0};
const PF={j:26,h:15,c:13,n:10,l:19,r:19,f:20,p:18};
class BipedRig extends Rig{
  constructor(tex,C){super();this.C=C;const S=C.S;this.build(C.geo(S),C.bones(),charMat(tex,C.mat),C.ox,C.oy,S);
    this.s=new Springs(Object.keys(C.base),C.base,k=>PF[k[0]]);this.t={...C.base};const r=this.rest;
    this.sh=C.sh||{L:r.uaL.clone().sub(r.chest),R:r.uaR.clone().sub(r.chest)};this.hp={L:r.thL.clone().sub(r.hips),R:r.thR.clone().sub(r.hips)};
    const d=(a,b)=>({d:r[b].clone().sub(r[a]).normalize(),l:r[b].distanceTo(r[a])});
    this.L={};for(const s of 'LR')this.L[s]={u:d('ua'+s,'fa'+s),f:d('fa'+s,'ha'+s),t:d('th'+s,'sh'+s),s:d('sh'+s,'ft'+s)};
    this.j={};for(const [k,,w,z,m] of C.jig)this.j[k]=new Jiggle(w,z,m);if(C.tail)this.wag=new Jiggle(8,.28,.5);
    this.feet={L:{x:0,st:1,fx:0},R:{x:0,st:1,fx:0}};this.Q={h:new Qn,c:new Qn,n:new Qn,s:new Qn};this.fp={L:new V3,R:new V3};this.onStep=null;this.aim=0;this.vx=0;this.air=false;this.runPh=0;
  }
  jolt(dir,p){for(const k in this.j)this.j[k].v.set(dir*2.3*p,rnd(.2,1.6)*p,0)}
  mouth(out){out.set(...this.C.mouth).sub(this.rest.head).applyQuaternion(this.Q.n).add(this.b.head.position);out.x=out.x*this.face+this.g.position.x;out.y+=this.g.position.y;return out}
  flip(){const x=this.s.x,v=this.s.v;for(const o of [x,v]){const a=[o.lx,o.ly,o.lz];o.lx=-o.rx;o.ly=o.ry;o.lz=o.rz;o.rx=-a[0];o.ry=a[1];o.rz=a[2]}const f=this.feet;[f.L,f.R]=[f.R,f.L];const p=this.fp;[p.L,p.R]=[p.R,p.L];p.L.x*=-1;p.R.x*=-1}
  resetFeet(){for(const s of 'LR'){const f=this.feet[s],k=s=='L'?'l':'r';f.x=this.g.position.x+this.face*this.C.base['f'+k+'x'];f.st=1}}
  limb(sPos,T,A,B,pole,up,lo,end,Qp,stretch){ // 두 마디 IK
    const l1=A.l,l2=B.l;_a.copy(T).sub(sPos);let d=_a.length();const mx=(l1+l2)*.995;let k=1;if(d>mx){k=Math.min(d/mx,stretch);d=Math.min(d,mx*k)}
    const a=l1*k,b=l2*k;d=Math.max(d,Math.abs(a-b)+.12);_a.normalize();
    const c=clamp((a*a+d*d-b*b)/(2*a*d),-1,1);_b.copy(pole).addScaledVector(_a,-pole.dot(_a)).normalize();
    const e=_c.copy(sPos).addScaledVector(_a,a*c).addScaledVector(_b,a*Math.sqrt(1-c*c)),h=_d.copy(sPos).addScaledVector(_a,d);
    up.position.copy(sPos);lo.position.copy(e);end.position.copy(h);
    _a.copy(A.d).applyQuaternion(Qp);_b.copy(e).sub(sPos).normalize();up.quaternion.setFromUnitVectors(_a,_b).multiply(Qp);
    _a.copy(B.d).applyQuaternion(up.quaternion);_b.copy(h).sub(e).normalize();lo.quaternion.setFromUnitVectors(_a,_b).multiply(up.quaternion);
  }
  update(dt,mul=1){
    this.time+=dt;const C=this.C,Y0=C.yaw0,ab=this.turnStep(dt,13),t=this.t,s=this.s;s.step(t,dt,mul);const x=s.x,B=this.b,R=this.rest,Q=this.Q;
    // 발 디딤: 몸이 움직이면 실제로 발을 떼서 옮긴다
    let spread=0;const run=Math.abs(this.vx)>3.2&&!this.air;if(run)this.runPh+=dt*Math.abs(this.vx)*3.1;
    for(const sd of 'LR'){const f=this.feet[sd],o=this.feet[sd=='L'?'R':'L'],k=sd=='L'?'l':'r';
      const fx=x['f'+k+'x'],fy=x['f'+k+'y'],fz=x['f'+k+'z'],ideal=this.g.position.x+this.face*fx;let wx,wy=0;
      if(run){const ph=this.runPh+(sd=='L'?0:Math.PI);wx=this.g.position.x+this.face*(Math.cos(ph)*(C.stride||.55));wy=Math.max(0,Math.sin(ph))*(C.lift||.34);f.x=wx;f.st=1;
        const dn=Math.sin(ph)<0;if(dn&&!f.dn&&this.onStep)this.onStep(wx,1);f.dn=dn}
      else{
        if(f.st>=1&&x.plant>.6){const off=Math.abs(ideal+this.vx*.1-f.x);if(off>.2&&o.st>=.75||off>.55){f.st=0;f.fx=f.x}}
        if(f.st<1){f.st=Math.min(1,f.st+dt/(.2-.05*Math.min(1,Math.abs(this.vx)/2.4)));const q=ease.io(f.st);f.x=lerp(f.fx,ideal+this.vx*.13,q);wy=Math.sin(Math.PI*f.st)*.13;if(f.st>=1&&this.onStep&&x.plant>.6)this.onStep(f.x,.4)}
        wx=f.x}
      const p=this.fp[sd];p.set(lerp(fx,(wx-this.g.position.x)*this.face,clamp(x.plant,0,1)),lerp(fy,wy+Math.max(0,fy),clamp(x.plant,0,1)),fz);
      if(x.plant<.4&&!this.air)f.x=ideal;p.w=wy;spread=Math.max(spread,Math.abs(p.x));
    }
    const br=Math.sin(this.time*2.6),swayY=Math.sin(this.time*1.3);
    const lying=clamp((Math.abs(x.cL)-60)/20,0,1),live=1-lying;
    rotQ(Q.h,x.hY*ab-Y0,x.hL,x.hS+swayY*1.2*live);rotQ(Q.c,x.cY*ab-Y0+swayY*2*live,x.cL+br*1.1*live,x.cS-swayY*1.5*live);rotQ(Q.n,x.nY*ab-Y0,x.nL-br*1.2*live,x.nS+swayY*1.4*live);
    Q.s.copy(Q.h).slerp(Q.c,.5);
    const H=B.hips;H.position.set(x.hx+(run?0:clamp((this.fp.L.x+this.fp.R.x)/2-.01,-.2,.2)*.45*x.plant),R.hips.y+x.hy*C.hk+(br*.008-Math.max(0,spread-.34)*.18)*live*x.plant+(run?Math.abs(Math.sin(this.runPh))*.09:0),x.hz+swayY*.015*live);
    H.position.y=Math.max(H.position.y,C.hmin);H.quaternion.copy(Q.h);
    _a.copy(R.spine).sub(R.hips).applyQuaternion(Q.h);B.spine.position.copy(H.position).add(_a);B.spine.quaternion.copy(Q.s);
    _a.copy(R.chest).sub(R.spine).applyQuaternion(Q.s);B.chest.position.copy(B.spine.position).add(_a);B.chest.position.y+=br*.006;B.chest.quaternion.copy(Q.c);
    _a.copy(R.neck).sub(R.chest).applyQuaternion(Q.c);B.neck.position.copy(B.chest.position).add(_a);B.neck.quaternion.copy(Q.c).slerp(Q.n,.55);
    _a.copy(R.head).sub(R.neck).applyQuaternion(B.neck.quaternion);B.head.position.copy(B.neck.position).add(_a);B.head.quaternion.copy(Q.n);
    const ch=B.chest.position;
    for(const sd of 'LR'){const k=sd=='L'?'l':'r',L=this.L[sd],sg=sd=='L'?-1:1;
      const T=_T.set(x[k+'x'],x[k+'y']+x[k+'a']*this.aim+br*.012*live,x[k+'z']).add(ch);
      {const h=this.hold||(this.hold={L:0,R:0}),w=this.front?Math.max(0,T.x-Math.max(ch.x+.3,this.front(T.y,T.z,.13))):0;h[sd]+=(w-h[sd])*(1-Math.exp(-dt*(w>h[sd]?75:16)));T.x-=h[sd]}
      _a.copy(this.sh[sd]).applyQuaternion(Q.c);const S=_S.copy(ch).add(_a);_a.copy(T).sub(S);const ln=_a.length();S.addScaledVector(_a,clamp((ln-.6)*.22,0,.12)/Math.max(ln,.01));
      const e=clamp(x[k+'e'],0,1);_P.set(-.45,-1+e*1.1,sg*(.25+e*.9));
      this.limb(S,T,L.u,L.f,_P,B['ua'+sd],B['fa'+sd],B['ha'+sd],Q.c,1.16);
      B['ha'+sd].quaternion.copy(B['fa'+sd].quaternion);const w=x[k+'w'];if(w)B['ha'+sd].quaternion.premultiply(_q.setFromAxisAngle(Z,w*D2R));
      _a.copy(this.hp[sd]).applyQuaternion(Q.h);S.copy(H.position).add(_a);T.copy(this.fp[sd]);T.y+=C.ankle[sd];
      _P.set(1,.15,sg*.45).applyQuaternion(_q2.setFromAxisAngle(Z,-x.hL*D2R*(1-x.plant)));this.limb(S,T,L.t,L.s,_P,B['th'+sd],B['sh'+sd],B['ft'+sd],Q.h,1.1);
      const tip=run?-Math.max(0,this.fp[sd].w)*110:-this.fp[sd].w*120;
      rotQ(_q2,C.foot[sd]*ab-Y0,tip*-.3+0,0);B['ft'+sd].quaternion.copy(B['sh'+sd].quaternion).slerp(_q2,clamp(x.plant,0,1));
    }
    // 출렁임: 배, 가슴, 이마, 귀
    for(const [k,par] of C.jig){const pb=B[par],w=_w.copy(_c.copy(R[k]).sub(R[par]).applyQuaternion(pb.quaternion).add(pb.position));w.x=w.x*this.face+this.g.position.x;w.y+=this.g.position.y;
      const o=_o.copy(this.j[k].step(w,dt)),b=B[k];o.x*=this.face;b.position.copy(_c);b.quaternion.copy(pb.quaternion);
      if(k=='earL'||k=='earR'){const sg=k=='earL'?1:-1,tw=Math.pow(Math.max(0,Math.sin(this.time*1.7+(sg>0?2:0))),18)*16;
        b.quaternion.premultiply(_q.setFromAxisAngle(_a.copy(Z).applyQuaternion(Q.n),clamp(o.y*9*sg,-.8,.8)+tw*D2R*sg));b.quaternion.premultiply(_q.setFromAxisAngle(_a.copy(Y).applyQuaternion(Q.n),clamp((o.x+o.z)*6,-.6,.6)))}
      else{b.position.add(o);if(k=='snout')b.position.addScaledVector(_a.copy(Z).applyQuaternion(Q.n),Math.pow(Math.max(0,Math.sin(this.time*5.2)),6)*.012)}}
    if(B.jaw){B.jaw.position.copy(_c.copy(R.jaw).sub(R.head).applyQuaternion(Q.n).add(B.head.position));B.jaw.quaternion.copy(Q.n).multiply(_q.setFromAxisAngle(Z,(1-clamp(x.jw+br*.03*live,-.05,1.15))*C.jaw*D2R))}
    if(C.tail){_w.copy(H.position);_w.x=_w.x*this.face+this.g.position.x;_w.y+=this.g.position.y;const o=_o.copy(this.wag.step(_w,dt));let par='hips';_q2.copy(Q.h);
      const up=clamp(-o.y*70,-30,34),sd=clamp(-o.x*this.face*40,-26,26),mv=Math.min(1,Math.abs(this.vx)*.4);
      C.tail.forEach((n,i)=>{B[n].position.copy(_c.copy(R[n]).sub(R[par]).applyQuaternion(_q2).add(B[par].position));
        _q2.multiply(_q.setFromAxisAngle(Y,(Math.sin(this.time*2.7-i*.9)*(7+mv*8)+sd)*D2R)).multiply(_q.setFromAxisAngle(Z,(Math.sin(this.time*2.1-i*.8)*4+up*.5+(i?0:-(x.hL-3)*.5*live)+lying*30)*D2R));B[n].quaternion.copy(_q2);par=n})}
    this.blinkT-=dt;if(this.blinkT<-.16)this.blinkT=rnd(1.4,4.2);const bl=this.blinkT<0?1-Math.abs(this.blinkT+.08)/.08:0;this.un.uBlink.value=Math.max(bl,this.shut||0);
  }
}
const _w=new V3,_o=new V3,_T=new V3,_S=new V3,_P=new V3;
/* ---------------- 멸치 ---------------- */
const FISHB={x:0,y:0,p:20,yw:-20,r:0,c:-14,hd:-9,sq:1,sw:1,a:84,ao:16,as:1.12,b:62,bo:16,bs:1.05,af:0,bf:0,ka:1,kb:1};
const FF={x:16,y:14,p:15,yw:12,r:16,c:11,hd:13,sq:20,sw:8,a:24,ao:18,as:26,b:24,bo:18,bs:26,af:30,bf:30,ka:20,kb:20};
class FishRig extends Rig{
  constructor(tex){super();const S=610,A=ASSETS;A.fin.z0=62/S;
    this.build([makeGeo(A.fish,800,260,S),makeGeo(A.fin,800,260,S),makeGeo(A.fin,800,260,S,true)],A.fish.bones,charMat(tex,{shininess:70,specular:0x2c3338,rim:.28}),800,260,S);
    this.s=new Springs(Object.keys(FISHB),FISHB,k=>FF[k]);this.t={...FISHB};this.ph=rnd(0,6);this.aim=0;this.vx=this.vy=0;this.wag=new Jiggle(9,.35,.4)}
  flip(){for(const o of [this.s.x,this.s.v])for(const k of ['','o','s'])[o['a'+k],o['b'+k]]=[o['b'+k],o['a'+k]]}
  update(dt,mul=1){
    this.time+=dt;const ab=this.turnStep(dt,9),s=this.s,t=this.t;s.step(t,dt,mul,.68);const x=s.x,B=this.b,R=this.rest;
    const sp=Math.hypot(this.vx,this.vy);this.ph+=dt*(6.5+sp*2.6)*(.6+.4*x.sw);const amp=x.sw*(8+Math.min(sp,5)*2.2);
    const sqx=x.sq,sqy=1/Math.sqrt(Math.max(.3,sqx));
    const drag=this.wag.step(_S.set(this.g.position.x,this.g.position.y,0),dt).clone(); // 꼬리가 몸을 뒤따라온다
    const bend=clamp((-drag.y)*55,-26,26);
    const Q=new Qn().setFromAxisAngle(Y,(x.yw-(1-ab)*(90+x.yw))*D2R);
    Q.premultiply(_q.setFromAxisAngle(Z,x.p*D2R));Q.multiply(_q.setFromAxisAngle(X,x.r*D2R));
    const root=B.root;root.position.set(x.x,x.y,0);
    const put=(b,par,q)=>{_a.copy(R[b]).sub(R[par]);_a.x*=sqx;_a.y*=sqy;_a.z*=sqy;B[b].position.copy(B[par].position).add(_a.applyQuaternion(B[par].quaternion));B[b].quaternion.copy(q);B[b].scale.set(sqx,sqy,sqy)};
    root.quaternion.copy(Q);root.scale.set(sqx,sqy,sqy);
    let par='root';const seg=[.5,.8,1,1.35,1.7];
    ['s1','s2','s3','s4','s5'].forEach((b,i)=>{const q=B[par].quaternion.clone();
      q.multiply(_q.setFromAxisAngle(Y,Math.sin(this.ph-i*.85)*amp*seg[i]*.62*D2R)).multiply(_q.setFromAxisAngle(Z,(x.c/5+bend/5)*D2R));put(b,par,q);par=b});
    const qn=Q.clone().multiply(_q.setFromAxisAngle(Y,-Math.sin(this.ph+.9)*amp*.22*D2R)).multiply(_q.setFromAxisAngle(Z,(x.hd*.45)*D2R));put('nk','root',qn);
    const qh=qn.clone().multiply(_q.setFromAxisAngle(Y,-Math.sin(this.ph+1.6)*amp*.25*D2R)).multiply(_q.setFromAxisAngle(Z,x.hd*.55*D2R));put('head','nk',qh);
    for(const f of ['A','B']){const k=f=='A'?'a':'b',sg=f=='A'?1:-1,st=x[k+'s'];
      const wantA=113-x.p-x.hd*.45+this.aim,ang=lerp(x[k],wantA,clamp(x[k+'f'],0,1))+Math.sin(this.time*5+(sg>0?0:1.7))*3.5*x.sw;
      const q=qn.clone().multiply(_q.setFromAxisAngle(X,-sg*x[k+'o']*D2R*(1-.75*clamp(x[k+'f'],0,1)))).multiply(_q.setFromAxisAngle(Z,ang*D2R));
      const n1='f'+f+'1',n2='f'+f+'2',n3='f'+f+'3';put(n1,'nk',q);B[n1].scale.set(1,1,1);
      const w=1/Math.sqrt(Math.max(1,st*.8));
      _a.copy(R[n2]).sub(R[n1]).multiplyScalar(st).applyQuaternion(q);B[n2].position.copy(B[n1].position).add(_a);
      const lag=clamp(-s.v[k]*.012,-26,26)+clamp(-s.v.p*.01,-14,14);const q2=q.clone().multiply(_q.setFromAxisAngle(Z,lag*D2R));B[n2].quaternion.copy(q2);B[n2].scale.set(w,1,1);
      _a.copy(R[n3]).sub(R[n2]).multiplyScalar(st).applyQuaternion(q2);B[n3].position.copy(B[n2].position).add(_a);B[n3].quaternion.copy(q2);const ks=x['k'+k];B[n3].scale.set(ks,ks,ks);
    }
  }
}
