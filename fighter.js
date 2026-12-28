// 전투 로직: 기술 데이터, 상태 전이, 피격, 인공지능
'use strict';
const K=(t,p,e)=>({t,p,e}),B0=t=>({t,p:{},all:1,e:'io'});
/* hits: [시작, 끝, 판정 뼈, 반지름, 피해, 밀치기 x, 띄우기 y, 경직, 다운] */
const PIG={
  j1:{d:.34,c:.17,sw:.07,tr:'haL',hits:[[.1,.19,'haL',.3,42,2.6,.6,.26,0]],push:[[.05,1.7]],k:[K(.065,{lx:.48,cY:56,hx:-.05,cL:4},'o'),K(.125,{lx:1.3,ly:.36,lz:-.02,la:1,cY:16,hY:34,hx:.16,cL:17,nL:10,rx:.34,ry:.3},'x'),K(.19,{lx:1.3,ly:.36,lz:-.02,la:1,cY:16,hY:34,hx:.16,cL:17,nL:10,rx:.34,ry:.3}),B0(.36)]},
  j2:{d:.42,c:.23,sw:.1,tr:'haR',hits:[[.13,.23,'haR',.31,50,2.9,.8,.3,0]],push:[[.08,2.4]],k:[K(.09,{rx:.12,ry:.26,rz:.6,cY:28,hY:34,hx:-.02,cL:5},'o'),K(.165,{rx:1.36,ry:.38,rz:.06,ra:1,cY:80,hY:68,hx:.24,cL:19,nY:58,nL:12,lx:.3,ly:.3,lz:-.3},'x'),K(.24,{rx:1.36,ry:.38,rz:.06,ra:1,cY:80,hY:68,hx:.24,cL:19,nY:58,nL:12,lx:.3,ly:.3,lz:-.3}),B0(.44)]},
  j3:{d:.56,c:.4,sw:.14,tr:'haL',hits:[[.17,.29,'haL',.36,78,5.2,3.4,.45,0]],push:[[.12,3]],k:[K(.13,{lx:.12,ly:.28,lz:-.62,le:.9,cY:82,hY:66,hx:-.08,cL:8,hy:-.17},'o'),K(.22,{lx:1.12,ly:.42,lz:.16,la:1,le:.9,cY:-8,hY:16,hx:.27,cL:16,cS:-6,hy:-.12,rx:.2,ry:.34},'x'),K(.31,{lx:.72,ly:.44,lz:.52,la:.6,le:.8,cY:-18,hY:10,hx:.25,cL:14,cS:-8,rx:.16,ry:.34},'o'),B0(.58)]},
  h:{d:.82,c:9,sw:.23,tr:'haL',hits:[[.27,.37,'haL',.42,135,5,4.6,.5,1],[.27,.37,'haR',.42,135,5,4.6,.5,1]],push:[[.2,3.6]],quake:.33,armor:[.06,.27],k:[K(.12,{hy:-.24,cL:14,lx:.3,ly:-.1,rx:.3,ry:-.1},'o'),K(.235,{lx:-.02,ly:1.08,lz:-.16,rx:-.02,ry:1.08,rz:.2,cL:-24,nL:-10,hL:-8,hy:.03,hx:-.06,le:.4,re:.4},'o'),K(.325,{lx:1.02,ly:-.12,lz:-.08,rx:1.02,ry:-.12,rz:.16,la:.7,ra:.7,cL:46,nL:26,hy:-.32,hx:.34,hL:18},'x'),K(.46,{lx:.98,ly:-.2,lz:-.1,rx:.98,ry:-.2,rz:.18,la:.4,ra:.4,cL:42,nL:20,hy:-.3,hx:.32,hL:16}),B0(.84)]},
  up:{d:.7,c:9,sw:.14,tr:'haR',hits:[[.17,.36,'haR',.42,115,3,7.2,.5,1]],push:[[.13,2.2]],k:[K(.14,{rx:.3,ry:-.42,rz:.42,cL:30,hy:-.42,cY:24,hx:-.05,nL:10,lx:.45,ly:.4},'o'),K(.24,{rx:.86,ry:.96,rz:.1,ra:.5,cL:-13,nL:-14,hy:.05,cY:84,hY:70,hx:.2,lx:.1,ly:-.05,re:.3},'x'),K(.36,{rx:.62,ry:1.16,rz:.12,ra:.3,cL:-18,nL:-20,hy:.06,cY:92,hY:74,hx:.18,lx:.05,ly:-.1},'o'),B0(.72)]},
  air:{d:.6,c:9,sw:.1,tr:'haR',hits:[[.13,.5,'haL',.42,95,4,-2,.45,1],[.13,.5,'haR',.42,95,4,-2,.45,1]],k:[K(.12,{lx:-.05,ly:1.0,rx:-.05,ry:1.0,cL:-24,nL:-8},'o'),K(.21,{lx:.95,ly:-.2,rx:.95,ry:-.2,lz:-.1,rz:.2,cL:48,nL:22,la:.6,ra:.6},'x'),K(.5,{lx:.85,ly:-.35,rx:.85,ry:-.35,cL:44,nL:20}),B0(.62)]},
  sp:{d:1.02,c:9,cost:34,sw:.2,tr:'head',voice:1.4,hits:[[.24,.76,'head',.55,150,7,5,.6,1]],push:[[.2,0]],run:[.24,.74,7.4],armor:[.08,.74],k:[K(.18,{hx:-.2,hy:-.22,cL:24,nL:18,lx:.1,ly:-.2,rx:-.1,ry:-.2,cY:58},'o'),K(.29,{hx:.05,hy:-.18,cL:58,nL:40,hL:26,cY:46,nY:60,lx:-.3,ly:-.02,lz:-.5,rx:-.3,ry:-.02,rz:.6,le:.6,re:.6},'x'),K(.76,{hx:.05,hy:-.18,cL:58,nL:40,hL:26,cY:46,nY:60,lx:-.3,ly:-.02,lz:-.5,rx:-.3,ry:-.02,rz:.6,le:.6,re:.6}),B0(1.04)]},
  su:{d:2.3,c:9,cost:100,sw:.45,tr:'haR',voice:2,armor:[0,1.9],hits:[],k:[K(.16,{lx:.2,ly:.72,lz:-.72,rx:-.2,ry:.72,rz:.76,le:1,re:1,cL:-12,nL:-20,hy:0},'o'),K(.42,{lx:.2,ly:.76,lz:-.72,rx:-.2,ry:.76,rz:.76,le:1,re:1,cL:-15,nL:-24,hy:.02,cS:5})]},
};
{ // 초필살: 난타 후 어퍼컷
  const s=PIG.su;s.flurry=1;let t=.5;s.push=[];for(let i=0;i<8;i++){const L=i%2==0,h=L?'l':'r',o=L?'r':'l';
    s.k.push(K(t,{[h+'x']:1.32,[h+'y']:.36+(i%3-1)*.13,[h+'z']:.02,[h+'a']:1,[o+'x']:.1,[o+'y']:.3,[o+'z']:L?.62:-.5,cY:L?6:88,hY:L?28:72,cL:20,hx:.2,hy:-.14,nL:12},'o'));
    s.hits.push([t-.05,t+.045,L?'haL':'haR',.45,20,1.1,.9,.4,0]);s.push.push([t-.08,2.2]);t+=.125}
  s.k.push(K(t+.12,{rx:.3,ry:-.5,rz:.42,cL:34,hy:-.48,cY:20,hx:-.02,lx:.45,ly:.4},'o'),K(t+.23,{rx:.86,ry:1.05,rz:.08,ra:.4,cL:-14,nL:-16,hy:.12,cY:86,hY:72,hx:.24,lx:0,ly:-.1},'x'),K(t+.45,{rx:.6,ry:1.2,rz:.1,cL:-19,nL:-22,hy:.1,cY:92,hY:74,hx:.2,lx:0,ly:-.1},'o'),{t:2.3,p:{},all:1});
  s.hits.push([t+.14,t+.36,'haR',.55,140,5.5,9,.7,1]);s.push.push([t+.12,3.4]);
}
// 아래 + 약공격: 배치기. 배를 뒤로 뺐다가 튕겨 날려 보낸다
PIG.jd={d:.66,c:.38,sw:.13,tr:'belly',nt:1,armor:[.04,.18],hits:[[.17,.3,'belly',.56,72,8.4,3.4,.46,1]],push:[[.11,5.2]],k:[K(.13,{hx:-.26,hy:-.2,hL:20,cL:36,nL:22,lx:.5,ly:.3,rx:.3,ry:.3},'o'),K(.21,{hx:.46,hy:.02,hL:-27,cL:-30,nL:-8,lx:-.22,ly:.3,lz:-.62,rx:-.3,ry:.28,rz:.66,cY:52,hY:52,le:.6,re:.6},'x'),K(.34,{hx:.38,hy:-.02,hL:-22,cL:-24,nL:-10,lx:-.2,ly:.24,lz:-.6,rx:-.26,ry:.22,rz:.64,cY:52,hY:52,le:.5,re:.5},'o'),B0(.68)]};
const FISH={
  j1:{d:.27,c:.13,sw:.04,tr:'fA3',hits:[[.07,.15,'fA3',.24,30,2,.5,.22,0]],push:[[.03,2]],k:[K(.045,{a:20,as:.75,p:34,x:-.05},'o'),K(.095,{af:1,as:2.3,p:46,x:.28,c:-34,hd:-20,ka:1.35,b:44,bs:.9,yw:-8},'x'),K(.15,{af:1,as:2.3,p:46,x:.28,c:-34,hd:-20,ka:1.35,b:44,bs:.9,yw:-8}),B0(.28)]},
  j2:{d:.29,c:.14,sw:.05,tr:'fB3',hits:[[.08,.16,'fB3',.24,32,2,.6,.24,0]],push:[[.03,2.2]],k:[K(.05,{b:20,bs:.75,p:40,x:0},'o'),K(.1,{bf:1,bs:2.4,p:42,x:.32,c:-26,hd:-14,kb:1.35,a:44,as:.9,yw:-34,r:-10},'x'),K(.16,{bf:1,bs:2.4,p:42,x:.32,c:-26,hd:-14,kb:1.35,a:44,as:.9,yw:-34,r:-10}),B0(.31)]},
  j3:{d:.48,c:.36,sw:.1,tr:'fA3',hits:[[.13,.24,'fA3',.32,58,5,3,.42,0]],push:[[.1,3.4]],k:[K(.1,{a:-30,b:-30,as:.8,bs:.8,p:64,x:-.18,c:20,hd:-26,sq:.86},'o'),K(.165,{af:1,bf:1,as:2.5,bs:2.5,p:34,x:.4,c:-30,hd:-12,ka:1.5,kb:1.5,sq:1.12},'x'),K(.25,{af:1,bf:1,as:2.5,bs:2.5,p:34,x:.4,c:-30,hd:-12,ka:1.5,kb:1.5,sq:1.05}),B0(.5)]},
  h:{d:.72,c:9,sw:.2,tr:'fA3',hits:[[.25,.36,'fA3',.4,112,6,4.4,.5,1]],push:[[.21,4.6]],k:[K(.12,{a:-50,as:.7,p:58,x:-.2,yw:-62,c:24,hd:-10,sq:.86,ka:1.2},'o'),K(.225,{a:-90,as:.8,p:72,x:-.3,yw:-78,c:30,sq:.82,ka:1.8,b:80},'o'),K(.29,{af:1,as:3,p:32,x:.42,yw:6,c:-30,hd:-14,sq:1.18,ka:2.3,b:-10,bs:.9},'x'),K(.4,{af:1,as:2.8,p:32,x:.4,yw:6,c:-26,hd:-14,ka:2.2,b:-10}),B0(.74)]},
  up:{d:.56,c:9,sw:.12,tr:'s5',spin:-1,hits:[[.16,.34,'s5',.4,98,3.4,6,.5,1],[.16,.34,'s3',.32,98,3.4,6,.5,1]],push:[[.1,3.4]],k:[K(.11,{p:52,c:26,sq:.84,a:30,b:30,x:-.1},'o'),K(.29,{p:-200,c:-34,sw:.2,sq:1.1,a:10,b:10,x:.25},'io'),K(.42,{p:-332,c:22,sw:.4,a:60,b:60,x:.05},'o'),{t:.56,p:{p:-340},e:'io',all:1}]},
  sp:{d:.95,c:9,cost:34,sw:.2,tr:'head',voice:1,drill:[.22,.68,8.6],hits:[[.24,.68,'head',.36,140,6.5,5,.6,1]],k:[K(.2,{x:-.26,sq:.78,a:-62,b:-62,as:.8,bs:.8,c:10,hd:0,yw:-10,sw:2.4},'o'),K(.27,{x:.1,sq:1.24,a:-66,b:-66,as:.75,bs:.75,ao:4,bo:4,c:0,hd:0,yw:0,sw:1.6},'x'),K(.68,{x:.1,sq:1.22,a:-66,b:-66,as:.75,bs:.75,ao:4,bo:4,c:0,hd:0,yw:0,sw:1.6}),B0(.95)]},
  su:{d:4.0,c:9,cost:100,sw:.3,voice:2,hits:[],swarm:.45,armor:[0,3.9],k:[K(.2,{p:-14,a:10,b:10,c:26,sq:.86,y:-.1},'o'),K(.42,{p:72,a:158,b:158,as:1.9,bs:1.9,ka:1.7,kb:1.7,c:-26,hd:-34,y:.15,sq:1.1},'x'),K(2.6,{p:66,a:150,b:150,as:1.8,bs:1.8,ka:1.7,kb:1.7,c:-26,hd:-34,y:.1,sw:1.8}),K(3.15,{p:80,a:172,b:172,as:1.9,bs:1.9,ka:1.8,kb:1.8,c:20,hd:-30,x:-.2,y:.2,sq:.9},'o'),K(3.3,{p:14,af:1,bf:1,as:2.3,bs:2.3,ka:1.9,kb:1.9,c:-26,hd:-10,x:.3,sq:1.12},'x'),K(3.7,{p:14,af:1,bf:1,as:2.2,bs:2.2,ka:1.9,kb:1.9,c:-20,hd:-10,x:.25}),B0(4)]},
};
FISH.air=FISH.h;
// 아래 + 약공격: 바퀴 구르기. 몸을 말아 두 바퀴 구르며 세 번 때린다
FISH.jd={d:.62,c:.46,sw:.08,tr:'s5',spin:-2,ns:1,hits:[[.11,.19,.17,2.2,.6,0],[.24,.32,.17,2.2,.8,0],[.37,.47,.34,5,4.6,1]].flatMap(([a,b,q,kx,ky,kd])=>[['s5',.38],['head',.34],['s2',.34]].map(([n,r])=>[a,b,n,r,q*100,kx,ky,.3,kd])),push:[[.07,4.2],[.21,3.4],[.34,3.8]],k:[K(.09,{p:56,c:34,sq:.86,a:120,b:120,as:.8,bs:.8},'o'),K(.47,{p:-640,c:62,sq:.9,a:130,b:130,as:.75,bs:.75,x:.12},'l'),{t:.62,p:{p:-700},e:'o',all:1}]};
FISH.air={...FISH.up,d:.6,hits:FISH.up.hits.map(h=>{h=[...h];h[0]=.15;h[1]=.42;h[4]=66;return h}),push:[]};
const GW=.27,GP=.11,HP=1000,ARENA=5.15,C_MOUTH=12,_J=new V3;
// 덩치와 사거리 차이를 메우는 짝별 피해 보정 [공격자+맞는 쪽]
const VS={fishbeluga:0.64,belugafish:1.31,fishdino:0.90,dinofish:1.17,pigbeluga:0.68,belugapig:1.37,pigdino:1.01,dinopig:0.97,belugadino:1.32,dinobeluga:0.71,fishpig:1.14,pigfish:0.85,pigeonpig:1.13,pigpigeon:0.89,pigeonbeluga:0.81,belugapigeon:1.22,pigeonfish:1.46,fishpigeon:0.74,pigeondino:1.09,dinopigeon:0.96};
class Fighter{
  constructor(id,tex,W,i,alt){const C=this.C=CHAR[id];this.id=id;this.W=W;this.i=i;this.r=C.rig(tex[id]);if(alt)this.r.mat.color.set(C.alt);this.M=C.moves;this.base=C.base;this.jet=C.jet?new Jet(W.scene,tex.jet):null;this.bub=C.jet?new Blanket(this):null;this.sci=C.snip?new Shears(this):null;this.bar=C.snip?new Barber(this):null;this.son=C.sonic?new Sonic(this):null;this.let=C.sonic?new Speakers(this):null;this.ars=C.gun?new Arsenal(this):null;this.gn=0;this.body=bodyOf(id,this.r,C.arm||(C.fly?/^f[AB]/:/^(ha|fa|ua)/)).map(b=>({...b,x:0,y:0,z:0}));W.scene.add(this.r.g);
    this.trail=new Trail(W.scene,C.trail);this.trail2=new Trail(W.scene,C.trail);if(!C.fly)this.r.onStep=(x,p)=>{if(!this.air){Snd.play('step',p>.5?1.6:.8);W.fx.dust(x,p>.5?3:1,p>.5?.8:.45);if(p>.5)W.shake(.03)}};
    this.ctl={x:0,y:0,g:false};this.buf={};this.wins=0;this.mc=this.pfn=this.dd=0;this.boost=1;this.name=C.name;this.reset(0)}
  get ground(){return !this.C.fly}
  reset(x){this.hold=null;this.gn=0;this.gs=false;if(this.ars)this.ars.stop();if(this.bub)this.bub.stop();if(this.sci){this.sci.stop();this.bar.stop()}if(this.son){this.son.stop();this.son.gT=0;this.let.stop()}this.wig(false);this.hp=this.ghost=HP;this.gg=100;this.gl=false;this.gw=0;this.gt=9;this.gr=9;this.go1=false;this.gwin=this.gc=0;this.held=false;this.bl=this.bk=0;this.jg=this.cdm=this.kdn=0;this.rage=false;this.gok=true;this.lk=null;this.mp=this.keepMp??20;this.st='idle';this.t=0;this.x=x;this.y=this.ground?0:1.45;this.vx=this.vy=0;this.air=false;this.stop=0;this.combo=0;this.comboT=0;this.inv=0;this.mv=null;this.hitset=[];this.dmgd=0;this.flash=0;this.r.shut=0;this.hover=1.45;this.buf={};
    this.r.setFace(x<0?1:-1);Object.assign(this.r.s.x,this.base);for(const k in this.r.s.v)this.r.s.v[k]=0;this.r.g.position.set(this.x,this.y,0);if(this.ground){this.r.air=false;this.r.resetFeet()}}
  press(k){if(this.st=='trap'){if(this.hold&&this.hold.struggle)this.hold.struggle();return}if(this.bl>0){this.bl-=.13;this.bk=1}this.buf[k]=this.st=='atk'?.32:.22;if(k=='l')this.pd=this.ctl.y<-.4}
  take(k){if(this.buf[k]>0){this.buf[k]=0;return true}return false}
  go(st,t=0){this.st=st;if(st!='trap')this.hold=null;this.t=t;if(st!='atk')this.mv=null}
  get free(){return this.st=='idle'||this.st=='guard'}
  // 속도를 한 프레임에 바꾸지 않고 빠르게 가속한다
  surge(v,dt,a=330){this.vx+=clamp(v-this.vx,-a*dt,a*dt)}
  // 맞힌 순간부터 잠깐(c초) 뒤면 다음 기술로 이을 수 있다
  linked(c){return this.landed&&this.t>this.ht+c&&this.o.st!='block'&&this.o.st!='guard'}
  start(n){const m=this.M[n],hot=this.st=='atk'&&this.landed&&this.mn[0]=='j',link=this.st=='atk'&&this.mv&&!this.mv.spin&&!this.mv.turn&&!this.mv.drill;this.ge=false;this.gh=0;this.gp=true;if((m.shears||m.barber)&&this.bar.on||m.shears&&this.sci.on)return false;if(m.letters&&this.let.on)return false;if(m.cost){if(this.mp<m.cost)return false;this.mp-=m.cost}if(this.st=='atk')this.abort();this.from=link?{...this.r.s.x}:null;this.ht=9;this.chase=false;this.link=!!link&&this.comboT>0;this.mv=m;this.mn=n;this.go('atk');this.hitset=[];this.gn=0;this.gs=false;this.landed=false;this.swung=false;this.pi=0;this.pt=0;this.qk=false;this.swN=0;
    if(!(this.bl>0))this.r.want=Math.sign(this.o.x-this.x)||this.r.want;this.dir=this.r.want;
    if(this.C.sonic){if(m.say)Snd.vo(m.say,m.rate)}else if(m.voice){Snd.play(this.C.voice,m.voice)}else if(n=='h'||n=='up'||n=='j3'||n=='jd')Snd.play(this.C.voice,.7);
    if(hot&&(n=='h'||n=='up')){const a=m.hits.length?m.hits[0][0]:m.jet?m.jet.t[0]:m.guns?m.guns[0]:0;this.t=Math.max(0,a-.145)}
    if(n=='su'){Snd.play('super');this.W.superFlash(this)}return true}
  tryAttack(){const c=this.ctl;
    if(this.mp>=100&&this.take('u')&&!this.air)return this.start('su');
    if(this.mp>=34&&!this.air&&this.take('s'))return this.start('sp');
    if(this.air){if(this.take('h')||this.take('l'))return this.start('air');return false}
    if(this.take('h'))return this.start(c.y<-.4?'up':'h');
    if(this.take('l'))return this.start(c.y<-.4||this.pd?'jd':'j1');return false}
  center(out){out=out||{};const p=this.r.b[this.ground?'chest':'nk'].position;out.x=this.x+p.x*this.r.face;out.y=this.y+p.y+(this.ground?.05:0);return out}
  hurt(){const b=this.r.b,f=this.r.face,L=this.ground?[['head',.34,.1,0],['chest',.46,0,-.05],['hips',.42,0,.1],['shL',.24,0,0],['shR',.24,0,0]]:[['head',.24,.1,0],['nk',.26,0,0],['root',.26,0,0],['s2',.2,0,0]];
    return (this.C.hurt||L).map(a=>({x:this.x+(b[a[0]].position.x+a[2])*f,y:this.y+b[a[0]].position.y+a[3],r:a[1]}))}
  // 충돌체를 지금 자세로 옮긴다
  pose(){const B=this.r.b,fc=this.r.g.scale.x;for(const s of this.body){if(!s.p)continue;const b=B[s.b];_J.copy(s.p).multiply(b.scale).applyQuaternion(b.quaternion).add(b.position);s.x=this.x+_J.x*fc;s.y=this.y+_J.y;s.z=_J.z}
    const u=this.r.un.uPuff.value,P=this.C.puffBall;if(P){const s=this.puffS||(this.puffS={x:0,y:0,z:0,r:0,arm:false},this.body.push(this.puffS),this.puffS);s.x=this.x;s.y=this.y+P[0];s.r=u>.3?P[1]*u:-9}}
  // 내 자리에서 상대 몸 표면까지의 앞쪽 거리 (y, z 높이에서)
  surf(y,z,r){const d=this.r.g.scale.x;let m=9;for(const s of this.o.body){if(s.arm)continue;const R=s.r+r,h=R*R-Math.pow((s.y-y),2)-Math.pow((s.z-z),2);if(h>0)m=Math.min(m,(s.x-this.x)*d-Math.sqrt(h))}return m}
  gain(v){this.mp=Math.min(100,this.mp+v*(this.rage?1.5:1))}
  // 분노: 체력이 4분의 1 밑으로 떨어지면 한 판에 한 번, 힘과 기력이 솟는다
  rouse(){if(this.rage||this.hp<=0||this.hp>HP*.25||!this.W.live)return;this.rage=true;this.gain(20);this.W.rouse(this)}
  update(dt){
    if(!(this.stop>0))for(const k in this.buf)this.buf[k]-=dt;this.flash=Math.max(0,this.flash-dt*7);this.r.un.uFlash.value=this.flash*.8;
    if(this.rage){this.auT=(this.auT||0)-dt;if(this.auT<0&&this.hp>0){this.auT=.07;this.W.fx.aura(this.x,this.center().y,this.ground?.55:.35)}}
    // 자유롭게 움직인 지 잠깐 지나야 새로 맞기 시작한 것으로 친다
    if(this.free||this.st=='atk'||this.st=='jump'){this.frT=(this.frT||0)+dt;if(this.frT>.3)this.cdm=this.jg=this.kdn=0}else this.frT=0;
    this.comboT-=dt;if(this.comboT<0)this.combo=0;this.inv-=dt;this.ghost+=(this.hp-this.ghost)*(this.comboT>0||this.st=='hit'?0:1-Math.exp(-dt*5));
    if(this.snap&&this.stop>0){const k=this.stop;this.snap=false;this.stop=0;this.hard=4;this.update(.026);this.hard=0;this.stop=k}
    // 가드 입력: 짧게 눌러도 잠깐 유지되고, 멈춘 순간에 눌러도 기억한다
    {const g=this.ctl.g;if(g&&!this.gp){this.ge=true;this.gh=0}this.gp=g;if(!g&&!(this.gh>0))this.ge=false}
    if(this.stop>0){this.stop-=dt;const q=(this.shk||0)*Math.min(1,this.stop*9+.25),v=Math.sin(this.stop*205)*q;this.r.g.position.set(this.x+(this.air?v*.35:v),this.y+(this.air?v:0),0);this.flash=Math.max(0,this.flash-dt*4);this.r.update(dt*.3,1);return}
    this.t+=dt;const T={...this.base},c=this.ctl,o=this.o,r=this.r,pig=this.ground,toO=Math.sign(o.x-this.x)||1,play=this.W.live;let mul=1,sp=0;
    // 나는 선수는 떨어지거나 붙잡혔을 때만 공중 상태다. 이 표시가 남으면 맞은 자세에서 풀려나지 못한다
    if(!pig&&this.st!='fall'&&this.st!='trap')this.air=false;
    this.gh-=dt;if(this.gh>0&&play)c.g=true;
    // 가드 전환: 공격이 나오기 직전이나 거두는 동안에는 바로 막을 수 있다
    if(this.ge&&c.g&&play&&this.st=='atk'&&!this.air&&!['sp','su','air'].includes(this.mn)){const m=this.mv,j=this.mn[0]=='j',a0=m.hits.length?m.hits[0][0]:m.jet?m.jet.t[0]:m.guns?m.guns[0]:.12,a1=m.hits.length?Math.max(...m.hits.map(h=>h[1])):m.jet?m.jet.t[1]:m.guns?m.guns[1]:m.d*.6;if(this.t<Math.min(a0-.01,.24)||this.t>a1+(j?0:.05)||m.guns||this.t>a0&&this.swung&&j&&this.landed){this.abort();this.r.shut=0;this.go('guard')}}
    const spd=pig?2.35:3.5;r.aim=0;
    // 담요를 뒤집어쓴 동안에는 상대가 어디 있는지 몰라 저절로 돌아보지 못하고, 걷는 쪽을 본다
    if(this.bl>0){this.bl-=dt;if(this.free&&play&&c.x)r.want=Math.sign(c.x)}else if(this.free&&play&&o.st!='ko')r.want=toO;
    if(this.free||this.st=='jump'||(this.st=='atk'&&this.mn=='air'&&!0)){
      if(play&&this.st!='atk'&&this.tryAttack())return this.update(0);
    }
    switch(this.st){
      case'idle':case'guard':{
        const g=play&&c.g;if(g){if(this.st!='guard')this.gq=.13;this.dash=0}this.st=g?'guard':'idle';this.gq-=dt;if(g&&this.gq>0)mul=5.5;let mx=play?c.x:0;if(g)mx*=.25;
        if(play&&this.dash>0){this.dash-=dt;mx=this.dd*2.5}
        const back=mx*r.want<0;sp=mx*spd*(back?.82:1);
        this.vx+=(sp-this.vx)*(1-Math.exp(-dt*(pig?13:7)));
        if(pig){
          if(play&&c.y>.4&&!g&&!this.jl){this.go('jump');this.air=true;this.vy=7.4;this.vx=mx*3.1;this.jl=true;Snd.play('swing',.8);this.W.fx.dust(this.x,5,.8);r.s.kick('hy',-3);break}
          const cr=play&&c.y<-.4;if(cr)Object.assign(T,{hy:-.42,cL:24,nL:6,hx:-.04,lx:.6,ly:.42,rx:.44,ry:.38});
          else{const w=this.vx*r.want;T.hL+=w*2.6;T.cL+=w*3.4;T.hy-=Math.abs(w)*.018;const ph=r.time*8;if(Math.abs(w)>.4){T.lx+=Math.sin(ph)*.05;T.rx-=Math.sin(ph)*.05;T.cY+=Math.sin(ph)*6}
            const tm=r.time;T.lx+=Math.sin(tm*2.6)*.03;T.ly+=Math.cos(tm*2.6+.6)*.028;T.rx+=Math.sin(tm*2.6+1.8)*.028;T.ry+=Math.cos(tm*2.6+2.2)*.03;T.hy+=Math.sin(tm*5.2)*.012}
          if(g)Object.assign(T,{lx:.42,ly:.5,lz:-.02,rx:.46,ry:.42,rz:.16,cL:16,nL:16,hy:-.2,hx:-.08,cY:52});
        }else{
          const my=play&&c.y?c.y:clamp((1.15-this.y)*1.2,0,.5);this.vy+=((g?my*.2:my)*3.2-this.vy)*(1-Math.exp(-dt*7));
          const w=this.vx*r.want;T.p+=clamp(-w*5.5+this.vy*6,-34,34);T.c+=clamp(w*5,-20,20);T.x=Math.sin(r.time*2.1)*.03;T.y=Math.sin(r.time*3.1)*.05;T.r=Math.sin(r.time*1.6)*6;T.sw=1+Math.min(1,Math.abs(w)*.2);
          const bx=r.time*6;T.a+=Math.sin(bx)*13;T.b+=Math.sin(bx+2.6)*13;T.as+=Math.sin(bx+.4)*.1;T.bs+=Math.sin(bx+3)*.1;
          if(g)Object.assign(T,{p:54,a:96,b:104,as:1.25,bs:1.25,ao:4,bo:4,ka:1.45,kb:1.45,c:-6,hd:-34,x:-.1,sw:.4});
        }}break;
      case'jump':T.plant=0;T.flx=.28;T.frx=-.1;T.fly=clamp(.34-this.vy*.02,.1,.4);T.fry=clamp(.28+this.vy*.02,.1,.4);T.cL=this.vy>0?4:16;T.lx=.5;T.ly=.45;T.rx=.2;T.ry=.5;T.rz=.5;break;
      case'atk':{const m=this.mv,t=this.t;sampleKeys(m.k,this.base,this.hard&&m.hits.length&&!m.flurry&&!m.ns?Math.max(t,(m.hits.find(h=>t<=h[1]+.03)||m.hits[0])[1]-.015):t,T,this.from);{const l=this.lt||(this.lt={});for(const k in this.base)l[k]=T[k]}mul=this.ground?1.75:1.9;
        const oc=o.center(),me=this.center();
        if(pig)r.aim=this.C.pose?(m.tr=='tip'&&this.mn[0]=='j'?clamp(oc.y-this.y-1.35,-.7,1)*26:0):clamp(oc.y-(this.y+r.b.chest.position.y+.36),-.75,.7);else r.aim=clamp(Math.atan2(oc.y-(this.y+.05),Math.max(.35,(oc.x-this.x)*this.dir))/D2R,-55,55)*(this.mn=='h'||this.mn[0]=='j'?1:0);
        if(!pig&&this.mn!='sp'&&this.mn!='su'&&!this.chase){T.p+=r.aim*.45;const hy=clamp(oc.y-.12,.55,2.5)-this.y;this.vy+=(clamp(hy*5,-3,3)-this.vy)*(1-Math.exp(-dt*9))}
        this.vx*=Math.exp(-dt*(pig?9:7));if(!pig&&(this.mn=='sp'||this.mn=='su'))this.vy*=Math.exp(-dt*6);
        if(this.pt>0){this.pt-=dt;this.surge(this.pv,dt)}
        while(m.push&&this.pi<m.push.length&&t>=m.push[this.pi][0]){const gap=Math.abs(oc.x-me.x);this.pt=.05;this.pv=m.push[this.pi][1]*this.dir*(gap<.95?.15:1+clamp((this.W.near-2.2)*1.6,0,1.6));this.pi++}
        if(m.hits.length&&!m.run&&!m.drill&&!m.flurry&&!this.air&&!(this.bl>0)&&this.W.clash&&t<m.hits[0][0]&&t>.02){const g=this.W.gap,lt=this.mn[0]=='j';
          const cm=this.link&&o.st=='hit';if(g>.03&&g<(cm?2.4:lt?.7:.95)&&(o.x-this.x)*this.dir>0&&!['down','up','ko','fall'].includes(o.st))this.surge(this.dir*Math.max(this.vx*this.dir,Math.min((g-.01)/Math.max(.025,m.hits[0][0]-t)*1.15,cm?16:5.6)),dt,cm&&g>.5?620:330)}
        // 난타 초필살은 상대 앞까지 단숨에 달려든다
        if(m.flurry&&t>.2&&t<.46&&this.W.clash&&this.W.gap>.08){const g=Math.abs(o.x-this.x)-(this.W.near||1.2);if(g>0)this.vx=this.dir*Math.min(15,g/Math.max(.05,.44-t));if(Math.random()<dt*50)this.W.fx.dust(this.x,2,1)}
        if(m.run&&t>m.run[0]&&t<m.run[1]){this.vx=m.run[2]*this.dir*(this.landed?.35:1);if(Math.random()<dt*40)this.W.fx.dust(this.x-this.dir*.4,1,.9)}
        if(m.drill){if(t<m.drill[0]){this.da=clamp(Math.atan2(oc.y-this.y,Math.abs(oc.x-this.x))/D2R,-50,50);T.p=this.da}else if(t<m.drill[1]&&!this.bnc){const a=this.da*D2R;this.vx=Math.cos(a)*m.drill[2]*this.dir;this.vy=Math.sin(a)*m.drill[2];T.p=this.da;this.rr=(this.rr||0)+dt*1500;T.r=this.rr;if(Math.random()<dt*60)this.W.fx.add('sweat',this.x-this.dir*.5,this.y,rnd(-.3,.4),{l:.5,vx:-this.dir*2,vy:rnd(-1,1),s0:.09,s1:.3,o:.7})}
          else{T.r=Math.round((this.rr||0)/360)*360;if(this.bnc)T.p+=20}}
        if(m.swarm&&t>m.swarm&&!this.qk){this.qk=true;this.W.swarm(this)}if((m.shears||m.barber)&&t>(m.shears||m.barber)&&!this.qk){this.qk=true;(m.shears?this.sci:this.bar).start()}if(m.bubble&&t>m.bubble[0]&&!this.qk){this.qk=true;this.bub.start(m.bubble[1]-m.bubble[0])}if(m.jet)this.spray(m.jet,t,dt);if(m.wave&&t>m.wave&&!this.qk){this.qk=true;this.W.wave(this)}
        if(!this.swung&&t>=(m.sw||0)){this.swung=true;if(!m.sonic)Snd.play('swing',this.mn[0]=='j'?.8:1.5);if(this.mn=='sp'&&!pig)Snd.play('water')}
        if(m.flurry){const n=((t-.42)/.125)|0;if(n>this.swN&&n<9){this.swN=n;Snd.play('swing',1)}}
        if(m.quake&&t>m.quake&&!this.qk&&!this.landed&&!this.air){this.qk=true;Snd.play('land');this.W.shake(.12);this.W.fx.dust(this.x+this.dir*1.15,9,1.1)}
        if(m.jet&&this.jq){T.nL=lerp(T.nL,-(this.jA+C_MOUTH),this.jq);T.cL=lerp(T.cL,T.cL-this.jA*.35,this.jq)}
        this.checkHits(m,t);
        if(this.st!='atk')break;
        if(this.landed||t>.2){ // 연계
          if(this.mn[0]=='j'&&(t>m.c||this.linked({j1:.035,j2:.045}[this.mn]??.085))){if(this.landed){if(this.mp>=100&&this.take('u')){this.start('su');break}if(this.mp>=34&&this.take('s')){this.start('sp');break}if(this.take('h')){this.start(c.y<-.4?'up':'h');break}}
            const nx={j1:'j2',j2:'j3'}[this.mn];if(nx&&this.take('l')){this.start(c.y<-.4||this.pd?'jd':nx);break}}}
        // 강공격이나 대공기를 맞히면 필살기로 잇거나, 날아가는 상대를 쫓아가 내려찍는다
        if(this.landed&&(this.mn=='h'||this.mn=='up')&&!this.air&&o.st!='block'&&o.st!='guard'&&t>(m.guns?m.guns[1]:m.jet?m.jet.t[1]:m.hits.length?m.hits[0][0]:0)+(this.mn=='up'?.13:.09)){
          if(this.mp>=100&&this.take('u')){this.start('su');break}if(this.mp>=34&&this.take('s')){this.start('sp');break}
          if(!this.chased&&o.inv<=0&&!['ko','down','up'].includes(o.st)&&(this.take('l')||this.take('h'))){this.start('air');if(this.M.ch)this.mv=this.M.ch;this.chase=true;this.chased=true;this.dir=r.want=Math.sign(o.x-this.x)||this.dir;if(pig){this.air=true;this.y=.06;this.vy=4}this.W.fx.dust(this.x,10,1.3);this.W.fx.streak(this.x,this.y+(pig?1:0),this.dir);Snd.play('swing',1.6);this.W.tag(this,5);break}}
        // 돌진 필살기를 맞힌 뒤에도 초필살기나 추격타로 잇는다
        if(this.mn=='sp'&&m.hits.length&&this.linked(.1)&&!['ko','down','up'].includes(o.st)&&o.inv<=0){if(this.mp>=100&&!this.air&&this.take('u')){this.start('su');break}if(!this.chased&&this.take('l')){this.start('air');if(this.M.ch)this.mv=this.M.ch;this.chase=true;this.chased=true;this.dir=r.want=Math.sign(o.x-this.x)||this.dir;if(pig){this.air=true;this.y=.06;this.vy=4}this.W.fx.streak(this.x,this.y+(pig?1:0),this.dir);Snd.play('swing',1.6);this.W.tag(this,5);break}}
        // 추격: 상대가 떨어질 자리로 휘어 들어간다
        if(this.chase&&this.st=='atk'&&!this.landed&&t<.34&&o.st!='ko'){const k=Math.max(.045,(m.hits[0][0]+.05)-t),near=(this.W.near||1.2)*.72,gx=o.x+o.vx*k*.6-this.dir*near-this.x,gy=pig?Math.max(0,oc.y-(this.C.tall?1.15:.85))-this.y:clamp(oc.y+.25,.5,3.6)-this.y;
          this.surge(clamp(gx/k,-17,17),dt,520);this.vy=clamp(gy/k,-13,13)+(pig?19*dt:0);if(Math.random()<dt*60)this.W.fx.streak(this.x,this.y+(pig?1:0),this.dir)}
        if(this.chase&&this.landed&&pig){this.vy=Math.min(this.vy,.5)-dt*8;this.vx*=Math.exp(-dt*8)}
        if(this.mn=='air'){T.plant=0;T.fly=.25;T.fry=.2}
        if(t>=m.d||m.swarm&&t>2.1&&o.st!='trap'&&!this.W.busy())this.endAtk();}break;
      case'hit':{const p=(this.hp0||1)*(1-.75*clamp((this.t/(this.stun||.3)-.5)*2,0,1));
        // 얼굴을 맞으면 고개와 가슴이 젖혀지고 팔이 풀린다. 배를 맞으면 몸이 접힌다
        if(pig){const H=this.hs>0?{cL:-26,nL:-46,hL:-6,hx:-.2,hy:-.1,cY:62,nY:70,lx:.12,ly:.02,lz:-.62,rx:.02,ry:.1,rz:.7,nS:14}:{cL:46,nL:34,hL:12,hx:-.26,hy:-.24,cY:36,nY:36,lx:.34,ly:-.34,lz:-.2,rx:.3,ry:-.3,rz:.3,nS:-8};for(const k in H)T[k]=lerp(T[k],H[k],Math.min(1.25,p));T.jw=.9}
        else{Object.assign(T,{p:-40*p*this.hs+16,c:60*this.hs*p,hd:34*p,a:4,b:-30,ao:58,bo:58,x:-.22*p,sw:.3,r:30*this.hs*p,sq:.86})}
        r.shut=pig?.8:0;this.vx*=Math.exp(-dt*5.5);if(!pig)this.vy*=Math.exp(-dt*5);
        if(this.t>=this.stun&&!this.air||this.t>this.stun+2){r.shut=0;this.go('idle');this.inv=.08}}break;
      case'block':mul=2.2;Object.assign(T,pig?{lx:.36,ly:.5,lz:.02,rx:.4,ry:.42,rz:.2,cL:8,nL:20,hy:-.24,hx:-.18,cY:54}:{p:66,a:92,b:98,as:.95,bs:.95,ao:4,bo:4,ka:1.45,kb:1.45,hd:-36,x:-.2,sq:.88});this.vx*=Math.exp(-dt*7);if(!pig)this.vy*=Math.exp(-dt*7);if(this.t>this.stun)this.go('idle');break;
      case'fall':if(pig){const q=clamp(.35+this.t/.4,0,1);Object.assign(T,{jw:.7,plant:0,cL:lerp(-30,-84,q),hL:lerp(-14,-82,q),nL:lerp(-52,-70,q),hy:-.32,hx:-.1,lx:lerp(.5,.1,q),ly:.62,lz:-.55,rx:lerp(.5,.0,q),ry:.62,rz:.6,flx:.72,fly:lerp(.2,.62,q),frx:.52,fry:lerp(.1,.42,q)})}
        else{this.rr=(this.rr||0)+dt*640*(1-.0*this.t);Object.assign(T,{p:20+this.rr*.8,c:36,a:-20,b:30,ao:50,bo:50,sw:.3,sq:.95});}
        r.shut=pig?1:0;this.vy-=dt*17;this.air=true;this.vx*=Math.exp(-dt*.7);
        if(this.y<=.001+(pig?0:.18)&&this.vy<0){const v=-this.vy;Snd.play('land',pig?1.2:.4);if(!pig)Snd.play('flop',1);this.W.shake(pig?.2:.05);this.W.fx.dust(this.x,pig?16:6,pig?1.5:.8);if(this.slam){this.slam=false;this.bn=0;this.W.fx.quake(this.x,pig?1.25:.9);this.W.shake(.3);this.W.punch(.06);Snd.play('land',1.7)}
          if(v>4.2&&!this.bn){this.bn=1;this.vy=v*.3;if(!pig)this.vy=v*.42}else{this.vy=0;this.air=false;if(!pig){this.rr=0;r.s.x.p=((r.s.x.p%360)+540)%360-180}this.go(this.hp<=0?'ko':'down')}}break;
      case'down':case'ko':this.lie(T,dt);if(this.st=='down'&&this.t>(pig?.5:.62)){this.go('up');r.shut=0;if(++this.kdn>1){this.inv=1.5;const a=this.o;if(Math.abs(a.x-this.x)<2.6&&!['ko','down','fall','trap'].includes(a.st)&&a.mn!='su'){a.vx=Math.sign(a.x-this.x||-this.x)*6;this.W.fx.dust(this.x,12,1.2)}}}break;
      case'up':{const q=this.t/(pig?.72:.4);if(pig){const L=[[0,null],[.3,{plant:.2,cL:-12,hL:-28,nL:10,hy:-.68,hx:-.05,lx:-.25,ly:-.42,lz:-.5,rx:-.3,ry:-.42,rz:.6,flx:.6,frx:.25,fly:.02,fry:.02}],[.62,{plant:1,cL:46,hL:14,nL:22,hy:-.46,hx:.0,lx:.42,ly:-.5,rx:.36,ry:-.5}],[1,this.base]];
            const lay={};this.lie(Object.assign(lay,this.base),0);let a=lay,ta=0;for(const [tt,p] of L){if(!p)continue;const P={...this.base,...p};if(q<=tt||tt==1){const e=ease.io(clamp((q-ta)/(tt-ta),0,1));for(const k in P)T[k]=lerp(a[k],P[k],e);break}a=P;ta=tt}mul=.95}
          else{T.sw=2.2;this.vy+=(3.2-this.vy)*(1-Math.exp(-dt*8));T.p=52;T.a=-20;T.b=-20}
          this.vx*=Math.exp(-dt*8);this.inv=Math.max(this.inv,.35);if(q>=1){if(pig)r.resetFeet2?.();this.go('idle')}}break;
      case'trap':{const h=this.hold,q=this.t*7;this.vx=this.vy=0;if(!h){this.go('fall');this.bn=0;break}this.air=true;const g=1-Math.exp(-dt*12);this.x+=(h.x-this.x)*g;this.y+=(Math.max(.01,h.y-(pig?this.C.ch||1.12:0))-this.y)*g;
        if(pig)Object.assign(T,{plant:0,jw:.8,hy:-.22,cL:-6+Math.sin(q)*13,nL:-14+Math.sin(q*1.3)*14,cY:45+Math.sin(q*.7)*(h.spin?60:18),hY:45+Math.sin(q*.7)*(h.spin?60:14),lx:.6+Math.sin(q*1.7)*.3,ly:.55+Math.cos(q*1.7)*.35,rx:.3+Math.sin(q*1.7+2)*.3,ry:.6+Math.cos(q*1.7+2)*.3,flx:.4+Math.sin(q)*.14,fly:.3,frx:-.1-Math.sin(q)*.14,fry:.34});
        else Object.assign(T,{p:Math.sin(q*.6)*30+(h.spin?this.t*420:0),c:Math.sin(q*2)*42,hd:-Math.sin(q*2)*20,a:Math.sin(q*3)*60,b:-Math.sin(q*3)*60,sw:3});r.shut=0}break;
      case'win':if(pig){const p=this.t*4.4,b=Math.sin(p);const roar=this.t<1.5;Object.assign(T,roar?{jw:1.05,lx:.3,ly:.78,lz:-.78,rx:-.3,ry:.78,rz:.78,le:1,re:1,cY:22,hY:30,nY:26,cL:-13,nL:-20+Math.sin(this.t*26)*3,hy:.02}:{cY:20+b*9,hY:26,nY:24,cL:-7,nL:-8,hy:-.03+Math.abs(b)*.02,le:.7,re:.7,lx:b>0?.62:.38,ly:b>0?.42:.14,lz:b>0?-.35:.05,rx:b<0?.5:.44,ry:b<0?.46:.14,rz:b<0?.66:.32});if(!roar&&Math.sign(b)!=this.bs){this.bs=Math.sign(b);Snd.play('block',.6);r.s.kick('cL',-60)}}
        else{const q=this.t;const lp=q%2.4;this.vy=(1.7-this.y)*3+Math.sin(q*3)*.4;Object.assign(T,{p:48+Math.sin(q*6)*8,a:130+Math.sin(q*12)*30,b:130-Math.sin(q*12)*30,as:1.5,bs:1.5,ka:1.5,kb:1.5,c:-26,hd:-18,yw:-34,sw:1.5});if(lp>1.3){const z=ease.io((lp-1.3)/1.1);T.p=48+z*360;T.c=-60;this.wl=1}else if(this.wl){this.wl=0;r.s.x.p-=360}}
        this.vx*=Math.exp(-dt*6);break;
    }
    if(this.C.pose)this.C.pose(T,this,dt);
    // 이동
    if(pig&&this.air&&this.st!='fall'&&this.st!='trap')this.vy-=dt*19;r.g.rotation.z+=((this.st=='trap'?Math.sin(this.t*4.3)*.13:0)-r.g.rotation.z)*(1-Math.exp(-dt*9));
    if(this.st=='idle'||this.st=='guard')this.jl=play&&c.y>.4&&pig;
    this.x+=this.vx*dt;this.y+=this.vy*dt*(pig&&!this.air?0:1);
    if(pig&&this.y<=0){this.y=0;if(this.air&&this.st!='fall'){this.air=false;this.vy=0;Snd.play('land',.7);this.W.shake(.06);this.W.fx.dust(this.x,9,1);r.resetFeet();r.s.kick('hy',-3.4);r.s.kick('cL',130);if(this.st=='jump'||this.st=='atk'||this.st=='hit')this.go(this.st=='hit'?'hit':'idle')}}
    if(!pig){const grounded=['fall','down','ko','up'].includes(this.st);this.y=clamp(this.y,grounded?.18:.55,grounded?6:this.chase&&this.st=='atk'?3.6:2.75)}
    if(this.st=='fall'&&Math.abs(this.x)>ARENA&&this.x*this.vx>0&&Math.abs(this.vx)>2&&!this.wb&&this.y>.25&&play){this.wb=true;const d=Math.sign(this.x);this.vx*=-.42;this.vy=Math.max(this.vy,4.4);this.stop=.045;this.shk=.05;this.W.fx.wall(d*(ARENA+.45),this.center().y,d);this.W.shake(.26);this.W.punch(.05);Snd.play('land',1.5)}
    this.x=clamp(this.x,-ARENA,ARENA);
    r.air=this.air;r.vx=this.vx*(pig?1:r.want);r.vy=this.vy;r.g.position.set(this.x,this.y,0);
    if(this.jet)this.jet.update(dt,this,play);
    // 주먹은 상대 몸에 닿으면 멈추고, 겨눌 때는 서로의 가운데를 넘지 않는다
    r.front=this.W.clash&&o!==this&&this.st!='trap'&&o.st!='trap'&&this.st!='ko'&&this.st!='down'?(y,z,q)=>{const m=this.surf(y+this.y,z,q);return this.st=='atk'?m+.09:m>8?m:o.C.arms===false?m:Math.max(.42,m*.5+.2)}:null;
    if(!pig&&r.front)for(const k of 'ab'){const c=clamp(T[k+'f'],0,1);if(c>.2){const h=r.b[k=='a'?'fA1':'fB1'].position,m=this.surf(this.y+h.y,h.z,.05)-h.x+.12;if(m<8)T[k+'s']=Math.min(T[k+'s'],Math.max(.7,m/.34))}}
    r.t=T;let n=Math.max(1,Math.ceil(dt/.009));if(this.hard)mul*=this.hard;for(let i=0;i<n;i++)r.update(dt/n,mul);if(this.W.clash)this.pose();
    const m=this.mv,on=!!m&&!m.nt&&this.t>(m.sw||0)-.02&&this.t<(m.hits.length?m.hits[m.hits.length-1][1]+.05:0);const b=m&&m.tr||(pig?'haR':'fA3');r.world(b,_T);const wd=(this.mn=='h'||this.mn=='up'||this.mn=='air'||this.mn=='su'?1.7:this.mn=='j3'?1.3:1)*(pig?.2:.13);this.trail.update(_T,on,wd,dt);
    const b2=pig?(b=='haL'?'haR':'haL'):(b=='fA3'?'fB3':'fA3');r.world(b2,_T);this.trail2.update(_T,on&&(this.mn=='h'&&m.quake||this.mn=='su'||this.mn=='air'&&pig||this.mn=='j3'&&!pig),wd,dt);
  }
  lie(T,dt){if(this.ground)Object.assign(T,{plant:0,cL:-87+Math.sin(this.t*3)*1.2,hL:-86,nL:-76,hy:-.8,hx:-.05,cY:30,hY:30,nY:34,lx:.15,ly:-.12,lz:-.86,rx:.08,ry:-.12,rz:.86,flx:.74,fly:.06,frx:.7,fry:.05});
    else{const f=Math.abs(Math.sin(this.t*9))*Math.exp(-this.t*(this.st=='ko'?.8:.3));Object.assign(T,{p:4+f*12,r:74,yw:-12,c:Math.sin(this.t*18)*46*Math.exp(-this.t*(this.st=='ko'?.8:.3)),hd:Math.sin(this.t*18+2)*26*Math.exp(-this.t*(this.st=='ko'?.8:.3)),sw:.1,a:20,b:40,y:f*.22});if(dt){const s=Math.floor(this.t*9/Math.PI);if(s!=this.fs&&f>.05){this.fs=s;Snd.play('flop',.8);this.W.fx.dust(this.x,2,.5)}}}
    this.vx*=Math.exp(-(dt||0)*7);if(dt)this.vy=0;this.r.shut=this.ground?1:0;}
  endAtk(){if(this.mv.spin)this.r.s.x.p+=360*Math.abs(this.mv.spin);if(this.mv.turn)for(const k of this.mv.turn)this.r.s.x[k]-=360;if(this.mn=='sp'&&!this.ground){const s=this.r.s;s.x.r=((s.x.r%360)+540)%360-180;s.v.r=0;this.rr=0}this.bnc=false;this.r.shut=0;this.go(this.air?'jump':'idle')}
  abort(){if(this.st=='atk'){if(this.mv.spin){const s=this.r.s;s.x.p=((s.x.p%360)+540)%360-180}if(this.mv.turn)for(const k of this.mv.turn){const x=this.r.s.x;if(x[k]>this.base[k]+180)x[k]-=360}this.bnc=false}if(!this.ground){const s=this.r.s;s.x.r=((s.x.r%360)+540)%360-180;this.rr=0}}
  checkHits(m,t){const o=this.o,ul=this.mn=='su';if(o.st=='ko'||!ul&&(o.inv>0||o.st=='down'||o.st=='up'))return;
    for(let i=0;i<m.hits.length;i++){const h=m.hits[i];if(t<h[0]||t>h[1]||this.hitset[i])continue;const p=this.r.world(this.C.tall&&o.C.tall&&this.mn=='h'?'head':h[2],_S);const px=p.x+(this.ground&&h[2][0]=='h'&&h[2]!='head'?this.dir*.12:0);
      const ext=this.W.gap<.2?.62:.1;let best=null,bd=1e9;
      for(const c of o.hurt().concat(o.body)){if(c.arm||c.r<0)continue;const ax=(c.x-px)*this.dir,dx=ax>0?Math.max(0,ax-ext):Math.min(0,ax+.15),dy=(c.y-p.y)*(ul?.45:1),R=c.r+h[3],q=dx*dx+dy*dy;if(q<R*R){const w=Math.abs(dy)-c.r;if(w<bd){bd=w;best=c}}}
      if(best){m.hits.forEach((q,j)=>{if(Math.abs(q[0]-h[0])<.01)this.hitset[j]=true});
        const y=clamp(p.y,best.y-best.r*.8,best.y+best.r*.8),sf=this.surf(y,.1,.02),x=sf<8&&Math.abs(this.x+sf*this.dir-px)<.9?this.x+sf*this.dir:best.x-this.dir*best.r*.8;
        this.W.hits.push([o,this,h,x,y,{rem:Math.max(.05,m.d-t),mn:this.mn,ch:this.chase&&(o.air||o.y>.4)}]);if(m.drill){this.bnc=true;this.vx=-this.dir*3.4;this.vy=2.2}return}}}
  // 물줄기: 입에서 물 덩어리를 연속으로 뿜는다
  spray(j,t,dt){const o=this.o,r=this.r,m=r.mouth(_J);if(t<j.t[0]-.12){const oc=o.center();this.ja=j.fix??clamp(Math.atan2(oc.y-m.y+.05*Math.abs(oc.x-m.x),Math.max(.5,(oc.x-this.x)*this.dir))/D2R,j.lo??-j.aim,j.aim)}
    const q=clamp((t-j.t[0]+.18)/.16,0,1)*clamp((j.t[1]+.14-t)/.12,0,1);if(this.r.t)this.leanJ=q;const A=this.ja+(j.sweep?Math.sin((t-j.t[0])*9)*j.sweep:0);this.jq=q;this.jA=A;
    if(t<j.t[0]||t>j.t[1])return;this.jc=(this.jc||0)+dt;while(this.jc>0){this.jc-=.011;const a=(A+rnd(-1,1))*D2R;this.jet.emit(m.x-this.dir*this.jc*0,m.y,Math.cos(a)*j.v*this.dir+this.vx*.3,Math.sin(a)*j.v,j.w,j,this.dir)}
    this.js=(this.js||0)-dt;if(this.js<0){this.js=.1;Snd.play('jet',j.w*3.4)}
    if(Math.random()<dt*26)this.W.fx.splash(m.x+this.dir*.1,m.y,this.dir,j.w*2.6,.2);if(Math.random()<dt*70)this.W.fx.add('sweat',m.x,m.y,rnd(-.1,.4),{l:.7,vx:this.dir*rnd(2,j.v*.6),vy:rnd(-1.5,3),g:9,s0:rnd(.04,.1),s1:.03,o:.9});
    this.vx-=this.dir*dt*j.w*14;this.W.shake(j.w*.07)}
  wig(v){if(this.wg){this.wg.parent.remove(this.wg);this.wg=null}if(v&&this.C.wig){const w=this.wg=makeWig(),[b,x,y,z,sx,sy,sz,a]=this.C.wig;w.position.set(x,y,z);w.scale.set(sx,sy,sz);w.rotation.z=a||0;this.r.b[b].add(w)}}
  // 붙잡힘: 물방울이나 멸치 떼에 갇혀 떠오른다
  trap(h){if(this.guarding)this.W.gbreak(this);this.abort();if(!this.ground){const s=this.r.s;s.x.p=((s.x.p%360)+540)%360-180}this.go('trap');this.hold=h;this.air=true;this.stop=0}
  sting(a,d,x,y,sn){this.hp=Math.max(1,this.hp-d);a.dd+=d;this.cdm+=d;a.combo=a.comboT>0?a.combo+1:1;a.mc=Math.max(a.mc,a.combo);a.comboT=1.1;this.gain(1);this.W.popup(x,y,a.combo,d);if(!sn)this.W.fx.hit(x,y,a.dir,.5,'fish');Snd.play('hit',.55);this.flash=.45;this.W.shake(.05)}
  /* 방어 규칙: 누르고 있으면 방어력이 다할 때까지 막는다. 막아 낼 때마다 더 줄고, 바닥나면 무너져 잠시 못 움직인다.
     맞고 있는 도중에는 새로 눌러야 하고, 누른 뒤 잠깐(GW초) 안에 들어온 타격만 막는다. 닿기 직전에 누르면 완벽 방어 */
  get guarding(){return this.gwin>0&&(this.free||this.st=='block'||this.st=='hit')||this.held&&(this.free||this.st=='block')}
  guardTick(dt){const live=this.W.live,raw=!!this.ctl.g,ai=this.pfc!=null;let tap=raw&&!this.go1;this.go1=raw;
    if(ai){tap=this.gwin<=0&&this.gc<=0&&this.threat()&&(raw||this.st=='hit'&&this.luck());if(!this.thr)this.lk=null}
    if(this.stop<=0){const w=this.gwin;this.gwin-=dt;this.gc-=dt;this.gt+=dt;if(w>0&&this.gwin<=0&&!this.gok&&live){if(ai||this.st=='hit')this.gg=Math.max(1,this.gg-10);this.gw=.4}
      if(live&&!ai&&this.held&&this.free){this.gw=.45;this.gg-=dt*24;if(this.gg<=0)this.crush(0,.75)}
      this.gw-=dt;if(live&&this.gw<=0)this.gg=Math.min(100,this.gg+dt*(this.gl?38:26))}
    if(tap&&live&&!this.gl&&this.gwin<=0&&!['trap','fall','down','up','ko'].includes(this.st)){if(this.gc<=0){this.gwin=GW;this.gc=GW+.26;this.gok=false;this.gt=ai&&Math.random()>=this.pfc?GP:0}else this.gt=GP}
    if(!live)this.gwin=0;this.held=live&&raw&&!ai&&!this.gl;this.ctl.g=this.gwin>0||this.held;if(this.gl&&this.gg>=45)this.gl=false}
  // 컴퓨터용: 곧 닿을 공격이 있는가
  threat(){if(this.bl>0)return this.thr=false;const o=this.o,m=o.mv,t=o.t,x=this.x;let r=false;if(o.st=='atk'&&m){const L=m.hits.length?m.hits:m.jet?[[m.jet.t[0]+.06,m.jet.t[1]+.2]]:m.guns?[[m.guns[0],m.guns[1]+.1]]:[];r=L.some(h=>h[0]-t<.09&&t<h[1])}
    if(!r)r=[o.sci,o.bub,...(o.ars?o.ars.p:[])].some(p=>p&&p.on&&!p.v&&Math.abs(p.x-x)<1.5);return this.thr=r}
  luck(){if(this.lk==null||this.lm!==this.o.hitset){this.lm=this.o.hitset;this.lk=Math.random()<[0,.05,.12,.24][Math.round(this.lvl||0)]}return this.lk}
  crush(dir,t){this.gg=0;this.gl=true;this.gw=.5;this.ctl.g=false;this.gwin=0;this.held=false;this.ge=false;this.W.gcrush(this);this.go('hit');this.stun=t;this.hs=1;this.hp0=1.1;if(dir)this.vx=dir*3.4}
  // 구석에서는 때린 쪽이 밀려난다
  corner(a,dir,k){if(Math.abs(this.x)>ARENA-.25&&this.x*dir>0&&a.st=='atk'&&Math.abs(a.x-this.x)<3)a.vx-=dir*k*.75}
  hitBy(a,h,x,y,mel){const ult=h.ult||!!mel&&mel.mn=='su',soft=!h.ult&&ult&&!h[8];if(this.st=='trap'){const q=this.hold;if(q&&q.pop)q.pop();this.vy=0}const W=this.W,pig=this.ground,dir=a.dir;let dmg=h[4]*a.C.atk*(VS[a.id+this.id]||1)*(this.C.def||1)*(this.C.pad&&h[4]<60?this.C.pad:1)*(h.jet&&this.C.wet||1)*(this.C.fly?({shears:1.55,tip:1.55,voice:1.32}[h[2]]||1):1);if(ult)dmg=h[4];else dmg*=(a.rage?1.12:1);dmg*=a.boost;let [,,,,,kx,ky,stun,kd]=h;const lv=mel?({j1:0,j2:1,j3:2,jd:h[4]<45?0:2}[mel.mn]??(mel.mn=='su'&&!kd?0:mel.mn=='sp'||mel.mn=='su'?4:3)):h[4]>=130?4:kd||h[4]>=90?3:h[4]<40?0:1;
    // 기술을 쓰다 맞으면 카운터, 헛치고 거두다 맞으면 빈틈 공격
    const vm=this.st=='atk'&&this.mv,ve=vm&&(vm.hits.length?Math.max(...vm.hits.map(q=>q[1])):vm.guns?vm.guns[1]:vm.d*.7),ch=vm&&!(vm.armor&&this.t>vm.armor[0]&&this.t<vm.armor[1])&&!ult&&(mel||h[4]>=40)?this.t<=ve?1:2:0;if(ch)dmg*=1.2;const big=dmg>=90||kd||lv>2;
    const gd=this.guarding,arm=this.mv&&this.mv.armor&&this.t>this.mv.armor[0]&&this.t<this.mv.armor[1]&&(this.mn=='su'||!big);
    if(gd&&ult&&!soft)W.gbreak(this);
    if(gd&&(!ult||soft)){const pf=this.gt<GP,sm=(h[2]=='gun'||h.jet)&&h[4]<45;this.gok=true;this.gc=0;if(this.st=='hit'){this.abort();this.r.shut=0;a.combo=0}
      // 물줄기와 총알은 한 번 막으면 이어서 막히고, 다른 공격은 한 대마다 새로 눌러야 한다
      this.gwin=sm?Math.max(this.gwin,.2):0;
      if(pf){this.gg=Math.min(100,this.gg+12);this.gain(12);this.gw=.3;this.go('block');this.stun=.09;this.vx=dir*.8;this.gt=.1;a.landed=false;this.pfn++;W.perfect(this,x,y);W.fx.block(x,y);this.snap=true;this.shk=.012;this.stop=.07;if(mel&&a.st=='atk'&&!soft){a.stop=.07;a.vx=-dir*3.6;if(!(a.mv.armor&&a.mn=='sp')){a.abort();a.go('hit');a.stun=lv>2?.55:.4;a.hs=1;a.hp0=.7}}return}
      this.gw=.6;this.gg-=sm?2.4:[7,8,13,22,27][lv];if(this.gg<=0){this.stop=a.stop=.1;a.landed=true;this.shk=.06;this.snap=true;W.fx.block(x,y);this.crush(dir,1.05);return}
      W.guard(this,x,y,lv);dmg=Math.round(dmg*.12);this.hp=Math.max(1,this.hp-dmg);this.go('block');this.stun=mel?lv<2?Math.max(.17,mel.rem-.035):Math.max(.2,mel.rem-(lv<3?.08:.17)):big?.32:.2;this.vx=dir*(soft?.7:big?4.5:2.6);if(!soft)a.vx-=dir*1.4;a.landed=true;a.gain(3);this.gain(5);this.stop=a.stop=.6*[.06,.07,.09,.13,.15][lv]*(h[2]=='gun'?.4:1);this.shk=.022;this.snap=true;this.corner(a,dir,kx*.8);(h.jet?W.fx.splash(x,y,-dir,1.1,.28):W.fx.block(x,y));Snd.play('block');W.shake(.04);this.r.s.kick('cL',-110);if(!pig){this.r.s.kick('p',160)}return}
    a.combo=a.comboT>0&&(this.st=='hit'||this.st=='fall'||this.st=='trap')?a.combo+1:1;a.comboT=1.25;if(a.combo==1){a.chased=false;this.wb=false}dmg=Math.round(ult?dmg:dmg*Math.max(.45,1-.09*(a.combo-1)));
    // 약한 공격이 여섯 번 이어지면 쓰러져 빠져나온다. 구석에서 끝없이 맞지 않게
    // 공중에 뜬 상대는 다섯 번까지만 이어 때릴 수 있고, 한 번에 많이 맞은 뒤에는 피해가 줄어든다
    if(this.st=='fall'&&!ult)this.jg+=(h[2]=='gun'||h.jet)&&h[4]<45?.34:1;if(ult&&this.cdm>200&&dmg>9)dmg=Math.round(dmg*.7);if(!ult&&this.cdm>260)dmg=Math.max(1,Math.round(dmg*.45));this.cdm+=dmg;
    const out=!ult&&(lv<3&&a.mn!='su'&&!h.jet&&a.combo>=(mel?6:12)||this.jg>=5||this.cdm>420);if(out){kd=1;ky=4.5;kx=Math.max(kx,4)}
    this.hp=Math.max(0,this.hp-dmg);a.dd+=dmg;a.mc=Math.max(a.mc,a.combo);this.rouse();if(mel&&!a.landed)a.ht=a.t;a.landed=true;Snd.play('combo',a.combo);if(mel&&lv>1||big)W.impact(a,this,lv,!!ch);a.gain(h.jet||h[2]=='gun'&&h[4]<40?2:a.mn=='su'?0:big?13:8);this.gain(big?9:5);W.popup(x,y,a.combo,dmg);
    const pow=mel?[.6,.8,1.1,1.45,1.7][lv]*(ch?1.15:1):clamp(dmg/70,.55,1.6);if(h.jet){W.fx.splash(x,y,dir,rnd(1,1.5),.32);W.fx.splash(x,y,-dir,rnd(.6,1),.26);Snd.play('jet',1.3)}else{W.fx.hit(x,y,dir,pow,this.C.fly?'fish':'');Snd.play('hit',clamp(pow,.6,1.4))};if(h[2][0]=='f'||a.C.brass&&h[2][0]=='h'&&h[2]!='head')Snd.play('brass',pow);if(h[2]=='belly'){Snd.play('flop',1.5);a.r.jolt(dir,2.2)}if(h[2]=='tip'){W.fx.slash(x,y,1+pow*.5);W.fx.hair(x,y,this.C.hair,4+pow*4)}if(h[2]=='tip'||h[2]=='shears')Snd.play('snip',1.3);this.flash=1;W.shake(mel?[.03,.05,.1,.19,.24][lv]:.05+.09*pow);if(lv>1&&h[2]!='gun'){W.fx.burst(x,y,dir,pow,a.C.trail);W.punch([0,0,.035,.075,.1][lv]*(ch?1.35:1));if(lv>2&&!(ult&&!kd)){W.lines(x,y,lv>3||ch?1:.75);W.roll(dir*(lv>3?1.25:1))}}if(ch){W.tag(a,ch);W.fx.counter(x,y,pow)}W.cheer(.25+pow*.35);
    const lt=h[2]=='gun'&&h[4]<40,st=this.hp<=0?.15:lt?.022:([.034,.044,.066,.09,.115][lv]*(mel&&mel.mn=='su'&&lv<1?.55:1)+(ch&&mel?.02:0));this.stop=a.stop=st;this.shk=[.035,.045,.065,.09,.1][lv]*(lt?.5:1);a.shk=0;this.snap=!lt;if(mel)a.snap=true;if(ch==1&&lv>2&&this.hp>0)W.slowmo(.6,.16);
    if(arm&&this.hp>0){this.r.s.kick(pig?'cL':'p',-90);return}
    this.abort();this.hs=y>(this.center().y+(pig?.15:0))?1:-1;this.hp0=clamp(.6+pow*.55,.8,1.55);
    const s=this.r.s;if(pig){s.kick('cL',(this.hs>0?-420:260)*pow);s.kick('nL',-760*pow*(this.hs>0?1:.3));s.kick('nY',rnd(-300,300)*pow);s.kick('hx',-1.8*pow);s.kick('cS',rnd(-160,160));this.r.jolt(dir,pow);if(s.x.nk!==undefined)s.kick('nk',(this.hs>0?-520:380)*pow)}
    else{s.kick('p',-620*pow*this.hs);s.kick('c',700*pow);s.kick('yw',rnd(-500,500));s.kick('sq',-4*pow);s.kick('hd',500*pow)}
    if(Math.random()<.5||big)Snd.play(this.C.voice,big?1.2:.7);
    this.vx=dir*kx*(pig?.85:1.15);
    if(kd||this.hp<=0||(this.air&&pig)){this.go('fall');this.bn=0;this.rr=0;this.vy=this.hp<=0?Math.max(5.2,ky*(pig?.8:1)):Math.max(3.2,ky*(pig?.72:.95));if(ky<0&&!pig)this.vy=-4;this.vx=dir*Math.max(kx*(pig?.62:.85),2.6);this.air=true;if(out){this.inv=1.15;if(mel)a.vx-=dir*3.6};
      if(mel&&(mel.mn=='up'||mel.mn=='h')&&this.hp>0&&!out&&ky>0){this.vy=Math.max(this.vy,mel.mn=='up'?pig?8.2:6:pig?5.6:4.6);if(mel.mn=='up')this.vx=dir*2.1}
      if(mel&&mel.mn=='air'&&mel.ch){this.vy=-10;this.vx=dir*2.4;this.slam=true;if(this.hp>0)W.slowmo(.6,.16)}}
    else{this.go('hit');this.corner(a,dir,kx);this.stun=(mel?Math.max(stun,mel.rem+[.05,.07,.17,.1,.1][lv]):stun)+(ch?.07:0);if(!pig)this.vy=this.hs>0?-.8:ky*.5}
    if(this.hp<=0)W.ko(this,a)}
}
/* ---------------- 인공지능 ---------------- */
class AI{
  constructor(f,lv){this.f=f;this.lv=lv;f.pfc=[0,.12,.22,.3][lv];f.lvl=lv;this.t=0;this.p='in';this.g=0;this.ft=0}
  update(dt){this.now=(this.now||0)+dt;const f=this.f,o=f.o,c=f.ctl,lv=this.lv,W=f.W,z=f.C.jet||f.C.gun;if(!W.live){c.x=c.y=0;c.g=false;return}if(f.bl>0&&f.st!='trap'){this.bt=(this.bt||0)-dt;if(this.bt<0){this.bt=rnd(.2,.5);this.bx=[-1,0,1][Math.random()*3|0];if(Math.random()<[.25,.4,.5,.6][lv])f.press('l')}c.x=this.bx||0;c.y=0;c.g=false;return}if(lv>2)return this.master(dt);
    const dx=o.x-f.x,d=Math.abs(dx),s=Math.sign(dx)||1,oy=o.center().y;this.t-=dt;this.g-=dt;this.ft-=dt;
    // 서로 눈치만 보고 있지 않게 한다
    this.lull=f.st=='idle'&&o.st!='atk'?(this.lull||0)+dt:0;if(this.lull>[2.6,1.8,1.3][lv]){this.p=d<(W.near||1.2)+.3?'hit':'in';this.t=.5}
    if(f.st=='trap'){if(Math.random()<dt*[2,4,7][lv])f.press('l');return}
    const bb=o.bub;if(bb&&bb.on&&!bb.v&&bb.fly&&Math.abs(bb.x-f.x)<1.9){if(this.sb!=bb.id){this.sb=bb.id;if(Math.random()<[.15,.38,.6][lv])this.g=.7}}
    // 방어 반응
    if(o.st=='atk'&&o.mv!==this.seen){this.seen=o.mv;if(d<(o.mn=='sp'||o.mn=='su'?6:o.mv.jet?3.2:o.mv.guns?7:2.6)&&Math.random()<[.18,.45,.72][lv]){if(o.mn=='su'){this.p='out';this.t=.9}else this.g=o.mv.jet?o.mv.jet.t[1]+.15:o.mv.guns?o.mv.guns[1]+.1:.45}}if(o.st!='atk')this.seen=null;
    c.g=this.g>0&&f.free&&f.gg>[0,14,24][lv];
    if(this.t<=0){this.t=rnd(.12,.34)+[.32,.12,0][lv];const r=Math.random();const rg=Math.max(f.C.reach||(f.ground?1.72:1.62),(W.near||0)+.12),z=f.C.jet||f.C.gun;
      if(d>rg+1.4)this.p=z?(r<.42?'in':r<.55?'wait':'sp'):r<.8?'in':r<.9?'wait':'sp';else if(d>rg)this.p=r<(z?.5:.72)?'in':r<(z?.58:.86)?'wait':'sp';else this.p=r<[.5,.72,.86][lv]?'hit':r<.93?'out':'wait';
      if(!f.ground&&r>.75)this.yo=rnd(-.5,.75);
      if(['down','up','ko'].includes(o.st))this.p=r<.6?'out':'wait';if(o.st=='trap')this.p=d>rg?'in':'hit'}
    c.y=0;c.x=0;if(this.p=='in')c.x=s;if(this.p=='out')c.x=-s*.9;
    if(!f.ground){const ty=clamp((this.p=='hit'||this.p=='in'&&d<2.4?oy+.05:1.5+(this.yo||0)),.7,2.5);c.y=clamp((ty-f.y)*3,-1,1);if(Math.abs(c.y)<.15)c.y=0}
    else if(o.y>2.15&&d<1.6&&this.p=='hit'&&Math.random()<.04)c.y=1;
    if(this.ft<=0){
      if(this.p=='hit'&&d<Math.max(f.C.reach?f.C.reach+.15:f.ground?1.85:1.75,(W.near||0)+.2)){const r=Math.random();const high=f.ground&&oy>2;
        if(f.mp>=100&&r<.7)f.press('u');else if(f.mp>=34&&r<.12+.1*lv)f.press('s');else if(high){c.y=-1;f.press('h')}else if(r<.22){c.y=r<.1?-1:c.y;f.press('h')}else{if(Math.random()<.16)c.y=-1;f.press('l')}
        this.ft=f.st=='atk'&&f.landed?rnd(.07,.14):rnd(.16,.3)+[.45,.16,0][lv]}
      else if(this.p=='sp'){if(f.mp>=100&&(!f.ground||f.C.jet||f.C.snip||f.C.sonic||f.C.gun))f.press('u');else if(f.mp>=34&&(!z||Math.random()<.6))f.press('s');else if(f.C.jet&&d<3||f.C.gun&&d<5&&Math.random()<.45){if(oy>2.3)c.y=-1;f.press('h')}this.p='in';this.ft=f.C.jet?.9:.6}
      else if(f.ground&&f.st=='jump'&&f.vy<2){f.press('h');this.ft=.5}}
    if(f.st=='atk'&&f.mn[0]=='j'&&f.landed&&this.ft<=0&&Math.random()<[.3,.7,.95][lv]){if(f.mn=='j3'||f.mn=='jd'){const q=Math.random();if(q<.5)c.y=-1;f.press(f.mp>=34&&q>.72?'s':'h')}else{if(f.mn=='j2'&&Math.random()<.35)c.y=-1;f.press('l')}this.ft=.1}
    if(f.st=='atk'&&(f.mn=='h'||f.mn=='up')&&f.landed&&!f.chased&&this.cs!==f.hitset){this.cs=f.hitset;if(Math.random()<[.12,.4,.75][lv])this.cq=.3}if(this.cq>0){this.cq-=dt;if(f.st=='atk')f.press('l')}
  }
  /* 초고난이도: 능력치는 그대로 두고 싸우는 방식만 바꾼다.
     상대 동작을 0.1초쯤 뒤에 알아보고 막은 뒤 빈틈을 찌르고, 연속기를 끝까지 잇고, 상대가 자주 쓰는 기술을 기억한다 */
  master(dt){this.think(dt);if(this.f.ctl.g&&this.f.gg<12)this.f.ctl.g=false}
  think(dt){const f=this.f,o=f.o,c=f.ctl,W=f.W,C=f.C,m=o.mv,dx=o.x-f.x,d=Math.abs(dx),s=Math.sign(dx)||1,oy=o.center().y,go=k=>{f.press(k);this.ft=rnd(.05,.1)};
    if(!this.mem){this.mem={};this.agg=0;this.idle=9}this.ft-=dt;this.agg*=Math.exp(-dt*.45);this.idle=o.st=='atk'?0:this.idle+dt;this.t-=dt;c.x=c.y=0;c.g=false;
    if(f.st=='trap'){if(Math.random()<dt*10)f.press('l');return}
    const rg=Math.max(C.reach||(f.ground?1.72:1.62),(W.near||0)+.12),hit=C.reach?C.reach+.1:f.ground?1.82:1.72,near=d<Math.max(hit,(W.near||0)+.2),floor=['down','up','ko'].includes(o.st);
    // 상대 기술 읽기: 자주 쓴 기술일수록 잘 막는다
    if(o.st=='atk'&&m){
      if(m!==this.seen||o.t<this.ot){this.seen=m;const n=this.mem[o.mn]=(this.mem[o.mn]||0)+1;this.agg=Math.min(5,this.agg+1);this.see=rnd(.07,.12);if(this.pre)this.see=0;this.ok=f.st=='block'||this.pre||Math.random()<Math.min(.95,.8+n*.02)}
      this.ot=o.t;if(o.mn=='su'){if(f.free){c.x=-s;if(o.t<.5)this.dash(-s)}return} // 초필살은 막을 수 없으니 피한다
      const end=o.mn=='su'||(o.mn=='j1'||o.mn=='j2')&&this.agg>1.1?m.d:m.hits.length?Math.max(...m.hits.map(h=>h[1])):m.guns?m.guns[1]+.12:m.jet?m.jet.t[1]+.12:m.hov?m.hov[1]:m.d*.8;
      const far=m.guns?5.9:m.jet?4.6:o.mn=='su'||o.mn=='sp'?9:(W.near||1.2)+1.5;
      // 총알이 닿지 않는 곳에서 기다리다가 연사가 끝날 즈음 파고든다
      if(m.guns&&f.free&&d>4.2){if(d>far){c.x=o.t>.5?s:0;return}if(o.t<.16){c.x=-s;return}}
      // 느린 기술은 나오기 전에 끊고, 어디서든 닿는 초필살기는 상대가 손을 못 거둘 때 쓴다
      const open=m.hits.length?m.hits[0][0]:m.guns?m.guns[0]:m.jet?m.jet.t[0]:9;
      if(f.free&&this.ft<=0&&this.ok&&o.t>this.see){if(near&&open<9&&open-o.t>f.M.j1.hits[0][0]+.03&&!(m.armor&&m.armor[0]<o.t+.1)){go('l');return}
        if(f.mp>=100&&(!f.ground||C.gun||C.jet&&d>2.2&&!m.guns||C.snip)&&o.mn!='su'&&m.d-o.t>.45&&(!m.guns||d>2)){go('u');return}}
      if(this.ok&&o.t>this.see&&o.t<end&&d<far){if(f.free||f.st=='block'){c.g=true;return}}
      // 헛친 빈틈 찌르기
      if(o.t<end&&f.free&&d<far&&!m.guns&&(m.armor||o.t>.05)){if(d<(W.near||1.2)+1)c.x=-s*.9;c.g=o.t>.16;return}
      if(o.t>=end&&f.free&&this.ft<=0&&m.d-o.t>.12){const left=m.d-o.t;if(near&&C.jet&&left>.17){c.y=-1;go('h')}else if(near)go(f.mp>=100&&!C.jet?'u':C.jet?'l':f.mp>=34&&left>.3?'s':left>.42?'h':'l');else if(d<rg+1.6){c.x=s;this.dash(s)}return}
    }else this.seen=null;
    // 몰아치는 상대에게는 다음 공격을 미리 막고, 기술이 끝나는 순간 반격한다
    if(f.st=='block'){c.g=true;return}
    if(o.free&&this.agg>1.1&&this.idle<.24&&d<(W.near||1.2)+.9){if(!this.pw){this.pw=true;this.pre=Math.random()<Math.min(.96,.45+this.agg*.2)}if(this.pre&&f.free){c.g=true;return}}else{this.pw=false;if(o.st!='atk')this.pre=false}
    // 날아다니는 것 막기
    const pr=o.bub&&o.bub.on&&!o.bub.v&&Math.abs(o.bub.x-f.x)<1.7||o.sci&&o.sci.on&&Math.abs(o.sci.x-f.x)<2.1||o.ars&&(o.ars.b.some(b=>b.on&&b.h&&(f.x-b.x)*b.vx>0&&Math.abs(b.x-f.x)<3.2)||o.ars.p.some(p=>p.on&&Math.abs(p.x-f.x)<.8&&p.y<3));
    if(pr&&f.free){if(!this.pr){this.pr=true;this.pk=Math.random()<.86}if(this.pk){c.g=true;return}}else if(!pr)this.pr=false;
    // 연속기: 맞은 것을 확인하고 끝까지 잇는다
    if(f.st=='atk'&&f.landed&&(f.mn=='h'||f.mn=='up')&&o.st!='block'){if(this.ft<=0)go(f.mp>=100&&!C.jet?'u':!f.chased?'l':f.mp>=34?'s':'l');return}
    if(f.st=='atk'&&f.landed&&f.mn[0]=='j'){if(this.ft<=0){const bl=o.st=='block'||o.st=='guard';if(C.jet&&this.agg>1.1&&f.mn!='j3'&&f.mn!='jd'&&o.st!='hit'){this.back=.3;this.ft=.3}else if(f.mn=='j3'||f.mn=='jd')go(bl?'l':f.mp>=100&&!C.jet?'u':f.mp>=34&&Math.random()<.45?'s':(c.y=Math.random()<.6?-1:0,'h'));else if(!bl||Math.random()<.5){if(f.mn=='j2'&&Math.random()<.4)c.y=-1;go('l')}}return}
    if(!f.ground){const q=near||d<2.4?oy+.05:1.45+Math.sin(this.now/.7)*.35;c.y=clamp((clamp(q,.7,2.5)-f.y)*4,-1,1);if(Math.abs(c.y)<.12)c.y=0}
    if(!f.free){if(f.ground&&f.st=='jump'&&f.vy<2&&d<1.6&&this.ft<=0)go('h');return}
    if(floor||o.inv>.15){// 일어나는 상대에게는 맞지 않을 거리에서 다시 압박을 준비한다
      const w=rg+.55;if(Math.abs(d-w)>.2)c.x=d>w?s:-s*.9;return}
    const guard=o.guarding,stun=o.st=='hit'||o.st=='trap';
    if(this.t<=0){this.t=rnd(.14,.3);const r=Math.random();
      if(guard)this.p=r<(o.gg<45?.85:.62)?'hit':r<.85?'bait':'sp';else this.p=stun?'hit':r<.74?'hit':r<.9?'bait':'sp'}
    const shoot=C.jet||C.gun||C.snip;
    if(this.back>0){this.back-=dt;c.x=-s;this.dash(-s);return}
    if(C.jet&&f.mp>=100&&d>2.5&&!guard&&this.ft<=0&&(o.st=='atk'&&!m.guns||stun||o.air||Math.random()<dt*2)){go('u');this.ft=.6;return}
    if(this.p=='bait'&&!stun){const w=rg+.75;c.x=d<w-.1?-s*.9:d>w+.25?s:0;if(shoot&&d>rg+.6&&this.ft<=0&&!guard&&Math.random()<dt*2.2){go(f.mp>=34&&Math.random()<.5?'s':'h');this.ft=.5}return}
    if(near){if(this.ft>0)return;const r=Math.random();
      if(f.ground&&oy>2.05||o.air&&o.y>.6){c.y=-1;go('h')}
      else if(stun&&f.mp>=100&&!C.jet)go('u');else if(stun&&f.mp>=34&&r<.5&&!C.jet)go('s');
      else if(C.jet&&this.agg>1.6&&r<.45){this.p='bait';this.t=.8;this.back=.35}
      else if(guard&&o.gg<30&&r<.6)go('h');else if(r<.1){c.y=-1;go('h')}else if(r<.18&&!guard)go('h');else{if(r>.86)c.y=-1;go('l')}
      if(guard)this.ft=rnd(.08,.2);return}
    c.x=s;
    if(this.ft<=0&&shoot&&d>rg+(C.jet?.5:1.1)&&(!C.gun||d<5)&&!guard&&Math.random()<dt*2.6){go(f.mp>=34&&Math.random()<.45?'s':'h');this.ft=.45}
    else if(this.ft<=0&&f.mp>=34&&!shoot&&d>1.9&&d<3.6&&!guard&&o.st=='atk'&&!m.guns){go('s')}
    else if(d<rg+1.9&&d>rg+.35)this.dash(s)
  }
  dash(s){const f=this.f;this.dc=this.dc??-9;if(f.free&&!(f.dash>0)&&this.now-this.dc>.65&&Math.random()<.35){this.dc=this.now;f.dash=.2;f.dd=s;f.inv=Math.max(f.inv||0,.12);Snd.play('swing',.7)}}
}
