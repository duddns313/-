/* ============================================================
   소리: 실제 게임 울음소리(cries/도감번호.mp3) · 관장 배틀 음악(bgm/) · 8비트 효과음(직접 합성)
   iOS는 첫 터치 전엔 소리를 못 내서, 첫 터치 때 오디오를 깨운다
   ============================================================ */
const SND=(()=>{
  let ac=null;const buf={};let bgm=null;
  const on=()=>!SAVE.mute;
  const ctx=()=>{if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(ac&&ac.state==='suspended')ac.resume();return ac;};
  window.addEventListener('pointerdown',()=>ctx(),{passive:true});
  const load=src=>buf[src]||(buf[src]=fetch(src).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ctx().decodeAudioData(b,ok,no))).catch(()=>null));
  /* 울음소리는 파일 수를 줄이려고 4묶음(도감번호 % 4)의 JSON(base64)으로 모아 둠 */
  const packs={};
  const cryPack=k=>packs[k]||(packs[k]=fetch(`cries/pack${k}.json`).then(r=>r.json()).catch(()=>({})));
  const loadCry=dex=>buf['cry'+dex]||(buf['cry'+dex]=cryPack(dex%4).then(p=>{const s=p[dex];if(!s)return null;const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    return new Promise((ok,no)=>ctx().decodeAudioData(u.buffer,ok,no));}).catch(()=>null));
  function playCry(dex,{vol=.45,rate=1}={}){if(!dex||!on()||!ctx())return;loadCry(dex).then(b=>{if(!b||!on())return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(ac.destination);s.start();});}
  function playBuf(src,{vol=.5,rate=1}={}){if(!on()||!ctx())return;load(src).then(b=>{if(!b||!on())return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(ac.destination);s.start();});}
  function tone(f,d,{type='square',vol=.08,at=0,to=null}={}){const c=ctx();if(!c||!on())return;const t0=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+d);
    g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g).connect(c.destination);o.start(t0);o.stop(t0+d+.02);}
  function noise(d,{vol=.15,at=0,hp=600}={}){const c=ctx();if(!c||!on())return;const n=c.createBuffer(1,Math.floor(c.sampleRate*d),c.sampleRate),a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);
    const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=n;f.type='highpass';f.frequency.value=hp;g.gain.value=vol;s.connect(f).connect(g).connect(c.destination);s.start(c.currentTime+at);}
  const notes=(list,step=.09,o={})=>list.forEach((f,i)=>tone(f,step*1.6,{...o,at:i*step}));
  return{
    cry:dex=>playCry(dex),
    faint:dex=>playCry(dex,{vol:.4,rate:.72}),
    hit:(n,se)=>{noise(.12+Math.min(n,8)*.02,{vol:.12+Math.min(n,8)*.02,hp:n>=5?250:700});if(se)tone(880,.12,{at:.06,vol:.06,to:1320});},
    face:()=>{noise(.25,{vol:.2,hp:200});tone(140,.25,{type:'sawtooth',vol:.07,to:70});},
    heal:()=>notes([523,659,784],.06,{type:'triangle',vol:.07}),
    card:()=>tone(660,.07,{vol:.05,to:990}),
    turn:()=>notes([784,1047],.08,{vol:.05}),
    tear:()=>noise(.35,{vol:.18,hp:1500}),
    reveal:rk=>{if(rk>=4)notes([523,659,784,1047,1319,1568],.09,{vol:.07});else if(rk>=3)notes([523,659,784,1047],.08,{vol:.06});else if(rk>=2)notes([659,988],.07,{vol:.05});else tone(587,.08,{vol:.04});},
    sparkle:()=>notes([1568,2093,1760,2349,2637],.05,{type:'triangle',vol:.05}),
    win:()=>notes([523,523,523,659,784,659,784,1047],.13,{vol:.07}),
    lose:()=>notes([392,370,349,330],.22,{type:'triangle',vol:.07}),
    bgm(name){this.stopBgm();if(!on())return;bgm=new Audio(`bgm/${name}.mp3`);bgm.loop=true;bgm.volume=.32;bgm.play().catch(()=>{});},
    stopBgm(){if(bgm){bgm.pause();bgm=null;}},
    toggle(){SAVE.mute=!SAVE.mute;save();if(SAVE.mute)this.stopBgm();else if(G&&!G.over)this.bgm((G.gymRef||G.gym).role==='champ'?'rival':'gym');return !SAVE.mute;}
  };
})();
const sndIcon=()=>SAVE.mute?'🔇':'🔊';
/* 필드 포켓몬의 도감 번호 (쓰러진 포켓몬 소리용, 그리기 전에 기억) */
function boardDex(){const m={};if(G)for(const s of ['me','ai'])for(const u of G[s].board)m['u:'+u.uid]=CARDS[u.id].dex;return m;}
function snapshotRects(){const m={};document.querySelectorAll('#game [data-t]').forEach(el=>{m[el.dataset.t]=el.getBoundingClientRect();});return m;}
