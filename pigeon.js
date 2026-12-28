// 비둘기: 날개, 쌍기관총, 두 다리 리그와 탄환, 새똥 폭탄, 기술
'use strict';
/* ---------------- 새 리그 ---------------- */
// wa: 날개 들기(도), sw: 날개 젖히기, wx: 날개 펴기, wf: 날갯짓 세기, gp: 총구 위아래, sp: 총 벌림, cu: 다리 접기, nx: 목 앞뒤
const PGB={...PIGB,hx:0,hy:0,hL:3,cL:9,nL:3,cS:0,nY:44,pit:0,rol:0,nk:0,hd:0,nx:0,ns:1,ny:0,jw:0,wa:0,wb:0,sw:0,wx:1,wf:0,gp:0,gr:0,cu:0,dn:0,tl:0,ax:0,ay:0};
const PGF={pit:12,rol:11,nk:17,hd:19,nx:22,ns:22,ny:13,jw:24,wa:17,wb:17,sw:14,wx:13,wf:9,gp:15,gr:32,cu:13,dn:12,tl:9,ax:20,ay:20};
class BirdRig extends Rig{
  constructor(tex,C){super();this.C=C;const S=C.S;this.build(C.geo(S),C.bones(),charMat(tex,C.mat),C.ox,C.oy,S);
    this.s=new Springs(Object.keys(C.base),C.base,k=>PGF[k]||PF[k[0]]);this.t={...C.base};const r=this.rest,d=(a,b)=>({d:r[b].clone().sub(r[a]).normalize(),l:r[b].distanceTo(r[a])});
    this.L=['R','L'].map(s=>({u:d('th'+s,'sh'+s),f:d('sh'+s,'ft'+s),off:r['th'+s].clone().sub(r.hips),f0:r['ft'+s]}));
    this.fe=[0,1].map(()=>({x:0,st:1,fx:0}));this.j={belly:new Jiggle(13,.16,.12)};this.lag=new Jiggle(9,.35,.3);this.wag=new Jiggle(9,.3,.4);
    this.Q={h:new Qn,c:new Qn,n:new Qn};this.air=false;this.vx=0;this.vy=0;this.runPh=0;this.aim=0;this.fph=0;this.w1=[0,0];this.kick=[0,0];this.hb=0;
    for(const n of['tip','m0','m1']){this.b[n]=new THREE.Object3D;this.g.add(this.b[n])}
    // 총을 멜빵에 잇는 쇠 받침대
    scissorParts();if(!BirdRig.arm)BirdRig.arm=new THREE.CylinderGeometry(.036,.042,.34,14).rotateX(Math.PI/2);this.arm=[0,1].map(()=>{const m=new THREE.Mesh(BirdRig.arm,BirdRig.am||(BirdRig.am=new THREE.MeshLambertMaterial({color:0x2b2d2e})));m.castShadow=true;this.g.add(m);return m})}
  jolt(dir,p){this.j.belly.v.set(dir*2*p,rnd(.4,1.4)*p,0);this.lag.v.set(dir*2.4*p,0,0)}
  mouth(out){return this.world('tip',out)}
  flip(){this.fe.reverse();const x=this.s.x;[x.wa,x.wb]=[x.wb,x.wa];this.w1.reverse()}
  resetFeet(){this.fe.forEach((f,i)=>{f.x=this.g.position.x+this.face*this.L[i].f0.x;f.st=1})}
  update(dt,mul=1){
    this.time+=dt;const C=this.C,ab=this.turnStep(dt,12),s=this.s;s.step(this.t,dt,mul);const x=s.x,B=this.b,R=this.rest,Q=this.Q,tm=this.time;
    const live=1-clamp(x.dn/.5,0,1),br=Math.sin(tm*2.3),v=this.vx,run=Math.abs(v)>3.4&&!this.air&&x.plant>.6;if(run)this.runPh+=dt*Math.abs(v)*3.4;
    const pit=x.pit-(x.hL-3)*.6-(x.cL-9)*.35,yaw=(x.hY-43)-C.yaw0-(1-ab)*(90-C.yaw0);
    const cy=Math.cos(yaw*D2R),sy=Math.sin(yaw*D2R);
    // 발: 번갈아 디딘다
    const FT=this.fe.map((f,i)=>{const L=this.L[i],o=this.fe[1-i],ox=i?0:x.ax,oy=i?0:x.ay,rx=L.f0.x*cy+L.f0.z*sy,rz=L.f0.z*cy-L.f0.x*sy,ideal=this.g.position.x+this.face*(rx+x.hx*.5+ox);let wx,wy=0;
      if(run){const ph=this.runPh+i*Math.PI;wx=this.g.position.x+this.face*(rx+Math.cos(ph)*.34);wy=Math.max(0,Math.sin(ph))*.26;f.x=wx;f.st=1;const dn=Math.sin(ph)<0;if(dn&&!f.dn&&this.onStep)this.onStep(wx,.8);f.dn=dn}
      else{if(f.st>=1&&x.plant>.6&&!this.air){const off=Math.abs(ideal+v*.09-f.x);if(off>.15&&o.st>=.8||off>.42){f.st=0;f.fx=f.x}}
        if(f.st<1){f.st=Math.min(1,f.st+dt/(.19-.06*Math.min(1,Math.abs(v)/2)));f.x=lerp(f.fx,ideal+v*.11,ease.io(f.st));wy=Math.sin(Math.PI*f.st)*.13;if(f.st>=1&&this.onStep&&x.plant>.6)this.onStep(f.x,.3)}wx=f.x}
      if(this.air||x.plant<.5)f.x=ideal;return{x:(wx-this.g.position.x)*this.face,y:wy+oy,z:rz,w:wy}});
    rotQ(Q.h,yaw,-pit,x.rol+x.cS*.3);const H=B.hips;H.position.copy(R.hips);H.position.x+=x.hx;H.position.y+=x.hy*.6-x.dn+(br*.007)*live+(run?Math.abs(Math.sin(this.runPh))*.06:0);H.quaternion.copy(Q.h);
    const off=(n,p,q)=>_a.copy(R[n]).sub(R[p]).applyQuaternion(q);
    Q.c.copy(Q.h).multiply(_q.setFromAxisAngle(Z,br*.7*live*D2R));B.chest.position.copy(H.position).add(off('chest','hips',Q.h));B.chest.quaternion.copy(Q.c);
    // 목: 걸을 때 머리를 앞에 두고 몸이 따라가는 비둘기 걸음
    const wk=!this.air&&x.plant>.6?clamp(Math.abs(v)/1.4,0,1):0;this.hb+=dt*(wk?2.2+Math.abs(v)*1.5:0);const h1=this.hb%1,bob=wk*(h1<.24?lerp(-.13,.15,ease.io(h1/.24)):lerp(.15,-.13,(h1-.24)/.76))*Math.sign(v*this.face||1);
    const cw=_w.copy(B.chest.position);cw.x=cw.x*this.face+this.g.position.x;cw.y+=this.g.position.y;const lg=this.lag.step(cw,dt),lx=clamp(lg.x*this.face*60,-22,22),nx=x.nx+bob;
    const nk=x.nk+(x.nL-3)*.5-this.aim*.5+lx,ny=x.ny+(x.nY-44)*.4,look=Math.sin(tm*.7)*Math.sin(tm*1.9)>.55?14:0;
    const q1=_q1.copy(Q.c),l1=nk*.55+nx*85;rotQ(q1,yaw+ny*.4,l1-pit*.45,x.rol*.5);B.n1.position.copy(B.chest.position).add(off('n1','chest',Q.c));B.n1.quaternion.copy(Q.c).slerp(q1,.85);
    B.n2.position.copy(B.n1.position).add(off('n2','n1',B.n1.quaternion).multiplyScalar(x.ns));rotQ(q1,yaw+ny*.8,nk*.9+nx*35-pit*.3,x.rol*.35);B.n2.quaternion.copy(q1);
    B.head.position.copy(B.n2.position).add(off('head','n2',q1).multiplyScalar(x.ns));rotQ(Q.n,yaw+ny+look*live*(1-wk),x.hd+nk*.45-br*.6*live-pit*.1,x.rol*.25+look*.5*live*(1-wk));B.head.quaternion.copy(Q.n);
    B.jaw.position.copy(B.head.position).add(off('jaw','head',Q.n));B.jaw.quaternion.copy(Q.n).multiply(_q.setFromAxisAngle(Z,-clamp(x.jw,0,1.3)*17*D2R));B.tip.position.copy(B.head.position).add(_a.set(...C.beak).sub(R.head).applyQuaternion(Q.n));B.tip.quaternion.copy(Q.n);
    // 다리
    ['R','L'].forEach((c,i)=>{const L=this.L[i],F=FT[i];_S.copy(H.position).add(_a.copy(L.off).applyQuaternion(Q.h));const fr=this.air?1:1-clamp(x.plant,0,1),T=_T.set(F.x,F.y+C.ankle,F.z);
      if(fr>0){_P.copy(L.f0).sub(R.hips).sub(L.off).multiplyScalar(1-x.cu*.45);_P.x-=x.cu*.16;_P.x+=x.cu>.2&&live>.5?Math.sin(tm*9+i*3)*.03:0;_P.applyQuaternion(Q.h).add(_S);_P.x+=i?0:x.ax;_P.y+=i?0:x.ay;T.lerp(_P,fr)}
      T.y=Math.max(T.y,C.ankle-.02-this.g.position.y);_P.set(-1,.05,i?-.15:.15);this.limb(_S,T,L.u,L.f,_P,B['th'+c],B['sh'+c],B['ft'+c],Q.h,1.2);
      rotQ(_q2,yaw,F.w*150+fr*x.cu*38,0);B['ft'+c].quaternion.copy(B['sh'+c].quaternion).slerp(_q2,fr>.5?.55:1)});
    // 날개: 접힘(0도)에서 옆으로 들어 올리고 펴서 친다. 끝으로 갈수록 늦게 따라온다
    this.fph+=dt*(13+x.wf*7);const op=Math.min(1,x.wf);
    ['R','L'].forEach((c,i)=>{const sg=i?1:-1,rf=(i?x.wb:x.wa),amp=Math.sin(this.fph)*52*x.wf,a=Math.max(-4,rf+op*82+amp),e=lerp(x.wx,Math.max(x.wx,1.42),op),swp=x.sw+op*34;const w=this.w1;w[i]+=(a-w[i])*Math.min(1,dt*19);const lagA=clamp(w[i]-a,-46,46),lift=clamp(a/40,0,1);
      const n1='ua'+c,n2='fa'+c,n3='ha'+c;B[n1].position.copy(B.chest.position).add(off(n1,'chest',Q.c));
      B[n1].quaternion.copy(Q.c).multiply(_q.setFromAxisAngle(X,sg*a*D2R)).multiply(_q.setFromAxisAngle(Z,(swp+(a<8?br*.5:0))*D2R));B[n1].scale.setScalar(lerp(1,e,.5));
      B[n2].position.copy(B[n1].position).add(off(n2,n1,B[n1].quaternion).multiplyScalar(lerp(1,e,.6)));B[n2].quaternion.copy(B[n1].quaternion).multiply(_q.setFromAxisAngle(X,sg*(lagA*.5-8*lift)*D2R)).multiply(_q.setFromAxisAngle(Z,-swp*.25*D2R));B[n2].scale.setScalar(e);
      B[n3].position.copy(B[n2].position).add(off(n3,n2,B[n2].quaternion).multiplyScalar(e));B[n3].quaternion.copy(B[n2].quaternion).multiply(_q.setFromAxisAngle(X,sg*(lagA*.8-10*lift)*D2R)).multiply(_q.setFromAxisAngle(Z,-swp*.2*D2R));B[n3].scale.setScalar(e*lerp(1,1.12,lift))});
    // 기관총: 몸이 기울어도 총구는 겨눈 곳을 본다
    ['R','L'].forEach((c,i)=>{const n='gu'+c,k=this.kick[i];this.kick[i]*=Math.exp(-dt*24);const p=B[n];rotQ(_q2,yaw*.55,-x.gp-this.aim*.9-pit*.25+(i?1:-1)*k*3-lg.y*30,x.rol*.6+br*.3);p.quaternion.copy(_q2);
      p.position.copy(B.chest.position).add(off(n,'chest',Q.c));this.arm[i].position.copy(p.position).add(_a.set(.0,-.015,i?.12:-.12).applyQuaternion(Q.c));this.arm[i].quaternion.copy(Q.c);p.position.add(_a.set(-(x.gr+k*.075),k*.012,0).applyQuaternion(_q2));
      const m=B['m'+i];m.position.copy(p.position).add(_a.set(.475,.158,0).applyQuaternion(_q2));m.quaternion.copy(_q2)});
    // 배와 꽁지
    {const w=_w.copy(off('belly','hips',Q.h)).add(H.position),bx=_c.copy(w);w.x=w.x*this.face+this.g.position.x;w.y+=this.g.position.y;const px=bx.x,py=bx.y,pz=bx.z,o=this.j.belly.step(w,dt);B.belly.position.set(px+o.x*this.face,py+o.y,pz);B.belly.quaternion.copy(Q.h)}
    {_w.copy(H.position);_w.x=_w.x*this.face+this.g.position.x;_w.y+=this.g.position.y;const o=this.wag.step(_w,dt),uy=clamp(-o.y*50,-24,26);let p='hips';_q2.copy(Q.h);['t1','t2'].forEach((n,i)=>{B[n].position.copy(B[p].position).add(off(n,p,_q2));_q2.multiply(_q.setFromAxisAngle(Y,Math.sin(tm*1.7-i)*(3+wk*5)*D2R)).multiply(_q.setFromAxisAngle(Z,(-x.tl*.5+uy*.5+Math.sin(tm*2.3-i)*1.5-op*Math.sin(this.fph)*4)*D2R));B[n].quaternion.copy(_q2);p=n})}
    this.blinkT-=dt;if(this.blinkT<-.14)this.blinkT=rnd(1.2,3.8);const bl=this.blinkT<0?1-Math.abs(this.blinkT+.07)/.07:0;this.un.uBlink.value=Math.max(bl,this.shut||0);
  }
}
const _q1=new Qn;BirdRig.prototype.limb=BipedRig.prototype.limb;
/* ---------------- 탄환과 탄피, 새똥 ---------------- */
class Arsenal{
  constructor(f){this.f=f;const S=f.W.scene;this.G=new THREE.Group;S.add(this.G);this.b=[];this.c=[];this.p=[];this.n=0;
    const glow=texCanvas(128,32,g=>{const q=g.createLinearGradient(0,0,128,0);q.addColorStop(0,'rgba(255,140,30,0)');q.addColorStop(.7,'rgba(255,205,100,.85)');q.addColorStop(1,'#fffdf0');g.fillStyle=q;g.beginPath();g.ellipse(66,16,60,7,0,0,7);g.fill()});
    const fl=texCanvas(128,128,g=>{g.translate(24,64);const q=g.createRadialGradient(0,0,2,20,0,92);q.addColorStop(0,'#fff');q.addColorStop(.3,'#ffe9a0');q.addColorStop(.65,'rgba(255,140,30,.8)');q.addColorStop(1,'rgba(255,90,10,0)');g.fillStyle=q;for(const [a,l,w] of [[0,100,15],[.5,58,9],[-.5,58,9],[1.1,40,8],[-1.1,40,8]]){g.save();g.rotate(a);g.beginPath();g.moveTo(-8,-w*.5);g.quadraticCurveTo(l*.4,-w,l,0);g.quadraticCurveTo(l*.4,w,-8,w*.5);g.fill();g.restore()}});
    const M=(t,o={})=>new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:2,...o}),pg=new THREE.PlaneGeometry(1,1);
    for(let i=0;i<26;i++){const m=new THREE.Mesh(pg,M(glow));m.visible=false;m.renderOrder=3;this.G.add(m);this.b.push({m,on:false})}
    this.fl=[0,1].map(()=>{const m=new THREE.Mesh(pg,M(fl,{depthTest:false}));m.visible=false;m.renderOrder=4;this.G.add(m);return{m,t:9}});
    // 탄피
    const cg=new THREE.CylinderGeometry(.013,.015,.075,8).rotateZ(Math.PI/2);this.cm=new THREE.InstancedMesh(cg,SC.brass||(SC.brass=new THREE.MeshPhongMaterial({color:0xc98f3a,specular:0xffe2a0,shininess:80,emissive:0x2a1804})),44);this.cm.frustumCulled=false;this.cm.count=0;this.G.add(this.cm);this.ci=0;
    // 새똥 폭탄과 얼룩
    const poop=new THREE.MeshPhongMaterial({color:0xf4f3ea,specular:0x888888,shininess:60}),sp=new THREE.SphereGeometry(.13,18,14);{const P=sp.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);if(y>0){const k=1-y*3.2;P.setX(i,P.getX(i)*k);P.setZ(i,P.getZ(i)*k);P.setY(i,y*2)}}sp.computeVertexNormals()}
    const st=texCanvas(128,128,g=>{g.translate(64,64);g.fillStyle='#f6f5ee';g.beginPath();for(let i=0;i<22;i++){const r=i%2?22+Math.random()*8:36+Math.random()*24,a=i/22*6.283;g.quadraticCurveTo(Math.cos(a-.14)*r*.8,Math.sin(a-.14)*r*.8,Math.cos(a)*r,Math.sin(a)*r)}g.fill();for(let i=0;i<9;i++){const a=rnd(0,6.3),r=rnd(44,58);g.beginPath();g.arc(Math.cos(a)*r,Math.sin(a)*r,rnd(2,5),0,7);g.fill()}g.fillStyle='#6d7350';for(let i=0;i<7;i++){g.beginPath();g.ellipse(rnd(-16,16),rnd(-16,16),rnd(3,8),rnd(2,5),rnd(0,3),0,7);g.fill()}});
    for(let i=0;i<9;i++){const m=new THREE.Mesh(sp,poop),s=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,fog:false}));m.castShadow=true;m.visible=s.visible=false;s.rotation.x=-Math.PI/2;s.renderOrder=1;this.G.add(m,s);this.p.push({m,s,on:false,t:9})}}
  dispose(){this.f.W.scene.remove(this.G);this.cm.dispose()}
  stop(){for(const b of this.b){b.on=false;b.m.visible=false}for(const p of this.p){p.on=false;p.t=9;p.m.visible=p.s.visible=false}this.c.length=0;this.cm.count=0;this.fl.forEach(q=>{q.t=9;q.m.visible=false});if(this.hold){if(this.f.o.hold===this.hold)this.f.o.hold=null;this.hold=null}this.sup=null}
  // i번 총에서 한 발. h가 있으면 맞힐 때 쓰는 판정값
  fire(i,h,spread=1.6,snd=1){const f=this.f,r=f.r;r.world('m'+i,_J);const z=r.b['m'+i].position.z;_a.set(1,0,0).applyQuaternion(r.b['m'+i].quaternion);const d=f.dir,o=f.o,c=o.center(),q=clamp(Math.atan2(c.y-.12-_J.y,Math.max(.7,(c.x-_J.x)*d)),-1.05,.6),g0=Math.atan2(_a.y,Math.hypot(_a.x,_a.z)),a=(this.sup?q:clamp(q,g0-.17,g0+.17))+rnd(-spread,spread)*D2R,b=this.b.find(q=>!q.on);r.kick[i]=1;const F=this.fl[i];F.t=0;F.s=rnd(.8,1.2);F.r=rnd(-.2,.2);
    if(b)Object.assign(b,{on:true,x:_J.x,y:_J.y,z,vx:Math.cos(a)*30*d,vy:Math.sin(a)*30,t:0,h,d});Snd.play('gun',snd);
    r.world('gu'+(i?'L':'R'),_J);this.c[this.ci=(this.ci+1)%44]={x:_J.x+d*.02,y:_J.y+.12,z:z+(i?-.05:.05),vx:-d*rnd(.4,1.8),vy:rnd(1.6,3),vz:(i?-1:1)*rnd(.6,1.6),a:rnd(0,6),w:rnd(-22,22),t:0};f.W.shake(.018);if(Math.random()<.35)f.W.fx.add('sweat',_J.x+d*.5,_J.y+.16,z,{l:.5,vx:d*rnd(0,.6),vy:rnd(.3,.8),s0:.08,s1:.34,o:.16})}
  drop(h){const f=this.f,p=this.p.find(q=>!q.on&&q.t>2.6)||this.p[0];Object.assign(p,{on:true,x:f.x-f.r.face*.45,y:f.y+.35,vx:f.vx*.25,vy:-1.2,t:0,h,d:f.dir});p.s.visible=false;Snd.play('plop',1)}
  splat(p,y){p.on=false;p.t=0;p.m.visible=false;Snd.play('splat',1);const W=this.f.W;for(let i=0;i<16;i++)W.fx.add('scale',p.x,y,rnd(-.1,.5),{l:rnd(.35,.8),vx:rnd(-3.2,3.2),vy:rnd(1,4.6),vz:rnd(-1,1),g:12,s0:rnd(.06,.15),s1:.05,w:rnd(-9,9)});if(y<.2){p.s.visible=true;p.s.position.set(p.x,.014+Math.random()*.006,.1);p.s.rotation.z=rnd(0,6);p.sz=rnd(.8,1.15)}W.shake(.09)}
  // 초필살: 떠올라 퍼붓는 탄막
  super(){this.sup={t:0,n:0,k:0,miss:false,held:false,d:this.f.dir}}
  runSuper(dt){const s=this.sup,f=this.f,o=f.o,W=f.W;s.t+=dt;const t=s.t,c=o.center();if(!W.live&&!s.fin||f.st!='atk'){if(o.hold===this.hold)o.hold=null;this.hold=null;this.sup=null;return}
    while(t>.08+s.k*.045&&s.k<46){this.fire(s.k%2,null,2.8,.75);s.k++}
    if(!s.held&&!s.fin&&t>.16&&t<1.9&&!s.miss&&o.inv<=0&&!['down','up','ko','fall'].includes(o.st)){s.held=true;s.t0=t;this.hold={x:clamp(o.x,-4.6,4.6),y:1.35};o.trap(this.hold)}
    if(s.held&&!s.fin){if(o.hold!==this.hold){s.held=false;s.miss=true}else{this.hold.x=clamp(this.hold.x+s.d*dt*.45,-4.8,4.8);this.hold.y=1.35+Math.sin(t*31)*.05;while(s.n<14&&t>s.t0+.04+s.n*.125){s.n++;o.sting(f,7,c.x+rnd(-.3,.3),c.y+rnd(-.5,.5),1);W.fx.hit(c.x+rnd(-.3,.3),c.y+rnd(-.5,.5),s.d,.5);W.fx.hair(c.x,c.y,o.C.hair,3)}}}
    if(t>2.18&&!s.fin){s.fin=true;this.drop(Object.assign([0,0,'poop',.55,300-7*s.n,5,7.5,.6,1],{ult:1}));const p=this.p.find(q=>q.on);if(p){p.big=1;p.x=s.held?this.hold.x-s.d*.5:p.x;p.x=lerp(p.x,c.x,.7);p.y=Math.max(p.y,4.2);p.vy=-7;p.vx=0}}
    if(s.fin&&t>3.0){if(o.hold===this.hold)o.hold=null;this.hold=null;this.sup=null}}
  update(dt){const f=this.f,o=f.o,W=f.W;if(this.sup)this.runSuper(dt);
    const can=()=>W.live&&o.inv<=0&&!['down','up','ko'].includes(o.st);
    for(const b of this.b){if(!b.on)continue;b.t+=dt;const n=2;for(let k=0;k<n&&b.on;k++){b.x+=b.vx*dt/n;b.y+=b.vy*dt/n;
        if(o.body&&W.clash)for(const s of o.body){if(s.r<0)continue;if(Math.pow((b.x-s.x),2)+Math.pow((b.y-s.y),2)<Math.pow((s.r*.92),2)){b.on=false;W.fx.add('spark',b.x,b.y,.6,{l:.16,vx:-b.d*rnd(1,5),vy:rnd(-3,3),s0:.24,s1:.04,al:1});if(b.h&&can()){const od=f.dir,st=f.stop;f.dir=b.d;o.hitBy(f,b.h,b.x,b.y);f.dir=od;f.stop=st}break}}}
      if(b.y<.03){b.on=false;W.fx.dust(b.x,2,.5)}if(b.t>(b.h?.18:.5))b.on=false;b.m.visible=b.on;if(b.on){b.m.position.set(b.x-b.vx*.012,b.y-b.vy*.012,b.z);b.m.rotation.z=Math.atan2(b.vy,b.vx);b.m.scale.set(.85,.13,1)}}
    this.fl.forEach((q,i)=>{q.t+=dt;q.m.visible=q.t<.045;if(q.m.visible){f.r.world('m'+i,_J);const d=f.r.face;_a.set(1,0,0).applyQuaternion(f.r.b['m'+i].quaternion);q.m.position.set(_J.x+d*.26*q.s,_J.y,f.r.b['m'+i].position.z+.02);q.m.rotation.set(0,d<0?Math.PI:0,Math.atan2(_a.y,_a.x)+q.r);q.m.scale.setScalar(.72*q.s)}});
    // 탄피
    let n=0;for(const c of this.c){if(!c||c.t>2.4)continue;c.t+=dt;c.vy-=dt*13;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.a+=c.w*dt;if(c.y<.02&&c.vy<0){c.y=.02;if(c.vy<-1.2&&!c.s){c.s=1;Snd.play('shell',1)}c.vy*=-.38;c.vx*=.6;c.vz*=.6;c.w*=.5;if(Math.abs(c.vy)<.4){c.vy=0;c.w=0}}_M.makeRotationZ(c.a);const k=Math.min(1,(2.4-c.t)*3);_M.scale(_a.set(k,k,k));_M.setPosition(c.x,c.y,c.z);this.cm.setMatrixAt(n++,_M)}this.cm.count=n;if(n)this.cm.instanceMatrix.needsUpdate=true;
    // 새똥
    for(const p of this.p){p.t+=dt;if(p.on){p.vy-=dt*15;p.x+=p.vx*dt;p.y+=p.vy*dt;const S=p.big?2.6:1;p.m.visible=true;p.m.position.set(p.x,p.y,.15);p.m.scale.setScalar(S);let hit=false;
          if(can()&&!p.hd||p.big&&W.live)for(const s of o.body||[]){if(s.r<0)continue;if(Math.pow((p.x-s.x),2)+Math.pow((p.y-s.y),2)<Math.pow((s.r+.12*S),2)){hit=true;break}}
          if(hit){const od=f.dir,st=f.stop;f.dir=p.d;if(o.hold===this.hold&&this.hold){o.hold=null;this.hold=null}if(p.big){W.shake(.35);Snd.play('land',1.5);W.cheer(1)}o.hitBy(f,p.h,p.x,p.y);f.dir=od;f.stop=st;this.splat(p,p.y);p.big=0}
          else if(p.y<.08){if(p.big)W.shake(.3);const near=can()&&Math.abs(o.x-p.x)<.5*S&&o.y<.4;if(near){const od=f.dir;f.dir=p.d;o.hitBy(f,p.h,p.x,.3);f.dir=od;f.stop=0}this.splat(p,.08);p.big=0}}
      else if(p.s.visible){const k=p.t<.12?ease.o(p.t/.12):1;p.s.scale.setScalar((p.sz||1)*k);p.s.material.opacity=clamp((2.6-p.t)*1.6,0,1);if(p.t>2.6)p.s.visible=false}}}
}
const _M=new THREE.Matrix4;
/* ---------------- 기술 ---------------- */
// guns: [시작, 끝, 간격, 판정]  hov: 떠 있을 높이  bomb: 떨어뜨리는 시각
const PGN={
  j1:{d:.33,c:.16,sw:.05,tr:'tip',hits:[[.07,.17,'tip',.3,34,2.2,.5,.25,0],[.07,.17,'head',.34,34,2.2,.5,.25,0]],push:[[.04,2.2]],k:[K(.05,{nx:-.14,nk:-12,hd:4,hx:-.06,pit:4},'o'),K(.105,{nx:.34,nk:38,hd:-18,ns:1.16,hx:.14,pit:-9,jw:.8,wa:14,wb:14},'x'),K(.16,{nx:.34,nk:36,hd:-18,ns:1.16,hx:.14,pit:-9,jw:.2,wa:14,wb:14}),B0(.34)]},
  j2:{d:.4,c:.22,sw:.08,tr:'haR',hits:[[.12,.24,'haR',.44,42,2.8,.8,.3,0],[.12,.24,'faR',.4,42,2.8,.8,.3,0],[.12,.24,'chest',.55,42,2.8,.8,.3,0]],push:[[.07,2.8]],k:[K(.09,{wa:96,sw:18,wx:1.35,hY:24,rol:-8,nx:-.06,hx:-.04,wb:18},'o'),K(.17,{wa:84,sw:152,wx:1.6,hY:66,rol:10,hx:.18,pit:-6,nx:.04,wb:34},'x'),K(.24,{wa:56,sw:166,wx:1.5,hY:72,rol:10,hx:.16,pit:-6,wb:30},'o'),B0(.42)]},
  j3:{d:.62,c:.42,sw:.12,tr:'m0',hits:[],guns:[.16,.17,1,[0,0,'gun',.3,66,5.4,3.2,.45,0],2],push:[[.17,-2.4]],k:[K(.13,{gr:-.06,pit:-7,nx:-.05,hx:.1,hy:-.12,wa:22,wb:22},'o'),K(.2,{gr:.05,pit:13,hx:-.14,nk:-10,hd:10,wa:48,wb:48,sw:10,jw:1},'x'),K(.32,{pit:7,hx:-.08,wa:30,wb:30,jw:.4},'o'),B0(.64)]},
  h:{d:.98,c:9,sw:.16,tr:'m0',nt:1,voice:.5,hits:[],guns:[.2,.7,.062,[0,0,'gun',.3,21,1.5,.4,.26,0]],push:[[.18,-.7]],k:[K(.15,{hy:-.16,hx:.04,pit:-5,wa:12,wb:12,nk:-4,nx:-.05},'o'),K(.22,{hy:-.18,hx:-.03,pit:-2,wa:20,wb:20,nk:-6,nx:-.06,jw:.7}),K(.72,{hy:-.18,hx:-.09,pit:0,wa:24,wb:24,nk:-6,nx:-.06,jw:.9}),B0(.98)]},
  up:{d:.78,c:9,sw:.14,tr:'haR',voice:.8,gust:.2,hits:[[.18,.4,'haR',.5,112,3,7.4,.5,1],[.18,.4,'haL',.5,112,3,7.4,.5,1],[.18,.4,'chest',.7,112,3,7.4,.5,1],[.18,.4,'head',.45,112,3,7.4,.5,1]],push:[[.13,3.6]],k:[K(.15,{hy:-.34,wa:2,wb:2,pit:-8,nk:16,hx:-.04},'o'),K(.27,{hy:.22,wa:158,wb:158,sw:46,wx:1.55,pit:22,nk:-14,hd:-24,hx:.16,jw:1.1,tl:16},'x'),K(.4,{hy:.12,wa:150,wb:150,sw:44,wx:1.5,pit:19,nk:-10,hd:-20,hx:.12,jw:.6,tl:14},'o'),K(.58,{wa:52,wb:52,sw:20,wx:1.2,pit:4}),B0(.8)]},
  air:{d:.68,c:9,sw:.1,tr:'ftR',hits:[[.12,.6,'ftR',.44,96,4,-2,.45,1],[.12,.6,'ftL',.44,96,4,-2,.45,1],[.12,.6,'hips',.52,96,4,-2,.45,1]],k:[K(.12,{wa:140,wb:140,sw:30,wx:1.4,cu:.9,pit:14}),K(.22,{wa:118,wb:118,sw:12,wx:1.45,cu:0,ax:.2,pit:30,nk:18,jw:1},'x'),K(.6,{wa:126,wb:126,sw:12,wx:1.45,cu:0,ax:.2,pit:28,nk:18}),B0(.7)]},
  sp:{d:2.0,c:9,cost:34,sw:.12,tr:'t2',nt:1,voice:1.2,hits:[],hov:[.2,1.62,2.75],bomb:[.78,.96,1.14],bh:[0,0,'poop',.4,50,1.4,3.4,.5,0],k:[K(.18,{hy:-.4,wa:120,wb:120,sw:30,wx:1.3,pit:6},'o'),K(.32,{wf:1.1,cu:1,pit:-2,plant:0,nk:6},'x'),K(.72,{wf:1,cu:1,pit:-10,plant:0,nk:30,hd:22}),K(1.2,{wf:1,cu:1,pit:-7,plant:0,nk:34,hd:26,tl:-16}),K(1.6,{wf:.9,cu:.5,pit:8,plant:0}),B0(2.0)]},
  su:{d:3.55,c:9,cost:100,sw:.4,voice:2,nt:1,hits:[],armor:[0,3.3],hov:[.3,3.05,1.75],barrage:.55,k:[K(.26,{hy:-.42,wa:130,wb:130,sw:34,wx:1.4,pit:8,nk:-10},'o'),K(.5,{wf:1.15,cu:1,plant:0,pit:-4,gp:-10,jw:1},'x'),K(2.7,{wf:1.05,cu:1,plant:0,pit:-2,gp:-13,jw:1.1}),K(3.05,{wf:.9,cu:.8,plant:0,pit:10,hd:-16,jw:.6}),B0(3.55)]},
};
// 아래 + 약공격: 모이 쪼기. 발밑을 두 번 쪼고 세 번째에 부리로 퍼 올린다
PGN.jd={d:.64,c:.46,sw:.05,tr:'tip',ns:1,hits:[[.08,.15,26,1.2,.4,0],[.2,.27,26,1.2,.4,0],[.34,.46,46,2.6,6.4,1]].flatMap(([a,b,q,kx,ky,kd])=>[['tip',.38],['head',.42]].map(([n,z])=>[a,b,n,z,q,kx,ky,.32,kd])),push:[[.04,2.6],[.16,2],[.28,2.4]],k:[K(.05,{nk:-10,hd:8,hy:-.12,nx:-.1},'o'),K(.1,{nk:74,hd:26,nx:.34,ns:1.2,pit:-20,hx:.16,hy:-.2,tl:26,jw:.9,wa:22,wb:22},'x'),K(.165,{nk:24,hd:6,nx:.08,pit:-10,hx:.1,hy:-.16,tl:18,jw:.2},'o'),K(.22,{nk:76,hd:26,nx:.36,ns:1.2,pit:-20,hx:.18,hy:-.2,tl:26,jw:.9,wa:22,wb:22},'x'),K(.31,{nk:66,hd:30,nx:.2,pit:-18,hx:.12,hy:-.3,tl:24,jw:.1,wa:16,wb:16},'o'),K(.4,{nk:-22,hd:-34,nx:.3,ns:1.22,pit:20,hx:.2,hy:.1,tl:8,jw:1,wa:62,wb:62,sw:24},'x'),B0(.66)]};
function pigeonPose(T,f,dt){const t=f.t,st=f.st,r=f.r,B=PGB,w=f.vx*r.want,ar=f.ars;
  if(st=='atk'){const m=f.mv,d=f.dir,o=f.o,c=o.center();
    if(m.guns){const [a,b,g,h,both]=m.guns,my=f.y+r.b.guR.position.y+.16,q=clamp(Math.atan2(c.y-my,Math.max(1,Math.abs(c.x-f.x)-.5))/D2R,-26,34);T.gp=lerp(T.gp,q,clamp(t/a,0,1));while(f.t>=a+f.gn*g&&(both?f.gn<1:f.t<b+.03&&a+f.gn*g<b)){if(both){ar.fire(0,h,.4,1.3);ar.fire(1,null,.4,1.2);f.vx-=d*1.6}else ar.fire(f.gn%2,h,1.7);f.gn++}T.pit+=Math.sin(r.time*70)*(t>a&&t<b?1.1:0)}
    if(m.gust&&t>m.gust&&!f.gs){f.gs=true;Snd.play('flap',1.6);Snd.play('gust',.8);f.W.fx.dust(f.x+d*.5,12,1.3);for(let i=0;i<8;i++)f.W.fx.add('hair',f.x+d*rnd(.2,.9),f.y+rnd(.6,1.5),rnd(.1,.7),{l:rnd(.8,1.5),vx:d*rnd(-1,3),vy:rnd(2,5.5),g:4,d:1.8,s0:rnd(.1,.2),s1:.08,w:rnd(-8,8)})}
    if(m.hov){const [a,b,y0]=m.hov,y=y0+(m.bomb&&o.C.tall?.95:0);if(t>a&&t<b){f.air=true;const q=clamp((y-f.y)*5.5,-6,8.5);f.vy+=(q-f.vy)*Math.min(1,dt*12)+0;f.vy+=dt*19;
        if(m.bomb){const tx=t<1.2?clamp(o.x+r.face*.45,-5.4,5.4):clamp(o.x-d*2.6,-5.4,5.4);f.vx+=(clamp((tx-f.x)*6,-9,9)-f.vx)*Math.min(1,dt*10)}else f.vx+=(clamp((o.x-d*2.9-f.x)*2.5,-2.5,2.5)-f.vx)*Math.min(1,dt*6)}}
    if(m.bomb)while(f.gn<3&&t>=m.bomb[f.gn]){ar.drop(m.bh);f.gn++;r.s.kick('tl',160);r.s.kick('hy',2)}
    if(m.barrage&&t>.3&&t<2.95){const my=f.y+r.b.guR.position.y+.16,q=clamp(Math.atan2(c.y-.12-my,Math.max(.7,Math.abs(c.x-f.x)-.5))/D2R,-55,20);T.gp=q;T.hd=lerp(T.hd,q*.5,.6)}
    if(m.barrage&&t>m.barrage&&!f.gs){f.gs=true;ar.super()}
  }else{f.gn=0;f.gs=false;
    if(st=='guard')Object.assign(T,{hy:-.2,hx:-.08,wa:74,wb:62,sw:128,wx:1.25,nk:-14,nx:-.12,hd:14,pit:3,gr:.05});
    else if(st=='idle'){T.pit=-w*1.6;T.hY=43;T.hL=3;T.cL=9;T.wa=Math.max(0,Math.abs(w)-3)*8;T.wb=T.wa;if(f.ctl.y<-.4&&f.W.live)Object.assign(T,{hy:-.36,nx:-.1,nk:8});const p=(r.time*.23+f.i*.37)%1;if(Math.abs(w)<.3&&p>.93){T.wa=T.wb=26;T.rol=Math.sin(r.time*40)*2.5}}
    else{for(const k in B)if(!(k in PGF)&&k[0]!='h')T[k]=B[k];Object.assign(T,{hx:0,hy:0,hL:3,hY:43});
      if(st=='jump')Object.assign(T,{plant:0,cu:.85,wf:f.vy>-1?1.05:.55,pit:f.vy>0?12:-6,nk:4,tl:f.vy>0?-8:14});
      else if(st=='hit')Object.assign(T,f.hs>0?{nk:-62,nx:-.3,hd:-44,jw:1.2,pit:24,hx:-.24,wa:88,wb:64,sw:24,wx:1.25,rol:-10}:{nk:58,nx:.12,hd:34,jw:1.2,pit:-24,hx:-.26,hy:-.28,wa:56,wb:78,sw:16,wx:1.2,rol:8});
      else if(st=='block')Object.assign(T,{hy:-.24,hx:-.18,wa:80,wb:66,sw:134,wx:1.25,nk:-18,nx:-.15,hd:18,pit:6});
      else if(st=='fall'){const q=clamp(.35+t/.4,0,1);Object.assign(T,{plant:0,cu:.4,pit:lerp(20,68,q),rol:lerp(0,-18,q),nk:-24,hd:-18,jw:1.1,wa:92+Math.sin(t*26)*26,wb:92-Math.sin(t*26)*26,sw:30,wx:1.35})}
      else if(st=='trap'){const q=t*7;Object.assign(T,{plant:0,cu:.5,pit:Math.sin(q*.6)*18+8,rol:Math.sin(q*.5)*18,nk:Math.sin(q)*24,ny:Math.sin(q*.8)*24,hd:Math.sin(q*1.3)*16,jw:1,wf:.9})}
      else if(st=='down'||st=='ko')Object.assign(T,PGD,{wa:PGD.wa+Math.sin(t*13)*7*Math.exp(-t*2)});
      else if(st=='up'){const e=ease.io(clamp(t/.72,0,1));for(const k in PGD)T[k]=lerp(PGD[k],B[k],e);T.wf=Math.sin(e*Math.PI)*.9;T.plant=e>.4?1:0}
      else if(st=='win'){const q=t%3.2;if(q<1.7){Object.assign(T,{pit:14,hy:.03,gp:46,nk:-8,hd:-12,wa:36,wb:36,sw:10,jw:.8});const n=Math.floor((q-.35)/.085);if(q>.35&&n!=f.wn&&n<12){f.wn=n;ar.fire(n%2,null,2,.6)}}else Object.assign(T,{nk:12+Math.sin(t*9)*18,nx:Math.sin(t*9)*.09,wa:20+Math.sin(t*9)*12,wb:20-Math.sin(t*9)*12,hY:43+Math.sin(t*3)*16,jw:.5+.5*Math.sin(t*9)});if(q>1.72&&q<1.8&&!f.co){f.co=1;Snd.play('coo',1.4)}if(q<1)f.co=0}}}
  const fl=r.s.x.wf>.5&&Math.sin(r.fph)<-.9;if(fl&&!f.fw){Snd.play('flap',.55)}f.fw=fl}
const PGD={dn:.62,pit:82,rol:-12,nk:-10,hd:-24,jw:.8,cu:.55,plant:0,wa:66,wb:58,sw:36,wx:1.25,tl:10};
const PIGN={S:610,ox:560,oy:1232,yaw0:20,base:PGB,ankle:(1232-1120)/610,beak:[(1000-560)/610,(1232-185)/610,0],
  geo:S=>[makeGeo(ASSETS.pigeon,560,1232,S),makeGeo(ASSETS.pwing,560,1232,S),makeGeo(ASSETS.pwing,560,1232,S,true),makeGeo(ASSETS.pgun,560,1232,S),makeGeo(ASSETS.pgun,560,1232,S,true),makeGeo(ASSETS.pleg,560,1232,S),makeGeo(ASSETS.pleg,560,1232,S,true)],bones:()=>ASSETS.pigeon.bones,
  mat:{shininess:34,specular:0x22242a,rim:.22,eyes:{w:1764,h:1160,at:[[849,100,30,27,50]]}}};
