// 입자 효과, 궤적, 소리
'use strict';
const texCanvas=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;Dice.free(f)(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};
/* ---------------- 입자 ---------------- */
class FX{
  constructor(scene,tex){
    const T=this.T={
      dust:texCanvas(64,64,g=>{const q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(236,214,184,.75)');q.addColorStop(1,'rgba(226,200,165,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}),
      star:texCanvas(128,128,g=>{g.translate(64,64);const q=g.createRadialGradient(0,0,2,0,0,62);q.addColorStop(0,'#fff');q.addColorStop(.35,'#fff0b8');q.addColorStop(1,'rgba(255,140,30,0)');g.fillStyle=q;g.beginPath();for(let i=0;i<24;i++){const r=i%2?16+Math.random()*8:38+Math.random()*24,a=i/24*6.283;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()}),
      ring:texCanvas(128,128,g=>{g.strokeStyle='#fff3d0';g.lineWidth=7;g.beginPath();g.arc(64,64,54,0,7);g.stroke();g.lineWidth=14;g.globalAlpha=.25;g.stroke()}),
      guard:texCanvas(128,128,g=>{const q=g.createRadialGradient(64,64,20,64,64,62);q.addColorStop(0,'rgba(190,240,255,.15)');q.addColorStop(.8,'rgba(150,225,255,.75)');q.addColorStop(1,'rgba(120,210,255,0)');g.fillStyle=q;g.beginPath();for(let i=0;i<6;i++)g.lineTo(64+60*Math.cos(i*1.0472),64+60*Math.sin(i*1.0472));g.fill()}),
      spark:texCanvas(64,16,g=>{const q=g.createLinearGradient(0,0,64,0);q.addColorStop(0,'rgba(255,170,50,0)');q.addColorStop(1,'#fffbe0');g.fillStyle=q;g.beginPath();g.ellipse(34,8,30,4,0,0,7);g.fill()}),
      scale:texCanvas(32,32,g=>{const q=g.createLinearGradient(0,0,32,32);q.addColorStop(0,'#fff');q.addColorStop(.5,'#9fc6d2');q.addColorStop(1,'#e6eef0');g.fillStyle=q;g.beginPath();g.ellipse(16,16,11,14,.4,0,7);g.fill()}),
      sweat:texCanvas(32,32,g=>{const q=g.createRadialGradient(13,12,1,16,16,13);q.addColorStop(0,'#fff');q.addColorStop(.6,'rgba(205,238,250,.85)');q.addColorStop(1,'rgba(190,230,245,0)');g.fillStyle=q;g.beginPath();g.arc(16,16,13,0,7);g.fill()})};
    T.slash=texCanvas(256,64,g=>{const q=g.createLinearGradient(0,0,256,0);q.addColorStop(0,'rgba(200,235,255,0)');q.addColorStop(.5,'#fff');q.addColorStop(1,'rgba(200,235,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(0,32);g.quadraticCurveTo(128,14,256,32);g.quadraticCurveTo(128,42,0,32);g.fill()});
    T.hair=texCanvas(32,32,g=>{g.lineCap='round';for(let i=0;i<3;i++){g.strokeStyle=['#fff','#d8d8d8','#eee'][i];g.lineWidth=1.8;g.beginPath();g.moveTo(8+i*3.5,3);g.quadraticCurveTo(24+i*2,14,15+i*3.5,29);g.stroke()}});
    T.gas=texCanvas(96,96,g=>{for(let i=0;i<7;i++){const a=i*.9,x=48+Math.cos(a)*(i?17:0),y=48+Math.sin(a)*(i?17:0),q=g.createRadialGradient(x,y,1,x,y,29);q.addColorStop(0,i%2?'rgba(196,190,104,.42)':'rgba(146,158,84,.42)');q.addColorStop(1,'rgba(150,155,84,0)');g.fillStyle=q;g.fillRect(0,0,96,96)}});
    T.splash=tex.splash;T.splashL=tex.splash.clone();T.splashL.wrapS=THREE.RepeatWrapping;T.splashL.repeat.x=-1;T.splashL.needsUpdate=true;
    this.a=[];this.free={};this.scene=scene;
    for(const k in T){this.free[k]=[];const n={dust:60,star:8,ring:10,guard:6,spark:70,scale:60,sweat:130,splash:16,splashL:16,slash:12,hair:110,gas:90}[k];for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:T[k],transparent:true,depthWrite:false,fog:false,depthTest:k!='star'&&k!='ring'&&k!='guard'&&k!='spark'&&k!='slash'&&k[1]!='p',blending:k=='star'||k=='spark'||k=='ring'||k=='slash'?THREE.AdditiveBlending:THREE.NormalBlending}));s.visible=false;scene.add(s);this.free[k].push(s)}}
  }
  add(k,x,y,z,o){const s=this.free[k].pop();if(!s)return;if(k=='ring'||k=='spark')s.material.color.set(o.c||0xffffff);s.visible=true;s.position.set(x,y,z);this.a.push(Object.assign({k,s,t:0,l:.4,vx:0,vy:0,vz:0,g:0,d:0,s0:.2,s1:.2,o:1,w:0,rot:rnd(0,6.3)},o))}
  hit(x,y,dir,pow,kind){const z=.75;this.add('star',x,y,z,{l:.13+.05*pow,s0:.35+.2*pow,s1:.7+.5*pow});this.add('ring',x,y,z,{l:.16,s0:.2,s1:.5+.5*pow,o:.22});
    for(let i=0;i<9*pow;i++){const a=rnd(-1.1,1.1)+(dir>0?0:Math.PI),v=rnd(3,9)*pow;this.add('spark',x,y,z,{l:rnd(.16,.34),vx:Math.cos(a)*v,vy:Math.sin(a)*v+1,g:9,s0:.34,s1:.05,al:1})}
    for(let i=0;i<10*pow;i++)this.add(kind=='fish'?'scale':'sweat',x,y,z*.7,{l:rnd(.5,1.1),vx:dir*rnd(-.5,4)*pow,vy:rnd(1,5),vz:rnd(-1,1.4),g:9.5,s0:rnd(.05,.1),s1:.04,w:rnd(-12,12)})}
  // 강한 타격: 맞은 방향으로 뻗는 불꽃 줄기와 충격파
  aura(x,y,r){this.add('spark',x+rnd(-r,r),y+rnd(-.8,.3),rnd(-.3,.45),{l:rnd(.3,.55),vx:rnd(-.2,.2),vy:rnd(1.6,3.2),s0:rnd(.3,.55),s1:.06,th:.17,al:1,o:.75,c:0xff4a3a})}
  pick(x,y,c){this.add('ring',x,y,.6,{l:.4,s0:.3,s1:2.1,o:.8,c});for(let i=0;i<14;i++){const a=i/14*6.28;this.add('spark',x,y,.6,{l:rnd(.25,.5),vx:Math.cos(a)*rnd(2,5),vy:Math.sin(a)*rnd(2,5)+1,g:4,s0:.3,s1:.04,al:1,c})}}
  streak(x,y,d){for(let i=0;i<3;i++)this.add('spark',x-d*rnd(.1,.6),y+rnd(-.7,.7),rnd(-.4,.6),{l:rnd(.14,.24),vx:-d*rnd(1,3),vy:.001,s0:rnd(1,1.9),s1:.4,th:.09,al:1,o:.7})}
  cracks(){return this.ck||(this.ck=[0,1].map(()=>{const T=texCanvas(256,256,g=>{g.lineCap='round';for(let i=0;i<13;i++){let a=i/13*6.28+rnd(-.2,.2),x=128,y=128,w=rnd(3,6);const n=5+rnd(0,4)|0;for(let j=0;j<n;j++){const l=rnd(9,22),X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;g.strokeStyle='rgba(16,14,13,.85)';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();x=X;y=Y;a+=rnd(-.55,.55);w*=.74}}const q=g.createRadialGradient(128,128,4,128,128,60);q.addColorStop(0,'rgba(16,14,13,.6)');q.addColorStop(1,'rgba(16,14,13,0)');g.fillStyle=q;g.fillRect(0,0,256,256)}),m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:T,transparent:true,depthWrite:false,fog:false}));m.rotation.x=-Math.PI/2;m.renderOrder=-2;m.visible=false;m.t=9;this.scene.add(m);return m}))}
  quake(x,p){this.dust(x,14,1.7*p);const m=this.cracks();
    const c=m[0].t>m[1].t?m[0]:m[1];c.t=0;c.p=p;c.visible=true;c.position.set(x,.014,.1);c.rotation.z=rnd(0,6);
    for(let i=0;i<14;i++)this.add('dust',x+rnd(-.3,.3),.1,rnd(-.2,.6),{l:rnd(.4,.75),vx:rnd(-6,6)*p,vy:rnd(2,6.5),g:15,s0:rnd(.06,.15),s1:.05,o:1})}
  wall(x,y,d){for(let i=0;i<2;i++)this.add('ring',x,y,.5,{l:.3+i*.12,s0:.4,s1:2.2+i*1.1,o:.6});for(let i=0;i<14;i++)this.add('spark',x,y+rnd(-.6,.6),.6,{l:rnd(.18,.4),vx:-d*rnd(2,10),vy:rnd(-5,7),g:8,s0:rnd(.3,.7),s1:.05,al:1});for(let i=0;i<9;i++)this.add('dust',x,y+rnd(-.9,.9),rnd(-.2,.5),{l:rnd(.4,.8),vx:-d*rnd(.3,2.4),vy:rnd(-.4,1.4),d:2,s0:.3,s1:1.1,o:.55})}
  burst(x,y,dir,p,col){const z=.8;this.add('ring',x,y,z,{l:.26,s0:.4,s1:1.7*p,o:.26});for(let i=0;i<7;i++){const a=(dir>0?0:Math.PI)+rnd(-.55,.55),v=rnd(9,16)*p;this.add('spark',x,y,z,{l:rnd(.13,.24),vx:Math.cos(a)*v,vy:Math.sin(a)*v,s0:rnd(.6,1)*p,s1:.08,al:1,c:i%2?col:0})}this.dust(x,5,p*.8)}
  counter(x,y,p){for(let i=0;i<2;i++){this.add('ring',x,y,.85,{l:.26+i*.1,s0:.2,s1:(1+i*.6)*p,o:.5});const q=this.a[this.a.length-1];if(q&&q.k=='ring')q.s.material.color.set(0xff5a3c)}this.add('slash',x,y,.95,{l:.26,s0:1.2*p,s1:2.6*p,rot:rnd(-.5,.5)})}
  splash(x,y,dir,s,l=.3){this.add(dir>0?'splash':'splashL',x+dir*s*.3,y,.7,{l,s0:s*.6,s1:s*1.35,vx:dir*1.2,g:2,rot:dir*rnd(-.1,.7),o:.8})}
  slash(x,y,s,a){for(let i=0;i<2;i++)this.add('slash',x,y,.95,{l:.2+i*.06,s0:s*.6,s1:s*1.25,rot:(a??rnd(-.9,.9))+(i?.22:-.22),o:1})}
  hair(x,y,c,n){for(let i=0;i<n;i++){this.add('hair',x+rnd(-.35,.35),y+rnd(-.4,.4),rnd(.1,.8),{l:rnd(.8,1.6),vx:rnd(-3,3),vy:rnd(.5,4.5),g:5,d:1.6,s0:rnd(.09,.2),s1:.1,w:rnd(-9,9)});const p=this.a[this.a.length-1];if(p&&p.k=='hair')p.s.material.color.set(c||0x5a4636)}}
  block(x,y){this.add('guard',x,y,.8,{l:.24,s0:.7,s1:1.3,o:.9});for(let i=0;i<6;i++)this.add('spark',x,y,.8,{l:.2,vx:rnd(-4,4),vy:rnd(-3,4),s0:.22,s1:.03,al:1})}
  dust(x,n,p){for(let i=0;i<n;i++)this.add('dust',x+rnd(-.15,.15)*p,.06,rnd(-.3,.5),{l:rnd(.4,.8),vx:rnd(-1.8,1.8)*p,vy:rnd(.2,.9)*p,d:3,s0:.18*p,s1:.75*p,o:.6})}
  update(dt){if(this.ck)for(const c of this.ck)if(c.visible){c.t+=dt;const s=2.7*c.p*Math.min(1,.45+c.t*9);c.scale.set(s,s*.8,1);c.material.opacity=clamp((1.7-c.t)*1.4,0,1);if(c.t>1.7)c.visible=false}
    for(let i=this.a.length-1;i>=0;i--){const p=this.a[i];p.t+=dt;const q=p.t/p.l;if(q>=1){p.s.visible=false;this.free[p.k].push(p.s);this.a.splice(i,1);continue}
    p.vy-=p.g*dt;const f=Math.exp(-p.d*dt);p.vx*=f;p.vy*=f;const P=p.s.position;P.x+=p.vx*dt;P.y+=p.vy*dt;P.z+=p.vz*dt;if(p.g&&P.y<.03&&p.vy<0){p.vy*=-.3;p.vx*=.5;P.y=.03}
    const s=lerp(p.s0,p.s1,ease.o(q));if(p.k=='spark')p.s.scale.set(s*1.7,s*(p.th||.42),1);else if(p.k=='slash')p.s.scale.set(s,s*.25*(1-q*.7),1);else p.s.scale.set(s,s,1);p.s.material.opacity=p.o*(1-q*q);p.s.material.rotation=p.al?Math.atan2(p.vy,p.vx):p.rot+p.w*p.t}}
}
class Trail{ // 주먹 궤적
  constructor(scene,color){this.n=14;this.h=[];const g=this.geo=new THREE.BufferGeometry;this.P=new Float32Array(this.n*6);this.C=new Float32Array(this.n*8);g.setAttribute('position',new THREE.BufferAttribute(this.P,3));g.setAttribute('color',new THREE.BufferAttribute(this.C,4));const I=[];for(let i=0;i<this.n-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(I);this.c=new THREE.Color(color);this.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:2,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));this.m.frustumCulled=false;scene.add(this.m)}
  update(p,on,w,dt){this.k=(this.k||0)+dt;if(this.k>.008||!this.h.length){this.k=0;this.h.unshift({x:p.x,y:p.y,z:p.z,o:on?1:0,w});if(this.h.length>this.n)this.h.pop()}
    const h=this.h;let vis=false;for(let i=0;i<this.n;i++){const a=h[Math.min(i,h.length-1)],b=h[Math.min(i+1,h.length-1)]||a;let dx=a.x-b.x,dy=a.y-b.y;const l=Math.hypot(dx,dy)||1;const q=1-i/(this.n-1),W=a.w*q;const nx=-dy/l*W,ny=dx/l*W;this.P.set([a.x+nx,a.y+ny,a.z,a.x-nx,a.y-ny,a.z],i*6);const o=a.o*q*(.5+a.w*.9)*Math.min(1,l*14);if(o>.01)vis=true;this.C.set([this.c.r,this.c.g,this.c.b,o,this.c.r,this.c.g,this.c.b,o*.2],i*8)}
    this.m.visible=vis;this.geo.attributes.position.needsUpdate=this.geo.attributes.color.needsUpdate=true}
}
/* ---------------- 소리 (전부 합성) ---------------- */
const Snd={on:true,c:null,
  init(){if(this.c)return this.c.resume&&this.c.resume();try{const c=this.c=new (window.AudioContext||window.webkitAudioContext)();this.m=c.createGain();this.m.gain.value=.7;const k=c.createDynamicsCompressor();this.m.connect(k);k.connect(c.destination);this.mu=c.createGain();this.mu.gain.value=.3;this.mu.connect(this.m);
    const b=this.nb=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nx=c.currentTime+.1;this.st=0;this.loadVo()}catch(e){this.c=null}},
  set(v){this.on=v;if(this.m)this.m.gain.value=v?.7:0},
  noise(t,l,f0,f1,g,type='lowpass',q=1,out){const c=this.c,s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain();s.buffer=this.nb;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+l);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+l);s.connect(f);f.connect(a);a.connect(out||this.m);s.start(t,Math.random());s.stop(t+l)},
  tone(t,l,f0,f1,g,type='sine',out){const c=this.c,o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+l);a.gain.setValueAtTime(.001,t);a.gain.exponentialRampToValueAtTime(g,t+.006);a.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(a);a.connect(out||this.m);o.start(t);o.stop(t+l)},
  vo(k,rate=1){const c=this.c;if(!c||!this.on||typeof RINVO=='undefined')return;const B=this.vb||(this.vb={}),go=b=>{if(this.vs)try{this.vs.stop()}catch(e){}const s=this.vs=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=1.15;s.connect(g);g.connect(this.m);s.start()};if(B[k])return go(B[k])},
  loadVo(){const c=this.c;if(!c||this.vb||typeof RINVO=='undefined')return;const B=this.vb={};for(const k in RINVO){const s=atob(RINVO[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);c.decodeAudioData(u.buffer,b=>B[k]=b,()=>{})}},
  play(k,p=1){if(!this.c||!this.on)return;const t=this.c.currentTime,r=rnd(.92,1.08);
    if(k=='hit'){this.noise(t,.09+.06*p,3200*r,260,.75*p);this.tone(t,.16+.1*p,190*r,42,.9*p);this.noise(t,.03,6000,2500,.5,'highpass');if(p>1.05){this.tone(t,.34,96*r,28,.85*p);this.noise(t+.012,.2,900*r,90,.6*p);this.noise(t,.05,2600*r,1200,.5,'bandpass',.7)}}
    if(k=='brass'){this.tone(t,.5,1870*r,1840*r,.12*p,'triangle');this.tone(t,.35,2930*r,2900*r,.07*p,'sine')}
    if(k=='swing')this.noise(t,.17,500*r,1900*r,.24*p,'bandpass',1.4);
    if(k=='block'){this.noise(t,.07,1500,500,.4);this.tone(t,.12,320,150,.35,'square')}
    if(k=='shield'){this.tone(t,.22,1250*r,1900*r,.16*p,'sine');this.tone(t,.3,2490*r,2380*r,.07*p,'triangle')}
    if(k=='crack'){this.noise(t,.22,5200,1400,.6,'highpass');this.tone(t,.3,1600,240,.22,'sawtooth')}
    if(k=='step')this.noise(t,.09,240,60,.35*p);
    if(k=='land'){this.noise(t,.24,500,50,.9*p);this.tone(t,.28,90,30,.9*p)}
    if(k=='flop'){this.noise(t,.07,1700*r,400,.45);this.tone(t,.07,260*r,120,.25)}
    if(k=='gun'){this.noise(t,.06,5200*r,900,.34*p,'lowpass');this.noise(t,.02,7000,4000,.2*p,'highpass');this.tone(t,.07,230*r,60,.34*p,'square')}
    if(k=='shell')this.tone(t,.07,rnd(3800,5200),rnd(3400,4600),.022,'triangle');
    if(k=='coo'){const q=.2*Math.min(p,1.5);for(const [d,l,a,b,v] of p>1?[[0,.16,430,520,1],[.2,.42,560,410,1.2],[.7,.2,440,520,.9],[.93,.4,550,400,1.1]]:[[0,.12,470,560,1],[.14,.24,570,430,1]]){this.tone(t+d,l,a*r,b*r,q*v,'sine');this.tone(t+d,l,a*r*2.01,b*r*2.01,q*v*.18,'triangle')}}
    if(k=='flap'){this.noise(t,.13,900*r,260,.42*p,'bandpass',.8);this.noise(t+.02,.08,2600,1200,.1*p,'highpass')}
    if(k=='plop')this.tone(t,.13,700*r,260,.22,'sine');
    if(k=='splat'){this.noise(t,.16,1500*r,300,.6,'lowpass');this.tone(t,.1,240*r,80,.35)}
    if(k=='kid')this.vo('hit',rnd(.96,1.08));
    if(k=='sonic'){this.tone(t,.22,520*r,1250*r,.13*p,'triangle');this.noise(t,.16,900,2600,.16*p,'bandpass',2)}
    if(k=='gust')this.noise(t,.55,2600,300,.4,'bandpass',.9);
    if(k=='boing'){const c=this.c,o=c.createOscillator(),a=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.type='triangle';o.frequency.setValueAtTime(150*p,t);o.frequency.exponentialRampToValueAtTime(330*p,t+.34);l.frequency.value=19;lg.gain.setValueAtTime(75,t);lg.gain.linearRampToValueAtTime(1,t+.4);l.connect(lg);lg.connect(o.frequency);a.gain.setValueAtTime(.55,t);a.gain.exponentialRampToValueAtTime(.001,t+.42);o.connect(a);a.connect(this.m);o.start(t);l.start(t);o.stop(t+.43);l.stop(t+.43)}
    if(k=='fart'){const c=this.c,L=.34+.22*p,o=c.createOscillator(),a=c.createGain(),f=c.createBiquadFilter();o.type='sawtooth';f.type='lowpass';f.Q.value=5;f.frequency.setValueAtTime(420,t);f.frequency.linearRampToValueAtTime(980,t+L*.4);f.frequency.linearRampToValueAtTime(300,t+L);const n=Math.round(L*42);a.gain.setValueAtTime(0,t);for(let i=0;i<n;i++){const q=t+i/n*L;o.frequency.setValueAtTime((118-i/n*52)*rnd(.86,1.16)*r,q);a.gain.linearRampToValueAtTime(rnd(.6,1)*(1-i/n*.55),q+.008);a.gain.linearRampToValueAtTime(.1,q+L/n*.92)}a.gain.linearRampToValueAtTime(0,t+L+.02);o.connect(f);f.connect(a);a.connect(this.m);o.start(t);o.stop(t+L+.04);this.noise(t,L,380,190,.28,'lowpass',2)}
    if(k=='snip'){const q=.2*Math.min(p,2);this.noise(t,.045,5200*r,7600,q*1.7,'bandpass',2.2);this.tone(t,.09,3150*r,2500*r,q*.55,'triangle');this.noise(t+.05,.035,6800,4200,q*2.2,'highpass');this.tone(t+.05,.16,4300*r,4050*r,q*.4,'triangle')}
    if(k=='dino'){const l=p>1?1.15:.42;this.tone(t,l,150*r,62*r,.42*Math.min(p,1.5),'sawtooth');this.tone(t,l*.9,232*r,88*r,.2*Math.min(p,1.5),'square');this.noise(t,l,620*r,170,.7*Math.min(p,1.5),'bandpass',1.3)}
    if(k=='oink'){for(let i=0;i<(p>1?4:2);i++){const q=t+i*.085;this.noise(q,.075,700*r,380,.5*p,'bandpass',5);this.tone(q,.08,(p>1?300:170)*r,95,.28*p,'sawtooth')}}
    if(k=='squeak'){this.tone(t,.12,1300*r,2300*r,.13*p,'triangle');this.tone(t+.06,.12,2100*r,1000*r,.1*p,'triangle')}
    if(k=='water')this.noise(t,.5,700,3000,.35*p,'bandpass',.8);
    if(k=='super'){this.tone(t,.7,110,880,.3,'sawtooth');this.noise(t,.7,300,6000,.35,'bandpass',2);this.tone(t+.05,.9,55,55,.6)}
    if(k=='bell'){for(const i of p>1?[0,.22,.44]:[0]){this.tone(t+i,1.1,1180,1175,.3,'triangle');this.tone(t+i,.7,2790,2780,.13);this.tone(t+i,.4,4100,4090,.06)}}
    if(k=='whale'){const q=.13*Math.min(p,1.6);this.tone(t,.2,620*r,1650*r,q,'sine');this.tone(t+.16,.26,1500*r,700*r,q,'triangle');if(p>1)for(let i=0;i<5;i++)this.tone(t+.38+i*.055,.05,1900-i*160,1500-i*140,q*.8)}
    if(k=='jet'){this.noise(t,.2,900*r,2600*r,.42*p,'bandpass',.6);this.noise(t,.2,300,500,.3*p)}
    if(k=='blow'){for(let i=0;i<9;i++)this.tone(t+i*.045,.07,(240+i*34)*r,(420+i*50)*r,.13,'sine')}
    if(k=='trap'){this.tone(t,.28,240*r,820*r,.3,'sine');this.tone(t+.05,.2,500,1300,.12,'sine')}
    if(k=='item'){[0,.07,.14].forEach((d,i)=>this.tone(t+d,.16,[660,880,1320][i]*p,[660,880,1320][i]*p,.22,'triangle'))}
    if(k=='combo'){if(p>1){const f=420*Math.pow(1.075,Math.min(p,14));this.tone(t,.09,f,f*1.02,.09,'triangle')}return}
    if(k=='pop'){this.tone(t,.07,1500*r,260,.4,'sine');this.noise(t,.22,1200,5200,.45*p,'bandpass',.6)}
    if(k=='school'){this.noise(t,1.1,500,2600,.42*p,'bandpass',.5);for(let i=0;i<12;i++)this.tone(t+i*.07,.05,rnd(1500,2600),rnd(1800,3000),.035,'triangle')}
    if(k=='wave'){this.noise(t,2.3,160,900,1.1,'lowpass',.8);this.noise(t+.3,1.9,500,2600,.4,'bandpass',.5)}
    if(k=='ui')this.tone(t,.08,520,780,.16,'triangle');
    if(k=='cheer')this.noise(t,1.8,900,1300,.22*p,'bandpass',.7)},
  tick(fight){if(!this.c||!this.on)return;const c=this.c,bpm=fight?128:104,s=60/bpm/4;if(this.nx<c.currentTime-.3)this.nx=c.currentTime+.05;
    while(this.nx<c.currentTime+.15){const t=this.nx,i=this.st%64,b=i%16,o=this.mu; // 5음계 장구 리듬
      if(b==0||b==6||b==10||(b==13&&i>31))this.tone(t,.2,130,46,1,'sine',o);
      if(b==4||b==12)this.noise(t,.11,2400,900,.7,'bandpass',.9,o);if(b%2==0||(b==15))this.noise(t,.03,8000,7000,b%4==2?.3:.14,'highpass',1,o);
      if([3,7,11,14].includes(b)&&fight)this.tone(t,.06,420,300,.3,'triangle',o);
      const R=[55,55,65.4,49][(i/16)|0],sc=[1,1.189,1.335,1.498,1.782,2];if(b%2==0&&b!=4)this.tone(t,s*1.7,R*(b==14?2:1),R*(b==14?2:1),.42,'sawtooth',this.lp||(this.lp=(()=>{const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=420;f.Q.value=5;f.connect(o);return f})()));
      const mel=[0,-1,3,-1,4,-1,3,2,0,-1,2,-1,3,-1,-1,-1,5,-1,4,-1,3,-1,4,3,2,-1,0,-1,2,-1,-1,-1];const m=mel[(i>>0)%32];if(m>=0&&(fight||i>31))this.tone(t,.2,220*sc[m],219*sc[m],.17,'square',this.lp2||(this.lp2=(()=>{const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=1700;f.connect(o);return f})()));
      this.nx+=s;this.st++}}
};

// 효과와 소리의 난수는 경기 계산과 섞이지 않게 한다
for(const k of Object.getOwnPropertyNames(FX.prototype))if(k!='constructor')FX.prototype[k]=Dice.free(FX.prototype[k]);
for(const k in Snd)if(typeof Snd[k]=='function')Snd[k]=Dice.free(Snd[k]);

/* 잔상: 움직이는 순간의 자세를 찍어 두고 빛깔 있는 그림자로 남긴다 */
class Ghosts{
  constructor(root){this.root=root;this.a=[]}
  make(f){const g={f,t:9,m:[]};f.r.g.traverse(o=>{if(!o.isSkinnedMesh||o.lod)return;const k=new THREE.Skeleton(o.skeleton.bones,o.skeleton.boneInverses);k.boneMatrices=new Float32Array(o.skeleton.boneMatrices.length);k.computeBoneTexture();k.update=()=>{};
      const m=new THREE.SkinnedMesh(o.geometry,new THREE.MeshBasicMaterial({color:f.C.trail,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.bindMode='detached';m.skeleton=k;m.bindMatrix.copy(o.bindMatrix);m.bindMatrixInverse.copy(o.bindMatrixInverse);m.matrixAutoUpdate=false;m.frustumCulled=false;m.visible=false;m.renderOrder=2;m.updateMatrixWorld=()=>{};this.root.add(m);g.m.push([m,o,k])});return g}
  add(f,o=.4){let L=this.a.filter(g=>g.f===f);if(L.length<4){const g=this.make(f);if(!g.m.length)return;this.a.push(g);L.push(g)}const g=L.reduce((a,b)=>b.t>a.t?b:a);g.t=0;g.o=o;f.r.g.updateMatrixWorld(true);
    for(const [m,s,k] of g.m){s.skeleton.update();k.boneMatrices.set(s.skeleton.boneMatrices);const n=k.boneTexture.image.data;n.set(k.boneMatrices.subarray(0,Math.min(n.length,k.boneMatrices.length)));k.boneTexture.needsUpdate=true;m.geometry=s.geometry;m.matrixWorld.copy(s.matrixWorld);m.matrixWorld.elements[14]-=.5;m.bindMatrixInverse.copy(s.matrixWorld).invert();m.visible=true}}
  update(dt){for(const g of this.a){if(g.t>.3)continue;g.t+=dt;const q=1-g.t/.26;for(const [m] of g.m){m.visible=q>0;m.material.opacity=Math.max(0,q)*g.o*.6}}}
  drop(f){this.a=this.a.filter(g=>{if(g.f!==f)return true;for(const [m,,k] of g.m){this.root.remove(m);m.material.dispose();k.dispose()}return false})}
}
