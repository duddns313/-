/* ---------- 포일: 카드를 얻거나 만들 때 확률로 특별한 모습이 된다 (능력은 같음, 겉모습만) ----------
   한 장마다 굴림 (합계 2%, 팩 하나에 약 10%): 🥇골드 0.1% · 🌈레인보우 0.2% · 🎞️움직이는 0.5%(포켓몬만, 아니면 홀로) · ✨홀로 1.2% */
const FINS=[{id:'holo',n:'홀로',i:'✨',p:1.2},{id:'anim',n:'움직이는',i:'🎞️',p:.5},{id:'rainbow',n:'레인보우',i:'🌈',p:.2},{id:'gold',n:'골드',i:'🥇',p:.1}];
const finOf=id=>FINS.find(f=>f.id===id),finRank=id=>FINS.findIndex(f=>f.id===id);
function rollFin(c){let r=Math.random()*100;for(const f of [...FINS].reverse()){if(r<f.p)return f.id==='anim'&&c.kind!=='pokemon'?'holo':f.id;r-=f.p;}return null;}
/* 가진 포일에 더하고, 지금 보이는 것보다 좋은 포일이면 그걸로 보여 준다 */
function addFin(id,f){if(!f)return false;SAVE.fins=SAVE.fins||{};SAVE.finShow=SAVE.finShow||{};
  const l=SAVE.fins[id]=SAVE.fins[id]||[];const isNew=!l.includes(f);if(isNew)l.push(f);
  const cur=SAVE.finShow[id];if(!cur||finRank(f)>=finRank(cur))SAVE.finShow[id]=f;return isNew;}
const shownFin=id=>(SAVE.finShow||{})[id]||null;
/* 움직이는 그림은 크기가 제각각이라, 정지 그림(96px 캔버스)과 같은 배율이 되도록 너비를 맞춘다 */
const ANIM_SIZE={"1":[37,38],"2":[58,51],"3":[86,71],"4":[41,42],"5":[69,56],"6":[87,89],"7":[39,43],"8":[60,57],"9":[70,66],"10":[36,37],"11":[37,38],"12":[61,58],"16":[42,48],"17":[82,117],"18":[58,68],"19":[43,43],"20":[57,52],"23":[59,45],"24":[78,75],"25":[50,46],"26":[74,73],"32":[37,37],"33":[52,56],"34":[86,71],"35":[47,42],"37":[60,50],"38":[74,73],"39":[47,46],"41":[53,46],"42":[110,82],"43":[37,50],"44":[50,45],"45":[56,50],"46":[45,37],"47":[62,62],"50":[38,31],"51":[52,42],"52":[48,65],"53":[72,62],"54":[39,46],"55":[60,59],"56":[65,61],"57":[66,61],"58":[56,49],"59":[75,69],"60":[53,34],"61":[74,55],"63":[62,53],"64":[78,61],"65":[92,69],"66":[50,50],"67":[61,71],"68":[63,77],"69":[41,44],"74":[61,45],"75":[71,44],"76":[72,57],"77":[58,57],"78":[74,73],"79":[65,54],"81":[37,33],"82":[68,60],"86":[62,47],"87":[75,74],"88":[66,42],"89":[94,68],"90":[42,37],"91":[73,65],"92":[67,75],"93":[85,69],"94":[74,63],"95":[74,74],"100":[46,31],"101":[48,52],"103":[78,73],"104":[49,43],"105":[67,55],"106":[67,78],"107":[34,59],"109":[90,59],"110":[85,67],"111":[68,54],"112":[79,68],"113":[59,47],"114":[49,42],"115":[78,61],"116":[34,43],"117":[57,56],"120":[57,49],"121":[65,61],"122":[58,53],"123":[54,61],"124":[63,60],"125":[72,65],"126":[73,61],"127":[73,63],"128":[75,59],"129":[47,64],"130":[102,84],"131":[68,72],"132":[47,32],"133":[46,47],"134":[50,59],"135":[47,49],"136":[66,60],"137":[57,53],"142":[94,82],"143":[74,75],"144":[73,81],"145":[96,71],"146":[128,97],"147":[44,51],"148":[64,73],"149":[80,82],"150":[90,69],"151":[77,53],"152":[41,56],"153":[52,80],"154":[59,82],"155":[44,37],"156":[63,53],"157":[59,72],"158":[43,58],"159":[45,59],"160":[82,72],"161":[50,68],"162":[55,58],"163":[51,60],"164":[44,67],"165":[44,51],"166":[55,65],"167":[43,28],"168":[64,51],"169":[105,73],"170":[66,52],"171":[74,58],"172":[44,49],"173":[36,34],"174":[55,51],"175":[40,38],"176":[34,70],"177":[37,41],"178":[45,60],"179":[50,41],"180":[40,51],"181":[61,68],"182":[42,56],"183":[53,37],"184":[73,61],"185":[65,58],"186":[51,79],"187":[64,66],"188":[52,42],"189":[66,59],"190":[35,56],"191":[26,40],"192":[40,51],"193":[87,57],"194":[43,33],"195":[67,58],"196":[63,58],"197":[43,51],"198":[43,45],"199":[46,69],"200":[50,57],"201":[25,45],"202":[53,58],"203":[59,77],"204":[36,58],"205":[63,57],"206":[41,45],"207":[93,60],"208":[94,88],"209":[42,41],"210":[49,62],"211":[49,56],"212":[75,73],"213":[54,46],"214":[61,70],"215":[58,52],"216":[30,36],"217":[71,81],"218":[39,40],"219":[54,59],"220":[35,25],"221":[55,56],"222":[51,43],"223":[47,44],"224":[67,49],"225":[49,52],"226":[82,77],"227":[69,70],"228":[45,44],"229":[77,72],"230":[54,91],"231":[46,34],"232":[83,55],"233":[49,48],"234":[57,78],"235":[58,49],"236":[36,45],"237":[82,63],"238":[31,48],"239":[53,43],"240":[34,56],"241":[58,53],"242":[61,58],"243":[84,69],"244":[76,69],"245":[81,72],"246":[37,52],"247":[54,51],"248":[88,76],"249":[153,94],"250":[107,101],"251":[36,63]};
/* 나중에 넣은 1세대 35종: 그림 파일 수 제한 때문에 한 파일(json)로 묶어 둠. 정지 그림은 바로, 움직이는 그림은 필요할 때 받는다 */
Object.assign(ANIM_SIZE,{"13":[37,44],"14":[31,40],"15":[72,69],"21":[33,40],"22":[82,105],"27":[35,39],"28":[57,54],"29":[35,34],"30":[52,47],"31":[77,70],"36":[54,52],"40":[48,82],"48":[42,53],"49":[101,74],"62":[81,57],"70":[68,50],"71":[65,71],"72":[57,69],"73":[83,85],"80":[62,60],"83":[45,49],"84":[60,53],"85":[70,76],"96":[52,58],"97":[67,62],"98":[55,40],"99":[82,59],"102":[54,43],"108":[68,52],"118":[75,57],"119":[72,65],"138":[43,45],"139":[62,58],"140":[39,41],"141":[64,61]});
/* 포켓몬 그림은 파일 수 제한(511) 때문에 묶음으로 올린다 (tools/build/assets.js가 assets-src/에서 만듦)
   정지 그림: sprites/all.json 하나(작아서 처음에) · 움직이는 그림: anim/pack-<k>.json(도감 25번씩, 필요할 때만) */
const SPRX={},ANMX={},ANM_PACK={};
// 묶음이 오기 전엔 투명 1px 그림 + 꼬리표(#spr-25)를 두고, 도착하면 fixImgs가 바꾼다(없는 파일 요청을 안 보냄)
const BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const spr=d=>SPRX[d]||`${BLANK}#spr-${d}`;const sprB=d=>SPRX['b'+d]||SPRX[d]||`${BLANK}#spr-b${d}`;
const anmPackOf=d=>Math.min(9,Math.floor((d-1)/25));
const needAnim=d=>{const k=anmPackOf(+d);return ANM_PACK[k]||(ANM_PACK[k]=fetch(`anim/pack-${k}.json`).then(r=>r.json()).then(j=>{Object.assign(ANMX,j);fixImgs();}).catch(()=>{delete ANM_PACK[k];}));};
const anm=d=>{if(ANMX[d])return ANMX[d];needAnim(d);return `${BLANK}#anm-${d}`;};
function fixImgs(){document.querySelectorAll('img').forEach(i=>{const s=i.getAttribute('src')||'';let m=s.match(/#spr-(b?\d+)$/);if(m){const k=m[1],f=SPRX[k]||SPRX[k.replace('b','')];if(f)i.src=f;return;}m=s.match(/#anm-(\d+)$/);if(m){if(ANMX[m[1]])i.src=ANMX[m[1]];else needAnim(m[1]);return;}m=s.match(/^sprites\/(\d+)\.png$/);if(m&&SPRX[m[1]]){i.src=SPRX[m[1]];return;}m=s.match(/^items\/([a-z-]+)\.png$/);if(m&&ITMX[m[1]]){i.src=ITMX[m[1]];return;}m=s.match(/^trainers\/([a-z0-9-]+)\.png$/);if(m&&STX[m[1]]){i.src=STX[m[1]];return;}m=s.match(/^anim\/(\d+)\.gif$/);if(m){if(ANMX[m[1]])i.src=ANMX[m[1]];else needAnim(m[1]);}});}
const SPR_READY=fetch('sprites/all.json').then(r=>r.json()).then(j=>{Object.assign(SPRX,j);fixImgs();}).catch(e=>console.warn('sprites',e));
/* 아이템 그림 26장과 모험 인물 그림도 파일 수 제한 때문에 json 하나씩으로 묶음 */
const ITMX={},STX={};
const itm=a=>ITMX[a]||`items/${a}.png`,trImg=n=>STX[n]||`trainers/${n}.png`;
fetch('items/all.json').then(r=>r.json()).then(j=>{Object.assign(ITMX,j);fixImgs();}).catch(e=>console.warn('items',e));
fetch('trainers/story.json').then(r=>r.json()).then(j=>{Object.assign(STX,j);fixImgs();}).catch(e=>console.warn('trainers',e));
const animImg=(c,base)=>`<img class="spr anim" src="${anm(c.dex)}" alt="" style="width:${((ANIM_SIZE[c.dex]||[96])[0]/96*base).toFixed(1)}%">`;
function finBurst(el,f){if(!el||!f)return;SND.sparkle();const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,F=finOf(f);
  const cols=f==='gold'?['#ffd86b','#fff3b0','#e8a52a']:['#ff7ab8','#ffe36b','#6bffb8','#6bc8ff','#c47bff'];
  cols.forEach((c,k)=>particles(x,y,c,8,90+k*12));ring(x,y,cols[0],170);floatText(x,r.top-6,`${F.i} ${F.n}!`,'info rare',150,22);}
function rollRarity(slot5){
  if(slot5&&SAVE.pity>=ECON.pity-1)return 'L';
  return rarOf(slot5,Math.random()*100);
}
/* 1~4번째 장: 전설 0.3 · 영웅 1.5 · 희귀 3 · 고급 33 · 일반 62.2 / 5번째 장: 전설 2.5 · 영웅 12 · 희귀 85.5
   (카드 한 장당 모이는 속도가 일반 > 고급 > 희귀 > 영웅 > 전설 순서가 되게) */
const ODDS={s:[['L',.3],['E',1.8],['R',4.8],['U',37.8],['C',100]],f:[['L',2.5],['E',14.5],['R',100]]};
const rarOf=(slot5,r)=>(slot5?ODDS.f:ODDS.s).find(([k,v])=>r<v)[0];
/* 카드팩 3종: 각 팩은 자기 컨셉 카드가 75% 확률로 나온다 (포켓몬 포켓의 팩 선택처럼) */
const PACKS=[
  {id:'char',name:'리자몽 팩',dex:[6,59,149],bg:'linear-gradient(180deg,#e14c3c00 30%,#8f2a21e6 92%),url(bg/volcanocave.png) 50% 60%/cover,#e14c3c',sh:'#8f2a21',concepts:['fire','fight','rock','dragon','steel']},
  {id:'blast',name:'거북왕 팩',dex:[9,26,65],bg:'linear-gradient(180deg,#2f6fd100 30%,#1f4f99e6 92%),url(bg/deepsea.png) 50% 50%/cover,#2f6fd1',sh:'#1f4f99',concepts:['water','ice','elec','psychic','neutral']},
  {id:'venu',name:'이상해꽃 팩',dex:[3,94,110],bg:'linear-gradient(180deg,#3f8a4a00 30%,#2a5c31e6 92%),url(bg/forest.png) 50% 50%/cover,#3f8a4a',sh:'#2a5c31',concepts:['grass','poison','ghost','bug','dark']},
  {id:'kanto',name:'관동 팩',region:1,dex:[25,151,133],bg:'linear-gradient(180deg,#3f2a7a00 30%,#3f2a7ae6 92%),url(bg/kanto.png) 50% 40%/cover,#6fb24a',sh:'#3f2a7a',concepts:'all'},
  {id:'johto',name:'성도 팩',region:2,isNew:true,dex:[155,249,158],bg:'linear-gradient(180deg,#14284d00 30%,#14284de6 92%),url(bg/johto.png) 50% 40%/cover,#3f7fc9',sh:'#14284d',concepts:'all'},
];
const packOf=id=>PACKS.find(p=>p.id===(id==='all'?'kanto':id))||PACKS[0];
/* 팩 1개 분량의 카드 5장을 굴린다 (얻지는 않음). usePity: 전설 천장 적용 */
function rollPackCards(pid,usePity){
  const pk=packOf(pid),ids=[];
  for(let i=0;i<5;i++){
    const rar=usePity?rollRarity(i===4):rarOf(i===4,Math.random()*100);
    let pool=COLLECTIBLE.filter(c=>c.r===rar&&!c.story);
    // 전설은 아직 없는 것부터 (천장으로 받은 전설이 중복이면 허탈하니까)
    if(rar==='L'){const f=pool.filter(c=>!owned(c.id));if(f.length)pool=f;}
    if(pk.region){const reg=pool.filter(c=>PA.genOf(c)===pk.region);ids.push(pick(reg.length?reg:pool).id);continue;}
    const mine=pk.concepts==='all'?pool:pool.filter(c=>pk.concepts.includes(PA.cardConcept(c)));
    ids.push(pick(mine.length&&Math.random()<.75?mine:pool).id);
  }
  return ids;
}
function openPack(pid){
  const out=rollPackCards(pid,true).map(gainCard);
  SAVE.pity=out.some(x=>CARDS[x.id].r==='L')?0:SAVE.pity+1;
  missionEvent('packs',1);
  save();return out;
}
function refreshFree(){
  const now=Date.now();
  if(SAVE.freeReady>=ECON.freeMax){SAVE.freeClock=now;return;}
  while(SAVE.freeReady<ECON.freeMax&&now-SAVE.freeClock>=ECON.freeEvery){SAVE.freeReady++;SAVE.freeClock+=ECON.freeEvery;}
  if(SAVE.freeReady>=ECON.freeMax)SAVE.freeClock=now;
}
function deckCheck(list){
  const cnt={};list.forEach(id=>cnt[id]=(cnt[id]||0)+1);
  const missing=Object.keys(cnt).filter(id=>cnt[id]>owned(id));
  if(missing.length)return{ok:false,msg:`없는 카드: ${missing.map(id=>CARDS[id].name).join(', ')}`,missing};
  if(list.length!==30)return{ok:false,msg:`${list.length}/30장`};
  return{ok:true,msg:'30/30장 완성'};
}

