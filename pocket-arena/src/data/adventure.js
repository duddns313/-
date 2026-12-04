/* ---------- 모험(스토리) 데이터 ----------
   장면 줄: {who:이름, img:'tr:파일'|'mon:도감번호', text} · {evolve:[전,후], text} (특별 장면)
   단계: puzzle(정해진 퍼즐, 풀이기로 답이 하나인지 확인함) · battle(내 덱으로 싸우는 보스전, 기믹 events) */
/* 퍼즐 규칙(기믹): spec.rules에 넣으면 엔진이 처리하고, 판을 시작할 때 '이번 판 규칙'으로 보여 준다 */
const RULE_INFO={
 dynamo:['⚡','발전기','정전이에요! 내 전기 포켓몬이 공격할 때마다 마나 +1.'],
 rocket:['🚀','로켓단의 그물','내 첫 턴이 끝나면, 공격력이 가장 높은 내 포켓몬(같으면 왼쪽)을 로켓단이 그물로 빼앗아 가요. 빼앗긴 포켓몬은 바로 상대 편에서 싸워요.'],
};
const ADVENTURE=[
 {id:'forest',num:1,name:'상록숲',icon:'🌲',bg:'forest',field:['forest','#6dba79',500/753],
  blurb:'햇빛도 잘 들지 않는 깊은 숲. 캐터피를 만나고, 독침붕 떼와 로켓단을 지나, 숲의 끝에서 기다리는 소년과 겨룬다.',
  intro:[
   {text:'태초마을을 떠난 지 사흘째. 상록숲은 한낮에도 어둑하고, 나뭇잎 사이로 벌레 소리가 끊이지 않는다.'},
   {who:'피카츄',img:'mon:25',text:'피카?'},
   {text:'어깨 위의 피카츄가 귀를 쫑긋 세웠다. 수풀이 바스락거리더니, 포충망을 든 소년이 튀어나왔다.'},
   {who:'곤충채집 소년',img:'tr:bugcatcher',text:'어, 너도 숲을 지나가는 거야? 조심해. 요즘 독침붕들이 엄청 예민하거든.'},
   {who:'곤충채집 소년',img:'tr:bugcatcher',text:'그리고 숲 끝에는 무서운 형이 있어. 벌레 포켓몬만 쓰는데 엄청 세. 다들 "사무라이"라고 불러.'},
   {text:'그때, 풀숲 너머에서 날카로운 새 울음소리가 들려왔다.'}],
  stages:[
   {id:'p1',ver:4,tier:'T4',kind:'puzzle',icon:'🧹',name:'캐터피를 지켜라',foe:'구구 떼',foeImg:'mon:17',lead:25,
    goal:'이번 턴에 상대 포켓몬을 모두 쓰러뜨려요 · 캐터피(진화해도)는 살아 있어야 해요',
    before:[
     {text:'작은 캐터피 한 마리가 새 떼에게 둘러싸여 있다. 맨 앞에는 덩치 큰 우두머리 피죤, 그 곁에 눈매가 사나운 구구 둘.'},
     {who:'캐터피',img:'mon:10',text:'삐이… 삐이이…!'},
     {who:'피카츄',img:'mon:25',text:'피카!'},
     {text:'셋을 한꺼번에 상대해야 한다. 그때, 캐터피의 몸이 희미하게 빛나기 시작했다.'}],
    hints:['공격할 수 있는 건 피카츄와, 진화하면 바로 싸울 수 있는 단데기. 돌아와!로 피카츄를 다시 내려면, 피카츄가 먼저 살아남아야 해요.','사나운 구구는 공격력 3이라, 체력 2인 피카츄가 치면 반격에 쓰러져요. 반격을 줄이는 방법이 손패에 있어요. 꼭 내 포켓몬에게만 쓰는 카드일까요?','전광석화로 구구를 3·1로 만든 뒤 그 구구에게 파워트릭 → 1·3. 반격이 1뿐이라 피카츄(전기→비행 +1)가 잡고 살아남아요. 그다음 돌아와!로 되돌려 다시 내요.'],
    spec:{foe:'구구 떼',goal:{type:'clear',keep:[['caterpie','metapod']]},seed:1,
     me:{mana:5,board:[{id:'pikachu'},{id:'caterpie'}],hand:['metapod','recall','quickattack','powertrick'],deck:[]},
     ai:{board:[{id:'flock_pidgeotto'},{id:'pidgey',atk:3},{id:'pidgey',atk:3}]}},
    after:[
     {text:'마지막 새가 깃털을 흩뿌리며 하늘로 달아났다.'},
     {who:'피카츄',img:'mon:25',text:'피카… 츄우.'},
     {text:'몬스터볼에서 튀어나온 피카츄가 볼을 노려본다. 역시 볼 안은 싫은가 보다.'},
     {who:'단데기',img:'mon:11',text:'…….'},
     {who:'곤충채집 소년',img:'tr:bugcatcher',text:'싸우는 도중에 진화하다니! 그 단데기, 분명 너를 따라가고 싶은 거야.'},
     {text:'단데기가 동료가 되었다!'}],
    reward:{dust:40}},
   {id:'p2',ver:3,tier:'T4',kind:'puzzle',icon:'🛡️',name:'독침붕 떼를 버텨라',foe:'독침붕 떼',foeImg:'mon:15',lead:11,
    goal:'상대 턴을 버텨요 · 단데기가 살아남아야 해요',
    before:[
     {text:'단데기가 된 지 이틀째. 아직 단데기가 할 줄 아는 건 단단해지기뿐이다.'},
     {text:'숲 깊은 곳을 지나던 그때, 머리 위에서 웅웅거리는 날갯소리가 쏟아졌다.'},
     {who:'피카츄',img:'mon:25',text:'피카피카!!'},
     {text:'독침붕 떼다! 덩치 큰 독침붕 셋 — 그중 하나는 몸이 가늘고 독침이 유난히 길다. 그 뒤로 독이 번뜩이는 야생 독침붕 둘.'},
     {text:'다섯을 다 쓰러뜨릴 순 없다. 움직이지 못하는 단데기를 지켜, 이번 턴만 버티면 된다.'}],
    hints:['다섯 마리를 다 쓰러뜨릴 수는 없어요. 쓰러뜨리지 않고도 공격을 막는 방법이 손패에 몇 가지인지 세어 보세요. 전광석화로 뽑힐 카드까지요.','단단해지기의 튼튼함은 첫 피해 한 번만 막아요. 맹독 야생 독침붕 둘이 모두 단데기를 찌르면 끝이에요. 체력 2짜리 독침붕을 피카츄로 잡으면, 야생 독침붕은 누가 맡죠?','파워트릭은 상대에게도 쓸 수 있어요. 공격력 7·체력 2인 독침붕이 2·7이 되면, 두 번 찔러도 4뿐이에요.'],
    spec:{foe:'독침붕 떼',goal:{type:'survive',keep:['metapod']},seed:3,
     me:{mana:5,board:[{id:'metapod',atk:0},{id:'pikachu'}],hand:['harden','powertrick','roar','quickattack'],deck:['stringshot']},
     ai:{board:[{id:'beedrill'},{id:'beedrill'},{id:'beedrill',atk:7,hp:2},{id:'wild_beedrill',hp:3},{id:'wild_beedrill',hp:3}]}},
    after:[
     {text:'마지막 독침붕의 침이 단데기의 껍질에 부딪혀 튕겨 나갔다.'},
     {text:'그 순간, 단데기의 등에 가느다란 금이 갔다.'},
     {evolve:[11,12],text:'단데기가… 빛나고 있다!'},
     {who:'버터플',img:'mon:12',text:'프리이—!'},
     {text:'버터플이 날갯짓하자 반짝이는 가루가 흩날렸고, 독침붕 떼는 숲 저편으로 물러났다.'},
     {text:'단데기는 버터플로 진화했다!'}],
    reward:{dust:40}},
   {id:'p3',ver:4,tier:'T5',kind:'puzzle',icon:'🗡️',name:'로켓단을 날려 보내라',foe:'로켓단',foeImg:'tr:teamrocket',lead:12,
    goal:'이번 턴에 로켓단을 쓰러뜨려요 · 피카츄(한 마리라도)는 살아 있어야 해요',
    before:[
     {text:'숲 출구가 보일 무렵, 길 한가운데에 그림자 셋이 버티고 섰다.'},
     {who:'로켓단',img:'tr:teamrocket',text:'거기 서라! 그 피카츄, 우리가 접수하겠다!'},
     {who:'로켓단',img:'tr:teamrocket',text:'아보크, 내루미! 길을 막아! 또도가스, 또가스, 뒤에서 버텨!'},
     {text:'독니의 아보크와 커다란 혀의 내루미가 겹겹이 길을 막았다. 지난번에 통했던 수는 이미 읽혔을 것이다.'},
     {who:'피카츄',img:'mon:25',text:'피카… 피카피!'},
     {text:'이번 턴에 끝내야 한다!'}],
    hints:['"체력 높은 도발은 울부짖기로 돌려보낸다" — 지난번엔 통했지만, 이번엔 그러면 2가 모자라요. 손패의 카드를 꼭 당연한 쪽에만 써야 할까요?','내루미는 공격력 2·체력 7이에요. 파워트릭은 상대에게도 쓸 수 있어요. 7·2가 된 내루미는 피카츄 한 방에 쓰러지지만, 반격 7에 피카츄도 쓰러져요. 그럼 트레이너는 누가 치죠?','흉내내기로 내 피카츄를 하나 더 내요(신속이라 바로 공격). 한 마리는 내루미와 맞바꾸고, 남은 피카츄로 공격 → 돌아와! → 다시 내서 또 공격. 아보크는 울부짖기로.'],
    spec:{foe:'로켓단',goal:{type:'lethal',keep:['pikachu']},seed:94,
     me:{mana:7,board:[{id:'forest_butterfree'},{id:'pikachu'}],hand:['roar','recall','powertrick','mimic','quickattack'],deck:[]},
     ai:{hp:9,board:[{id:'arbok',kw:['taunt']},{id:'weezing'},{id:'lickitung'},{id:'koffing'}]}},
    after:[
     {text:'버터플의 날갯바람에 휘말린 로켓단이 하늘 높이 떠올랐다.'},
     {who:'로켓단',img:'tr:teamrocket',text:'이번에도 이렇게 되는 거냐아아~!'},
     {text:'반짝. 하늘 저편에서 작은 별 하나가 빛났다.'},
     {who:'피카츄',img:'mon:25',text:'피카츄!'}],
    reward:{dust:40}},
   {id:'boss',kind:'battle',icon:'⚔️',name:'숲의 사무라이',
    goal:'내 덱으로 사무라이 소년을 이겨요 · 4번째·7번째 라운드에 독침붕 떼가 날아들어 양쪽 포켓몬 모두 피해 1',
    foe:{id:'samurai',name:'사무라이 소년',title:'상록숲',img:'tr:samurai',role:'adv',type:'벌레',concept:'bug',ace:'pinsir',smart:1,
     list:D('caterpie',2,'metapod',2,'butterfree',1,'weedle',2,'kakuna',2,'beedrill',1,'pinsir',2,'scyther',2,'paras',2,'parasect',1,'venonat',2,'venomoth',1,'pinmissile',2,'potion',2,'pokeball',2,'research',2,'nationalpark',1,'superpotion',1)},
    bonus:{hp:-4},
    events:[{turn:7,text:'🐝 독침붕 떼가 날아들었다! 양쪽 포켓몬 모두 피해 1',fx:[{k:'aoeAll',n:1}]},{turn:13,text:'🐝 독침붕 떼가 또 날아들었다! 양쪽 포켓몬 모두 피해 1',fx:[{k:'aoeAll',n:1}]}],
    before:[
     {text:'숲의 끝. 나무 그루터기 위에 머리띠를 질끈 동여맨 소년이 팔짱을 끼고 서 있다.'},
     {who:'사무라이 소년',img:'tr:samurai',text:'기다리고 있었다. 태초마을에서 온 트레이너, 너지?'},
     {who:'사무라이 소년',img:'tr:samurai',text:'이 숲의 벌레 포켓몬이 얼마나 강한지 보여 주마. 승부다!'},
     {text:'근처 나무에서 독침붕들이 웅웅거린다. 언제 끼어들지 모른다.'}],
    after:[
     {who:'사무라이 소년',img:'tr:samurai',text:'…훌륭하다. 포켓몬을 아끼는 마음이 싸움에 그대로 보였어.'},
     {who:'사무라이 소년',img:'tr:samurai',text:'회색시티의 웅은 바위처럼 단단하다. 방심하지 마라.'},
     {text:'숲을 빠져나오자, 멀리 회색시티의 지붕들이 보이기 시작했다.'}],
    reward:{tickets:2,card:'forest_butterfree'}}],
 }];
