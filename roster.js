// 선수 명단. 새 캐릭터는 데이터 파일을 하나 추가하고 여기에 한 칸을 더하면 선택창에 자동으로 나타난다
'use strict';
const BELB={...PIGB,hy:-.06,hY:46,cY:42,nY:46,cL:4,nL:2,hL:2,lx:.74,ly:.2,lz:-.26,rx:.56,ry:.12,rz:.5,flx:.46,flz:-.2,frx:-.42,frz:.2,jw:.14};
const near=(o,p)=>({...o,k:o.k.map(k=>({...k,p:{...k.p}})),...p});
const BEL={
  j1:near(PIG.j1),j2:near(PIG.j2),j3:near(PIG.j3),
  h:{d:.66,c:9,sw:.18,tr:'head',hits:[],jet:{t:[.22,.33],v:12.5,w:.25,aim:32,life:.25,int:.07,dmg:42,end:74,max:2,kx:6,ky:4,kd:0},voice:.5,k:[K(.15,{cL:-15,hL:-5,nL:-20,hx:-.14,hy:-.02,jw:.1,lx:.35,ly:.05,lz:-.6,rx:.1,ry:.02,rz:.66},'o'),K(.22,{cL:22,hL:8,nL:10,hx:.2,hy:-.18,jw:1.08,lx:.3,ly:-.16,lz:-.62,rx:.05,ry:-.18,rz:.7},'x'),K(.36,{cL:15,hL:6,nL:4,hx:.02,hy:-.15,jw:.95,lx:.3,ly:-.16,lz:-.62,rx:.05,ry:-.18,rz:.7}),B0(.66)]},
  up:{d:.8,c:9,sw:.2,tr:'head',hits:[],jet:{t:[.24,.42],life:.4,v:10,w:.2,lo:-30,aim:76,g:5,int:.075,dmg:26,end:60,max:3,kx:3,ky:7,kd:1},voice:.5,k:[K(.16,{hy:-.4,cL:22,nL:16,jw:.4,lx:.5,ly:-.1,rx:.4,ry:-.1},'o'),K(.25,{hy:-.05,cL:-20,hL:-7,nL:-40,jw:1.1,lx:.1,ly:-.1,lz:-.7,rx:-.1,ry:-.12,rz:.75},'x'),K(.54,{hy:-.07,cL:-20,hL:-7,nL:-40,jw:1.1,lx:.1,ly:-.1,lz:-.7,rx:-.1,ry:-.12,rz:.75}),B0(.9)]},
  air:{d:.7,c:9,sw:.1,tr:'head',hits:[],jet:{t:[.14,.5],v:10,w:.18,fix:-48,g:2,int:.08,dmg:24,end:50,max:3,kx:4,ky:-2,kd:1},k:[K(.12,{cL:-10,nL:-10,jw:.5},'o'),K(.18,{cL:30,nL:30,jw:1.1,lx:.2,ly:.2,lz:-.7,rx:0,ry:.2,rz:.7},'x'),K(.5,{cL:28,nL:30,jw:1.1,lx:.2,ly:.2,lz:-.7,rx:0,ry:.2,rz:.7}),B0(.7)]},
  sp:{d:1.0,c:9,cost:34,sw:.2,tr:'head',voice:1.2,hits:[],armor:[.1,.5],bubble:[.2,.62],k:[K(.18,{cL:-20,hL:-7,nL:-22,hx:-.16,hy:.03,jw:.1,lx:.42,ly:.3,lz:-.55,rx:.22,ry:.28,rz:.66},'o'),K(.3,{cL:10,hL:4,nL:2,hx:.06,hy:-.12,jw:.7,lx:.5,ly:.1,lz:-.6,rx:.3,ry:.08,rz:.66}),K(.58,{cL:15,hL:6,nL:4,hx:.1,hy:-.16,jw:.95,lx:.5,ly:.1,lz:-.6,rx:.3,ry:.08,rz:.66}),K(.68,{cL:24,hL:9,nL:12,hx:.24,hy:-.18,jw:1.14,lx:.95,ly:.35,lz:-.3,rx:.85,ry:.33,rz:.35},'x'),B0(1.0)]},
  su:{d:2.5,c:9,cost:100,sw:.4,voice:2,hits:[],armor:[0,2.4],wave:.5,k:[K(.25,{cL:26,nL:20,hy:-.4,jw:.2,lx:.5,ly:-.35,rx:.4,ry:-.35},'o'),K(.5,{cL:-22,hL:-7,nL:-34,hy:.04,jw:1.14,lx:.24,ly:.82,lz:-.72,rx:-.1,ry:.82,rz:.76,le:.9,re:.9},'x'),K(1.5,{cL:-20,hL:-6,nL:-32,hy:.03,jw:1.14,lx:.24,ly:.8,lz:-.72,rx:-.1,ry:.8,rz:.76,le:.9,re:.9}),K(1.75,{cL:18,nL:8,jw:.9,lx:.9,ly:.3,rx:.8,ry:.3},'o'),B0(2.4)]},
};
// 아래 + 약공격: 꼬리 후리기. 낮게 돌며 꼬리로 다리를 건다
BEL.jd={d:.68,c:.42,sw:.12,tr:'t3',turn:['hY','cY','nY'],ns:1,hits:[['t3',.5],['t2',.44]].map(([n,q])=>[.17,.36,n,q,60,3.2,3.6,.42,1]),push:[[.1,2.6]],k:[K(.12,{hY:20,cY:4,nY:30,hy:-.3,cL:20,lx:.3,ly:.1,rx:.5,ry:.2},'o'),K(.36,{hY:46+300,cY:42+310,nY:46+330,hy:-.4,cL:24,hL:10,lx:.95,ly:.34,rx:.9,ry:.3,rz:.62},'l'),{t:.68,p:{hY:46+360,cY:42+360,nY:46+360},e:'o',all:1}]};
// 추격타: 두 지느러미로 내려찍는다
BEL.ch={...PIG.air,d:.66,hits:[...PIG.air.hits.map(h=>[...h.slice(0,4),90,...h.slice(5)]),[.13,.5,'chest',.6,90,4,-2,.45,1]]};
const PIGR={S:764,ox:665,oy:1950,yaw0:0,hk:1,hmin:.27,ankle:{L:160/764,R:160/764},foot:{L:34,R:58},base:PIGB,geo:S=>[makeGeo(ASSETS.pig,665,1950,S)],bones:()=>ASSETS.pig.bones,
  mat:{shininess:30,specular:0x1a1512,rim:.3,side:1,eyes:{w:2678,h:1982,at:[[595,202,34,17,24],[750,200,34,17,24]]}},
  jig:[['belly','spine',17,.16,.1],['pecL','chest',24,.2,.05],['pecR','chest',24,.2,.05],['snout','head',34,.25,.035],['earL','head',20,.14,.09],['earR','head',20,.14,.09]]};
const BELR={S:690,ox:900,oy:1800,yaw0:42,hk:.62,hmin:.5,ankle:{L:115/690,R:150/690},foot:{L:42,R:42},base:BELB,jaw:52,tail:['t1','t2','t3'],mouth:[(1400-900)/690,(1800-480)/690,0],
  sh:{L:new V3(.32,.28,-.28),R:new V3(-.32,.28,.29)},
  geo:S=>{ASSETS.barm.z0=190/S;return[makeGeo(ASSETS.beluga,900,1800,S),makeGeo(ASSETS.btail,900,1800,S),makeGeo(ASSETS.barm,900,1800,S),makeGeo(ASSETS.barm,900,1800,S,true)]},
  bones:()=>ASSETS.beluga.bones.map(b=>{const m={uaL:'uaR',faL:'faR',haL:'haR'}[b[0]];if(!m)return b;const q=ASSETS.beluga.bones.find(c=>c[0]==m);return[b[0],b[1],q[2],q[3],-q[4]]}),
  mat:{color:0xf0f0f0,shininess:60,specular:0x14171a,rim:.2,eyes:{w:2345,h:1849,at:[[1093,330,31,24,40]]}},
  jig:[['belly','spine',14,.13,.13],['melon','head',19,.13,.09]]};
const ROSTER=[
  {id:'fish',low:'바퀴 구르기',arms:false,name:'멸치',line:'하늘을 나는 황동 주먹',fly:true,base:FISHB,moves:FISH,rig:t=>new FishRig(t),voice:'squeak',hair:0x9fc0cc,wig:['head',.05,.14,0,.17,.13,.15,.1],atk:1.46,trail:0x9fe6ff,alt:0xffc9a0,su:'거대 멸치 떼',stat:[2,5,3],list:['지느러미 너클 3연타','회전 너클 훅','꼬리치기','어뢰 박치기','거대 멸치 떼'],pick:'j3'},
  {id:'pig',low:'배치기',name:'멧돼지',line:'물러서지 않는 난타꾼',base:PIGB,moves:PIG,rig:t=>new BipedRig(t,PIGR),voice:'oink',hair:0xc98a72,wig:['head',.0,.26,.02,.27,.22,.25,0],atk:.9,trail:0xffb469,alt:0xa9c4e8,su:'지옥의 난타',stat:[5,3,3],list:['주먹 3연타','양손 내려찍기','어퍼컷','돌진 박치기','지옥의 난타'],pick:'j3'},
  {id:'beluga',low:'꼬리 후리기',name:'벨루가',line:'물과 담요를 다루는 재주꾼',base:BELB,moves:BEL,rig:t=>new BipedRig(t,BELR),voice:'whale',hair:0xdfe3e4,wig:['head',.16,.52,.05,.36,.26,.34,-.12],atk:.68,wide:.7,jet:true,brass:true,trail:0xbfeaf5,alt:0xf2c2cc,su:'대해일',stat:[4,2,5],list:['너클 3연타','물총알','간헐천','핑크 담요','대해일'],pick:'h',
    hurt:[['head',.4,.34,.2],['chest',.52,.02,0],['hips',.46,.02,.05],['shL',.24,0,0],['shR',.24,0,0]]},
  {id:'dino',low:'꼬리 채찍',arm:/^$/,arms:false,name:'공룡',line:'가위를 문 전설의 미용사',base:DINB,moves:DIN,rig:t=>new QuadRig(t,DINR),pose:dinoPose,snip:true,voice:'dino',atk:.6,def:.96,wet:2.1,wide:.98,tall:3.15,reach:2.25,ch:1.35,br:1.85,brass:true,trail:0xdfeaf0,alt:0xc9b6e6,hair:0x6d6a4a,su:'전신 이발',stat:[5,1,5],list:['가위 찌르기 3연타','앞발 내려찍기','목 올려치기','가위 던지기','전신 이발'],pick:'j3',wig:['head',.13,.16,.0,.27,.2,.24,-.12],
    hurt:[['chest',.58,.05,0],['hips',.5,0,0],['n1',.42,.05,.1],['n3',.3,0,0],['head',.32,.15,0],['faR',.3,0,0],['faL',.28,0,0]]},
  {id:'pigeon',low:'모이 쪼기',name:'비둘기',line:'쌍기관총을 멘 광장의 무법자',base:PGB,moves:PGN,rig:t=>new BirdRig(t,PIGN),pose:pigeonPose,gun:true,arm:/^(ha|fa|ua|gu)/,arms:false,voice:'coo',atk:.8,reach:1.95,ch:1.05,trail:0xc9d6e6,alt:0xe0c0a8,hair:0x8d929c,su:'구구 탄막',stat:[3,4,5],list:['쪼기, 날개치기, 쌍발 사격','기관총 연사','솟구치는 날갯짓','새똥 폭격','구구 탄막'],pick:'j3',wig:['head',.0,.13,0,.2,.15,.18,0],
    hurt:[['head',.28,.05,0],['n1',.32,0,0],['chest',.44,0,0],['hips',.42,0,0]]},
];
const CHAR=Object.fromEntries(ROSTER.map(c=>[c.id,c]));
