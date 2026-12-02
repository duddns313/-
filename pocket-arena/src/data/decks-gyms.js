/* ---------- 덱 ---------- */
function D(...pairs){
  const out=[];
  for(let i=0;i<pairs.length;i+=2){
    const id=pairs[i],n=pairs[i+1];
    if(!CARDS[id])throw new Error('없는 카드: '+id);
    if(n>maxCopies(id))throw new Error('장수 초과: '+id);
    for(let k=0;k<n;k++)out.push(id);
  }
  if(out.length!==30)throw new Error(`덱이 30장이 아님 (${out.length}장): ${pairs[0]}`);
  return out;
}
const STARTERS={
  fire:{name:'불꽃 덱',concept:'fire',lead:'charmander',note:'속공 — 빠르게 몰아치기 (물 대비 전기 카드 포함)',
    list:D('charmander',2,'charmeleon',2,'charizard',1,'vulpix',2,'ninetales',1,'growlithe',2,'arcanine',1,'ponyta',2,'rapidash',1,'tauros',2,'pikachu',2,'raichu',1,'ember',2,'flamethrower',2,'thundershock',2,'xattack',2,'pokeball',1,'research',1,'blaine',1)},
  water:{name:'물 덱',concept:'water',lead:'squirtle',note:'회복 — 버티고 회복하기 (전기 대비 땅 카드 포함)',
    list:D('squirtle',2,'wartortle',2,'blastoise',1,'shellder',2,'cloyster',1,'seel',2,'dewgong',1,'psyduck',2,'magikarp',1,'gyarados',1,'cubone',2,'watergun',2,'icebeam',2,'surf',1,'potion',2,'pokeball',2,'research',1,'misty',1,'focussash',1,'superpotion',1)},
  grass:{name:'풀 덱',concept:'grass',lead:'bulbasaur',note:'성장 — 마나를 늘려 크게 밀기 (불꽃 대비 물 카드 포함)',
    list:D('bulbasaur',2,'ivysaur',2,'venusaur',1,'oddish',2,'bellsprout',2,'tangela',2,'exeggutor',1,'squirtle',2,'wartortle',1,'vinewhip',2,'leechseed',2,'growth',2,'solarbeam',1,'watergun',1,'potion',2,'pokeball',2,'research',1,'erika',1,'leftovers',1)},
};
/* 기본 카드 세트: 처음부터 모두 받는 일반 카드 (하스스톤의 기본 카드처럼). 타입별 대비 카드를 고르게 */
const BASIC_SET=['rattata','pidgey','eevee','meowth','clefairy','pikachu','magnemite','voltorb','bulbasaur','oddish','bellsprout','squirtle','shellder','seel',
  'charmander','growlithe','ponyta','vulpix','machop','mankey','geodude','diglett','cubone','ekans','zubat','koffing','gastly','abra','caterpie','dratini',
  'chikorita','cyndaquil','totodile','houndour','mareep','marill',
  'quickattack','ember','watergun','vinewhip','thundershock','crosschop','potion','pokeball','xattack'];
const GYMS=[
  {id:'brock',name:'웅',title:'회색시티 관장',type:'바위',concept:'rock',ace:'onix',smart:0,
    list:D('geodude',2,'graveler',1,'onix',1,'cubone',2,'marowak',1,'rhyhorn',1,'diglett',2,'dugtrio',1,'machop',2,'rattata',2,'pidgey',2,'eevee',2,'caterpie',2,'xattack',1,'potion',2,'pokeball',2,'crosschop',2,'quickattack',2)},
  {id:'misty',name:'이슬',title:'블루시티 관장',type:'물',concept:'water',ace:'starmie',smart:0,
    list:D('squirtle',2,'wartortle',2,'blastoise',1,'staryu',2,'starmie',1,'seel',2,'dewgong',1,'shellder',2,'cloyster',1,'psyduck',2,'magikarp',2,'gyarados',1,'misty',1,'watergun',2,'icebeam',1,'potion',2,'pokeball',2,'quickattack',2,'research',1)},
  {id:'surge',name:'마티스',title:'갈색시티 관장',type:'전기',concept:'elec',ace:'raichu',smart:1,
    list:D('pikachu',2,'raichu',2,'magnemite',2,'voltorb',2,'electrode',1,'electabuzz',2,'eevee',2,'jolteon',1,'pidgey',2,'pidgeotto',1,'rattata',2,'surge',1,'powerplant',1,'thundershock',2,'thunderbolt',1,'xattack',2,'pokeball',2,'research',1,'choiceband',1)},
  {id:'erika',name:'민화',title:'무지개시티 관장',type:'풀',concept:'grass',ace:'venusaur',smart:1,
    list:D('bulbasaur',2,'ivysaur',2,'venusaur',1,'oddish',2,'bellsprout',2,'tangela',2,'exeggutor',2,'caterpie',2,'metapod',1,'butterfree',1,'erika',2,'garden',1,'growth',2,'leechseed',2,'solarbeam',2,'potion',1,'leftovers',1,'pokeball',2)},
  {id:'koga',name:'독수',title:'연분홍시티 관장',type:'독',concept:'poison',ace:'weezing',smart:1,
    list:D('ekans',2,'arbok',2,'zubat',2,'golbat',2,'grimer',2,'muk',1,'koffing',2,'weezing',2,'nidoranm',2,'nidorino',1,'koga',2,'sludgebomb',1,'rocket',1,'potion',2,'pokeball',2,'focussash',1,'research',1,'quickattack',2)},
  {id:'sabrina',name:'초련',title:'노랑시티 관장',type:'에스퍼',concept:'psychic',ace:'alakazam',smart:2,
    list:D('abra',2,'kadabra',2,'alakazam',1,'mew',1,'jynx',2,'psyduck',2,'meowth',2,'persian',1,'clefairy',2,'eevee',2,'sabrina',2,'psychic',2,'research',1,'pokeball',2,'potion',2,'rarecandy',1,'icebeam',1,'quickattack',2)},
  {id:'blaine',name:'강연',title:'홍련마을 관장',type:'불꽃',concept:'fire',ace:'arcanine',smart:2,
    list:D('growlithe',2,'arcanine',2,'ponyta',2,'rapidash',2,'vulpix',2,'ninetales',1,'magmar',2,'flareon',1,'eevee',1,'charmander',2,'charmeleon',1,'moltres',1,'blaine',2,'ember',2,'flamethrower',2,'fireblast',1,'xattack',2,'choiceband',1,'research',1)},
  {id:'giovanni',name:'비주기',title:'상록시티 관장',type:'땅',concept:'fight',ace:'nidoking',smart:2,
    list:D('nidoranm',2,'nidorino',2,'nidoking',1,'machop',2,'machoke',2,'machamp',1,'hitmonlee',1,'hitmonchan',1,'rhyhorn',2,'cubone',2,'marowak',1,'diglett',2,'dugtrio',1,'giovanni',2,'bulkup',2,'crosschop',2,'earthquake',1,'irondefense',1,'rarecandy',1,'xattack',1)},
  // 포켓몬 리그 (석영고원): 사천왕 4연전 → 챔피언 그린
  {id:'lorelei',name:'칸나',title:'사천왕',region:'kanto',role:'e4',type:'얼음',concept:'ice',ace:'lapras',smart:2,
    list:D('seel',2,'dewgong',2,'shellder',2,'cloyster',2,'jynx',2,'lapras',1,'slowpoke',2,'psyduck',1,'smoochum',2,'swinub',2,'piloswine',1,'icebeam',2,'blizzard',1,'watergun',2,'potion',2,'pokeball',2,'superpotion',1,'research',1)},
  {id:'bruno',name:'시바',title:'사천왕',region:'kanto',role:'e4',type:'격투',concept:'fight',ace:'machamp',smart:2,
    list:D('onix',2,'machop',2,'machoke',2,'machamp',1,'hitmonlee',1,'hitmonchan',1,'hitmontop',1,'mankey',2,'tyrogue',2,'geodude',2,'graveler',1,'rhyhorn',2,'crosschop',2,'bulkup',2,'xattack',2,'potion',2,'pokeball',2,'muscleband',1)},
  {id:'agatha',name:'국화',title:'사천왕',region:'kanto',role:'e4',type:'고스트',concept:'ghost',ace:'gengar',smart:2,
    list:D('gastly',2,'haunter',2,'gengar',1,'gengar_b',1,'misdreavus',2,'zubat',2,'golbat',2,'crobat',1,'ekans',2,'arbok',1,'koffing',2,'shadowball',2,'curse',2,'nightshade',2,'spelltag',1,'potion',2,'pokeball',2,'tower',1)},
  {id:'lance',name:'목호',title:'사천왕',region:'kanto',role:'e4',type:'드래곤',concept:'dragon',ace:'dragonite',smart:2,
    list:D('dratini',2,'dragonair',2,'dragonite',2,'horsea',2,'seadra',2,'kingdra',1,'magikarp',2,'gyarados',2,'aerodactyl',1,'charmander',2,'charmeleon',1,'charizard',1,'outrage',2,'hyperbeam',1,'dragonfang',1,'clair',1,'pokeball',2,'potion',2,'research',1)},
  {id:'blue',name:'그린',title:'챔피언',region:'kanto',role:'champ',type:'드래곤',concept:'dragon',ace:'dragonite',smart:2,
    hard:D('dratini',2,'dragonair',2,'dragonite',1,'gastly',2,'haunter',2,'gengar_b',1,'gengar',1,'abra',2,'kadabra',1,'alakazam_b',1,'pidgey',2,'pidgeotto',1,'pidgeot',1,'mewtwo',1,'snorlax',1,'aerodactyl',1,'ditto',1,'research',1,'dragonfang',2,'rarecandy',1,'focussash',1,'shadowball',1,'hyperbeam',1),
    list:D('dratini',2,'dragonair',2,'dragonite',1,'gastly',2,'haunter',2,'gengar',1,'abra',2,'kadabra',1,'alakazam',1,'pidgey',2,'pidgeotto',1,'pidgeot',1,'mewtwo',1,'snorlax',1,'aerodactyl',1,'research',1,'rocket',1,'rarecandy',2,'focussash',1,'shadowball',1,'hyperbeam',1,'curse',1,'tower',1)},
  // 성도 지방 체육관 (포켓몬 리그를 제패하면 열림)
  {id:'falkner',name:'비상',title:'도라지시티 관장',region:'johto',role:'gym',type:'비행',concept:'neutral',ace:'pidgeot',smart:1,
    list:D('pidgey',2,'pidgeotto',2,'pidgeot',1,'hoothoot',2,'noctowl',2,'natu',2,'xatu',1,'murkrow',1,'aerodactyl',1,'zubat',2,'golbat',1,'quickattack',2,'pokeball',2,'potion',2,'xattack',2,'research',1,'choiceband',1,'rattata',2,'raticate',1)},
  {id:'bugsy',name:'호일',title:'고동마을 관장',region:'johto',role:'gym',type:'벌레',concept:'bug',ace:'scizor',smart:1,
    list:D('caterpie',2,'metapod',2,'butterfree',1,'ledyba',2,'ledian',1,'spinarak',2,'ariados',1,'pineco',2,'forretress',1,'scyther',2,'scizor',1,'yanma',1,'paras',2,'parasect',1,'heracross',1,'pokeball',2,'potion',2,'xattack',2,'quickattack',2)},
  {id:'whitney',name:'꼭두',title:'금빛시티 관장',region:'johto',role:'gym',type:'노말',concept:'neutral',ace:'miltank',smart:1,
    list:D('miltank',2,'clefairy',2,'jigglypuff',2,'snubbull',2,'granbull',1,'teddiursa',2,'ursaring',1,'sentret',2,'furret',1,'aipom',2,'dunsparce',2,'girafarig',1,'stantler',1,'quickattack',2,'pokeball',2,'potion',2,'superpotion',1,'research',1,'rarecandy',1)},
  {id:'morty',name:'유빈',title:'인주시티 관장',region:'johto',role:'gym',type:'고스트',concept:'ghost',ace:'gengar',smart:2,
    list:D('gastly',2,'haunter',2,'gengar',1,'misdreavus',2,'unown',2,'murkrow',2,'houndour',2,'sneasel',2,'eevee',1,'umbreon',1,'shadowball',2,'nightshade',2,'curse',1,'morty',2,'tower',1,'spelltag',1,'potion',2,'pokeball',2)},
  {id:'chuck',name:'사도',title:'진청시티 관장',region:'johto',role:'gym',type:'격투',concept:'fight',ace:'machamp',smart:2,
    list:D('machop',2,'machoke',2,'machamp',1,'mankey',2,'primeape_b',1,'poliwag',2,'poliwhirl',2,'tyrogue',2,'hitmontop',1,'hitmonlee',1,'hitmonchan',1,'teddiursa',2,'ursaring',1,'crosschop',2,'bulkup',2,'potion',2,'pokeball',2,'xattack',2)},
  {id:'jasmine',name:'규리',title:'담청시티 관장',region:'johto',role:'gym',type:'강철',concept:'steel',ace:'steelix',smart:2,
    list:D('magnemite',2,'magneton_b',1,'onix',2,'steelix',2,'pineco',2,'forretress',2,'scyther',1,'scizor',1,'skarmory',2,'geodude',2,'graveler',1,'metalclaw',2,'irondefense',2,'jasmine',1,'metalcoat',1,'potion',2,'pokeball',2,'superpotion',1,'research',1)},
  {id:'pryce',name:'류옹',title:'황토마을 관장',region:'johto',role:'gym',type:'얼음',concept:'ice',ace:'piloswine',smart:2,
    list:D('swinub',2,'piloswine',2,'seel',2,'dewgong',2,'shellder',2,'cloyster',1,'smoochum',2,'jynx',1,'delibird',2,'lapras',1,'sneasel',2,'icebeam',2,'blizzard',1,'watergun',2,'potion',2,'pokeball',2,'superpotion',1,'research',1)},
  {id:'clair',name:'이향',title:'검은먹시티 관장',region:'johto',role:'gym',type:'드래곤',concept:'dragon',ace:'kingdra',smart:2,
    list:D('dratini',2,'dragonair',2,'dragonite',1,'horsea',2,'seadra',2,'kingdra',1,'magikarp',2,'gyarados',1,'charmander',2,'charmeleon',1,'ponyta',2,'rapidash',1,'outrage',2,'clair',2,'dragonfang',1,'potion',2,'pokeball',2,'research',2)},
  // 성도 포켓몬 리그: 사천왕 일목 → 독수 → 시바 → 카렌 → 챔피언 목호 (성도 관장 8명을 이기면 열림)
  {id:'will',name:'일목',title:'사천왕',region:'johto',role:'e4',type:'에스퍼',concept:'psychic',ace:'xatu',smart:2,
    list:D('natu',2,'xatu',2,'slowpoke',2,'slowking',1,'abra',2,'kadabra',2,'alakazam',1,'girafarig',2,'jynx',1,'wobbuffet',1,'eevee',2,'espeon',1,'unown',2,'psychic',2,'sabrina',2,'research',1,'pokeball',2,'potion',2)},
  {id:'koga2',name:'독수',title:'사천왕',region:'johto',role:'e4',type:'독',concept:'poison',ace:'crobat',smart:2,
    list:D('spinarak',2,'ariados',1,'zubat',2,'golbat',2,'crobat',1,'koffing',2,'weezing',1,'grimer',2,'muk',1,'qwilfish',2,'ekans',2,'arbok',1,'gligar',2,'sludgebomb',1,'koga',2,'toxicorb',1,'pokeball',2,'potion',2,'xattack',1)},
  {id:'bruno2',name:'시바',title:'사천왕',region:'johto',role:'e4',type:'격투',concept:'fight',ace:'hitmontop',smart:2,
    list:D('onix',2,'steelix',1,'machop',2,'machoke',2,'machamp',1,'hitmontop',1,'hitmonlee',1,'hitmonchan',1,'tyrogue',2,'teddiursa',2,'ursaring',1,'mankey',2,'primeape_b',1,'crosschop',2,'bulkup',2,'muscleband',1,'potion',2,'pokeball',2,'xattack',2)},
  {id:'karen',name:'카렌',title:'사천왕',region:'johto',role:'e4',type:'악',concept:'dark',ace:'umbreon',smart:2,
    list:D('houndour',2,'houndoom',1,'sneasel',2,'murkrow',2,'eevee',2,'umbreon',1,'karen_umbreon',1,'rocket_meowth',2,'rocket_persian',1,'gligar',2,'thief',2,'feintattack',2,'crunch',2,'karen',1,'blackglasses',1,'pokeball',2,'potion',2,'research',1,'zubat',1)},
  {id:'lance2',name:'목호',title:'챔피언',region:'johto',role:'champ',type:'드래곤',concept:'dragon',ace:'dragonite',smart:2,
    list:D('dratini',2,'dragonair',2,'dragonite',2,'horsea',2,'seadra',2,'kingdra',1,'magikarp',2,'gyarados',2,'aerodactyl',1,'charmander',2,'charmeleon',1,'charizard',1,'dragonfang',1,'outrage',2,'hyperbeam',1,'clair',1,'pokeball',2,'research',1,'potion',2)},
];

/* ---------- 컨셉별 자동 덱 짜기 ----------
   avail(id): 쓸 수 있는 장수. base: 이미 넣어 둔 카드. 컨셉 카드 + 중립 카드로, 컨셉에 맞는 마나 곡선을 따라 채운다. */
const CURVES={ // 코스트 0~7+ 장수 (합 30)
  fire:[0,6,9,7,5,2,1,0], elec:[0,4,8,7,5,3,2,1], fight:[0,5,8,7,5,3,2,0], poison:[0,4,8,7,5,3,2,1], bug:[0,5,8,7,5,3,1,1], ghost:[0,5,7,7,5,3,2,1],
  water:[0,3,7,6,6,4,2,2], ice:[0,4,7,6,6,4,2,1], dark:[0,4,8,7,5,3,2,1], steel:[0,3,7,6,6,4,2,2], rock:[0,3,7,6,6,4,2,2], psychic:[0,3,7,7,5,4,2,2], grass:[0,3,7,5,5,4,3,3], dragon:[0,2,6,6,6,4,3,3], neutral:[0,4,8,7,5,3,2,1],
};
const POKEMON_TARGET={fire:17,grass:16,water:16,rock:16,psychic:15,ghost:16,default:17};
function buildDeck(concept,avail,base=[]){
  const list=[...base],cnt={};list.forEach(id=>cnt[id]=(cnt[id]||0)+1);
  const room=id=>Math.min(avail(id),maxCopies(id))-(cnt[id]||0);
  const curve=CURVES[concept]||CURVES.neutral,used=[0,0,0,0,0,0,0,0];
  list.forEach(id=>used[Math.min(7,effCost(CARDS[id]))]++);
  const kindCount=k=>list.filter(id=>CARDS[id].kind===k).length;
  const add=id=>{list.push(id);cnt[id]=(cnt[id]||0)+1;used[Math.min(7,effCost(CARDS[id]))]++;};
  const fits=c=>cardConcept(c)===concept||cardConcept(c)==='neutral';
  const leads=c=>cardConcept(c)===concept||POKEMON.some(x=>x.from===c.id&&avail(x.id)>0&&leads(x));
  const stadiumOk=c=>c.kind!=='stadium'||(cardConcept(c)===concept&&kindCount('stadium')<1);
  const limitOk=c=>stadiumOk(c)&&(c.kind!=='supporter'||kindCount('supporter')<4)&&(c.kind!=='tool'||kindCount('tool')<2)&&(c.id!=='coin');
  // 컨셉 카드를 먼저 채우고, 중립 카드는 빈자리를 메울 때만 (희귀도보다 컨셉이 우선)
  const score=c=>(cardConcept(c)===concept?40:cardConcept(c)==='neutral'?5:0)+RORDER.indexOf(c.r)*3+(c.core?10:0)+(c.kind==='pokemon'?2:0)+(c.tr?3:0);
  const curveOk=(c,slack)=>used[Math.min(7,effCost(c))]<curve[Math.min(7,effCost(c))]+slack;
  const pTarget=POKEMON_TARGET[concept]||POKEMON_TARGET.default;
  // 1) 진화 라인째로 포켓몬 채우기
  const lineOf=root=>{const out=[root];let cur=[root];while(cur.length){const nxt=POKEMON.filter(x=>cur.some(c=>x.from===c.id));out.push(...nxt);cur=nxt;}return out;};
  const lineScore=root=>{const l=lineOf(root).filter(c=>avail(c.id)>0&&(c===root||fits(c)||leads(c)));const off=l.filter(c=>!fits(c)).length;return Math.max(...l.map(score))+l.length-off*3;};
  const lineFits=r=>lineOf(r).some(c=>c!==r&&cardConcept(c)===concept&&avail(c.id)>0);
  const roots=COLLECTIBLE.filter(c=>c.kind==='pokemon'&&!c.from&&(fits(c)||lineFits(c))&&room(c.id)>0).sort((a,b)=>lineScore(b)-lineScore(a));
  for(const r of roots){
    if(kindCount('pokemon')>=pTarget||list.length>=30)break;
    const line=lineOf(r).filter(c=>c===r||fits(c)||leads(c));
    const hasEvo=line.some(c=>c.from&&avail(c.id)>0);
    if(!curveOk(r,hasEvo?2:0)&&!hasEvo)continue;
    while(room(r.id)>0&&list.length<30&&(cnt[r.id]||0)<2)add(r.id);
    // 진화체: 1진화부터, 같은 진화 전 포켓몬에서 나오는 진화체를 모두 합쳐 진화 전 장수까지만
    for(const st of [1,2])for(const c of line.filter(x=>x.stage===st).sort((a,b)=>score(b)-score(a))){
      const sib=POKEMON.filter(x=>x.from===c.from).reduce((n,x)=>n+(cnt[x.id]||0),0);
      while(room(c.id)>0&&(cnt[c.from]||0)-sib>0&&list.length<30&&kindCount('pokemon')<pTarget+3){add(c.id);break;}
      const sib2=POKEMON.filter(x=>x.from===c.from).reduce((n,x)=>n+(cnt[x.id]||0),0);
      if(room(c.id)>0&&(cnt[c.from]||0)-sib2>0&&list.length<30&&kindCount('pokemon')<pTarget+3)add(c.id);
    }
  }
  // 2) 트레이너·기술
  const rest=COLLECTIBLE.filter(c=>c.kind!=='pokemon'&&fits(c)&&limitOk(c)).sort((a,b)=>score(b)-score(a));
  // 컨셉 카드로 곡선을 조금 넘겨서라도 먼저 채우고, 남은 자리만 중립 카드로
  const own=rest.filter(c=>cardConcept(c)===concept),gen=rest.filter(c=>cardConcept(c)!==concept);
  for(const grp of [own,gen])for(const slack of [0,1,3])for(const c of grp){while(room(c.id)>0&&list.length<30&&limitOk(c)&&curveOk(c,slack))add(c.id);}
  // 3) 그래도 모자라면 아무 카드나 (진화체는 진화 전이 있을 때만)
  const any=COLLECTIBLE.filter(c=>limitOk(c)&&(!c.from||cnt[c.from])).sort((a,b)=>score(b)-score(a));
  for(const c of any){while(room(c.id)>0&&list.length<30&&limitOk(c))add(c.id);if(list.length>=30)break;}
  return list;
}
/* 난이도: ★1 쉬움 · ★2 보통 · ★3 어려움(관장 덱 강화) · ★4 마스터(강화 + 방어막 5, 카드 1장 더) */
const LEVELS=[
  {n:'쉬움',smart:0,bonus:{hp:-10},desc:'관장이 기본 덱에 체력 20으로 시작하고, 가끔 실수해요.'},
  {n:'보통',smart:2,desc:'관장이 기본 덱으로 제대로 싸워요.'},
  {n:'어려움',smart:3,hard:true,desc:'관장이 이번 턴의 수 순서를 끝까지 계산해서 둬요. 관장이 핵심 카드로 짠 덱으로 제대로 싸우고, 관장마다 체력이나 마나를 더 받아요. 카드를 꽤 모아야 해볼 만해요.'},
  {n:'마스터',smart:3,hard:true,bonus:{armor:5,cards:1},desc:'어려움 + 방어막 5, 카드 1장, 관장마다 체력·마나 보정. 잘 짠 덱으로도 5번에 1번 이기는 정도예요.'},
];
// ★3 이상 관장 덱: 그 관장 컨셉으로 모든 카드를 써서 자동으로 짠다 (그린은 직접 짠 덱)
GYMS.forEach(g=>{g.region=g.region||'kanto';g.role=g.role||'gym';});
/* 포켓몬 리그 연전 순서 */
const LEAGUES={kanto:['lorelei','bruno','agatha','lance','blue'],johto:['will','koga2','bruno2','karen','lance2']};
for(const k in LEAGUES)LEAGUES[k]=LEAGUES[k].map(id=>GYMS.find(g=>g.id===id));
const LEAGUE=LEAGUES.kanto;
GYMS.forEach(g=>{if(!g.hard)g.hard=buildDeck(g.concept,id=>CARDS[id].token?0:maxCopies(id));});
function gymDeck(gym,level){return LEVELS[level-1].hard?gym.hard:gym.list;}
/* 관장별 보정 (시뮬레이션으로 맞춘 값). ★1·★2는 물 타입 관장(이슬·칸나·류옹)만 스타터 덱 기준으로 낮춤.
   ★3·★4: 카드를 꽤 모은 덱(전설 제외)으로 ★3 약 40%, ★4 약 20% 이기도록.
   포켓몬 리그는 5연전이라 판마다 ★3 약 55%, ★4 약 45%. hp: 상대 체력 더하기, mana: 시작 최대 마나 더하기 */
const DIFF={"brock":{"3":{"hp":12,"mana":2},"4":{"hp":0,"mana":3}},"misty":{"3":{"hp":-6,"mana":1},"4":{"hp":-4,"mana":2},"1":{"hp":-8,"mana":0},"2":{"hp":-12,"mana":0}},"surge":{"3":{"hp":12,"mana":1},"4":{"hp":12,"mana":1}},"erika":{"3":{"hp":12,"mana":1},"4":{"hp":8,"mana":2}},"koga":{"3":{"hp":12,"mana":1},"4":{"hp":8,"mana":2}},"sabrina":{"3":{"hp":12,"mana":1},"4":{"hp":8,"mana":2}},"blaine":{"3":{"hp":12,"mana":1},"4":{"hp":4,"mana":2}},"giovanni":{"3":{"hp":4,"mana":2},"4":{"hp":8,"mana":2}},"lorelei":{"3":{"hp":-12,"mana":0},"4":{"hp":-9,"mana":0}},"bruno":{"3":{"hp":12,"mana":0},"4":{"hp":-9,"mana":0}},"agatha":{"3":{"hp":0,"mana":0},"4":{"hp":-9,"mana":0}},"lance":{"3":{"hp":-12,"mana":0},"4":{"hp":-9,"mana":0}},"blue":{"3":{"hp":-12,"mana":0},"4":{"hp":-6,"mana":0}},"falkner":{"3":{"hp":0,"mana":3},"4":{"hp":0,"mana":3}},"bugsy":{"3":{"hp":12,"mana":1},"4":{"hp":0,"mana":2}},"whitney":{"3":{"hp":0,"mana":3},"4":{"hp":0,"mana":3}},"morty":{"3":{"hp":12,"mana":1},"4":{"hp":12,"mana":2}},"chuck":{"3":{"hp":0,"mana":2},"4":{"hp":4,"mana":2}},"jasmine":{"3":{"hp":12,"mana":1},"4":{"hp":8,"mana":2}},"pryce":{"3":{"hp":-6,"mana":1},"4":{"hp":8,"mana":2},"1":{"hp":-8,"mana":0},"2":{"hp":-10,"mana":0}},"clair":{"3":{"hp":12,"mana":1},"4":{"hp":4,"mana":2}},"will":{"3":{"hp":-6,"mana":0},"4":{"hp":-6,"mana":0}},"koga2":{"3":{"hp":-6,"mana":0},"4":{"hp":12,"mana":0}},"bruno2":{"3":{"hp":0,"mana":0},"4":{"hp":12,"mana":0}},"karen":{"3":{"hp":-12,"mana":0},"4":{"hp":-9,"mana":0}},"lance2":{"3":{"hp":0,"mana":0},"4":{"hp":0,"mana":0}}};
function gymBonus(gym,level){const b=Object.assign({},LEVELS[level-1].bonus||{}),x=(DIFF[gym.id]||{})[level];if(x){b.hp=(b.hp||0)+(x.hp||0);b.mana=(b.mana||0)+(x.mana||0);}return b;}

