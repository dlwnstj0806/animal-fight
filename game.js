// 게임 진행: 화면 전환, 선수 선택, 카메라, 입력, 라운드
'use strict';
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],EMPTY=2;
const ren=new THREE.WebGLRenderer({canvas:$('#view'),antialias:true,powerPreference:'high-performance'});ren.outputEncoding=THREE.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;const SMALL=matchMedia('(pointer:coarse)').matches;
const arena=new THREE.Scene,studio=new THREE.Scene,root=new THREE.Group,cam=new THREE.PerspectiveCamera(33,1,.1,80);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rol={x:0,v:0};let sfloor,pz=0,F=[],ai=[],fx,stage,sLight,wave,tex={},mode='load',timer=60,round=1,slow=1,slowT=0,shk=0,time=0,last=0,cd={x:0,y:1.5,z:11,lx:0,ly:1.3},zoom=0,zf=null,paused=false,seq=[],demo=0,side=0;
let gm='vs',run={n:0,best:0,q:[]},dummy=0,dusk=0,ghosts;try{run.best=+localStorage.getItem('fishrun')||0}catch(e){}
let opt={p:['beluga','pig'],two:false,lv:1};try{const s=JSON.parse(localStorage.getItem('fishmarket')||'{}');if(s.p&&s.p.every(i=>CHAR[i]))opt.p=s.p;if(s.lv>=0&&s.lv<4)opt.lv=s.lv}catch(e){}
const save=()=>{try{localStorage.setItem('fishmarket',JSON.stringify(opt))}catch(e){}};
const later=(t,f)=>seq.push({t,f});
const W={hits:[],scene:root,live:false,clash:false,near:1.2,gap:9,get fx(){return fx},
  shake(v){shk=Math.max(shk,calm?v*.25:v)},cheer(v){stage.cheer(v);if(v>.6)Snd.play('cheer',v)},
  popup(x,y,n){const f=F.find(q=>q.combo==n&&q.comboT>1)||F[0];if(n>1&&f.i<2){const e=$('#combo'+f.i);e.style.setProperty('--z',Math.min(1.3,1+n*.03));e.classList.toggle('hot',n>4);e.firstElementChild.textContent=n;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}},
  // 큰 타격: 카메라가 훅 다가갔다 물러난다. 카운터: 잠깐 느려진다
  roll(d){if(!calm)rol.v+=d*.55},lines(x,y,p){speed.go(x,y,p)},
  punch(v){pz=Math.max(pz,calm?0:v)},slowmo(v,t){if(slowT<=0&&(!calm||net.live)){slow=v;slowT=t}},
  tag(f,k){if(mode!='fight'||f.i>1)return;const e=$('#tag'+f.i);e.textContent=['','카운터','빈틈 공격','방어','방어 불가','추격','방어 붕괴','완벽 방어'][k];e.className='tag';void e.offsetWidth;e.className='tag on'+['','','',' gd',' ct',' cs',' ct',' cs'][k]+(k==1?' ct':'')},
  guard(f,x,y,lv){barrier.hit(f,x,y,lv);this.tag(f,3)},
  // 묵직한 타격: 배경이 순간 어두워지고 선수만 떠오른다. 내 타격은 손끝에도 전해진다
  impact(a,v,lv,ch){if(mode!='fight')return;if(!calm)dusk=Math.max(dusk,[0,0,.42,.8,.95][lv]*(ch?1.1:1));if(a===mine()&&!opt.two)buzz(lv>2?26:12);if(lv>2&&v.y<.6)fx.add('ring',v.x,.25,.2,{l:.34,s0:.5,s1:3,o:.35})},
  note(f,t){if(mode!='fight'||f.i>1)return;const e=$('#tag'+f.i);e.textContent=t;e.className='tag';void e.offsetWidth;e.className='tag on cs'},
  rouse(f){this.note(f,'분노');fx.pick(f.x,f.center().y,0xff4a3a);this.punch(.05);Snd.play('super',.6);Snd.play(f.C.voice,1.8)},
  gcrush(f){barrier.crack(f);this.tag(f,6);this.shake(.2);this.punch(.05);fx.dust(f.x,10,1.2)},
  perfect(f,x,y){barrier.hit(f,x,y,3);this.tag(f,7);const c=f.center();fx.add('ring',x,y,.8,{l:.32,s0:.4,s1:2.6,o:.8,c:0xffe2a0});Snd.play('shield',1.6);Snd.play('brass',.8);this.slowmo(.6,.14)},
  gbreak(f){barrier.crack(f);this.tag(f,4)},
  superFlash(f){zf=f;zoom=1;slow=.12;slowT=.55;if(mode!='fight')return;$('#dim').classList.add('on');say(f.C.su,f.name,'su');setTimeout(()=>$('#dim').classList.remove('on'),800);stage.cheer(1)},
  wave(f){wave.start(f)},
  ko(l,w){if(!W.live)return;W.live=false;slow=.16;slowT=1.5;zf=l;zoom=.8;shk=.35;Snd.play('bell',2);say('K.O.','','ko');later(3.1,()=>endRound(w))},
  busy(){return school.done||school.held},swarm(f){school.start(f)}};
/* 멸치 떼 */
let school;
/* 스튜디오: 원본 사진과 같은 흰 배경 */
function initStudio(){studio.background=new THREE.Color(0xe9e8e4);studio.add(new THREE.HemisphereLight(0xffffff,0xb9b4ac,.8));sLight=new THREE.DirectionalLight(0xfff6ea,.5);sLight.position.set(-3,8,6);sLight.castShadow=true;sLight.shadow.mapSize.setScalar(SMALL?1024:2048);const c=sLight.shadow.camera;c.left=-7;c.right=7;c.top=5;c.bottom=-4;c.far=24;sLight.shadow.bias=-.0012;sLight.shadow.normalBias=.03;sLight.shadow.radius=7;studio.add(sLight);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(20,11),new THREE.ShadowMaterial({color:0x2a2622,opacity:.2}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;studio.add(f);sfloor=f}
/* 문구 */
let sayT;function say(t,sub='',c=''){const e=$('#say');e.querySelector('strong').textContent=t;e.querySelector('span').textContent=sub;e.className='';void e.offsetWidth;e.className='on '+c;clearTimeout(sayT);sayT=setTimeout(hush,c=='ko'?2400:1250)}
const hush=()=>{$('#say').className=''};
const PAGES=['netp','load','title','select','versus','how','pause','end','fail'];
function show(id){for(const p of PAGES)$('#'+p).hidden=p!=id;document.body.dataset.mode=mode;tint();if(id=='pause'){safe();resize();$('#fitinfo').textContent=`화면 ${innerWidth}x${innerHeight}, 기기 ${screen.width}x${screen.height}, 여백 ${[SA.t,SA.r,SA.b,SA.l].map(Math.round).join(' ')}, 초당 ${gov.fps}장, 화질 ${TIER.length-Q}/${TIER.length}`}}
// 페이지 바탕색도 화면에 맞춘다. 앱이 가장자리에 자리를 남겨도 밝은 띠가 보이지 않는다
function tint(){const c=mode=='fight'||mode=='end'?['#e9e8e4','#26303a','#14181b','#141d17','#22313d'][mapId]||'#14181b':'#e9e8e4';document.documentElement.style.background=document.body.style.background=c;$('meta[name=theme-color]').content=c}
/* 선수 생성과 정리 */
function kill(f){ghosts.drop(f);root.remove(f.r.g);f.r.g.traverse(o=>{if(o.skeleton)o.skeleton.dispose()});for(const t of[f.trail,f.trail2]){root.remove(t.m);t.geo.dispose()}if(f.jet)f.jet.dispose();if(f.bub)f.bub.dispose();if(f.sci){f.sci.dispose();f.bar.dispose()}if(f.son){f.son.dispose();f.let.dispose()}if(f.ars)f.ars.dispose()}
const link=()=>F.forEach((f,i)=>f.o=F[i?0:1]||f);
function clearF(){F.forEach(kill);F=[];school.stop();wave.stop()}
function pair(x){clearF();F=opt.p.map((id,i)=>new Fighter(id,tex,W,i,i==1&&opt.p[0]==id));link();F[0].reset(-x);F[1].reset(x)}
function swap(i){kill(F[i]);F[i]=new Fighter(opt.p[i],tex,W,i,i==1&&opt.p[0]==opt.p[1]);if(!i&&F[1].id!=opt.p[0]||i==0){}link();F[i].reset(i?selX():-selX());
  if(i==0){const alt=opt.p[0]==opt.p[1];const c=F[1];c.r.mat.color.set(alt?c.C.alt:(c.C.id=='beluga'?0xf0f0f0:0xffffff))}}
const inStudio=v=>{(v?studio:arena).add(root)};
const bigs=()=>opt.p.filter(i=>CHAR[i].tall).length,selX=()=>innerWidth/innerHeight<1?1.12+bigs()*.22:1.85+bigs()*.3;
const TP=[[-2.05,.3],[-1.45,-1.1],[-.3,.6],[1.85,-.6],[1.12,1.5]]; // 첫 화면에 서는 자리
/* 1. 첫 화면 */
function title(){net.leave();mode='title';W.clash=false;paused=false;W.live=false;seq=[];slow=1;ai=[];zoom=0;hush();inStudio(true);clearF();const ids=['fish','pig','dino','beluga','pigeon'].map(i=>CHAR[i]);F=ids.map((c,i)=>new Fighter(c.id,tex,W,i));link();
  F.forEach((f,i)=>{f.reset(TP[i][0]);if(f.C.fly){f.y=2.75;f.hy=2.75}f.r.setFace(i>2?-1:1);f.r.g.position.z=0;f.zz=TP[i][1]});show('title')}
/* 2. 선수 선택 */
function select(two,g='vs'){gm=g;run.n=0;opt.two=two;mode='select';paused=false;W.clash=false;W.live=false;seq=[];slow=1;ai=[];zoom=0;hush();inStudio(true);pair(selX());side=0;show('select');sync();const b=$(`#tiles [data-id=${opt.p[net.room?net.me:0]}]`);if(b)b.focus({preventScroll:true})}
function buildTiles(){const t=$('#tiles');for(const c of ROSTER){const b=document.createElement('button');b.dataset.id=c.id;b.innerHTML='<img alt=""><span></span><i></i>';b.querySelector('img').src=ASSETS.tex['P_'+c.id];b.querySelector('span').textContent=c.name;b.onclick=()=>pick(c.id);t.append(b)}
  const r=document.createElement('button');r.id='rand';r.innerHTML='<em>?</em><span>무작위</span>';r.onclick=()=>pick(ROSTER[Math.random()*ROSTER.length|0].id);t.append(r);
  for(let i=0;i<EMPTY;i++){const d=document.createElement('div');d.className='soon';d.innerHTML='<span>공개 예정</span>';t.append(d)}
  t.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const b=$$('#tiles button'),i=b.indexOf(document.activeElement);b[(i+d+b.length)%b.length].focus()})}
function pick(id){Snd.init();if(net.room){if(net.ready)return;side=net.me}const i=side;opt.p[i]=id;swap(i);const f=F[i];if(!f.C.sonic)Snd.play(f.C.voice,1.2);later(.25,()=>{if(mode=='select'&&F[i]===f&&f.free)f.start(f.C.pick)});side=net.room?net.me:gm=='run'?0:1;sync();if(net.room)net.say();else save()}
function sync(){for(let i=0;i<2;i++){const c=CHAR[opt.p[i]],e=$('#info'+i);e.classList.toggle('act',side==i);e.setAttribute('aria-pressed',side==i);e.querySelector('small').textContent=i?(opt.two?'2P':'컴퓨터'):'1P';e.querySelector('h2').textContent=c.name;e.querySelector('p').textContent=c.line;e.querySelectorAll('.st i').forEach((b,k)=>b.style.width=c.stat[k]*20+'%');e.querySelector('.sk').textContent=c.list.slice(3).join(', ')}
  $('#ask').textContent=side?(opt.two?'2P 선수를 고르세요':'상대를 고르세요'):(opt.two?'1P 선수를 고르세요':'내 선수를 고르세요');
  for(const b of $$('#tiles [data-id]')){const a=b.dataset.id==opt.p[0],z=b.dataset.id==opt.p[1];b.classList.toggle('a',a);b.classList.toggle('z',z);b.querySelector('i').textContent=[a&&'1P',z&&(opt.two?'2P':'컴퓨터')].filter(Boolean).join(' ')}
  const rn=gm=='run';$$('#info1 :is(.st,.sk)').forEach(q=>q.style.visibility=rn?'hidden':'');
  if(rn){$('#ask').textContent='도전할 선수';const e=$('#info1');e.querySelector('small').textContent='연속 도전';e.querySelector('h2').textContent='도전자들';e.querySelector('p').textContent='이길 때마다 더 강한 상대가 나옵니다. 최고 기록 '+run.best+'연승';for(const b of $$('#tiles [data-id]')){b.classList.remove('z');b.querySelector('i').textContent=b.dataset.id==opt.p[0]?'1P':''}if(F[1])F[1].r.g.visible=false}
  if(net.room)net.paint();else{$('#go').textContent=rn?'도전 시작':gm=='train'?'훈련 시작':'대결 시작';$('#go').disabled=false}document.body.classList.toggle('net',!!net.room);
  $('#lv').hidden=opt.two||!!net.room||gm!='vs';for(const b of $$('#lv button'))b.setAttribute('aria-pressed',+b.dataset.lv==opt.lv)}
/* 3. 대진 화면 → 경기 */
/* 경기장 뽑기: 이름이 돌다가 하나에 멈춘다 */
let mapId=0,mapP=null;
function rollMap(id0){mapId=id0||MapLoader.roll();const id=mapId,warm=()=>prewarm().catch(e=>console.warn('prewarm',e)),go=i=>MapLoader.get(i).then(()=>stage.set(i)).then(warm);mapP=go(id).catch(()=>{const k=Object.keys(MAPS).map(Number).filter(i=>i!=id);if(!k.length)throw 0;mapId=k[Math.random()*k.length|0];showMap(mapId,true);return stage.set(mapId).then(warm)});mapP.catch(()=>{})}
function showMap(id,fin){const e=$('#vmap'),m=MAPINFO[id-1];e.querySelector('img').src=MAPTHUMB[id];e.querySelector('strong').textContent=m.name;e.classList.toggle('fin',!!fin)}
function spin(){const n=calm?0:9;for(let i=0;i<n;i++)later(.35+.07*i+.011*i*i,()=>{showMap((mapId+n-i)%4+1);Snd.play('ui',.5)});later(calm?.05:.35+.07*n+.011*n*n,()=>{showMap(mapId,true);Snd.play('block',.8)})}
// 준비가 늦어도 대진 화면에 갇히지 않는다: 7초가 지나면 이미 올라온 경기장으로 시작하고, 그것도 없으면 다시 시도 화면을 띄운다
const wait=t=>new Promise(r=>setTimeout(r,t));
function ready(f){if(ready.k)ready.k.on=false;const k=ready.k={on:true,m:mode},ok=()=>k.on&&k.m==mode,go=()=>{if(!ok())return;k.on=false;if(stage.id&&stage.id!=mapId&&stage.G){stage.tk++;mapId=MapLoader.last=stage.id}f()},bad=()=>{if(ok()){k.on=false;hush();show('fail')}};
  mapP.then(go,()=>stage.G?go():bad());wait(7000).then(()=>{if(ok()&&stage.G)go()});wait(20000).then(bad)}
function versus(go){const on=go&&go.n;if(!on&&net.room)return net.press();Snd.init();Snd.play('ui');if(!on)save();if(on)gm='vs';if(gm=='run'){if(!run.n)run.q=[];if(!run.q.length)run.q=ROSTER.map(c=>c.id).sort(()=>Math.random()-.5);opt.p=[opt.p[0],run.q.shift()]}mode='versus';paused=false;slow=1;slowT=0;seq=[];rollMap(on&&go.m);showMap(mapId%4+1);spin();[0,1].forEach(i=>{const c=CHAR[opt.p[i]],e=$('#v'+i);e.querySelector('img').src=ASSETS.tex['P_'+c.id];e.querySelector('h2').textContent=c.name;e.querySelector('p').textContent=c.line});show('versus');Snd.play('super');later(3.2,()=>ready(on?()=>net.loaded(go.n):startMatch))}
function startMatch(){seq=[];$('#btns img').src=ASSETS.tex['P_'+opt.p[net.live?net.me:0]];mode='fight';paused=false;round=1;inStudio(false);W.clash=true;W.near=1.2;sgn=1;pair(2.1);F.forEach((f,i)=>{f.wins=0;f.keepMp=20;$('#p'+i+' img').src=ASSETS.tex['P_'+f.id];$('#p'+i+' .nm').textContent=f.name+(net.live&&i==net.me?' (나)':'')});ai=opt.two||net.live?[]:[new AI(F[1],gm=='run'?[0,1,1,2,2][run.n]??3:opt.lv)];if(gm=='run'&&run.n>4)F[1].boost=Math.min(1.3,1+.05*(run.n-4));document.body.dataset.gm=gm;if(gm=='train')setDummy();cd={x:0,y:2.4,z:14,lx:0,ly:1.6};show(null);newRound()}
const need=()=>gm=='run'?1:2;
function setDummy(){$('#dummy').textContent='상대: '+['가만히','막기','싸우기'][dummy];if(mode!='fight'||gm!='train')return;const v=F[1];ai=dummy==2?[new AI(v,1)]:[{update(){v.ctl.x=v.ctl.y=0;v.ctl.g=dummy==1;if(dummy==1)v.gg=100}}];if(dummy!=2)delete v.pfc}
// 훈련장: 시간과 기력이 줄지 않고, 연속기가 끝나면 체력이 돌아온다
function training(){timer=60;F[0].mp=100;for(const f of F){if(f.hp<400||f.hp<HP&&f.free&&f.o.comboT<=0){f.hp=f.ghost=HP;f.rage=false}}const a=F[0],v=F[1];if(a.combo>0&&v.cdm){const t=a.combo+'연타, 피해 '+v.cdm;if(training.t!==t)$('#trn').textContent=training.t=t}}
function newRound(){seq=[];school.stop();wave.stop();F[0].reset(-2.1);F[1].reset(2.1);sgn=1;for(const f of F)if(f.jet)f.jet.a=[];timer=60;W.live=false;slow=1;zoom=0;hud();const fin=F[0].wins+F[1].wins==2;say(gm=='train'?'훈련장':gm=='run'?(run.n+1)+'번째 상대':fin?'마지막 회전':['첫','두','세'][round-1]?['첫','두','세'][round-1]+' 번째 판':'다음 판',round==1?(MAPINFO[mapId-1]||{name:""}).name:F[0].name+' 대 '+F[1].name);Snd.play('bell');later(1.55,()=>{say('시작','','go');Snd.play('bell',2);W.live=true;W.cheer(.7)})}
function endRound(w){if(w){w.wins++;w.go('win');w.combo=0;w.r.shut=0;if(w.air){w.air=false;if(w.ground)w.y=0}zf=w;zoom=.5;Snd.play(w.C.voice,2);W.cheer(1);say(w.name+' 승리',w.hp>=HP?'완벽한 승리':'')}else say('무승부');hud();
  for(const f of F)f.keepMp=Math.min(60,f.mp);
  later(2.9,()=>{if(w&&w.wins>=need())finish(w);else{round++;newRound()}})}
function grade(f){const s=f.hp/HP*36+Math.min(f.mc,12)*2.6+Math.min(f.pfn,5)*5+(f.hp>=HP?10:0)+(f.o.wins?0:9);return s>=62?'S':s>=44?'A':s>=27?'B':'C'}
function finish(w){mode='end';net.over();hush();const me=net.room?net.me:0,won=w.i==me,f=F[me],solo=!opt.two||!!net.room;$('#end img').src=ASSETS.tex['P_'+w.id];$('#end h2').textContent=w.name;$('#end small').textContent=solo?(won?'승리':'패배'):w.i?'2P 승리':'1P 승리';let t=F[0].wins+' 대 '+F[1].wins+'로 경기가 끝났습니다.'+(!opt.two&&!net.room&&w.i?' 맞기 직전에 가드를 누르면 완벽 방어로 반격할 수 있습니다.':''),a='다시 싸우기';
  if(gm=='run'){if(won){run.n++;if(run.n>run.best){run.best=run.n;try{localStorage.setItem('fishrun',run.best)}catch(e){}}$('#end small').textContent=run.n+'연승';t=run.n==5?'모든 선수를 꺾었습니다. 이제부터는 초고난이도입니다.':'다음 상대는 더 강합니다.';a='다음 상대'}else{$('#end small').textContent='도전 끝, '+run.n+'연승';run.n=0;run.q=[];a='처음부터 도전'}t+=' 최고 기록 '+run.best+'연승'}
  $('#end p').textContent=t;$('#again').textContent=a;const e=$('#grade');e.hidden=!solo;if(solo){const q=won?grade(f):'C';e.dataset.g=q;e.querySelector('b').textContent=q;e.querySelector('span').textContent=`최대 ${f.mc}연타, 완벽 방어 ${f.pfn}번, 준 피해 ${Math.round(f.dd).toLocaleString('ko-KR')}`}
  show('end');$('#again').focus()}
function setPause(v){if(mode!='fight')return;paused=v&&!net.live;$('#pause').classList.toggle('net',net.live);show(v?'pause':null);if(v)$('#resume').focus()}
const E=[0,1].map(i=>({hpw:$('#p'+i+' .hp'),hp:$('#p'+i+' .hp i'),gh:$('#p'+i+' .hp u'),mp:$('#p'+i+' .mp i'),gg:$('#p'+i+' .gg i'),p:$('#p'+i),w:$$('#p'+i+' .wins b')}));
/* 터치 버튼의 기력 고리 */
const TB={s:$('#btns [data-k=s]'),u:$('#btns [data-k=u]')},ring=(b,q)=>{q=clamp(q,0,1);if(b.q!==q){b.q=q;b.querySelector('circle+circle').style.strokeDashoffset=100-q*100;b.classList.toggle('ok',q>=1);b.classList.toggle('no',q<1)}};
function hud(){if(mode!='fight'&&mode!='end')return;[0,1].forEach(i=>{const f=F[i],e=E[i];e.hp.style.transform=`scaleX(${f.hp/HP})`;e.gh.style.transform=`scaleX(${f.ghost/HP})`;e.mp.style.transform=`scaleX(${f.mp/100})`;e.gg.style.transform=`scaleX(${Math.max(0,f.gg)/100})`;e.p.classList.toggle('gl',f.gl);e.p.classList.toggle('gw',f.gg<40);e.p.classList.toggle('full',f.mp>=100);e.p.classList.toggle('low',f.hp<HP*.25);e.w.forEach((b,k)=>b.classList.toggle('on',k<f.wins))});for(const i of[0,1]){const c=E[i].p.classList;c.toggle('rg',F[i].rage)}const s=gm=='train'?'훈련':Math.ceil(timer);if(s!==hud.s)$('#time').textContent=hud.s=s;$('#btns [data-k=g]').classList.toggle('lk',!!mine().gl);$('#cloth').classList.toggle('on',mine().bl>0&&(net.live||!opt.two)&&mode=='fight');ring(TB.s,mine().mp/((mine().C.moves.sp||{}).cost||34));ring(TB.u,mine().mp/100)}
/* 입력 */
const keys={};const KM=[{L:'KeyA',R:'KeyD',U:'KeyW',D:'KeyS',l:['KeyJ'],h:['KeyK'],s:['KeyL'],u:['KeyI'],g:['Space','KeyU']},{L:'ArrowLeft',R:'ArrowRight',U:'ArrowUp',D:'ArrowDown',l:['Numpad1','Comma'],h:['Numpad2','Period'],s:['Numpad3','Slash'],u:['Numpad5','Quote'],g:['Numpad0','ShiftRight']}];
const pad={x:0,y:0,g:false},tap={};
addEventListener('keydown',e=>{if(e.code=='Escape'&&['select','how','net'].includes(mode)){title();return}if(mode!='fight')return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Quote','Slash'].includes(e.code)&&!paused)e.preventDefault();if(e.repeat)return;if(e.code=='Escape'||e.code=='KeyP'){setPause($('#pause').hidden);return}keys[e.code]=true;if(paused)return;
  const two=opt.two&&!net.live;F.forEach((f,i)=>{if(i&&!two)return;const k=KM[i],solo=!two&&KM[1];for(const a of 'lhsu')if(k[a].includes(e.code)||solo&&solo[a].includes(e.code))i?f.press(a):hitKey(a);
    const d=e.code==k.L||solo&&e.code==solo.L?-1:e.code==k.R||solo&&e.code==solo.R?1:0;if(d)dashTap(f,d)})});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false;if(mode=='fight'&&W.live&&!net.live)setPause(true)});
function doDash(f,d){if(f.free&&W.live){f.dash=.2;f.dd=d;f.inv=Math.max(f.inv,.12);Snd.play('swing',.7);fx.dust(f.x,f.ground?6:0,.8)}}
function dashTap(f,d){const n=performance.now(),q=tap[f.i];if(q&&q.d==d&&n-q.t<260){tap[f.i]=null;if(net.live)net.dash=d;else doDash(f,d)}else tap[f.i]={d,t:n}}
const mine=()=>F[net.live?net.me:0],hitKey=k=>{if(net.live)net.keys[k]=1;else if(F[0])F[0].press(k)};
function readCtl(){if(net.live)return net.apply();F.forEach((f,i)=>{if(i&&!opt.two)return;readPad(f.ctl,i,!opt.two)})}
function readPad(c,i,all){const ks=all?KM:[KM[i]],on=a=>ks.some(k=>[].concat(k[a]).some(c=>keys[c]));c.x=(on('R')?1:0)-(on('L')?1:0);c.y=(on('U')?1:0)-(on('D')?1:0);c.g=on('g');if(!i){if(!c.x)c.x=pad.x;if(!c.y)c.y=pad.y;c.g=c.g||pad.g}}
/* 터치: 누른 자리에 생기는 스틱, 엄지를 굴려도 이어지는 버튼 */
const buzz=n=>{try{if(!calm&&navigator.vibrate)navigator.vibrate(n)}catch(e){}};
{const z=$('#zone'),st=$('#stick'),nb=st.querySelector('i');let id=null,px=0,ox=0,oy=0,R=60,free=()=>{};
  const mv=e=>{let x=(e.clientX-ox)/R,y=(e.clientY-oy)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}nb.style.transform=`translate(${x*R*.56}px,${y*R*.56}px)`;const q=Math.abs(x)>.28?Math.sign(x):0;if(q&&q!=px&&F[0]&&!paused)dashTap(F[0],q);px=q;pad.x=q;pad.y=Math.abs(y)>.45?-Math.sign(y):0;st.dataset.x=pad.x;st.dataset.y=pad.y;for(const k of 'hl')$(`#btns [data-k=${k}]`).classList.toggle('low',pad.y<0)};
  const reset=()=>{id=null;pad.x=pad.y=0;px=0;nb.style.transform='';st.classList.remove('on');st.style.left=st.style.bottom='';st.dataset.x=st.dataset.y=0;for(const k of 'hl')$(`#btns [data-k=${k}]`).classList.remove('low')},up=e=>{if(e.pointerId===id)reset()};
  z.addEventListener('pointerdown',e=>{e.preventDefault();if(id!==null)reset();id=e.pointerId;try{z.setPointerCapture(id)}catch(e){}R=st.offsetWidth/2;ox=clamp(e.clientX,R+6+SA.l*.6,Math.max(R+6+SA.l*.6,innerWidth*.46-R*.4));oy=clamp(e.clientY,innerHeight*.38,innerHeight-R-6-SA.b*.6);st.style.left=ox-R+'px';st.style.bottom=innerHeight-oy-R+'px';st.classList.add('on');mv(e)});
  z.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])z.addEventListener(n,up);addEventListener('blur',reset);
  // 손 떼는 신호를 놓쳐도 화면에 손가락이 없으면 모두 놓은 것으로 본다
  for(const n of['touchend','touchcancel'])addEventListener(n,e=>{if(!e.touches.length){reset();free()}},{passive:true});
  const bx=$('#btns'),B=$$('#btns button'),P={};
  const near=e=>{let b=null,d=1e9;for(const q of B){const r=q.getBoundingClientRect(),v=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)-r.width/2;if(v<d){d=v;b=q}}return d<16?b:null};
  const off=b=>{b.classList.remove('dn');if(b.dataset.k=='g')pad.g=false};
  const press=b=>{const k=b.dataset.k;b.classList.remove('hit');void b.offsetWidth;b.classList.add('dn','hit');if(k=='g')pad.g=true;else if(F[0]&&!paused){hitKey(k);buzz(k=='u'&&b.classList.contains('ok')?28:k=='l'?7:12)}};
  const go=e=>{const b=near(e),o=P[e.pointerId];if(b==o)return;if(o)off(o);P[e.pointerId]=b;if(b)press(b)};
  bx.addEventListener('pointerdown',e=>{e.preventDefault();try{bx.setPointerCapture(e.pointerId)}catch(e){}P[e.pointerId]=undefined;go(e)});bx.addEventListener('pointermove',e=>{if(e.pointerId in P&&near(e))go(e)});
  free=()=>{for(const k in P)delete P[k];for(const b of B)off(b)};addEventListener('blur',free);
  const end=e=>{const o=P[e.pointerId];if(o)off(o);delete P[e.pointerId]};for(const n of['pointerup','pointercancel','lostpointercapture'])bx.addEventListener(n,end);
  for(const b of B)b.addEventListener('click',e=>{if(e.detail===0){press(b);setTimeout(()=>off(b),120)}});
  addEventListener('contextmenu',e=>{if(mode=='fight')e.preventDefault()});if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');addEventListener('touchstart',()=>document.body.classList.add('touch'),{once:true,passive:true})}
/* 온라인 대결: 방 번호로 만난 두 기기가 같은 입력으로 똑같은 경기를 따로 계산한다.
   서로 보내는 것은 버튼 입력뿐이고, 두 사람의 입력이 모두 모인 순간만 앞으로 간다. 입력은 조금(D 칸) 뒤에 쓰여 도착할 시간을 번다 */
const NETV='7',TK=1/60,B64='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_',B65={};[...B64].forEach((c,i)=>B65[c]=i);
const net={room:null,live:false,me:0,ready:false,keys:{},dash:0,n:0,phase:'',busy:false,
  async use(){if(typeof OnlineRoom!='undefined')return OnlineRoom;if(!window.claude||!claude.use)return null;this.api=this.api||claude.use('room');const r=await Promise.race([this.api,wait(15000)]);return r||null},
  msg(t){$('#nmsg').textContent=t||''},
  open(t){this.leave();mode='net';this.msg(t);show('netp');this.use()},
  lock(v){this.busy=v;for(const e of['#nmake','#njoin'])$(e).disabled=v},
  async enter(f){if(this.busy)return;Snd.init();this.lock(true);let r=null;try{const api=await this.use();if(mode!='net')return;if(!api)return this.msg('여기에서는 온라인에 연결할 수 없습니다. claude.ai에 로그인하고 게임 링크를 직접 열어 주세요.');
      r=await f(api);if(mode!='net'){if(r)r.leave().catch(()=>{});return}if(!r)return;this.begin0(r)}
    catch(e){if(r)r.leave().catch(()=>{});this.msg({not_granted:'이 계정으로는 온라인에 연결할 수 없습니다. 게임 주인에게 초대를 받아 주세요.',not_permitted:'이 계정으로는 방에 들어갈 수 없습니다. 게임 주인에게 초대를 받아 주세요.',unsupported:'이 브라우저에서는 온라인 대결을 할 수 없습니다. 사파리나 크롬으로 열어 주세요.',server:'중개 서버에 연결하지 못했습니다. 잠시 뒤 다시 해 주세요.',limit_reached:'지금은 방을 더 만들 수 없습니다. 잠시 뒤 다시 해 주세요.'}[e&&e.code]||'연결이 끊겼습니다. 다시 해 주세요.')}
    finally{this.lock(false)}},
  make(){this.enter(async api=>{this.msg('방을 만드는 중');for(let k=0;k<5;k++){const c=String(1000+Math.floor(Dice.raw()*9000)),r=await api.join('ring-'+c,...api.direct?[true]:[]).catch(e=>{if(e.code=='taken')return null;throw e});if(!r)continue;if(!api.direct)await wait(1300);if(!r.peers().some(p=>!p.sameTab)){this.code=c;this.me=0;this.msg();return r}await r.leave()}this.msg('빈 방을 찾지 못했습니다. 다시 해 주세요.');return null})},
  join(c){c=String(c).trim();if(!/^\d{4}$/.test(c))return this.msg('방 번호 네 자리를 넣어 주세요.');this.enter(async api=>{this.msg('방을 찾는 중');const r=await api.join('ring-'+c);for(let k=0;k<(api.direct?75:35);k++){if(mode!='net'){await r.leave();return null}if(r.peers().some(p=>!p.sameTab&&p.presence.ro=='h')){this.code=c;this.me=1;this.msg();return r}await wait(200)}await r.leave();this.msg(api.direct?'방을 찾지 못했습니다. 번호가 맞는지, 친구가 방 화면을 켜 두었는지 확인해 주세요. 그래도 안 되면 다른 와이파이나 데이터로 바꿔 보세요.':'그 번호의 방이 없습니다. 번호를 다시 확인해 주세요.');return null})},
  begin0(r){const my=opt.p[0];this.keep={two:opt.two,p:[...opt.p]};this.room=r;this.op=null;this.opid=null;this.gone=0;this.n=0;this.rtt=120;this.rs=0;this.seen=0;this.ready=false;this.live=false;this.phase='lobby';this.pt=0;
    const dead=e=>{if(this.room===r)this.lost('연결이 끊겼습니다. 다시 해 주세요.')};r.onPeers(()=>{},dead);opt.p=this.me?['pig',my]:[my,'pig'];this.put({v:NETV,ro:this.me?'g':'h',rd:0,ld:0,q:0,ds:0,go:null,g:null,op:null});this.say();select(false)},
  put(o){if(this.room)this.room.presence(o).catch(()=>{})},
  say(){this.put({c:opt.p[this.me],rd:this.ready?this.n+1:0})},
  leave(){const r=this.room;if(!r)return;this.room=null;this.live=false;this.ready=false;this.phase='';r.leave().catch(()=>{});opt.p=[opt.p[this.me],this.keep.p[1]];opt.two=this.keep.two;this.hold(0);document.body.classList.remove('net');$('#nshare').hidden=true},
  lost(t){this.leave();title();this.open(t)},
  hold(t){const e=$('#nwait');if(e.hidden==!t)return;e.hidden=!t;if(t)e.textContent=t},
  lobby(t){if(this.live||this.phase=='load'||this.phase=='wait')this.put({q:this.n});this.live=false;this.phase='lobby';this.ready=false;this.hold(0);select(false);this.say();if(t)$('#ask').textContent=t},
  press(){if(mode!='select'){this.lobby();if(!this.op)return}if(!this.op)return;this.ready=!this.ready;this.say();sync()},
  // 상대가 보낸 값은 모두 확인하고 쓴다
  paint(){const o=1-this.me,p=this.op,st=this.stat();$('#ask').textContent='방 번호 '+this.code;$(`#info${this.me} small`).textContent=this.ready?'준비 완료':'나';const e=$('#info'+o);e.querySelector('small').textContent=p&&st=='준비 완료'?st:'친구';if(!p){e.querySelector('h2').textContent='대기 중';e.querySelector('p').textContent='이 방 번호를 친구에게 알려 주세요.'}
    e.querySelectorAll('.st,.sk').forEach(q=>q.style.visibility=p?'':'hidden');for(const b of $$('#tiles [data-id] i'))b.textContent=[b.parentNode.dataset.id==opt.p[this.me]&&'나',p&&b.parentNode.dataset.id==opt.p[o]&&'친구'].filter(Boolean).join(' ');
    const g=$('#go');g.disabled=!p;$('#nshare').hidden=!!p||!!this.me||typeof OnlineRoom=='undefined';g.textContent=this.ready?'준비 취소':'준비';if(F[o]&&mode=='select')F[o].r.g.visible=!!p},
  stat(){const q=this.op&&this.op.presence||{};return q.rd===this.n+1?'준비 완료':'고르는 중'},
  poll(real){const r=this.room;if(!r)return;const ps=r.peers(),self=ps.find(p=>p.sameTab),now=performance.now();if(!self)return;
    let p=this.me?ps.find(p=>!p.sameTab&&p.presence.ro=='h'):ps.find(p=>p.peer===this.opid)||(this.phase=='lobby'?ps.find(p=>!p.sameTab&&p.presence.ro=='g'):null);
    if(!p){if(this.op){this.gone=this.gone||now;if(now-this.gone>(mode=='select'&&typeof OnlineRoom!='undefined'&&this.me?15000:4000)){if(this.me)return this.lost('친구가 방을 나갔습니다.');this.op=this.opid=null;this.gone=0;this.put({op:null});if(mode=='select'){this.ready=false;this.say();sync()}else if(mode!='end')this.lobby('친구가 나갔습니다')}}return}
    this.gone=0;const q=p.presence,fresh=!this.op;this.op=p;
    if(q.v!==undefined&&q.v!==NETV)return this.lost('서로 게임 버전이 다릅니다. 둘 다 새로고침해 주세요.');
    if(!this.me&&this.opid!==p.peer){this.opid=p.peer;this.put({op:p.peer})}
    if(this.me&&q.op&&q.op!==self.peer){this.full=(this.full||now);if(now-this.full>2500){this.full=0;return this.lost('이미 두 명이 있는 방입니다.')}}else this.full=0;
    // 왕복 시간을 재서 입력 지연을 정한다
    if(!this.live){if(now-this.pt>400){this.pt=now;this.pi=Math.round(now);this.put({pi:this.pi,po:q.pi})}if(q.po===this.pi&&this.pi!==this.pd){this.pd=this.pi;this.rtt+=(now-this.pi-this.rtt)*.3}}
    const oc=CHAR[q.c]&&ROSTER.some(c=>c.id===q.c)?q.c:null,o=1-this.me;
    if(mode=='select'){if(oc&&oc!==opt.p[o]){opt.p[o]=oc;swap(o);sync()}const s=this.stat();if(fresh||s!==this.ls){this.ls=s;sync()}
      if(!this.me&&this.ready&&oc&&q.rd===this.n+1)return this.launch([0,0])}
    const go=this.me&&q.go;if(go&&Number.isInteger(go.n)&&go.n>this.n&&MAPINFO[go.m-1]&&Array.isArray(go.p)&&go.p.length==2&&go.p.every(c=>ROSTER.some(k=>k.id===c))&&Number.isInteger(go.s)&&Array.isArray(go.w))return this.begin(go);
    if(q.q===this.n&&this.n&&this.phase!='lobby'&&this.phase!='done')return this.lobby('친구가 대기실로 나갔습니다');
    if(this.phase=='wait'){this.hold('친구를 기다리는 중');if(q.ld===this.n)return this.kick();if(now-this.wt>25000)return this.lobby('친구가 준비되지 않았습니다')}
    if(this.live){const g=q.g;if(g&&g.n===this.n&&typeof g.i=='string'){const a=this.inp[o];for(let t=a.length,k=(t-g.b)*2;k>=0&&k+1<g.i.length;k+=2,t++)a.push(((B65[g.i[k]]|0)<<6|(B65[g.i[k+1]]|0))&2047);if(g.a>this.ack)this.ack=Math.min(g.a,this.inp[this.me].length);if(g.mg>=0)this.omg=g.mg;
        if(Array.isArray(g.h)&&this.hs[g.h[0]]!==undefined&&this.hs[g.h[0]]!==g.h[1])this.bad=true}
      if((this.bad||q.ds===this.n)&&!this.sent){this.sent=true;console.warn('온라인: 계산이 어긋나 다시 맞춥니다',this.T);this.put({ds:this.n});if(++this.rs>3)return this.lobby('연결이 불안정해 경기를 멈췄습니다');if(!this.me)return this.launch(F.map(f=>f.wins))}}},
  launch(w){const go={n:this.n+1,s:Math.floor(Dice.raw()*4294967295),m:MapLoader.roll(),p:[...opt.p],d:clamp(Math.ceil(this.rtt/2/16.7)+3,4,12),w};this.put({go});this.begin(go)},
  begin(go){this.go=go;this.n=go.n;this.ready=false;this.live=false;this.phase='load';this.hold(0);opt.p=[...go.p];this.put({rd:0,ld:0,c:opt.p[this.me]});paused=false;versus(go)},
  loaded(n){if(n!==this.n||!this.room)return;this.phase='wait';this.wt=performance.now();this.put({ld:n})},
  // 두 기기가 같은 씨앗, 같은 첫 상태에서 시작한다
  kick(){const go=this.go;this.hold(0);this.phase='play';this.live=true;this.T=0;this.D=clamp(go.d|0,4,16);this.acc=0;this.rate=1;this.ack=0;this.hs={};this.lh=null;this.bad=this.sent=false;this.inp=[[],[]];for(let i=0;i<this.D;i++){this.inp[0].push(0);this.inp[1].push(0)}
    this.keys={};this.dash=0;this.mn=99;this.mt=0;this.mg=this.omg=3;this.still=performance.now();slow=1;slowT=0;W.hits=[];W.gap=9;Dice.seed(go.s);Dice.fair(()=>{startMatch();F.forEach((f,i)=>f.wins=clamp(go.w[i]|0,0,1));round=1+F[0].wins+F[1].wins});hud();gov.reset()},
  sample(){const c=this.pc||(this.pc={});readPad(c,0,true);const k=this.keys,v=c.x+1|c.y+1<<2|(c.g?16:0)|(k.l?32:0)|(k.h?64:0)|(k.s?128:0)|(k.u?256:0)|(this.dash>0?512:this.dash<0?1024:0);this.keys={};this.dash=0;return v},
  apply(){F.forEach((f,i)=>{if(i>1)return;const v=this.cur[i],c=f.ctl;c.x=clamp((v&3)-1,-1,1);c.y=clamp((v>>2&3)-1,-1,1);c.g=!!(v&16)})},
  run(real){const me=this.inp[this.me],op=this.inp[1-this.me],now=performance.now();this.acc=Math.min(this.acc+real*this.rate,TK*4);let k=0;
    while(this.live&&this.acc>=TK-1e-4&&k<4){if(op.length<=this.T)break;while(me.length<=this.T+this.D)me.push(this.sample());
      this.cur=[this.inp[0][this.T],this.inp[1][this.T]].map(v=>v===0?5:v);Dice.fair(()=>this.cur.forEach((v,i)=>{const f=F[i];if(v&32)f.press('l');if(v&64)f.press('h');if(v&128)f.press('s');if(v&256)f.press('u');if(v&512)doDash(f,1);if(v&1024)doDash(f,-1)}));
      this.T++;k++;this.acc-=TK;tickAll(TK);if(this.T%30==0){this.lh=[this.T,this.hs[this.T]=this.sum()];delete this.hs[this.T-900]}}
    if(k)this.still=now;const off=now-this.still;this.hold(this.live&&off>700?'친구의 신호를 기다리는 중':0);if(off>15000)return this.lobby('친구와 연결이 끊겼습니다');
    // 앞서가는 쪽은 조금 늦추고, 둘 다 여유가 없으면 입력 지연을 늘린다
    this.mn=Math.min(this.mn,op.length-this.T);this.mt+=real;if(this.mt>1){this.mt=0;this.mg=this.mn;this.mn=99;this.rate=clamp(1+(this.mg-this.omg)*.012,.94,1.05);const a=(this.mg+this.omg)/2;if(a<1.2)this.D=Math.min(this.D+1,16);else if(a>4)this.D=Math.max(this.D-1,3)}
    const b=Math.max(this.ack,me.length-300);let s='';for(let t=b;t<me.length;t++)s+=B64[me[t]>>6]+B64[me[t]&63];this.put({g:{n:this.n,b,i:s,a:op.length,h:this.lh,mg:this.mg}})},
  sum(){const a=new Float64Array(20);F.slice(0,2).forEach((f,i)=>a.set([f.x,f.y,f.vx,f.vy,f.hp,f.mp,f.gg,f.t,f.wins],i*9));a[18]=Dice.s;a[19]=timer;let h=2166136261;for(const v of new Uint32Array(a.buffer))h=Math.imul(h^v,16777619)>>>0;return h},
  over(){if(this.live){this.live=false;this.phase='done';this.hold(0)}}};
// 초대 링크: 누르면 바로 이 방으로 들어온다
$('#nshare').addEventListener('click',async()=>{const u=location.origin+location.pathname+'?room='+net.code,b=$('#nshare'),say=t=>{b.textContent=t;setTimeout(()=>b.textContent='친구 초대',1800)};if(navigator.share){try{await navigator.share({title:'동물 격투',text:'동물 격투 한 판 하자! 방 번호 '+net.code,url:u});return}catch(e){if(e.name=='AbortError')return}}try{await navigator.clipboard.writeText(u);say('복사했습니다')}catch(e){prompt('이 주소를 친구에게 보내 주세요',u)}});
$('#nform').addEventListener('submit',e=>e.preventDefault());
/* 전체 화면: 되는 기기에서는 바로 켜고, 다른 사이트 안에 끼워져 있으면 게임만 새 탭으로 열고, 아이폰에서는 홈 화면에 추가하는 법을 알려 준다 */
{const b=$('#full'),d=document,root=d.documentElement,framed=self!==top,can=d.fullscreenEnabled||d.webkitFullscreenEnabled,app=navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches,on_=()=>d.fullscreenElement||d.webkitFullscreenElement;
  const phone=/iPhone|iPod/.test(navigator.userAgent);b.hidden=app||!can&&(framed?!!window.claude||/claude/.test(location.hostname):!phone);
  b.addEventListener('click',()=>{if(on_())return(d.exitFullscreen||d.webkitExitFullscreen).call(d);if(can){const p=(root.requestFullscreen||root.webkitRequestFullscreen).call(root,{navigationUI:'hide'});if(p&&p.then)p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>out());return}out()});
  const out=()=>{if(framed){const w=open(location.href,'_blank');if(!w){const e=$('#fsg p'),l=d.createElement('a');l.href=location.href;l.target='_blank';l.textContent=location.href;l.style.cssText='color:inherit;word-break:break-all;user-select:all;-webkit-user-select:all';e.textContent='이 사이트 안에서는 전체 화면이 막혀 있습니다. 아래 주소를 복사해 새 탭에서 열어 주세요. ';e.append(l);$('#fsg').hidden=false}}else $('#fsg').hidden=false};
  $('#fsx').addEventListener('click',()=>{$('#fsg').hidden=true});
  for(const n of['fullscreenchange','webkitfullscreenchange'])d.addEventListener(n,()=>{b.textContent=on_()?'전체 화면 끄기':'전체 화면';setTimeout(()=>{safe();resize()},60)})}
/* 버튼 */
const on=(s,f)=>$$(s).forEach(b=>b.addEventListener('click',e=>{Snd.init();Snd.play('ui');f(b,e)}));
on('#solo',()=>select(false));on('#duo',()=>select(true));on('#tohow',()=>{mode='how';show('how')});on('.totitle',title);on('.toselect',()=>net.room?net.lobby():select(opt.two,gm));on('#net',()=>net.open());on('#nmake',()=>net.make());on('#njoin',()=>net.join($('#ncode').value));on('#go',versus);on('#again',versus);on('#retry',versus);on('#resume',()=>setPause(false));on('#bpause',()=>setPause(true));
on('#info0',()=>{if(!net.room)side=0;sync()});on('#info1',()=>{if(!net.room&&gm!='run')side=1;sync()});on('#run',()=>select(false,'run'));on('#train',()=>select(false,'train'));on('#dummy',()=>{dummy=(dummy+1)%3;setDummy()});on('#lv button',b=>{opt.lv=+b.dataset.lv;sync();save()});$('#versus').onclick=()=>{if(mode=='versus'&&$('#vmap').classList.contains('fin')&&!net.room)ready(startMatch)};
on('.mute',()=>{Snd.set(!Snd.on);for(const b of $$('.mute')){b.setAttribute('aria-pressed',!Snd.on);b.textContent=Snd.on?'소리 끄기':'소리 켜기'}});
$('#moves').innerHTML=ROSTER.map(c=>`<tr><th>${c.name}</th>${[c.list[0],c.low,...c.list.slice(1)].map((m,i)=>`<td data-l="${['약공격','아래 + 약','강공격','아래 + 강','필살기','초필살기'][i]}">${m}</td>`).join('')}</tr>`).join('');
/* 카메라 */
const tanv=Math.tan(33*D2R/2);
function camera(dt){const asp=cam.aspect,p=asp<1;let tx,ty,tz,lx,ly;
  if(mode=='title'||mode=='net'||mode=='how'||mode=='load'){const wide=asp>1.15,need=wide?10:6.3;tz=Math.max(need/(2*tanv*asp),7.2);const vis=2*tanv*tz;lx=wide?-vis*asp*.19:0;tx=lx+(calm?0:Math.sin(time*.3)*.25);ly=wide?1.3:p?.95:1.1;ty=ly+.35}
  else if(mode=='select'||mode=='versus'){const wide=asp>1.15;tz=Math.max(((wide?6.6:p?4.5:6)+bigs()*(p?.75:.6))/(2*tanv*asp),3.7/(2*tanv)/(p?.5:.6));if(bigs()&&!p)tz*=1.1;const vis=2*tanv*tz,lift=p?.1:.16;lx=0;tx=calm?0:Math.sin(time*.4)*.15;ly=1.3-vis*lift;ty=ly+.5}
  else{const a=F[0],b=F[1],m=(a.x+b.x)/2,sep=Math.abs(a.x-b.x),top=f=>f.let&&f.let.on?3.2:f.y+(f.st=='fall'?clamp(f.vy,0,8)*.16:0)+(f.C.tall||(f.ground?2.35:.6)),sw=school.wide,hi=Math.max(top(a),top(b),2.5+sw*1.3)+(school.held?.5:0);
    const need=clamp(sep+(p?2.9:4.7)+(F.some(f=>f.let&&f.let.on)?1:0),p?4.3:7.4,11.7)*(1-sw)+sw*(p?6.4:10.8);const pad=p?0:.42,pk=p?0:.055;tz=Math.max(need/(2*tanv*asp),(hi+.55+pad)/(2*tanv-pk)*.98);{const n=Math.max(a.comboT>0?a.combo:0,b.comboT>0?b.combo:0);tz*=1-Math.min(n>1?n-1:0,6)*.014}tz=clamp(tz,5.4,17+sw*(p?4.5:0));const lim=Math.max(0,6.2-tz*tanv*asp);lx=clamp(m,-3.6,3.6);if(sw>.01&&school.f)lx=lerp(lx,school.f.o.x-school.dir*(p?2:2.7),sw);lx=clamp(lx,-lim,lim);tx=lx;const vis=2*tanv*tz;ly=vis*.5-pad-pk*tz;ty=ly+(stage.id==4?1.25:.45);if(p){ly=1.15+vis*.05;ty=ly+tz*.17}
    if(zf&&zoom>0){const c=zf.center(),q=ease.io(clamp(zoom*1.6,0,1))*.55;tz=lerp(tz,p?6.4:4.9,q);lx=lerp(lx,c.x,q);tx=lerp(tx,c.x+zf.r.face*.7,q);const T=F.some(f=>f.C.tall)?1:0;tz+=T*2.6*q;ly=lerp(ly,c.y+T*.5,q);ty=lerp(ty,c.y+.1+T*.5,q)}}
  pz*=Math.exp(-dt*7);
  const k=1-Math.exp(-dt*(zoom>0?7:mode=='fight'&&F.some(f=>f.st=='fall'||f.chase&&f.st=='atk')?9:5.2));for(const [a,v] of[['x',tx],['y',ty],['z',tz],['lx',lx],['ly',ly]])cd[a]+=(v-cd[a])*k;
  shk*=Math.exp(-dt*8);const s=shk;cam.position.set(cd.x+Math.sin(time*71)*s*.6,Math.max(.35,cd.y+Math.sin(time*93+1)*s),cd.z*(1-pz));cam.lookAt(cd.lx+Math.sin(time*57)*s*.3,cd.ly,0);{const h=Math.min(dt,.03);rol.v+=(-rol.x*190-rol.v*15)*h;rol.x+=rol.v*h;cam.rotateZ(clamp(rol.x,-.07,.07))}shk=Math.max(shk,mode=='fight'&&stage.id==2?(stage.rum||0)*.012:0);stage.sun.position.x=cd.lx+stage.sx;stage.sun.target.position.x=cd.lx;stage.floor.position.x=cd.lx}
/* 그리기: 배경은 따로 낮은 해상도로 그려 깔고, 선수는 선명하게 그린다.
   화질 단계 [선수 해상도, 배경 해상도, 그림자 크기(0은 둥근 그늘), 그림자 간격, 배경 간격, 몸에 지는 그림자] */
const TIER=[[2,1.4,SMALL?1024:2048,1,1,1],[1.5,1.1,1024,1,1,1],[1.3,.95,512,2,2,0],[1.05,.8,512,3,2,0],[.85,.62,0,1,2,0],[.65,.5,0,1,3,0]];
let Q=SMALL?2:0,fr=0;const RT=new THREE.WebGLRenderTarget(4,4,{depthBuffer:true,generateMipmaps:false});RT.isXRRenderTarget=true;RT.texture.encoding=THREE.sRGBEncoding;
/* 배경을 건너뛰는 프레임에는 지난 그림을 지금 카메라에 맞춰 옮겨 깐다. 벽면(z=wz)과 바닥(y=0) 두 평면으로 계산해 발밑이 미끄러지지 않는다 */
const back=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{m:{value:RT.texture},a:{value:new THREE.Matrix3},b:{value:new THREE.Matrix3},o:{value:new THREE.Matrix4},k:{value:0},wz:{value:ZC-depthAt(.662)},dk:{value:0}},vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,.9999,1.);}',
  fragmentShader:'precision highp float;varying vec2 u;uniform sampler2D m;uniform mat3 a,b;uniform mat4 o;uniform float k,wz,dk;void main(){vec2 q=u;if(k>.5){vec3 w=a*vec3(u,1.);w/=w.z;vec3 P=vec3(w.xy,wz);if(w.y<0.){vec3 f=b*vec3(u,1.);f/=f.z;P=vec3(f.x,0.,f.y);}vec4 c=o*vec4(P,1.);q=c.xy/c.w;}vec3 C=texture2D(m,q*.5+.5).rgb;float g=dot(C,vec3(.3,.6,.1));gl_FragColor=vec4(mix(C,vec3(g*.16,g*.17,g*.24),dk),1.);}',depthTest:false,depthWrite:false}));back.renderOrder=-1e4;back.frustumCulled=false;arena.add(back);
const _vp=new THREE.Matrix4;function reproj(fresh){const u=back.material.uniforms;cam.updateMatrixWorld();_vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);u.k.value=fresh?0:1;if(fresh){u.o.value.copy(_vp);return}const e=_vp.elements,z=u.wz.value;
  u.a.value.set(e[0],e[4],e[8]*z+e[12],e[1],e[5],e[9]*z+e[13],e[3],e[7],e[11]*z+e[15]).invert();u.b.value.set(e[0],e[8],e[12],e[1],e[9],e[13],e[3],e[11],e[15]).invert()}
// 가벼운 모양: 가까운 점끼리 묶어 삼각형 수를 줄인다. 이음매의 점은 그대로 두어 틈이 생기지 않는다
const LOD=new Map,REP=new Map;function lite(g){if(LOD.has(g))return LOD.get(g);let r=g;const A=g.attributes,P=A.position,N=A.normal,U=A.uv,S=A.skinIndex,W=A.skinWeight;
  if(g.index&&S&&P.count>900&&!g.groups.length){let rep=REP.get(P);if(!rep){rep=new Uint32Array(P.count);const at={},n=P.count,C=.036;const pk=i=>[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*4000)).join();for(let i=0;i<n;i++)at[pk(i)]=(at[pk(i)]||0)+1;const M=new Map;for(let i=0;i<n;i++){rep[i]=i;if(at[pk(i)]>1)continue;let b=0;for(let k=1;k<4;k++)if(W.array[i*4+k]>W.array[i*4+b])b=k;
        const k=[Math.floor(P.getX(i)/C),Math.floor(P.getY(i)/C),Math.floor(P.getZ(i)/C),S.array[i*4+b],N.getZ(i)>0,Math.floor(U.getX(i)*20),Math.floor(U.getY(i)*20)].join();const q=M.get(k);if(q==null)M.set(k,i);else rep[i]=q}REP.set(P,rep)}
    const I=g.index.array,o=[];for(let i=0;i<I.length;i+=3){const a=rep[I[i]],b=rep[I[i+1]],c=rep[I[i+2]];if(a!=b&&b!=c&&a!=c)o.push(a,b,c)}
    r=new THREE.BufferGeometry;for(const k in A)r.setAttribute(k,A[k]);r.setIndex(new THREE.BufferAttribute(P.count>65535?new Uint32Array(o):new Uint16Array(o),1));r.boundingSphere=g.boundingSphere;r.boundingBox=g.boundingBox}
  LOD.set(g,r);return r}
const blobs=[];function shade(on){for(let i=0;i<5;i++){let b=blobs[i];if(!b){if(!on)return;const t=texCanvas(64,64,c=>{const q=c.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(12,14,16,.62)');q.addColorStop(.55,'rgba(12,14,16,.36)');q.addColorStop(1,'rgba(12,14,16,0)');c.fillStyle=q;c.fillRect(0,0,64,64)});b=blobs[i]=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false}));b.rotation.x=-Math.PI/2;b.renderOrder=-1;root.add(b)}
  const f=F[i];b.visible=!!(on&&f);if(b.visible){const h=Math.max(0,f.y),k=1+h*.1;b.position.set(f.center().x,.012,f.r.g.position.z);b.scale.set((f.C.tall?3.4:f.ground?1.9:1.5)*k,.95*k,1);b.material.opacity=Math.max(.3,1-h*.22)}}}
function draw(){const s=scn(),T=TIER[Q],sh=T[2]>0;fr++;shade(!sh);const sq=Q?T[5]:2;for(const f of F)if(f.sq!==sq){f.sq=sq;f.r.g.traverse(o=>{if(o.isMesh){if(o.geometry.attributes.skinIndex){o.geo0??=o.geometry;o.geometry=Q?lite(o.geo0):o.geo0}}if(o.isMesh){o.rs0??=o.receiveShadow;o.receiveShadow=o.rs0&&!!T[5]}})}
  stage.floor.visible=sfloor.visible=sh;const su=sh&&fr%T[3]==0;
  if(s==arena){const fresh=fr%T[4]==0||RT.old;reproj(fresh);if(fresh){RT.old=false;const bg=arena.background;cam.layers.set(1);ren.setRenderTarget(RT);ren.render(arena,cam);ren.setRenderTarget(null);cam.layers.set(0);arena.background=bg}const bg=arena.background;arena.background=null;ren.shadowMap.needsUpdate=su;ren.render(arena,cam);arena.background=bg}else{ren.shadowMap.needsUpdate=su;ren.render(s,cam)}}
let sizeK='';function resize(){const v=$('#view'),w=v.clientWidth||innerWidth,h=v.clientHeight||innerHeight;if(!w||!h)return;const T=TIER[Q],d=devicePixelRatio||1,pr=Math.min(d,T[0]),b=Math.min(d,T[1]),k=[w,h,pr,b,T[2]].join();if(k==sizeK)return;sizeK=k;
  if(T[2])for(const l of[sLight,stage&&stage.sun])if(l&&l.shadow.mapSize.x!=T[2]){l.shadow.mapSize.setScalar(T[2]);if(l.shadow.map){l.shadow.map.dispose();l.shadow.map=null}}
  ren.setPixelRatio(pr);ren.setSize(w,h,false);RT.setSize(Math.round(w*b),Math.round(h*b));RT.old=true;fr=5;cam.aspect=w/h;cam.updateProjectionMatrix()}
const tickF=()=>new Promise(r=>{let d=0;const k=()=>{if(!d){d=1;r()}};requestAnimationFrame(k);setTimeout(k,60)});
// 한 장면을 실제로 그려 보고 60프레임에 맞는 해상도를 고른다
const px4=new Uint8Array(4);function cost(){const g=ren.getContext(),t=performance.now();draw();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px4);return performance.now()-t}
const med=()=>[cost(),cost(),cost(),cost(),cost()].sort((x,y)=>x-y)[2];
function fit(){if(gov.off)return;cost();let a=med();if(a<4&&Q>0&&!gov.low){Q--;resize();cost();a=med();if(a>8){Q++;resize()}}else while(a>9&&Q<TIER.length-1){Q++;resize();cost();a=med()}gov.reset()}
// 경기 시작 때 멈칫하지 않도록 대진 화면 뒤에서 그림과 셰이더를 미리 올린다
const texOf=(o,f)=>o.traverse(m=>{for(const t of [].concat(m.material||[])){if(t.map)f(t.map);if(t.uniforms)for(const k in t.uniforms){const v=t.uniforms[k].value;if(v&&v.isTexture&&!v.isRenderTargetTexture)f(v)}}});
function warmDraw(){const H=[],T=TIER[Q],t5=T[5];arena.traverse(o=>{if(!o.visible||o.frustumCulled){H.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false}});
  const gl=ren.getContext();ren.setScissorTest(true);ren.setScissor(0,0,2,2);try{for(const v of [t5?0:1,t5]){T[5]=v;RT.old=true;draw();for(const h of H)h[0].visible=true;const bg=arena.background;arena.background=null;ren.render(arena,cam);arena.background=bg}}finally{T[5]=t5;ren.setScissorTest(false);for(const [o,v,c] of H){o.visible=v;o.frustumCulled=c}RT.old=true}gl.flush()}
async function prewarm(){if(!stage.G)return;const S=new Set;texOf(stage.G,t=>S.add(t));texOf(root,t=>S.add(t));for(const t of S)if(!t.isRenderTargetTexture&&t.image&&!t.warm){t.warm=true;ren.initTexture(t);await tickF()}
  if(mode!='versus')return;const p=root.parent;inStudio(false);ren.compile(arena,cam);warmDraw();fit();inStudio(p==studio);if(scn()==studio)draw()}
/* 프레임 감시: 최근 프레임의 가운데 값이 60에 못 미치면 화질을 한 단계(많이 느리면 두 단계) 낮춘다.
   기기가 절전으로 30에 묶여 있으면 낮춰도 소용없으니 원래 화질로 돌린다 */
const gov={s:[],sum:0,skip:30,fps:60,off:false,low:0,cap:0,reset(){this.s=[];this.sum=0;this.skip=12},
  tick(raw){if(raw>1||raw<=0)return this.reset();if(this.skip>0){this.skip--;return}this.s.push(raw);this.sum+=raw;if(this.s.length<45&&!(this.sum>.9&&this.s.length>4))return;
    const s=this.s.sort((a,b)=>a-b),n=s.length,m=s[n>>1],flat=s[n*.85|0]-s[n*.15|0]<.004&&Math.abs(m-1/30)<.0016;this.fps=Math.round(n/this.sum);this.reset();this.skip=0;
    if(this.off)return;const late=s.filter(v=>v>1/45).length/n;if(m<1/52&&late<.12){this.cap=0;return}
    if(flat){if(this.cap==9)return;if(++this.cap>2){this.cap=9;Q=this.c0;this.low=0;resize();return}if(this.cap==1)this.c0=Q}else this.cap=this.cap==9?9:0;
    if(Q<TIER.length-1){Q=Math.min(TIER.length-1,Q+(m>1/32&&!flat?2:1));this.low=1;resize();this.skip=8;gsave()}else if(!flat&&this.fps>=35&&this.fps<54){this.half=1;this.hn=0}}};
const GF=['자동','고화질','가볍게'];function gsave(){try{localStorage.setItem('fishgfx',JSON.stringify({g:opt.g,q:Q}))}catch(e){}}
function setG(v){opt.g=v;gov.half=0;gov.off=v>0;gov.low=gov.cap=0;Q=v==1?0:v==2?4:SMALL?2:0;for(const b of $$('.gfx'))b.textContent='화질: '+GF[v];resize();gov.reset();gsave()}
/* 안전 여백: 앱이 알려 준 값을 읽고, 앱 상단 버튼(닫기, 공유)이 덮는 자리를 보탠다 */
const SA={t:0,l:0,r:0,b:0};
function safe(){const c=getComputedStyle($('#probe')),v=k=>parseFloat(c['padding'+k])||0,land=innerWidth>innerHeight,st=document.documentElement.style,cl=document.body.classList;SA.t=v('Top');SA.l=v('Left');SA.r=v('Right');SA.b=v('Bottom');
  const any=SA.t+SA.l+SA.r+SA.b>0,app=SA.t>20||land&&SA.l+SA.r>0,bar=app&&land&&innerWidth>=760;if(app)SA.t=Math.max(SA.t,land?78:106);cl.toggle('in',any);cl.toggle('bar',bar);for(const k in SA)st.setProperty('--'+k,SA[k]+'px')}
addEventListener('resize',()=>{safe();resize()});addEventListener('orientationchange',()=>{for(const t of[100,350,900])setTimeout(()=>{scrollTo(0,0);safe();resize()},t)});if(window.visualViewport)visualViewport.addEventListener('resize',()=>{safe();resize()});safe();for(const t of[300,1200,3000])setTimeout(safe,t);
/* 몸싸움: 실제 자세의 충돌체끼리 겹친 만큼 밀어낸다. 벽에 몰린 쪽이 못 물러나면 상대가 대신 물러난다 */
let sgn=1;
function gapOf(a,b,s,lim){ // 두 몸이 닿기까지 남은 거리 (겹치면 음수)
  let g=9;for(const p of a.body){if(p.arm)continue;for(const q of b.body){if(q.arm)continue;const R=(p.r+q.r)*.96,h=R*R-Math.pow((p.y-q.y),2)-Math.pow((p.z-q.z),2);if(p.r<0||q.r<0||h<=0)continue;const d=(q.x-p.x)*s-Math.sqrt(h);if(d<g)g=d}}return g}
function push(dt){const [a,b]=F,held=a.st=='trap'||b.st=='trap';if(held||!a.body){sgn=b.x>=a.x?1:-1;return}
  let g=gapOf(a,b,sgn);if((b.x-a.x)*sgn<0&&g>-.02){sgn=-sgn;g=gapOf(a,b,sgn)}
  W.gap=g;const down=f=>['down','ko','fall','up'].includes(f.st),calmly=!down(a)&&!down(b),mg=calmly&&a.st!='atk'&&b.st!='atk'?(a.C.fly||b.C.fly?.16:a.C.arms===false||b.C.arms===false?.05:.12):.0;
  if(calmly&&g<9){const n=Math.abs(b.x-a.x)-g;W.near+=(n-W.near)*Math.min(1,dt*4)}
  if(g>=mg)return;let m=g<0?-g*.9+mg*Math.min(1,dt*14):(mg-g)*Math.min(1,dt*14);m=Math.min(m,dt*17);
  // 서로 파고드는 속도를 없앤다
  const va=a.vx*sgn,vb=-b.vx*sgn;if(g<mg*.6){if(va>0){a.vx*=.25;a.dash=0}if(vb>0){b.vx*=.25;b.dash=0}}
  let wa=a.st=='atk'&&b.st!='atk'?.6:b.st=='atk'&&a.st!='atk'?.4:.5;if(down(a))wa=.15;if(down(b))wa=.85;
  const mv=(f,d)=>{const x=clamp(f.x+d,-ARENA,ARENA),r=x-f.x;f.x=x;for(const s of f.body)s.x+=r;f.r.g.position.x+=r;return Math.abs(r)};
  const ra=mv(a,-sgn*m*wa),rb=mv(b,sgn*m*(1-wa)),left=m-ra-rb;if(left>1e-4){if(ra<m*wa-1e-5)mv(b,sgn*left);else mv(a,-sgn*left)}}
// 한 곳에서 오류가 나도 진행이 통째로 멈추지 않게 한다
let oops=0;function safely(f,a){try{f(a)}catch(e){if(oops++<20)console.error(e)}}
let lost=false;$('#view').addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});$('#view').addEventListener('webglcontextrestored',()=>{lost=false;sizeK='';RT.old=true;resize();gov.reset()});
function step(dt){for(const s of [...seq]){s.t-=dt/Math.max(.35,slow);if(s.t<=0&&seq.includes(s)){seq.splice(seq.indexOf(s),1);safely(s.f)}}
  const fight=mode=='fight'||mode=='end';if(mode=='fight'){readCtl();for(const a of ai)a.update(dt);if(gm=='train'&&W.live)training();for(const f of F)f.guardTick(dt)}else for(const f of F){f.ctl.x=f.ctl.y=0;f.ctl.g=false}
  const hx=fight?null:F.map(f=>f.x);
  if(mode=='title'||mode=='net'||mode=='how'){demo-=dt;if(demo<0){demo=rnd(2.2,4);const f=F[Math.random()*F.length|0];if(f&&f.free&&!calm)f.start(f.C.fly?['j1','j3'][Math.random()*2|0]:f.C.jet?'up':'j1')}}
  for(const f of F)f.update(dt);
  // 이번 순간의 타격을 한꺼번에 적용한다. 동시에 맞히면 서로 맞는다
  if(W.hits.length){const H=W.hits;W.hits=[];for(const [o,a,h,x,y,m] of H)if(o.inv<=0||m.mn=='su')o.hitBy(a,h,x,y,m)}
  if(fight)push(dt);else F.forEach((f,i)=>{f.x=hx[i]+((mode=='select'||mode=='versus'?(i?1:-1)*selX():TP[i][0])-hx[i])*Math.min(1,dt*5)+(f.x-hx[i])*.35;f.r.want=i>2||i==F.length-1?-1:1;if(f.C.fly&&f.free)f.y+=((mode=='title'||mode=='net'||mode=='how'?2.75:1.4)-f.y)*dt*2;if(f.zz!=null)f.r.g.position.z=f.zz});
  school.update(dt);wave.update(dt);for(const f of F){if(f.bub)f.bub.update(dt);if(f.sci){f.sci.update(dt);f.bar.update(dt)}if(f.son){f.son.update(dt);f.let.update(dt)}if(f.ars)f.ars.update(dt)}
  if(W.live&&gm!='train'){timer-=dt;if(timer<=0){timer=0;W.live=false;const [a,b]=F,w=a.hp==b.hp?null:a.hp>b.hp?a:b;say('시간 종료');Snd.play('bell',2);later(1.6,()=>endRound(w))}}}
/* 방어막: 막는 동안 몸을 감싸고, 맞은 자리에서 물결이 퍼진다 */
const barrier={m:[],make(){const m=new THREE.Mesh(new THREE.SphereGeometry(1,30,20),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:0},t:{value:0},h:{value:9},p:{value:new THREE.Vector3},d:{value:1},s:{value:new THREE.Vector3(1,1,1)},br:{value:0}},
  vertexShader:'varying vec3 n,o;uniform vec3 s;void main(){o=position;n=normalize(position/s);vec4 w=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*w;}',
  fragmentShader:`varying vec3 n,o;uniform float a,t,h,d,br;uniform vec3 p,s;
  float hex(vec2 q){q*=vec2(1.1547,1.);vec2 r=vec2(1.1547,2.);q.x/=1.1547;q=vec2(q.x*1.1547,q.y);const vec2 k=vec2(1.7320508,1.);vec2 c=mod(q,k*2.)-k,e=mod(q-k,k*2.)-k;vec2 g=dot(c,c)<dot(e,e)?c:e;g=abs(g);return max(dot(g,vec2(.8660254,.5)),g.y);}
  void main(){float rim=pow(1.-abs(normalize(n).z),2.2),f=smoothstep(-.35,.95,o.x*d);vec2 q=o.xy*s.xy;float l=smoothstep(.86,.98,hex(q*7.)),L=length(o.xy*s.xy-p.xy),w=h*5.5,rp=exp(-pow((L-w)*5.,2.))*exp(-h*4.),fl=exp(-L*2.2)*exp(-h*7.);
  float k=(rim*(.35+.75*f)+l*(.07+.2*f)+.07+.08*f)*a+(rp*(.55+l*.6)+fl*.9)*min(a*2.,1.);vec3 c=mix(vec3(.12,.55,.95),vec3(.72,.95,1.),clamp(rim*.7+rp+fl+l*.35,0.,1.));c=mix(c,vec3(1.,.3,.18),br);gl_FragColor=vec4(c,clamp(k,0.,.92));}`}));m.visible=false;m.renderOrder=5;m.frustumCulled=false;m.v={a:0,x:0,y:1,w:1,h:1};root.add(m);return m},
  get(i){return this.m[i]||(this.m[i]=this.make())},
  hit(f,x,y,lv){if(f.i>1)return;const m=this.get(f.i),u=m.material.uniforms;u.h.value=0;u.p.value.set(x,y,0);m.v.a=1.25;m.v.b=.05+.03*lv;u.br.value=0;Snd.play('shield',.7+.15*lv)},
  crack(f){if(f.i>1)return;const m=this.get(f.i),c=f.center();m.v.a=1.2;m.v.k=.3;m.material.uniforms.br.value=1;for(let i=0;i<16;i++)fx.add('spark',c.x+rnd(-.5,.5),c.y+rnd(-.7,.7),.8,{l:rnd(.2,.45),vx:rnd(-7,7),vy:rnd(-3,7),g:9,s0:.4,s1:.05,al:1});Snd.play('crack')},
  update(dt){const on=mode=='fight'||mode=='end';for(let i=0;i<2;i++){const f=F[i],up=on&&f&&(f.guarding||f.st=='block');if(!up&&!this.m[i])continue;const m=this.get(i),v=m.v,u=m.material.uniforms;if(!on||!f){m.visible=false;v.a=0;continue}
    v.k=(v.k||0)-dt;if(up){if(!v.on){v.on=1;v.a=Math.max(v.a,1.25);v.b=-.1}u.br.value=clamp((.5-f.gg/100)*1.7,0,.85);v.a+=((f.st=='block'?1:.8)-v.a)*(1-Math.exp(-dt*9))}else v.on=0,v.a*=Math.exp(-dt*(v.k>0?6:16));m.visible=v.a>.02;if(!m.visible)continue;
    let x0=9,x1=-9,y0=9,y1=-9;for(const s of f.body){if(s.r<0)continue;x0=Math.min(x0,s.x-s.r);x1=Math.max(x1,s.x+s.r);y0=Math.min(y0,s.y-s.r);y1=Math.max(y1,s.y+s.r)}y0=Math.max(y0,-.1);const q=v.s?1-Math.exp(-dt*18):1;v.s=v.a>.05;v.b=(v.b||0)*Math.exp(-dt*9);
    if(up||q==1){v.x+=((x0+x1)/2-v.x)*q;v.y+=((y0+y1)/2-v.y)*q;v.w+=(Math.max(.75,(x1-x0)*.5+.22)-v.w)*q;v.h+=(Math.max(.7,(y1-y0)*.5+.24)-v.h)*q}
    const z=(v.k>0?1+(.3-v.k)*1.1:1)+(v.b||0);m.position.set(v.x,v.y,0);m.scale.set(v.w*z,v.h*z,.95*z);u.s.value.set(v.w,v.h,1);const P=u.p.value;if(u.h.value==0){P.x-=v.x;P.y-=v.y}u.h.value+=dt+1e-5;u.t.value+=dt;u.a.value=v.a;u.d.value=f.r.want||1}}};
/* 속도선: 큰 타격 자리로 모이는 선 */
const speed={m:null,make(){const m=this.m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{c:{value:new THREE.Vector2},k:{value:0},s:{value:0},r:{value:1.7}},vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 u;uniform vec2 c;uniform float k,s,r;float H(float n){return fract(sin(n*91.7+s)*4375.5);}void main(){vec2 d=(u-c)*vec2(r,1.);float L=length(d),a=atan(d.y,d.x)*.1591549+.5,q=a*96.,i=floor(q),f=abs(fract(q)-.5)*2.,h=H(i),in0=.55+.55*H(i+7.);float l=step(.56,h)*smoothstep(1.,.2,f/(.35+.6*h))*smoothstep(in0,in0+.55,L);gl_FragColor=vec4(1.,1.,1.,l*k);}'}));m.frustumCulled=false;m.renderOrder=60;m.visible=false;root.add(m);return m},
  go(x,y,p){if(calm||mode!='fight')return;const m=this.m||this.make(),u=m.material.uniforms,v=_sv.set(x,y,.5).project(cam);u.c.value.set(clamp(v.x,-.9,.9),clamp(v.y,-.9,.9));u.k.value=.62*p;u.s.value=Math.random()*50;u.r.value=cam.aspect;this.t=.2;m.visible=true},
  update(dt){const m=this.m;if(!m||!m.visible)return;this.t-=dt;const u=m.material.uniforms;u.k.value*=Math.exp(-dt*9);if((this.f=!this.f))u.s.value+=3.1;if(this.t<-.12||mode!='fight')m.visible=false}},_sv=new THREE.Vector3;
const scn=()=>root.parent||studio;
// 화면 효과는 기기마다 다를 수 있으니 경기 난수를 쓰지 않는다
for(const o of[speed,barrier])for(const k in o)if(typeof o[k]=='function')o[k]=Dice.free(o[k]);for(const k of['shake','cheer','popup','roll','lines','punch','tag','guard','gcrush','gbreak','note','rouse','impact'])W[k]=Dice.free(W[k]);
let avg=1/60;function frame(t){requestAnimationFrame(frame);let raw=Math.min(.05,(t-last)/1000||.016);const real=(t-last)/1000;if(gov.half&&real<.024&&!document.hidden)return;last=t;if(document.hidden)return;
  if(gov.half){gov.hn+=((real>.045?1:0)-gov.hn)*.03;if(gov.hn>.5){gov.half=0;gov.reset()}}else gov.tick(real);avg+=(raw-avg)*.1;if(Math.abs(raw-avg)<.004)raw=avg; // 미세한 시간 떨림을 없앤다
  safely(()=>net.poll(real));if(net.live)safely(()=>net.run(real));else safely(tickAll,raw);safely(()=>{Snd.tick(mode=='fight'&&!paused);Amb.tick(mode=='fight'||mode=='end'?mapId:0,mode=='fight'&&!paused,stage,raw)});if(!lost)safely(draw)}
// 빠르게 움직이는 기술은 잔상을 끌고 간다
function trace(f,dt){if(f.i>1)return;const fast=f.st=='atk'&&(f.chase&&!f.landed||f.mn=='sp'&&f.mv.hits.length||f.mn=='su'&&f.mv.flurry||(f.mn=='h'||f.mn=='up'||f.mn=='j3'||f.mn=='jd')&&f.swung&&f.t<(f.mv.hits.length?f.mv.hits[f.mv.hits.length-1][1]:0))||f.dash>0&&f.free;f.ghT=(f.ghT||0)-dt;if(fast&&f.ghT<=0){f.ghT=.045;ghosts.add(f,f.chase||f.mn=='sp'?.42:.26)}}
function tickAll(raw){if(paused)return;if(slowT>0){slowT-=raw;if(slowT<=0)slow=1}zoom=Math.max(0,zoom-raw*.42);time+=raw;const dt=raw*slow,n=Math.ceil(dt/.0125)||1;if(net.live)Dice.fair(()=>{for(let i=0;i<n;i++)step(dt/n)});else for(let i=0;i<n;i++)step(dt/n);fx.update(raw*Math.max(slow,.55));barrier.update(raw);speed.update(raw);dusk*=Math.exp(-raw*6.5);if(dusk<.01)dusk=0;back.material.uniforms.dk.value=Math.min(.85,dusk);ghosts.update(raw);if(mode=='fight'&&Q<4)for(const f of F)trace(f,raw);if(scn()==arena)stage.update(time,raw);camera(raw);hud()}
/* 불러오기 */
const load=k=>new Promise((o,e)=>new THREE.TextureLoader().load(ASSETS.tex[k],t=>{const m=t.image,z=SMALL?1500/Math.max(m.width,m.height):1;if(z<1){const c=document.createElement('canvas');c.width=Math.round(m.width*z);c.height=Math.round(m.height*z);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(m,0,0,c.width,c.height);t.image=c}if(k!='jet')t.encoding=THREE.sRGBEncoding;t.anisotropy=ren.capabilities.getMaxAnisotropy();o(tex[k]=t)},0,e));
(async()=>{try{await Promise.race([document.fonts?Promise.all([document.fonts.load('40px "Black Han Sans"','가간격경계고과관광구궤나늘다닥단대더돼두든듬뚝로리림링막만말먹멸무미바발밧배본부사산상생석선성소수스시싱앞어왕원으음응이입자장적전점족주줄중지진초치투티판폼하합항형효'),document.fonts.load('800 40px "Nanum Myeongjo"','시작')]):0,new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
  await Promise.all([...ROSTER.map(c=>c.id),'jet','splash'].map(load));stage=new Stage(arena);initStudio();fx=new FX(root,tex);ghosts=new Ghosts(root);Dice.seed(7);Dice.fair(()=>{wave=new Wave(root,tex.jet);school=new School(root,tex.fish)});buildTiles();barrier.get(0);barrier.get(1);speed.make();fx.cracks();{const c=document.createElement('canvas');c.width=c.height=192;c.getContext('2d').drawImage(clothTex().image,32,32,192,192,0,0,192,192);$('#cloth i').style.backgroundImage=`url(${c.toDataURL()})`}{let v=0,q=null;try{const s=JSON.parse(localStorage.getItem('fishgfx')||'{}');v=s.g|0;q=s.q}catch(e){}const ex=ren.getContext().getExtension('WEBGL_debug_renderer_info'),nm=ex?ren.getContext().getParameter(ex.UNMASKED_RENDERER_WEBGL):'';setG(clamp(v,0,2));if(!v){if(q>=0&&q<TIER.length)Q=q;else if(/swiftshader|llvmpipe|basic render|software/i.test(nm))Q=4}for(const b of $$('.gfx'))b.onclick=()=>setG((opt.g+1)%3);resize()}title();for(const f of F)f.r.g.traverse(o=>{if(o.isMesh)lite(o.geometry)});camera(9);{const S=new Set;texOf(root,t=>S.add(t));S.forEach(t=>{ren.initTexture(t);t.warm=true})}ren.compile(studio,cam);fit();
  window.__g={net,gm:v=>v?gm=v:gm,run,F:()=>F,W,opt,tick:tickAll,render:draw,q:v=>{if(v!=null){Q=v;gov.off=true;resize()}return Q},gov,cost,setG,TIER,fit,prewarm,ren,stop:()=>{window.requestAnimationFrame=()=>0},setAI:a=>ai=a,start:startMatch,stage:()=>stage,setMap:async i=>{mapId=i;await MapLoader.get(i);await stage.set(i)},cam,select,title,mode:()=>mode,wave:()=>wave,school:()=>school};requestAnimationFrame(frame);{const c=new URLSearchParams(location.search).get('room');if(c&&typeof OnlineRoom!='undefined'&&/^\d{4}$/.test(c)){history.replaceState(null,'',location.pathname);net.open();$('#ncode').value=c;net.join(c)}}setTimeout(()=>MapLoader.warm(),2500)}catch(e){console.error(e);$('#load').textContent='게임을 불러오지 못했습니다. 새로고침해 주세요.'}})();
}
