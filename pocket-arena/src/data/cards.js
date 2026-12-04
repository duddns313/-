/* ============================================================
   카드 데이터
   포켓몬: P(id, 이름, 도감번호, 타입, 코스트, 공격, 체력, {r 희귀도, kw 능력, from 진화 전, bc 등장, dr 기절 시})
   희귀도를 안 적으면 기본 C, 1진화 U, 2진화 R
   ============================================================ */
const P=(id,name,dex,type,cost,atk,hp,o={})=>({id,name,dex,type,cost,atk,hp,kind:'pokemon',r:o.r||null,kw:o.kw||[],from:o.from||null,bc:o.bc||null,dr:o.dr||null,tr:o.tr||null,core:!!o.core,handAtk:o.handAtk||0,token:!!o.token,story:!!o.story});
const POKEMON=[
  // 불꽃 — 속공
  P('charmander','파이리',4,'불꽃',1,2,2),
  P('charmeleon','리자드',5,'불꽃',2,5,4,{from:'charmander',bc:[{k:'face',n:2}]}),
  P('charizard','리자몽',6,'불꽃',3,7,7,{from:'charmeleon',r:'E',kw:['charge'],bc:[{k:'face',n:2}]}),
  P('vulpix','식스테일',37,'불꽃',2,2,3,{bc:[{k:'face',n:1}]}),
  P('ninetales','나인테일',38,'불꽃',2,5,5,{from:'vulpix',bc:[{k:'dmgRand',n:2}]}),
  P('growlithe','가디',58,'불꽃',2,3,3,{tr:[{on:'skill',fx:[{k:'tmpSelf',n:1}]}]}),
  P('arcanine','윈디',59,'불꽃',3,6,5,{from:'growlithe',r:'R',kw:['charge']}),
  P('ponyta','포니타',77,'불꽃',2,3,2,{kw:['charge']}),
  P('rapidash','날쌩마',78,'불꽃',2,6,4,{from:'ponyta',kw:['charge']}),
  P('magmar','마그마',126,'불꽃',5,5,4,{r:'U',bc:[{k:'face',n:3,need:['불꽃'],ally:true},{k:'buffSelf',a:1,h:1,need:['불꽃'],ally:true}]}),
  P('flareon','부스터',136,'불꽃',2,7,4,{from:'eevee',r:'R'}),
  P('magmar_b','강연의 마그마',126,'불꽃',5,5,5,{r:'E',core:true,tr:[{on:'playTrainer',kinds:['move'],fx:[{k:'face',n:2}]}]}),
  P('arcanine_b','강연의 윈디',59,'불꽃',3,5,5,{from:'growlithe',r:'E',core:true,kw:['charge'],tr:[{on:'allySummon',type:'불꽃',fx:[{k:'face',n:2}]}]}),
  P('cyndaquil','브케인',155,'불꽃',1,2,2,{tr:[{on:'skill',fx:[{k:'face',n:1}]}]}),
  P('quilava','마그케인',156,'불꽃',2,4,4,{from:'cyndaquil',tr:[{on:'selfAttack',fx:[{k:'face',n:1}]}]}),
  P('typhlosion','블레이범',157,'불꽃',3,7,6,{from:'quilava',r:'E',bc:[{k:'faceCount',type:'불꽃'}]}),
  P('entei','앤테이',244,'불꽃',6,6,5,{r:'L',kw:['charge'],bc:[{k:'grantCharge',type:'불꽃',n:1}]}),
  P('hooh','칠색조',250,'불꽃',7,7,7,{r:'L',core:true,dr:[{k:'reviveSelf'}],tr:[{on:'allyDeath',type:'불꽃',fx:[{k:'face',n:2}]}]}),
  P('moltres','파이어',146,'불꽃',7,6,6,{r:'L',kw:['charge'],bc:[{k:'aoe',n:1},{k:'face',n:2}]}),
  P('magby','마그비',240,'불꽃',1,1,1,{dr:[{k:'face',n:2}]}),
  P('slugma','마그마그',218,'불꽃',1,1,3,{kw:['taunt']}),
  P('magcargo','마그카르고',219,'불꽃',2,3,6,{from:'slugma',kw:['taunt'],tr:[{on:'selfDamaged',fx:[{k:'face',n:1}]}]}),
  // 물 · 얼음 — 빙결 · 회복
  P('squirtle','꼬부기',7,'물',1,1,3,{tr:[{on:'healed',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('wartortle','어니부기',8,'물',2,4,7,{from:'squirtle',kw:['taunt'],tr:[{on:'turnEnd',fx:[{k:'healFace',n:1}]}]}),
  P('blastoise','거북왕',9,'물',3,7,9,{from:'wartortle',r:'E',kw:['taunt'],bc:[{k:'healAll',n:2}],tr:[{on:'healed',fx:[{k:'debuffRand',n:1}]}]}),
  P('golduck','골덕',55,'물',2,2,4,{from:'psyduck',r:'R',core:true,tr:[{on:'healed',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('starmie_b','이슬의 아쿠스타',121,'물',2,3,4,{from:'staryu',r:'E',core:true,tr:[{on:'healed',fx:[{k:'draw',n:1}]}]}),
  P('psyduck','고라파덕',54,'물',2,1,2,{bc:[{k:'draw',n:1}]}),
  P('magikarp','잉어킹',129,'물',1,0,3),
  P('gyarados','갸라도스',130,'물',3,8,6,{from:'magikarp',r:'R'}),
  P('staryu','별가사리',120,'물',2,2,4,{tr:[{on:'turnEnd',fx:[{k:'healFace',n:1}]}]}),
  P('starmie','아쿠스타',121,'물',2,5,5,{from:'staryu',kw:['chill']}),
  P('seel','쥬쥬',86,'물',2,2,4,{kw:['chill'],tr:[{on:'enemyFrozen',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('dewgong','쥬레곤',87,'얼음',3,4,6,{from:'seel',kw:['chill','taunt']}),
  P('shellder','셀러',90,'물',1,1,3),
  P('cloyster','파르셀',91,'얼음',2,2,6,{from:'shellder',kw:['taunt','shield']}),
  P('lapras','라프라스',131,'얼음',5,3,6,{r:'E',kw:['chill'],bc:[{k:'healFace',n:4,need:['물','얼음'],ally:true}]}),
  P('jynx','루주라',124,'얼음',3,2,4,{r:'U',bc:[{k:'freezeRand',n:1}]}),
  P('vaporeon','샤미드',134,'물',3,4,8,{from:'eevee',r:'R',kw:['taunt'],bc:[{k:'healFace',n:4}],tr:[{on:'healed',fx:[{k:'dmgRand',n:2}]}]}),
  P('totodile','리아코',158,'물',1,2,2),
  P('croconaw','엘리게이',159,'물',2,5,4,{from:'totodile'}),
  P('feraligatr','장크로다일',160,'물',3,7,6,{from:'croconaw',r:'E',tr:[{on:'healed',fx:[{k:'face',n:2}]}]}),
  P('marill','마릴',183,'물',1,1,3),
  P('azumarill','마릴리',184,'물',2,3,7,{from:'marill',kw:['taunt'],dr:[{k:'healFace',n:4}]}),
  P('swinub','꾸꾸리',220,'얼음',1,1,2),
  P('piloswine','메꾸리',221,'얼음',2,3,5,{from:'swinub',kw:['chill','taunt']}),
  P('horsea','쏘드라',116,'물',1,1,3,{tr:[{on:'skill',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('seadra','시드라',117,'물',2,3,5,{from:'horsea',bc:[{k:'discount',n:1,big:true}]}),
  P('suicune','스이쿤',245,'물',7,5,8,{r:'L',core:true,bc:[{k:'fullHealAll',n:3}],tr:[{on:'turnEnd',fx:[{k:'freezeRand',n:1}]}]}),
  P('articuno','프리져',144,'얼음',7,5,8,{r:'L',kw:['taunt','chill'],bc:[{k:'freezeAll'}]}),
  P('poliwag','발챙이',60,'물',1,1,2),
  P('poliwhirl','슈륙챙이',61,'물',2,3,5,{from:'poliwag'}),
  P('politoed','왕구리',186,'물',3,6,7,{from:'poliwhirl',r:'E',bc:[{k:'healAll',n:3},{k:'healFace',n:3}]}),
  P('remoraid','총어',223,'물',2,2,2,{bc:[{k:'dmgRand',n:1}]}),
  P('octillery','대포무노',224,'물',2,5,5,{from:'remoraid',r:'R',tr:[{on:'selfAttack',fx:[{k:'freezeRand',n:1}]}]}),
  P('delibird','딜리버드',225,'얼음',2,2,2,{bc:[{k:'randomCard',kind:'item'}]}),
  P('mantine','만타인',226,'물',4,3,6,{r:'U',kw:['chill'],bc:[{k:'selfKw',kw:'charge',need:['물','얼음'],ally:true}]}),
  P('smoochum','뽀뽀라',238,'얼음',2,1,3,{bc:[{k:'freezeRand',n:1}]}),
  // 풀 — 성장
  P('bulbasaur','이상해씨',1,'풀',1,1,4,{tr:[{on:'skill',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('ivysaur','이상해풀',2,'풀',2,5,7,{from:'bulbasaur'}),
  P('venusaur','이상해꽃',3,'풀',3,7,10,{from:'ivysaur',r:'E',kw:['taunt'],bc:[{k:'healAll',n:3}]}),
  P('chikorita','치코리타',152,'풀',1,2,3,{tr:[{on:'skill',fx:[{k:'healAll',n:1}]}]}),
  P('bayleef','베이리프',153,'풀',2,4,6,{from:'chikorita',bc:[{k:'ramp',n:1}]}),
  P('meganium','메가니움',154,'풀',3,6,8,{from:'bayleef',r:'E',tr:[{on:'turnStart',fx:[{k:'healAll',n:2}]}]}),
  P('sunkern','해너츠',191,'풀',1,0,2),
  P('sunflora','해루미',192,'풀',2,2,4,{from:'sunkern',bc:[{k:'atkFromMana'}]}),
  P('celebi','세레비',251,'풀',5,4,6,{r:'L',core:true,bc:[{k:'ramp',n:1},{k:'draw',n:1}],tr:[{on:'turnStart',fx:[{k:'ramp',n:1}]}]}),
  P('oddish','뚜벅쵸',43,'풀',1,1,3,{dr:[{k:'draw',n:1}]}),
  P('gloom','냄새꼬',44,'풀',2,4,5,{from:'oddish',dr:[{k:'draw',n:1}]}),
  P('vileplume_b','민화의 라플레시아',45,'풀',3,5,8,{from:'gloom',r:'E',core:true,kw:['taunt'],tr:[{on:'ramp',fx:[{k:'buffAll',n:1,h:1}]}]}),
  P('bellsprout','모다피',69,'풀',2,3,3),
  P('tangela','덩쿠리',114,'풀',3,2,5,{r:'U',kw:['taunt'],bc:[{k:'ramp',n:1}]}),
  P('exeggutor','나시',103,'풀',6,5,6,{r:'U',bc:[{k:'buffType',types:['풀'],a:1,h:1}]}),
  P('bellossom','아르코',182,'풀',3,5,7,{from:'gloom',r:'E',core:true,tr:[{on:'ramp',fx:[{k:'draw',n:1}]}]}),
  P('hoppip','통통코',187,'풀',1,1,1,{bc:[{k:'coin'}]}),
  P('skiploom','두코',188,'풀',2,3,4,{from:'hoppip'}),
  P('jumpluff','솜솜코',189,'풀',3,5,6,{from:'skiploom',r:'R',kw:['charge','shield']}),
  // 벌레 — 물량
  P('caterpie','캐터피',10,'벌레',1,1,2),
  P('metapod','단데기',11,'벌레',1,2,6,{from:'caterpie',kw:['taunt']}),
  P('butterfree','버터플',12,'벌레',2,5,6,{from:'metapod',r:'E',core:true,kw:['shield'],tr:[{on:'turnEnd',fx:[{k:'summon',id:'caterpie',n:1}]}]}),
  P('paras','파라스',46,'벌레',1,1,2),
  P('parasect','파라섹트',47,'벌레',2,3,4,{from:'paras',dr:[{k:'summon',id:'paras',n:2}]}),
  P('pinsir','쁘사이저',127,'벌레',4,4,5,{r:'R',core:true,tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('ledyba','레디바',165,'벌레',1,1,2,{tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('ledian','레디안',166,'벌레',2,3,4,{from:'ledyba',r:'R',core:true,tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffType',types:['벌레'],a:1,h:0}]}]}),
  P('spinarak','페이검',167,'벌레',1,2,2,{tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('ariados','아리아도스',168,'벌레',2,3,4,{from:'spinarak',kw:['poison'],tr:[{on:'turnEnd',fx:[{k:'debuffRand',n:1}]}]}),
  P('pineco','피콘',204,'벌레',1,1,3),
  P('heracross','헤라크로스',214,'벌레',5,5,5,{r:'R',bc:[{k:'atkFromCount',type:'벌레'}]}),
  P('scyther','스라크',123,'벌레',4,4,3,{r:'U',kw:['charge']}),
  P('yanma','왕자리',193,'벌레',3,2,4,{r:'U',tr:[{on:'turnStart',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  // 전기 — 번개 연쇄
  P('pikachu','피카츄',25,'전기',2,2,2,{kw:['charge']}),
  P('raichu','라이츄',26,'전기',2,5,4,{from:'pikachu',r:'R',kw:['charge'],bc:[{k:'dmgRand',n:1}]}),
  P('magnemite','코일',81,'전기',2,1,4,{kw:['taunt']}),
  P('magneton_b','마티스의 레어코일',82,'전기',2,3,5,{from:'magnemite',r:'E',core:true,kw:['taunt'],tr:[{on:'enemyDeath',fx:[{k:'dmgRand',n:1}]}]}),
  P('mareep','메리프',179,'전기',1,1,2),
  P('flaaffy','보송송',180,'전기',2,3,4,{from:'mareep',tr:[{on:'skill',fx:[{k:'tmpSelf',n:2}]}]}),
  P('ampharos','전룡',181,'전기',3,6,6,{from:'flaaffy',r:'E',bc:[{k:'dmgRandCount',n:1,type:'전기'}]}),
  P('raikou','라이코',243,'전기',7,5,6,{r:'L',kw:['charge','windfury']}),
  P('voltorb','찌리리공',100,'전기',2,3,1,{dr:[{k:'aoe',n:1}]}),
  P('electrode','붐볼',101,'전기',2,5,3,{from:'voltorb',dr:[{k:'aoe',n:2}]}),
  P('electabuzz','에레브',125,'전기',4,3,4,{r:'E',core:true,tr:[{on:'playTrainer',kinds:['move'],fx:[{k:'dmgRand',n:1}]}]}),
  P('jolteon','쥬피썬더',135,'전기',2,6,4,{from:'eevee',r:'R',kw:['charge']}),
  P('zapdos','썬더',145,'전기',7,6,6,{r:'L',core:true,kw:['charge'],bc:[{k:'dmgRand',n:2}],tr:[{on:'allySummon',type:'전기',fx:[{k:'dmgRand',n:2}]}]}),
  P('pichu','피츄',172,'전기',1,2,2,{kw:['charge'],bc:[{k:'selfDmg',n:1}]}),
  P('elekid','에레키드',239,'전기',2,2,3,{tr:[{on:'playTrainer',kinds:['move'],fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('chinchou','초라기',170,'전기',2,1,3,{dr:[{k:'dmgRand',n:1}]}),
  P('lanturn','랜턴',171,'전기',2,3,6,{from:'chinchou',kw:['taunt'],tr:[{on:'turnEnd',fx:[{k:'dmgRand',n:1}]}]}),
  // 노말 · 비행 · 페어리 — 중립
  P('rattata','꼬렛',19,'노말',1,2,1),
  P('raticate','레트라',20,'노말',2,5,5,{from:'rattata'}),
  P('pidgey','구구',16,'비행',1,1,2),
  P('pidgeotto','피죤',17,'비행',2,4,4,{from:'pidgey',kw:['charge']}),
  P('pidgeot','피죤투',18,'비행',3,8,7,{from:'pidgeotto',kw:['charge']}),
  P('eevee','이브이',133,'노말',2,2,3),
  P('meowth','나옹',52,'노말',2,2,1,{dr:[{k:'draw',n:1}]}),
  P('persian','페르시온',53,'노말',2,5,5,{from:'meowth'}),
  P('tauros','켄타로스',128,'노말',3,4,2,{kw:['charge']}),
  P('kangaskhan','캥카',115,'노말',5,5,6,{r:'U',kw:['taunt']}),
  P('chansey','럭키',113,'노말',3,1,5,{r:'U',bc:[{k:'healFace',n:4}]}),
  P('snorlax','잠만보',143,'노말',6,4,9,{r:'E',kw:['taunt']}),
  P('ditto','메타몽',132,'노말',2,1,1,{r:'R',core:true,bc:[{k:'transformRand'}]}),
  P('togepi','토게피',175,'페어리',1,0,3,{bc:[{k:'randomCard'}]}),
  P('togetic','토게틱',176,'페어리',2,3,5,{from:'togepi',bc:[{k:'buffAll',n:0,h:2}]}),
  P('snubbull','블루',209,'페어리',2,3,2),
  P('granbull','그랑블루',210,'페어리',2,6,4,{from:'snubbull'}),
  P('blissey','해피너스',242,'노말',3,2,10,{from:'chansey',r:'R',tr:[{on:'turnEnd',fx:[{k:'healFace',n:3}]}]}),
  P('jigglypuff','푸린',39,'페어리',2,2,2,{kw:['shield']}),
  P('clefairy','삐삐',35,'페어리',2,1,4,{bc:[{k:'healFace',n:3}]}),
  P('sentret','꼬리선',161,'노말',1,2,2),
  P('furret','다꼬리',162,'노말',2,3,5,{from:'sentret',bc:[{k:'draw',n:1}]}),
  P('hoothoot','부우부',163,'비행',2,1,4,{kw:['taunt']}),
  P('noctowl','야부엉',164,'비행',2,4,6,{from:'hoothoot',kw:['taunt'],bc:[{k:'debuffRand',n:2}]}),
  P('cleffa','삐',173,'페어리',1,1,2,{bc:[{k:'healFace',n:2}]}),
  P('igglybuff','푸푸린',174,'페어리',1,1,1,{kw:['shield']}),
  P('aipom','에이팜',190,'노말',2,1,3,{kw:['windfury']}),
  P('dunsparce','노고치',206,'노말',2,2,4),
  P('porygon','폴리곤',137,'노말',2,1,3,{bc:[{k:'discount',n:1}]}),
  P('porygon2','폴리곤2',233,'노말',2,4,5,{from:'porygon',r:'R',bc:[{k:'randomCard',n:2}]}),
  P('stantler','노라키',234,'노말',4,3,4,{r:'U',bc:[{k:'debuffAll',n:1}]}),
  P('smeargle','루브도',235,'노말',2,1,2,{bc:[{k:'randomCard',kind:'move'}]}),
  P('miltank','밀탱크',241,'노말',4,2,6,{r:'R',kw:['taunt'],tr:[{on:'selfAttack',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  // 독 — 맹독
  P('ekans','아보',23,'독',2,2,2,{kw:['poison']}),
  P('arbok','아보크',24,'독',2,5,5,{from:'ekans',kw:['poison']}),
  P('zubat','주뱃',41,'독',1,1,2,{kw:['poison']}),
  P('golbat','골뱃',42,'독',2,4,4,{from:'zubat',kw:['poison','charge']}),
  P('grimer','질퍽이',88,'독',2,2,3,{tr:[{on:'skill',fx:[{k:'debuffRand',n:1}]}]}),
  P('muk','질뻐기',89,'독',3,5,8,{from:'grimer',r:'E',core:true,kw:['poison','taunt'],tr:[{on:'allySummon',type:'독',fx:[{k:'dmgRand',n:1}]}]}),
  P('koffing','또가스',109,'독',2,1,3,{dr:[{k:'aoe',n:1}]}),
  P('weezing_b','독수의 또도가스',110,'독',3,3,6,{from:'koffing',r:'E',core:true,tr:[{on:'allyDeath',fx:[{k:'aoe',n:1}]}]}),
  P('weezing','또도가스',110,'독',2,4,6,{from:'koffing',dr:[{k:'aoe',n:2}]}),
  P('crobat','크로뱃',169,'독',2,4,4,{from:'golbat',r:'R',kw:['poison','windfury']}),
  P('nidoranm','니드런♂',32,'독',1,2,1,{tr:[{on:'enemyDeath',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('nidorino','니드리노',33,'독',2,4,5,{from:'nidoranm',kw:['rage']}),
  P('nidoking','니드킹',34,'땅',3,8,8,{from:'nidorino',r:'E',kw:['rage'],bc:[{k:'armor',n:3}]}),
  P('qwilfish','침바루',211,'독',2,1,2,{bc:[{k:'selfKw',kw:'poison',need:['독'],ally:true}],dr:[{k:'dmgRand',n:1}]}),
  // 바위 · 땅 — 방어막
  P('geodude','꼬마돌',74,'바위',2,2,4,{bc:[{k:'armor',n:1}]}),
  P('graveler','데구리',75,'바위',2,5,7,{from:'geodude',bc:[{k:'armor',n:2}]}),
  P('golem','딱구리',76,'바위',4,8,10,{from:'graveler',kw:['taunt'],bc:[{k:'armor',n:3}]}),
  P('onix','롱스톤',95,'바위',4,4,7,{r:'U',kw:['taunt'],bc:[{k:'armor',n:1}]}),
  P('onix_b','웅의 롱스톤',95,'바위',4,2,7,{r:'E',core:true,kw:['taunt'],tr:[{on:'allyDamaged',fx:[{k:'armor',n:1}]}]}),
  P('rhydon','코뿌리',112,'땅',3,5,7,{from:'rhyhorn',r:'R',core:true,bc:[{k:'atkFromArmor'}]}),
  P('larvitar','애버라스',246,'바위',1,1,4,{tr:[{on:'skill',fx:[{k:'armor',n:1}]}]}),
  P('pupitar','데기라스',247,'바위',2,2,6,{from:'larvitar',kw:['taunt']}),
  P('tyranitar','마기라스',248,'바위',4,8,8,{from:'pupitar',r:'E',bc:[{k:'sandstorm',n:2}]}),
  P('phanpy','코코리',231,'땅',1,2,2,{tr:[{on:'skill',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('donphan','코리갑',232,'땅',2,4,5,{from:'phanpy',tr:[{on:'selfAttack',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('shuckle','단단지',213,'바위',2,1,8,{kw:['taunt'],bc:[{k:'armor',n:1}]}),
  P('sudowoodo','꼬지모',185,'바위',3,4,5,{r:'U',kw:['stealth'],bc:[{k:'armor',n:2}]}),
  P('corsola','코산호',222,'바위',2,2,4,{bc:[{k:'armor',n:1},{k:'healFace',n:3}]}),
  P('wooper','우파',194,'땅',1,1,4),
  P('quagsire','누오',195,'땅',2,4,7,{from:'wooper',r:'R',core:true,kw:['taunt'],tr:[{on:'turnEnd',fx:[{k:'armor',n:1}]}]}),
  // 강철 — 철벽
  P('steelix','강철톤',208,'강철',3,4,8,{from:'onix',r:'R',kw:['taunt','tough'],tr:[{on:'skill',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('scizor','핫삼',212,'강철',2,5,4,{from:'scyther',r:'E',core:true,kw:['tough'],tr:[{on:'selfAttack',fx:[{k:'armor',n:2}]}]}),
  P('forretress','쏘콘',205,'강철',2,3,7,{from:'pineco',kw:['tough'],bc:[{k:'armor',n:2}],tr:[{on:'skill',fx:[{k:'armor',n:1}]}]}),
  P('skarmory','무장조',227,'강철',4,3,5,{r:'E',core:true,kw:['tough'],tr:[{on:'allyDamaged',type:'강철',fx:[{k:'debuffRand',n:1,need:['강철'],ally:true}]}]}),
  // 악 — 기습
  P('houndour','델빌',228,'악',2,3,3,{kw:['stealth'],tr:[{on:'skill',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('houndoom','헬가',229,'악',2,5,4,{from:'houndour',r:'E',core:true,kw:['stealth'],tr:[{on:'selfAttack',fx:[{k:'discard',n:1}]}]}),
  P('sneasel','포푸니',215,'악',2,3,3,{r:'R',core:true,kw:['stealth','chill'],tr:[{on:'enemyDeath',fx:[{k:'stealthSelf'}]}]}),
  P('murkrow','니로우',198,'악',2,3,3,{kw:['stealth'],bc:[{k:'steal',n:1,need:['악'],ally:true}]}),
  P('umbreon','블래키',197,'악',3,3,7,{from:'eevee',r:'R',kw:['stealth'],bc:[{k:'debuffAll',n:1}]}),
  P('karen_umbreon','카렌의 블래키',197,'악',3,3,6,{from:'eevee',r:'E',core:true,kw:['stealth'],tr:[{on:'skill',fx:[{k:'discard',n:1}]}]}),
  // 로켓단: 잠복해서 훔치는 기습 (노말 타입이지만 기습 컨셉)
  P('rocket_meowth','로켓단의 나옹',52,'노말',2,2,3,{r:'U',kw:['stealth'],bc:[{k:'steal',n:1,need:['악','노말'],ally:true}]}),
  P('rocket_persian','로켓단의 페르시온',53,'노말',2,5,4,{from:'rocket_meowth',r:'R',kw:['stealth'],tr:[{on:'selfAttack',fx:[{k:'steal',n:1}]}]}),
  P('gligar','글라이거',207,'땅',3,3,4,{r:'U',kw:['stealth'],bc:[{k:'selfKw',kw:'poison',need:['악'],ally:true}]}),
  P('diglett','디그다',50,'땅',1,1,1,{kw:['charge']}),
  P('dugtrio','닥트리오',51,'땅',1,5,3,{from:'diglett',kw:['charge']}),
  P('rhyhorn','뿔카노',111,'땅',4,4,5,{kw:['rage']}),
  P('cubone','탕구리',104,'땅',1,1,3,{dr:[{k:'dmgRand',n:2}]}),
  P('marowak','텅구리',105,'땅',2,4,5,{from:'cubone',kw:['shield'],tr:[{on:'allyDeath',fx:[{k:'buffSelf',a:2,h:0}]}]}),
  P('aerodactyl','프테라',142,'바위',5,5,4,{r:'R',bc:[{k:'selfKw',kw:'charge',need:['바위','땅'],ally:true},{k:'armor',n:2,need:['바위','땅'],ally:true}]}),
  // 격투 — 근성
  P('machop','알통몬',66,'격투',2,2,3,{kw:['rage'],tr:[{on:'selfDamaged',fx:[{k:'armor',n:1}]}]}),
  P('machoke','근육몬',67,'격투',2,5,6,{from:'machop',kw:['rage']}),
  P('machamp','괴력몬',68,'격투',3,9,9,{from:'machoke',kw:['rage']}),
  P('mankey','망키',56,'격투',1,2,2,{kw:['rage']}),
  P('primeape_b','비주기의 성원숭',57,'격투',2,4,4,{from:'mankey',r:'E',core:true,kw:['rage'],tr:[{on:'selfDamaged',fx:[{k:'dmgRand',n:1}]}]}),
  P('hitmonlee','시라소몬',106,'격투',4,3,3,{r:'U',kw:['charge'],bc:[{k:'buffSelf',a:3,h:0,need:['격투'],ally:true}]}),
  P('hitmontop','카포에라',237,'격투',4,3,5,{r:'U',kw:['rage'],tr:[{on:'selfAttack',fx:[{k:'dmgRand',n:2,need:['격투'],ally:true}]}]}),
  P('hitmonchan','홍수몬',107,'격투',4,3,4,{r:'U',kw:['rage'],bc:[{k:'buffSelf',a:1,h:2,need:['격투'],ally:true}]}),
  P('tyrogue','배루키',236,'격투',2,1,2,{kw:['rage'],bc:[{k:'tutorType',type:'격투',disc:0}]}),
  P('teddiursa','깜지곰',216,'노말',1,1,3,{kw:['rage'],tr:[{on:'selfDamaged',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('ursaring','링곰',217,'노말',2,5,6,{from:'teddiursa',r:'E',core:true,kw:['rage'],tr:[{on:'enemyDeath',fx:[{k:'buffSelf',a:1,h:1}]}]}),
  // 에스퍼 — 예지
  P('abra','캐이시',63,'에스퍼',1,0,2,{bc:[{k:'draw',n:1}]}),
  P('kadabra','윤겔라',64,'에스퍼',2,4,4,{from:'abra',bc:[{k:'dmgRand',n:2}]}),
  P('alakazam','후딘',65,'에스퍼',3,6,5,{from:'kadabra',r:'E',bc:[{k:'draw',n:1}]}),
  P('alakazam_b','초련의 후딘',65,'에스퍼',4,5,6,{from:'kadabra',r:'E',core:true,tr:[{on:'draw',fx:[{k:'dmgRand',n:1}]}]}),
  P('mrmime','마임맨',122,'에스퍼',3,2,6,{r:'R',core:true,kw:['taunt'],tr:[{on:'turnEnd',handMax:3,fx:[{k:'draw',n:1,need:['에스퍼'],ally:true}]}]}),
  P('natu','네이티',177,'에스퍼',1,1,3,{tr:[{on:'skill',fx:[{k:'discount',n:1}]}]}),
  P('xatu','네이티오',178,'에스퍼',2,3,4,{from:'natu',bc:[{k:'discount',n:2}]}),
  P('espeon','에브이',196,'에스퍼',2,4,4,{from:'eevee',r:'R',handAtk:3}),
  P('lugia','루기아',249,'에스퍼',8,6,9,{r:'L',core:true,kw:['shield'],bc:[{k:'debuffAll',n:1}],tr:[{on:'turnEnd',fx:[{k:'draw',n:1}]}]}),
  P('mew','뮤',151,'에스퍼',5,5,5,{r:'L',kw:['shield'],bc:[{k:'draw',n:1}]}),
  P('mewtwo','뮤츠',150,'에스퍼',8,8,8,{r:'L',bc:[{k:'aoe',n:2}]}),
  P('slowpoke','야돈',79,'물',2,2,5,{tr:[{on:'skill',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('slowking','야도킹',199,'에스퍼',2,4,6,{from:'slowpoke',r:'E',core:true,bc:[{k:'draw',n:1}],tr:[{on:'turnEnd',fx:[{k:'discount',n:1}]}]}),
  P('unown','안농',201,'에스퍼',1,1,1,{dr:[{k:'draw',n:1}]}),
  P('wobbuffet','마자용',202,'에스퍼',3,0,6,{r:'R',kw:['taunt'],tr:[{on:'selfDamaged',fx:[{k:'dmgRand',n:1}]}]}),
  P('girafarig','키링키',203,'에스퍼',4,3,5,{r:'U',kw:['windfury']}),
  // 고스트 — 저주
  P('gastly','고오스',92,'고스트',1,3,3,{bc:[{k:'selfDmg',n:1}]}),
  P('haunter','고우스트',93,'고스트',2,6,6,{from:'gastly',bc:[{k:'selfDmg',n:2}],tr:[{on:'faceDamaged',fx:[{k:'dmgRand',n:1}]}]}),
  P('gengar','팬텀',94,'고스트',3,9,8,{from:'haunter',r:'E',bc:[{k:'dmgRand',n:3}]}),
  P('misdreavus','무우마',200,'고스트',2,3,5,{r:'R',core:true,tr:[{on:'allyDeath',type:'고스트',fx:[{k:'face',n:3}]}]}),
  P('gengar_b','국화의 팬텀',94,'고스트',4,6,6,{from:'haunter',r:'E',core:true,tr:[{on:'faceDamaged',fx:[{k:'dmgRand',n:2}]}]}),
  // 드래곤 — 대형
  P('dratini','미뇽',147,'드래곤',2,2,3,{tr:[{on:'skill',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('dragonair','신뇽',148,'드래곤',2,5,5,{from:'dratini',r:'E',core:true,kw:['shield'],tr:[{on:'turnEnd',fx:[{k:'discount',n:1,big:true}]}]}),
  P('kingdra','킹드라',230,'드래곤',3,7,7,{from:'seadra',r:'E',core:true,tr:[{on:'turnEnd',fx:[{k:'dmgRand',n:2}]}]}),
  P('dragonite','망나뇽',149,'드래곤',4,10,10,{from:'dragonair',r:'E',kw:['charge']}),
  // 대형 보강: 목호·이향 포켓몬과 용 기술 (1·2세대 드래곤 포켓몬은 이미 다 있음)
  P('lance_gyarados','목호의 갸라도스',130,'물',6,8,8,{r:'R',kw:['taunt'],bc:[{k:'aoe',n:2,need:['드래곤'],ally:true}]}),
  P('lance_aerodactyl','목호의 프테라',142,'바위',4,5,4,{r:'U',kw:['charge'],tr:[{on:'skill',fx:[{k:'buffSelf',a:1,h:1}]}]}),
  // 철벽 보강: 규리의 포켓몬
  P('jasmine_steelix','규리의 강철톤',208,'강철',4,4,8,{from:'onix',r:'E',core:true,kw:['taunt','tough'],tr:[{on:'turnEnd',fx:[{k:'armor',n:1}]}]}),
  P('jasmine_magneton','규리의 레어코일',82,'전기',3,2,5,{r:'R',kw:['tough'],bc:[{k:'buffType',types:['강철'],a:1,h:1}]}),
  // 비어 있던 1세대 35종 (타입 컨셉에 맞춰)
  // 물량(벌레)
  P('weedle','뿔충이',13,'벌레',1,1,2,{kw:['poison'],tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('kakuna','딱충이',14,'벌레',1,0,5,{from:'weedle',kw:['taunt'],bc:[{k:'summon',id:'weedle',n:1}]}),
  P('beedrill','독침붕',15,'벌레',2,5,5,{from:'kakuna',r:'R',kw:['windfury'],tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('venonat','콘팡',48,'벌레',1,1,3,{tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('venomoth','도나리',49,'벌레',2,3,4,{from:'venonat',r:'U',kw:['poison']}),
  // 맹독(독)
  P('nidoranf','니드런♀',29,'독',1,1,2,{tr:[{on:'allySummon',type:'독',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('nidorina','니드리나',30,'독',2,3,6,{from:'nidoranf',kw:['taunt']}),
  P('nidoqueen','니드퀸',31,'독',3,6,9,{from:'nidorina',r:'E',kw:['taunt'],bc:[{k:'buffType',types:['독'],a:1,h:1}]}),
  P('tentacool','왕눈해',72,'독',2,1,4,{kw:['poison']}),
  P('tentacruel','독파리',73,'독',2,4,6,{from:'tentacool',r:'R',kw:['poison'],tr:[{on:'turnEnd',fx:[{k:'debuffRand',n:1}]}]}),
  // 성장(풀)
  P('weepinbell','우츠동',70,'풀',2,4,4,{from:'bellsprout'}),
  P('victreebel','우츠보트',71,'풀',3,7,6,{from:'weepinbell',r:'R',bc:[{k:'dmgRand',n:2}]}),
  P('exeggcute','아라리',102,'풀',1,1,3,{tr:[{on:'skill',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  // 방어막(바위·땅)
  P('sandshrew','모래두지',27,'땅',1,1,3,{bc:[{k:'armor',n:1}]}),
  P('sandslash','고지',28,'땅',2,4,6,{from:'sandshrew',bc:[{k:'armor',n:2}]}),
  P('omanyte','암나이트',138,'바위',1,1,4),
  P('omastar','암스타',139,'바위',3,4,7,{from:'omanyte',r:'R',kw:['taunt'],bc:[{k:'armor',n:2}]}),
  P('kabuto','투구',140,'바위',2,2,4,{bc:[{k:'armor',n:1}]}),
  P('kabutops','투구푸스',141,'바위',3,5,4,{from:'kabuto',r:'R',kw:['charge'],tr:[{on:'selfAttack',fx:[{k:'armor',n:1}]}]}),
  // 근성(격투)
  P('poliwrath','강챙이',62,'격투',3,8,8,{from:'poliwhirl',r:'R',kw:['rage'],bc:[{k:'buffType',types:['격투'],a:1,h:0}]}),
  // 예지(에스퍼)
  P('slowbro','야도란',80,'에스퍼',2,4,7,{from:'slowpoke',r:'R',kw:['taunt'],bc:[{k:'draw',n:1}]}),
  P('drowzee','슬리프',96,'에스퍼',2,1,4,{bc:[{k:'freezeRand',n:1}]}),
  P('hypno','슬리퍼',97,'에스퍼',2,4,5,{from:'drowzee',r:'R',tr:[{on:'skill',fx:[{k:'freezeRand',n:1}]}]}),
  // 회복(물)
  P('krabby','크랩',98,'물',1,2,2),
  P('kingler','킹크랩',99,'물',2,6,4,{from:'krabby',r:'U'}),
  P('goldeen','콘치',118,'물',1,2,1),
  P('seaking','왕콘치',119,'물',2,4,5,{from:'goldeen'}),
  // 중립(노말·비행·페어리)
  P('spearow','깨비참',21,'비행',1,2,1),
  P('fearow','깨비드릴조',22,'비행',2,5,3,{from:'spearow',kw:['charge']}),
  P('doduo','두두',84,'비행',2,2,2,{kw:['charge']}),
  P('dodrio','두트리오',85,'비행',2,3,4,{from:'doduo',r:'U',kw:['windfury']}),
  P('farfetchd','파오리',83,'비행',2,3,3,{r:'U',kw:['charge']}),
  P('clefable','픽시',36,'페어리',3,4,7,{from:'clefairy',r:'R',kw:['taunt'],bc:[{k:'healFace',n:4}]}),
  P('wigglytuff','푸크린',40,'페어리',2,4,6,{from:'jigglypuff',r:'U',kw:['shield','taunt']}),
  P('lickitung','내루미',108,'노말',3,2,7,{r:'U',kw:['taunt']}),
];
/* 포켓몬 외 카드: kind — move 기술 · item 아이템 · supporter 서포터(한 턴 1장) · tool 포켓몬의 도구 · stadium 경기장
   target — enemy-any(상대 포켓몬·트레이너) · enemy-unit(상대 포켓몬) · ally-any(내 포켓몬·트레이너) · ally-unit(내 포켓몬) */
const T=(kind,id,name,art,cost,r,o)=>Object.assign({id,name,art,cost,r,kind,type:null,target:null,fx:[]},o);
const TRAINERS=[
  // 기술
  T('move','quickattack','전광석화','💨',1,'C',{type:'노말',target:'enemy-any',fx:[{k:'dmg',n:1},{k:'draw',n:1}]}),
  T('move','hyperbeam','파괴광선','💥',7,'E',{type:'노말',target:'enemy-any',fx:[{k:'dmg',n:8},{k:'recharge',n:2}]}),
  T('move','ember','불꽃세례','🔥',1,'C',{type:'불꽃',target:'enemy-any',fx:[{k:'dmg',n:2},{k:'face',n:1,need:['불꽃']}]}),
  T('move','flamethrower','화염방사','🔥',3,'U',{type:'불꽃',target:'enemy-any',fx:[{k:'dmg',n:4},{k:'face',n:1,need:['불꽃']}]}),
  T('move','fireblast','불대문자','☄️',5,'R',{type:'불꽃',target:'enemy-any',fx:[{k:'dmg',n:6},{k:'face',n:2,need:['불꽃']}]}),
  T('move','watergun','물대포','💧',2,'C',{type:'물',target:'enemy-any',fx:[{k:'dmg',n:2},{k:'freeze'},{k:'healFace',n:2,need:['물','얼음']}]}),
  T('move','icebeam','냉동빔','🧊',3,'U',{type:'얼음',target:'enemy-any',fx:[{k:'dmg',n:3},{k:'freeze'},{k:'draw',n:1,need:['물','얼음']}]}),
  T('move','raindance','비바라기','🌧️',2,'U',{type:'물',fx:[{k:'healAll',n:2},{k:'healFace',n:2},{k:'draw',n:1,need:['물']}]}),
  T('move','surf','파도타기','🏄',4,'R',{type:'물',fx:[{k:'aoe',n:2},{k:'healFace',n:3}]}),
  T('move','powdersnow','눈싸라기','❄️',1,'C',{type:'얼음',fx:[{k:'freezeRand',n:1},{k:'draw',n:1,need:['얼음']}]}),
  T('move','aurorabeam','오로라빔','🌈',2,'U',{type:'얼음',target:'enemy-unit',fx:[{k:'dmg',n:2},{k:'weaken',n:2,need:['얼음']}]}),
  T('move','blizzard','눈보라','🌨️',6,'E',{type:'얼음',fx:[{k:'aoe',n:2},{k:'freezeAll'}]}),
  T('move','vinewhip','덩굴채찍','🌿',1,'C',{type:'풀',target:'enemy-any',fx:[{k:'dmg',n:2},{k:'healFace',n:2,need:['풀']}]}),
  T('move','leechseed','씨뿌리기','🌱',2,'C',{type:'풀',target:'enemy-any',fx:[{k:'dmg',n:3},{k:'healFace',n:2}]}),
  T('move','growth','성장','🌳',2,'U',{fx:[{k:'ramp',n:1},{k:'draw',n:1,need:['풀']}]}),
  T('move','solarbeam','솔라빔','☀️',4,'R',{type:'풀',target:'enemy-any',fx:[{k:'dmg',n:5},{k:'healFace',n:3,need:['풀']}]}),
  T('move','thundershock','전기쇼크','⚡',2,'C',{type:'전기',target:'enemy-any',fx:[{k:'dmg',n:2},{k:'dmgRand',n:1,need:['전기']}]}),
  T('move','thunderbolt','10만볼트','⚡',3,'U',{type:'전기',target:'enemy-any',fx:[{k:'dmg',n:4},{k:'dmgRand',n:1,need:['전기']}]}),
  T('move','thunder','번개','🌩️',5,'E',{type:'전기',fx:[{k:'dmgRand',n:2},{k:'dmgRand',n:2},{k:'dmgRand',n:2},{k:'dmgRand',n:3,need:['전기']}]}),
  T('move','irondefense','철벽','🛡️',3,'U',{fx:[{k:'armor',n:5},{k:'draw',n:1}]}),
  T('move','earthquake','지진','🌋',5,'E',{type:'땅',fx:[{k:'aoe',n:2},{k:'armor',n:3,need:['바위','땅']}]}),
  T('move','crosschop','크로스촙','👊',2,'C',{type:'격투',target:'enemy-any',fx:[{k:'dmg',n:3},{k:'armor',n:2,need:['격투']}]}),
  T('move','bulkup','벌크업','💪',2,'U',{target:'ally-unit',fx:[{k:'buff',a:2,h:1,kw:'rage'}]}),
  T('move','sludgebomb','오물폭탄','🟣',4,'R',{type:'독',target:'enemy-unit',text:'상대 포켓몬 하나에게 독 타입 피해 3, 내 독 포켓몬이 있으면 쓰러뜨림',fx:[{k:'dmg',n:3},{k:'destroy',need:['독']}]}),
  T('move','psychic','사이코키네시스','🔮',3,'U',{type:'에스퍼',target:'enemy-any',fx:[{k:'dmg',n:4},{k:'draw',n:1,need:['에스퍼']}]}),
  T('move','shadowball','섀도볼','🌑',2,'U',{type:'고스트',target:'enemy-any',fx:[{k:'dmg',n:4},{k:'selfDmg',n:2},{k:'draw',n:1,need:['고스트']}]}),
  T('move','curse','저주','🕯️',1,'C',{fx:[{k:'selfDmg',n:2},{k:'draw',n:2}]}),
  T('move','thief','도둑질','🦹',1,'U',{type:'악',fx:[{k:'steal',n:1},{k:'discard',n:1,need:['악']}]}),
  T('move','feintattack','속여때리기','🌘',1,'C',{type:'악',target:'enemy-any',fx:[{k:'dmg',n:2}]}),
  T('move','crunch','깨물어부수기','🦷',3,'U',{type:'악',target:'enemy-unit',text:'상대 포켓몬 하나에게 악 타입 피해 3, 내 악 포켓몬이 있으면 공격 -2',fx:[{k:'dmg',n:3},{k:'weaken',n:2,need:['악']}]}),
  T('move','metalclaw','메탈크로우','🔩',1,'C',{type:'강철',target:'ally-unit',fx:[{k:'buff',a:2,h:0,kw:'tough'},{k:'armor',n:2,need:['강철']}]}),
  T('move','nightshade','나이트헤드','🌘',2,'U',{type:'고스트',target:'enemy-any',fx:[{k:'dmgByLost'}]}),
  T('move','outrage','역린','🐲',4,'R',{type:'드래곤',fx:[{k:'aoeAll',n:3}]}),
  // v20 작은 컨셉 보강
  T('move','confuseray','이상한빛','🌀',1,'C',{type:'고스트',target:'enemy-unit',fx:[{k:'weaken',n:2},{k:'draw',n:1,need:['고스트']}]}),
  T('move','lick','핥기','👅',1,'C',{type:'고스트',target:'enemy-unit',fx:[{k:'dmg',n:2},{k:'freeze',need:['고스트']}]}),
  T('move','destinybond','길동무','🔗',4,'R',{type:'고스트',target:'enemy-unit',fx:[{k:'dmg',n:3},{k:'destroy',need:['고스트']}]}),
  T('move','spite','원한','😤',1,'U',{type:'고스트',fx:[{k:'discard',n:1},{k:'selfDmg',n:1}]}),
  T('move','acid','용해액','🧪',1,'C',{type:'독',target:'enemy-unit',fx:[{k:'dmg',n:2},{k:'weaken',n:1,need:['독']}]}),
  T('move','bite','물기','🦷',1,'C',{type:'악',target:'enemy-unit',fx:[{k:'dmg',n:2},{k:'discard',n:1,need:['악']}]}),
  T('move','pursuit','따라가때리기','🏃',2,'U',{type:'악',target:'enemy-any',fx:[{k:'dmg',n:3},{k:'steal',n:1,need:['악']}]}),
  T('move','karatechop','태권당수','🥋',1,'C',{type:'격투',target:'enemy-unit',fx:[{k:'dmg',n:2},{k:'armor',n:1,need:['격투']}]}),
  T('move','dynamicpunch','폭발펀치','💥',4,'R',{type:'격투',target:'enemy-unit',fx:[{k:'dmg',n:5},{k:'freeze',need:['격투']}]}),
  T('move','pinmissile','바늘미사일','📍',2,'U',{type:'벌레',fx:[{k:'dmgRand',n:1},{k:'dmgRand',n:1,need:['벌레']}]}),
  T('move','gyroball','자이로볼','⚙️',3,'U',{type:'강철',target:'enemy-unit',fx:[{k:'dmg',n:3},{k:'armor',n:3,need:['강철']}]}),
  T('move','spikes','압정뿌리기','📌',2,'U',{type:'강철',fx:[{k:'aoe',n:1},{k:'armor',n:2,need:['강철']}]}),
  T('move','dragonbreath','용의숨결','🐉',2,'C',{type:'드래곤',target:'enemy-unit',fx:[{k:'dmg',n:2},{k:'freeze',need:['드래곤']}]}),
  T('move','twister','회오리','🌪️',3,'U',{type:'드래곤',fx:[{k:'aoe',n:1},{k:'draw',n:1,need:['드래곤']}]}),
  T('move','dragondance','용의춤','💫',1,'U',{type:'드래곤',target:'ally-unit',fx:[{k:'buff',a:2,h:0},{k:'discount',n:1,big:true,need:['드래곤']}]}),
  T('move','steelwing','강철날개','🪽',1,'C',{type:'강철',target:'ally-unit',fx:[{k:'buff',a:0,h:3,kw:'tough'}]}),
  T('move','irontail','아이언테일','🔨',3,'U',{type:'강철',target:'enemy-unit',fx:[{k:'dmg',n:3},{k:'weaken',n:2,need:['강철']}]}),
  // 아이템
  T('item','potion','상처약','potion',1,'C',{target:'ally-any',fx:[{k:'heal',n:4}]}),
  T('item','nevermeltice','녹지않는얼음','never-melt-ice',1,'U',{target:'ally-unit',fx:[{k:'buff',a:1,h:1,kw:'chill'}]}),
  T('item','magnet','자석','magnet',1,'U',{target:'ally-unit',fx:[{k:'buff',a:1,h:1,kw:'tough'}]}),
  T('item','cleansetag','순결의부적','cleanse-tag',1,'U',{fx:[{k:'healFace',n:4},{k:'draw',n:1,need:['고스트']}]}),
  T('item','metalpowder','메탈파우더','metal-powder',1,'U',{fx:[{k:'armor',n:2},{k:'draw',n:1,need:['강철']}]}),
  T('item','dragonscale','용의비늘','dragon-scale',2,'U',{target:'ally-unit',fx:[{k:'buff',a:1,h:2},{k:'discount',n:1,big:true,need:['드래곤']}]}),
  T('item','superpotion','좋은상처약','super-potion',2,'U',{target:'ally-unit',fx:[{k:'fullheal'}]}),
  T('item','pokeball','몬스터볼','poke-ball',1,'C',{fx:[{k:'tutor',n:1}]}),
  T('item','greatball','슈퍼볼','great-ball',3,'U',{fx:[{k:'tutor',n:2}]}),
  T('item','rarecandy','이상한사탕','rare-candy',2,'R',{target:'ally-unit',evo:true,fx:[{k:'buff',a:2,h:2}]}),
  T('item','revive','기력의조각','revive',2,'U',{fx:[{k:'revive'}]}),
  T('item','xattack','플러스파워','x-attack',1,'C',{target:'ally-unit',fx:[{k:'tmpAtk',n:3}]}),
  // 서포터 (한 턴에 1장)
  T('supporter','research','오박사의 연구','tr:oak',3,'U',{fx:[{k:'draw',n:2}]}),
  T('supporter','nurse','간호순','tr:nurse',3,'U',{fx:[{k:'healAll',n:3},{k:'healFace',n:3}]}),
  T('supporter','rocket','로켓단','tr:teamrocket',2,'U',{fx:[{k:'discard',n:1},{k:'draw',n:1}]}),
  T('supporter','brock','웅','tr:brock',2,'R',{target:'ally-unit',fx:[{k:'buff',a:1,h:2,kw:'taunt'},{k:'armor',n:2}]}),
  T('supporter','pryce','류옹','tr:pryce',3,'R',{fx:[{k:'buffType',types:['얼음'],a:1,h:2},{k:'freezeRand',n:1}]}),
  T('supporter','lorelei','칸나','tr:lorelei',3,'R',{fx:[{k:'tutorType',type:'얼음',disc:1},{k:'draw',n:1}]}),
  T('supporter','misty','이슬','tr:misty',3,'R',{fx:[{k:'draw',n:1},{k:'buffType',types:['물','얼음'],a:1,h:1}]}),
  T('supporter','surge','마티스','tr:ltsurge',3,'R',{type:'전기',fx:[{k:'dmgRand',n:2},{k:'dmgRand',n:2}]}),
  T('supporter','erika','민화','tr:erika',2,'R',{fx:[{k:'ramp',n:1},{k:'healAll',n:2}]}),
  T('supporter','koga','독수','tr:koga',2,'R',{fx:[{k:'buffType',types:['독'],a:1,h:0,kw:'poison'},{k:'draw',n:1}]}),
  T('supporter','sabrina','초련','tr:sabrina',3,'R',{fx:[{k:'draw',n:1},{k:'buffType',types:['에스퍼'],a:1,h:1}]}),
  T('supporter','blaine','강연','tr:blaine',3,'R',{fx:[{k:'buffType',types:['불꽃'],a:1,h:1},{k:'face',n:2}]}),
  T('supporter','giovanni','비주기','tr:giovanni',3,'R',{fx:[{k:'armor',n:3},{k:'buffAll',n:1}]}),
  T('supporter','jasmine','규리','tr:jasmine',3,'R',{fx:[{k:'buffType',types:['강철'],a:1,h:2},{k:'armor',n:1}]}),
  T('supporter','karen','카렌','tr:karen',3,'R',{fx:[{k:'buffType',types:['악'],a:2,h:0},{k:'discard',n:1}]}),
  T('supporter','morty','유빈','tr:morty',2,'R',{fx:[{k:'buffType',types:['고스트'],a:2,h:0},{k:'selfDmg',n:2}]}),
  T('supporter','clair','이향','tr:clair',2,'R',{fx:[{k:'tutorType',type:'드래곤',disc:2}]}),
  T('supporter','lance','목호','tr:lance',3,'R',{fx:[{k:'buffType',types:['드래곤'],a:1,h:1},{k:'discount',n:1,big:true}]}),
  T('supporter','chuck','사도','tr:chuck',2,'R',{fx:[{k:'buffType',types:['격투'],a:1,h:1},{k:'draw',n:1}]}),
  T('supporter','bugsy','호일','tr:bugsy',3,'R',{fx:[{k:'summon',id:'caterpie',n:1},{k:'draw',n:1}]}),
  T('supporter','mrfuji','후지노인','👴',3,'R',{fx:[{k:'healFace',n:5},{k:'buffType',types:['고스트'],a:1,h:1}]}),
  T('supporter','channeler','기도사','🙏',2,'U',{fx:[{k:'selfDmg',n:2},{k:'tutorType',type:'고스트',disc:1}]}),
  // 포켓몬의 도구 (포켓몬마다 1개)
  T('tool','focussash','기합의띠','focus-sash',1,'U',{target:'ally-unit',fx:[{k:'attach'}],tool:'쓰러질 만큼 피해를 받으면 한 번만 체력 1로 버틴다',short:'1번 버티기'}),
  T('tool','leftovers','먹다남은음식','leftovers',1,'R',{target:'ally-unit',fx:[{k:'attach'}],tool:'내 턴이 시작될 때마다 체력 2 회복',short:'턴 시작 회복 2'}),
  T('tool','choiceband','구애머리띠','choice-band',2,'U',{target:'ally-unit',fx:[{k:'attach'}],tool:'공격력 +2',short:'공격 +2'}),
  T('tool','rockyhelmet','울퉁불퉁멧','rocky-helmet',2,'R',{target:'ally-unit',fx:[{k:'attach'}],tool:'이 포켓몬을 공격한 포켓몬에게 피해 2',short:'반사 피해 2'}),
  // 경기장 (양쪽 모두에게 적용, 새 경기장이 나오면 바뀜)
  T('stadium','powerplant','무인발전소','🏭',2,'R',{fx:[{k:'stadium'}],types:['전기'],stadium:'모든 전기 포켓몬의 공격력 +1',short:'전기 공격 +1'}),
  T('stadium','garden','무지개시티 정원','🌷',2,'R',{fx:[{k:'stadium'}],types:['풀','벌레'],stadium:'턴이 시작될 때 그 턴 플레이어의 풀·벌레 포켓몬 체력 2 회복',short:'풀·벌레 턴마다 회복 2'}),
  T('stadium','pewter','회색시티 체육관','🏔️',2,'R',{fx:[{k:'stadium'}],types:['바위','땅'],stadium:'모든 바위·땅 포켓몬의 체력 +2',short:'바위·땅 체력 +2'}),
  T('stadium','tower','포켓몬타워','🕯️',1,'R',{fx:[{k:'stadium'}],types:['고스트'],stadium:'모든 고스트 포켓몬의 공격력 +1',short:'고스트 공격 +1'}),
  T('stadium','icepath','얼음샛길','🧊',2,'R',{fx:[{k:'stadium'}],types:['얼음'],stadium:'모든 얼음 포켓몬의 체력 +2',short:'얼음 체력 +2'}),
  T('stadium','dojo','격투도장','🥋',2,'R',{fx:[{k:'stadium'}],types:['격투'],stadium:'모든 격투 포켓몬의 공격력 +1',short:'격투 공격 +1'}),
  T('stadium','dragonsden','용의 굴','🐉',2,'R',{fx:[{k:'stadium'}],types:['드래곤'],stadium:'모든 드래곤 포켓몬의 공격력 +1',short:'드래곤 공격 +1'}),
  T('stadium','lighthouse','담청시티 등대','🗼',2,'R',{fx:[{k:'stadium'}],types:['강철'],stadium:'모든 강철 포켓몬의 체력 +2',short:'강철 체력 +2'}),
  T('stadium','hideout','로켓단 아지트','🏴',2,'R',{fx:[{k:'stadium'}],types:['악'],stadium:'모든 악 포켓몬의 공격력 +1',short:'악 공격 +1'}),
  T('stadium','nationalpark','자연공원','🌳',2,'R',{fx:[{k:'stadium'}],types:['벌레'],stadium:'모든 벌레 포켓몬의 체력 +1',short:'벌레 체력 +1'}),
  // 핵심 카드 — 아이템 · 도구
  T('item','firestone','불꽃의돌','fire-stone',1,'R',{core:true,target:'ally-unit',only:['불꽃'],fx:[{k:'buff',a:3,h:1,kw:'charge'}]}),
  T('item','waterstone','물의돌','water-stone',1,'R',{core:true,target:'enemy-unit',fx:[{k:'freeze'},{k:'draw',n:1}]}),
  T('item','leafstone','리프의돌','leaf-stone',3,'R',{core:true,target:'ally-unit',only:['풀','벌레'],fx:[{k:'ramp',n:1},{k:'buff',a:1,h:1}]}),
  T('item','thunderstone','천둥의돌','thunder-stone',2,'R',{core:true,type:'전기',fx:[{k:'dmgRand',n:1},{k:'dmgRand',n:1},{k:'dmgRand',n:1}]}),
  T('tool','muscleband','힘의머리띠','muscle-band',1,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'공격력 +1, 근성을 얻는다',short:'공격 +1·근성'}),
  T('tool','toxicorb','맹독구슬','toxic-orb',2,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'맹독을 얻는다',short:'맹독'}),
  T('tool','spelltag','저주의부적','spell-tag',1,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'이 포켓몬이 쓰러지면 상대 트레이너에게 피해 4',short:'기절 시 트레이너 -4'}),
  T('tool','dragonfang','용의이빨','dragon-fang',2,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'드래곤 포켓몬은 +2/+2, 다른 포켓몬은 +1/+1',short:'드래곤 +2/+2'}),
  T('tool','metalcoat','금속코트','metal-coat',1,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'강철몸을 얻고 체력 +2',short:'강철몸·체력 +2'}),
  T('tool','blackglasses','검은안경','black-glasses',1,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'잠복을 얻고 공격력 +1',short:'잠복·공격 +1'}),
  // 대전 전용
  T('item','coin','동전','🪙',0,'C',{fx:[{k:'coin'}],token:true}),
];
const CARDS={};[...POKEMON,...TRAINERS].forEach(c=>CARDS[c.id]=c);
const stageOf=c=>c.from?stageOf(CARDS[c.from])+1:0;
POKEMON.forEach(c=>{if(!c.r)c.r=['C','U','R'][stageOf(c)];c.stage=stageOf(c);});
/* 모험(스토리) 전용: 팩·골라 받기·가루 만들기로는 안 나오고 모험 보상으로만 */
const ADV_CARDS=[
  P('story_pikachu','지우의 피카츄',25,'전기',2,2,3,{r:'E',story:true,kw:['charge','rage']}),
  P('story_pidgeotto','지우의 피죤',17,'비행',3,3,4,{r:'E',story:true,kw:['charge'],bc:[{k:'dmgRand',n:1}]}),
  P('forest_butterfree','숲의 버터플',12,'벌레',2,4,6,{from:'metapod',r:'E',story:true,kw:['shield'],bc:[{k:'freezeRand',n:1}]}),
  // 퍼즐용 (도감에 없음)
  P('wild_beedrill','야생 독침붕',15,'벌레',2,3,2,{token:true,kw:['poison']}),
  P('flock_pidgeotto','우두머리 피죤',17,'비행',2,4,3,{token:true}),
  T('move','harden','단단해지기','🛡️',1,'C',{token:true,type:'노말',target:'ally-unit',fx:[{k:'buff',a:0,h:2},{k:'shieldUp'}]}),
  T('move','stringshot','실뿜기','🕸️',1,'C',{token:true,type:'벌레',target:'enemy-unit',fx:[{k:'freeze'}]}),
  T('move','sleeppowder','수면가루','💤',1,'C',{token:true,type:'풀',target:'enemy-unit',fx:[{k:'freeze'}]}),
  T('item','recall','돌아와!','poke-ball',0,'C',{token:true,target:'ally-unit',text:'내 포켓몬 하나를 내 손으로 되돌려요. 다시 내면 등장 효과도 다시 일어나요.',fx:[{k:'bounce'}]}),
  T('move','roar','울부짖기','📢',1,'C',{token:true,type:'노말',target:'enemy-unit',text:'상대 포켓몬 하나를 상대 손으로 되돌려요.',fx:[{k:'bounce'}]}),
  T('move','mimic','흉내내기','🪞',2,'U',{token:true,type:'노말',target:'any-unit',text:'아무 포켓몬 하나를 골라, 같은 포켓몬 1마리를 내 필드에 내요. (등장 효과는 없어요)',fx:[{k:'copyUnit'}]}),
  T('move','powertrick','파워트릭','🔄',1,'U',{token:true,type:'에스퍼',target:'any-unit',text:'아무 포켓몬 하나의 지금 공격력과 체력을 맞바꿔요. (체력이 0이 되면 쓰러져요)',fx:[{k:'swapStats'}]}),
  T('move','helpinghand','도우미','🤝',1,'C',{token:true,type:'노말',target:'any-unit',text:'아무 포켓몬 하나에게 공격력 +2. 상대 포켓몬에게도 쓸 수 있어요.',fx:[{k:'buff',a:2,h:0}]}),
  T('item','ether','PP에이드','🧃',0,'U',{token:true,fx:[{k:'refresh',n:2}]}),
  T('move','explosion','대폭발','💥',2,'U',{token:true,type:'노말',target:'ally-unit',text:'내 포켓몬 하나를 쓰러뜨리고, 그 공격력만큼 상대 포켓몬 모두에게 피해를 줘요.',fx:[{k:'explode'}]}),
  T('move','gust','바람일으키기','🌬️',2,'C',{token:true,type:'비행',target:'enemy-any',fx:[{k:'dmg',n:3}]}),
  // 배틀연구소용 기술 (v29): 평범하게 쓰면 손해가 되는 상황을 만드는 원작 기술들
  // 프롤로그(지우의 여행 시작) 퍼즐용
  P('ash_pikachu','지우의 피카츄',25,'전기',2,2,5,{token:true,kw:['charge','unruly','noball']}),
  P('flock_spearow','깨비참 떼',21,'비행',1,2,2,{token:true}),
  P('angry_fearow','성난 깨비드릴조',22,'비행',3,5,4,{token:true}),
  P('center_pikachu','센터의 피카츄',25,'전기',1,1,2,{token:true,kw:['charge']}),
  T('item','ep_rock','돌 던지기','🪨',0,'C',{token:true,target:'enemy-unit',text:'상대 포켓몬 하나에게 피해 1. 대신 화가 나서 공격력 +2.',fx:[{k:'dmg',n:1},{k:'buff',a:2,h:0}]}),
  T('supporter','ep_again','한 번 더!','✊',1,'C',{token:true,target:'ally-unit',text:'이미 공격한 내 포켓몬 하나가 이번 턴에 한 번 더 공격할 수 있어요.',fx:[{k:'reattack'}]}),
  T('move','ep_thunder','번개','⚡',1,'U',{token:true,type:'전기',req:{hurt:['ash_pikachu','story_pikachu']},text:'내 피카츄가 다쳤을 때만 쓸 수 있어요. 상대 포켓몬 모두에게 피카츄가 잃은 체력만큼 피해를 줘요.',fx:[{k:'lostAoe',from:['ash_pikachu','story_pikachu']}]}),
  T('item','ep_ball','몬스터볼','🔴',1,'C',{token:true,target:'enemy-unit',text:'상대 포켓몬 하나를 잡아요. 단, 체력이 2 이하일 때만 — 아니면 튕겨 나와요.',fx:[{k:'catch',n:2}]}),
  P('wild_pidgeotto','야생 피죤',17,'비행',3,3,6,{token:true,kw:['rage']}),
  T('item','ep_overcharge','과충전','🔌',1,'U',{token:true,target:'ally-unit',text:'내 포켓몬 하나에게 공격력 +2와 과충전(바위·땅에게도 공격이 통함). 대신 그 포켓몬이 피해 1.',fx:[{k:'buff',a:2,h:0,kw:'overcharge'},{k:'dmg',n:1}]}),
  T('item','ep_sprinkler','스프링클러','💦',1,'U',{token:true,text:'모든 포켓몬이 젖어요(전기 공격에 피해 +1, 바위·땅도 전기에 맞음). 내 포켓몬도 젖어요.',fx:[{k:'wetAll'}]}),
  P('kid_geodude','동생들의 꼬마돌',74,'바위',1,1,3,{token:true,kw:['taunt']}),
  P('brock_onix','웅의 롱스톤',95,'바위',4,3,8,{token:true}),
  T('supporter','ep_cover','감싸기','🧢',0,'C',{token:true,target:'ally-unit',text:'내 포켓몬 하나에게 감싸기: 그 포켓몬이 받는 피해를 내가(트레이너) 대신 받아요.',fx:[{k:'giveKw',kw:'cover'}]}),
  P('subdoll','대타 인형',137,'노말',0,0,2,{token:true,kw:['taunt']}),
  T('move','mv_counter','카운터','🥊',1,'U',{token:true,type:'격투',target:'any-unit',text:'아무 포켓몬 하나에게 카운터: 공격받아 피해를 입으면, 반격 대신 받은 피해의 2배를 돌려줘요.',fx:[{k:'giveKw',kw:'counter'}]}),
  T('move','mv_dbond','동귀어진','🔗',1,'U',{token:true,type:'고스트',target:'any-unit',text:'아무 포켓몬 하나에게 동귀어진: 싸우다 쓰러지면, 싸운 상대 포켓몬도 함께 쓰러져요.',fx:[{k:'giveKw',kw:'dbond'}]}),
  T('move','mv_rage','분노','😤',1,'C',{token:true,type:'노말',target:'any-unit',text:'아무 포켓몬 하나에게 근성: 피해를 받고 살아남을 때마다 공격력 +1.',fx:[{k:'giveKw',kw:'rage'}]}),
  T('move','mv_reversal','기사회생','🔥',1,'U',{token:true,type:'격투',target:'any-unit',text:'아무 포켓몬 하나의 공격력이 지금 잃은 체력만큼 올라요.',fx:[{k:'atkFromLost'}]}),
  T('move','mv_follow','주목 끌기','👋',1,'C',{token:true,type:'노말',target:'any-unit',text:'아무 포켓몬 하나에게 도발을 붙여요. 상대 포켓몬에게도 쓸 수 있어요.',fx:[{k:'giveKw',kw:'taunt'}]}),
  T('move','mv_substitute','대타출동','🧸',1,'U',{token:true,type:'노말',target:'ally-unit',text:'내 포켓몬 하나가 피해 2를 입고, 도발이 있는 대타 인형(0/2)을 내 필드에 내요.',fx:[{k:'dmg',n:2},{k:'summon',id:'subdoll',n:1}]}),
  // 3장 달맞이산
  P('moon_clefairy','달맞이산 삐삐',35,'페어리',1,1,3,{token:true}),
  P('moon_clefable','픽시',36,'페어리',2,3,6,{token:true,from:'moon_clefairy',kw:['taunt']}),
];
for(const c of ADV_CARDS){(c.kind==='pokemon'?POKEMON:TRAINERS).push(c);CARDS[c.id]=c;}
/* 모험 카드(story)는 모험 전용: 일반 도감·팩·덱·관장 덱에 나오지 않고, 모험 도감에서만 보이며 모험 보스전에서 내 덱에 자동으로 더해진다 */
const COLLECTIBLE=[...POKEMON,...TRAINERS].filter(c=>!c.token&&!c.story);
const STORY_CARDS=[...POKEMON,...TRAINERS].filter(c=>c.story);
/* 세대: 1 관동 · 2 성도 (포켓몬은 도감 번호로, 트레이너 카드는 2세대에 추가된 것만 표시) */
const GEN2_TRAINERS=['raindance','powdersnow','pryce','nevermeltice','icepath','magnet','destinybond','pursuit','dynamicpunch','spikes','lance','chuck','bugsy','dragonsden','lighthouse','nationalpark','cleansetag','dragonbreath','twister','dragondance','steelwing','irontail','metalpowder','dragonscale','thief','metalclaw','nightshade','outrage','jasmine','karen','morty','clair','metalcoat','blackglasses'];
const genOf=c=>c.kind==='pokemon'?(c.dex>151?2:1):(GEN2_TRAINERS.includes(c.id)?2:1);
const REGIONS={1:'관동',2:'성도'};
const KIND_NAME={pokemon:'포켓몬',move:'기술',item:'아이템',supporter:'서포터',tool:'포켓몬의 도구',stadium:'경기장'};
const KIND_COLOR={move:'#5f7fa8',item:'#3f8f5c',supporter:'#d9822b',tool:'#8a5fb8',stadium:'#1f8a84'};
const RARITY={C:{n:'일반',m:'◆'},U:{n:'고급',m:'◆◆'},R:{n:'희귀',m:'◆◆◆'},E:{n:'영웅',m:'★'},L:{n:'전설',m:'★★'}};
const RORDER='CUREL';
const KW={
  taunt:['도발','상대는 이 포켓몬부터 공격해야 해요.'],
  charge:['신속','낸 턴에 바로 공격할 수 있어요.'],
  shield:['튼튼함','처음 받는 피해 한 번을 무시해요.'],
  poison:['맹독','이 포켓몬과 싸워서 피해를 입은 포켓몬은 쓰러져요.'],
  rage:['근성','피해를 받고 살아남을 때마다 공격력 +1.'],
  chill:['냉기','이 포켓몬과 싸워서 피해를 입은 포켓몬은 얼어붙어요.'],
  stealth:['잠복','공격하기 전까지 상대의 공격·기술 대상이 되지 않아요. (무작위·전체 효과는 맞아요)'],
  tough:['강철몸','받는 피해가 1 줄어요. (최소 1)'],
  windfury:['연속공격','한 턴에 2번 공격할 수 있어요.'],
  counter:['카운터','공격받아 피해를 입으면, 반격 대신 받은 피해의 2배를 돌려줘요.'],
  dbond:['동귀어진','싸우다 쓰러지면, 싸운 상대 포켓몬도 함께 쓰러져요.'],
  wet:['젖음','물에 흠뻑 젖었어요. 전기 공격에 피해 +1, 바위·땅 포켓몬도 전기에 맞아요.'],
  overcharge:['과충전','전기가 넘쳐흘러요. 바위·땅 포켓몬에게도 이 포켓몬의 공격이 통해요.'],
  unruly:['제멋대로','공격할 대상을 고를 수 없어요. 늘 공격력이 가장 높은 상대 포켓몬을 공격해요. (같으면 왼쪽, 상대 포켓몬이 없으면 트레이너)'],
  noball:['몬스터볼 싫어','손으로 되돌릴 수 없어요.'],
  cover:['감싸기','이 포켓몬이 받는 피해를 트레이너가 대신 받아요.'],
};
const STATUS_HELP={
  freeze:['얼음','얼어붙은 포켓몬은 주인의 다음 턴에 공격할 수 없어요.'],
  armor:['방어막','트레이너가 받는 피해를 방어막이 먼저 막아 줘요.'],
  ramp:['마나 성장','최대 마나가 늘어나요. 늘어난 칸은 다음 턴부터 채워져요.'],
};

/* 카드 설명은 데이터에서 만든다 → 설명과 실제 효과가 어긋나지 않음 */
function effText(e,type){
  if(e.need)return `(내 ${e.ally?'다른 ':''}${e.need.join('·')} 포켓몬이 있으면) `+effText(Object.assign({},e,{need:null}),type);
  const t=type?`${type} 타입 `:'';
  switch(e.k){
    case 'dmg':return `${t}피해 ${e.n}`;
    case 'dmgRand':return `무작위 상대 포켓몬에게 ${t}피해 ${e.n}`;
    case 'face':return `상대 트레이너에게 피해 ${e.n}`;
    case 'aoe':return `상대 포켓몬 모두에게 ${t}피해 ${e.n}`;
    case 'heal':return `체력 ${e.n} 회복`;
    case 'fullheal':return '체력을 모두 회복';
    case 'healAll':return `내 포켓몬 모두 체력 ${e.n} 회복`;
    case 'healFace':return `내 트레이너 체력 ${e.n} 회복`;
    case 'draw':return `카드 ${e.n}장 뽑기`;
    case 'buff':return (e.a||e.h?`+${e.a}/+${e.h}`:'')+(e.kw?`${e.a||e.h?', ':''}${J.eul(KW[e.kw][0])} 얻음`:'');
    case 'buffAll':return e.h?`내 포켓몬 모두 +${e.n}/+${e.h}`:`내 다른 포켓몬 모두 공격력 +${e.n}`;
    case 'buffType':return `내 ${e.types.join('·')} 포켓몬 모두 `+(e.a||e.h?`+${e.a}/+${e.h}`:'')+(e.kw?`${e.a||e.h?', ':''}${J.eul(KW[e.kw][0])} 얻음`:'');
    case 'selfKw':return `이 포켓몬이 ${J.eul(KW[e.kw][0])} 얻음`;
    case 'tmpAtk':return `이번 턴 동안 공격력 +${e.n}`;
    case 'tutor':return `덱에서 포켓몬 카드 ${e.n}장을 손으로`;
    case 'revive':return '이번 대전에서 쓰러진 내 포켓몬 1장을 손으로 되돌림';
    case 'discard':return `상대 손패를 무작위로 ${e.n}장 버림`;
    case 'coin':return '이번 턴에만 마나 +1';
    case 'armor':return `내 트레이너 방어막 +${e.n}`;
    case 'ramp':return `최대 마나 +${e.n}`;
    case 'freeze':return '얼림';
    case 'shieldUp':return '튼튼함(처음 받는 피해 무시) 얻음';
    case 'giveKw':return `${J.eul(KW[e.kw][0])} 얻음`;case 'atkFromLost':return '잃은 체력만큼 공격력 +';
    case 'bounce':return '포켓몬 하나를 주인의 손으로 되돌림 (다시 내면 등장 효과도 다시)';case 'copyUnit':return '그 포켓몬과 같은 포켓몬 1마리를 내 필드에 냄';
    case 'reattack':return '이미 공격한 포켓몬이 한 번 더 공격';case 'wetAll':return '모든 포켓몬이 젖음';case 'catch':return `체력 ${e.n} 이하인 상대 포켓몬 잡기`;case 'lostAoe':return '상대 포켓몬 모두에게 피카츄가 잃은 체력만큼 피해';
    case 'swapStats':return '공격력과 체력을 맞바꿈';case 'refresh':return `이번 턴 마나 +${e.n}`;case 'explode':return '내 포켓몬 하나를 쓰러뜨리고, 그 공격력만큼 상대 포켓몬 모두에게 피해';
    case 'freezeRand':return `무작위 상대 포켓몬 ${e.n}마리를 얼림`;
    case 'freezeAll':return '상대 포켓몬 모두 얼림';
    case 'summon':return `${CARDS[e.id].name} ${e.n}마리 불러내기`;
    case 'selfDmg':return `내 트레이너에게 피해 ${e.n}`;
    case 'destroy':return '쓰러뜨림';
    case 'buffSelf':return `이 포켓몬 +${e.a}/+${e.h}`;
    case 'atkFromArmor':return '내 방어막 수치만큼 이 포켓몬 공격력 +';
    case 'transformRand':return '무작위 상대 포켓몬으로 변신 (공격·체력·능력 복사)';
    case 'faceCount':return `상대 트레이너에게 피해 (내 ${e.type} 포켓몬 수만큼)`;
    case 'grantCharge':return `내 다른 ${e.type} 포켓몬 모두 신속을 얻고 공격력 +${e.n}`;
    case 'reviveSelf':return '이 카드를 내 손으로 되돌림';
    case 'shatterFrozen':return '얼어 있는 상대 포켓몬 모두 쓰러뜨림';
    case 'fullHealAll':return `내 포켓몬 모두 체력을 모두 회복, 내 트레이너 체력 ${e.n} 회복`;
    case 'atkFromMana':return '내 최대 마나의 절반만큼 이 포켓몬 공격력 +';
    case 'atkFromCount':return `내 다른 ${e.type} 포켓몬 수만큼 이 포켓몬 공격력 +`;
    case 'dmgRandCount':return `무작위 상대 포켓몬에게 피해 ${e.n}을 내 ${e.type} 포켓몬 수만큼`;
    case 'sandstorm':return `바위·땅·강철이 아닌 다른 모든 포켓몬에게 피해 ${e.n} (내 포켓몬 포함)`;
    case 'aoeAll':return `모든 포켓몬에게 ${t}피해 ${e.n} (내 포켓몬 포함)`;
    case 'debuffRand':return `무작위 상대 포켓몬 공격력 -${e.n}`;
    case 'debuffAll':return `상대 포켓몬 모두 공격력 -${e.n}`;
    case 'steal':return `상대 덱 맨 위 카드 ${e.n}장을 내 손으로 훔침`;
    case 'discount':return e.big?`내 손패에서 가장 비싼 카드 비용 -${e.n}`:`내 손패 무작위 카드 1장 비용 -${e.n}`;
    case 'stealthSelf':return '이 포켓몬이 다시 잠복';
    case 'tutorType':return `덱에서 ${e.type} 포켓몬 1장을 손으로`+(e.disc?`, 그 카드 비용 -${e.disc}`:'');
    case 'dmgByLost':return `${t}피해 (내 트레이너가 잃은 체력 ÷ 4)`;
    case 'recharge':return `다음 내 턴 마나 -${e.n} (재충전)`;
    case 'tmpSelf':return `이 포켓몬 이번 턴 공격 +${e.n}`;
    case 'randomCard':return `무작위 ${e.kind?KIND_NAME[e.kind]+' ':''}카드 ${e.n||1}장을 손으로`;
  }
  return '';
}
const TR_TEXT={allySummon:t=>`내 ${t.type?t.type+' ':''}포켓몬을 낼 때마다`,playTrainer:()=>'내가 기술 카드를 쓸 때마다',enemyFrozen:()=>'상대 포켓몬이 얼 때마다',
  ramp:()=>'내 최대 마나가 늘어날 때마다',enemyDeath:()=>'상대 포켓몬이 쓰러질 때마다',allyDeath:t=>`내 다른 ${t.type?t.type+' ':''}포켓몬이 쓰러질 때마다`,allyDamaged:t=>`내 ${t.type?t.type+' ':''}포켓몬이 피해를 받을 때마다`,skill:()=>'내가 트레이너 기술을 쓸 때마다',
  selfDamaged:()=>'피해를 받고 살아남을 때마다',faceDamaged:()=>'내 트레이너가 피해를 받을 때마다',draw:()=>'내가 카드를 뽑을 때마다',healed:()=>'내 트레이너나 포켓몬이 회복 효과를 받을 때 (턴마다 1번, 체력이 가득해도)',
  turnEnd:t=>`내 턴이 끝날 때${t.handMax?` 손패가 ${t.handMax}장 이하면`:''}`,turnStart:()=>'내 턴이 시작될 때',selfAttack:()=>'공격할 때마다'};
/* 효과 목록 글: 같은 시너지 조건이 이어지면 조건을 한 번만 쓴다 */
const needKey=e=>e.need?(e.ally?'+':'')+e.need.join('·'):'';
function listText(list){
  const out=[];let prev=null;
  for(const e of list){const k=needKey(e);const body=effText(e.need?Object.assign({},e,{need:null}):e);
    if(k&&k===prev)out[out.length-1]+=', '+body;else out.push(k?effText(e):body);prev=k||null;}
  return out.join(', ');
}
const trText=t=>TR_TEXT[t.on](t)+': '+listText(t.fx);
const TARGET_TEXT={'enemy-any':'상대 포켓몬이나 트레이너 하나에게','enemy-unit':'상대 포켓몬 하나를','ally-any':'내 포켓몬이나 트레이너 하나의','ally-unit':'내 포켓몬 하나에게'};
function cardText(c){
  if(c.kind==='pokemon'){
    const out=[];
    if(c.from)out.push(`진화: 내 ${CARDS[c.from].name} 위에 낸다`);
    for(const k of c.kw)out.push(KW[k][0]);
    if(c.bc)out.push('등장: '+listText(c.bc));
    if(c.dr)out.push('기절 시: '+listText(c.dr));
    if(c.tr)for(const t of c.tr)out.push(trText(t));
    if(c.handAtk)out.push(`손패가 6장 이상이면 공격력 +${c.handAtk}`);
    return out.join(' · ');
  }
  if(c.text)return c.text;
  if(c.kind==='tool')return '내 포켓몬 하나에게 붙인다: '+c.tool;
  if(c.kind==='stadium')return c.stadium;
  const pre=c.target?(c.only?TARGET_TEXT[c.target].replace('내 포켓몬',`내 ${c.only.join('·')} 포켓몬`):c.evo?TARGET_TEXT[c.target].replace('내 포켓몬','진화한 내 포켓몬'):TARGET_TEXT[c.target])+' ':'';
  const typed=e=>['dmg','aoe','dmgRand','aoeAll','dmgByLost'].includes(e.k)?c.type:null;
  // 같은 효과가 이어지면 "(2번)"처럼 묶는다
  const parts=[];
  for(const e of c.fx){const s=effText(e,typed(e));const last=parts[parts.length-1];if(last&&last.s===s)last.n++;else parts.push({s,n:1});}
  return pre+parts.map(p=>p.s+(p.n>1?` (${p.n}번)`:'')).join(', ');
}
/* 카드 앞면에 들어갈 짧은 설명: 핵심만 */
function effShort(e){
  if(e.need)return `[${e.need[0]}] `+effShort(Object.assign({},e,{need:null}));
  switch(e.k){
    case 'recharge':return `다음 턴 마나 -${e.n}`;
    case 'tmpSelf':return `이번 턴 공격+${e.n}`;
    case 'dmg':return `피해 ${e.n}`;case 'dmgRand':return `랜덤 -${e.n}`;case 'face':return `적 트레이너 -${e.n}`;case 'aoe':return `적 전체 -${e.n}`;
    case 'heal':return `회복 ${e.n}`;case 'fullheal':return '완전 회복';case 'healAll':return `아군 회복 ${e.n}`;case 'healFace':return `트레이너 +${e.n}`;
    case 'draw':return `드로우 ${e.n}`;case 'buff':return (e.a||e.h?`+${e.a}/+${e.h}`:'')+(e.kw?(e.a||e.h?'·':'')+KW[e.kw][0]:'');
    case 'buffAll':return e.h?`아군 +${e.n}/+${e.h}`:`아군 공격+${e.n}`;case 'buffType':return `${e.types.join('·')} `+(e.a||e.h?`+${e.a}/+${e.h}`:'')+(e.kw?(e.a||e.h?'·':'')+KW[e.kw][0]:'');case 'selfKw':return KW[e.kw][0];case 'tmpAtk':return `이번 턴 공격 +${e.n}`;
    case 'tutor':return `포켓몬 서치 ${e.n}`;case 'revive':return '기절한 포켓몬 회수';case 'discard':return `상대 손패 -${e.n}`;case 'coin':return '마나 +1';
    case 'wetAll':return '모두 젖음';case 'catch':return '잡기';case 'armor':return `방어막 +${e.n}`;case 'ramp':return `최대 마나 +${e.n}`;case 'bounce':return '손으로';case 'copyUnit':return '복사';case 'swapStats':return '공↔체';case 'reattack':return '한 번 더';case 'lostAoe':return '적 전체 -잃은 체력';case 'refresh':return `마나+${e.n}`;case 'explode':return '대폭발';case 'shieldUp':return '튼튼함';case 'giveKw':return KW[e.kw][0];case 'atkFromLost':return '기사회생';case 'freeze':return '얼림';case 'freezeRand':return `랜덤 ${e.n}마리 얼림`;case 'freezeAll':return '적 전체 얼림';
    case 'summon':return `${CARDS[e.id].name} ${e.n} 소환`;case 'selfDmg':return `내 트레이너 -${e.n}`;case 'destroy':return '처치';case 'buffSelf':return `자신 +${e.a}/+${e.h}`;
    case 'atkFromArmor':return '방어막만큼 공격+';case 'transformRand':return '랜덤 변신';case 'attach':return '';case 'stadium':return '';
    case 'faceCount':return `트레이너 -${e.type} 수`;case 'grantCharge':return `${e.type} 신속·+${e.n}`;case 'reviveSelf':return '손으로 부활';case 'shatterFrozen':return '언 적 처치';
    case 'fullHealAll':return `전체 완전 회복·+${e.n}`;case 'atkFromMana':return '공격+마나÷2';case 'atkFromCount':return `공격+${e.type} 수`;case 'dmgRandCount':return `랜덤 ${e.n}×${e.type} 수`;
    case 'sandstorm':return `모래바람 ${e.n}`;case 'aoeAll':return `양쪽 전체 -${e.n}`;case 'debuffRand':return `랜덤 적 공격 -${e.n}`;case 'debuffAll':return `적 공격 -${e.n}`;
    case 'steal':return `덱 훔치기 ${e.n}`;case 'discount':return e.big?`가장 비싼 손패 -${e.n}`:`손패 비용 -${e.n}`;case 'stealthSelf':return '다시 잠복';case 'tutorType':return `${e.type} 서치`+(e.disc?`·-${e.disc}`:'');case 'dmgByLost':return '잃은 체력÷4 피해';case 'randomCard':return `랜덤 ${e.kind?KIND_NAME[e.kind]+' ':'카드 '}+${e.n||1}`;
  }
  return '';
}
const TR_SHORT={allySummon:t=>`${t.type||'아군'} 등장 시`,playTrainer:()=>'기술 쓸 때',enemyFrozen:()=>'적이 얼면',ramp:()=>'마나 성장 시',enemyDeath:()=>'적 기절 시',allyDeath:t=>`${t.type||'아군'} 기절 시`,
  allyDamaged:t=>`${t.type||'아군'} 피격 시`,skill:()=>'기술 쓸 때',selfDamaged:()=>'맞고 버티면',faceDamaged:()=>'내 트레이너 피격 시',draw:()=>'드로우 시',healed:()=>'회복 시',turnEnd:t=>t.handMax?`턴 끝 손패${t.handMax}↓`:'턴 끝',turnStart:()=>'턴 시작',selfAttack:()=>'공격 시'};
const shortList=list=>{const parts=[];let prev=null;for(const e of list){const k=needKey(e);let s=effShort(k?Object.assign({},e,{need:null}):e);if(!s)continue;if(k&&k===prev){parts[parts.length-1].s+='·'+s;continue;}if(k)s=`[${e.need[0]}] `+s;prev=k||null;const last=parts[parts.length-1];if(last&&last.s===s)last.n++;else parts.push({s,n:1});}return parts.map(p=>p.s+(p.n>1?`×${p.n}`:'')).join(', ');};
function cardShort(c){
  if(c.kind==='pokemon'){
    const out=[];
    if(c.kw.length)out.push(c.kw.map(k=>KW[k][0]).join('·'));
    if(c.bc)out.push('등장 '+shortList(c.bc));
    if(c.dr)out.push('기절 '+shortList(c.dr));
    if(c.tr)for(const t of c.tr)out.push(`${TR_SHORT[t.on](t)} ${shortList(t.fx)}`);
    if(c.handAtk)out.push(`손패6↑ 공격+${c.handAtk}`);
    return out.join(' · ');
  }
  if(c.kind==='tool'||c.kind==='stadium')return c.short||'';
  return (c.evo?'진화 포켓몬 ':'')+shortList(c.fx);
}
const maxCopies=id=>CARDS[id].r==='L'?1:2;
// 마나 곡선용 비용: 진화 카드는 진화 전 포켓몬 비용을 더한다 (실제로 필드에 나오는 시점)
const effCost=c=>c.from?effCost(CARDS[c.from])+c.cost:c.cost;

