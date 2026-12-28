// 공룡: 네 발로 걷는 선수의 리그, 미용 가위, 기술
'use strict';
/* ---------------- 네발 리그 ---------------- */
// PIGB의 채널을 함께 가져서 공용 전투 로직(피격 충격, 이동 기울기)이 그대로 먹힌다
const DINB={...PIGB,hx:0,hy:0,hL:3,cL:9,nL:3,cS:0,nY:44,pit:3,rol:0,nk:14,nm:4,ny:0,hd:2,jw:.5,ns:1,ax:0,ay:0,bx:0,by:0,cu:0,dn:0,tl:0,so:.12,sa:0,sz:1,ts:0};
const DF={pit:12,rol:11,nk:13,nm:12,ny:12,hd:15,jw:22,ns:20,ax:19,ay:19,bx:19,by:19,cu:13,dn:12,tl:8,so:34,sa:20,sz:14,ts:16};
const LEG4=[['uaR','faR','haR','ax','ay'],['uaL','faL','haL','bx','by'],['thR','shR','ftR'],['thL','shL','ftL']];
class QuadRig extends Rig{
  constructor(tex,C){super();this.C=C;const S=C.S;this.build(C.geo(S),C.bones(),charMat(tex,C.mat),C.ox,C.oy,S);
    this.s=new Springs(Object.keys(C.base),C.base,k=>DF[k]||PF[k[0]]);this.t={...C.base};const r=this.rest;
    const d=(a,b)=>({d:r[b].clone().sub(r[a]).normalize(),l:r[b].distanceTo(r[a])});
    this.L=LEG4.map(([a,b,c],i)=>({u:d(a,b),f:d(b,c),off:r[a].clone().sub(r[i<2?'chest':'hips']),f0:r[c]}));
    this.fe=LEG4.map(()=>({x:0,st:1,fx:0}));this.j={belly:new Jiggle(13,.14,.16)};this.lag=new Jiggle(7.5,.3,.55);this.wag=new Jiggle(8,.28,.5);
    this.Q={h:new Qn,c:new Qn,n:new Qn};this.nq=[0,1,2,3].map(()=>new Qn);this.air=false;this.vx=0;this.runPh=0;this.aim=0;
    this.b.tip=new THREE.Object3D;this.g.add(this.b.tip);this.prop=new Scissors;this.g.add(this.prop.g)}
  jolt(dir,p){this.j.belly.v.set(dir*2*p,rnd(.4,1.6)*p,0);this.lag.v.set(dir*3*p,0,0)}
  mouth(out){out.set(...this.C.mouth).sub(this.rest.head).applyQuaternion(this.Q.n).add(this.b.head.position);out.x=out.x*this.face+this.g.position.x;out.y+=this.g.position.y;return out}
  flip(){const f=this.fe;[f[0],f[1]]=[f[1],f[0]];[f[2],f[3]]=[f[3],f[2]]}
  resetFeet(){this.fe.forEach((f,i)=>{f.x=this.g.position.x+this.face*this.L[i].f0.x;f.st=1})}
  update(dt,mul=1){
    this.time+=dt;const C=this.C,Y0=C.yaw0,ab=this.turnStep(dt,9),s=this.s;s.step(this.t,dt,mul);const x=s.x,B=this.b,R=this.rest,Q=this.Q,tm=this.time;
    const down=clamp(x.dn/.5,0,1),live=1-down,br=Math.sin(tm*2.1),run=Math.abs(this.vx)>3.4&&!this.air&&x.plant>.6;
    if(run)this.runPh+=dt*Math.abs(this.vx)*2.5;
    const pit=x.pit-(x.cL-9)*.2,rear=clamp((pit-8)/12,0,1),yaw=x.hY*ab-Y0+(45-43)*ab;
    // 발 디딤: 대각선 순서로 한 발씩 옮긴다
    const up=this.fe.filter(f=>f.st<1).length;let nUp=up;
    const FT=this.fe.map((f,i)=>{const L=this.L[i],k=LEG4[i],ox=k[3]?x[k[3]]:0,oy=k[4]?x[k[4]]:0,rx=L.f0.x*Math.cos((yaw)*D2R)+L.f0.z*Math.sin(yaw*D2R),rz=L.f0.z*Math.cos(yaw*D2R)-L.f0.x*Math.sin(yaw*D2R);
      const ideal=this.g.position.x+this.face*(rx+x.hx*.5+(i<2?.95:-.75)*down+ox);let wx,wy=0;
      if(run){const ph=this.runPh+[0,2.5,3.6,.6][i];wx=this.g.position.x+this.face*(rx+Math.cos(ph)*.42);wy=Math.max(0,Math.sin(ph))*.36;f.x=wx;f.st=1;const dn=Math.sin(ph)<0;if(dn&&!f.dn&&this.onStep&&i<2)this.onStep(wx,1);f.dn=dn}
      else{if(f.st>=1&&x.plant>.6&&!this.air){const o=this.fe[i^1],off=Math.abs(ideal+this.vx*.12-f.x);if(off>.2&&o.st>=1&&nUp<2||off>.6){f.st=0;f.fx=f.x;nUp++}}
        if(f.st<1){f.st=Math.min(1,f.st+dt/(.25-.07*Math.min(1,Math.abs(this.vx)/2)));f.x=lerp(f.fx,ideal+this.vx*.14,ease.io(f.st));wy=Math.sin(Math.PI*f.st)*.2;if(f.st>=1&&this.onStep&&x.plant>.6)this.onStep(f.x,i<2?.7:.4)}wx=f.x}
      if(this.air||x.plant<.5)f.x=ideal;return{x:(wx-this.g.position.x)*this.face,y:wy+oy,z:rz,oy,ox,wy}});
    // 몸통
    rotQ(Q.h,yaw+Math.sin(tm*1.1)*1.3*live,-pit,(x.rol+x.cS*.3));const H=B.hips;
    const bob=run?Math.abs(Math.sin(this.runPh))*.1:Math.sin(tm*2.1)*.012*live;
    H.position.copy(R.hips);H.position.x+=x.hx;H.position.y+=x.hy*.55-x.dn-.06*live+bob;H.quaternion.copy(Q.h);
    Q.c.copy(Q.h).multiply(_q.setFromAxisAngle(Z,(br*.5*live-(run?Math.sin(this.runPh)*3:0))*D2R));
    B.chest.position.copy(H.position).add(_a.copy(R.chest).sub(R.hips).applyQuaternion(Q.h));B.chest.quaternion.copy(Q.c);
    // 목: 마디마다 조금씩 늦게 따라온다
    const cw=_w.copy(B.chest.position);cw.x=cw.x*this.face+this.g.position.x;cw.y+=this.g.position.y;const lg=this.lag.step(cw,dt),lgx=clamp(lg.x*this.face*52,-24,24),lgy=clamp(lg.y*40,-16,16);
    const nk=x.nk+(x.nL-3)*.55+(x.cL-9)*.3+lgx+lgy-this.aim,ny=x.ny+(x.nY-44)*.35,W=[.34,.3,.22,.14],bs=[1,.6,-.7,-1];let par='chest',pq=Q.c,ac=0,an=0;
    for(let i=0;i<4;i++){const n='n'+(i+1),wv=Math.sin(tm*1.45-i*.75)*1.5*live;ac+=nk*W[i]+x.nm*bs[i]+wv;an+=ny*W[i];const q=this.nq[i];rotQ(q,yaw+an+Math.sin(tm*.9-i*.6)*2*live,ac-pit*.35,x.rol*.35);
      B[n].position.copy(B[par].position).add(_a.copy(R[n]).sub(R[par]).multiplyScalar(i?x.ns:1).applyQuaternion(pq));B[n].quaternion.copy(q);par=n;pq=q}
    B.head.position.copy(B.n4.position).add(_a.copy(R.head).sub(R.n4).applyQuaternion(pq));rotQ(Q.n,yaw+an*1.15,x.hd+ac*.3-br*.8*live,x.rol*.3);B.head.quaternion.copy(Q.n);
    B.jaw.position.copy(B.head.position).add(_a.copy(R.jaw).sub(R.head).applyQuaternion(Q.n));B.jaw.quaternion.copy(Q.n).multiply(_q.setFromAxisAngle(Z,(1-(this.prop.g.visible?Math.min(clamp(x.jw,0,1),.34+Math.max(0,x.so-.3)*.2):clamp(x.jw,-.05,1.35)))*C.jaw*D2R));
    // 다리
    LEG4.forEach(([a,b,c],i)=>{const L=this.L[i],pb=i<2?B.chest:B.hips,qb=i<2?Q.c:Q.h,F=FT[i];_S.copy(pb.position).add(_a.copy(L.off).applyQuaternion(qb));const T=_T;
      const ank=C.ankle[i],fr=this.air?1:Math.max(1-clamp(x.plant,0,1),i<2?rear:0);
      T.set(F.x,F.y+ank,F.z);
      if(fr>0){_P.copy(L.f0).sub(R[i<2?'chest':'hips']).sub(L.off);const cu=Math.max(x.cu,.12*fr);_P.multiplyScalar(1-cu*.42);_P.x+=(i<2?.35:-.2)*cu;const pd=x.cu>.3?Math.sin(tm*11+i*1.7)*.09:0;_P.x+=pd;_P.applyQuaternion(qb).add(_S);_P.x+=F.ox;_P.y+=F.oy;T.lerp(_P,fr)}
      T.y=Math.max(T.y,ank-.02-this.g.position.y);
      _P.set(i<2?-1:1,.1,i%2?-.25:.25);this.limb(_S,T,L.u,L.f,_P,B[a],B[b],B[c],qb,1.14);
      const lift=F.wy*90;rotQ(_q2,yaw,lift*.5,0);B[c].quaternion.copy(B[b].quaternion).slerp(_q2,1-fr*.8)});
    // 배와 꼬리
    {const w=_w.copy(_c.copy(R.belly).sub(R.chest).applyQuaternion(Q.c).add(B.chest.position));w.x=w.x*this.face+this.g.position.x;w.y+=this.g.position.y;const o=this.j.belly.step(w,dt);B.belly.position.copy(_c.copy(R.belly).sub(R.chest).applyQuaternion(Q.c).add(B.chest.position));B.belly.position.x+=o.x*this.face;B.belly.position.y+=o.y;B.belly.quaternion.copy(Q.c)}
    {_w.copy(H.position);_w.x=_w.x*this.face+this.g.position.x;_w.y+=this.g.position.y;const o=this.wag.step(_w,dt),uy=clamp(-o.y*60,-26,30),ux=clamp(-o.x*this.face*34,-24,24);let p='hips';_q2.copy(Q.h);
      ['t1','t2','t3'].forEach((n,i)=>{B[n].position.copy(B[p].position).add(_a.copy(R[n]).sub(R[p]).multiplyScalar(1+x.ts).applyQuaternion(_q2));_q2.multiply(_q.setFromAxisAngle(Y,(Math.sin(tm*1.9-i*.9)*(6+Math.min(8,Math.abs(this.vx)*3))+ux)*D2R)).multiply(_q.setFromAxisAngle(Z,(Math.sin(tm*1.5-i*.8)*3+uy*.5-x.tl*.4-(i?0:pit*.5))*D2R));B[n].quaternion.copy(_q2);p=n})}
    // 입에 문 가위
    // 축 바로 뒤 손잡이를 이빨로 문다. 비스듬히 눕혀 고리가 양 볼 옆에 놓이고, 벌릴수록 날이 앞을 보게 선다
    {const P=this.prop,so=clamp(x.so,0,1.2)*.62;P.open(so);const q=_q.setFromAxisAngle(Z,(C.gtilt+x.sa*.55)*D2R);P.g.quaternion.copy(Q.n).multiply(_q2.setFromAxisAngle(Y,C.gyaw*D2R)).multiply(q).multiply(_q2.setFromAxisAngle(X,-(C.groll-so*16)*D2R));
      P.g.position.set(C.gbite*C.gs*x.sz,0,0).applyQuaternion(P.g.quaternion).add(_a.set(...C.grip).sub(R.head).applyQuaternion(Q.n)).add(B.head.position);P.g.scale.setScalar(C.gs*x.sz);
      if(P.g.visible)B.tip.position.set(.5,0,0).multiplyScalar(C.gs*x.sz).applyQuaternion(P.g.quaternion).add(P.g.position);else B.tip.position.copy(P.g.position)}
    this.blinkT-=dt;if(this.blinkT<-.18)this.blinkT=rnd(1.6,4.5);const bl=this.blinkT<0?1-Math.abs(this.blinkT+.09)/.09:0;this.un.uBlink.value=Math.max(bl,this.shut||0);
  }
}
QuadRig.prototype.limb=BipedRig.prototype.limb;
/* ---------------- 미용 가위 ---------------- */
const SC={};
function scissorParts(){if(SC.g)return SC;
  // 광택은 그려 만든 반사 그림(matcap)으로: 거울처럼 닦인 강철과 로즈골드
  const mc=(a,b,c,d)=>texCanvas(128,128,g=>{const q=g.createLinearGradient(0,0,30,128);q.addColorStop(0,'#fff');q.addColorStop(.22,a);q.addColorStop(.42,b);q.addColorStop(.52,c);q.addColorStop(.62,'#fff');q.addColorStop(.72,a);q.addColorStop(1,d);g.fillStyle=q;g.fillRect(0,0,128,128);const h=g.createRadialGradient(44,34,2,44,34,38);h.addColorStop(0,'rgba(255,255,255,.95)');h.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=h;g.fillRect(0,0,128,128)});
  SC.steel=new THREE.MeshMatcapMaterial({matcap:mc('#c9d3da','#8a98a3','#3f4a54','#59646e')});SC.gold=new THREE.MeshMatcapMaterial({matcap:mc('#f2c4a6','#c98463','#6d3826','#8b4c37')});SC.dark=new THREE.MeshMatcapMaterial({matcap:mc('#5a5f66','#2c3036','#101215','#1d2024')});
  const ext=(pts,z,dep)=>{const s=new THREE.Shape;pts.forEach((p,i)=>p.length==2?(i?s.lineTo(...p):s.moveTo(...p)):s.quadraticCurveTo(...p));const g=new THREE.ExtrudeGeometry(s,{depth:dep,bevelEnabled:true,bevelThickness:.006,bevelSize:.007,bevelSegments:3,curveSegments:14});g.translate(0,0,z);return g};
  // 날: 길고 날렵한 단발용. 손잡이 쪽으로 휘어 고리에 이어진다
  SC.blade=ext([[-.06,-.034],[0,-.036],[.30,-.022,.665,.004],[.672,.009],[.35,.052,.06,.046],[-.02,.044,-.09,.012],[-.20,-.03,-.34,-.075],[-.352,-.098],[-.2,-.07,-.06,-.034]],0,.012);
  SC.edge=ext([[.05,-.024],[.32,-.014,.62,.004],[.33,.008,.05,.0]],.017,.004);
  SC.ring=new THREE.TorusGeometry(.086,.019,14,40);SC.pad=new THREE.TorusGeometry(.069,.013,10,36);
  SC.screw=new THREE.CylinderGeometry(.03,.034,.05,24);SC.screw.rotateX(Math.PI/2);SC.slot=new THREE.BoxGeometry(.04,.007,.004);
  SC.tang=ext([[0,-.012],[-.05,-.022,-.1,-.052],[-.108,-.04],[-.05,.002,0,.012]],0,.01);SC.g=1;return SC}
class Scissors{
  constructor(){const S=scissorParts();this.g=new THREE.Group;const half=s=>{const h=new THREE.Group,m=(g,mt,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,mt);q.position.set(x,y,z);q.castShadow=true;h.add(q);return q};m(S.blade,S.steel);m(S.edge,S.steel);const r=m(S.ring,S.gold,-.425,-.118,.006);r.scale.set(1.14,.94,1);m(S.pad,S.dark,-.425,-.118,.006).scale.set(1.14,.94,1);if(s>0)m(S.tang,S.gold,-.505,-.15,0);h.scale.y=s;h.position.z=s*.013-.006;this.g.add(h);return h};
    this.a=half(1);this.b=half(-1);const k=new THREE.Mesh(S.screw,S.gold);k.position.z=.012;this.g.add(k);const l=new THREE.Mesh(S.slot,S.dark);l.position.z=.038;l.rotation.z=.6;this.g.add(l);this.open(.1)}
  open(v){this.o=v;const a=v*.62;this.a.rotation.z=a;this.b.rotation.z=-a}
}
/* 던진 가위: 회전하며 날아가고, 부메랑처럼 입으로 돌아온다 */
class Shears{
  constructor(f){this.f=f;this.on=false;this.p=new Scissors;this.p.g.visible=false;f.W.scene.add(this.p.g);this.tr=new Trail(f.W.scene,0xdfeef8)}
  dispose(){this.stop();this.f.W.scene.remove(this.p.g);this.f.W.scene.remove(this.tr.m);this.tr.geo.dispose()}
  stop(){this.on=false;this.p.g.visible=false;this.tr.m.visible=false;this.tr.h=[];this.f.r.prop.g.visible=true}
  start(){const f=this.f;f.r.world('tip',_J);this.on=true;this.x=_J.x;this.y=_J.y;this.d=f.dir;this.t=0;this.back=false;this.h1=this.h2=false;this.vx=11.5*this.d;this.vy=0;this.rot=0;this.sn=0;f.r.prop.g.visible=false;Snd.play('snip',1.2);Snd.play('swing',1.4)}
  update(dt){const f=this.f,W=f.W;if(!this.on){return}const o=f.o,c=o.center();this.t+=dt;this.rot-=dt*21*this.d;
    if(!this.back){this.vx-=this.d*dt*18.5;this.vy=clamp((c.y-this.y)*7,-5,5);if(this.vx*this.d<1.2||Math.abs(this.x)>6.6){this.back=true;this.bt=0;Snd.play('swing',1)}}
    else{this.bt+=dt;f.r.mouth(_J);const dx=_J.x-this.x,dy=_J.y-this.y,l=Math.hypot(dx,dy)||1,v=Math.min(17,2+this.bt*30);this.vx=dx/l*v;this.vy=dy/l*v+(l>2?1.2:0);if(l<.45||this.bt>1.6){this.stop();Snd.play('block',.5);Snd.play('snip',.8);f.r.s.kick('nk',-190);f.r.s.kick('so',9);return}}
    this.x+=this.vx*dt;this.y+=this.vy*dt;this.sn-=dt;if(this.sn<0){this.sn=.15;Snd.play('snip',.45)}
    const g=this.p.g;g.visible=true;g.position.set(this.x,this.y,.42);g.rotation.set(.18,0,this.rot);g.scale.setScalar(f.r.C.gs*1.22);this.p.open(.35+.35*Math.sin(this.t*34));this.tr.update(g.position,true,.42,dt);
    const key=this.back?'h2':'h1';if(!this[key]&&W.live&&o.inv<=0&&!['down','up','ko'].includes(o.st))for(const h of o.hurt())if(Math.hypot(h.x-this.x,h.y-this.y)<h.r*.9+.46){this[key]=true;const s=f.stop,od=f.dir,b=this.back;f.dir=Math.sign(this.vx)||this.d;const blk=o.guarding;
        o.hitBy(f,[0,0,'shears',.4,b?85:95,b?3.2:2.4,b?4.6:1.6,.5,b?1:0],this.x,this.y);f.dir=od;f.stop=s;W.fx.slash(this.x,this.y,1.5);if(!blk)W.fx.hair(this.x,this.y,o.C.hair,14);if(!b&&blk){this.back=true;this.bt=0}break}
  }
}
/* 초필살: 거대 가위로 전신 이발 */
class Barber{
  constructor(f){this.f=f;this.on=false;this.p=new Scissors;this.p.g.visible=false;f.W.scene.add(this.p.g);this.hold={x:0,y:0}}
  dispose(){this.stop();this.f.W.scene.remove(this.p.g)}
  stop(){this.on=false;this.p.g.visible=false;this.f.r.prop.g.visible=true}
  start(){const f=this.f;if(f.sci.on)f.sci.stop();f.r.world('tip',_J);this.on=true;this.t=0;this.wt=0;this.d=f.dir;this.n=0;this.held=false;this.fin=false;this.x=_J.x;this.y=_J.y;this.s=f.r.C.gs;this.a=1;this.o=.2;this.miss=false;f.r.prop.g.visible=false;Snd.play('swing',1.8);Snd.play('snip',1.4)}
  update(dt){if(!this.on)return;const f=this.f,o=f.o,W=f.W,d=this.d,t0=this.t;this.t+=dt;const t=this.t,g=this.p.g,cr=v=>t0<v&&t>=v,CUT=8,T0=.95,DT=.17,END=T0+CUT*DT+.42;
    if(!W.live&&!this.fin){this.held&&(o.hold=null);this.stop();return}
    const c=o.center();
    // 잡기: 넘어져 있거나 피하는 중이면 머리 위에서 따라다니며 기다렸다가 잡는다. 막을 수 없다
    if(t0<.62&&t>=.62&&!this.held){if((['down','up','ko','fall'].includes(o.st)||o.inv>0)&&(this.wt=(this.wt||0)+dt)<2.2)this.t=.619;else if(o.st=='ko')this.miss=true;else{this.held=true;this.hx=clamp(o.x,-3.6,3.6);this.hold={x:this.hx,y:1.62};o.trap(this.hold)}}
    if(this.held&&!this.fin&&o.hold!==this.hold){this.held=false;this.miss=true}
    const tx=this.held?this.hold.x:c.x,ty=this.held?this.hold.y+.05:c.y,G=f.r.C.gs*3.1;let X,Y,A,O,S=G;
    if(t<.62){const q=ease.o(t/.62);X=lerp(this.x,tx-d*1.2,q*q);Y=this.y+Math.sin(q*Math.PI*.62)*1.7;A=t*-15;S=lerp(f.r.C.gs,G,ease.io(clamp(t/.6,0,1)));O=.4}
    else{const i=clamp(Math.floor((t-T0)/DT),-1,CUT),u=clamp((t-T0)/DT-i,0,1),an=[0,.55,-.5,.95,-.85,.25,-.25,.7,0][Math.max(0,i)]||0;const last=t>T0+CUT*DT;
      A=last?0:an;O=last?lerp(.2,1.25,ease.o(clamp((t-T0-CUT*DT)/.24,0,1))):t<T0?lerp(.3,.95,(t-.62)/(T0-.62)):.95*(u<.5?1-ease.i(u*2)*1:ease.o(u*2-1));if(t>=END)O=lerp(1.25,0,clamp((t-END)/.05,0,1));
      const back=last&&t<END?ease.io(clamp((t-T0-CUT*DT)/.4,0,1))*.35:0,R=1.15+back;X=tx-d*Math.cos(A)*R;Y=ty-Math.sin(A)*R;
      if(this.held&&t<T0+CUT*DT&&i>this.n-1&&u>.42){this.n=i+1;o.sting(f,12,tx+rnd(-.2,.2),ty+rnd(-.4,.4),1);W.fx.hair(tx,ty+rnd(-.2,.6),o.C.hair,16);W.fx.slash(tx,ty+rnd(-.5,.5),1.9,A*d);Snd.play('snip',1.5)}else if(this.miss&&i>this.n-1&&u>.42){this.n=i+1;Snd.play('snip',.9)}}
    this.A=this.A===undefined||t<.63?A:this.A+(A-this.A)*Math.min(1,dt*26);this.X=t<.63?X:this.X+(X-this.X)*Math.min(1,dt*24);this.Y=t<.63?Y:this.Y+(Y-this.Y)*Math.min(1,dt*24);
    if(cr(END+.03)&&!this.fin){this.fin=true;Snd.play('snip',2.4);Snd.play('super',.7);W.fx.slash(tx,ty,3.4,0);W.shake(.34);if(this.held){const od=f.dir;f.dir=d;this.held=false;W.fx.hair(tx,ty+.4,o.C.hair,40);o.hitBy(f,Object.assign([0,0,'shears',.5,224,8.5,8.5,.6,1],{ult:1}),tx-d*.2,ty);f.dir=od;f.stop=0;o.wig(true);W.cheer(1)}}
    const fade=clamp((t-END-.3)/.35,0,1);if(this.fin)O=0;g.visible=true;g.position.set(this.X,this.Y,.95);g.rotation.set(0,d<0?Math.PI:0,this.A);g.scale.setScalar(S*(1-fade)+.001);this.p.open(Math.max(0,O));
    if(t>END+.65)this.stop()}
}
/* 궁극기를 맞으면 얻는 바가지 머리 */
let WIG;function makeWig(){if(!WIG){const t=texCanvas(256,128,g=>{g.fillStyle='#2a1a12';g.fillRect(0,0,256,128);for(let i=0;i<900;i++){g.strokeStyle=['#4a2f20','#22140d','#6b452d','#38231a'][i%4];g.lineWidth=rnd(.5,1.3);const x=rnd(0,256);g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+rnd(-4,4),64,x+rnd(-6,6),128);g.stroke()}const q=g.createLinearGradient(0,26,0,62);q.addColorStop(0,'rgba(255,215,170,0)');q.addColorStop(.5,'rgba(255,215,170,.16)');q.addColorStop(1,'rgba(255,215,170,0)');g.fillStyle=q;g.fillRect(0,26,256,36)});
    const g=new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI*.6),P=g.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i),a=Math.atan2(P.getZ(i),P.getX(i));if(y<.1){const r=1.07+Math.sin(a*37)*.018+Math.sin(a*13)*.015;P.setY(i,y*1.5-.12+Math.sin(a*29)*.03);P.setX(i,P.getX(i)*r);P.setZ(i,P.getZ(i)*r)}}g.computeVertexNormals();WIG=[g,new THREE.MeshLambertMaterial({map:t,side:2})]}
  const m=new THREE.Mesh(...WIG);m.castShadow=true;return m}
/* ---------------- 기술 ---------------- */
const DIN={
  j1:{d:.4,c:.21,sw:.07,tr:'tip',hits:[[.1,.21,'tip',.3,34,2.4,.6,.27,0],[.1,.21,'head',.34,34,2.4,.6,.27,0],[.1,.21,'n3',.36,34,2.4,.6,.27,0],[.1,.21,'n2',.36,34,2.4,.6,.27,0]],push:[[.05,1.3]],k:[K(.075,{nk:-14,nm:15,hd:4,so:.9,hx:-.07},'o'),K(.145,{nk:88,nm:-9,hd:-20,so:0,hx:.16,ns:1.08,pit:-3},'x'),K(.21,{nk:86,nm:-9,hd:-20,so:0,hx:.16,ns:1.08,pit:-3}),B0(.42)]},
  j2:{d:.44,c:.24,sw:.09,tr:'tip',hits:[[.13,.25,'tip',.34,40,2.8,.8,.3,0],[.13,.25,'head',.36,40,2.8,.8,.3,0],[.13,.25,'n3',.36,40,2.8,.8,.3,0],[.13,.25,'n2',.36,40,2.8,.8,.3,0]],push:[[.08,1.8]],k:[K(.1,{nk:16,ny:-58,hd:0,so:.9,rol:-5},'o'),K(.18,{nk:92,ny:14,hd:-14,so:0,hx:.18,rol:6,ns:1.06},'x'),K(.25,{nk:90,ny:26,hd:-14,so:.1,hx:.16,rol:6}),B0(.46)]},
  j3:{d:.7,c:.46,sw:.15,tr:'tip',hits:[[.18,.31,'tip',.38,62,5,3.6,.45,0],[.18,.31,'head',.4,62,5,3.6,.45,0],[.18,.31,'n3',.38,62,5,3.6,.45,0],[.18,.31,'n2',.36,62,5,3.6,.45,0]],push:[[.12,2.2]],k:[K(.15,{nk:84,nm:12,hd:-4,so:1.1,hy:-.16,pit:-7,hx:.06},'o'),K(.24,{nk:38,nm:-14,hd:-44,so:0,pit:9,hx:.22,sa:14},'x'),K(.34,{nk:32,nm:-12,hd:-42,so:0,pit:8,hx:.2,sa:12},'o'),B0(.72)]},
  h:{d:.96,c:9,sw:.32,tr:'haR',voice:.8,hits:[[.37,.47,'haR',.5,140,5,4.8,.5,1],[.37,.47,'haL',.5,140,5,4.8,.5,1],[.37,.47,'chest',.62,140,5,4.8,.5,1]],push:[[.28,3.4]],quake:.42,armor:[.1,.38],k:[K(.27,{pit:34,ax:.22,ay:.42,bx:.16,by:.26,nk:-16,nm:10,hd:-6,hx:-.16,jw:.9,tl:14},'o'),K(.33,{pit:36,ax:.34,ay:.5,bx:.26,by:.36,nk:-20,nm:12,hd:-4,hx:-.1,jw:.9,tl:14}),K(.42,{pit:-6,ax:.42,ay:0,bx:.34,by:0,nk:44,hd:10,hx:.26,hy:-.34,jw:.4},'x'),K(.56,{pit:-4,ax:.4,bx:.32,nk:36,hd:6,hx:.22,hy:-.26}),B0(.98)]},
  up:{d:.76,c:9,sw:.16,tr:'tip',voice:.6,hits:[[.18,.38,'tip',.46,118,3,7.4,.5,1],[.18,.38,'head',.46,118,3,7.4,.5,1],[.18,.38,'n3',.42,118,3,7.4,.5,1],[.18,.38,'n2',.4,118,3,7.4,.5,1]],push:[[.12,1.8]],k:[K(.15,{nk:88,nm:10,hd:12,hy:-.42,pit:-9,so:1,hx:-.04},'o'),K(.26,{nk:14,nm:-10,hd:-66,pit:20,so:0,hx:.2,ax:.2,ay:.1,sa:16,ns:1.08},'x'),K(.38,{nk:-4,nm:-6,hd:-66,pit:20,so:.1,hx:.16,ax:.2,ay:.1,sa:16},'o'),B0(.78)]},
  air:{d:.7,c:9,sw:.1,tr:'haR',hits:[[.12,.62,'chest',.75,105,4,-2,.45,1],[.12,.62,'hips',.6,105,4,-2,.45,1],[.12,.62,'haR',.42,105,4,-2,.45,1]],quake:9,k:[K(.12,{cu:.9,pit:16,nk:-14,hd:-10,jw:1}),K(.24,{cu:.15,pit:-15,nk:44,hd:8,ax:.15,bx:.15},'x'),K(.6,{cu:.15,pit:-15,nk:44,hd:8,ax:.15,bx:.15}),B0(.7)]},
  sp:{d:.92,c:9,cost:34,sw:.26,tr:'tip',voice:1,hits:[],shears:.33,armor:[.06,.34],push:[[.28,1.4]],k:[K(.22,{nk:-34,nm:18,ny:-40,hd:8,so:.5,sa:28,pit:8,hx:-.2,hy:-.08,rol:-6,jw:.42},'o'),K(.35,{nk:60,nm:-10,ny:22,hd:-18,so:.9,sa:-10,pit:-5,hx:.26,rol:7,jw:.8,ns:1.08},'x'),K(.5,{nk:56,nm:-8,ny:26,hd:-14,pit:-4,hx:.22,rol:6,jw:1.15}),B0(.92)]},
  su:{d:3.55,c:9,cost:100,sw:.4,voice:2,hits:[],armor:[0,3.4],barber:.5,k:[K(.28,{nk:80,nm:8,hd:16,hy:-.4,pit:-8,so:.1,jw:.3},'o'),K(.5,{nk:-16,nm:4,hd:-52,pit:30,ax:.25,ay:.3,bx:.2,by:.2,jw:1.2,hx:.05,so:.6,tl:16},'x'),K(1.2,{nk:-8,hd:-36,pit:27,ax:.25,ay:.34,bx:.2,by:.14,jw:1.25,tl:16}),K(2.8,{nk:-10,hd:-34,pit:29,ax:.25,ay:.2,bx:.2,by:.36,jw:1.2,tl:16}),K(3.08,{nk:-22,hd:-20,pit:36,ax:.3,ay:.44,bx:.25,by:.4,jw:1,tl:18},'o'),K(3.23,{nk:40,hd:6,pit:-6,hy:-.3,hx:.2,ax:.35,bx:.3,jw:1.1},'x'),B0(3.55)]},
};
// 아래 + 약공격: 꼬리 채찍. 몸을 한 바퀴 돌려 긴 꼬리로 멀리까지 후린다
DIN.jd={d:.88,c:.56,sw:.18,tr:'t3',turn:['hY'],ns:1,hits:[['t3',.6],['t2',.5]].map(([n,q])=>[.24,.52,n,q,66,6,3.2,.45,1]),push:[[.16,3.6]],k:[K(.15,{hY:DINB.hY-24,nk:44,hy:-.12,so:.3,tl:10,pit:-3,hx:-.1},'o'),K(.36,{hY:DINB.hY+205,hx:1.02,ts:.62,nk:60,ny:30,hy:-.16,tl:-6,rol:-7,pit:-1,so:.2},'l'),K(.54,{hY:DINB.hY+318,hx:.5,ts:.35,nk:50,ny:20,hy:-.12,tl:-8,rol:-3,so:.2},'l'),{t:.88,p:{hY:DINB.hY+360},e:'o',all:1}]};
// 공용 상태(맞음, 쓰러짐, 승리 등)를 네발 자세로 바꿔 준다
function dinoPose(T,f,dt){const t=f.t,st=f.st,r=f.r,B=DINB,flop={dn:.6,pit:-3,rol:5,nk:96,nm:-6,hd:-22,ny:10,jw:.95,cu:0,plant:1,so:.5,tl:-8};
  if(f.W.live||f.zz==null){const p=r.g.position,z=st=='atk'?.42:0;p.z+=(z-p.z)*Math.min(1,dt*12)}
  if(st=='atk')return;
  if(st=='guard')Object.assign(T,{cL:9,nL:3,hy:-.22,hx:-.1,nk:-26,nm:22,hd:30,so:0,sa:-14,pit:4});
  else if(st=='idle'){if(f.ctl.y<-.4&&f.W.live)Object.assign(T,{hy:-.4,nk:40,hd:6});T.so=.12+Math.pow(Math.max(0,Math.sin(r.time*2.3)),14)*.8;const w=f.vx*r.want;T.nk+=w*3+Math.sin(r.time*7)*Math.min(2.5,Math.abs(w));}
  else{for(const k in B)if(!(k in DF)&&k[0]!='h')T[k]=B[k];Object.assign(T,{hx:0,hy:0,hL:3});T.plant=1;
    if(st=='jump')Object.assign(T,{plant:0,cu:.8,pit:f.vy>0?15:-7,nk:f.vy>0?-4:24,hd:4,tl:f.vy>0?-10:14});
    else if(st=='hit')Object.assign(T,f.hs>0?{nk:-52,nm:-18,hd:-46,jw:1.25,hx:-.28,pit:13,so:.9,rol:-6}:{nk:-46,nm:30,hd:42,jw:1.2,hx:-.36,hy:-.28,pit:-11,so:.8,rol:5});
    else if(st=='block')Object.assign(T,{nk:-32,nm:26,hd:34,hx:-.22,hy:-.26,so:0,sa:-14,pit:5});
    else if(st=='fall'){const q=clamp(.35+t/.4,0,1);Object.assign(T,{plant:0,cu:.7,pit:lerp(8,20,q),rol:lerp(0,-26,q),nk:-34,nm:-10,hd:-30,jw:1.2,so:.9,tl:16})}
    else if(st=='trap'){const q=t*7;Object.assign(T,{plant:0,cu:.75,pit:Math.sin(q*.6)*9,rol:Math.sin(q*.45)*12,nk:4+Math.sin(q)*26,nm:Math.sin(q*1.2)*14,ny:Math.sin(q*.8)*26,hd:Math.sin(q*1.3)*18,jw:1,so:.4+Math.sin(q*2)*.4})}
    else if(st=='down'||st=='ko')Object.assign(T,flop);
    else if(st=='up'){const q=clamp(t/.72,0,1),e=ease.io(q);for(const k in flop)T[k]=lerp(flop[k],B[k],e);T.pit+=Math.sin(q*Math.PI)*13;T.nk-=Math.sin(q*Math.PI)*40;T.plant=1}
    else if(st=='win'){const q=t%3.4;Object.assign(T,q<1.7?{pit:32,nk:-10,hd:-40,jw:1.3,ax:.25,ay:.3+Math.sin(t*9)*.14,bx:.2,by:.3-Math.sin(t*9)*.14,tl:16,so:.3}:{nk:20+Math.sin(t*6)*14,ny:Math.sin(t*3)*28,hd:Math.sin(t*6)*12,so:.5+.5*Math.sin(t*19),pit:4});if(q>1.7){const s=Math.floor(t*19/6.283);if(s!=f.ws){f.ws=s;Snd.play('snip',.8)}}}}
}
const DINR={S:440,ox:610,oy:1380,yaw0:45,base:DINB,jaw:19,ankle:[145/440,110/440,80/440,80/440],mouth:[(1185-610)/440,(1380-186)/440,.05],grip:[(1172-610)/440,(1380-190)/440,.03],gyaw:-6,gtilt:-4,groll:62,gbite:.13,gs:1.12,
  geo:S=>{ASSETS.dleg.z0=330/S;return[makeGeo(ASSETS.dino,610,1380,S),makeGeo(ASSETS.dleg,210,1380,S,true)]},bones:()=>ASSETS.dino.bones,
  mat:{shininess:26,specular:0x1b1a16,rim:.2,eyes:{w:1280,h:1410,at:[[1111,88,13,11,24]]}}};
