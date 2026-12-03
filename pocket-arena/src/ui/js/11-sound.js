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
  /* ---------- 배경음: 직접 만든 8비트 곡(파일 없음). 홈=마을, 포켓몬 로드 지도=모험길, 전투=배틀 ----------
     곡은 [음, 8분음표 길이] 목록. 리드(사각파) · 베이스(삼각파) · 하이햇(잡음) 세 줄 */
  const NOTE={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
  const hz=n=>{if(n==='-')return 0;const m=n.match(/^([A-G]#?)(\d)$/);return 440*Math.pow(2,(NOTE[m[1]]+(+m[2]+1)*12-69)/12);};
  const seq=str=>str.trim().split(/\s+/).map(t=>{const [n,l]=t.split(':');return [n,+(l||1)];});
  const bassOf=(roots,pat)=>roots.split(' ').flatMap(r=>pat.map(k=>[k==='r'?r+'2':k==='f'?fifth(r)+'2':k==='o'?r+'3':'-',1]));
  const fifth=r=>({C:'G',D:'A',E:'B',F:'C',G:'D',A:'E',B:'F#','F#':'C#','C#':'G#'}[r]||r);
  const SONGS={
    town:{bpm:112,lead:seq(`E5:2 G5:2 C6:2 B5 A5  A5:3 G5 E5:2 C5:2  F5:2 A5:2 C6:2 A5:2  G5:4 D5:2 B4:2
      E5:2 G5:2 C6:2 D6 C6  B5:3 A5 E5:4  D5:2 F5:2 A5:2 C6:2  B5:2 G5:2 D5:2 G4:2`),bass:bassOf('C A F G C A D G',['r','f','o','f','r','f','o','f']),hat:[0,0,1,0,0,0,1,0]},
    route:{bpm:138,lead:seq(`D5 F#5 A5:2 F#5 A5 D6:2  B5:2 A5 F#5 D5:4  G5 B5 D6:2 B5 G5 E5:2  A5:3 G5 F#5:2 E5:2
      D5 F#5 A5:2 B5 A5 F#5:2  B5:2 D6:2 F#6:2 E6:2  D6:2 B5:2 G5:2 B5:2  A5:4 A4:2 C#5:2`),bass:bassOf('D B G A D B G A',['r','o','f','o','r','o','f','o']),hat:[1,0,1,1,1,0,1,1]},
    battle:{bpm:168,lead:seq(`E5 E5 G5 E5 B5:2 A5 G5  G5 G5 E5 G5 C6:2 B5 A5  A5 A5 F#5 A5 D6:2 C6 B5  B5:2 D#5:2 F#5:2 B5:2
      E6:2 D6 B5 G5:2 B5:2  C6:2 B5 G5 E5:2 G5:2  D6:2 C6 A5 F#5:2 A5:2  B5:3 A5 G5:2 F#5:2`),bass:bassOf('E C D B E C D B',['r','r','o','r','r','r','o','f']),hat:[1,1,1,1,1,1,1,1]},
  };
  let mus=null; // {name,timer,tracks}
  const musicOn=()=>on()&&SAVE.music!==false;
  function stopMusic(){if(mus){clearInterval(mus.timer);mus=null;}}
  function startMusic(name){const c=ctx();const S=SONGS[name];if(!c||!S)return;stopMusic();const step=60/S.bpm/2;
    const tracks=[{list:S.lead,type:'square',vol:.035,i:0,t:0},{list:S.bass,type:'triangle',vol:.06,i:0,t:0},{hat:S.hat,i:0,t:0}];const t0=c.currentTime+.1;tracks.forEach(tr=>tr.t=t0);
    mus={name,tracks,timer:setInterval(()=>{if(!musicOn()){stopMusic();return;}if(c.state!=='running')return;const until=c.currentTime+.25;
      for(const tr of tracks){while(tr.t<until){if(tr.hat){if(tr.hat[tr.i%tr.hat.length])noise(.04,{vol:.025,at:Math.max(0,tr.t-c.currentTime),hp:7000});tr.t+=step;tr.i++;continue;}
        const [n,l]=tr.list[tr.i%tr.list.length],f=hz(n),d=l*step;if(f){const o=c.createOscillator(),g=c.createGain(),at=Math.max(tr.t,c.currentTime);o.type=tr.type;o.frequency.value=f;
          g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(tr.vol,at+.01);g.gain.setValueAtTime(tr.vol,at+d*.75);g.gain.linearRampToValueAtTime(0,at+d*.95);o.connect(g).connect(c.destination);o.start(at);o.stop(at+d);}
        tr.t+=d;tr.i++;}}},60)};}
  let want=null; // 지금 화면이 원하는 곡 (소리가 꺼져 있다가 켜지면 이어서 틂)
  window.addEventListener('pointerdown',()=>{if(want&&!mus&&musicOn()&&!bgm)setTimeout(()=>startMusic(want),50);},{passive:true});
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
    /* 배경음: 화면이 바뀔 때 music('town'|'route'|'battle'|null) */
    music(name){want=name;if(!name||!musicOn()||bgm){stopMusic();return;}if(mus&&mus.name===name)return;startMusic(name);},
    musicOn,
    toggleMusic(){SAVE.music=SAVE.music===false;save();if(musicOn()&&want&&!bgm)startMusic(want);else stopMusic();return musicOn();},
    bgm(name){this.stopBgm();stopMusic();if(!on())return;bgm=new Audio(`bgm/${name}.mp3`);bgm.loop=true;bgm.volume=.32;bgm.play().catch(()=>{});},
    stopBgm(){if(bgm){bgm.pause();bgm=null;}},
    toggle(){SAVE.mute=!SAVE.mute;save();if(SAVE.mute){this.stopBgm();stopMusic();}else if(want&&musicOn()&&!(G&&!G.over))startMusic(want);if(SAVE.mute)this.stopBgm();else if(G&&!G.over)this.bgm((G.gymRef||G.gym).role==='champ'?'rival':'gym');return !SAVE.mute;}
  };
})();
const sndIcon=()=>SAVE.mute?'🔇':'🔊';
const musIcon=()=>SAVE.music===false||SAVE.mute?'🎵̸':'🎵';
/* 필드 포켓몬의 도감 번호 (쓰러진 포켓몬 소리용, 그리기 전에 기억) */
function boardDex(){const m={};if(G)for(const s of ['me','ai'])for(const u of G[s].board)m['u:'+u.uid]=CARDS[u.id].dex;return m;}
function snapshotRects(){const m={};document.querySelectorAll('#game [data-t]').forEach(el=>{m[el.dataset.t]=el.getBoundingClientRect();});return m;}
