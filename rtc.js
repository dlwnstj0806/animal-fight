// 온라인 방 (웹사이트용): 방 번호로 상대를 찾아 두 기기를 직접 잇는다. 중개 서버는 처음 만날 때만 쓴다.
// 게임 쪽에서 보면 방에 있는 사람들의 "지금 상태"를 서로 들려주는 물건이다
'use strict';
const OnlineRoom={direct:true,
  async join(name,host){const pre='dongmul-gyeoktu-',opt=window.PEER_OPTS||{},id=pre+name,A={},fail=(code,m)=>Object.assign(new Error(m||code),{code});
    if(!window.Peer||!window.RTCPeerConnection)throw fail('unsupported');
    const peer=host?new Peer(id,opt):new Peer(opt);let gone=false,mine={},seq=0,last=0,timer=0,snap=null,errs=[],lastTry=0;const L=new Map; // 상대 이름 → {c, s, p, t}
    const now=()=>performance.now(),end=e=>{if(gone)return;for(const f of errs)f(e)};
    const send=()=>{timer=0;last=now();const m=JSON.stringify({s:++seq,v:mine});for(const q of L.values())if(q.c.open)try{q.c.send(m)}catch(e){}};
    const link=c=>{const q={c,s:0,p:{},t:now(),up:false};const old=L.get(c.peer);if(old&&old.c!==c)try{old.c.close()}catch(e){}L.set(c.peer,q);snap=null;
      c.on('open',()=>{q.up=true;q.t=now();snap=null;send()});
      c.on('data',d=>{if(typeof d!='string'||d.length>9000)return;let m;try{m=JSON.parse(d)}catch(e){return}if(!m||!(m.s>q.s)||!m.v||typeof m.v!='object'||Array.isArray(m.v))return;if(m.v.bye){try{c.close()}catch(e){}if(L.get(c.peer)===q){L.delete(c.peer);snap=null}q.bye=true;return}q.s=m.s;q.p=m.v;q.t=now();snap=null});
      const off=()=>{if(L.get(c.peer)===q){L.delete(c.peer);snap=null}};c.on('close',off);c.on('error',off)};
    const call=()=>{lastTry=now();for(const q of L.values())if(!q.up)try{q.c.close()}catch(e){}link(peer.connect(id,{reliable:false,serialization:'raw'}))};
    // 신호가 끊긴 상대는 내보내고, 손님은 다시 이어 본다
    const beat=setInterval(()=>{const t=now();for(const [k,q] of L)if(q.up&&t-q.t>40000||!q.up&&t-q.t>12000){L.delete(k);snap=null;try{q.c.close()}catch(e){}}if(t-last>220)send();if(!host&&!peer.disconnected&&!peer.destroyed&&![...L.values()].some(q=>q.up)&&t-lastTry>2500)call()},120);
    // 메신저로 번호를 보내고 돌아오면 중개 서버와 다시 잇는다
    let hid=0;const vis=()=>{if(document.hidden){hid=now();return}if(peer.destroyed)return;if(peer.disconnected)peer.reconnect();else if(hid&&now()-hid>2500&&![...L.values()].some(q=>q.up)){peer.disconnect();setTimeout(()=>{if(!gone&&!peer.destroyed&&peer.disconnected)peer.reconnect()},150)}};document.addEventListener('visibilitychange',vis);
    const room={name,self:null,peers(){if(!snap)snap=[{peer:peer.id||'me',sameTab:true,isMe:true,presence:mine},...[...L.values()].filter(q=>q.up).map(q=>({peer:q.c.peer,sameTab:false,isMe:false,presence:q.p}))];return snap},
      onPeers(f,e){if(e)errs.push(e);return()=>{errs=errs.filter(x=>x!==e)}},
      async presence(o){mine={...mine};for(const k in o)if(o[k]===null)delete mine[k];else mine[k]=o[k];snap=null;if(now()-last>=12)send();else if(!timer)timer=setTimeout(send,12)},
      async leave(){if(gone)return;mine={bye:1};send();setTimeout(send,40);gone=true;clearInterval(beat);clearTimeout(timer);document.removeEventListener('visibilitychange',vis);setTimeout(()=>{for(const q of L.values())try{q.c.close()}catch(e){}L.clear();peer.destroy()},180)}};
    if(host)peer.on('connection',c=>{if(L.size>=4){c.on('open',()=>c.close());return}link(c)});
    peer.on('disconnected',()=>{if(!gone)setTimeout(()=>{if(!gone&&!peer.destroyed&&peer.disconnected&&!document.hidden)peer.reconnect()},900)});
    await new Promise((ok,no)=>{const t=setTimeout(()=>{no(fail('server'))},12000);peer.on('open',()=>{clearTimeout(t);ok()});
      peer.on('error',e=>{clearTimeout(t);if(e.type=='unavailable-id')no(fail('taken'));else if(e.type=='browser-incompatible')no(fail('unsupported'));else if(e.type=='peer-unavailable'){for(const [k,q] of L)if(!q.up){L.delete(k);snap=null}}else no(fail('server',e.type))})}).catch(e=>{room.leave();throw e});
    if(!host)call();return room}};
