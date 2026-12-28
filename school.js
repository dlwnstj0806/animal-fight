// 멸치 떼: 소용돌이로 가두고, 거대한 멸치 한 마리로 뭉쳐 들이받는다
'use strict';
class School{
  constructor(scene,tex){this.n=360;this.wide=0;this.on=false;
    const full=makeGeo(ASSETS.fish,800,260,1150),P=full.attributes.position,I=full.index.array,N=P.count;
    // 가벼운 메쉬: 가까운 정점을 합친다
    const cell={},map=new Int32Array(N),q=.055;for(let i=0;i<N;i++){const k=Math.round(P.getX(i)/q)+'_'+Math.round(P.getY(i)/q*1.6)+'_'+(P.getZ(i)>=0?1:0);if(cell[k]===undefined)cell[k]=i;map[i]=cell[k]}
    const J=[];for(let i=0;i<I.length;i+=3){const a=map[I[i]],b=map[I[i+1]],c=map[I[i+2]];if(a!=b&&b!=c&&a!=c)J.push(a,b,c)}
    const g=new THREE.BufferGeometry;for(const k of['position','normal','uv'])if(full.attributes[k])g.setAttribute(k,full.attributes[k]);g.setIndex(J);this.tris=J.length/3;
    this.m=new THREE.InstancedMesh(g,new THREE.MeshPhongMaterial({map:tex,shininess:60,specular:0x2c3338}),this.n);this.m.frustumCulled=false;this.m.castShadow=true;this.m.count=0;scene.add(this.m);
    // 거대 멸치의 윤곽: 몸통, 갈라진 꼬리, 등지느러미, 배지느러미
    const pick=()=>{for(;;){const x=rnd(-3.2,2.75),y=rnd(-1.35,1.35);if(x>-2){const u=(x+2)/4.75,h=.14+.86*Math.pow(Math.sin(Math.PI*Math.pow(u,.8)),.7)*(u>.9?1-(u-.9)*3:1);if(Math.abs(y)<h)return[x,y,(Math.random()<.75?1:-1)*Math.sqrt(1-Math.pow((y/h),2))*.42,0];if(y>0&&x>-.3&&x<.75&&y<h+.42*(.75-x)&&y<1.35)return[x,y,0,1];if(y<0&&x>-.9&&x<.1&&y>-h-.35*(.1-x))return[x,y,0,1]}
      else{const v=(-2-x)/1.2,q=Math.abs(y);if(q<.14+1.12*v&&q>1.0*v-.22)return[x,y,0,1]}}};
    this.a=[];const used=[];for(let i=0;i<this.n;i++){let best=0,bd=-1;for(let t=0;t<16;t++){const c=pick();let d=99;for(const u of used)d=Math.min(d,Math.pow(((u[0]-c[0])*.55),2)+Math.pow((u[1]-c[1]),2));if(d>bd){bd=d;best=c}}used.push(best);
      this.a.push({f:best,x:0,y:0,z:0,vx:0,vy:0,vz:0,p:rnd(0,6.3),h:Math.random(),d:rnd(0,.55),s:rnd(.36,.46),k:i<46})}
    // 등은 짙은 청색, 배는 은색, 눈은 검게 물들어 한 마리로 보인다
    const ex=1.85,ey=.22;this.col=this.a.map(s=>{const [x,y,,fin]=s.f,r=Math.hypot(x-ex,y-ey);return r<.2?[.01,.01,.02]:r<.4?[3,2.8,2.2]:fin?[.2,.34,.52]:y>.2?[.16,.32,.55]:y>0?[.55,.85,1.15]:[2,2.05,2.1]});this.m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(this.n*3).fill(1),3);
    this.o3=new THREE.Object3D;this.e=new THREE.Euler}
  start(f){if(this.held&&this.f.o.hold===this.hold)this.f.o.hold=null;this.on=true;this.f=f;this.dir=f.dir;this.t=0;this.cd=0;this.held=false;this.done=false;this.gx=0;const d=this.dir;for(const s of this.a){s.out=s.o2=0;s.ry=d>0?0:Math.PI;s.x=f.x-d*rnd(6.5,9.5);s.y=rnd(.3,3.2);s.z=rnd(-1.2,1.1);s.vx=d*rnd(8,12);s.vy=s.vz=0}Snd.play('school',1.2);f.W.cheer(1)}
  stop(){this.on=false;this.m.count=0;this.wide=0;this.held=false}
  update(dt){if(!this.on){this.wide=Math.max(0,this.wide-dt*1.6);return}
    const f=this.f,o=f.o,W=f.W,d=this.dir,live=W.live,t0=this.t;this.t+=dt;const t=this.t,cross=v=>t0<v&&t>=v,HIT=2.86;
    const bad=['down','up','ko','fall','trap'];
    // 붙잡기
    if(live&&t>.6&&t<1.95&&!this.held&&o.inv<=0&&!bad.includes(o.st)){this.hx=clamp(o.x,-3.4,3.4);this.held=true;o.trap(this.hold={x:this.hx,y:1.5,spin:1});Snd.play(o.C.voice,1.4)}
    if(cross(.1))this.block=0;
    if(this.held&&o.hold!==this.hold)this.held=false;
    if(this.held){this.hold.x+=(this.hx-this.hold.x)*Math.min(1,dt*2);this.hold.y=1.45+Math.min(1,Math.max(0,t-.6)*1.4)*.45+Math.sin(t*5)*.08;if(t>2.15)this.hold.spin=0;this.cd-=dt;if(live&&t<2.05&&this.cd<=0){this.cd=.125;const c=o.center();o.sting(f,8,c.x+rnd(-.4,.4),c.y+rnd(-.6,.6))}if(!live){o.hold=null;this.held=false}}
    const cx=this.held?this.hold.x:o.x,cy=this.held?this.hold.y:o.center().y;
    if(cross(1.95)){Snd.play('school',1);this.gy=2.35}if(cross(2.6)){Snd.play('squeak',2.2);Snd.play('swing',1.6)}
    this.wide+=((t>1.55&&t<3.1?1:0)-this.wide)*Math.min(1,dt*5);
    // 거대 멸치의 위치: 모이기, 뒤로 당기기, 돌진
    const back=ease.io(clamp((t-2.35)/.3,0,1))*.75,q=clamp((t-2.65)/.5,0,2.4),dash=q*q*(q<1?7.2:0)+(q>=1?7.2+(q-1)*14:0);
    if(t<2.65)this.bx=cx-d*4.3;const GX=this.bx+d*(dash-back),GY=lerp(this.gy||2.15,cy,clamp((t-2.6)/.25,0,1)),tilt=t<2.65?back*.16:-.05;
    if(cross(HIT)&&live&&!this.done){this.done=true;const near=Math.abs(o.y-GY)<3;if(this.held||o.st!='ko'&&near){const od=f.dir,c=o.center();f.dir=d;this.held=false;o.hitBy(f,Object.assign([0,0,'swarm',.5,212,9.5,8,.6,1],{ult:1}),c.x-d*.25,c.y);f.dir=od;f.stop=0;W.shake(.3);W.cheer(1);for(let i=0;i<4;i++)W.fx.splash(c.x,c.y+rnd(-.5,.5),i%2?d:-d,rnd(1,1.8),.4)}}
    const tint=ease.io(clamp((t-1.95)/.5,0,1))*clamp((HIT+.45-t)/.3,0,1);let vis=0;for(const s of this.a){let X,Y,Z,k=9,giant=false,hd=0;s.p+=dt*22;
      const grip=s.k&&t<HIT;
      if(t<s.d+.2){X=s.x+d*3;Y=1.6+Math.sin(s.p*.1+s.h*9)*.9;Z=s.z;k=5}
      else if(t<1.95+s.h*.25||grip){const w=t*7.5+s.p%1*0+s.h*40,R=.75+s.h*.62+(grip&&t>2.2?.1:0);X=cx+Math.cos(w)*R*1.25;Z=Math.sin(w)*R;Y=cy-1.35+s.h*2.8+Math.sin(w*.5)*.12;k=13}
      else if(t<HIT+.5&&!s.out){giant=true;const wag=Math.sin(t*(t>2.6?26:9)-s.f[0]*1.1)*.22*Math.max(0,.55-s.f[0]/5.4)*1.4,ct=Math.cos(tilt),st=Math.sin(tilt);X=GX+d*(s.f[0]*ct-s.f[1]*st);Y=GY+s.f[0]*st+s.f[1]*ct+Math.sin(s.p*.3)*.012;Z=s.f[2]-1.1+wag;k=t<2.4?9:t<2.65?18:60;hd=1;
        if(t>HIT&&Math.random()<dt*2.2)s.out=1}
      if(t>=HIT+.5||s.out||t>=HIT&&s.k){if(!s.o2){s.o2=1;s.vx=d*rnd(5,14);s.vy=rnd(-1.5,7);s.vz=rnd(-3,3)}s.vy-=dt*4;s.x+=s.vx*dt;s.y=Math.max(.08,s.y+s.vy*dt);s.z+=s.vz*dt}
      else{const e=1-Math.exp(-dt*k),ox=s.x,oy=s.y,oz=s.z;let mx=(X-s.x)*e,my=(Y-s.y)*e,mz=(Z-s.z)*e;const l=Math.hypot(mx,my,mz),mxv=(t>2.6?60:17)*dt;if(l>mxv){const r=mxv/l;mx*=r;my*=r;mz*=r}s.x+=mx;s.y+=my;s.z+=mz;s.vx=(s.x-ox)/dt;s.vy=(s.y-oy)/dt;s.vz=(s.z-oz)/dt}
      // 헤엄치는 방향으로 몸을 돌린다
      const near=giant&&Math.hypot(X-s.x,Y-s.y)<.5,vx=near?d*6:s.vx,vy=near?tilt*6:s.vy,vz=near?0:s.vz,O=this.o3,ty=Math.atan2(-vz,vx),tp=Math.atan2(vy,Math.hypot(vx,vz)||.01);let dy=ty-(s.ry||0);dy=Math.atan2(Math.sin(dy),Math.cos(dy));const e2=1-Math.exp(-dt*16);s.ry=(s.ry||0)+dy*e2;s.rz=(s.rz||0)+(clamp(tp,-1.2,1.2)-(s.rz||0))*e2;
      O.position.set(s.x,s.y,s.z);O.rotation.set(0,s.ry+Math.sin(s.p)*.22,s.rz,'YZX');O.scale.setScalar(s.s);O.updateMatrix();{const c=this.col[vis],A=this.m.instanceColor.array,q=s.k?0:tint;for(let j=0;j<3;j++)A[vis*3+j]=lerp(1,c[j],q)}this.m.setMatrixAt(vis++,O.matrix)}this.m.instanceColor.needsUpdate=true;
    this.m.count=vis;this.m.instanceMatrix.needsUpdate=true;
    if(t<2.1&&Math.random()<dt*30)W.fx.add('sweat',cx+rnd(-1,1),cy+rnd(-1,1.4),rnd(0,1),{l:.6,vx:rnd(-3,3),vy:rnd(0,3),g:6,s0:rnd(.04,.1),s1:.03});
    if(t>4.3){for(const s of this.a)s.out=s.o2=0;this.on=false;this.m.count=0}}
}
