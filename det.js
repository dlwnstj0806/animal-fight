// 온라인 대전용: 어느 기기에서나 끝자리까지 같은 값을 내는 수학 함수와 난수.
// 브라우저마다 다를 수 있는 함수만 사칙연산과 제곱근으로 다시 만든다 (fdlibm 계수)
'use strict';
{const PIO2=1.5707963267948966,P1=1.57079632673412561417e+00,P1T=6.07710050650619224932e-11,F=Math.floor,A=Math.abs,SQ=Math.sqrt;
const ks=(x,y)=>{const z=x*x,v=z*x,r=8.33333333332248946124e-03+z*(-1.98412698298579493134e-04+z*(2.75573137070700676789e-06+z*(-2.50507602534068634195e-08+z*1.58969099521155010221e-10)));return x-((z*(.5*y-v*r)-y)-v*-1.66666666666666324348e-01)};
const kc=(x,y)=>{const z=x*x,r=z*(4.16666666666666019037e-02+z*(-1.38888888888741095749e-03+z*(2.48015872894767294178e-05+z*(-2.75573143513906633035e-07+z*(2.08757232129817482790e-09+z*-1.13596475577881948265e-11))))),h=.5*z,w=1-h;return w+(((1-w)-h)+(z*r-x*y))};
const trig=(x,o)=>{if(!(A(x)<1e9))return x-x;const n=F(x/PIO2+.5),r=x-n*P1,w=n*P1T,a=r-w,b=(r-a)-w,q=(((n+o)%4)+4)%4;return q==0?ks(a,b):q==1?kc(a,b):q==2?-ks(a,b):-kc(a,b)};
const P2=new Float64Array(2100);{let v=1;for(let i=1074;i<2098;i++){P2[i]=v;v*=2}v=1;for(let i=1074;i>=0;i--){P2[i]=v;v/=2}}
const LH=6.93147180369123816490e-01,LL=1.90821492927058770002e-10;
const exp=x=>{if(x!==x)return x;if(x>709.7)return x>709.78?Infinity:exp(x-1)*2.718281828459045;if(x<-745)return 0;const k=F(x*1.44269504088896338700+.5),h=x-k*LH,l=k*LL,r=h-l,t=r*r,c=r-t*(1.66666666666666019037e-01+t*(-2.77777777770155933842e-03+t*(6.61375632143793436117e-05+t*(-1.65339022054652515390e-06+t*4.13813679705723846039e-08))));return (1-((l-(r*c)/(2-c))-h))*P2[k+1074]};
const f8=new Float64Array(1),u4=new Uint32Array(f8.buffer);
const log=x=>{if(!(x>0))return x==0?-Infinity:NaN;if(x==Infinity)return x;let k=0;if(x<1e-300){x*=18014398509481984;k=-54}f8[0]=x;k+=(u4[1]>>>20)-1023;u4[1]=(u4[1]&0xfffff)|0x3ff00000;let m=f8[0];if(m>1.4142135623730951){m*=.5;k++}const f=m-1,s=f/(2+f),z=s*s,R=z*(6.666666666666735130e-01+z*(3.999999999940941908e-01+z*(2.857142874366239149e-01+z*(2.222219843214978396e-01+z*(1.818357216161805012e-01+z*(1.531383769920937332e-01+z*1.479819860511658591e-01)))))),h=.5*f*f;return k*LH-((h-(s*(h+R)+k*LL))-f)};
const pow=(a,b)=>{if(b==0)return 1;if(F(b)==b&&A(b)<1024){let n=A(b),r=1,q=a;while(n){if(n%2)r*=q;q*=q;n=F(n/2)}return b<0?1/r:r}if(a==0)return b>0?0:Infinity;return a<0?NaN:exp(b*log(a))};
const T=[3.33333333333329318027e-01,-1.99999999998764832476e-01,1.42857142725034663711e-01,-1.11111104054623557880e-01,9.09088713343650656196e-02,-7.69187620504482999495e-02,6.66107313738753120669e-02,-5.83357013379057348645e-02,4.97687799461593236017e-02,-3.65315727442169155270e-02,1.62858201153657823623e-02],HI=[.4636476090008061,.7853981633974483,.982793723247329,PIO2],LO=[2.26987774529616870924e-17,3.06161699786838301793e-17,1.39033110312309984516e-17,6.12323399573676603587e-17];
const atan=x=>{if(x!==x)return x;const g=x<0;x=A(x);if(x>1e18)return g?-PIO2:PIO2;let i=-1;if(x>=.4375){if(x<1.1875){if(x<.6875){i=0;x=(2*x-1)/(2+x)}else{i=1;x=(x-1)/(x+1)}}else if(x<2.4375){i=2;x=(x-1.5)/(1+1.5*x)}else{i=3;x=-1/x}}
  const z=x*x,w=z*z,s=z*(T[0]+w*(T[2]+w*(T[4]+w*(T[6]+w*(T[8]+w*T[10])))))+w*(T[1]+w*(T[3]+w*(T[5]+w*(T[7]+w*T[9])))),r=i<0?x-x*s:HI[i]-((x*s-LO[i])-x);return g?-r:r};
const PI=Math.PI,atan2=(y,x)=>{if(x>0)return atan(y/x);if(x<0){const r=atan(y/x);return y>0||Object.is(y,0)?r+PI:r-PI}return y>0?PIO2:y<0?-PIO2:Object.is(x,-0)?(Object.is(y,-0)?-PI:PI):y};
const acos=x=>x>=1?0:x<=-1?PI:2*atan2(SQ(1-x),SQ(1+x)),asin=x=>x>=1?PIO2:x<=-1?-PIO2:atan2(x,SQ((1-x)*(1+x)));
Object.assign(Math,{sin:x=>trig(+x,0),cos:x=>trig(+x,1),tan:x=>trig(+x,0)/trig(+x,1),exp:x=>exp(+x),log:x=>log(+x),pow:(a,b)=>pow(+a,+b),atan:x=>atan(+x),atan2:(y,x)=>atan2(+y,+x),acos:x=>acos(+x),asin:x=>asin(+x),hypot:(a=0,b=0,c=0)=>SQ(a*a+b*b+c*c)})}
/* 난수: 경기 계산에는 두 사람이 나눠 가진 씨앗을, 소리와 효과에는 기기의 난수를 쓴다 */
const Dice={on:false,s:1,raw:Math.random.bind(Math),seed(v){this.s=v>>>0||1},
  next(){let t=this.s=this.s+0x6D2B79F5>>>0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296},
  // 이 안에서 쓰는 난수는 경기 계산에 끼어들지 않는다
  free(f){return function(...a){const o=Dice.on;Dice.on=false;try{return f.apply(this,a)}finally{Dice.on=o}}},
  // 이 안에서 쓰는 난수는 모두 씨앗에서 나온다
  fair(f){const o=this.on;this.on=true;try{return f()}finally{this.on=o}}};
Math.random=()=>Dice.on?Dice.next():Dice.raw();
