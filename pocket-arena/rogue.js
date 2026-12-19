/* ============================================================
   포켓몬 로드 (로그라이크) 데이터 — 주인공은 포켓몬 한 마리, 카드는 그 포켓몬의 "기술"
   기술 카드: {id, name, type, cost, kind:'atk'|'def'|'skill'|'power', r:'C'|'U'|'R', target:'foe'|'all'|'self', fx:[...], up:{...강화 시 바뀌는 값}, exhaust}
   효과(fx): dmg n(hits) · block n · draw n · energy n · heal n · foe:{weak,vuln,poison,burn} · self:{atk,def,...}
             blockToDmg(막기만큼 피해) · poisonX(독 배로) · lifesteal(준 피해만큼 회복)
   상태: 공격↑(atk) 피해 +n · 방어↑(def) 막기 +n · 약화(weak) 주는 피해 ×0.75 · 취약(vuln) 받는 피해 ×1.5 · 손상(frail) 막기 ×0.75 (모두 턴 수)
         독(poison) 내 턴 시작에 n 피해 후 1 줄어듦 · 화상(burn) 턴 끝에 2 피해, n턴 · 씨뿌리기(seed) 턴 끝에 n 빨아들임
   ============================================================ */
const RG_CARDS=[
  // ---- 노말 (모두 배울 수 있음)
  {id:'tackle',name:'몸통박치기',type:'노말',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:6}],up:{fx:[{k:'dmg',n:9}]}},
  {id:'scratch',name:'할퀴기',type:'노말',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:6}],up:{fx:[{k:'dmg',n:9}]}},
  {id:'vineswing',name:'리프블레이드',type:'풀',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:6}],up:{fx:[{k:'dmg',n:9}]}},
  {id:'curl',name:'웅크리기',type:'노말',cost:1,kind:'def',r:'S',target:'self',fx:[{k:'block',n:5}],up:{fx:[{k:'block',n:8}]}},
  {id:'quickatk',name:'전광석화',type:'노말',cost:0,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:5}],up:{fx:[{k:'dmg',n:8}]}},
  {id:'growl',name:'울음소리',type:'노말',cost:1,kind:'skill',r:'C',target:'all',fx:[{k:'foe',weak:2}],up:{fx:[{k:'foe',weak:3}],cost:0}},
  {id:'leer',name:'째려보기',type:'노말',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',vuln:2},{k:'draw',n:1}],up:{fx:[{k:'foe',vuln:3},{k:'draw',n:1}]}},
  {id:'doubleedge',name:'이판사판태클',type:'노말',cost:2,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:16},{k:'recoil',n:3}],up:{fx:[{k:'dmg',n:21},{k:'recoil',n:3}]}},
  {id:'protect',name:'방어',type:'노말',cost:2,kind:'def',r:'U',target:'self',fx:[{k:'block',n:14}],up:{fx:[{k:'block',n:19}]}},
  {id:'swordsdance',name:'칼춤',type:'노말',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',atk:2}],up:{fx:[{k:'self',atk:3}]}},
  {id:'harden',name:'단단해지기',type:'노말',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',def:2}],up:{fx:[{k:'self',def:3}]}},
  {id:'shelter',name:'셸터',type:'물',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',def:2},{k:'stance',s:'shell'}],up:{fx:[{k:'self',def:3},{k:'stance',s:'shell'}]}},
  {id:'bodyslam',name:'누르기',type:'노말',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'blockToDmg'}],up:{cost:0}},
  {id:'recover',name:'HP회복',type:'노말',cost:2,kind:'skill',r:'R',target:'self',exhaust:true,fx:[{k:'heal',n:12}],up:{fx:[{k:'heal',n:18}]}},
  {id:'hyperbeam',name:'파괴광선',type:'노말',cost:3,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:30},{k:'tired'}],up:{fx:[{k:'dmg',n:38},{k:'tired'}]}},
  {id:'focus',name:'기합모으기',type:'노말',cost:1,kind:'skill',r:'U',target:'self',fx:[{k:'energyNext',n:2}],up:{cost:0}},
  {id:'swift',name:'스피드스타',type:'노말',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmg',n:5}],up:{fx:[{k:'dmg',n:8}]}},
  // ---- 불꽃 (파이리 · 열기): 화상 퍼뜨리기 / 열기 폭발 / 맹화
  {id:'ember',name:'불꽃세례',type:'불꽃',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:7},{k:'foe',burn:2}],up:{fx:[{k:'dmg',n:10},{k:'foe',burn:3}]}},
  {id:'flarecharge',name:'불씨 모으기',type:'불꽃',cost:0,kind:'skill',r:'S',target:'self',fx:[{k:'heat',n:2},{k:'block',n:3}],up:{fx:[{k:'heat',n:3},{k:'block',n:4}]}},
  {id:'flamewheel',name:'화염자동차',type:'불꽃',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:7},{k:'block',n:3}],up:{fx:[{k:'dmg',n:11},{k:'block',n:4}]}},
  {id:'willowisp',name:'도깨비불',type:'불꽃',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',burn:3},{k:'foe',weak:1}],up:{fx:[{k:'foe',burn:5},{k:'foe',weak:1}]}},
  {id:'firespin',name:'회오리불꽃',type:'불꽃',cost:1,kind:'skill',r:'C',target:'all',fx:[{k:'foe',burn:2}],up:{fx:[{k:'foe',burn:3}]}},
  {id:'firefang',name:'불꽃엄니',type:'불꽃',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmgBurn',n:8,bonus:5}],up:{fx:[{k:'dmgBurn',n:11,bonus:6}]}},
  {id:'smokescreen',name:'연막',type:'노말',cost:0,kind:'skill',r:'C',target:'all',fx:[{k:'foe',weak:1}],up:{fx:[{k:'foe',weak:2}]}},
  {id:'flamethrower',name:'화염방사',type:'불꽃',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:18},{k:'foe',burn:2}],up:{fx:[{k:'dmg',n:24},{k:'foe',burn:3}]}},
  {id:'heatwave',name:'열풍',type:'불꽃',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'dmg',n:11},{k:'foe',burn:2}],up:{fx:[{k:'dmg',n:15},{k:'foe',burn:2}]}},
  {id:'sunnyday',name:'쾌청',type:'불꽃',cost:1,kind:'skill',r:'U',target:'self',fx:[{k:'self',sun:5}],up:{cost:0}},
  {id:'overheat',name:'오버히트',type:'불꽃',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'heatBlast',n:8,per:3}],up:{fx:[{k:'heatBlast',n:11,per:4}]}},
  {id:'inferno',name:'연옥',type:'불꽃',cost:2,kind:'skill',r:'R',target:'all',exhaust:true,fx:[{k:'burnX',n:2}],up:{cost:1}},
  {id:'blazeup',name:'맹화 각성',type:'불꽃',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'blazeUp'},{k:'self',atk:1}],up:{cost:1}},
  {id:'flareblitz',name:'플레어드라이브',type:'불꽃',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:25},{k:'recoil',n:5}],up:{fx:[{k:'dmg',n:34},{k:'recoil',n:5}]}},
  // ---- 물 (꼬부기 · 자세): 철벽 껍질 / 자세 전환 / 물살 연타
  {id:'watergun',name:'물대포',type:'물',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:7}],up:{fx:[{k:'dmg',n:10}]}},
  {id:'withdraw',name:'껍질에숨기',type:'물',cost:1,kind:'def',r:'S',target:'self',fx:[{k:'block',n:6},{k:'stance',s:'shell'}],up:{fx:[{k:'block',n:9},{k:'stance',s:'shell'}]}},
  {id:'surgestance',name:'물살 가르기',type:'물',cost:1,kind:'skill',r:'S',target:'self',fx:[{k:'stance',s:'surge'},{k:'draw',n:1}],up:{cost:0}},
  {id:'bubble',name:'거품',type:'물',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmg',n:4},{k:'foe',weak:1}],up:{fx:[{k:'dmg',n:6},{k:'foe',weak:1}]}},
  {id:'aquajet',name:'아쿠아제트',type:'물',cost:0,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:3},{k:'draw',n:1}],up:{fx:[{k:'dmg',n:5},{k:'draw',n:1}]}},
  {id:'watershuriken',name:'물수리검',type:'물',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:2,hits:3}],up:{fx:[{k:'dmg',n:3,hits:3}]}},
  {id:'riptide',name:'소용돌이',type:'물',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmgStance',n:6,shellBlock:6}],up:{fx:[{k:'dmgStance',n:8,shellBlock:8}]}},
  {id:'rapidspin',name:'고속스핀',type:'노말',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:3,hits:2},{k:'cleanse'}],up:{fx:[{k:'dmg',n:4,hits:2},{k:'cleanse'}]}},
  {id:'aquaring',name:'아쿠아링',type:'물',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',regen:1}],up:{fx:[{k:'self',regen:2}]}},
  {id:'shellmaster',name:'껍질 달인',type:'물',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',switchBlock:4}],up:{fx:[{k:'self',switchBlock:6}]}},
  {id:'surf',name:'파도타기',type:'물',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'dmg',n:10}],up:{fx:[{k:'dmg',n:14}]}},
  {id:'irondefense',name:'철벽',type:'강철',cost:2,kind:'def',r:'U',target:'self',fx:[{k:'block',n:12},{k:'stance',s:'shell'}],up:{fx:[{k:'block',n:16},{k:'stance',s:'shell'}]}},
  {id:'wavecrash',name:'웨이브태클',type:'물',cost:1,kind:'power',r:'R',target:'self',fx:[{k:'self',switchDmg:6}],up:{fx:[{k:'self',switchDmg:8}]}},
  {id:'hydropump',name:'하이드로펌프',type:'물',cost:3,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:26}],up:{fx:[{k:'dmg',n:34}]}},
  {id:'shellsmash',name:'껍질깨기',type:'노말',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',atk:2,frail:2},{k:'stance',s:'surge'}],up:{fx:[{k:'self',atk:3,frail:2},{k:'stance',s:'surge'}]}},
  // ---- 풀 (이상해씨 · 씨앗 정원): 독 정원 / 생명 정원 / 가시·개화
  {id:'vinewhip',name:'덩굴채찍',type:'풀',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:3,hits:2}],up:{fx:[{k:'dmg',n:4,hits:2}]}},
  {id:'plantpoison',name:'독씨앗 심기',type:'독',cost:1,kind:'skill',r:'S',target:'self',fx:[{k:'plant',s:'poison'},{k:'block',n:3}],up:{fx:[{k:'plant',s:'poison'},{k:'block',n:6}]}},
  {id:'plantthorn',name:'가시씨앗 심기',type:'풀',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'plant',s:'thorn'},{k:'dmg',n:4}],up:{fx:[{k:'plant',s:'thorn'},{k:'dmg',n:6}]}},
  {id:'plantlife',name:'생명씨앗 심기',type:'풀',cost:1,kind:'skill',r:'C',target:'self',fx:[{k:'plant',s:'life'},{k:'draw',n:1}],up:{fx:[{k:'plant',s:'life'},{k:'draw',n:2}]}},
  {id:'leechseed',name:'씨뿌리기',type:'풀',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',seed:3}],up:{fx:[{k:'foe',seed:4}]}},
  {id:'razorleaf',name:'잎날가르기',type:'풀',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmg',n:4}],up:{fx:[{k:'dmg',n:7}]}},
  {id:'poisonpowder',name:'독가루',type:'독',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',poison:5}],up:{fx:[{k:'foe',poison:7}]}},
  {id:'megadrain',name:'메가드레인',type:'풀',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:5},{k:'lifesteal'}],up:{fx:[{k:'dmg',n:8},{k:'lifesteal'}]}},
  {id:'bloom',name:'개화',type:'풀',cost:0,kind:'skill',r:'U',target:'self',fx:[{k:'bloom'}],up:{fx:[{k:'bloom'},{k:'draw',n:1}]}},
  {id:'pot',name:'화분 늘리기',type:'풀',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'slots',n:1}],up:{cost:0}},
  {id:'sleeppowder',name:'수면가루',type:'풀',cost:1,kind:'skill',r:'U',target:'foe',exhaust:true,fx:[{k:'foe',sleep:1}],up:{exhaust:false}},
  {id:'toxic',name:'맹독',type:'독',cost:1,kind:'skill',r:'U',target:'foe',exhaust:true,fx:[{k:'poisonX',n:2}],up:{cost:0}},
  {id:'synthesis',name:'광합성',type:'풀',cost:2,kind:'skill',r:'U',target:'self',exhaust:true,fx:[{k:'plant',s:'life'},{k:'plant',s:'life'}],up:{cost:1}},
  {id:'seedbomb',name:'씨폭탄',type:'풀',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmgPerSeed',n:7}],up:{fx:[{k:'dmgPerSeed',n:9}]}},
  {id:'solarbeam',name:'솔라빔',type:'풀',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:20}],up:{fx:[{k:'dmg',n:27}]}},
  {id:'growth',name:'성장',type:'노말',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'growth',atk:1,def:1}],up:{cost:1}},
  // ---- v1.5 희귀도별 추가 (희귀일수록 판을 바꾸는 효과)
  {id:'workup',name:'분발',type:'노말',cost:0,kind:'skill',r:'C',target:'self',fx:[{k:'self',tempAtk:2},{k:'draw',n:1}],up:{fx:[{k:'self',tempAtk:3},{k:'draw',n:1}]}},
  {id:'endure',name:'버티기',type:'노말',cost:1,kind:'skill',r:'U',target:'self',exhaust:true,fx:[{k:'endure'},{k:'block',n:4}],up:{fx:[{k:'endure'},{k:'block',n:8}]}},
  {id:'metronome',name:'손가락흔들기',type:'노말',cost:1,kind:'skill',r:'R',target:'self',exhaust:true,fx:[{k:'metronome'}],up:{cost:0}},
  // 공용 노말 기술 v2: 전체 해금 레벨 합으로 열림 · 상점·일부 사건에서만 (보상 카드에는 안 나옴)
  {id:'fakeout',name:'속이다',type:'노말',cost:0,kind:'atk',r:'C',target:'foe',exhaust:true,fx:[{k:'dmg',n:4},{k:'foe',weak:1}],up:{fx:[{k:'dmg',n:7},{k:'foe',weak:2}]}},
  {id:'swift',name:'스피드스타',type:'노말',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmg',n:6}],up:{fx:[{k:'dmg',n:9}]}},
  {id:'safeguard',name:'신비의부적',type:'노말',cost:1,kind:'skill',r:'C',target:'self',fx:[{k:'cleanse'},{k:'block',n:6}],up:{fx:[{k:'cleanse'},{k:'block',n:9}]}},
  {id:'thief',name:'도둑질',type:'악',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:6},{k:'stealBlock'}],up:{fx:[{k:'dmg',n:9},{k:'stealBlock'}]}},
  {id:'batonpass',name:'바톤터치',type:'노말',cost:1,kind:'skill',r:'U',target:'self',fx:[{k:'block',n:5},{k:'draw',n:1},{k:'energyNext',n:1}],up:{fx:[{k:'block',n:8},{k:'draw',n:1},{k:'energyNext',n:1}]}},
  {id:'helpinghand',name:'도우미',type:'노말',cost:0,kind:'skill',r:'U',target:'self',exhaust:true,fx:[{k:'draw',n:2}],up:{fx:[{k:'draw',n:3}]}},
  {id:'gigaimpact',name:'기가임팩트',type:'노말',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:24},{k:'tired'}],up:{fx:[{k:'dmg',n:32},{k:'tired'}]}},
  {id:'nitrocharge',name:'니트로차지',type:'불꽃',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:5},{k:'heat',n:1},{k:'energyNext',n:1}],up:{fx:[{k:'dmg',n:8},{k:'heat',n:2},{k:'energyNext',n:1}]}},
  {id:'blastburn',name:'블러스트번',type:'불꽃',cost:3,kind:'atk',r:'R',target:'all',fx:[{k:'dmg',n:28},{k:'foe',burn:3},{k:'tired'}],up:{fx:[{k:'dmg',n:36},{k:'foe',burn:4},{k:'tired'}]}},
  {id:'aquatail',name:'아쿠아테일',type:'물',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:14},{k:'stance',s:'surge'}],up:{fx:[{k:'dmg',n:19},{k:'stance',s:'surge'}]}},
  {id:'razorshell',name:'셸블레이드',type:'물',cost:1,kind:'atk',r:'R',target:'foe',fx:[{k:'dmgToBlock',n:9}],up:{fx:[{k:'dmgToBlock',n:12}]}},
  {id:'bulletseed',name:'씨기관총',type:'풀',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:2,hits:5}],up:{fx:[{k:'dmg',n:3,hits:5}]}},
  {id:'leafstorm',name:'리프스톰',type:'풀',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:20},{k:'self',weak:2}],up:{fx:[{k:'dmg',n:26},{k:'self',weak:1}]}},
  {id:'grassyterrain',name:'그래스필드',type:'풀',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',autoSeed:1}],up:{cost:1}},
  // ---- v2.2 카드 종류 시너지 (슬더슬 참고): 공격·방어·변화·특성·소멸에 반응
  {id:'finalflame',name:'마지막 불꽃',type:'불꽃',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgPerAtk',n:5,per:4}],up:{fx:[{k:'dmgPerAtk',n:7,per:5}]}},
  {id:'rage',name:'분노',type:'노말',cost:0,kind:'skill',r:'U',target:'self',fx:[{k:'self',rageBlock:3}],up:{fx:[{k:'self',rageBlock:4}]}},
  {id:'guardshot',name:'되받아 쏘기',type:'물',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmgIfDef',n:7}],up:{fx:[{k:'dmgIfDef',n:9}]}},
  {id:'shelltraining',name:'역습 태세',type:'물',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',guardAtk:1}],up:{fx:[{k:'self',guardAtk:2}]}},
  {id:'splashguard',name:'물막',type:'물',cost:0,kind:'def',r:'C',target:'self',fx:[{k:'block',n:4}],up:{fx:[{k:'block',n:6}]}},
  {id:'seedspray',name:'씨앗 난사',type:'풀',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'hitsSkillHand',n:4}],up:{fx:[{k:'hitsSkillHand',n:5}]}},
  {id:'pollenrush',name:'꽃가루 폭주',type:'풀',cost:3,kind:'power',r:'R',target:'self',fx:[{k:'self',corruption:1}],up:{cost:2}},
  {id:'leafarmor',name:'낙엽 갑옷',type:'풀',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',leafArmor:3}],up:{fx:[{k:'self',leafArmor:4}]}},
  // ---- v2.0 해금 축 (포켓몬마다 새 축 3개 · 단계마다 축별로 하나씩 — RG_UNLOCKS)
  // 파이리 ✨불티 연타: 싼 불꽃 기술을 한 턴에 여러 장 → 앞서 쓴 기술 수만큼 강해짐
  {id:'spark',name:'불티',type:'불꽃',cost:0,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:3},{k:'foe',burn:1}],up:{fx:[{k:'dmg',n:4},{k:'foe',burn:2}]}},
  {id:'fierydance',name:'불꽃춤',type:'불꽃',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:8},{k:'heatEnergy',min:5,n:1}],up:{fx:[{k:'dmg',n:11},{k:'heatEnergy',min:5,n:1}]}},
  {id:'flamehaze',name:'불꽃 연무',type:'불꽃',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',combo:3}],up:{fx:[{k:'self',combo:4}]}},
  {id:'flurry',name:'화염 난무',type:'불꽃',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgPerPlayed',n:4,per:3}],up:{fx:[{k:'dmgPerPlayed',n:6,per:4}]}},
  {id:'blazetempo',name:'화염 템포',type:'불꽃',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:7},{k:'comboBonus',min:3,energy:1,draw:1}],up:{fx:[{k:'dmg',n:10},{k:'comboBonus',min:3,energy:1,draw:1}]}},
  {id:'blazerush',name:'블레이즈 러시',type:'불꽃',cost:2,kind:'atk',r:'R',target:'all',fx:[{k:'dmgPerPlayed',n:4,per:3}],up:{fx:[{k:'dmgPerPlayed',n:6,per:4}]}},
  {id:'sparkt',name:'불티',type:'불꽃',cost:0,kind:'atk',r:'X',target:'foe',exhaust:true,ethereal:true,fx:[{k:'dmg',n:3},{k:'foe',burn:1}],up:{fx:[{k:'dmg',n:4},{k:'foe',burn:2}]}},
  // 파이리 🌋화산: 열기를 식히지 않고 모아 두고, 열기만큼 막거나 터뜨림
  {id:'heatguard',name:'아지랑이',type:'불꽃',cost:1,kind:'def',r:'U',target:'self',fx:[{k:'blockPerHeat',n:2}],up:{fx:[{k:'blockPerHeat',n:3}]}},
  {id:'stoke',name:'부채질',type:'불꽃',cost:1,kind:'skill',r:'C',target:'self',fx:[{k:'heat',n:3},{k:'block',n:7}],up:{fx:[{k:'heat',n:4},{k:'block',n:9}]}},
  {id:'heatkeep',name:'화롯불',type:'불꽃',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',heatKeep:1}],up:{cost:0}},
  {id:'eruption',name:'분화',type:'불꽃',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'dmgHeat',n:5,per:1}],up:{fx:[{k:'dmgHeat',n:8,per:1}]}},
  {id:'magmaarmor',name:'마그마 갑옷',type:'불꽃',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',magmaArmor:3}],up:{fx:[{k:'self',magmaArmor:4}]}},
  {id:'heatburst',name:'열기 대폭발',type:'불꽃',cost:2,kind:'atk',r:'R',target:'all',fx:[{k:'heatBlast',n:6,per:3}],up:{fx:[{k:'heatBlast',n:9,per:4}]}},
  // 파이리 🐉용의 기운: 막기를 무시하는 피해 · 용의춤으로 공격↑ · 역린은 쓸수록 강해짐
  {id:'dragonrage',name:'용의분노',type:'드래곤',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'pierce',n:9}],up:{fx:[{k:'pierce',n:12}]}},
  {id:'dragonbreath',name:'용의숨결',type:'드래곤',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:8},{k:'foe',weak:1}],up:{fx:[{k:'dmg',n:11},{k:'foe',weak:2}]}},
  {id:'dragondance',name:'용의춤',type:'드래곤',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',atk:1},{k:'energyNext',n:1}],up:{fx:[{k:'self',atk:2},{k:'energyNext',n:1}]}},
  {id:'dragonclaw',name:'드래곤클로',type:'드래곤',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgIfAtk',n:6}],up:{fx:[{k:'dmgIfAtk',n:8}]}},
  {id:'outrage',name:'역린',type:'드래곤',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'rampage',n:14,inc:5}],up:{fx:[{k:'rampage',n:18,inc:6}]}},
  {id:'dracometeor',name:'용성군',type:'드래곤',cost:2,kind:'atk',r:'R',target:'all',fx:[{k:'pierce',n:16},{k:'self',weak:2}],up:{fx:[{k:'pierce',n:21},{k:'self',weak:1}]}},
  {id:'incinerate',name:'불태우기',type:'불꽃',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmgBurn',n:4,bonus:3}],up:{fx:[{k:'dmgBurn',n:7,bonus:3}]}},
  {id:'fireblast',name:'불대문자',type:'불꽃',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:17},{k:'foe',burn:3},{k:'heat',n:2}],up:{fx:[{k:'dmg',n:22},{k:'foe',burn:4},{k:'heat',n:2}]}},
  // 꼬부기 🛡️껍질 반격: 쌓은 막기를 피해로 · 맞으면 되받아침
  {id:'sturdyshell',name:'단단한 껍질',type:'물',cost:1,kind:'def',r:'C',target:'self',fx:[{k:'block',n:7},{k:'blockIfShell',n:4}],up:{fx:[{k:'block',n:10},{k:'blockIfShell',n:5}]}},
  {id:'counterstance',name:'카운터 자세',type:'물',cost:1,kind:'def',r:'C',target:'self',fx:[{k:'block',n:7},{k:'self',counter:6}],up:{fx:[{k:'block',n:9},{k:'self',counter:8}]}},
  {id:'aquabreak',name:'아쿠아브레이크',type:'물',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'blockToDmgAll'}],up:{cost:1}},
  {id:'retaliate',name:'되갚기',type:'물',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgBlocked',n:7}],up:{fx:[{k:'dmgBlocked',n:10}]}},
  {id:'fortress',name:'거북이 요새',type:'물',cost:3,kind:'power',r:'R',target:'self',fx:[{k:'self',keepBlock:1}],up:{cost:2}},
  // 꼬부기 🌧️비: 비를 쌓으면 물 기술이 세지고(젖은접시로 회복·막기)
  {id:'raindrop',name:'빗방울',type:'물',cost:0,kind:'skill',r:'C',target:'self',fx:[{k:'self',rain:3},{k:'draw',n:1}],up:{fx:[{k:'self',rain:4},{k:'draw',n:1}]}},
  {id:'raindance',name:'비바라기',type:'물',cost:1,kind:'skill',r:'U',target:'self',fx:[{k:'self',rain:4}],up:{cost:0}},
  {id:'raindish',name:'젖은접시',type:'물',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',rainDish:1}],up:{cost:0}},
  {id:'stormshell',name:'비막이',type:'물',cost:1,kind:'def',r:'U',target:'self',fx:[{k:'block',n:5},{k:'blockRain',per:1},{k:'stance',s:'shell'}],up:{fx:[{k:'block',n:8},{k:'blockRain',per:1},{k:'stance',s:'shell'}]}},
  {id:'tidalwave',name:'해일',type:'물',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'dmgRain',n:6,per:2}],up:{fx:[{k:'dmgRain',n:9,per:2}]}},
  {id:'downpour',name:'폭우',type:'물',cost:1,kind:'skill',r:'R',target:'self',exhaust:true,fx:[{k:'self',rain:6},{k:'draw',n:1}],up:{cost:0}},
  // 꼬부기 🏄파도타기: 뽑고 버리며 덱을 빨리 돌림 → 버린 카드 수만큼
  {id:'flipturn',name:'퀵턴',type:'물',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:5},{k:'stanceSwap'},{k:'draw',n:1}],up:{fx:[{k:'dmg',n:9},{k:'stanceSwap'},{k:'draw',n:1}]}},
  {id:'tidecall',name:'흐름 읽기',type:'물',cost:0,kind:'skill',r:'C',target:'self',fx:[{k:'stanceSwap'},{k:'block',n:3},{k:'draw',n:1}],up:{fx:[{k:'stanceSwap'},{k:'block',n:4},{k:'draw',n:2}]}},
  {id:'ripple',name:'물결',type:'물',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',ripple:3}],up:{fx:[{k:'self',ripple:4}]}},
  {id:'brine',name:'소금물',type:'물',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgLow',n:8}],up:{fx:[{k:'dmgLow',n:11}]}},
  {id:'undertow',name:'역류',type:'물',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgPerDiscard',n:6,per:3}],up:{fx:[{k:'dmgPerDiscard',n:9,per:4}]}},
  {id:'surfrider',name:'파도의 기세',type:'물',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',switchEnergy:1}],up:{cost:1}},
  {id:'stormsurge',name:'폭풍 해일',type:'물',cost:2,kind:'atk',r:'R',target:'all',fx:[{k:'dmgStorm',n:8}],up:{fx:[{k:'dmgStorm',n:12}]}},
  {id:'waterpulse',name:'물의파동',type:'물',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:7},{k:'foe',weak:1}],up:{fx:[{k:'dmg',n:10},{k:'foe',weak:2}]}},
  // 이상해씨 🌫️가루: 적에게 여러 상태를 걸고, 상태 걸린 적을 노림
  {id:'stunspore',name:'저리가루',type:'풀',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',weak:2},{k:'foe',poison:2}],up:{fx:[{k:'foe',weak:3},{k:'foe',poison:3}]}},
  {id:'sweetscent',name:'달콤한향기',type:'풀',cost:1,kind:'skill',r:'C',target:'all',fx:[{k:'foe',vuln:1},{k:'foe',poison:1}],up:{fx:[{k:'foe',vuln:2},{k:'foe',poison:2}]}},
  {id:'weakspot',name:'약점 찌르기',type:'풀',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgPerStatus',n:5,per:3}],up:{fx:[{k:'dmgPerStatus',n:7,per:4}]}},
  {id:'toxicseed',name:'독포자',type:'독',cost:1,kind:'skill',r:'U',target:'all',fx:[{k:'plant',s:'poison'},{k:'foe',weak:1}],up:{cost:0}},
  {id:'venoshock',name:'베놈쇼크',type:'독',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgIfPoison',n:7}],up:{fx:[{k:'dmgIfPoison',n:10}]}},
  {id:'powderhell',name:'가루 지옥',type:'풀',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',powderHell:1}],up:{cost:1}},
  // 이상해씨 ☀️햇빛(엽록소): 햇빛이 있으면 더 뽑고, 솔라블레이드가 공짜, 성장이 두 배
  {id:'sunbask',name:'햇살 받기',type:'풀',cost:1,kind:'skill',r:'C',target:'self',fx:[{k:'self',sun:3},{k:'block',n:4}],up:{fx:[{k:'self',sun:3},{k:'block',n:6},{k:'draw',n:1}]}},
  {id:'chlorophyll',name:'엽록소',type:'풀',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',chloro:1}],up:{cost:0}},
  {id:'solarblade',name:'솔라블레이드',type:'풀',cost:2,kind:'atk',r:'U',target:'foe',sunFree:true,fx:[{k:'dmg',n:14}],up:{fx:[{k:'dmg',n:19}]}},
  {id:'morningsun',name:'아침햇살',type:'풀',cost:1,kind:'skill',r:'U',target:'self',exhaust:true,fx:[{k:'healSun',n:5}],up:{fx:[{k:'healSun',n:7}]}},
  {id:'solarpower',name:'솔라파워',type:'풀',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',solarPower:3}],up:{fx:[{k:'self',solarPower:4}]}},
  // 이상해씨 🌿덩굴: 여러 번 때리는 기술 → 때릴 때마다 강해짐
  {id:'vinebind',name:'휘감기',type:'풀',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:3,hits:3}],up:{fx:[{k:'dmg',n:3,hits:3}]}},
  {id:'petaldance',name:'꽃잎댄스',type:'풀',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'hitsPerSeed',n:5}],up:{fx:[{k:'hitsPerSeed',n:6}]}},
  {id:'vinegrow',name:'덩굴 뻗기',type:'풀',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',multiHit:1}],up:{fx:[{k:'self',multiHit:2}]}},
  {id:'powerwhip',name:'파워휩',type:'풀',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'hitsSlots',n:5}],up:{fx:[{k:'hitsSlots',n:6}]}},
  {id:'razorwind',name:'칼바람 잎',type:'풀',cost:1,kind:'atk',r:'U',target:'all',fx:[{k:'dmg',n:3,hits:2}],up:{fx:[{k:'dmg',n:4,hits:2}]}},
  {id:'frenzyplant',name:'하드플랜트',type:'풀',cost:3,kind:'atk',r:'R',target:'all',fx:[{k:'bloom'},{k:'dmg',n:14},{k:'tired'}],up:{fx:[{k:'bloom'},{k:'dmg',n:20},{k:'tired'}]}},
  {id:'sunvine',name:'햇빛 덩굴',type:'풀',cost:2,kind:'atk',r:'R',target:'foe',sunFree:true,fx:[{k:'hitsPerSeed',n:3,plus:1}],up:{fx:[{k:'hitsPerSeed',n:4,plus:1}]}},
  {id:'ingrain',name:'뿌리박기',type:'풀',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',ingrain:2}],up:{fx:[{k:'self',ingrain:3}]}},
  {id:'gigadrain',name:'기가드레인',type:'풀',cost:2,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:10},{k:'plant',s:'life'}],up:{fx:[{k:'dmg',n:14},{k:'plant',s:'life'}]}},
  // ---- 잉어킹 (격분 · 격노): 맞을수록 격분이 차고, 가득 차면 이번 전투 동안 격노(붉게 물듦·공격 ×1.5). tf = 격노 중에 바뀌는 효과
  {id:'karpsplash',name:'튀어오르기',type:'노말',cost:1,kind:'def',r:'S',target:'self',splash:true,fx:[{k:'block',n:5},{k:'fury',n:2}],tf:{kind:'atk',target:'foe',fx:[{k:'dmg',n:10}]},up:{fx:[{k:'block',n:8},{k:'fury',n:2}],tf:{kind:'atk',target:'foe',fx:[{k:'dmg',n:14}]}}},
  {id:'flail',name:'바둥바둥',type:'노말',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmgLost',n:4,per:4}],up:{fx:[{k:'dmgLost',n:6,per:3}]}},
  {id:'waterfall',name:'폭포오르기',type:'물',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:6},{k:'fury',n:2}],up:{fx:[{k:'dmg',n:9},{k:'fury',n:2}]}},
  // 🛡️버티기: 막으면서 격분을 채우고, 맞은 만큼 되갚기
  {id:'brace',name:'비늘 세우기',type:'물',cost:1,kind:'def',r:'C',target:'self',fx:[{k:'block',n:7},{k:'fury',n:1}],up:{fx:[{k:'block',n:10},{k:'fury',n:1}]}},
  {id:'revenge',name:'리벤지',type:'격투',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmgIfHit',n:6}],up:{fx:[{k:'dmgIfHit',n:8}]}},
  {id:'bide',name:'참기',type:'노말',cost:1,kind:'def',r:'U',target:'self',fx:[{k:'block',n:6},{k:'self',bide:1}],up:{fx:[{k:'block',n:9},{k:'self',bide:1}]}},
  {id:'scalearmor',name:'단단한 비늘',type:'물',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',furyGuard:1}],up:{cost:0}},
  {id:'counterstrike',name:'되받아치기',type:'격투',cost:2,kind:'atk',r:'R',target:'all',fx:[{k:'dmgHitCount',n:6,per:2}],up:{fx:[{k:'dmgHitCount',n:8,per:3}]}},
  // 🩸벼랑 끝: 체력을 내주고 격분·피해를 얻음
  {id:'thrash',name:'난동부리기',type:'노말',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:10},{k:'recoil',n:3}],up:{fx:[{k:'dmg',n:14},{k:'recoil',n:3}]}},
  {id:'grit',name:'이를 악물기',type:'노말',cost:0,kind:'skill',r:'C',target:'self',fx:[{k:'hpLoss',n:3},{k:'fury',n:4}],up:{fx:[{k:'hpLoss',n:3},{k:'fury',n:5}]}},
  {id:'reversal',name:'기사회생',type:'격투',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgHalfHp',n:6,low:16}],up:{fx:[{k:'dmgHalfHp',n:8,low:20}]}},
  {id:'karprest',name:'잠자기',type:'에스퍼',cost:1,kind:'skill',r:'U',target:'self',exhaust:true,fx:[{k:'heal',n:8}],up:{fx:[{k:'heal',n:12}]}},
  {id:'brink',name:'벼랑 끝',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',brink:1}],up:{cost:0}},
  {id:'endeavor',name:'죽기살기',type:'노말',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmgLostHalf',n:8}],up:{fx:[{k:'dmgLostHalf',n:13}]}},
  // 🌊폭주: 격노를 앞당기고, 오래 끌고, 격노 중에 세지는 기술
  {id:'bite',name:'물기',type:'악',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmgFuryPer',n:6,per:2}],up:{fx:[{k:'dmgFuryPer',n:8,per:2}]}},
  {id:'twister',name:'회오리',type:'드래곤',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmg',n:5}],tf:{fx:[{k:'dmg',n:5,hits:2}]},up:{fx:[{k:'dmg',n:7}],tf:{fx:[{k:'dmg',n:7,hits:2}]}}},
  {id:'awaken',name:'각성',type:'노말',cost:1,kind:'skill',r:'U',target:'self',exhaust:true,fx:[{k:'fury',n:6}],up:{fx:[{k:'fury',n:8}]}},
  {id:'hurricane',name:'폭풍',type:'비행',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:14}],tf:{target:'all',fx:[{k:'dmg',n:14}]},up:{fx:[{k:'dmg',n:19}],tf:{target:'all',fx:[{k:'dmg',n:19}]}}},
  {id:'longfury',name:'끓어오르는 분노',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',longFury:2}],up:{cost:0}},
  {id:'furyblast',name:'분풀이',type:'악',cost:1,kind:'atk',r:'R',target:'foe',fx:[{k:'furyBlast',per:3}],up:{fx:[{k:'furyBlast',per:4}]}},
  {id:'surgepower',name:'용의 기세',type:'드래곤',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',surgePower:1}],up:{cost:1}},
  // 해금 🐟튀어오르기: 튀어오르기를 많이 쓸수록
  {id:'highsplash',name:'높이 튀어오르기',type:'노말',cost:0,kind:'def',r:'C',target:'self',splash:true,fx:[{k:'block',n:4},{k:'fury',n:2}],tf:{kind:'atk',target:'foe',fx:[{k:'dmg',n:8}]},up:{fx:[{k:'block',n:6},{k:'fury',n:2}],tf:{kind:'atk',target:'foe',fx:[{k:'dmg',n:11}]}}},
  {id:'splashstorm',name:'물보라',type:'물',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgSplash',n:4,per:2}],up:{fx:[{k:'dmgSplash',n:6,per:3}]}},
  {id:'karppride',name:'잉어킹의 자존심',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',karpPride:3}],up:{fx:[{k:'self',karpPride:4}]}},
  {id:'flop',name:'파닥파닥',type:'노말',cost:0,kind:'skill',r:'U',target:'self',fx:[{k:'draw',n:1},{k:'fetchSplash'}],up:{fx:[{k:'draw',n:2},{k:'fetchSplash'}]}},
  {id:'karpswarm',name:'잉어킹 떼',type:'물',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'hitsSplashDeck',n:3}],up:{fx:[{k:'hitsSplashDeck',n:4}]}},
  {id:'legendkarp',name:'전설의 잉어킹',type:'노말',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',legendKarp:1}],up:{cost:1}},
  // 해금 😤자기과신: 쓰러뜨릴수록
  {id:'finisher',name:'마무리 깨물기',type:'악',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:7},{k:'killEnergy',n:1}],up:{fx:[{k:'dmg',n:10},{k:'killEnergy',n:1}]}},
  {id:'crunch',name:'깨물어부수기',type:'악',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:15},{k:'killFury',n:5}],up:{fx:[{k:'dmg',n:20},{k:'killFury',n:5}]}},
  {id:'moxie',name:'자기과신',type:'악',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',moxie:1}],up:{cost:0}},
  {id:'earthquake',name:'지진',type:'땅',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'dmg',n:9},{k:'killBlock',n:5}],up:{fx:[{k:'dmg',n:12},{k:'killBlock',n:5}]}},
  {id:'pursuit',name:'추격',type:'악',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgLow',n:6}],up:{fx:[{k:'dmgLow',n:9}]}},
  {id:'gluttony',name:'포식',type:'악',cost:2,kind:'atk',r:'R',target:'foe',exhaust:true,fx:[{k:'dmg',n:14},{k:'killMaxHp',n:3}],up:{fx:[{k:'dmg',n:18},{k:'killMaxHp',n:4}]}},
  // 해금 😱위협: 적을 약화시키고, 약화 걸린 적을 노림
  {id:'scaryface',name:'겁나는얼굴',type:'노말',cost:1,kind:'skill',r:'C',target:'all',fx:[{k:'foe',weak:2},{k:'fury',n:3}],up:{fx:[{k:'foe',weak:3},{k:'fury',n:4}]}},
  {id:'icefang',name:'얼음엄니',type:'얼음',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmgIfWeak',n:6}],up:{fx:[{k:'dmgIfWeak',n:8}]}},
  {id:'intimidate',name:'위협',type:'악',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',intimidate:1}],up:{cost:1}},
  {id:'roar',name:'울부짖기',type:'노말',cost:1,kind:'skill',r:'U',target:'all',fx:[{k:'foe',weak:1},{k:'furyPerWeak',n:2}],up:{cost:0}},
  {id:'taunt',name:'도발',type:'악',cost:0,kind:'skill',r:'U',target:'foe',fx:[{k:'taunt'},{k:'fury',n:2},{k:'draw',n:1}],up:{fx:[{k:'taunt'},{k:'fury',n:3},{k:'draw',n:1}]}},
  {id:'tyranny',name:'폭군의 꼬리',type:'악',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmgPerWeak',n:12,per:4}],up:{fx:[{k:'dmgPerWeak',n:16,per:5}]}},
  // 9단계: 축을 잇는 희귀
  {id:'megarage',name:'대분노',type:'드래곤',cost:2,kind:'skill',r:'R',target:'self',exhaust:true,fx:[{k:'transformNow'},{k:'block',n:10}],up:{cost:1}},
  // ---- 팬텀 (고오스 → 고우스트 → 팬텀 · 졸음과 잠): 졸음을 쌓아 재우고, 깨우지 않는 기술(변화)로 괴롭힘. 공격 기술은 잠든 적을 깨움
  {id:'lick',name:'핥기',type:'고스트',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:5},{k:'foe',doze:1}],up:{fx:[{k:'dmg',n:7},{k:'foe',doze:2}]}},
  {id:'hypnosis',name:'최면술',type:'에스퍼',cost:1,kind:'skill',r:'S',target:'foe',fx:[{k:'foe',doze:3}],up:{fx:[{k:'foe',doze:4}]}},
  {id:'nightshade',name:'나이트헤드',type:'고스트',cost:1,kind:'skill',r:'S',target:'foe',fx:[{k:'dmgSleep',n:5}],up:{fx:[{k:'dmgSleep',n:7}]}},
  // 😴최면: 졸음을 쌓고 잠을 늘림
  {id:'yawn',name:'하품',type:'노말',cost:0,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',doze:2}],up:{fx:[{k:'foe',doze:3}]}},
  {id:'confuseray',name:'이상한빛',type:'고스트',cost:1,kind:'skill',r:'C',target:'all',fx:[{k:'foe',doze:2}],up:{fx:[{k:'foe',doze:3}]}},
  {id:'meanlook',name:'검은눈빛',type:'노말',cost:1,kind:'skill',r:'U',target:'foe',fx:[{k:'foe',doze:4,weak:1}],up:{fx:[{k:'foe',doze:5,weak:1}]}},
  {id:'disable',name:'사슬묶기',type:'노말',cost:1,kind:'skill',r:'U',target:'foe',fx:[{k:'foe',doze:2},{k:'draw',n:2}],up:{fx:[{k:'foe',doze:3},{k:'draw',n:2}]}},
  {id:'deepsleep',name:'깊은 잠',type:'에스퍼',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',deepSleep:1}],up:{cost:0}},
  {id:'dreamland',name:'꿈나라',type:'에스퍼',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',dreamland:1}],up:{cost:1}},
  {id:'hypnomist',name:'최면 안개',type:'에스퍼',cost:1,kind:'skill',r:'R',target:'all',exhaust:true,fx:[{k:'foe',doze:5}],up:{fx:[{k:'foe',doze:7}]}},
  // 🌙악몽: 잠든 적에게 깨우지 않는 피해
  {id:'nightmare',name:'악몽',type:'고스트',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',nightmare:4}],up:{fx:[{k:'foe',nightmare:6}]}},
  {id:'dreameater',name:'꿈먹기',type:'에스퍼',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'dmgSleep',n:8},{k:'lifesteal'}],up:{fx:[{k:'dmgSleep',n:11},{k:'lifesteal'}]}},
  {id:'hex',name:'병상첨병',type:'고스트',cost:1,kind:'skill',r:'U',target:'foe',fx:[{k:'dmgPerStatus',n:4,per:4}],up:{fx:[{k:'dmgPerStatus',n:6,per:5}]}},
  {id:'baddreams',name:'나쁜 꿈',type:'악',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',badDreams:3}],up:{fx:[{k:'self',badDreams:4}]}},
  {id:'nightmarex',name:'끝없는 밤',type:'고스트',cost:1,kind:'skill',r:'U',target:'foe',exhaust:true,fx:[{k:'nightmareX',n:2}],up:{cost:0}},
  {id:'dreamfeast',name:'꿈 포식',type:'고스트',cost:2,kind:'skill',r:'R',target:'foe',exhaust:true,fx:[{k:'dmgSleep',n:10},{k:'killMaxHp',n:3}],up:{fx:[{k:'dmgSleep',n:14},{k:'killMaxHp',n:4}]}},
  {id:'nmlord',name:'악몽의 주인',type:'고스트',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',nmGrow:2}],up:{cost:1}},
  // 👻그림자: 공격 — 잠든 적을 깨우는 대신 크게
  {id:'shadowpunch',name:'섀도펀치',type:'고스트',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'pierce',n:7}],up:{fx:[{k:'pierce',n:10}]}},
  {id:'astonish',name:'놀래키기',type:'고스트',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmgSleep',n:5,mul:3}],up:{fx:[{k:'dmgSleep',n:7,mul:3}]}},
  {id:'shadowsneak',name:'야습',type:'고스트',cost:0,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:4},{k:'draw',n:1}],up:{fx:[{k:'dmg',n:6},{k:'draw',n:1}]}},
  {id:'shadowball',name:'섀도볼',type:'고스트',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:14},{k:'foe',vuln:1}],up:{fx:[{k:'dmg',n:18},{k:'foe',vuln:1}]}},
  {id:'ominouswind',name:'괴상한바람',type:'고스트',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'dmg',n:6},{k:'self',atk:1}],up:{fx:[{k:'dmg',n:8},{k:'self',atk:1}]}},
  {id:'suckerpunch',name:'기습',type:'악',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgIfFoeAtk',n:6,hi:12}],up:{fx:[{k:'dmgIfFoeAtk',n:8,hi:16}]}},
  {id:'phantomforce',name:'섀도다이브',type:'고스트',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmgSleep',n:13}],up:{fx:[{k:'dmgSleep',n:18}]}},
  // 해금 💀저주: 체력을 내주고 줄지 않는 피해
  {id:'gcurse',name:'저주 걸기',type:'고스트',cost:0,kind:'skill',r:'C',target:'foe',fx:[{k:'hpLoss',n:4},{k:'foe',curse:3}],up:{fx:[{k:'hpLoss',n:4},{k:'foe',curse:4}]}},
  {id:'spite',name:'원한',type:'고스트',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'dmg',n:5},{k:'foe',curse:1}],up:{fx:[{k:'dmg',n:7},{k:'foe',curse:2}]}},
  {id:'painsplit',name:'아픔나누기',type:'노말',cost:1,kind:'skill',r:'U',target:'foe',fx:[{k:'dmgLostHalf',n:2}],up:{fx:[{k:'dmgLostHalf',n:5}]}},
  {id:'cursedoll',name:'저주 인형',type:'고스트',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',curseDoll:1}],up:{cost:0}},
  {id:'cursedream',name:'흉몽',type:'고스트',cost:1,kind:'skill',r:'U',target:'foe',fx:[{k:'foe',curse:2,doze:2}],up:{fx:[{k:'foe',curse:3,doze:3}]}},
  {id:'perishsong',name:'멸망의노래',type:'노말',cost:2,kind:'skill',r:'R',target:'all',exhaust:true,fx:[{k:'foe',curse:5}],up:{fx:[{k:'foe',curse:7}]}},
  // 해금 ☠️독: 독도 잠을 깨우지 않음
  {id:'sludge',name:'오물공격',type:'독',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:6},{k:'foe',poison:2}],up:{fx:[{k:'dmg',n:8},{k:'foe',poison:3}]}},
  {id:'poisongas',name:'독가스',type:'독',cost:1,kind:'skill',r:'C',target:'all',fx:[{k:'foe',poison:2}],up:{fx:[{k:'foe',poison:4}]}},
  {id:'toxicdream',name:'독몽',type:'독',cost:1,kind:'skill',r:'U',target:'foe',fx:[{k:'foe',poison:2,doze:2}],up:{fx:[{k:'foe',poison:3,doze:3}]}},
  {id:'gunkshot',name:'더스트슈트',type:'독',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:14},{k:'foe',poison:3}],up:{fx:[{k:'dmg',n:18},{k:'foe',poison:4}]}},
  // 해금 🌑숨기: 그림자 속에서 버팀
  {id:'shadowhide',name:'그림자 숨기',type:'고스트',cost:1,kind:'def',r:'C',target:'self',fx:[{k:'block',n:7},{k:'blockIfSleep',n:4}],up:{fx:[{k:'block',n:10},{k:'blockIfSleep',n:4}]}},
  {id:'vanish',name:'사라지기',type:'고스트',cost:1,kind:'def',r:'C',target:'self',fx:[{k:'block',n:5},{k:'draw',n:1}],up:{fx:[{k:'block',n:7},{k:'draw',n:1}]}},
  {id:'substitute',name:'대타출동',type:'노말',cost:1,kind:'def',r:'U',target:'self',fx:[{k:'hpLoss',n:4},{k:'block',n:12}],up:{fx:[{k:'hpLoss',n:4},{k:'block',n:15}]}},
  {id:'nightveil',name:'밤의 장막',type:'고스트',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',sleepGuard:3}],up:{fx:[{k:'self',sleepGuard:4}]}},
  {id:'shadowdance',name:'그림자 춤',type:'고스트',cost:0,kind:'def',r:'U',target:'self',fx:[{k:'block',n:4},{k:'draw',n:1}],up:{fx:[{k:'block',n:6},{k:'draw',n:1}]}},
  {id:'perfectdark',name:'칠흑',type:'고스트',cost:2,kind:'def',r:'R',target:'self',exhaust:true,fx:[{k:'ghost'}],up:{cost:1}},
  {id:'nightparade',name:'백귀야행',type:'고스트',cost:2,kind:'skill',r:'R',target:'all',exhaust:true,fx:[{k:'foe',doze:3,curse:2,poison:3}],up:{cost:1}},
  // ---- 메타몽 (흉내): 「변신」으로 적 하나를 골라 그 모습이 되고, 흉내 카드가 그 적의 기술이 됨. mimX = 흉내 중에 덧붙는 효과
  {id:'transform',name:'변신',type:'노말',cost:0,kind:'skill',r:'S',target:'foe',innate:true,exhaust:true,fx:[{k:'mimic'}],up:{fx:[{k:'mimic'},{k:'drawMimic',n:1}]}},
  {id:'mimicmove',name:'흉내내기',type:'노말',cost:1,kind:'atk',r:'S',target:'foe',mimic:true,fx:[{k:'dmg',n:4}],up:{fx:[{k:'dmg',n:6}]}},
  {id:'mimtemp',name:'선수 치기',type:'노말',cost:0,kind:'skill',r:'X',target:'foe',mimic:true,fx:[]},
  // 🎭흉내: 흉내 카드를 더 자주·더 세게
  {id:'mimicplus',name:'곁눈질',type:'노말',cost:1,kind:'atk',r:'C',target:'foe',mimic:true,mimX:[{k:'draw',n:1}],fx:[{k:'dmg',n:4},{k:'draw',n:1}],up:{fx:[{k:'dmg',n:6},{k:'draw',n:1}]}},
  {id:'copycat',name:'선수 치기',type:'노말',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'copyIntent'}],up:{cost:0}},
  {id:'mimicfetch',name:'눈여겨보기',type:'노말',cost:0,kind:'skill',r:'C',target:'self',fx:[{k:'drawMimic',n:1}],up:{fx:[{k:'drawMimic',n:1},{k:'draw',n:1}]}},
  {id:'mirrormove',name:'되풀이',type:'비행',cost:2,kind:'skill',r:'U',target:'foe',fx:[{k:'repeatMimic'}],up:{cost:1}},
  {id:'mimicmaster',name:'흉내 달인',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',mimicPlus:2}],up:{fx:[{k:'self',mimicPlus:3}]}},
  {id:'mimicclone',name:'분열',type:'노말',cost:1,kind:'skill',r:'U',target:'self',fx:[{k:'cloneMimic'}],up:{cost:0}},
  {id:'mimicflow',name:'손에 익음',type:'노말',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',mimicFlow:1}],up:{cost:1}},
  // 🫠말랑: 말랑한 몸으로 버팀
  {id:'acidarmor',name:'녹기',type:'독',cost:1,kind:'def',r:'C',target:'self',fx:[{k:'block',n:8}],up:{fx:[{k:'block',n:11}]}},
  {id:'bounce',name:'말랑 튕기기',type:'노말',cost:1,kind:'def',r:'C',target:'self',fx:[{k:'block',n:5},{k:'draw',n:1}],up:{fx:[{k:'block',n:7},{k:'draw',n:1}]}},
  {id:'stickybody',name:'끈적 몸',type:'독',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'block',n:4},{k:'foe',weak:1}],up:{fx:[{k:'block',n:6},{k:'foe',weak:1}]}},
  {id:'stretch',name:'늘어나기',type:'노말',cost:2,kind:'def',r:'U',target:'all',fx:[{k:'block',n:13},{k:'foe',weak:1}],up:{fx:[{k:'block',n:17},{k:'foe',weak:1}]}},
  {id:'gooey',name:'끈적끈적',type:'독',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',gooey:1}],up:{cost:0}},
  {id:'reform',name:'원래대로',type:'노말',cost:1,kind:'skill',r:'U',target:'self',exhaust:true,fx:[{k:'heal',n:7},{k:'cleanse'}],up:{fx:[{k:'heal',n:10},{k:'cleanse'}]}},
  {id:'elastic',name:'탄성',type:'노말',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',keepHalf:1}],up:{cost:1}},
  // 🔁재변신: 여러 적을 흉내 낼수록
  {id:'retransform',name:'모습 바꾸기',type:'노말',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'mimic'},{k:'draw',n:1}],up:{fx:[{k:'mimic'},{k:'draw',n:2}]}},
  {id:'tfguard',name:'가면 막기',type:'노말',cost:1,kind:'def',r:'C',target:'self',fx:[{k:'blockIfTf',n:6,bonus:4}],up:{fx:[{k:'blockIfTf',n:8,bonus:5}]}},
  {id:'tfjoy',name:'변장 놀이',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',tfJoy:6}],up:{fx:[{k:'self',tfJoy:9}]}},
  {id:'quicktf',name:'순간 변신',type:'노말',cost:0,kind:'skill',r:'U',target:'foe',exhaust:true,fx:[{k:'mimic'},{k:'drawMimic',n:1}],up:{fx:[{k:'mimic'},{k:'drawMimic',n:2}]}},
  {id:'tfstrike',name:'탈바꿈 치기',type:'노말',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgTf',n:6,per:3}],up:{fx:[{k:'dmgTf',n:8,per:4}]}},
  {id:'tfburst',name:'천변만화',type:'노말',cost:2,kind:'atk',r:'R',target:'all',fx:[{k:'dmgTf',n:6,per:4}],up:{fx:[{k:'dmgTf',n:8,per:5}]}},
  {id:'perfecttf',name:'완벽한 변신',type:'노말',cost:1,kind:'skill',r:'R',target:'foe',exhaust:true,fx:[{k:'mimic'},{k:'addMimic',n:2}],up:{fx:[{k:'mimic'},{k:'addMimic',n:3}]}},
  // 해금 📈능력 복사: 적의 공격↑·막기를 빼앗음
  {id:'psychup',name:'자기암시',type:'노말',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'copyAtk',min:1}],up:{fx:[{k:'copyAtk',min:2}]}},
  {id:'snatch',name:'가로채기',type:'악',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'stealBlock'},{k:'block',n:3}],up:{fx:[{k:'stealBlock'},{k:'block',n:6}]}},
  {id:'imitatestat',name:'복제 세포',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',copyBuff:1}],up:{cost:0}},
  {id:'powerswap',name:'파워스웹',type:'에스퍼',cost:1,kind:'skill',r:'U',target:'foe',exhaust:true,fx:[{k:'stealAtk'}],up:{cost:0}},
  {id:'mimicpower',name:'흉내 강타',type:'노말',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgIntent',n:8}],up:{cost:1}},
  {id:'copystats',name:'능력 복사',type:'노말',cost:2,kind:'skill',r:'R',target:'all',exhaust:true,fx:[{k:'stealAtk'},{k:'self',atk:1}],up:{cost:1}},
  // 해금 🪞되돌리기: 맞은 만큼 돌려줌
  {id:'mirrorcoat',name:'미러코트',type:'에스퍼',cost:1,kind:'def',r:'C',target:'self',fx:[{k:'block',n:5},{k:'self',counter:3}],up:{fx:[{k:'block',n:7},{k:'self',counter:4}]}},
  {id:'counter',name:'카운터',type:'격투',cost:1,kind:'def',r:'C',target:'self',fx:[{k:'block',n:4},{k:'self',counter:5}],up:{fx:[{k:'block',n:6},{k:'self',counter:6}]}},
  {id:'metalburst',name:'메탈버스트',type:'강철',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgBlocked',n:4}],up:{fx:[{k:'dmgBlocked',n:6}]}},
  {id:'mirrorbody',name:'거울 몸',type:'강철',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',mirrorBody:3}],up:{fx:[{k:'self',mirrorBody:4}]}},
  {id:'payback',name:'앙갚음',type:'악',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'dmgIfHit',n:7}],up:{fx:[{k:'dmgIfHit',n:10}]}},
  {id:'mirrorshield',name:'거울 반사',type:'에스퍼',cost:2,kind:'skill',r:'R',target:'self',exhaust:true,fx:[{k:'reflectAll'}],up:{cost:1}},
  // 해금 🖌️스케치: 흉내 낸 기술을 덱에 남김
  {id:'sketch',name:'스케치',type:'노말',cost:1,kind:'skill',r:'U',target:'foe',exhaust:true,fx:[{k:'sketch'}],up:{cost:0}},
  {id:'memory',name:'기억의 힘',type:'노말',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmgPerSketch',n:5,per:2}],up:{fx:[{k:'dmgPerSketch',n:7,per:3}]}},
  {id:'recall',name:'떠올리기',type:'노말',cost:0,kind:'skill',r:'C',target:'self',fx:[{k:'fetchSketch',n:1}],up:{fx:[{k:'fetchSketch',n:1},{k:'draw',n:1}]}},
  {id:'sketchblock',name:'그림 방패',type:'노말',cost:1,kind:'def',r:'C',target:'self',fx:[{k:'blockPerSketch',n:6,per:1}],up:{fx:[{k:'blockPerSketch',n:8,per:2}]}},
  {id:'gallery',name:'화랑',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',gallery:2}],up:{fx:[{k:'self',gallery:3}]}},
  {id:'masterpiece',name:'걸작',type:'노말',cost:1,kind:'skill',r:'R',target:'self',exhaust:true,fx:[{k:'drawPerSketch',max:4},{k:'energyNext',n:1}],up:{cost:0}},
  {id:'dittoparade',name:'메타몽 대행진',type:'노말',cost:1,kind:'skill',r:'R',target:'self',exhaust:true,fx:[{k:'addMimic',n:3}],up:{cost:0}},
];
// 스케치(메타몽)로 덱에 남긴 기술은 id로 그때그때 만든다(엔진의 RG_CARD_MAKE.fn)
const RG_CARD_MAKE={fn:null};
const RG_CARD=new Proxy(Object.fromEntries(RG_CARDS.map(c=>[c.id,c])),{get:(t,k)=>t[k]!==undefined||typeof k!=='string'||!RG_CARD_MAKE.fn?t[k]:RG_CARD_MAKE.fn(t,k)});
/* 시작 포켓몬: 체력 · 시작 덱 · 배울 수 있는 기술(보상 후보) — 자기 타입 기술 + 노말 기술 */
const RG_STARTERS=[
  {id:'charmander',gimShort:'🔥 [[열기]] — 불꽃 기술을 쓸수록 쌓여요. 5 이상이면 불꽃 피해 +3',dex:4,name:'파이리',type:'불꽃',hp:80,gimmick:'heat',deck:['scratch','scratch','scratch','scratch','curl','curl','curl','curl','ember','flarecharge'],
   gimText:'🔥 열기: 불꽃 기술을 쓸 때마다 +1(최대 10), 5 이상이면 불꽃 피해 +3, 턴이 끝나면 1 식어요. 꼬리불 특성 맹화: 체력이 ⅓ 이하면 불꽃 기술 ×1.5.',
   paths:['화상 퍼뜨리기 — 도깨비불·회오리불꽃·불꽃엄니·연옥','열기 폭발 — 불씨 모으기·쾌청·오버히트','맹화 — 플레어드라이브·맹화 각성(체력을 내주고 강해짐)'],
   evo:[{dex:5,name:'리자드',hp:12},{dex:6,name:'리자몽',hp:15}],learn:['flamewheel','willowisp','firespin','firefang','flamethrower','heatwave','sunnyday','overheat','inferno','blazeup','flareblitz','smokescreen','nitrocharge','blastburn','incinerate','doubleedge','swordsdance','finalflame','rage']},
  {id:'squirtle',gimShort:'🐢 [[껍질 자세]] ↔ 🌊 [[물살 자세]] — 막을 땐 껍질, 칠 땐 물살',dex:7,name:'꼬부기',type:'물',hp:78,gimmick:'stance',deck:['tackle','tackle','tackle','tackle','curl','curl','curl','withdraw','watergun','surgestance'],
   gimText:'🐢 껍질 자세: 받는 피해 ×0.7 · 주는 피해 ×0.75 · 막기의 절반이 다음 턴까지 남아요(껍질을 열면 절반이 사라짐). 🌊 물살 자세: 주는 피해 ×1.3 · 받는 피해 ×1.25. 상대의 다음 행동을 보고 바꿔요.',
   paths:['철벽 껍질 — 껍질에숨기·철벽·소용돌이(껍질이면 막기)','자세 전환 — 껍질 달인·웨이브태클(바꿀 때마다 막기/피해)','물살 연타 — 물살 가르기·물수리검·아쿠아제트·껍질깨기'],
   evo:[{dex:8,name:'어니부기',hp:12},{dex:9,name:'거북왕',hp:15}],learn:['bubble','aquajet','watershuriken','riptide','rapidspin','aquaring','shellmaster','surf','irondefense','wavecrash','hydropump','shellsmash','aquatail','razorshell','waterpulse','protect','shelter','guardshot','shelltraining','splashguard']},
  {id:'bulbasaur',gimShort:'🌱 [[화분]] — 씨앗을 심으면 매 턴 효과, 가득 차면 [[개화]]',dex:1,name:'이상해씨',type:'풀',hp:88,gimmick:'garden',deck:['vineswing','vineswing','vineswing','vineswing','curl','curl','curl','vinewhip','plantpoison','plantthorn'],
   gimText:'🌱 씨앗 정원(화분 3칸): 씨앗을 심으면 내 턴이 끝날 때마다 효과. 칸이 다 찼는데 또 심으면 가장 오래된 씨앗이 개화(큰 효과). ☠️독씨앗 · 💚생명씨앗 · 🌵가시씨앗.',
   paths:['독 정원 — 독씨앗·독가루·맹독','생명 정원 — 생명씨앗·광합성·메가드레인','가시·개화 — 가시씨앗·개화·화분 늘리기·씨폭탄'],
   evo:[{dex:2,name:'이상해풀',hp:12},{dex:3,name:'이상해꽃',hp:15}],learn:['plantlife','leechseed','razorleaf','poisonpowder','megadrain','bloom','pot','sleeppowder','toxic','synthesis','seedbomb','solarbeam','growth','bulletseed','leafstorm','grassyterrain','ingrain','gigadrain','seedspray','pollenrush','leafarmor']},
  {id:'magikarp',gimShort:'💢 [[격분]] — 맞을 때마다 차요. 가득 차면 이번 전투 동안 [[격노]]',dex:129,name:'잉어킹',type:'물',hp:76,gimmick:'fury',deck:['tackle','tackle','tackle','tackle','karpsplash','karpsplash','karpsplash','karpsplash','flail','waterfall'],
   gimText:'💢 격분: 적에게 맞을 때마다 +2(막아도 차요). 10이 되면 이번 전투 동안 격노 — 몸이 붉게 물들고 공격 피해 ×1.5. 턴이 끝날 때마다 격분 -4, 0이 되면 가라앉아요. 잉어킹일 때는 공격 피해 ×0.75. 1막 보스를 이기면 갸라도스로 진화해 ×1이 되고, 2막 보스를 이기면 격분 8에 격노해요.',
   paths:['버티기 — 비늘 세우기·참기·되받아치기','벼랑 끝 — 바둥바둥·이를 악물기·죽기살기','폭주 — 각성·끓어오르는 분노·분풀이'],
   evo:[{dex:130,name:'갸라도스',hp:10},{dex:130,name:'갸라도스',hp:8}],learn:['brace','revenge','bide','scalearmor','protect','counterstrike','thrash','grit','doubleedge','reversal','karprest','brink','endeavor','bite','twister','awaken','hurricane','longfury','hyperbeam','furyblast','surgepower']},
  {id:'gastly',gimShort:'😪 [[잠기운]] — 쌓이면 적이 [[잠듦]]. 잠든 적은 공격 기술에 맞으면 깨요',dex:92,name:'고오스',type:'고스트',hp:78,gimmick:'dream',deck:['lick','lick','lick','lick','curl','curl','curl','hypnosis','hypnosis','nightshade'],
   gimText:'😪 잠기운: 최면 기술로 쌓여요. 적마다 기준(약한 적 3 · 강적 5 · 보스 7)에 닿으면 잠들어서 행동을 2번 건너뛰어요. 잠들 때마다 기준이 4씩(보스는 8씩) 올라가요. 잠든 적은 공격 기술에 맞으면 깨요 — 변화 기술·독·저주받음·악몽은 깨우지 않아요. 고우스트로 진화하면 기준 -1, 팬텀으로 진화하면 잠든 적이 처음 맞는 공격 한 번은 깨지 않아요.',
   paths:['최면 — 하품·이상한빛·꿈나라','악몽 — 악몽·꿈먹기·나쁜 꿈','그림자 — 놀래키기·섀도볼·섀도다이브(잠든 적을 깨우며 크게)'],
   evo:[{dex:93,name:'고우스트',hp:10},{dex:94,name:'팬텀',hp:12}],learn:['yawn','confuseray','meanlook','disable','deepsleep','dreamland','hypnomist','nightmare','dreameater','hex','baddreams','nightmarex','dreamfeast','nmlord','shadowpunch','astonish','shadowsneak','shadowball','ominouswind','suckerpunch','phantomforce']},
  {id:'ditto',gimShort:'🎭 [[흉내]] — 「변신」으로 고른 적의 기술을 내 카드로',dex:132,name:'메타몽',type:'노말',hp:82,gimmick:'mimic',deck:['transform','mimicmove','mimicmove','mimicmove','mimicmove','tackle','tackle','curl','curl','curl'],
   gimText:'🎭 흉내: 전투를 시작하면 「변신」이 늘 손에 있어요. 적 하나를 골라 쓰면 그 적의 모습이 되고, 흉내 카드(흉내내기 등)가 그 적의 기술로 바뀌어요 — 카드마다 그 적의 기술 하나씩. 기술의 세기는 막에 따라 커지고, 비용은 세기에 따라 0~3. 보스의 기술은 조금 약하게(×0.85) 흉내 내요.',
   paths:['흉내 — 곁눈질·선수 치기·흉내 달인','말랑 — 녹기·끈적끈적·탄성','다시 변신 — 모습 바꾸기·변장 놀이·천변만화'],
   evo:[{dex:132,name:'메타몽',hp:10,mim:1},{dex:132,name:'메타몽',hp:12,mim:2}],learn:['mimicplus','copycat','mimicfetch','mirrormove','mimicmaster','mimicclone','mimicflow','acidarmor','bounce','stickybody','stretch','gooey','reform','elastic','retransform','tfguard','tfjoy','quicktf','tfstrike','tfburst','perfecttf']},
];
/* 노말(무색): 어느 덱에서나 늘 이득인 유틸만. 보상 화면엔 안 나오고 상점·이벤트에서만 */
const RG_NORMAL=['workup','endure','metronome','quickatk','growl','leer','focus','recover','fakeout','swift','safeguard','thief','batonpass','helpinghand','substitute','gigaimpact'];
/* 공용 해금: 여섯 포켓몬 해금 레벨의 합(최대 60)으로 열림 — 여러 포켓몬을 해 볼수록 모두의 보상·상점이 넓어진다 */
const RG_SHARED_UNLOCKS=[{at:5,relics:['widelens','silkscarf'],cards:['fakeout','swift']},{at:10,relics:['moomoomilk','shedshell'],cards:['safeguard','thief']},
  {at:16,relics:['amuletcoin','razorclaw'],cards:['batonpass']},{at:22,relics:['powerherb','expertbelt'],cards:['helpinghand']},{at:30,relics:['shinycharm','assaultvest'],cards:['substitute']},
  {at:38,relics:['weaknesspolicy'],cards:['gigaimpact']},{at:46,relics:['choicescarf']}];
/* 방해 카드: 적이 내 덱에 섞어 넣는다(전투 동안만). 손에서 쓸 수 없고 자리만 차지한다 */
RG_CARDS.push(
  {id:'confusion',name:'혼란',type:'노말',cost:0,kind:'status',r:'X',target:'self',unplayable:true,ethereal:true,fx:[],text:'쓸 수 없음 · 턴이 끝나면 사라짐'},
  {id:'drowsy',name:'졸음',type:'노말',cost:0,kind:'status',r:'X',target:'self',unplayable:true,ethereal:true,fx:[],text:'쓸 수 없음 · 턴이 끝나면 사라짐'},
  {id:'stingcard',name:'박힌 독침',type:'독',cost:0,kind:'status',r:'X',target:'self',unplayable:true,endDmg:2,fx:[],text:'쓸 수 없음 · 손에 남아 있으면 턴 끝에 피해 2'},
  {id:'sticky',name:'끈적실',type:'벌레',cost:1,kind:'status',r:'X',target:'self',fx:[],text:'기력 1을 써서 떼어 냄(사라짐)'});
for(const c of RG_CARDS.slice(-4))RG_CARD[c.id]=c;
/* 적: 슬레이 더 스파이어처럼 "적마다 다른 질문"을 던진다 (docs/ROGUELIKE.md 3절)
   역할: 공격수 · 약화 담당 · 수비수(동료 감싸기) · 충전형(기 모아 한 방) · 도둑(훔치고 도망) · 소환
   특성(traits): fly 비행(피해 절반, 맞을 때마다 1↓, 0이면 추락해 한 턴 쉼) · curl 웅크리기(처음 맞으면 막기) · rage 분노(맞을 때마다 공격↑) · poisonSkin 독가시(때리면 나도 독) · thorns 가시 · phase 2단계(체력 비율에서 패턴 바뀜)
   intent: atk · def · buff · debuff · atkdebuff · charge(기 모으기) · escape · summon · stun(추락)
   pattern: cycle(차례대로) | {first, pick:[[행동,가중치]], noRepeat}. 같은 종이 여럿이면 stagger만큼 엇갈려 시작 */
const RG_FOES={
  rattata:{dex:19,name:'꼬렛',type:'노말',hp:[18,22],stagger:2,moves:{bite:{name:'물기',intent:'atk',dmg:6},charge:{name:'기 모으기',intent:'charge'},hyperfang:{name:'필살앞니',intent:'atk',dmg:14}},
    pattern:{cycle:['bite','bite','charge','hyperfang']}},
  pidgey:{dex:16,name:'구구',type:'비행',hp:[14,17],traits:{fly:2},moves:{gust:{name:'바람일으키기',intent:'atk',dmg:5},sand:{name:'모래뿌리기',intent:'debuff',st:{weak:1}},qa:{name:'전광석화',intent:'atk',dmg:3,hits:2}},
    pattern:{cycle:['sand','gust','qa']}},
  caterpie:{dex:10,name:'캐터피',type:'벌레',hp:[13,16],moves:{string:{name:'실뿜기',intent:'debuff',st:{weak:1},addCards:{id:'sticky',n:1,to:'discard'}},tackle:{name:'몸통박치기',intent:'atk',dmg:5}},pattern:{cycle:['string','tackle','tackle']}},
  weedle:{dex:13,name:'뿔충이',type:'벌레',hp:[14,18],traits:{poisonSkin:1},moves:{sting:{name:'독침',intent:'atkdebuff',dmg:4,st:{poison:2}},horn:{name:'뿔찌르기',intent:'atk',dmg:7}},pattern:{first:'sting',pick:[['sting',2],['horn',2]],noRepeat:2}},
  metapod:{dex:11,name:'단데기',type:'벌레',hp:[22,26],traits:{curl:6},moves:{shield:{name:'감싸기',intent:'def',allyBlock:9},harden:{name:'단단해지기',intent:'def',block:10},tackle:{name:'몸통박치기',intent:'atk',dmg:6}},
    pattern:{cycle:['shield','tackle','shield','harden']}},
  kakuna:{dex:14,name:'딱충이',type:'벌레',hp:[22,26],traits:{curl:6},moves:{harden:{name:'단단해지기',intent:'buff',block:8,selfst:{atk:2}},sting:{name:'독침',intent:'atkdebuff',dmg:4,st:{poison:2},addCards:{id:'stingcard',n:1,to:'discard'}}},pattern:{cycle:['harden','sting','sting']}},
  zubat:{dex:41,name:'주뱃',type:'독',hp:[15,18],traits:{fly:2},moves:{leech:{name:'흡혈',intent:'atk',dmg:5,drain:true},sonic:{name:'초음파',intent:'debuff',addCards:{id:'confusion',n:2,to:'discard'}}},
    pattern:{first:'sonic',pick:[['leech',2],['sonic',1]],noRepeat:2}},
  ekans:{dex:23,name:'아보',type:'독',hp:[20,24],moves:{wrap:{name:'김밥말이',intent:'atkdebuff',dmg:4,st:{weak:1}},sting:{name:'독침',intent:'atkdebuff',dmg:3,st:{poison:4}},glare:{name:'뱀눈초리',intent:'debuff',st:{vuln:2}}},
    pattern:{cycle:['glare','wrap','sting']}},
  rmeowth:{dex:52,name:'로켓단의 나옹',type:'노말',hp:[18,20],moves:{payday:{name:'고양이돈받기',intent:'atk',dmg:4,steal:12},smoke:{name:'연막',intent:'def',block:8},flee:{name:'도망치기',intent:'escape'}},
    pattern:{cycle:['payday','payday','smoke','flee']}},
  // 강적: 덱의 약점을 찌르는 시험
  beedrill:{dex:15,name:'독침붕',type:'벌레',hp:[48,52],elite:true,traits:{rage:1},moves:{twin:{name:'더블니들',intent:'atkdebuff',dmg:4,hits:2,st:{poison:2}},pin:{name:'바늘미사일',intent:'atk',dmg:3,hits:3},charge:{name:'기 모으기',intent:'charge'},jab:{name:'독찌르기',intent:'atkdebuff',dmg:14,st:{poison:3}}},
    pattern:{cycle:['twin','pin','charge','jab']}},
  pidgeotto:{dex:17,name:'피죤',type:'비행',hp:[50,54],elite:true,traits:{fly:4},moves:{wing:{name:'날개치기',intent:'atk',dmg:11},whirl:{name:'날려버리기',intent:'debuff',block:8,addCards:{id:'confusion',n:2,to:'draw'}},qa:{name:'전광석화',intent:'atk',dmg:4,hits:3}},
    pattern:{cycle:['whirl','wing','qa','wing']}},
  arbok:{dex:24,name:'로켓단의 아보크',type:'독',hp:[44,48],elite:true,moves:{glare:{name:'뱀눈초리',intent:'debuff',st:{vuln:2,weak:1}},crunch:{name:'깨물어부수기',intent:'atk',dmg:12},acid:{name:'용해액',intent:'atkdebuff',dmg:6,st:{poison:4}}},
    pattern:{cycle:['glare','crunch','acid','crunch']}},
  // 보스: 체력 반에서 2단계
  butterfree:{dex:12,gim:'veil',name:'숲의 주인 버터플',type:'벌레',hp:[118,118],boss:true,
    traits:{phase:{at:0.5,block:15,text:'버터플이 날개를 크게 펼쳤다! 숲의 가루가 휘몰아친다!',pattern:{cycle:['summon','storm','silver','gale']}}},
    moves:{sleep:{name:'수면가루',intent:'debuff',st:{weak:2},addCards:{id:'drowsy',n:2,to:'draw'}},poison:{name:'독가루',intent:'debuff',st:{poison:5}},
    gust:{name:'바람일으키기',intent:'atk',dmg:14},silver:{name:'은빛바람',intent:'atk',dmg:6,hits:2,selfst:{atk:1}},shield:{name:'방어',intent:'def',block:16},
    summon:{name:'동료 부르기',intent:'summon',summon:'caterpie',block:10},storm:{name:'가루폭풍',intent:'atkdebuff',dmg:5,hits:2,st:{poison:3},addCards:{id:'drowsy',n:1,to:'discard'}},gale:{name:'폭풍',intent:'atk',dmg:20}},
    pattern:{cycle:['sleep','gust','poison','silver','shield','gust']}},
};
// ? 칸 이벤트용 상대
RG_FOES.snorlax={dex:143,name:'잠만보',type:'노말',hp:[70,74],elite:true,traits:{curl:12},moves:{rest:{name:'잠자기',intent:'buff',selfst:{atk:2},block:10},slam:{name:'누르기',intent:'atk',dmg:16},yawn:{name:'하품',intent:'debuff',addCards:{id:'drowsy',n:2,to:'draw'}}},pattern:{cycle:['rest','yawn','slam','rest','slam']}};
/* 저주(덱에 계속 남는 카드)와 이벤트 전용 카드 */
RG_CARDS.push(
  {id:'curse_dizzy',name:'헤롱헤롱',type:'노말',cost:0,kind:'curse',r:'X',target:'self',unplayable:true,fx:[],text:'저주 · 쓸 수 없음'},
  {id:'curse_nightmare',name:'가위눌림',type:'고스트',cost:0,kind:'curse',r:'X',target:'self',unplayable:true,endDmg:1,fx:[],text:'저주 · 손에 남으면 턴 끝에 피해 1'},
  {id:'curse_debt',name:'빚 문서',type:'악',cost:0,kind:'curse',r:'X',target:'self',unplayable:true,fx:[],text:'저주 · 쓸 수 없음 · 상점에서 지우면 공짜'},
  {id:'splash',name:'튀어오르기',type:'노말',cost:0,kind:'skill',r:'X',target:'self',exhaust:true,fx:[],text:'아무 일도 일어나지 않는다… 강화하면?',up:{name:'갸라도스의 분노',text:null,fx:[{k:'dmg',n:30}],target:'foe',kind:'atk',type:'물',cost:1,exhaust:false}});
for(const c of RG_CARDS.slice(-4))RG_CARD[c.id]=c;
/* ? 칸 이벤트 (v1.4) — 슬레이 더 스파이어식 구성
   pool: 'act1'(이 장에서) · 'shrine'(드물게, 한 판에 한 번) · cond: 조건(코인·캐릭터 기믹)이 맞을 때만 나오는 선택지
   단계(stages): 선택지가 다음 단계로 이어질 수 있음(next)
   fx: hp · hpPct · maxHp · coins · card(희귀도) · cardId · remove · upgrade(n) · upgradePick · duplicate · transform(n) · relic · relicId · curse · fight · after · chance[p,성공,실패]
   특수: esc(시도할수록 확률·피해가 오르는 도박) · search(뒤질수록 강적이 깨어날 확률이 오르는 수색) */
const RG_EVENTS=[
  {id:'shiny',pool:'act1',title:'덤불 속 반짝이는 것',img:'item:rare-candy',stages:{start:{text:'가시덤불 깊숙한 곳에서 무언가 반짝인다. 손을 넣으면 따끔할 것 같다.',choices:[
    {label:'손을 넣는다',esc:{base:0.25,step:0.2,hp:3,hpStep:1,win:{relic:1}}},{label:'포기한다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'bag',pool:'act1',title:'쓰러진 트레이너의 가방',img:'item:great-ball',stages:{start:{text:'풀숲에 커다란 가방이 떨어져 있다. 근처에서 날갯소리가… 독침붕 둥지가 가까운 모양이다.',choices:[
    {label:'가방을 뒤진다',search:{chance:[0.2,0.45,0.7],rewards:[{coins:45},{card:'U'},{relic:1}],fight:['beedrill']}},{label:'조용히 떠난다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'ditto',pool:'act1',title:'메타몽의 장난',img:'mon:132',stages:{start:{text:'풀숲의 돌멩이가 갑자기 출렁이더니 내 모습을 흉내 낸다. 메타몽이다! 놀아 줄까?',choices:[
    {label:'흉내 놀이',desc:'기술 1장을 골라 복제',fx:{duplicate:1}},{label:'변신 놀이',desc:'무작위 기술 2장이 다른 기술로 바뀜',fx:{transform:2}},{label:'모른 척한다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'mushroom',pool:'act1',title:'파라스의 버섯밭',img:'mon:46',stages:{start:{text:'커다란 버섯들이 빛을 내며 자라 있다. 버섯 아래 파라스들이 이쪽을 노려본다.',choices:[
    {label:'버섯을 먹는다',desc:'체력 25% 회복 · 저주 「헤롱헤롱」',fx:{hpPct:0.25,curse:'curse_dizzy'}},{label:'버섯을 캐 간다',desc:'파라스 무리와 싸움 → 이기면 코인 +50, 지닌 물건',fx:{fight:['caterpie','weedle','zubat'],after:{coins:50,relic:1}}},{label:'지나간다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'rocket',pool:'act1',title:'로켓단의 통행료',img:'tr:teamrocket',stages:{start:{text:'"거기 서라! 이 길을 지나려면 통행료를 내야 한다!" 나옹이 계산기를 두드린다.',choices:[
    {label:'통행료를 낸다',desc:'코인 -45',cond:{coins:45},fx:{coins:-45}},{label:'맞서 싸운다',desc:'강적 로켓단 → 이기면 코인 +60, 지닌 물건',fx:{fight:['arbok','rmeowth'],after:{coins:60,relic:1}}},{label:'빚을 진다',desc:'저주 「빚 문서」',fx:{curse:'curse_debt'}}]}}},
  {id:'shrine_old',pool:'act1',title:'숲속의 옛 사당',img:'item:revive',stages:{start:{text:'이끼 낀 작은 사당. 오래된 기술서가 놓여 있고, 손을 모으면 마음이 차분해진다.',choices:[
    {label:'기술서를 읽는다',desc:'기술 1장을 골라 강화 · 체력 -5',fx:{upgradePick:1,hp:-5}},{label:'기도한다',desc:'최대 체력 +4',fx:{maxHp:4}}]}}},
  {id:'pikachu',pool:'act1',title:'다친 피카츄',img:'mon:25',stages:{start:{text:'길가에 피카츄 한 마리가 웅크리고 떨고 있다. 다리를 다친 것 같다.',choices:[
    {label:'상처약을 나눠 준다',desc:'코인 -30',cond:{coins:30},fx:{coins:-30},next:'thanks'},{label:'안아서 옮겨 준다',desc:'체력 -8',fx:{hp:-8},next:'thanks'},{label:'지나간다',desc:'아무 일도 없음',fx:{}}]},
    thanks:{text:'피카츄가 기운을 차리고 볼에서 찌릿찌릿 불꽃을 튀긴다. "피카피!" 무언가를 건네준다.',choices:[{label:'고마워!',desc:'최대 체력 +6 · 고급 기술 1장',fx:{maxHp:6,card:'U'}}]}}},
  {id:'magikarp',pool:'act1',title:'수상한 아저씨',img:'mon:129',stages:{start:{text:'"자네, 잉어킹 안 살 텐가? 지금은 이래도 나중엔 아주 대단해진다니까!"',choices:[
    {label:'산다',desc:'코인 -40 · 「튀어오르기」 카드',cond:{coins:40},fx:{coins:-40,cardId:'splash'}},{label:'흥정한다',desc:'50%: 코인 -15로 산다 · 50%: 쫓겨남',fx:{chance:[0.5,{coins:-15,cardId:'splash'},{}]}},{label:'나도 잉어킹이라고 말한다',desc:'아저씨가 놀라서 코인 +30',cond:{gimmick:'fury'},fx:{coins:30}},{label:'됐어요',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'jigglypuff',pool:'act1',title:'푸린의 노래',img:'mon:39',stages:{start:{text:'어디선가 푸린의 노랫소리가 들린다. 듣다 보면 스르르 잠이 올 것 같다…',choices:[
    {label:'끝까지 듣는다',desc:'체력 18 회복 · 자는 동안 코인을 잃을지도',fx:{hp:18,chance:[0.5,{coins:-30},{}]}},{label:'귀를 막고 지나간다',desc:'체력 -3',fx:{hp:-3}}]}}},
  {id:'campfire',pool:'act1',title:'꺼져 가는 모닥불',img:'item:fire-stone',stages:{start:{text:'누군가 쓰다 남긴 모닥불이 희미하게 남아 있다.',choices:[
    {label:'불을 쬔다',desc:'체력 10 회복',fx:{hp:10}},{label:'꼬리불을 옮겨 붙인다',desc:'「뜨거운바위」',cond:{gimmick:'heat'},fx:{relicId:'heatrock'}},{label:'잿더미를 뒤진다',desc:'기술 1장 지우기',fx:{remove:1}}]}}},
  {id:'lake',pool:'act1',title:'고요한 호수',img:'item:water-stone',stages:{start:{text:'숲 한가운데 맑은 호수. 물속에 무언가 가라앉아 있다.',choices:[
    {label:'물을 마신다',desc:'체력 8 회복',fx:{hp:8}},{label:'잠수해서 연습한다',desc:'무작위 기술 2장 강화',cond:{gimmick:'stance'},fx:{upgrade:2}},{label:'물줄기를 거슬러 오른다',desc:'「잉어킹 비늘」',cond:{gimmick:'fury'},fx:{relicId:'karpscale'}},{label:'건져 올린다',desc:'체력 -6 · 50%: 지닌 물건',fx:{hp:-6,chance:[0.5,{relic:1},{coins:20}]}}]}}},
  {id:'flowers',pool:'act1',title:'이상해꽃의 꽃밭',img:'mon:3',stages:{start:{text:'거대한 이상해꽃이 꽃밭 한가운데서 햇볕을 쬐고 있다. 달콤한 향기가 퍼진다.',choices:[
    {label:'향기를 맡는다',desc:'체력 12 회복',fx:{hp:12}},{label:'씨앗을 나눠 받는다',desc:'「큰뿌리」',cond:{gimmick:'garden'},fx:{relicId:'bigroot'}},{label:'꿀을 모은다',desc:'코인 +30 · 저주 「가위눌림」',fx:{coins:30,curse:'curse_nightmare'}}]}}},
  // v4: 숲 사건 추가
  {id:'tm',pool:'act1',title:'떨어진 기술머신',img:'mon:137',stages:{start:{text:'풀숲 사이에 반짝이는 원반이 떨어져 있다. 옆에서 폴리곤이 원반을 쿡쿡 찌르며 무언가를 읽어 내려 한다.',choices:[
    {label:'기술머신을 읽는다',desc:'노말 기술 3장 중 1장',fx:{normal:1}},{label:'폴리곤에게 준다',desc:'무작위 기술 1장 강화',fx:{upgrade:1}},{label:'팔려고 챙긴다',desc:'코인 +35',fx:{coins:35}}]}}},
  {id:'oddish',pool:'act1',title:'뚜벅쵸의 밤 산책',img:'mon:43',stages:{start:{text:'해 질 녘, 뚜벅쵸들이 줄지어 걸어간다. 맨 뒤의 한 마리가 자꾸 이쪽을 돌아본다.',choices:[
    {label:'줄 끝에 따라간다',desc:'체력 -5 · 기술 1장을 골라 강화',fx:{hp:-5,upgradePick:1}},{label:'떨어진 잎을 줍는다',desc:'체력 8 회복',fx:{hp:8}},{label:'길을 비켜 준다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'coinflip',pool:'act1',title:'나옹의 동전 던지기',img:'mon:52',stages:{start:{text:'나옹이 반짝이는 동전을 발톱으로 튕기며 다가온다. "앞이냐, 뒤냐? 맞히면 두 배다옹!"',choices:[
    {label:'앞!',desc:'코인 -25 · 50%: 코인 +60',cond:{coins:25},fx:{coins:-25,chance:[0.5,{coins:60},{}]}},{label:'동전을 낚아챈다',desc:'나옹과 싸움 → 이기면 코인 +45',fx:{fight:['rmeowth'],after:{coins:45}}},{label:'사양한다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'snorlax',pool:'act1',title:'길을 막은 잠만보',img:'mon:143',stages:{start:{text:'커다란 잠만보가 길 한복판에서 코를 골고 있다. 배 위에 나무열매가 잔뜩 쌓여 있다.',choices:[
    {label:'열매를 몰래 집는다',desc:'60%: 지닌 물건 · 40%: 깔려서 체력 -12',fx:{chance:[0.6,{relic:1},{hp:-12}]}},{label:'옆에서 같이 잔다',desc:'체력 20 회복 · 저주 「헤롱헤롱」',fx:{hp:20,curse:'curse_dizzy'}},{label:'빙 돌아간다',desc:'체력 -4',fx:{hp:-4}}]}}},
  // v5: 숲 사건 더
  {id:'nest',pool:'act1',title:'구구의 둥지',img:'mon:16',stages:{start:{text:'나뭇가지 사이 둥지에서 구구 알 하나가 굴러떨어지려 한다. 어미는 보이지 않는다.',choices:[
    {label:'알을 받아 둥지에 올린다',desc:'체력 -6 · 최대 체력 +5',fx:{hp:-6,maxHp:5}},{label:'둥지 밑을 뒤진다',desc:'50%: 코인 +40 · 50%: 구구 무리와 싸움(이기면 코인 +50)',fx:{chance:[0.5,{coins:40},{fight:['pidgey','pidgeotto'],after:{coins:50}}]}},{label:'지나간다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'abra',pool:'act1',title:'잠든 캐이시',img:'mon:63',stages:{start:{text:'나무 그늘에서 캐이시가 꾸벅꾸벅 졸고 있다. 눈을 뜨는 순간 사라져 버릴 것이다.',choices:[
    {label:'살금살금 다가간다',desc:'40%: 붙잡음 · 60%: 순간이동으로 사라짐',fx:{chance:[0.4,{go:'caught'},{}]}},{label:'순간이동을 흉내 낸다',desc:'기술 1장을 골라 복제',cond:{gimmick:'mimic'},fx:{duplicate:1}},{label:'깨지 않게 지나간다',desc:'체력 5 회복',fx:{hp:5}}]},
    caught:{text:'캐이시가 눈을 비비더니 이마에 손가락을 댄다. 머릿속에 무언가 흘러 들어온다.',choices:[{label:'가르침을 받는다',desc:'기술 1장을 골라 강화',fx:{upgradePick:1}},{label:'숟가락을 얻는다',desc:'지닌 물건',fx:{relic:1}}]}}},
  {id:'well',pool:'act1',title:'소원의 우물',img:'mon:175',stages:{start:{text:'이끼 낀 우물 가장자리에 토게피가 앉아 있다. 바닥에는 동전이 수북하다.',choices:[
    {label:'동전을 던지고 빈다',desc:'코인 -20 · 50%: 최대 체력 +6 · 50%: 체력 15 회복',cond:{coins:20},fx:{coins:-20,chance:[0.5,{maxHp:6},{hp:15}]}},{label:'나쁜 기운을 씻는다',desc:'저주 모두 지우기',cond:{curse:1},fx:{cleanse:1}},{label:'동전을 몇 개 줍는다',desc:'코인 +30 · 저주 「헤롱헤롱」',fx:{coins:30,curse:'curse_dizzy'}}]}}},
  {id:'sandshrew',pool:'act1',title:'모래두지의 굴',img:'mon:27',stages:{start:{text:'모래두지가 땅을 파다 말고 이쪽을 본다. 굴 속에서 반짝이는 것이 보인다.',choices:[
    {label:'같이 땅을 판다',desc:'체력 -6 · 무작위 기술 1장 강화 · 코인 +25',fx:{hp:-6,upgrade:1,coins:25}},{label:'모래 목욕을 한다',desc:'체력 10 회복',fx:{hp:10}},{label:'지나간다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'youngster',pool:'act1',title:'반바지 꼬마',img:'mon:20',stages:{start:{text:'"내 레트라는 그냥 레트라가 아니야! 상위 1%라고!" 꼬마가 가슴을 편다.',choices:[
    {label:'승부한다',desc:'레트라와 싸움 → 이기면 코인 +40',fx:{fight:['raticate'],after:{coins:40}}},{label:'칭찬해 준다',desc:'꼬마가 기뻐서 코인 +15',fx:{coins:15}},{label:'눈을 피한다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'clefairy',pool:'act1',title:'달맞이 춤',img:'mon:35',stages:{start:{text:'달빛 아래 삐삐들이 둥글게 모여 춤을 춘다. 가운데에 작은 돌 조각이 빛난다.',choices:[
    {label:'함께 춤춘다',desc:'무작위 기술 1장이 다른 기술로 바뀜 · 최대 체력 +3',fx:{transform:1,maxHp:3}},{label:'돌 조각을 줍는다',desc:'60%: 지닌 물건 · 40%: 저주 「헤롱헤롱」',fx:{chance:[0.6,{relic:1},{curse:'curse_dizzy'}]}},{label:'달빛 꿈을 꾼다',desc:'「달빛 레이스」',cond:{gimmick:'dream'},fx:{relicId:'moonlace'}},{label:'몰래 지켜본다',desc:'체력 8 회복',fx:{hp:8}}]}}},
  // v6: 나쁜 사건 — 공짜로 지나갈 수 없음. 덜 나쁜 쪽을 고른다
  {id:'b_swarm',bad:true,pool:'act1',title:'벌레 떼의 습격',img:'mon:15',stages:{start:{text:'윙윙거리는 소리가 사방에서 몰려온다! 숨을 곳이 없다.',choices:[
    {label:'맞서 싸운다',desc:'뿔충이·캐터피 무리와 싸움',fx:{fight:['weedle','weedle','caterpie']}},{label:'덤불로 뛰어든다',desc:'체력 -12',fx:{hp:-12}},{label:'가방을 던지고 도망친다',desc:'코인 절반을 잃음',fx:{coinsMul:0.5}}]}}},
  {id:'b_swamp',bad:true,pool:'act1',title:'늪에 빠졌다',img:'mon:194',stages:{start:{text:'발이 늪에 쑥 빠졌다. 움직일수록 더 깊이 빨려 들어간다. 우파가 물끄러미 쳐다본다.',choices:[
    {label:'힘으로 빠져나온다',desc:'체력 -10',fx:{hp:-10}},{label:'짐을 버린다',desc:'지닌 물건 1개(무작위)를 잃음',cond:{relics:1},fx:{loseRelic:1}},{label:'우파에게 도와 달라고 한다',desc:'코인 -40',cond:{coins:40},fx:{coins:-40}}]}}},
  {id:'b_spearow',bad:true,pool:'act1',title:'깨비참 떼',img:'mon:21',stages:{start:{text:'반짝이는 것을 노리는 깨비참 떼가 하늘에서 내리꽂힌다!',choices:[
    {label:'쫓아낸다',desc:'깨비참 둘과 싸움',fx:{fight:['spearow','spearow']}},{label:'코인을 던져 준다',desc:'코인 -35',fx:{coins:-35}},{label:'몸으로 막는다',desc:'체력 -9',fx:{hp:-9}}]}}},
  {id:'b_spores',bad:true,pool:'act1',title:'독버섯 포자',img:'mon:47',stages:{start:{text:'보랏빛 포자가 바람을 타고 날아든다. 숨을 쉬면 머리가 핑 돈다.',choices:[
    {label:'숨을 참고 달린다',desc:'체력 -8 · 최대 체력 -2',fx:{hp:-8,maxHp:-2}},{label:'그대로 맞는다',desc:'저주 「헤롱헤롱」',fx:{curse:'curse_dizzy'}},{label:'기술서로 얼굴을 가린다',desc:'강화된 기술 1장(무작위)이 원래대로',cond:{upgraded:1},fx:{unupgrade:1}}]}}},
  {id:'b_lost',bad:true,pool:'act1',title:'안개 속에서 길을 잃다',img:'mon:41',stages:{start:{text:'짙은 안개 속에서 길을 잃었다. 주뱃의 날갯소리만 메아리친다.',choices:[
    {label:'무작정 걷는다',desc:'체력 -6 · 50%: 체력 -6 더',fx:{hp:-6,chance:[0.5,{hp:-6},{}]}},{label:'날갯소리를 따라간다',desc:'주뱃 무리와 싸움',fx:{fight:['zubat','zubat','zubat']}},{label:'지나가던 사람에게 지도를 산다',desc:'코인 -30',fx:{coins:-30}}]}}},
  // ---- 2·3막: 지역마다 그곳다운 사건 (v3.2) ----
  {id:'r_generator',pool:'map',map:'powerplant',title:'멈춘 발전기',img:'mon:81',stages:{start:{text:'낡은 발전기가 멈춰 있다. 코일 몇 마리가 주변을 맴돌며 전기가 다시 흐르기를 기다린다.',choices:[
    {label:'몸으로 전기를 흘린다',desc:'체력 -10 · 무작위 기술 2장 강화',fx:{hp:-10,upgrade:2}},
    {label:'부품을 뜯어 간다',desc:'50%: 지닌 물건 · 50%: 찌리리공 무리와 싸움(이기면 코인 +60)',fx:{chance:[0.5,{relic:1},{fight:['voltorb','voltorb','magnemite'],after:{coins:60}}]}},
    {label:'지나간다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'r_grave',pool:'map',map:'tower',title:'이름 없는 무덤',img:'mon:104',stages:{start:{text:'탑 꼭대기, 향이 꺼진 작은 무덤 앞에서 탕구리가 혼자 울고 있다. 차가운 기운이 등 뒤를 스친다.',choices:[
    {label:'향을 피워 준다',desc:'코인 -30 · 최대 체력 +4 · 기술(저주 포함) 1장 지우기',cond:{coins:30},fx:{coins:-30,maxHp:4,remove:1}},
    {label:'제물을 챙긴다',desc:'지닌 물건 · 저주 「가위눌림」',fx:{relic:1,curse:'curse_nightmare'}},
    {label:'조용히 기도한다',desc:'체력 15 회복',fx:{hp:15}}]}}},
  {id:'r_slots',pool:'map',map:'rocket',title:'게임코너 슬롯머신',img:'mon:52',stages:{start:{text:'아지트 지하의 게임코너. 낡은 슬롯머신이 번쩍인다. 안쪽에는 로켓단 금고가 보인다.',choices:[
    {label:'한 판 돌린다',desc:'코인 -30 · 40%: 코인 +100',cond:{coins:30},fx:{coins:-30,chance:[0.4,{coins:100},{}]}},
    {label:'금고를 연다',desc:'강적 로켓단 간부와 싸움 → 이기면 코인 +80 · 희귀 기술',fx:{fight:['weezing','arbok'],after:{coins:80,card:'R'}}},
    {label:'나간다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'r_ice',pool:'map',map:'seafoam',title:'얼음 속의 그림자',img:'mon:87',stages:{start:{text:'두꺼운 얼음벽 속에 무언가 갇혀 있다. 깨려면 몸이 꽁꽁 얼 것 같다. 옆 웅덩이에서는 쥬레곤이 헤엄친다.',choices:[
    {label:'얼음을 깬다',desc:'체력 -12 · 희귀 기술 3장 중 1장',fx:{hp:-12,card:'R'}},
    {label:'쥬레곤과 헤엄친다',desc:'체력 20 회복',fx:{hp:20}},
    {label:'찬물에서 수련한다',desc:'무작위 기술 3장 강화',cond:{gimmick:'stance'},fx:{upgrade:3}}]}}},
  {id:'r_forge',pool:'map',map:'volcano',title:'용암 옆 대장간',img:'mon:126',stages:{start:{text:'부글부글 끓는 용암 옆에 오래된 대장간이 있다. 이 불이라면 기술을 단단히 벼릴 수 있을 것 같다.',choices:[
    {label:'불 속에서 단련한다',desc:'체력 -15 · 무작위 기술 1장 강화 · 기술 1장을 골라 강화',fx:{hp:-15,upgrade:1,upgradePick:1}},
    {label:'꼬리불에 용암을 머금는다',desc:'「용암 심장」',cond:{gimmick:'heat'},fx:{relicId:'magmaheart'}},
    {label:'온천에 몸을 담근다',desc:'체력 30% 회복',fx:{hpPct:0.3}}]}}},
  {id:'r_rival',pool:'map',map:'victory',title:'수련 중인 트레이너',img:'mon:68',stages:{start:{text:'"거기 너! 여기까지 왔으면 실력이 있겠군. 한판 붙자!" 근육질 트레이너가 괴력몬과 길을 막는다.',choices:[
    {label:'승부한다',desc:'강적 괴력몬 → 이기면 지닌 물건 · 코인 +60',fx:{fight:['machamp'],after:{relic:1,coins:60}}},
    {label:'함께 수련한다',desc:'체력 -8 · 최대 체력 +8',fx:{hp:-8,maxHp:8}},
    {label:'바위길로 돌아간다',desc:'체력 -5',fx:{hp:-5}}]}}},
  {id:'r_safari',pool:'map',map:'safari',title:'사파리볼 세 개',img:'mon:115',stages:{start:{text:'관리인이 사파리볼을 건넨다. "던져 봐! 뭐가 걸릴지는 나도 몰라." 저쪽 풀숲에서 뿔카노가 콧김을 내뿜는다.',choices:[
    {label:'볼을 던진다',desc:'지닌 물건 · 고급 기술 · 코인 +60 중 하나',fx:{chance:[0.34,{relic:1},{chance:[0.5,{card:'U'},{coins:60}]}]}},
    {label:'먹이를 뿌린다',desc:'코인 -25 · 다음 2번의 전투에서 적 체력 -40%',cond:{coins:25},fx:{coins:-25,easyFights:2}},
    {label:'돌을 던진다',desc:'뿔카노·켄타로스와 싸움 → 이기면 고급 기술',fx:{fight:['rhyhorn','tauros'],after:{card:'U'}}}]}}},
  {id:'r_presence',pool:'map',map:'cerulean',title:'동굴 깊은 곳의 기척',img:'mon:150',stages:{start:{text:'동굴 가장 깊은 곳에서 엄청난 기운이 느껴진다. 무언가가 이쪽을 시험하는 것 같다…',choices:[
    {label:'기운에 맞선다',desc:'최대 체력 -6 · 희귀 기술 3장 중 1장 · 무작위 기술 1장 강화',fx:{maxHp:-6,upgrade:1,card:'R'}},
    {label:'마음을 비운다',desc:'기술 1장 지우기',fx:{remove:1}},
    {label:'돌아선다',desc:'체력 10 회복',fx:{hp:10}}]}}},
  // v5: 지역 사건 더
  {id:'r_raichu',pool:'map',map:'powerplant',title:'과충전된 라이츄',img:'mon:26',stages:{start:{text:'전선을 잔뜩 물어뜯은 라이츄가 온몸에서 불꽃을 튀긴다. 가까이 가면 찌릿할 것 같다.',choices:[
    {label:'전기를 빼 준다',desc:'체력 -12 · 최대 체력 +6',fx:{hp:-12,maxHp:6}},{label:'고무장갑을 산다',desc:'코인 -25 · 무작위 기술 2장 강화',cond:{coins:25},fx:{coins:-25,upgrade:2}},{label:'에레브가 끼어든다',desc:'에레브와 싸움 → 이기면 지닌 물건',fx:{fight:['electabuzz'],after:{relic:1}}}]}}},
  {id:'r_possessed',pool:'map',map:'tower',title:'홀린 수행자',img:'mon:94',stages:{start:{text:'수행자가 허공을 보며 중얼거린다. 등 뒤에 커다란 그림자가 히죽 웃고 있다.',choices:[
    {label:'부적을 붙인다',desc:'체력 -5 · 저주 모두 지우기',cond:{curse:1},fx:{hp:-5,cleanse:1}},{label:'그림자와 거래한다',desc:'최대 체력 -5 · 지닌 물건 1개(무작위)를 잃음 · 희귀 지닌 물건',cond:{relics:1},fx:{maxHp:-5,swapRelic:'R'}},{label:'함께 악몽을 꾼다',desc:'무작위 기술 2장 강화',cond:{gimmick:'dream'},fx:{upgrade:2}},{label:'도망친다',desc:'체력 -6',fx:{hp:-6}}]}}},
  {id:'r_lab',pool:'map',map:'rocket',title:'로켓단 실험실',img:'mon:88',stages:{start:{text:'수상한 약병이 늘어선 실험실. 질뻐기가 바닥에서 꿈틀거린다. "실험 대상 모집 중"이라는 쪽지가 붙어 있다.',choices:[
    {label:'실험약을 마신다',desc:'50%: 최대 체력 +10 · 50%: 체력 -8 · 저주 「가위눌림」',fx:{chance:[0.5,{maxHp:10},{hp:-8,curse:'curse_nightmare'}]}},{label:'연구 자료를 훔친다',desc:'질뻐기·또도가스와 싸움 → 이기면 희귀 기술',fx:{fight:['muk','weezing'],after:{card:'R'}}},{label:'나간다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'r_lapras',pool:'map',map:'seafoam',title:'라프라스의 노래',img:'mon:131',stages:{start:{text:'안개 낀 물가에서 라프라스가 낮게 노래한다. 등에 타라는 듯 고개를 숙인다.',choices:[
    {label:'등에 탄다',desc:'체력 15 회복 · 다음 전투에서 적 체력 -40%',fx:{hp:15,easyFights:1}},{label:'노래를 배운다',desc:'노말 기술 3장 중 1장',fx:{normal:1}},{label:'파도를 타며 수련한다',desc:'무작위 기술 2장 강화 · 최대 체력 +4',cond:{gimmick:'stance'},fx:{upgrade:2,maxHp:4}}]}}},
  {id:'r_arcanine',pool:'map',map:'volcano',title:'용암 길의 윈디',img:'mon:59',stages:{start:{text:'용암 길 끝에서 윈디가 지친 듯 엎드려 있다. 갈기에 화산재가 잔뜩 엉겨 붙었다.',choices:[
    {label:'갈기를 빗어 준다',desc:'60%: 최대 체력 +6 · 40%: 깨물려서 체력 -10',fx:{chance:[0.6,{maxHp:6},{hp:-10}]}},{label:'함께 포효한다',desc:'「불꽃 문장」',cond:{gimmick:'heat'},fx:{relicId:'flameemblem'}},{label:'온천 달걀을 나눠 먹는다',desc:'코인 -15 · 체력 20 회복',cond:{coins:15},fx:{coins:-15,hp:20}}]}}},
  {id:'r_statue',pool:'map',map:'victory',title:'챔피언의 석상',img:'item:revive',stages:{start:{text:'길 한가운데 옛 챔피언의 석상이 서 있다. 받침돌에 "끝까지 포기하지 마라"라고 새겨져 있다.',choices:[
    {label:'석상에 손을 얹는다',desc:'체력 -8 · 기술 1장을 골라 강화',fx:{hp:-8,upgradePick:1}},{label:'석상을 닦아 준다',desc:'최대 체력 +5',fx:{maxHp:5}},{label:'받침돌 장식을 떼어 간다',desc:'코인 +50 · 저주 「헤롱헤롱」',fx:{coins:50,curse:'curse_dizzy'}}]}}},
  {id:'r_scyther',pool:'map',map:'safari',title:'스라크의 결투장',img:'mon:123',stages:{start:{text:'풀이 동그랗게 베인 빈터. 스라크와 쁘사이저가 서로를 노려보고 있다.',choices:[
    {label:'둘 다 상대한다',desc:'스라크·쁘사이저와 싸움 → 이기면 지닌 물건',fx:{fight:['scyther','pinsir'],after:{relic:1}}},{label:'풀베기를 돕는다',desc:'기술 1장 지우기',fx:{remove:1}},{label:'사진만 찍는다',desc:'코인 +30',fx:{coins:30}}]}}},
  {id:'r_mirror',pool:'map',map:'cerulean',title:'거울 동굴',img:'mon:132',stages:{start:{text:'동굴 벽이 거울처럼 매끄럽다. 비친 모습이 나보다 반 박자 늦게 움직인다.',choices:[
    {label:'비친 나를 따라 한다',desc:'체력 -10 · 기술 1장을 골라 복제',fx:{hp:-10,duplicate:1}},{label:'거울 조각과 바꾼다',desc:'지닌 물건 1개(무작위)를 잃음 · 고급 이상 지닌 물건',cond:{relics:1},fx:{swapRelic:'U'}},{label:'거울 속으로 들어간다',desc:'「흉내 가면」',cond:{gimmick:'mimic'},fx:{relicId:'mimicmask'}},{label:'돌아 나온다',desc:'체력 8 회복',fx:{hp:8}}]}}},
  // 2·3막 어디서나
  {id:'l_daycare',pool:'late',title:'키우미집',img:'mon:113',stages:{start:{text:'"잠깐 맡겨 주면 우리가 단련시켜 줄게요!" 키우미집 할머니가 손짓한다.',choices:[
    {label:'맡긴다',desc:'코인 -40 · 최대 체력 +5 · 기술 1장을 골라 강화',cond:{coins:40},fx:{coins:-40,maxHp:5,upgradePick:1}},
    {label:'구경만 한다',desc:'체력 8 회복',fx:{hp:8}}]}}},
  {id:'l_peddler',pool:'late',title:'떠돌이 상인',img:'mon:53',stages:{start:{text:'커다란 짐을 진 상인이 손을 흔든다. "좋은 물건 있어요~ 쓰던 기술도 사 드려요!"',choices:[
    {label:'물건을 산다',desc:'코인 -70 · 지닌 물건',cond:{coins:70},fx:{coins:-70,relic:1}},
    {label:'기술을 판다',desc:'기술 1장 지우기 · 코인 +40',fx:{coins:40,remove:1}},
    {label:'지나간다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'l_dojo',pool:'late',title:'격투 도장',img:'mon:107',stages:{start:{text:'"도장 깨기냐, 수련이냐!" 낡은 도장 안에서 기합 소리가 쩌렁쩌렁 울린다.',choices:[
    {label:'도장 깨기',desc:'근육몬 둘과 싸움 → 이기면 지닌 물건',fx:{fight:['machoke','machoke'],after:{relic:1}}},{label:'수련한다',desc:'체력 -10 · 무작위 기술 2장 강화',fx:{hp:-10,upgrade:2}},{label:'인사만 하고 나온다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'l_lab',pool:'late',title:'연구소 조수',img:'mon:63',stages:{start:{text:'연구소 조수가 캐이시와 함께 기술 기록을 정리하고 있다. "여행 기록을 보여 주면 답례할게요!"',choices:[
    {label:'기록을 보여 준다',desc:'노말 기술 3장 중 1장 · 코인 +20',fx:{coins:20,normal:1}},{label:'기록을 바꿔 본다',desc:'무작위 기술 2장이 다른 기술로 바뀜 · 최대 체력 +3',fx:{transform:2,maxHp:3}},{label:'지나간다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'l_market',pool:'late',title:'마임맨의 노점',img:'mon:122',stages:{start:{text:'길가에 노점이 줄지어 있다. 마임맨이 보이지 않는 진열대를 가리키며 손짓한다.',choices:[
    {label:'기술서를 산다',desc:'코인 -45 · 노말 기술 3장 중 1장',cond:{coins:45},fx:{coins:-45,normal:1}},{label:'보이지 않는 물건을 산다',desc:'코인 -20 · 50%: 지닌 물건',cond:{coins:20},fx:{coins:-20,chance:[0.5,{relic:1},{}]}},{label:'구경만 한다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'l_fossil',pool:'late',title:'절벽 속 화석',img:'mon:138',stages:{start:{text:'무너진 절벽 틈에 소용돌이무늬 화석이 박혀 있다. 캐내려면 손이 꽤 다칠 것 같다.',choices:[
    {label:'맨손으로 캐낸다',desc:'체력 -10 · 지닌 물건',fx:{hp:-10,relic:1}},{label:'연구소에 위치를 알린다',desc:'코인 +50',fx:{coins:50}},{label:'그냥 둔다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'l_wisp',pool:'late',title:'밤길의 도깨비불',img:'mon:92',stages:{start:{text:'어두운 길 저편에서 푸른 불빛이 흔들린다. 따라오라는 듯 깜빡인다.',choices:[
    {label:'따라간다',desc:'50%: 희귀 기술 3장 중 1장 · 50%: 저주 「가위눌림」',fx:{chance:[0.5,{card:'R'},{curse:'curse_nightmare'}]}},{label:'불빛에게 손을 흔든다',desc:'최대 체력 +3',fx:{maxHp:3}},{label:'눈을 감고 지나간다',desc:'체력 6 회복',fx:{hp:6}}]}}},
  {id:'l_eevee',pool:'late',title:'이브이와 진화의 돌',img:'mon:133',stages:{start:{text:'이브이가 돌 세 개 앞에서 한참을 고민하고 있다. 하나를 골라 주면 고마워할 것 같다.',choices:[
    {label:'불꽃의돌',desc:'체력 -6 · 무작위 기술 2장 강화',fx:{hp:-6,upgrade:2}},{label:'물의돌',desc:'체력 25% 회복',fx:{hpPct:0.25}},{label:'천둥의돌',desc:'코인 +40 · 기술 1장 지우기',fx:{coins:40,remove:1}}]}}},
  // v5: 2·3막 사건 더
  {id:'l_casino',pool:'late',title:'두 배냐 전부냐',img:'mon:202',stages:{start:{text:'마자용을 앞세운 도박사가 컵 세 개를 섞는다. "공이 든 컵을 맞히면 두 배!"',choices:[
    {label:'건다',desc:'코인 -40 · 50%: 맞힘 · 50%: 꽝',cond:{coins:40},fx:{coins:-40,chance:[0.5,{go:'win'},{}]}},{label:'지나간다',desc:'아무 일도 없음',fx:{}}]},
    win:{text:'맞혔다! 테이블 위에 코인 80이 쌓였다. 도박사가 씩 웃는다. "한 번 더?"',choices:[{label:'챙긴다',desc:'코인 +80',fx:{coins:80}},{label:'한 번 더!',desc:'50%: 코인 +200 · 50%: 전부 잃음',fx:{chance:[0.5,{coins:200},{}]}}]}}},
  {id:'l_hospital',pool:'late',title:'시골 진료소',img:'mon:242',stages:{start:{text:'작은 진료소에서 해피너스가 붕대를 정리하고 있다. 벽에 진료비가 적혀 있다.',choices:[
    {label:'치료받는다',desc:'코인 -30 · 체력 50% 회복',cond:{coins:30},fx:{coins:-30,hpPct:0.5}},{label:'나쁜 기운을 상담한다',desc:'코인 -40 · 저주 모두 지우기',cond:{coins:40,curse:1},fx:{coins:-40,cleanse:1}},{label:'일을 돕는다',desc:'체력 -5 · 코인 +35',fx:{hp:-5,coins:35}}]}}},
  {id:'l_trade',pool:'late',title:'루브도의 교환소',img:'mon:235',stages:{start:{text:'루브도가 꼬리 붓으로 간판을 그리고 있다. "무엇이든 바꿔 드립니다."',choices:[
    {label:'지닌 물건을 바꾼다',desc:'지닌 물건 1개(무작위)를 잃음 · 고급 이상 지닌 물건',cond:{relics:1},fx:{swapRelic:'U'}},{label:'기술을 바꾼다',desc:'기술 1장을 골라 다른 기술로 변신',fx:{transformPick:1}},{label:'그림을 산다',desc:'코인 -30 · 무작위 기술 1장 강화 · 최대 체력 +3',cond:{coins:30},fx:{coins:-30,upgrade:1,maxHp:3}}]}}},
  {id:'l_storm',pool:'late',title:'번개 치는 고원',img:'mon:145',stages:{start:{text:'하늘이 갑자기 어두워지더니 번개가 쏟아진다. 구름 사이로 거대한 새의 그림자가 스친다.',choices:[
    {label:'번개 속으로 달린다',desc:'체력 -12 · 무작위 기술 2장 강화',fx:{hp:-12,upgrade:2}},{label:'떨어진 깃털을 쫓는다',desc:'35%: 희귀 기술 3장 중 1장 · 65%: 체력 -15',fx:{chance:[0.35,{card:'R'},{hp:-15}]}},{label:'바위 밑에 숨는다',desc:'체력 6 회복',fx:{hp:6}}]}}},
  {id:'l_slowpoke',pool:'late',title:'멍때리는 야돈',img:'mon:79',stages:{start:{text:'야돈이 꼬리를 물에 담근 채 하루 종일 멍하니 있다. 꼬리 끝에 셀러가 슬금슬금 다가간다.',choices:[
    {label:'옆에서 같이 멍때린다',desc:'체력 20 회복',fx:{hp:20}},{label:'셀러를 떼어 준다',desc:'셀러와 싸움 → 이기면 코인 +50 · 지닌 물건',fx:{fight:['shellder','cloyster'],after:{coins:50,relic:1}}},{label:'같이 꼬리를 담근다',desc:'「금빛 비늘」',cond:{gimmick:'fury'},fx:{relicId:'goldscale'}}]}}},
  {id:'l_bounty',pool:'late',title:'현상금 수배지',img:'mon:24',stages:{start:{text:'게시판에 수배지가 붙어 있다. "마을을 습격한 아보크와 골뱃. 현상금 두둑이 드림."',choices:[
    {label:'사냥에 나선다',desc:'아보크·골뱃과 싸움 → 이기면 코인 +90',fx:{fight:['arbok','golbat'],after:{coins:90}}},{label:'목격 정보만 판다',desc:'코인 +25',fx:{coins:25}},{label:'지나간다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'l_unown',pool:'late',title:'안농의 벽화',img:'mon:201',stages:{start:{text:'무너진 유적 벽에 이상한 글자들이 빼곡하다. 글자 하나하나가 살아 있는 것처럼 꿈틀거린다.',choices:[
    {label:'글자를 읽는다',desc:'기술 1장 지우기 · 무작위 기술 1장 강화',fx:{remove:1,upgrade:1}},{label:'탁본을 떠서 판다',desc:'코인 +45',fx:{coins:45}},{label:'글자를 따라 그린다',desc:'체력 -6 · 기술 1장을 골라 복제',fx:{hp:-6,duplicate:1}}]}}},
  {id:'l_feather',pool:'late',title:'무지개 깃털',img:'mon:250',stages:{start:{text:'하늘에서 일곱 빛깔 깃털 하나가 천천히 내려앉는다. 손에 쥐면 따뜻하다.',choices:[
    {label:'깃털을 품는다',desc:'체력 모두 회복 · 최대 체력 -3',fx:{hpPct:1,maxHp:-3}},{label:'깃털로 몸을 씻는다',desc:'저주 모두 지우기 · 최대 체력 +3',cond:{curse:1},fx:{cleanse:1,maxHp:3}},{label:'깃털을 판다',desc:'코인 +80',fx:{coins:80}}]}}},
  // v6: 나쁜 사건 (2·3막)
  {id:'b_ambush',bad:true,pool:'late',title:'로켓단 매복',img:'tr:teamrocket',stages:{start:{text:'"꼼짝 마라!" 수풀 사방에서 로켓단 조무래기들이 튀어나온다.',choices:[
    {label:'맞서 싸운다',desc:'골뱃·아보크와 싸움',fx:{fight:['golbat','arbok']}},{label:'코인을 내놓는다',desc:'코인 60%를 잃음',fx:{coinsMul:0.4}},{label:'물건을 내놓는다',desc:'지닌 물건 1개(무작위)를 잃음',cond:{relics:1},fx:{loseRelic:1}}]}}},
  {id:'b_haunt',bad:true,pool:'late',title:'따라붙은 고우스트',img:'mon:93',stages:{start:{text:'등 뒤가 서늘하다. 고우스트가 히죽 웃으며 자꾸 따라온다.',choices:[
    {label:'퇴마사에게 맡긴다',desc:'코인 -50',cond:{coins:50},fx:{coins:-50}},{label:'그냥 데리고 다닌다',desc:'저주 「가위눌림」',fx:{curse:'curse_nightmare'}},{label:'힘으로 쫓아낸다',desc:'고우스트·고오스와 싸움',fx:{fight:['haunter','gastly']}}]}}},
  {id:'b_rockslide',bad:true,pool:'late',title:'낙석',img:'mon:75',stages:{start:{text:'머리 위에서 우르릉 소리가 난다. 데구리들이 비탈을 굴러 내려온다!',choices:[
    {label:'몸을 웅크린다',desc:'체력 -15',fx:{hp:-15}},{label:'짐으로 막는다',desc:'지닌 물건 1개(무작위)를 잃음',cond:{relics:1},fx:{loseRelic:1}},{label:'뛰어서 피한다',desc:'50%: 무사 · 50%: 체력 -25',fx:{chance:[0.5,{},{hp:-25}]}}]}}},
  {id:'b_hypno',bad:true,pool:'late',title:'추를 흔드는 슬리퍼',img:'mon:97',stages:{start:{text:'추를 흔드는 슬리퍼와 눈이 마주쳤다. 몸이 마음대로 움직이지 않는다…',choices:[
    {label:'눈을 감고 버틴다',desc:'최대 체력 -5',fx:{maxHp:-5}},{label:'최면에 걸린다',desc:'코인 -30 · 무작위 기술 2장이 다른 기술로 바뀜',fx:{coins:-30,transform:2}},{label:'슬리퍼를 친다',desc:'슬리퍼·슬리프와 싸움',fx:{fight:['hypno','drowzee']}}]}}},
  {id:'b_flood',bad:true,pool:'late',title:'불어난 강물',img:'mon:130',stages:{start:{text:'강물이 갑자기 불어나 길을 삼켰다. 물살 사이로 갸라도스의 꼬리가 번뜩인다.',choices:[
    {label:'헤엄쳐 건넌다',desc:'체력 -14',fx:{hp:-14}},{label:'멀리 돌아간다',desc:'체력 -5 · 저주 「헤롱헤롱」',fx:{hp:-5,curse:'curse_dizzy'}},{label:'뗏목을 빌린다',desc:'코인 -60',cond:{coins:60},fx:{coins:-60}}]}}},
  {id:'b_collector',bad:true,pool:'late',title:'빚 독촉',img:'mon:67',stages:{start:{text:'"지난번에 빌려 간 거 갚아야지?" 처음 보는 얼굴인데, 장부에 내 이름이 또박또박 적혀 있다.',choices:[
    {label:'갚는다',desc:'코인 -50',fx:{coins:-50}},{label:'따진다',desc:'근육몬과 싸움',fx:{fight:['machoke']}},{label:'서명해 준다',desc:'저주 「빚 문서」',fx:{curse:'curse_debt'}}]}}},
  // 사당: 드물게, 한 판에 한 번
  {id:'s_upgrade',pool:'shrine',title:'기술 연습장',img:'tr:oak',stages:{start:{text:'"어서 오렴. 하나쯤은 제대로 가르쳐 주마."',choices:[{label:'배운다',desc:'기술 1장을 골라 강화',fx:{upgradePick:1}},{label:'사양한다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'s_purify',pool:'shrine',title:'정화의 샘',img:'item:super-potion',stages:{start:{text:'맑은 샘물이 솟는다. 마음속 잡념이 씻겨 내려가는 것 같다.',choices:[{label:'몸을 씻는다',desc:'기술(저주 포함) 1장 지우기',fx:{remove:1}},{label:'지나간다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'s_coin',pool:'shrine',title:'고양이돈받기 동전',img:'mon:52',stages:{start:{text:'반짝이는 동전이 놓인 제단. 앞면이면 두 배, 뒷면이면 절반이라고 적혀 있다.',choices:[{label:'던진다',desc:'50%: 코인 ×2 · 50%: 코인 절반',fx:{chance:[0.5,{coinsMul:2},{coinsMul:0.5}]}},{label:'안 던진다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'s_wheel',pool:'shrine',title:'운명의 룰렛',img:'item:x-attack',stages:{start:{text:'커다란 룰렛이 돌아가길 기다린다.',choices:[{label:'돌린다',desc:'코인 · 회복 · 지닌 물건 · 저주 · 피해 중 하나',fx:{wheel:1}},{label:'지나간다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'s_transform',pool:'shrine',title:'변신의 제단',img:'mon:132',stages:{start:{text:'제단 위에 오르면 몸이 일렁인다. 무엇이든 될 수 있을 것 같다.',choices:[{label:'오른다',desc:'기술 1장을 골라 다른 기술로 변신',fx:{transformPick:1}},{label:'지나간다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'s_bell',pool:'shrine',title:'맑은 종소리',img:'item:cleanse-tag',stages:{start:{text:'바람도 없는데 낡은 종이 혼자 울린다. 소리를 들으니 몸이 가벼워진다.',choices:[{label:'종을 울린다',desc:'저주 모두 지우기 · 체력 10 회복',fx:{cleanse:1,hp:10}},{label:'지나간다',desc:'아무 일도 없음',fx:{}}]}}},
  {id:'s_offer',pool:'shrine',title:'교환의 제단',img:'item:metal-coat',stages:{start:{text:'제단에 "하나를 두고 가면 더 귀한 것을 주리라"라고 적혀 있다.',choices:[{label:'지닌 물건을 바친다',desc:'지닌 물건 1개(무작위)를 잃음 · 희귀 지닌 물건',cond:{relics:1},fx:{swapRelic:'R'}},{label:'체력을 바친다',desc:'최대 체력 -6 · 무작위 기술 2장 강화',fx:{maxHp:-6,upgrade:2}},{label:'지나간다',desc:'아무 일도 없음',fx:{}}]}}},
];
/* 판을 시작할 때: 뮤의 축복 (3개 중 1개) — 2편의 '고대의 존재'처럼 판의 방향을 잡아 준다 */
const RG_BLESS=[
  {id:'b_hp',label:'튼튼한 몸',desc:'최대 체력 +8',fx:{maxHp:8}},
  {id:'b_remove',label:'가벼운 덱',desc:'기술 1장 지우기',fx:{remove:1}},
  {id:'b_rare',label:'희귀 기술',desc:'희귀 기술 3장 중 1장',fx:{card:'R'}},
  {id:'b_relic',label:'선물',desc:'무작위 지닌 물건 1개',fx:{relic:1}},
  {id:'b_coins',label:'용돈',desc:'코인 +100',fx:{coins:100}},
  {id:'b_upgrade',label:'단련',desc:'무작위 기술 2장 강화',fx:{upgrade:2}},
  {id:'b_greed',label:'욕심',desc:'지닌 물건 2개 · 저주 「가위눌림」',fx:{relic:2,curse:'curse_nightmare'}},
  {id:'b_easy',label:'수호',desc:'처음 세 번의 전투에서 적 체력 -40%',fx:{easyFights:3}},
  // 10단계 해금: 포켓몬별 시작 축복 (원래 3개에 하나 더 나옴)
  {id:'b_charmander',starter:'charmander',label:'꺼지지 않는 불꽃',desc:'지닌 물건 「뜨거운바위」 · 기술 「불티」',fx:{relicId:'heatrock',cardId:'spark'}},
  {id:'b_squirtle',starter:'squirtle',label:'비를 부르는 껍질',desc:'지닌 물건 「축축한바위」 · 기술 「빗방울」',fx:{relicId:'damprock',cardId:'raindrop'}},
  {id:'b_bulbasaur',starter:'bulbasaur',label:'햇살 정원',desc:'지닌 물건 「태양의돌」 · 기술 「햇살 받기」',fx:{relicId:'sunstone',cardId:'sunbask'}},
  {id:'b_gastly',starter:'gastly',label:'라벤더 타운의 밤',desc:'지닌 물건 「푹신 베개」 · 기술 「저주」',fx:{relicId:'pillow',cardId:'gcurse'}},
  {id:'b_ditto',starter:'ditto',label:'메타몽의 놀이터',desc:'지닌 물건 「흉내 카드」 · 기술 「스케치」',fx:{relicId:'copycard',cardId:'sketch'}},
  {id:'b_magikarp',starter:'magikarp',label:'붉은 호수',desc:'지닌 물건 「분노의경혈」 · 기술 「높이 튀어오르기」',fx:{relicId:'angerpoint',cardId:'highsplash'}},
];
/* 1장 상록숲: 만남은 역할을 섞어 "누구부터 칠까"를 고민하게 짠다 */
/* ---------- 3막 · 막마다 지역 4곳 (v3.0) ----------
   적 수치는 1막 기준으로 쓰고, 막에 따라 RG_ACT_MUL(체력·공격 배율)을 곱한다 */
Object.assign(RG_FOES,{
  // 1막 · 1번도로 들판
  spearow:{dex:21,name:'깨비참',type:'비행',hp:[15,18],traits:{fly:1},stagger:1,moves:{peck:{name:'쪼기',intent:'atk',dmg:7},fury:{name:'마구찌르기',intent:'atk',dmg:2,hits:3},leer:{name:'째려보기',intent:'debuff',st:{vuln:1}}},pattern:{cycle:['leer','peck','fury']}},
  nidoranf:{dex:29,name:'니드런♀',type:'독',hp:[19,22],moves:{scratch:{name:'할퀴기',intent:'atk',dmg:8},growl:{name:'울음소리',intent:'debuff',st:{weak:1}},sting:{name:'독침',intent:'atkdebuff',dmg:3,st:{poison:3}}},pattern:{cycle:['growl','sting','scratch']}},
  nidoranm:{dex:32,name:'니드런♂',type:'독',hp:[19,22],traits:{rage:1},moves:{horn:{name:'뿔찌르기',intent:'atk',dmg:8},focus:{name:'기합',intent:'buff',selfst:{atk:2}}},pattern:{cycle:['horn','focus','horn']}},
  raticate:{dex:20,name:'레트라',type:'노말',hp:[54,58],elite:true,moves:{bite:{name:'물기',intent:'atk',dmg:9},charge:{name:'기 모으기',intent:'charge'},superfang:{name:'분노의앞니',intent:'atk',dmg:26},dig:{name:'구멍파기',intent:'def',block:12}},pattern:{cycle:['bite','dig','charge','superfang']}},
  nidorino:{dex:33,name:'니드리노',type:'독',hp:[56,60],elite:true,traits:{poisonSkin:1},moves:{horn:{name:'뿔찌르기',intent:'atk',dmg:10},double:{name:'두번치기',intent:'atk',dmg:5,hits:2},jab:{name:'독찌르기',intent:'atkdebuff',dmg:6,st:{poison:4}},focus:{name:'기합',intent:'buff',selfst:{atk:2},block:6}},pattern:{cycle:['focus','horn','jab','double']}},
  pidgeot:{dex:18,gim:'tailwind',name:'들판의 왕 피죤투',type:'비행',hp:[155,155],boss:true,traits:{fly:3,phase:{at:0.5,block:12,text:'피죤투가 하늘 높이 날아올랐다! 거센 바람이 몰아친다!',pattern:{cycle:['call','hurricane','whirl','qa','hurricane']}}},
    moves:{sand:{name:'모래뿌리기',intent:'atkdebuff',dmg:8,st:{weak:2}},wing:{name:'날개치기',intent:'atk',dmg:19},qa:{name:'전광석화',intent:'atk',dmg:5,hits:3},roost:{name:'날개쉬기',intent:'def',block:14,selfst:{atk:2}},call:{name:'구구 부르기',intent:'summon',summon:'pidgey',block:8},whirl:{name:'날려버리기',intent:'debuff',block:10,addCards:{id:'confusion',n:2,to:'draw'},st:{vuln:1}},hurricane:{name:'폭풍',intent:'atk',dmg:28}},
    pattern:{cycle:['sand','wing','whirl','qa','roost','wing']}},
  // 1막 · 달맞이산
  geodude:{dex:74,name:'꼬마돌',type:'바위',hp:[24,28],traits:{curl:5},moves:{tackle:{name:'몸통박치기',intent:'atk',dmg:7},defense:{name:'웅크리기',intent:'def',block:9},rock:{name:'돌떨구기',intent:'atk',dmg:12}},pattern:{cycle:['defense','tackle','rock']}},
  paras:{dex:46,name:'파라스',type:'벌레',hp:[19,22],moves:{scratch:{name:'할퀴기',intent:'atk',dmg:7},spore:{name:'버섯포자',intent:'debuff',addCards:{id:'drowsy',n:2,to:'draw'}},absorb:{name:'흡수',intent:'atk',dmg:4,drain:true}},pattern:{cycle:['spore','scratch','absorb']}},
  clefairy:{dex:35,name:'삐삐',type:'페어리',hp:[21,24],moves:{pound:{name:'막치기',intent:'atk',dmg:7},sing:{name:'노래하기',intent:'debuff',addCards:{id:'drowsy',n:1,to:'hand'}},guard:{name:'작아지기',intent:'def',allyBlock:8}},pattern:{cycle:['guard','pound','sing','pound']}},
  sandshrew:{dex:27,name:'모래두지',type:'땅',hp:[21,24],traits:{curl:4},moves:{scratch:{name:'할퀴기',intent:'atk',dmg:6},sand:{name:'모래뿌리기',intent:'debuff',st:{weak:1}},swipe:{name:'마구할퀴기',intent:'atk',dmg:2,hits:3}},pattern:{cycle:['sand','scratch','swipe']}},
  onix:{dex:95,name:'롱스톤',type:'바위',hp:[56,60],elite:true,traits:{curl:12},moves:{bind:{name:'조이기',intent:'atkdebuff',dmg:6,st:{weak:1}},harden:{name:'단단해지기',intent:'def',block:16},slam:{name:'바위떨구기',intent:'atk',dmg:19}},pattern:{cycle:['harden','bind','slam','bind']}},
  golbat:{dex:42,name:'골뱃',type:'독',hp:[42,46],elite:true,traits:{fly:3},moves:{bite:{name:'흡혈',intent:'atk',dmg:8,drain:true},wing:{name:'날개치기',intent:'atk',dmg:4,hits:2},confuse:{name:'이상한빛',intent:'debuff',addCards:{id:'confusion',n:2,to:'draw'},block:6}},pattern:{cycle:['confuse','bite','wing','bite']}},
  clefable:{dex:36,gim:'moon',name:'달의 픽시',type:'페어리',hp:[170,170],boss:true,traits:{phase:{at:0.5,block:10,text:'보름달이 떠올랐다! 픽시가 달빛을 모은다!',pattern:{cycle:['moonlight','call','meteor','pound']}}},
    moves:{sing:{name:'노래하기',intent:'debuff',addCards:{id:'drowsy',n:2,to:'hand'}},pound:{name:'막치기',intent:'atk',dmg:15},minimize:{name:'작아지기',intent:'def',block:16},metro:{name:'손가락흔들기',intent:'atk',dmg:6,hits:3},
      moonlight:{name:'달빛',intent:'buff',block:12,selfst:{atk:2}},call:{name:'삐삐 부르기',intent:'summon',summon:'clefairy',block:6},meteor:{name:'코스믹파워 · 메테오',intent:'atk',dmg:30}},
    pattern:{cycle:['sing','pound','minimize','metro','pound']}},
  // 1막 · 갈색 해안
  tentacool:{dex:72,name:'왕눈해',type:'물',hp:[16,19],traits:{poisonSkin:1},moves:{sting:{name:'독침',intent:'atkdebuff',dmg:3,st:{poison:3}},wrap:{name:'김밥말이',intent:'atkdebuff',dmg:5,st:{weak:1}}},pattern:{cycle:['sting','wrap']}},
  krabby:{dex:98,name:'크랩',type:'물',hp:[17,20],traits:{curl:4},moves:{vise:{name:'찝기',intent:'atk',dmg:7},harden:{name:'단단해지기',intent:'def',block:8,selfst:{atk:1}}},pattern:{cycle:['harden','vise','vise']}},
  shellder:{dex:90,name:'셀러',type:'물',hp:[14,17],traits:{curl:4},moves:{clamp:{name:'껍질끼우기',intent:'atk',dmg:5},withdraw:{name:'껍질에숨기',intent:'def',allyBlock:6}},pattern:{cycle:['withdraw','clamp']}},
  psyduck:{dex:54,name:'고라파덕',type:'물',hp:[19,22],moves:{scratch:{name:'할퀴기',intent:'atk',dmg:5},confuse:{name:'염동력',intent:'atkdebuff',dmg:4,addCards:{id:'confusion',n:1,to:'discard'}},headache:{name:'두통',intent:'charge'},blast:{name:'사이코키네시스',intent:'atk',dmg:15}},pattern:{cycle:['scratch','confuse','headache','blast']}},
  horsea:{dex:116,name:'쏘드라',type:'물',hp:[13,16],moves:{bubble:{name:'거품',intent:'atkdebuff',dmg:3,st:{weak:1}},gun:{name:'물대포',intent:'atk',dmg:6}},pattern:{cycle:['bubble','gun']}},
  tentacruel:{dex:73,name:'독파리',type:'물',hp:[50,54],elite:true,traits:{poisonSkin:1},moves:{acid:{name:'용해액',intent:'atkdebuff',dmg:5,st:{poison:4,vuln:1}},wrap:{name:'휘감기',intent:'atk',dmg:3,hits:4},barrier:{name:'배리어',intent:'def',block:14}},pattern:{cycle:['acid','wrap','barrier','acid']}},
  golduck:{dex:55,name:'골덕',type:'물',hp:[50,54],elite:true,moves:{hydro:{name:'하이드로펌프',intent:'atk',dmg:18},confuse:{name:'염동력',intent:'atkdebuff',dmg:6,addCards:{id:'confusion',n:2,to:'draw'}},calm:{name:'명상',intent:'buff',selfst:{atk:3},block:8}},pattern:{cycle:['confuse','calm','hydro','confuse']}},
  kingler:{dex:99,gim:'claw',name:'해안의 킹크랩',type:'물',hp:[128,128],boss:true,traits:{curl:6,phase:{at:0.5,block:20,text:'킹크랩이 거대한 집게를 치켜들었다!',pattern:{cycle:['charge','crab','guard','guillotine']}}},
    moves:{vise:{name:'찝기',intent:'atk',dmg:12},harden:{name:'단단해지기',intent:'def',block:18,selfst:{atk:1}},bubble:{name:'거품광선',intent:'atkdebuff',dmg:6,hits:2,st:{weak:1}},call:{name:'크랩 부르기',intent:'summon',summon:'krabby',block:8},
      charge:{name:'집게 들어올리기',intent:'charge'},crab:{name:'찝게햄머',intent:'atk',dmg:22},guard:{name:'철벽',intent:'def',block:20},guillotine:{name:'가위자르기',intent:'atk',dmg:7,hits:3}},
    pattern:{cycle:['harden','vise','call','bubble','vise']}},
  // 2막 · 무인발전소
  voltorb:{dex:100,name:'찌리리공',type:'전기',hp:[16,19],moves:{spark:{name:'스파크',intent:'atk',dmg:7},charge:{name:'충전',intent:'charge'},boom:{name:'자폭',intent:'atk',dmg:16,selfKO:true}},pattern:{cycle:['spark','charge','boom']}},
  magnemite:{dex:81,name:'코일',type:'전기',hp:[15,18],traits:{curl:5},moves:{shock:{name:'전기쇼크',intent:'atk',dmg:6},wave:{name:'전기자석파',intent:'debuff',st:{weak:2}},screech:{name:'초음파',intent:'debuff',st:{vuln:1}}},pattern:{cycle:['wave','shock','screech','shock']}},
  pikachu:{dex:25,name:'피카츄',type:'전기',hp:[15,18],moves:{qa:{name:'전광석화',intent:'atk',dmg:3,hits:2},bolt:{name:'10만볼트',intent:'atk',dmg:9},wave:{name:'전기자석파',intent:'debuff',st:{weak:1}}},pattern:{cycle:['qa','wave','bolt']}},
  electrode:{dex:101,name:'붐볼',type:'전기',hp:[44,48],elite:true,moves:{spark:{name:'스파크',intent:'atk',dmg:10},screen:{name:'빛의장막',intent:'def',block:12},charge:{name:'충전',intent:'charge'},boom:{name:'대폭발',intent:'atk',dmg:26,selfKO:true}},pattern:{cycle:['spark','screen','spark','charge','boom']}},
  electabuzz:{dex:125,name:'에레브',type:'전기',hp:[52,56],elite:true,traits:{rage:1},moves:{punch:{name:'번개펀치',intent:'atk',dmg:13},thunder:{name:'번개',intent:'atk',dmg:5,hits:3},screech:{name:'싫은소리',intent:'debuff',st:{vuln:2}}},pattern:{cycle:['screech','punch','thunder','punch']}},
  zapdos:{dex:145,gim:'static',name:'번개의 새 썬더',type:'전기',hp:[124,124],boss:true,traits:{fly:3,phase:{at:0.5,block:14,text:'하늘이 번쩍였다! 썬더가 번개 구름을 부른다!',pattern:{cycle:['charge','thunder','call','drill']}}},
    moves:{wave:{name:'전기자석파',intent:'debuff',st:{weak:2,vuln:1}},peck:{name:'회전부리',intent:'atk',dmg:6,hits:2},bolt:{name:'10만볼트',intent:'atk',dmg:14},screen:{name:'빛의장막',intent:'def',block:14},
      charge:{name:'충전',intent:'charge'},thunder:{name:'번개',intent:'atk',dmg:26},call:{name:'찌리리공 부르기',intent:'summon',summon:'voltorb',block:8},drill:{name:'회전부리',intent:'atk',dmg:7,hits:3}},
    pattern:{cycle:['wave','bolt','peck','screen','bolt']}},
  // 2막 · 포켓몬타워
  gastly:{dex:92,name:'고오스',type:'고스트',hp:[13,16],traits:{fly:1},moves:{lick:{name:'핥기',intent:'atkdebuff',dmg:4,st:{weak:1}},curse:{name:'저주',intent:'debuff',addCards:{id:'curse_dizzy',n:1,to:'discard'}},night:{name:'나이트헤드',intent:'atk',dmg:8}},pattern:{cycle:['lick','night','curse']}},
  haunter:{dex:93,name:'고우스트',type:'고스트',hp:[20,23],traits:{fly:2},moves:{hypnosis:{name:'최면술',intent:'debuff',addCards:{id:'drowsy',n:2,to:'draw'}},dream:{name:'꿈먹기',intent:'atk',dmg:9,drain:true},shadow:{name:'섀도볼',intent:'atk',dmg:11}},pattern:{cycle:['hypnosis','dream','shadow']}},
  cubone:{dex:104,name:'탕구리',type:'땅',hp:[18,21],traits:{rage:1},moves:{bone:{name:'뼈다귀치기',intent:'atk',dmg:7},growl:{name:'울음소리',intent:'debuff',st:{weak:1}},boomerang:{name:'뼈다귀부메랑',intent:'atk',dmg:4,hits:2}},pattern:{cycle:['growl','bone','boomerang']}},
  drowzee:{dex:96,name:'슬리프',type:'에스퍼',hp:[20,23],moves:{pound:{name:'막치기',intent:'atk',dmg:6},hypnosis:{name:'최면술',intent:'debuff',addCards:{id:'drowsy',n:1,to:'hand'}},psy:{name:'염동력',intent:'atk',dmg:9}},pattern:{cycle:['hypnosis','pound','psy']}},
  gengar:{dex:94,name:'팬텀',type:'고스트',hp:[48,52],elite:true,traits:{fly:2},moves:{curse:{name:'저주',intent:'debuff',addCards:{id:'curse_nightmare',n:1,to:'discard'},st:{weak:1}},shadow:{name:'섀도볼',intent:'atk',dmg:15},lick:{name:'핥기',intent:'atk',dmg:5,hits:2},vanish:{name:'그림자 숨기',intent:'def',block:14}},pattern:{cycle:['curse','shadow','vanish','lick','shadow']}},
  hypno:{dex:97,name:'슬리퍼',type:'에스퍼',hp:[52,56],elite:true,moves:{hypnosis:{name:'최면술',intent:'debuff',addCards:{id:'drowsy',n:2,to:'hand'}},psychic:{name:'사이코키네시스',intent:'atkdebuff',dmg:12,st:{vuln:1}},nightmare:{name:'악몽',intent:'atk',dmg:6,hits:2,drain:true}},pattern:{cycle:['hypnosis','psychic','nightmare','psychic']}},
  marowak:{dex:105,gim:'grudge',name:'원한의 텅구리',type:'고스트',hp:[118,118],boss:true,traits:{rage:1,phase:{at:0.5,block:12,text:'텅구리의 원한이 깨어났다! 탑 전체가 울린다!',pattern:{cycle:['call','rush','curse','bonemerang']}}},
    moves:{growl:{name:'울음소리',intent:'debuff',st:{weak:2}},bone:{name:'뼈다귀치기',intent:'atk',dmg:13},shield:{name:'뼈 방패',intent:'def',block:16},bonemerang:{name:'뼈다귀부메랑',intent:'atk',dmg:7,hits:2},
      curse:{name:'원한',intent:'debuff',addCards:{id:'curse_nightmare',n:1,to:'draw'},st:{vuln:2}},call:{name:'고오스 부르기',intent:'summon',summon:'gastly',block:8},rush:{name:'뼈몽둥이',intent:'atk',dmg:24}},
    pattern:{cycle:['growl','bone','shield','bonemerang','bone']}},
  // 2막 · 로켓단 아지트
  koffing:{dex:109,name:'또가스',type:'독',hp:[18,21],traits:{fly:1},moves:{smog:{name:'스모그',intent:'atkdebuff',dmg:3,st:{poison:4}},smoke:{name:'연막',intent:'def',allyBlock:8}},pattern:{cycle:['smog','smoke','smog']}},
  grimer:{dex:88,name:'질퍽이',type:'독',hp:[22,25],traits:{poisonSkin:1},moves:{sludge:{name:'오물공격',intent:'atkdebuff',dmg:6,st:{poison:2}},harden:{name:'녹기',intent:'def',block:10},disable:{name:'사슬묶기',intent:'debuff',addCards:{id:'sticky',n:2,to:'draw'}}},pattern:{cycle:['disable','sludge','harden']}},
  weezing:{dex:110,name:'또도가스',type:'독',hp:[50,54],elite:true,traits:{fly:2},moves:{smog:{name:'스모그',intent:'atkdebuff',dmg:5,st:{poison:5}},boom:{name:'대폭발 준비',intent:'charge'},blast:{name:'대폭발',intent:'atk',dmg:28},screen:{name:'연막',intent:'def',block:12}},pattern:{cycle:['smog','screen','boom','blast']}},
  muk:{dex:89,name:'질뻐기',type:'독',hp:[56,60],elite:true,traits:{poisonSkin:2},moves:{sludge:{name:'오물폭탄',intent:'atkdebuff',dmg:10,st:{poison:3}},minimize:{name:'작아지기',intent:'def',block:16},body:{name:'누르기',intent:'atk',dmg:16}},pattern:{cycle:['sludge','minimize','body','sludge']}},
  persian:{dex:53,gim:'coinarmor',name:'보스의 페르시온',type:'노말',hp:[116,116],boss:true,traits:{phase:{at:0.5,block:12,text:'"이 정도로 끝날 줄 알았나?" 페르시온이 날카롭게 눈을 빛낸다!',pattern:{cycle:['call','fury','pay','slash']}}},
    moves:{fake:{name:'속이기',intent:'debuff',st:{weak:1,vuln:1}},slash:{name:'베어가르기',intent:'atk',dmg:15},pay:{name:'고양이돈받기',intent:'atk',dmg:6,steal:20},fury:{name:'마구할퀴기',intent:'atk',dmg:4,hits:4},
      nasty:{name:'나쁜음모',intent:'buff',selfst:{atk:3},block:10},call:{name:'로켓단 부르기',intent:'summon',summon:'rmeowth',block:8}},
    pattern:{cycle:['fake','slash','pay','nasty','fury']}},
  // 2막 · 쌍둥이섬
  seel:{dex:86,name:'쥬쥬',type:'물',hp:[23,26],moves:{headbutt:{name:'박치기',intent:'atk',dmg:7},aurora:{name:'오로라빔',intent:'atkdebuff',dmg:5,st:{weak:1}},rest:{name:'잠자기',intent:'def',block:10}},pattern:{cycle:['aurora','headbutt','rest']}},
  slowpoke:{dex:79,name:'야돈',type:'물',hp:[27,31],moves:{yawn:{name:'하품',intent:'debuff',addCards:{id:'drowsy',n:1,to:'draw'}},confusion:{name:'염동력',intent:'atk',dmg:8},amnesia:{name:'망각술',intent:'buff',selfst:{atk:2},block:6}},pattern:{cycle:['yawn','amnesia','confusion']}},
  jynx:{dex:124,name:'루주라',type:'얼음',hp:[21,24],moves:{kiss:{name:'악마의키스',intent:'debuff',addCards:{id:'drowsy',n:2,to:'hand'}},punch:{name:'냉동펀치',intent:'atkdebuff',dmg:7,st:{weak:1}}},pattern:{cycle:['kiss','punch','punch']}},
  dewgong:{dex:87,name:'쥬레곤',type:'얼음',hp:[54,58],elite:true,moves:{aurora:{name:'오로라빔',intent:'atkdebuff',dmg:10,st:{weak:1}},beam:{name:'냉동빔',intent:'atk',dmg:16},rest:{name:'잠자기',intent:'def',block:16,selfst:{atk:1}}},pattern:{cycle:['aurora','beam','rest','beam']}},
  cloyster:{dex:91,name:'파르셀',type:'얼음',hp:[42,46],elite:true,traits:{curl:16,thorns:2},moves:{spikes:{name:'고드름침',intent:'atk',dmg:3,hits:5},withdraw:{name:'껍질에숨기',intent:'def',block:18},clamp:{name:'껍질끼우기',intent:'atk',dmg:12}},pattern:{cycle:['withdraw','spikes','clamp','spikes']}},
  articuno:{dex:144,gim:'chill',name:'얼음의 새 프리져',type:'얼음',hp:[148,148],boss:true,traits:{fly:2,phase:{at:0.5,block:16,text:'눈보라가 몰아친다! 프리져의 날개가 빛난다!',pattern:{cycle:['mist','blizzard','call','shard']}}},
    moves:{mist:{name:'흰안개',intent:'def',block:16},beam:{name:'냉동빔',intent:'atkdebuff',dmg:12,st:{weak:1}},shard:{name:'얼음뭉치',intent:'atk',dmg:4,hits:4},frost:{name:'얼어붙기',intent:'debuff',addCards:{id:'sticky',n:2,to:'draw'},st:{vuln:1}},
      blizzard:{name:'눈보라',intent:'atk',dmg:32},call:{name:'쥬쥬 부르기',intent:'summon',summon:'seel',block:8}},
    pattern:{cycle:['frost','beam','shard','mist','beam']}},
  // 3막 · 홍련섬 화산
  ponyta:{dex:77,name:'포니타',type:'불꽃',hp:[19,22],moves:{stomp:{name:'짓밟기',intent:'atk',dmg:7},ember:{name:'불꽃세례',intent:'atkdebuff',dmg:4,st:{burn:2}},agility:{name:'고속이동',intent:'buff',selfst:{atk:2}}},pattern:{cycle:['ember','agility','stomp']}},
  growlithe:{dex:58,name:'가디',type:'불꽃',hp:[20,23],traits:{rage:1},moves:{bite:{name:'물기',intent:'atk',dmg:7},roar:{name:'울부짖기',intent:'debuff',st:{weak:1}},fang:{name:'불꽃엄니',intent:'atkdebuff',dmg:6,st:{burn:2}}},pattern:{cycle:['roar','bite','fang']}},
  magmar:{dex:126,name:'마그마',type:'불꽃',hp:[22,25],moves:{punch:{name:'불꽃펀치',intent:'atkdebuff',dmg:8,st:{burn:2}},smog:{name:'스모그',intent:'debuff',st:{poison:3}},flame:{name:'화염방사',intent:'atk',dmg:11}},pattern:{cycle:['smog','punch','flame']}},
  vulpix:{dex:37,name:'식스테일',type:'불꽃',hp:[16,19],moves:{wisp:{name:'도깨비불',intent:'debuff',st:{burn:3}},quick:{name:'전광석화',intent:'atk',dmg:3,hits:2},confuse:{name:'괴상한빛',intent:'debuff',addCards:{id:'confusion',n:1,to:'draw'}}},pattern:{cycle:['wisp','quick','confuse','quick']}},
  arcanine:{dex:59,name:'윈디',type:'불꽃',hp:[56,60],elite:true,traits:{rage:1},moves:{roar:{name:'울부짖기',intent:'debuff',st:{weak:2}},speed:{name:'신속',intent:'atk',dmg:6,hits:2},flare:{name:'플레어드라이브',intent:'atkdebuff',dmg:18,st:{burn:2}}},pattern:{cycle:['roar','speed','flare','speed']}},
  rapidash:{dex:78,name:'날쌩마',type:'불꽃',hp:[50,54],elite:true,traits:{fly:2},moves:{stomp:{name:'짓밟기',intent:'atk',dmg:10},blitz:{name:'플레어드라이브',intent:'atk',dmg:6,hits:3},agility:{name:'고속이동',intent:'buff',selfst:{atk:3},block:8}},pattern:{cycle:['agility','stomp','blitz','stomp']}},
  moltres:{dex:146,gim:'heatwave',name:'불꽃의 새 파이어',type:'불꽃',hp:[130,130],boss:true,traits:{fly:3,phase:{at:0.5,block:16,text:'화산이 분화했다! 파이어가 불꽃을 두른다!',pattern:{cycle:['charge','sky','call','heat']}}},
    moves:{wisp:{name:'도깨비불',intent:'debuff',st:{burn:4,weak:1}},wing:{name:'날개치기',intent:'atk',dmg:14},heat:{name:'열풍',intent:'atkdebuff',dmg:6,hits:2,st:{burn:2}},roost:{name:'날개쉬기',intent:'def',block:16,selfst:{atk:1}},
      charge:{name:'불꽃 모으기',intent:'charge'},sky:{name:'불새',intent:'atk',dmg:34},call:{name:'포니타 부르기',intent:'summon',summon:'ponyta',block:8}},
    pattern:{cycle:['wisp','wing','heat','roost','wing']}},
  // 3막 · 챔피언로드
  graveler:{dex:75,name:'데구리',type:'바위',hp:[21,24],traits:{curl:5},moves:{rollout:{name:'구르기',intent:'atk',dmg:8},defense:{name:'웅크리기',intent:'def',block:10,selfst:{atk:1}},boulder:{name:'바위깨기',intent:'atk',dmg:12}},pattern:{cycle:['defense','rollout','boulder']}},
  machoke:{dex:67,name:'근육몬',type:'격투',hp:[21,24],moves:{chop:{name:'태권당수',intent:'atk',dmg:8},leer:{name:'째려보기',intent:'debuff',st:{vuln:1}},bulk:{name:'벌크업',intent:'buff',selfst:{atk:2},block:6}},pattern:{cycle:['leer','chop','bulk','chop']}},
  marowak2:{dex:105,name:'텅구리 무리',type:'땅',hp:[22,25],moves:{bone:{name:'뼈다귀치기',intent:'atk',dmg:8},boomer:{name:'뼈다귀부메랑',intent:'atk',dmg:5,hits:2}},pattern:{cycle:['bone','boomer']}},
  machamp:{dex:68,name:'괴력몬',type:'격투',hp:[60,64],elite:true,traits:{rage:1},moves:{cross:{name:'크로스촙',intent:'atk',dmg:18},double:{name:'두번치기',intent:'atk',dmg:6,hits:4},bulk:{name:'벌크업',intent:'buff',selfst:{atk:3},block:12}},pattern:{cycle:['bulk','double','cross','double']}},
  golem:{dex:76,name:'딱구리',type:'바위',hp:[64,68],elite:true,traits:{curl:18},moves:{harden:{name:'단단해지기',intent:'def',block:20},roll:{name:'구르기',intent:'atk',dmg:10,selfst:{atk:2}},quake:{name:'지진',intent:'atk',dmg:22}},pattern:{cycle:['harden','roll','roll','quake']}},
  dragonite:{dex:149,gim:'enrage',name:'챔피언로드의 망나뇽',type:'드래곤',hp:[124,124],boss:true,traits:{phase:{at:0.5,block:18,text:'망나뇽이 역린에 사로잡혔다!',pattern:{cycle:['dance','outrage','outrage','meteor']}}},
    moves:{wrap:{name:'김밥말이',intent:'atkdebuff',dmg:8,st:{weak:1}},rage:{name:'용의분노',intent:'atk',dmg:16},dance:{name:'용의춤',intent:'buff',selfst:{atk:3},block:12},slam:{name:'드래곤테일',intent:'atk',dmg:6,hits:3},
      outrage:{name:'역린',intent:'atk',dmg:18},meteor:{name:'용성군',intent:'atk',dmg:36}},
    pattern:{cycle:['wrap','rage','dance','slam','rage']}},
  // 3막 · 사파리존
  tauros:{dex:128,name:'켄타로스',type:'노말',hp:[24,27],traits:{rage:1},moves:{tackle:{name:'몸통박치기',intent:'atk',dmg:8},stomp:{name:'짓밟기',intent:'atk',dmg:5,hits:2},rage:{name:'분노',intent:'buff',selfst:{atk:2}}},pattern:{cycle:['rage','tackle','stomp']}},
  rhyhorn:{dex:111,name:'뿔카노',type:'바위',hp:[26,29],traits:{curl:8},moves:{horn:{name:'뿔찌르기',intent:'atk',dmg:9},charge:{name:'돌진 준비',intent:'charge'},drill:{name:'뿔드릴',intent:'atk',dmg:18}},pattern:{cycle:['horn','charge','drill']}},
  scyther:{dex:123,name:'스라크',type:'벌레',hp:[20,23],traits:{fly:1},moves:{slash:{name:'베어가르기',intent:'atk',dmg:8},dance:{name:'칼춤',intent:'buff',selfst:{atk:2}},fury:{name:'연속자르기',intent:'atk',dmg:3,hits:3}},pattern:{cycle:['dance','fury','slash']}},
  exeggcute:{dex:102,name:'아라리',type:'풀',hp:[18,21],moves:{seed:{name:'씨뿌리기',intent:'debuff',st:{poison:3}},sleep:{name:'수면가루',intent:'debuff',addCards:{id:'drowsy',n:1,to:'hand'}},barrage:{name:'구슬던지기',intent:'atk',dmg:3,hits:3}},pattern:{cycle:['seed','barrage','sleep']}},
  kangaskhan:{dex:115,name:'캥카',type:'노말',hp:[62,66],elite:true,moves:{comet:{name:'연속펀치',intent:'atk',dmg:5,hits:4},dizzy:{name:'잼잼펀치',intent:'atkdebuff',dmg:10,st:{weak:1}},guard:{name:'아이 감싸기',intent:'def',block:18,selfst:{atk:2}}},pattern:{cycle:['dizzy','comet','guard','comet']}},
  pinsir:{dex:127,name:'쁘사이저',type:'벌레',hp:[56,60],elite:true,traits:{thorns:2},moves:{vise:{name:'찝기',intent:'atk',dmg:12},seismic:{name:'지구던지기',intent:'atk',dmg:20},harden:{name:'단단해지기',intent:'def',block:14,selfst:{atk:2}}},pattern:{cycle:['harden','vise','seismic','vise']}},
  rhydon:{dex:112,gim:'armor',name:'사파리의 주인 코뿌리',type:'바위',hp:[120,120],boss:true,traits:{curl:10,phase:{at:0.5,block:20,text:'코뿌리가 땅을 박차고 돌진할 준비를 한다!',pattern:{cycle:['charge','megahorn','call','quake']}}},
    moves:{horn:{name:'뿔찌르기',intent:'atk',dmg:14},stomp:{name:'짓밟기',intent:'atk',dmg:6,hits:3},scary:{name:'겁나는얼굴',intent:'debuff',st:{weak:2,vuln:1}},harden:{name:'단단해지기',intent:'def',block:20,selfst:{atk:1}},
      charge:{name:'돌진 준비',intent:'charge'},megahorn:{name:'메가혼',intent:'atk',dmg:36},call:{name:'뿔카노 부르기',intent:'summon',summon:'rhyhorn',block:10},quake:{name:'지진',intent:'atk',dmg:20}},
    pattern:{cycle:['scary','horn','stomp','harden','horn']}},
  // 3막 · 무인동굴
  kadabra:{dex:64,name:'윤겔라',type:'에스퍼',hp:[20,23],moves:{psy:{name:'염동력',intent:'atk',dmg:8},recover:{name:'HP회복',intent:'def',block:10},kinesis:{name:'숟가락휘기',intent:'debuff',st:{weak:2}}},pattern:{cycle:['kinesis','psy','recover']}},
  golbat2:{dex:42,name:'동굴의 골뱃',type:'독',hp:[20,23],traits:{fly:2},moves:{bite:{name:'흡혈',intent:'atk',dmg:7,drain:true},confuse:{name:'이상한빛',intent:'debuff',addCards:{id:'confusion',n:1,to:'draw'}}},pattern:{cycle:['confuse','bite','bite']}},
  parasect:{dex:47,name:'파라섹트',type:'벌레',hp:[24,27],moves:{spore:{name:'버섯포자',intent:'debuff',addCards:{id:'drowsy',n:2,to:'draw'}},slash:{name:'베어가르기',intent:'atk',dmg:10},absorb:{name:'흡수',intent:'atk',dmg:6,drain:true}},pattern:{cycle:['spore','slash','absorb']}},
  alakazam:{dex:65,name:'후딘',type:'에스퍼',hp:[50,54],elite:true,moves:{psychic:{name:'사이코키네시스',intent:'atkdebuff',dmg:14,st:{vuln:1}},recover:{name:'HP회복',intent:'def',block:18},future:{name:'미래예지',intent:'charge'},blast:{name:'미래예지 적중',intent:'atk',dmg:30}},pattern:{cycle:['psychic','future','recover','blast']}},
  lapras:{dex:131,name:'라프라스',type:'물',hp:[64,68],elite:true,moves:{sing:{name:'노래하기',intent:'debuff',addCards:{id:'drowsy',n:2,to:'hand'}},surf:{name:'파도타기',intent:'atk',dmg:16},beam:{name:'냉동빔',intent:'atkdebuff',dmg:10,st:{weak:1}},mist:{name:'흰안개',intent:'def',block:14}},pattern:{cycle:['sing','surf','mist','beam']}},
  mewtwo:{dex:150,gim:'reflect',name:'동굴 깊은 곳의 뮤츠',type:'에스퍼',hp:[135,135],boss:true,traits:{phase:{at:0.5,block:24,text:'뮤츠의 눈이 빛난다… "이제 진심으로 상대해 주지."',pattern:{cycle:['barrier','psystrike','amnesia','psystrike','disable']}}},
    moves:{disable:{name:'사슬묶기',intent:'debuff',addCards:{id:'sticky',n:2,to:'draw'},st:{weak:1}},psychic:{name:'사이코키네시스',intent:'atkdebuff',dmg:15,st:{vuln:1}},barrier:{name:'배리어',intent:'def',block:22,reflect:true},swift:{name:'스피드스타',intent:'atk',dmg:5,hits:3},
      amnesia:{name:'망각술',intent:'buff',selfst:{atk:3},block:12},psystrike:{name:'사이코브레이크',intent:'atk',dmg:28}},
    pattern:{cycle:['disable','psychic','swift','barrier','psychic']}},
});
/* 보스 기믹: 보스마다 하나씩, 알고 나면 대처할 수 있는 규칙 (화면에 늘 표시) */
const RG_GIM={
  veil:{icon:'🦋',name:'인분 장막',text:'매 턴 처음 맞는 공격 한 번은 피해 -6. 약한 기술로 먼저 장막을 벗기고 큰 기술을 넣어요.'},
  tailwind:{icon:'🌪️',name:'순풍',text:'매 턴 비행 2를 되찾아요(피해 절반). 한 턴에 2번 맞추면 떨어져서 다음 행동을 못 해요 — 폭풍 차례에 떨어뜨리면 최고.'},
  moon:{icon:'🌙',name:'달의 주기',text:'턴마다 달이 바뀌어요. 🌑초승달: 받는 피해 ×1.5 → 🌓반달 ×1 → 🌕보름달 ×0.5. 초승달에 몰아치고 보름달엔 막아요.'},
  claw:{icon:'🦀',name:'집게 들기',text:'집게를 들어 올린 턴(💤)에 체력의 15% 이상 피해를 주면 집게가 빠져서 다음 찝게햄머를 못 써요.'},
  static:{icon:'⚡',name:'정전기',text:'한 턴에 카드를 6장째 쓰면 마비 — 다음 턴 기력 -1. 적은 수의 큰 기술로 싸워요.'},
  grudge:{icon:'💀',name:'원한',text:'부하가 쓰러질 때마다 텅구리가 공격↑ 2 · 막기를 얻어요. 부하를 두고 텅구리를 먼저 노릴지 판단해요.'},
  coinarmor:{icon:'💰',name:'코인 갑옷',text:'훔친 코인 10개마다 매 턴 막기 4. 공격을 막아 내면 코인을 못 훔쳐요. 쓰러뜨리면 코인을 되찾아요.'},
  chill:{icon:'❄️',name:'냉기',text:'프리져를 때릴 때마다 냉기 1. 냉기 5가 되면 얼어붙어 다음 턴 기력 -2. 여러 번 때리는 기술은 조심!'},
  heatwave:{icon:'🔥',name:'열풍',text:'내 턴이 끝날 때 손에 남은 카드마다 피해 3. 손을 비우듯이 카드를 다 써요.'},
  enrage:{icon:'😡',name:'역린',text:'내가 공격이 아닌 기술(방어·변화·특성)을 쓸 때마다 망나뇽 공격↑ 1. 공격 위주로 빨리 끝내요.'},
  armor:{icon:'🪨',name:'단단한 갑옷',text:'기술로 때릴 때마다 피해 -6. 독·화상·씨앗·막기 무시 피해는 그대로 들어가요. 여러 번 때리기는 약해요.'},
  reflect:{icon:'🪞',name:'사이코 반사',text:'배리어 차례(🪞)에 공격하면 준 피해의 절반이 나에게 돌아와요. 그 턴엔 막기·준비를 하고 다음 턴에 몰아쳐요.'},
};
const RG_MAPS={
  forest:{act:1,name:'상록숲',bg:'forest',desc:'벌레 포켓몬이 우글거리는 깊은 숲',weak:[['rattata'],['pidgey','pidgey'],['weedle'],['zubat'],['caterpie','caterpie']],
    strong:[['metapod','weedle'],['kakuna','pidgey'],['rattata','rattata'],['ekans','caterpie'],['rmeowth','rattata'],['zubat','zubat'],['metapod','ekans']],elite:[['beedrill'],['pidgeotto'],['arbok','rmeowth']],boss:['butterfree']},
  route:{act:1,name:'1번도로 들판',bg:'route',desc:'새 포켓몬과 니드런이 사는 넓은 들판',weak:[['spearow'],['rattata'],['nidoranf'],['pidgey','spearow'],['nidoranm']],
    strong:[['spearow','spearow'],['nidoranf','nidoranm'],['rattata','nidoranm'],['pidgey','nidoranm','spearow'],['rmeowth','spearow','rattata'],['nidoranf','nidoranm','pidgey']],elite:[['raticate','rattata'],['nidorino','nidoranf'],['pidgeotto','spearow']],boss:['pidgeot']},
  mtmoon:{act:1,name:'달맞이산',bg:'earthycave',desc:'꼬마돌이 굴러다니고 삐삐가 노래하는 동굴',weak:[['geodude'],['zubat'],['paras'],['clefairy'],['sandshrew']],
    strong:[['geodude','zubat'],['paras','paras'],['clefairy','sandshrew'],['zubat','zubat'],['geodude','clefairy'],['sandshrew','paras']],elite:[['onix'],['golbat'],['onix','zubat']],boss:['clefable']},
  coast:{act:1,name:'갈색 해안',bg:'beach',desc:'단단한 껍질과 독침이 숨은 바닷가',weak:[['tentacool'],['krabby'],['horsea','horsea'],['psyduck'],['shellder']],
    strong:[['krabby','shellder'],['tentacool','tentacool'],['psyduck','horsea'],['krabby','krabby'],['shellder','tentacool'],['psyduck','shellder']],elite:[['tentacruel'],['golduck'],['golduck','shellder']],boss:['kingler']},
  powerplant:{act:2,name:'무인발전소',bg:'thunderplains',desc:'찌리리공이 터지는 낡은 발전소',weak:[['voltorb'],['magnemite','magnemite'],['pikachu'],['voltorb','pikachu']],
    strong:[['magnemite','voltorb'],['pikachu','pikachu'],['voltorb','voltorb','magnemite'],['magnemite','pikachu'],['electrode']],elite:[['electabuzz'],['electrode','magnemite'],['electabuzz','voltorb']],boss:['zapdos']},
  tower:{act:2,name:'포켓몬타워',bg:'dampcave',desc:'저주와 꿈이 뒤섞인 어두운 탑',weak:[['gastly'],['cubone'],['drowzee'],['gastly','gastly']],
    strong:[['haunter'],['gastly','cubone'],['drowzee','gastly'],['haunter','cubone'],['cubone','cubone']],elite:[['gengar'],['hypno'],['gengar','gastly']],boss:['marowak']},
  rocket:{act:2,name:'로켓단 아지트',bg:'city',desc:'코인을 노리는 로켓단의 소굴',weak:[['rmeowth'],['koffing'],['grimer'],['ekans','rmeowth']],
    strong:[['koffing','grimer'],['rmeowth','rmeowth'],['ekans','koffing'],['grimer','rmeowth'],['koffing','koffing']],elite:[['weezing'],['muk'],['arbok','koffing']],boss:['persian']},
  seafoam:{act:2,name:'쌍둥이섬',bg:'icecave',desc:'얼음과 하품이 가득한 바다 동굴',weak:[['seel'],['slowpoke'],['jynx'],['golbat2']],
    strong:[['seel','jynx'],['slowpoke','seel'],['golbat2','jynx'],['seel','seel'],['slowpoke','golbat2']],elite:[['dewgong'],['cloyster'],['cloyster','seel']],boss:['articuno']},
  volcano:{act:3,name:'홍련섬 화산',bg:'volcanocave',desc:'화상을 거는 불꽃 포켓몬의 둥지',weak:[['ponyta'],['growlithe'],['vulpix','vulpix'],['magmar']],
    strong:[['ponyta','growlithe'],['magmar','vulpix'],['growlithe','growlithe'],['ponyta','magmar'],['vulpix','ponyta','vulpix']],elite:[['arcanine'],['rapidash'],['arcanine','vulpix']],boss:['moltres']},
  victory:{act:3,name:'챔피언로드',bg:'mountain',desc:'강한 트레이너만 지나는 험한 바위길',weak:[['graveler'],['machoke'],['marowak2'],['marowak2','marowak2']],
    strong:[['graveler','machoke'],['machoke','machoke'],['marowak2','graveler'],['marowak2','machoke'],['graveler','graveler']],elite:[['machamp'],['golem'],['onix','marowak2']],boss:['dragonite']},
  safari:{act:3,name:'사파리존',bg:'meadow',desc:'거친 들짐승이 뛰노는 보호구역',weak:[['tauros'],['scyther'],['exeggcute','exeggcute'],['rhyhorn']],
    strong:[['tauros','exeggcute'],['scyther','scyther'],['rhyhorn','tauros'],['scyther','exeggcute'],['tauros','tauros']],elite:[['kangaskhan'],['pinsir'],['pinsir','scyther']],boss:['rhydon']},
  cerulean:{act:3,name:'무인동굴',bg:'deepsea',desc:'최강의 포켓몬이 잠든 깊은 동굴',weak:[['kadabra'],['golbat2'],['parasect'],['jynx']],
    strong:[['kadabra','golbat2'],['parasect','jynx'],['kadabra','kadabra'],['golbat2','parasect'],['jynx','kadabra']],elite:[['alakazam'],['lapras'],['alakazam','kadabra']],boss:['mewtwo']},
};
const RG_ACTS=[null,['forest','route','mtmoon','coast'],['powerplant','tower','rocket','seafoam'],['volcano','victory','safari','cerulean']];
/* 막 배율(1막 기준 수치에 곱함) · 막이 바뀌면 체력 전부 회복 · 보스를 쓰러뜨리면 진화(1·2막)와 희귀 물건 */
/* 도전 단계(슬더슬 승천): 그 포켓몬으로 3막을 깨면 다음 단계가 열린다. 효과는 누적 */
const RG_ASC=[null,
  {icon:'😈',t:'강적이 더 자주 나와요'},
  {icon:'⚔️',t:'야생·강한 만남의 적 피해 +10%'},
  {icon:'😈',t:'강적의 체력·피해 +10%'},
  {icon:'👑',t:'보스의 체력·피해 +10%'},
  {icon:'🏥',t:'포켓몬센터 회복 30% → 20%'},
  {icon:'💔',t:'최대 체력 −8로 시작'},
  {icon:'🛡️',t:'야생·강한 만남의 적 체력 +10%'},
  {icon:'🌄',t:'막이 바뀔 때 잃은 체력의 절반만 회복'},
  {icon:'👻',t:'시작 덱에 저주 「가위눌림」'},
  {icon:'🔥',t:'모든 적 피해 +5% · 보스 체력 +10% 더'}];
const RG_ACT_MUL={1:{hp:1.05,dmg:1.03},2:{hp:1.45,dmg:1.28},3:{hp:1.47,dmg:1.35}};

const RG_ACT1=RG_MAPS.forest; // 예전 이름(호환)

/* 만남 종류별 세기 배율 (rogue.sim.js로 맞춤) */
const RG_SCALE={weak:{hp:1.85,dmg:1.62},strong:{hp:1.47,dmg:1.49},elite:{hp:1.29,dmg:1.37},boss:{hp:1.18,dmg:1.22}}; // 1장 클리어 약 20% (자동 플레이어, v1.9 상성 제거 후 재조정)
/* 해금 게이지(v2.0): 판이 끝나면 탐험 점수(오른 층×5 + 강적 ×15 + 보스 50)가 그 포켓몬의 게이지에 쌓인다.
   포켓몬마다 새 축 3개, 1~8단계는 축마다 하나씩(기반 → 보상 → 물건 → 연결 → 보상 → 희귀 → 희귀 물건),
   9단계는 축을 잇는 희귀, 10단계는 이로치(색다른 모습)와 시작 축복 하나 추가 */
const RG_UNLOCK_XP=[120,360,690,1110,1620,2220,2940,3780,4740,6000]; // v138: 약 3배 (Lv10 ≈ 포켓몬마다 완주 12번 · 보통 판 30번쯤)
const RG_UNLOCK_XP_V1=[30,80,150,240,350,480,630,800,1000,1250];
/* 조정값 한곳(E2): 흩어졌던 숫자를 모음. 값은 옮기기 전과 같아요.
   FURY·DREAM·MIM·PRICE는 rogue.sim.js가 글자로 바꿔 보므로 엔진에 두고 RG.TUNING에서 같은 것을 가리켜요 */
const RG_TUNING={actMul:RG_ACT_MUL,scale:RG_SCALE,unlockXp:RG_UNLOCK_XP,
  restPct:0.3,restPctAsc:0.2,restAsc:5,milk:10,   /* 포켓몬센터 회복(최대 체력 비율), 도전 5단계부터 낮음, 모모우유 +10 */
  score:{floor:5,elite:15,boss:50,ascPct:0.1},    /* 탐험 점수: 층×5 · 강적×15 · 보스50 · 도전 단계마다 +10% */
  ascHpLoss:8,                                     /* 도전 6단계: 최대 체력 -8 */
  mapW:{start:[['weak',100]],early:[['weak',38],['strong',22],['event',28],['rest',6],['shop',6]],
    late:[['weak',16],['strong',26],['elite',26],['rest',12],['event',22],['shop',8]],eliteLow:16}}; /* 지도 칸 비율: 0~1층 · 2~4층 · 5층부터(도전 0단계는 강적 16) */
/* (F3) 나쁜 사건의 잃기만 하는 선택 하나를 '내주고 얻는' 맞바꾸기로. RG_TUNING.on.trade가 켜져 있을 때만. i = 바꿀 선택 순서 */
RG_TUNING.on={trade:true};
const RG_TRADE={
  b_swarm:{i:1,label:'덤불로 뛰어든다',desc:'체력 -12 · 덤불 속 기술서: 기술 1장 배우기',fx:{hp:-12,card:'C'}},
  b_swamp:{i:2,label:'우파에게 도와 달라고 한다',desc:'코인 -40 · 우파가 건져 준 기술 1장(무작위) 강화',cond:{coins:40},fx:{coins:-40,upgrade:1}},
  b_spearow:{i:1,label:'코인을 던져 준다',desc:'코인 -35 · 깨비참이 기술 1장을 물고 감(고르기)',fx:{coins:-35,remove:1}},
  b_spores:{i:1,label:'그대로 맞는다',desc:'저주 「헤롱헤롱」 · 최대 체력 +4',fx:{curse:'curse_dizzy',maxHp:4}},
  b_lost:{i:2,label:'지나가던 사람에게 지도를 산다',desc:'코인 -30 · 지도에 적힌 샘터: 체력 8 회복',fx:{coins:-30,hp:8}},
  b_ambush:{i:2,label:'물건을 내놓는다',desc:'지닌 물건 1개(무작위)를 잃고 · 로켓단이 버린 상자에서 물건 1개',cond:{relics:1},fx:{swapRelic:'U'}},
  b_haunt:{i:1,label:'그냥 데리고 다닌다',desc:'저주 「가위눌림」 · 고우스트가 주워 온 지닌 물건',fx:{curse:'curse_nightmare',relic:1}},
  b_rockslide:{i:0,label:'몸을 웅크린다',desc:'체력 -15 · 갈라진 바위 틈: 기술 1장을 골라 강화',fx:{hp:-15,upgradePick:1}},
  b_hypno:{i:0,label:'눈을 감고 버틴다',desc:'최대 체력 -5 · 버티며 깨달음: 기술 1장을 골라 강화',fx:{maxHp:-5,upgradePick:1}},
  b_flood:{i:0,label:'헤엄쳐 건넌다',desc:'체력 -14 · 떠내려온 지갑: 코인 +30',fx:{hp:-14,coins:30}},
  b_collector:{i:2,label:'서명해 준다',desc:'저주 「빚 문서」 · 일단 코인 +30을 더 빌림',fx:{curse:'curse_debt',coins:30}}};
const RG_UNLOCKS={
  // v2 (빌드 3개로 재정비): 해금은 새 빌드가 아니라 기존 빌드 3개를 강화한다 (docs/ROGUELIKE.md §20)
  // 파이리: 🔥화상 · 💥열기 · 🔆맹화(공격↑·용)
  charmander:[{cards:['spark','heatguard','dragonrage']},{cards:['stoke','dragonbreath','heatkeep']},{relics:['firestone','dragonfang']},
    {cards:['fireblast','eruption','dragonclaw']},{cards:['dragondance','outrage','flurry']},{relics:['flamebody','magmaheart','dragonscale']},
    {cards:['heatburst']},{cards:['dracometeor']},{relics:['sparkcrown']},{shiny:true,bless:'b_charmander'}],
  // 꼬부기: 🐢철벽 껍질 · 🔄자세 전환 · 🌊물살 연타
  squirtle:[{cards:['sturdyshell','flipturn','raindrop']},{cards:['bodyslam','tidecall','raindance']},{relics:['rockyhelmet','conch','damprock']},
    {cards:['counterstance','surfrider','tidalwave']},{cards:['retaliate','downpour']},{relics:['shellmirror','pearl','wavebell']},
    {cards:['fortress']},{cards:['stormsurge']},{relics:['splashplate']},{shiny:true,bless:'b_squirtle'}],
  // 이상해씨: ☠️독 정원(+가루) · 💚생명·햇빛 · 🌸가시·개화(+덩굴)
  bulbasaur:[{cards:['stunspore','sunbask','vinebind']},{cards:['toxicseed','chlorophyll','petaldance']},{relics:['powderpouch','sunstone']},
    {cards:['weakspot','solarblade','powerwhip']},{cards:['venoshock','morningsun']},{relics:['poisonflower','sunflower','thornyvine']},
    {cards:['frenzyplant']},{cards:['sunvine']},{relics:['seedpouch']},{shiny:true,bless:'b_bulbasaur'}],
  // 잉어킹: 🛡️버티기(+튀어오르기) · 🩸벼랑 끝(+마무리) · 🌊폭주(+위협)
  magikarp:[{cards:['highsplash','finisher','scaryface']},{cards:['flop','crunch','roar']},{relics:['goldscale','kingsrock','blackglasses']},
    {cards:['karpswarm','pursuit','taunt']},{cards:['legendkarp','gluttony']},{relics:['splashtrophy','victoryflag','intimcrest']},
    {cards:['tyranny']},{cards:['megarage']},{relics:['megaring']},{shiny:true,bless:'b_magikarp'}],
  // 고오스: 😴최면(+숨기) · 🌙악몽(+저주) · 👻그림자(+독)
  gastly:[{cards:['gcurse','sludge','shadowhide']},{cards:['spite','toxicdream','shadowdance']},{relics:['grudgetag','venomfang','shadowcloak']},
    {cards:['cursedream','venoshock','nightveil']},{cards:['perishsong','gunkshot']},{relics:['reapercloth','sludgeheart','spooklamp']},
    {cards:['perfectdark']},{cards:['nightparade']},{relics:['gengarite']},{shiny:true,bless:'b_gastly'}],
  // 메타몽: 🎭흉내(+스케치) · 🫠말랑(+되돌리기) · 🔁다시 변신(+능력 복사)
  ditto:[{cards:['sketch','counter','psychup']},{cards:['memory','mirrorbody','powerswap']},{relics:['sketchpad','mirrorpendant','imposterring']},
    {cards:['recall','metalburst','mimicpower']},{cards:['masterpiece','mirrorshield']},{relics:['masterbrush','mirrorarmor','eviolite']},
    {cards:['copystats']},{cards:['dittoparade']},{relics:['perfectcell']},{shiny:true,bless:'b_ditto'}],
};
// 해금 기술은 그 포켓몬이 배울 수 있는 기술에 덧붙임(잠겨 있으면 보상 후보에서 빠짐)
for(const s of RG_STARTERS)for(const u of RG_UNLOCKS[s.id]||[])for(const id of u.cards||[])if(!s.learn.includes(id))s.learn.push(id);
/* 덱 방향(축): 카드 아래 작은 표시. 기존 축 3개 + 해금 축 3개 */
const RG_AXES={
  charmander:{burn:['🔥','화상'],heat:['💥','열기 폭발'],blaze:['🔆','맹화']},
  squirtle:{shell:['🐢','철벽 껍질'],switch:['🔄','자세 전환'],surge:['🌊','물살 연타']},
  bulbasaur:{poison:['☠️','독 정원'],life:['💚','생명·햇빛'],bloom:['🌸','가시·개화']},
  magikarp:{guard:['🛡️','버티기'],cliff:['🩸','벼랑 끝'],rampage:['🌊','폭주']},
  gastly:{hyp:['😴','최면'],nm:['🌙','악몽'],shadow:['👻','그림자']},
  ditto:{mim:['🎭','흉내'],blob:['🫠','말랑'],retf:['🔁','다시 변신']},
};
const RG_CARD_AX={
  charmander:{ember:'burn',willowisp:'burn',firespin:'burn',firefang:'burn',inferno:'burn',incinerate:'burn',smokescreen:'burn',
    flarecharge:'heat',sunnyday:'heat',overheat:'heat',nitrocharge:'heat',blastburn:'heat',flamethrower:'heat',heatwave:'burn',
    flareblitz:'blaze',blazeup:'blaze',finalflame:'blaze',rage:'blaze',doubleedge:'blaze',swordsdance:'blaze',flamewheel:'blaze',
    spark:'burn',sparkt:'burn',
    heatguard:'heat',stoke:'heat',heatkeep:'heat',eruption:'heat',heatburst:'heat',fireblast:'burn',
    dragonrage:'blaze',flurry:'blaze',dragonbreath:'blaze',dragondance:'blaze',dragonclaw:'blaze',outrage:'blaze',dracometeor:'blaze'},
  squirtle:{withdraw:'shell',irondefense:'shell',riptide:'shell',protect:'shell',shelter:'shell',splashguard:'shell',shelltraining:'shell',guardshot:'shell',razorshell:'shell',aquaring:'shell',
    surgestance:'switch',shellmaster:'switch',wavecrash:'switch',aquatail:'switch',
    watershuriken:'surge',aquajet:'surge',shellsmash:'surge',hydropump:'surge',bubble:'surge',surf:'surge',
    sturdyshell:'shell',counterstance:'shell',bodyslam:'shell',retaliate:'shell',fortress:'shell',
    raindrop:'surge',raindance:'surge',tidalwave:'surge',downpour:'surge',stormsurge:'surge',waterpulse:'surge',
    flipturn:'switch',tidecall:'switch',surfrider:'switch'},
  bulbasaur:{plantpoison:'poison',poisonpowder:'poison',toxic:'poison',
    plantlife:'life',synthesis:'life',megadrain:'life',leechseed:'life',gigadrain:'life',ingrain:'life',
    plantthorn:'bloom',bloom:'bloom',pot:'bloom',seedbomb:'bloom',grassyterrain:'bloom',
    stunspore:'poison',seedspray:'poison',pollenrush:'poison',leafarmor:'life',weakspot:'poison',toxicseed:'poison',venoshock:'poison',sleeppowder:'poison',
    sunbask:'life',chlorophyll:'life',solarblade:'life',morningsun:'life',growth:'life',solarbeam:'life',sunvine:'life',
    vinewhip:'bloom',vinebind:'bloom',petaldance:'bloom',powerwhip:'bloom',frenzyplant:'bloom',bulletseed:'bloom',razorleaf:'bloom',leafstorm:'bloom'},
  magikarp:{karpsplash:'guard',brace:'guard',revenge:'guard',bide:'guard',scalearmor:'guard',protect:'guard',counterstrike:'guard',
    flail:'cliff',thrash:'cliff',grit:'cliff',doubleedge:'cliff',reversal:'cliff',karprest:'cliff',brink:'cliff',endeavor:'cliff',
    waterfall:'rampage',bite:'rampage',twister:'rampage',awaken:'rampage',hurricane:'rampage',longfury:'rampage',hyperbeam:'rampage',furyblast:'rampage',surgepower:'rampage',megarage:'rampage',
    highsplash:'guard',flop:'guard',karpswarm:'guard',legendkarp:'guard',
    finisher:'cliff',crunch:'cliff',pursuit:'cliff',gluttony:'cliff',
    scaryface:'rampage',roar:'rampage',taunt:'rampage',tyranny:'rampage'},
  gastly:{hypnosis:'hyp',yawn:'hyp',confuseray:'hyp',meanlook:'hyp',disable:'hyp',deepsleep:'hyp',dreamland:'hyp',hypnomist:'hyp',
    nightshade:'nm',nightmare:'nm',dreameater:'nm',hex:'nm',baddreams:'nm',nightmarex:'nm',dreamfeast:'nm',nmlord:'nm',
    lick:'shadow',shadowpunch:'shadow',astonish:'shadow',shadowsneak:'shadow',shadowball:'shadow',ominouswind:'shadow',suckerpunch:'shadow',phantomforce:'shadow',
    gcurse:'nm',spite:'nm',cursedream:'nm',perishsong:'nm',nightparade:'nm',
    sludge:'shadow',toxicdream:'shadow',venoshock:'shadow',gunkshot:'shadow',
    shadowhide:'hyp',nightveil:'hyp',shadowdance:'hyp',perfectdark:'hyp'},
  ditto:{transform:'mim',mimicmove:'mim',mimicplus:'mim',copycat:'mim',mimicfetch:'mim',mirrormove:'mim',mimicmaster:'mim',mimicclone:'mim',mimicflow:'mim',dittoparade:'mim',
    acidarmor:'blob',bounce:'blob',stickybody:'blob',stretch:'blob',gooey:'blob',reform:'blob',elastic:'blob',
    retransform:'retf',tfguard:'retf',tfjoy:'retf',quicktf:'retf',tfstrike:'retf',tfburst:'retf',perfecttf:'retf',
    psychup:'retf',powerswap:'retf',mimicpower:'retf',copystats:'retf',
    counter:'blob',metalburst:'blob',mirrorbody:'blob',mirrorshield:'blob',
    sketch:'mim',memory:'mim',recall:'mim',masterpiece:'mim'},
};

/* 지닌 물건(유물): 강적·보스 보상, 상점 */
const RG_RELICS={
  // 일반
  leftovers:{r:'C',name:'먹다남은음식',icon:'🍎',text:'전투가 끝나면 체력 6 회복'},
  brightpowder:{r:'C',name:'반짝가루',icon:'✨',text:'전투 시작 때 막기 6'},
  quickclaw:{r:'C',name:'선제공격손톱',icon:'🦅',text:'전투 첫 턴에 카드 2장 더 뽑음'},
  oranberry:{r:'C',name:'오랭열매',icon:'🫐',text:'전투마다 처음으로 체력이 절반 아래가 되면 체력 10 회복'},
  expshare:{r:'C',name:'학습장치',icon:'📡',text:'전투에서 이기면 코인 +8'},
  charcoal:{r:'C',name:'목탄',icon:'⚫',for:'heat',text:'화상을 걸 때마다 화상 +1'},
  mysticwater:{r:'C',name:'신비의물방울',icon:'💧',for:'stance',text:'물 기술 피해 +2'},
  miracleseed:{r:'U',name:'기적의씨',icon:'🌱',for:'garden',text:'씨앗 효과·개화가 모두 +1'},
  // 고급
  focusband:{r:'U',name:'기합의머리띠',icon:'🎗️',text:'전투마다 한 번, 쓰러질 피해를 받아도 체력 1로 버팀'},
  shellbell:{r:'U',name:'조개껍질방울',icon:'🐚',text:'공격 기술로 피해를 주면 체력 1 회복 (카드 한 장에 한 번)'},
  poisonbarb:{r:'U',name:'독바늘',icon:'💉',for:'garden',text:'독을 걸 때마다 독 +1'},
  blackbelt:{r:'U',name:'검은띠',icon:'🥋',text:'전투를 공격↑ 1로 시작'},
  luckyegg:{r:'U',name:'행복의알',icon:'🥚',text:'전투에서 이기면 체력 4 회복'},
  heatrock:{r:'U',name:'뜨거운바위',icon:'🪨',for:'heat',text:'전투를 열기 3으로 시작'},
  hardshell:{r:'U',name:'단단한껍질',icon:'🛡️',for:'stance',text:'전투 시작 때 껍질 자세'},
  bigroot:{r:'U',name:'큰뿌리',icon:'🌳',for:'garden',text:'전투 시작 때 생명씨앗 1개를 심고 시작'},
  // 공용 v2 (전체 해금 레벨 합으로 열림 — RG_SHARED_UNLOCKS)
  widelens:{r:'C',name:'넓은렌즈',icon:'🔍',text:'매 턴 첫 공격 기술 피해 +3'},
  silkscarf:{r:'C',name:'실크스카프',icon:'🧣',text:'시작 덱 기술의 피해·막기 +3'},
  moomoomilk:{r:'C',name:'모모밀크',icon:'🥛',text:'포켓몬센터에서 쉬면 체력 10 더 회복'},
  amuletcoin:{r:'C',name:'부적금화',icon:'🪙',text:'전투에서 이기면 코인 +12'},
  shedshell:{r:'U',name:'허물',icon:'🐛',text:'전투 시작 때 모든 적에게 약화 1'},
  razorclaw:{r:'U',name:'예리한손톱',icon:'🦴',text:'공격 기술을 10번 쓸 때마다 기력 +1 (전투가 바뀌어도 이어서 셈)'},
  expertbelt:{r:'U',name:'달인의띠',icon:'🎽',text:'체력이 가득한 적에게 주는 공격 피해 +5'},
  powerherb:{r:'U',name:'파워풀허브',icon:'🌿',text:'전투 첫 턴에 기력 +1'},
  shinycharm:{r:'U',name:'빛나는부적',icon:'💫',text:'기술 보상에서 고를 카드가 1장 더'},
  assaultvest:{r:'R',name:'돌격조끼',icon:'🦺',text:'턴이 끝날 때 막기가 0이면 막기 6'},
  weaknesspolicy:{r:'R',name:'약점보험',icon:'📜',text:'전투마다 처음 체력을 잃으면 다음 턴 기력 +2 · 카드 2장 더 뽑기'},
  choicescarf:{r:'R',name:'구애스카프',icon:'🧶',text:'매 턴 카드 1장 더 뽑음 · 대신 전투를 시작할 때 체력 3 잃음'},
  // 희귀: 판의 방향을 바꾸는 물건
  choiceband:{r:'R',name:'구애머리띠',icon:'🎀',text:'공격 기술 피해 +3 · 대신 매 턴 카드를 1장 덜 뽑음'},
  lifeorb:{r:'R',name:'생명의구슬',icon:'🔮',text:'기술로 주는 피해 ×1.3 · 공격 기술을 쓸 때마다 체력 1 잃음'},
  flameorb:{r:'R',name:'불꽃구슬',icon:'🔥',for:'heat',text:'열기 최대 15 · 맹화가 체력 ½부터'},
  shellarmor:{r:'R',name:'조개갑옷',icon:'🐢',for:'stance',text:'자세를 바꿀 때마다 카드 1장 뽑기'},
  potset:{r:'R',name:'화분 세트',icon:'🪴',for:'garden',text:'화분 +1칸으로 시작'},
  // v1.8에서 옮겨 온 기본 물건
  magmarizer:{r:'U',name:'마그마부스터',icon:'🌋',for:'heat',text:'화상 걸린 적에게 주는 피해 +2'},
  grassyseed:{r:'U',name:'그래스시드',icon:'🍀',for:'garden',text:'씨앗이 개화할 때마다 막기 4'},
  blacksludge:{r:'U',name:'검은진흙',icon:'🟣',for:'garden',text:'독씨앗 효과 +2'},
  // v2.2 카드 종류 시너지 물건
  flameemblem:{r:'U',name:'불꽃 문장',icon:'🏵️',for:'heat',text:'특성을 쓸 때마다 열기 +2'},
  hardback:{r:'U',name:'단단한 등껍질',icon:'🐢',for:'stance',text:'턴마다 처음 쓰는 방어 기술의 막기 +4'},
  humus:{r:'U',name:'부엽토',icon:'🍂',for:'garden',text:'카드가 소멸할 때마다 무작위 씨앗 1개 심기'},
  studynote:{r:'U',name:'학습 노트',icon:'📓',text:'특성을 쓸 때마다 카드 1장 뽑기'},
  triplecharm:{r:'U',name:'삼연 부적',icon:'🧿',text:'한 턴에 공격 기술을 세 번째로 쓰면 막기 4'},
  // v2.0 해금 물건 (축별)
  phoenixfeather:{r:'X',name:'불꽃깃털',icon:'🪶',for:'heat',text:'한 턴에 다섯 번째 기술을 쓰면 기력 +1'},
  sparkcrown:{r:'R',name:'불꽃 왕관',icon:'👑',for:'heat',text:'턴을 시작할 때마다 손에 「불티」 1장 (쓰거나 턴이 끝나면 사라짐)'},
  firestone:{r:'U',name:'불꽃의돌',icon:'🔶',for:'heat',text:'턴을 시작할 때 열기가 7 이상이면 카드 1장 더 뽑기'},
  magmaheart:{r:'R',name:'용암 심장',icon:'❤️‍🔥',for:'heat',text:'최대 열기 +5 · 열기가 가득할 때 불꽃 기술을 쓰면 무작위 적 피해 5'},
  dragonfang:{r:'U',name:'용의이빨',icon:'🦷',for:'heat',text:'막기 무시 피해 +3'},
  dragonscale:{r:'R',name:'용의비늘',icon:'🐉',for:'heat',text:'전투를 공격↑ 1로 시작 · 매 턴 첫 공격 기술 피해 +4'},
  flamebody:{r:'R',name:'불꽃몸',icon:'♨️',for:'heat',text:'나를 공격한 적에게 화상 2'},
  rockyhelmet:{r:'U',name:'울퉁불퉁멧',icon:'⛑️',for:'stance',text:'껍질 자세일 때 나를 공격한 적에게 피해 5'},
  shellmirror:{r:'R',name:'등껍질 거울',icon:'🪞',for:'stance',text:'막기로 막아 낸 피해의 절반을 때린 적에게 돌려줌'},
  damprock:{r:'U',name:'축축한바위',icon:'🪨',for:'stance',text:'전투를 비 4턴으로 시작'},
  waterorb:{r:'X',name:'물의 구슬',icon:'🔵',for:'stance',text:'비가 오는 동안 턴을 시작할 때 막기 4'},
  pearl:{r:'U',name:'진주',icon:'🦪',for:'stance',text:'껍질 자세로 턴을 마치면 다음 턴 카드 1장 더 뽑음'},
  conch:{r:'U',name:'소라나팔',icon:'🐚',for:'stance',text:'자세를 바꿀 때마다 무작위 적 피해 4'},
  splashplate:{r:'R',name:'물방울플레이트',icon:'💧',for:'stance',text:'비가 오는 동안 물살 자세면 공격 기술 피해 +3'},
  wavebell:{r:'U',name:'파도방울',icon:'🔔',for:'stance',text:'물살 자세에서 공격 기술을 쓰면 막기 3'},
  powderpouch:{r:'U',name:'가루 주머니',icon:'👛',for:'garden',text:'적에게 상태를 걸 때마다 막기 2'},
  poisonflower:{r:'R',name:'독꽃가루',icon:'🌺',for:'garden',text:'전투 시작 때 모든 적에게 독 3 · 약화 1'},
  sunstone:{r:'U',name:'태양의돌',icon:'🌞',for:'garden',text:'전투를 햇빛 4턴으로 시작'},
  sunflower:{r:'R',name:'태양의 꽃',icon:'🌻',for:'garden',text:'햇빛이 있으면 개화 효과가 두 번'},
  vineglove:{r:'X',name:'넝쿨 장갑',icon:'🧤',for:'garden',text:'여러 번 때리는 기술을 쓸 때마다 막기 2'},
  thornyvine:{r:'R',name:'가시덩굴',icon:'🥀',for:'garden',text:'여러 번 때리는 기술을 쓰면 맞은 적에게 독 3'},
  seedpouch:{r:'R',name:'씨앗 주머니',icon:'👝',for:'garden',text:'전투 시작 때 무작위 씨앗 2개를 심고 시작'},
  // 잉어킹 (격분)
  karpscale:{r:'C',name:'잉어킹 비늘',icon:'🐟',for:'fury',text:'전투를 격분 3으로 시작'},
  rattled:{r:'C',name:'겁쟁이 지느러미',icon:'😨',for:'fury',text:'전투마다 처음으로 체력이 절반 아래가 되면 격분 +5'},
  angerpoint:{r:'U',name:'분노의경혈',icon:'💢',for:'fury',text:'적에게 맞을 때마다 격분 +1 더'},
  dragonwhisker:{r:'U',name:'용의 수염',icon:'〰️',for:'fury',text:'격노할 때 막기 12'},
  swiftswim:{r:'U',name:'쓱쓱 지느러미',icon:'🌊',for:'fury',text:'격노할 때 카드 2장 뽑기'},
  lakerage:{r:'R',name:'분노의 호수',icon:'🏞️',for:'fury',text:'격노할 때 모든 적에게 피해 12 · 약화 1'},
  goldscale:{r:'U',name:'금빛 비늘',icon:'🟡',for:'fury',text:'튀어오르기의 막기 +3'},
  splashtrophy:{r:'R',name:'튀어오르기 트로피',icon:'🏆',for:'fury',text:'튀어오르기를 쓸 때마다 카드 1장 뽑기 (턴마다 2번까지)'},
  kingsrock:{r:'U',name:'왕의징표석',icon:'👑',for:'fury',text:'적을 쓰러뜨릴 때마다 카드 2장 뽑기'},
  victoryflag:{r:'R',name:'승리의 깃발',icon:'🚩',for:'fury',text:'적을 쓰러뜨릴 때마다 격분 +5 · 카드 1장 뽑기'},
  blackglasses:{r:'U',name:'검은안경',icon:'🕶️',for:'fury',text:'약화 걸린 적에게 맞으면 격분 +1 더'},
  intimcrest:{r:'R',name:'겁주는 갈기',icon:'🦁',for:'fury',text:'약화 걸린 적에게 주는 피해 +3'},
  megaring:{r:'R',name:'빨간비늘',icon:'🔴',for:'fury',text:'격노할 때 기력 +1 · 카드 1장 뽑기'},
  // 팬텀 (dream)
  dreamshard:{r:'C',name:'꿈 조각',icon:'🌙',for:'dream',text:'적이 잠들 때마다 카드 1장 뽑기'},
  pillow:{r:'C',name:'푹신 베개',icon:'🛏️',for:'dream',text:'전투를 시작할 때 모든 적 잠기운 2'},
  nmcharm:{r:'U',name:'악몽의 부적',icon:'🧿',for:'dream',text:'악몽을 걸 때 +2'},
  moonlace:{r:'U',name:'달빛 레이스',icon:'🎀',for:'dream',text:'잠든 적이 있으면 턴을 시작할 때 막기 4'},
  sleepmask:{r:'U',name:'수면 안대',icon:'😴',for:'dream',text:'잠든 적을 공격하면 그 피해 ×1.5'},
  darkorb:{r:'R',name:'검은 수정',icon:'🔮',for:'dream',text:'적이 잠들면 기력 +1 (턴마다 한 번)'},
  grudgetag:{r:'U',name:'원한의 부적',icon:'🏷️',for:'dream',text:'저주받음을 걸 때 +1'},
  venomfang:{r:'U',name:'독 송곳니',icon:'🦷',for:'dream',text:'독을 걸 때 +1'},
  shadowcloak:{r:'U',name:'그림자 망토',icon:'🧥',for:'dream',text:'전투마다 처음 받는 공격 피해 0'},
  reapercloth:{r:'U',name:'영계의천',icon:'🕸️',for:'dream',text:'저주받은 적이 쓰러질 때마다 체력 5 회복'},
  sludgeheart:{r:'R',name:'독몽의 심장',icon:'💜',for:'dream',text:'잠든 적의 독은 줄지 않아요'},
  spooklamp:{r:'R',name:'도깨비 등불',icon:'🏮',for:'dream',text:'잠든 적이 있으면 턴을 시작할 때 카드 1장 뽑기'},
  gengarite:{r:'R',name:'팬텀나이트',icon:'💠',for:'dream',text:'적이 잠들 때마다 모든 적에게 피해 6'},
  // 메타몽 (mimic)
  quickpowder:{r:'C',name:'스피드파우더',icon:'💨',for:'mimic',text:'첫 턴에 카드 2장 더 뽑기'},
  metalpowder:{r:'C',name:'메탈파우더',icon:'⚙️',for:'mimic',text:'흉내 중이면 턴을 시작할 때 막기 3'},
  copycard:{r:'U',name:'흉내 카드',icon:'🃏',for:'mimic',text:'흉내 낼 때 흉내 카드 1장 뽑기'},
  dittoflag:{r:'U',name:'메타몽 깃발',icon:'🏳️',for:'mimic',text:'흉내 낼 때 그 적 약화 1'},
  mimicmask:{r:'U',name:'흉내 가면',icon:'🎭',for:'mimic',text:'흉내 낸 기술의 피해·막기 +1'},
  transformgem:{r:'R',name:'변신 보석',icon:'💎',for:'mimic',text:'턴마다 처음 흉내 낼 때 기력 +1'},
  mirrorpendant:{r:'U',name:'거울 목걸이',icon:'🪞',for:'mimic',text:'턴을 시작할 때 카운터 2'},
  sketchpad:{r:'U',name:'스케치북',icon:'📒',for:'mimic',text:'스케치할 때 카드 2장 뽑기'},
  imposterring:{r:'U',name:'괴짜 반지',icon:'💍',for:'mimic',text:'흉내 중에 적을 쓰러뜨리면 카드 1장 뽑기'},
  masterbrush:{r:'R',name:'명인의 붓',icon:'🖌️',for:'mimic',text:'스케치한 기술의 비용 -1'},
  mirrorarmor:{r:'R',name:'거울 갑옷',icon:'🛡️',for:'mimic',text:'턴마다 처음 맞는 공격 피해 절반'},
  eviolite:{r:'R',name:'진화의휘석',icon:'🪨',for:'mimic',text:'받는 공격 피해 -2'},
  perfectcell:{r:'R',name:'완벽한 세포',icon:'🧬',for:'mimic',text:'전투를 시작할 때 체력이 가장 많은 적을 흉내'},
};


/* 용어 사전: 글 속 [[이름]]은 다른 항목으로 이어지는 링크. aka = 글에서 이 항목으로 연결할 다른 표현 */
const RG_GLOSSARY={
  heat:{cat:'파이리',icon:'🔥',name:'열기',aka:['열기 소모'],text:'파이리의 기믹. 불꽃 기술을 쓸 때마다 열기 +1 (최대 10). 열기가 5 이상이면 불꽃 기술 피해 +3. 내 턴이 끝날 때마다 1씩 식어요.'},
  blaze:{cat:'파이리',icon:'🔆',name:'맹화',text:'파이리의 꼬리불 특성. 체력이 최대 체력의 ⅓ 이하가 되면 불꽃 기술 피해 ×1.5.'},
  sun:{cat:'기본',icon:'☀️',name:'햇빛',aka:['쾌청','☀️햇빛','☀️ 햇빛'],text:'날씨. 숫자는 남은 턴 수(턴이 끝날 때마다 1 줄어요, 최대 8). 햇빛이 드는 동안 파이리는 불꽃 기술마다 [[열기]] +1 더, 이상해씨는 독씨앗·가시씨앗 효과 +1.'},
  recoil:{cat:'기본',icon:'💥',name:'반동',aka:['나도'],text:'기술을 쓴 대가로 나도 피해를 입어요. [[막기]]로 막을 수 없어요.'},
  shell:{cat:'꼬부기',icon:'🐢',name:'껍질 자세',aka:['🐢 껍질 자세','껍질 자세','🐢막기','🐢 껍질'],text:'꼬부기의 자세. 받는 피해 ×0.7 · 주는 피해 ×0.75 · [[막기]]의 절반이 다음 턴까지 남아요. 다른 자세로 바꾸면 막기가 절반으로 줄어요. 반대: [[물살 자세]]'},
  surge:{cat:'꼬부기',icon:'🌊',name:'물살 자세',aka:['🌊 물살 자세','🌊2회','🌊 물살'],text:'꼬부기의 자세. 주는 피해 ×1.3 · 받는 피해 ×1.25. 반대: [[껍질 자세]]'},
  switch:{cat:'꼬부기',icon:'🔄',name:'자세 전환',aka:['자세 바꿀 때 막기','자세 바꿀 때 피해','자세를 바꿀 때'],text:'[[껍질 자세]] ↔ [[물살 자세]]를 바꾸는 것.'},
  garden:{cat:'이상해씨',icon:'🌱',name:'화분',aka:['씨앗 정원','화분'],text:'이상해씨의 기믹. 화분(기본 3칸)에 씨앗을 심으면 내 턴이 끝날 때마다 씨앗마다 효과가 나요. 칸이 다 찬 상태에서 또 심으면 가장 오래된 씨앗이 [[개화]]해요. 씨앗: [[독씨앗]] · [[생명씨앗]] · [[가시씨앗]]'},
  bloom:{cat:'이상해씨',icon:'🌸',name:'개화',aka:['모든 씨앗 개화'],text:'씨앗이 큰 효과를 내고 사라지는 것. [[화분]]이 다 찼을 때 또 심으면 가장 오래된 씨앗이 개화해요. [[독씨앗]] 모든 적 독 5 · [[생명씨앗]] 체력 1 회복·막기 4 · [[가시씨앗]] 무작위 적 피해 10.'},
  pseed:{cat:'이상해씨',icon:'☠️',name:'독씨앗',text:'턴 끝마다 무작위 적에게 [[독]] 2. [[개화]]하면 모든 적에게 독 5.'},
  lseed:{cat:'이상해씨',icon:'💚',name:'생명씨앗',text:'턴 끝마다 [[막기]] 1. [[개화]]하면 체력 1 회복 · 막기 4. ☀️햇빛은 생명씨앗에는 붙지 않아요.'},
  tseed:{cat:'이상해씨',icon:'🌵',name:'가시씨앗',text:'턴 끝마다 무작위 적에게 피해 4. [[개화]]하면 무작위 적에게 피해 10.'},
  energy:{cat:'기본',icon:'⚡',name:'기력',text:'카드를 쓰는 데 드는 힘. 매 턴 3으로 다시 차요. 카드 왼쪽 위 숫자가 필요한 기력이에요.'},
  block:{cat:'기본',icon:'🛡️',name:'막기',text:'받는 피해를 먼저 막아 주는 수치. 내 턴이 시작되면 사라져요([[껍질 자세]]면 유지).'},
  exhaust:{cat:'기본',icon:'🔥',name:'소멸',text:'한 번 쓰면 이번 전투에서는 덱에서 빠지는 카드. 다음 전투에는 다시 있어요. 특성 카드도 쓰면 소멸해요.'},
  power:{cat:'기본',icon:'🌟',name:'특성',text:'포켓몬의 특성처럼, 쓰면 이번 전투 내내 효과가 이어지는 카드. 한 번 쓰면 덱으로 돌아오지 않아요([[소멸]]). 같은 특성을 여러 장 가졌다면 한 장씩 따로 쓸 수 있고, 수치가 있는 효과는 쌓여요.'},
  intent:{cat:'기본',icon:'❗',name:'다음 행동',text:'적의 머리 위에 보이는 다음 행동. ⚔️ 공격(숫자는 실제로 받을 피해) · 🛡️ 막기 · ⬆️ 자기 강화 · 🔻 나를 약하게 · 💤 기 모으기(다음에 큰 공격) · 💰 훔치기 · 🏃 도망 · 📣 동료 부르기 · 🃏 [[방해 카드]] 섞기.'},
  atk:{cat:'상태',icon:'⚔️',name:'공격↑',text:'공격 피해 +수치. 전투가 끝날 때까지 남아요.'},
  tempatk:{cat:'상태',icon:'💪',name:'이번 턴 공격↑',text:'이번 턴에만 공격 피해 +수치. 턴이 끝나면 사라져요.'},
  def:{cat:'상태',icon:'🛡️',name:'방어↑',text:'[[막기]]를 얻을 때마다 +수치.'},
  weak:{cat:'상태',icon:'🔻',name:'약화',aka:['공격↓'],text:'주는 피해 ×0.75. 숫자는 남은 턴 수 — 턴이 끝날 때마다 1씩 줄어요.'},
  vuln:{cat:'상태',icon:'💔',name:'취약',aka:['방어↓'],text:'받는 피해 ×1.5. 숫자는 남은 턴 수 — 턴이 끝날 때마다 1씩 줄어요.'},
  frail:{cat:'상태',icon:'🩹',name:'손상',text:'얻는 [[막기]] ×0.75. 숫자는 남은 턴 수 — 턴이 끝날 때마다 1씩 줄어요.'},
  poison:{cat:'상태',icon:'☠️',name:'독',text:'자기 턴이 시작될 때 수치만큼 피해를 받고 1 줄어요. [[막기]]로 막을 수 없어요.'},
  burn:{cat:'상태',icon:'🔥',name:'화상',text:'자기 턴이 끝날 때 피해 4를 받고 1 줄어요.'},
  leech:{cat:'상태',icon:'🌱',name:'씨뿌리기',text:'적에게 심는 기생 씨앗. 내 턴이 끝날 때마다 그 적에게 수치만큼 피해를 주고 그 절반만큼 내가 회복해요. 그 뒤 수치가 1 줄어요. 쌓이지 않고 더 큰 값으로 바뀌어요.'},
  sleep:{cat:'상태',icon:'💤',name:'잠듦',aka:['잠든 적','잠들'],text:'수치만큼 행동을 건너뛰어요. 공격 기술에 맞으면 깨요.'},
  rain:{cat:'꼬부기',icon:'🌧️',name:'비',aka:['비바라기','🌧️ 비'],text:'날씨. 숫자는 남은 턴 수(턴이 끝날 때마다 1 줄어요, 최대 8). 비가 오는 동안 물 기술이 때릴 때마다 피해 +2.'},
  ingrain:{cat:'이상해씨',icon:'🌾',name:'뿌리박기',text:'특성. 매 턴 시작할 때 수치만큼 [[막기]]를 얻어요.'},
  axis:{cat:'기본',icon:'🧭',name:'덱 방향',aka:['덱 방향','축'],text:'카드 아래 작은 표시(예: ✨ 불티 연타)는 그 카드가 어느 방향의 덱과 맞물리는지 알려 줘요. 포켓몬마다 기본 방향 3개와 [[해금]]으로 열리는 방향 3개. 한 방향을 모아도, 두 방향을 섞어도 돼요.'},
  combo:{cat:'파이리',icon:'🌫️',name:'불꽃 연무',text:'특성. 한 턴에 세 번째로 쓰는 기술부터 불꽃 피해가 수치만큼 늘어요.'},
  heatkeep:{cat:'파이리',icon:'🏺',name:'화롯불',text:'특성. 턴이 끝나도 [[열기]]가 식지 않아요.'},
  magmaarmor:{cat:'파이리',icon:'🪨',name:'마그마 갑옷',text:'특성. [[열기]]가 8 이상이면 받는 피해가 수치만큼 줄어요.'},
  pierce:{cat:'파이리',icon:'🐉',name:'막기 무시',aka:['막기 무시 피해'],text:'적의 [[막기]]를 무시하고 바로 체력을 깎는 피해.'},
  counter:{cat:'꼬부기',icon:'↩️',name:'카운터',text:'이번 적 턴에 나를 공격한 적에게 수치만큼 되받아쳐요. 내 다음 턴이 오면 사라져요.'},
  keepblock:{cat:'꼬부기',icon:'🏯',name:'거북이 요새',text:'특성. 자세와 상관없이 [[막기]]가 다음 턴까지 남아요.'},
  raindish:{cat:'꼬부기',icon:'🍽️',name:'젖은접시',text:'특성. [[비]]가 오는 동안 내 턴이 끝날 때마다 체력 2 회복.'},
  discard:{cat:'꼬부기',icon:'〰️',name:'버리기',aka:['버린 카드','물결'],text:'손의 카드를 무작위로 버려요(버린 더미로).'},
  powderhell:{cat:'이상해씨',icon:'😵',name:'가루 지옥',text:'특성. 나쁜 상태(약화·취약·독·잠듦·씨뿌리기·화상)가 걸린 적에게는 독씨앗·가시씨앗 효과가 두 배.'},
  chloro:{cat:'이상해씨',icon:'🍃',name:'엽록소',text:'특성. [[햇빛]]이 있으면 매 턴 카드를 수치만큼 더 뽑아요.'},
  solarpower:{cat:'이상해씨',icon:'🔆',name:'솔라파워',text:'특성. [[햇빛]]이 있으면 공격 기술 피해가 수치만큼 늘어요.'},
  multihit:{cat:'이상해씨',icon:'🌿',name:'여러 번 때리기',aka:['덩굴 뻗기'],text:'한 번에 여러 번 때리는 기술. 공격↑은 매번 붙고, 다른 피해 보너스는 첫 번째에만 붙어요.'},
  shiny:{cat:'기본',icon:'✨',name:'이로치',text:'색이 다른 포켓몬. [[해금]] 10단계에서 열리고, 해금 목록에서 켜고 끌 수 있어요.'},
  kinds:{cat:'기본',icon:'🃏',name:'카드 종류',aka:['공격 기술','방어 기술','변화 기술'],text:'⚔️공격 · 🛡️방어 · ✨변화 · 🌟[[특성]].'},
  rage:{cat:'파이리',icon:'😤',name:'분노',text:'이번 턴 동안 공격 기술을 쓸 때마다 [[막기]]를 수치만큼 얻어요. 턴이 끝나면 사라져요.'},
  guardatk:{cat:'꼬부기',icon:'🐚',name:'역습 태세',text:'특성. 방어 기술을 쓸 때마다 [[이번 턴 공격↑]]을 수치만큼 얻어요.'},
  corruption:{cat:'이상해씨',icon:'🌼',name:'꽃가루 폭주',text:'특성. 변화 기술의 기력이 0이 되는 대신, 쓰면 [[소멸]]해요.'},
  leafarmor:{cat:'이상해씨',icon:'🍂',name:'낙엽 갑옷',text:'특성. 카드가 [[소멸]]할 때마다 [[막기]]를 수치만큼 얻어요.'},
  gim_veil:{cat:'보스',icon:'🦋',name:'인분 장막',text:'매 턴 처음 맞는 공격 한 번은 피해 -6.'},
  gim_tailwind:{cat:'보스',icon:'🌪️',name:'순풍',text:'매 턴 비행 2를 되찾아요. 한 턴에 2번 맞추면 떨어져서 다음 행동을 못 해요.'},
  gim_moon:{cat:'보스',icon:'🌙',name:'달의 주기',text:'턴마다 🌑초승달(받는 피해 ×1.5) → 🌓반달(×1) → 🌕보름달(×0.5).'},
  gim_claw:{cat:'보스',icon:'🦀',name:'집게 들기',text:'집게를 들어 올린 턴에 체력의 15% 이상 피해를 주면 다음 찝게햄머를 못 써요.'},
  gim_static:{cat:'보스',icon:'⚡',name:'정전기',text:'한 턴에 카드를 6장째 쓰면 마비 — 다음 턴 기력 -1.'},
  gim_grudge:{cat:'보스',icon:'💀',name:'원한',text:'부하가 쓰러질 때마다 보스가 공격↑ 2 · 막기를 얻어요.'},
  gim_coinarmor:{cat:'보스',icon:'💰',name:'코인 갑옷',text:'훔친 코인 10개마다 매 턴 막기 4. 막아 내면 못 훔쳐요.'},
  gim_chill:{cat:'보스',icon:'❄️',name:'냉기',text:'보스를 때릴 때마다 냉기 1, 5가 되면 다음 턴 기력 -2.'},
  gim_heatwave:{cat:'보스',icon:'🔥',name:'열풍',text:'내 턴이 끝날 때 손에 남은 카드마다 피해 3.'},
  gim_enrage:{cat:'보스',icon:'😡',name:'역린',text:'공격이 아닌 기술을 쓸 때마다 보스 공격↑ 1.'},
  gim_armor:{cat:'보스',icon:'🪨',name:'단단한 갑옷',text:'기술로 때릴 때마다 피해 -6. 독·화상·씨앗·막기 무시는 그대로.'},
  gim_reflect:{cat:'보스',icon:'🪞',name:'사이코 반사',text:'배리어 차례에 공격하면 준 피해의 절반이 나에게 돌아와요.'},
  unlock:{cat:'기본',icon:'🔓',name:'해금',aka:['해금 게이지','탐험 점수'],text:'판이 끝나면 오른 층×5 · 강적 ×15 · 보스 50점이 그 포켓몬의 해금 게이지에 쌓여요. 포켓몬마다 10단계: 1~8단계는 새 [[덱 방향]] 세 개에서 하나씩, 9단계는 두 방향을 잇는 희귀, 10단계는 이로치와 시작 축복.'},
  regen:{cat:'상태',icon:'💧',name:'아쿠아링',text:'내 턴이 끝날 때마다 체력을 수치만큼 회복.'},
  fly:{cat:'적 특성',icon:'🪶',name:'비행',text:'받는 피해 절반. 맞을 때마다 1씩 줄고, 0이 되면 떨어져서 한 턴 쉬었다가 다시 날아올라요.'},
  curl:{cat:'적 특성',icon:'🐚',name:'웅크리기',aka:[],text:'처음 맞으면 막기를 얻어요(한 번만).'},
  rage:{cat:'적 특성',icon:'😡',name:'분노',text:'맞을 때마다 공격↑.'},
  pskin:{cat:'적 특성',icon:'🌵',name:'독가시',text:'때릴 때마다 나도 [[독]] 1.'},
  phase:{cat:'적 특성',icon:'🔥',name:'2단계',text:'보스는 체력이 절반이 되면 막기를 얻고 패턴이 바뀌어요.'},
  status:{cat:'방해·저주',icon:'🃏',name:'방해 카드',text:'적이 이번 전투 동안 내 덱에 섞어 넣는 쓸모없는 카드. [[혼란]] · [[졸음]] · [[박힌 독침]] · [[끈적실]]. 전투가 끝나면 사라져요.'},
  confusion:{cat:'방해·저주',icon:'😵',name:'혼란',text:'쓸 수 없어요. 턴이 끝나면 사라져요.'},
  drowsy:{cat:'방해·저주',icon:'😪',name:'졸음',text:'쓸 수 없어요. 턴이 끝나면 사라져요.'},
  sting:{cat:'방해·저주',icon:'📌',name:'박힌 독침',text:'쓸 수 없어요. 손에 남아 있으면 턴 끝에 피해 2.'},
  sticky:{cat:'방해·저주',icon:'🕸️',name:'끈적실',text:'기력 1을 써서 떼어 내야 사라져요.'},
  curse:{cat:'방해·저주',icon:'💀',name:'저주',aka:['헤롱헤롱','가위눌림','빚 문서'],text:'이벤트에서 얻는, 판이 끝날 때까지 덱에 남는 나쁜 카드. 헤롱헤롱(쓸 수 없음) · 가위눌림(손에 남으면 턴 끝 피해 1) · 빚 문서(쓸 수 없음). 상점 「기술 잊기」나 정화의 샘으로 지워요.'},
  upgrade:{cat:'기본',icon:'✨',name:'강화',text:'카드 수치가 오르거나 기력이 줄어요. 포켓몬센터·이벤트에서. 이름 뒤에 + 가 붙어요.'},
  relic:{cat:'기본',icon:'🎒',name:'지닌 물건',text:'가지고 있으면 판 내내 효과가 나는 물건. 강적·보물·상점·이벤트에서 얻어요. 희귀도: ◆일반 · ◆고급 · ◆희귀(판의 방향을 바꿈). 캐릭터 전용 물건은 그 캐릭터에게만 나와요.'},
  rarity:{cat:'기본',icon:'◆',name:'희귀도',text:'기술과 지닌 물건의 등급: ◆일반 · ◆고급 · ◆희귀. 희귀일수록 강하거나 판을 바꾸는 효과. 강적은 고급·희귀가, 보스는 희귀가 잘 나와요.'},
  fury:{cat:'잉어킹',icon:'💢',name:'격분',aka:['격분 +'],text:'잉어킹의 기믹. 적에게 맞을 때마다 +2 (막아도 차요). 10이 되면 이번 전투 동안 [[격노]]. 격노 중에는 맞아도 차지 않고, 내 턴이 끝날 때마다 4씩 줄어요. 0이 되면 가라앉아요.'},
  transform:{cat:'잉어킹',icon:'💢',name:'격노',aka:['격노 중','바로 격노'],text:'[[격분]]이 가득 차면 이번 전투 동안 몸이 붉게 물들어요. 공격 피해 ×1.5. 격노하지 않은 잉어킹은 공격 피해 ×0.75 (갸라도스로 진화하면 ×1).'},
  splash:{cat:'잉어킹',icon:'🐟',name:'튀어오르기',aka:['튀어오르기마다','튀어오르기를 쓸 때마다'],text:'이름에 「튀어오르기」가 들어간 기술. 격노 중에는 공격 기술로 바뀌어요.'},
  bide:{cat:'잉어킹',icon:'🫸',name:'참기',text:'이번 적 턴에 나를 때린 적은 내게 준 피해(막은 것 포함)만큼 피해를 받아요.'},
  furyguard:{cat:'잉어킹',icon:'🐟',name:'단단한 비늘',text:'특성. 턴을 시작할 때 [[격분]]의 절반만큼 [[막기]].'},
  brink:{cat:'잉어킹',icon:'🩸',name:'벼랑 끝',text:'특성. 체력을 잃을 때마다 [[격분]] +수치.'},
  longfury:{cat:'잉어킹',icon:'♨️',name:'끓어오르는 분노',text:'특성. [[격노]] 중 턴마다 줄어드는 [[격분]]이 4 → 2.'},
  surgepower:{cat:'잉어킹',icon:'🐲',name:'용의 기세',text:'특성. [[격노]] 중이면 턴을 시작할 때 기력 +수치.'},
  karppride:{cat:'잉어킹',icon:'🎣',name:'잉어킹의 자존심',text:'특성. [[튀어오르기]]를 쓸 때마다 무작위 적에게 피해 수치.'},
  legendkarp:{cat:'잉어킹',icon:'🌟',name:'전설의 잉어킹',text:'특성. [[튀어오르기]]의 [[막기]]와 [[격분]]이 두 배.'},
  moxie:{cat:'잉어킹',icon:'😤',name:'자기과신',text:'특성. 적을 쓰러뜨릴 때마다 [[공격↑]] +수치.'},
  intimidate:{cat:'잉어킹',icon:'😱',name:'위협',text:'특성. 턴을 시작할 때 모든 적에게 [[약화]] 수치.'},
  taunt:{cat:'잉어킹',icon:'😠',name:'도발',text:'적의 다음 행동이 그 적의 가장 센 공격으로 바뀌어요.'},
  doze:{cat:'팬텀',icon:'😪',name:'잠기운',text:'적에게 쌓여요. 그 적의 기준(약한 적 3 · 강적 5 · 보스 7)에 닿으면 [[잠듦]]. 잠들 때마다 기준이 4씩(보스는 8씩) 올라가요. 잠든 동안에는 기준 바로 아래까지만 쌓여요.'},
  nightmare:{cat:'팬텀',icon:'🌙',name:'악몽',text:'[[잠듦]] 상태로 행동을 건너뛸 때마다 피해 수치.'},
  gcurse:{cat:'팬텀',icon:'💀',name:'저주받음',text:'적의 차례가 시작될 때마다 피해 수치. 줄지 않아요.'},
  shadowsleep:{cat:'팬텀',icon:'👻',name:'고스트 진화',text:'고오스 → 고우스트([[잠기운]] 기준 -1) → 팬텀. 팬텀이 되면 [[잠듦]] 상태인 적이 처음 맞는 공격 한 번은 깨지 않아요.'},
  deepsleep:{cat:'팬텀',icon:'💤',name:'깊은 잠',text:'특성. 적이 잠들 때 [[잠듦]] +수치.'},
  dreamland:{cat:'팬텀',icon:'☁️',name:'꿈나라',text:'특성. 턴을 시작할 때 모든 적 [[잠기운]] +수치.'},
  baddreams:{cat:'팬텀',icon:'😈',name:'나쁜 꿈',text:'특성. 적이 [[잠듦]] 상태가 될 때마다 그 적에게 [[악몽]] 수치.'},
  nmlord:{cat:'팬텀',icon:'👁️',name:'악몽의 주인',text:'특성. 내 턴이 끝날 때 잠든 적마다 [[악몽]] +수치.'},
  sleepguard:{cat:'팬텀',icon:'🌑',name:'밤의 장막',text:'특성. 턴을 시작할 때 잠든 적마다 [[막기]] 수치.'},
  cursedoll:{cat:'팬텀',icon:'🪆',name:'저주 인형',text:'특성. 체력을 잃을 때마다 무작위 적 [[저주받음]] +수치.'},
  ghost:{cat:'팬텀',icon:'👻',name:'칠흑',text:'이번 적 차례에 받는 공격 피해 0.'},
  mimic:{cat:'메타몽',icon:'🎭',name:'흉내',aka:['흉내 중','흉내 낸','흉내 낼','흉내 카드'],text:'「변신」 등으로 고른 적의 모습이 돼요. 흉내 카드가 그 적의 기술로 바뀌어요(카드마다 그 적의 기술 하나씩). 수치는 막에 따라 커지고, 비용은 세기에 따라 0~3. 전투가 끝나면 원래대로.'},
  innate:{cat:'메타몽',icon:'✋',name:'처음부터 손에',text:'전투를 시작하면 늘 첫 손에 들어와요.'},
  sketchkw:{cat:'메타몽',icon:'🖌️',name:'스케치',aka:['스케치한'],text:'적의 다음 행동을 카드로 만들어 덱에 영구히 넣어요. 그 카드는 그 기술 그대로예요.'},
  mimicplus:{cat:'메타몽',icon:'🎭',name:'흉내 달인',text:'특성. 흉내 낸 기술의 피해·막기 +수치.'},
  mimicflow:{cat:'메타몽',icon:'🌀',name:'손에 익음',text:'특성. 흉내 낸 기술을 쓸 때마다 카드 1장 뽑기 (턴마다 2번까지).'},
  gooey:{cat:'메타몽',icon:'🫠',name:'끈적끈적',text:'특성. 나를 공격한 적에게 [[약화]] 수치.'},
  keephalf:{cat:'메타몽',icon:'🟣',name:'탄성',text:'특성. 턴이 바뀌어도 [[막기]]의 절반이 남아요.'},
  tfjoy:{cat:'메타몽',icon:'🎉',name:'변장 놀이',text:'특성. [[흉내]] 낼 때마다 [[막기]] 수치 · 카드 1장 뽑기.'},
  mirrorbody:{cat:'메타몽',icon:'🪞',name:'거울 몸',text:'특성. 공격을 막아 낼 때마다 그 적에게 피해 수치.'},
  gallery:{cat:'메타몽',icon:'🖼️',name:'화랑',text:'특성. [[스케치]]한 기술의 피해·막기 +수치.'},
  copybuff:{cat:'메타몽',icon:'🧬',name:'복제 세포',text:'특성. [[흉내]] 낼 때 그 적의 [[공격↑]]만큼(최소 1) 내 공격↑.'},
  reflectall:{cat:'메타몽',icon:'🪞',name:'거울 반사',text:'이번 적 차례에 받는 공격 피해를 그 적에게 돌려주고 나는 받지 않아요.'},
};
RG_GLOSSARY.metronome={cat:'기본',icon:'☝️',name:'손가락흔들기',text:'쓰면 내가 배울 수 있는 고급·희귀 기술 중 하나가 무작위로 공짜 발동돼요. 한 번 쓰면 [[소멸]].'};
RG_GLOSSARY.endure={cat:'기본',icon:'🧱',name:'버티기',aka:['이번 턴 체력이 1 아래로 안 떨어짐','이번 턴 쓰러지지 않음'],text:'이번 턴에는 어떤 피해를 받아도 체력이 1 아래로 떨어지지 않아요. 다음 내 턴이 시작되면 풀려요.'};
/* ============================================================
   포켓몬 로드 (로그라이크) 전투 엔진 — window.RG
   주인공 포켓몬 1마리 vs 적 1~3마리. 매 턴 기력 3 · 카드 5장. 적은 다음 행동(의도)을 미리 보여 준다.
   화면(DOM)을 쓰지 않는다: 브라우저에서는 window.RG, Node 시뮬레이터에서는 globalThis.RG
   ============================================================ */
(function(root){
'use strict';
const PA=root.PA;
let rnd=Math.random;
let RS=0;function seedRG(s){RS=s>>>0;rnd=()=>{RS=RS+0x6D2B79F5|0;let t=Math.imul(RS^RS>>>15,1|RS);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const typeEff=()=>1; // v1.9: 포켓몬 로드에는 타입 상성·자속 없음 (타입은 기술 분류·색만)
const ST0=()=>({atk:0,def:0,weak:0,vuln:0,poison:0,burn:0,seed:0,sleep:0,regen:0,sun:0,blaze:0,switchBlock:0,switchDmg:0,rain:0,switchEnergy:0,ingrain:0,frail:0,tempAtk:0,rageBlock:0,guardAtk:0,chill:0,corruption:0,leafArmor:0,combo:0,heatKeep:0,magmaArmor:0,counter:0,keepBlock:0,rainDish:0,ripple:0,powderHell:0,chloro:0,solarPower:0,multiHit:0,doze:0,nightmare:0,curse:0});

/* ---------- 카드 ---------- */
// 덱의 카드 한 장: {id, up}  → 실제 값(강화 반영)
function cardOf(c){const b=RG_CARD[c.id];let o;if(!c.up||!b.up)o={...b,up:!!c.up};else{o={...b,...b.up,up:true,name:b.up.name||b.name+'+'};if(b.up.text===null)delete o.text;}
  if(o.tf&&C&&!C.over&&C.hero&&C.hero.tf){Object.assign(o,o.tf);o.tfOn=true;} // 잉어킹: 격노 중에는 다른 효과
  if(o.mimic){const live=C&&!C.over&&C.hero,mv=c.mv||o.mv||(live&&C.hero.mim?mimSlot(c):null);if(mv){const m=mimCard(mv.foe,mv.key,{...o,mimDisc:(o.sketch&&has('masterbrush')?1:0)},live?(C.hero.mimMul||1)*(C.hero.mimBoss?MIM.boss:1):1,(o.up?3:0)+(live?(C.hero.st.mimicPlus||0)+(o.sketch?C.hero.st.gallery||0:0)+(has('mimicmask')?1:0):0));if(m)o=m;}} // 메타몽: 흉내 중이면 그 적의 기술
  if(o.fx.some(e=>e.k==='repeatMimic')&&C&&!C.over&&C.hero){const L=C.lastMim;if(L){const m=cardOf(L);o.target=m.target;o.repName=m.name;}else o.noRep=true;} // 되풀이: 이번 전투에서 마지막으로 쓴 흉내 기술
  if(o.sunFree&&C&&!C.over&&C.hero&&C.hero.st.sun>0)o.cost=0;
  if(o.kind==='skill'&&C&&!C.over&&C.hero&&C.hero.st.corruption){o.cost=0;o.exhaust=true;}
  return o;}

/* ---------- 도전(런) ---------- */
/* ---------- 막 · 지역 ---------- */
function mapChoices(run){const L=RG_ACTS[run.act||1].slice();return shuffle(L).slice(0,2);}
function nextAct(run){run.act=(run.act||1)+1;run.mapId=null;run.map=genMap(run.asc);run.pos=null;run.visited=[];run.floor=0;run.hp=(run.asc||0)>=8?Math.min(run.maxHp,run.hp+Math.ceil((run.maxHp-run.hp)/2)):run.maxHp;run.q=null;run.events=[];return run;}
function newRun(starterId,seed,asc){asc=Math.max(0,Math.min(10,asc|0));seedRG(seed||Date.now());const s=RG_STARTERS.find(x=>x.id===starterId);
  const run={v:1,seed:seed||0,starter:s.id,dex:s.dex,name:s.name,type:s.type,hp:s.hp,maxHp:s.hp,evo:0,deck:s.deck.map(id=>({id,up:false})),relics:[],coins:99,act:1,mapId:null,bosses:0,floor:0,log:[],pos:null,visited:[],asc};
  if(asc>=6){run.maxHp-=RG_TUNING.ascHpLoss;run.hp-=RG_TUNING.ascHpLoss;}if(asc>=9)run.deck.push({id:'curse_nightmare',up:false});
  run.map=genMap(asc);return run;}

/* ---------- 전투 ---------- */
let C=null;
// 만남 종류(약·강·강적·보스)마다 체력·피해 배율(RG_SCALE)로 세기를 맞춘다 — tools/test/rogue.sim.js로 조정
// 같은 종이 여럿이면 패턴을 엇갈려 시작(stagger) — 모두 같은 행동을 하면 "앞에서부터 때리기"만 남는다
let CUR_ACT=1,CUR_ASC=0;
/* 도전 단계 배율 */
function ascMul(kind,a){let hp=1,dmg=1;const small=kind==='weak'||kind==='strong';if(small&&a>=2)dmg*=1.1;if(small&&a>=7)hp*=1.1;if(kind==='elite'&&a>=3){hp*=1.1;dmg*=1.1;}if(kind==='boss'&&a>=4){hp*=1.1;dmg*=1.1;}if(a>=10){dmg*=1.05;if(kind==='boss')hp*=1.1;}return {hp,dmg};}
function makeFoe(id,kind,same=0){const f=RG_FOES[id],s0=(RG_SCALE[kind]||{hp:1,dmg:1}),am=RG_ACT_MUL[CUR_ACT]||RG_ACT_MUL[1],aa=ascMul(kind,CUR_ASC),sc={hp:s0.hp*am.hp*aa.hp,dmg:s0.dmg*am.dmg*aa.dmg};const hp=Math.round((f.hp[0]+ri(f.hp[1]-f.hp[0]+1))*sc.hp);const tr=f.traits||{};
  return {id,dex:f.dex,name:f.name,type:f.type,hp,maxHp:hp,block:0,st:ST0(),intent:null,last:[],elite:!!f.elite,boss:!!f.boss,pi:same*(f.stagger||1),same,dm:sc.dmg,kind,
    tr,fly:tr.fly||0,curlUsed:false,stolen:0,phase2:false,grounded:false,fled:false,gim:f.gim||null,veil:0,moon:1,turnDmg:0,skipNext:false};}
function nextIntent(f){if(f.skipNext){f.skipNext=false;f.pi++;f.intent={key:'_stun',name:'집게가 빠져 허둥지둥',intent:'stun'};return;}const def=RG_FOES[f.id],P=f.phase2&&def.traits&&def.traits.phase?def.traits.phase.pattern:def.pattern;let key;
  if(f.grounded){f.intent={key:'_stun',name:'떨어져서 허둥지둥',intent:'stun'};return;}
  if(P.cycle){key=P.cycle[f.pi%P.cycle.length];f.pi++;}
  else if(!f.last.length&&P.first&&!f.same)key=P.first;
  else{const nr=P.noRepeat||99;let opts=P.pick.filter(([k])=>!(f.last.length>=nr-1&&f.last.slice(-(nr-1)).every(x=>x===k)));if(!opts.length)opts=P.pick;
    const tot=opts.reduce((t,[,w])=>t+w,0);let r=rnd()*tot;for(const [k,w] of opts){r-=w;if(r<0){key=k;break;}}key=key||opts[0][0];}
  f.last.push(key);if(f.last.length>4)f.last.shift();f.intent={key,...def.moves[key]};}
function startCombat(run,foeIds,kind){CUR_ACT=run.act||1;CUR_ASC=run.asc||0;
  const g=(RG_STARTERS.find(x=>x.id===run.starter)||{}).gimmick;
  const hero={dex:run.dex,name:run.name,type:run.type,hp:run.hp,maxHp:run.maxHp,block:0,st:ST0(),gimmick:g,heat:has2(run,'heatrock')?3:0,stance:'none',seeds:[],slots:3,blazeAt:1/3,fury:0,furyMax:(run.evo||0)>=2?FURY.max2:FURY.max,tf:false,evoForm:(run.evo||0)>=1,mim:null,mimMul:MIM.evo[run.evo||0]||1};
  C={run,hero,foes:foeIds.map((id,i)=>makeFoe(id,kind||'weak',foeIds.slice(0,i).filter(x=>x===id).length)),draw:shuffle(run.deck.map(c=>({...c}))),hand:[],discard:[],exhaust:[],energy:0,maxEnergy:3,turn:0,over:null,log:[],fx:[],
     energyNext:0,tired:0,banded:false};
  if(has('brightpowder'))hero.block=6;if(has('hardshell'))hero.stance='shell';if(has('bigroot'))hero.seeds.push('life');
  if(has('blackbelt'))hero.st.atk+=1;if(has('potset'))hero.slots+=1;if(has('damprock'))hero.st.rain+=4;if(has('sunstone'))hero.st.sun+=4;if(has('dragonscale'))hero.st.atk+=1;if(has('seedpouch'))for(let k=0;k<2;k++)hero.seeds.push(pick(['poison','life','thorn']));if(has('flameorb'))hero.blazeAt=0.5;hero.heatMax=(has('flameorb')?15:10)+(has('magmaheart')?5:0);
  if(run.easyFights>0){run.easyFights--;C.easy=true;C.foes.forEach(f=>{const o=f.maxHp;f.hp=Math.max(1,Math.round(f.hp*0.6));f.maxHp=f.hp;f.easyFrom=o;});log('🛡️ 적 체력 -40%'+(run.easyFights?` (앞으로 ${run.easyFights}번 더)`:''));}
  if(has('poisonflower'))C.foes.forEach(f=>applySt(f,{poison:3,weak:1}));if(has('shedshell'))C.foes.forEach(f=>applySt(f,{weak:1}));if(has('powerherb'))C.energyNext+=1;C.wp=false;C.wpDraw=0;if(has('choicescarf')){hero.hp=Math.max(1,hero.hp-3);log('구애스카프: 체력 -3');}
  if(g==='fury'&&has('karpscale'))hero.fury=3;C.hitTotal=0;C.hitNow=0;C.hitLast=0;C.splashes=0;C.tfCount=0;C.sleeps=0;
  // 처음부터 손에: innate 카드(메타몽 변신)는 뽑을 더미 맨 위로
  {const inn=C.draw.filter(r=>RG_CARD[r.id]&&RG_CARD[r.id].innate);C.draw=C.draw.filter(r=>!inn.includes(r)).concat(inn);}
  if(g==='dream'){if(has('pillow'))C.foes.forEach(f=>addDoze(f,2));}
  if(g==='mimic'&&has('quickpowder'))C.qp=2;
  if(g==='mimic'&&has('perfectcell')){const t=C.foes.slice().sort((a,b)=>b.hp-a.hp)[0];if(t)mimicFoe(t);}
  C.foes.forEach(nextIntent);startTurn();return C;}
const has=r=>C&&C.run.relics.includes(r);
/* 해금: 아직 안 열린 기술·물건은 보상 후보에서 빠짐. 화면이 setProgress로 알려 줌(시뮬레이터는 전부 열린 상태) */
let LOCKED={}; // 포켓몬별 잠긴 기술·물건 (같은 기술이 한 포켓몬에겐 기본, 다른 포켓몬에겐 해금일 수 있음)
const lockedFor=sid=>LOCKED[sid]||(LOCKED[sid]=new Set());
const lvOf=xp=>RG_UNLOCK_XP.filter(t=>xp>=t).length;
let LVS={};const RG_FAM={up:0.04}; // 포켓몬별 해금 레벨 (숙련: 레벨마다 보상 카드가 강화된 채로 나올 확률만 +, 희귀도는 그대로 — 슬더슬처럼 카드 세기는 안 바꿈)
function setProgress(xpMap){LOCKED={};LVS={};for(const [sid,levels] of Object.entries(RG_UNLOCKS)){const lv=lvOf((xpMap||{})[sid]||0),L=lockedFor(sid);LVS[sid]=lv;levels.forEach((u,i)=>{if(i>=lv){[...(u.cards||[]),...(u.relics||[])].forEach(id=>L.add(id));if(u.bless)L.add(u.bless);}});}
  SHARED_LV=Object.values(LVS).reduce((a,b)=>a+b,0);for(const u of RG_SHARED_UNLOCKS)if(SHARED_LV<u.at)for(const id of [...(u.cards||[]),...(u.relics||[])])for(const sid of Object.keys(RG_UNLOCKS))lockedFor(sid).add(id);}
let SHARED_LV=60;const sharedLvOf=xpMap=>Object.keys(RG_UNLOCKS).reduce((t,sid)=>t+lvOf((xpMap||{})[sid]||0),0);
function normalChoices(run){const s=RG_STARTERS.find(x=>x.id===run.starter);return shuffle(RG_NORMAL.filter(id=>!lockedFor(s.id).has(id))).slice(0,3);}
const learnOf=s=>s.learn.filter(id=>!lockedFor(s.id).has(id));
/* 탐험 점수: 오른 층×5 · 강적 ×15 · 보스 50 */
function runScore(run,win){const fl=((run.act||1)-1)*16+(run.floor||0);const S=RG_TUNING.score;const parts=[['오른 층',fl*S.floor],['강적',(run.elites||0)*S.elite],['보스',(run.bosses||0)*S.boss]];const base=parts.reduce((t,[,n])=>t+n,0);if(run.asc)parts.push([`🔥 도전 ${run.asc}단계 (+${run.asc*10}%)`,Math.round(base*run.asc*S.ascPct)]);return {parts,total:parts.reduce((t,[,n])=>t+n,0)};}
const restHeal=run=>{const T=RG_TUNING;return Math.round(run.maxHp*((run.asc||0)>=T.restAsc?T.restPctAsc:T.restPct))+(run.relics.includes('moomoomilk')?T.milk:0);};
const has2=(run,r)=>run.relics.includes(r);
const alive=()=>C.foes.filter(f=>f.hp>0&&!f.fled);
const log=t=>{C.log.push(t);if(C.log.length>400)C.log.shift();};
const fx=(target,text,cls,extra)=>{C.fx.push({target,text,cls,...(extra||{})});fxLog(target,text,cls);};
// 전투 기록: 화면에 뜨는 숫자(피해·막기·회복·상태)를 글로도 남김
function fxLog(target,text,cls){if(!C||!C.log||!text)return;const f=target==='hero'?C.hero:C.foes[+String(target).slice(1)];if(!f)return;const t=String(text).replace(/!$/,'');if(cls==='info'&&(C.log[C.log.length-1]||'').includes(t))return;
  log('   · '+f.name+' '+(cls==='dmg'?(t[0]==='-'?t.slice(1)+' 피해':t):cls==='block'?'막기 '+t:cls==='heal'?'체력 '+t:t)+(C.src&&cls==='dmg'?` (${C.src})`:''));}
const bySrc=(src,fn)=>{C.src=src;try{fn();}finally{C.src=null;}}; // 기록에 피해 원인(독·화상·반동·생명의구슬) 표시 // 화면 연출 큐: kind = hit·faint·hurt·blocked·block·heal·stance·plant·bloom·heat·lunge·debuff·fbuff
function drawN(n){for(let i=0;i<n;i++){if(!C.draw.length){if(!C.discard.length)break;C.draw=shuffle(C.discard);C.discard=[];}if(C.hand.length>=10)break;C.hand.push(C.draw.pop());}}
function startTurn(){C.turn++;log(`— ${C.turn}턴 —`);const h=C.hero;if(!(C.turn===1&&has('brightpowder'))&&!h.st.keepBlock)h.block=(h.stance==='shell'||h.st.keepHalf)?Math.floor(h.block/2):0; // 껍질 자세면 막기가 다음 턴까지 남는다
  C.energy=Math.max(0,C.maxEnergy+C.energyNext-C.tired);C.energyNext=0;C.tired=0;C.swE=false;C.gemUsed=false;for(const f of C.foes){f.turnDmg=0;if(f.hp>0){if(f.gim==='veil')f.veil=1;if(f.gim==='tailwind'&&!f.grounded)f.fly=2;}}C.played=0;C.kinds={};C.hbUsed=false;h.st.rageBlock=0;C.atkUsed=false;h.st.counter=0;C.blockedLast=C.blockedNow||0;C.blockedNow=0;h.ghost=false;h.st.reflectAll=0;
  if(has('waterorb')&&(h.st.rain||0)>0){h.block+=4;}
  if(h.st.ingrain)h.block+=h.st.ingrain;C.fsDraw=has('firestone')&&h.heat>=7?1:0;
  if(h.st.poison>0){bySrc('독',()=>hurtHero(h.st.poison,true));h.st.poison--;}
  drawN(5+(C.turn===1&&has('quickclaw')?2:0)-(has('choiceband')?1:0)+(C.pearl?1:0)+(h.st.chloro&&h.st.sun>0?h.st.chloro:0)+(C.fsDraw||0)+(C.turn===1&&C.qp?C.qp:0)+(has('choicescarf')?1:0)+(C.wpDraw||0));C.pearl=false;C.wpDraw=0;
  if(has('sparkcrown')&&C.hand.length<10)C.hand.push({id:'sparkt',up:false,temp:true});h.endure=false;
  C.hitLast=C.hitNow||0;C.hitNow=0;if(h.gimmick==='fury'){C.trophy=0;h.st.bide=0;if(h.tf){C.tfTurns=(C.tfTurns||0)+1;if(h.st.surgePower){C.energy+=h.st.surgePower;fx('hero','⚡+'+h.st.surgePower,'info');}}
    if(h.st.furyGuard){const b=Math.floor(h.fury*h.st.furyGuard/2);if(b){h.block+=b;fx('hero','+'+b,'block',{kind:'block'});}}
    if(h.st.intimidate)for(const f of alive())applySt(f,{weak:h.st.intimidate});}
  if(h.gimmick==='dream'){C.orb=0;const zz=alive().filter(f=>f.st.sleep>0).length;if(zz&&has('spooklamp'))drawN(1);if(zz&&has('moonlace')){h.block+=4;fx('hero','+4','block',{kind:'block'});}
    if(h.st.sleepGuard&&zz){const b=h.st.sleepGuard*zz;h.block+=b;fx('hero','+'+b,'block',{kind:'block'});}if(h.st.dreamland)for(const f of alive())addDoze(f,h.st.dreamland);}
  if(h.gimmick==='mimic'){C.mimDraw=0;C.mirA=0;if(has('mirrorpendant'))h.st.counter+=2;if(h.mim&&has('metalpowder')){h.block+=3;fx('hero','+3','block',{kind:'block'});}}
  if(h.st.autoSeed){for(let k=0;k<h.st.autoSeed;k++)plant(pick(['poison','life','thorn']));}checkOver();}
/* 피해 계산 */
/* 여러 번 때리는 기술: 공격↑(힘)만 매 타에 붙고, 카드 한 장에 붙는 보너스(비·물방울·구애머리띠·열기 등)는 첫 타에만 (슬더슬 규칙) */
let HIT_K=0;
function dmgToFoe(card,base,f){const h=C.hero;let n=base+h.st.atk+(h.st.tempAtk||0);
  if(!HIT_K){if(card.type==='물'&&has('mysticwater'))n+=2;if(card.type==='물'&&h.st.rain>0)n+=2;if(card.kind==='atk'&&has('splashplate')&&h.st.rain>0&&h.stance==='surge')n+=3;if(card.type==='불꽃'&&h.st.combo&&C.played>=2)n+=h.st.combo;if(card.kind==='atk'&&h.st.solarPower&&h.st.sun>0)n+=h.st.solarPower;if(card.kind==='atk'&&has('dragonscale')&&!C.atkUsed)n+=4;if(f.st&&f.st.burn>0&&has('magmarizer'))n+=2;if(card.kind==='atk'&&has('choiceband'))n+=3;if(card.kind==='atk'&&has('widelens')&&!C.atkUsed)n+=3;if(card.r==='S'&&has('silkscarf'))n+=3;if(card.kind==='atk'&&has('expertbelt')&&f.hp>=f.maxHp)n+=5;
  if(h.gimmick==='heat'&&card.type==='불꽃'){if(h.heat>=5)n+=3;}
  if(f.st&&f.st.weak>0&&has('intimcrest'))n+=3;}
  if(h.gimmick==='heat'&&card.type==='불꽃'&&h.hp<=h.maxHp*h.blazeAt)n*=1.5; // 맹화: 체력이 낮으면 불꽃 기술 ×1.5
  if(C.noStance){}else if(h.stance==='surge')n*=1.3;else if(h.stance==='shell')n*=0.75;
  if(h.gimmick==='fury')n*=h.tf?FURY.tf:h.evoForm?FURY.evo:FURY.karp; // 잉어킹 ×0.75 · 갸라도스(진화) ×1 · 격노 ×1.5
  if(has('lifeorb'))n*=1.3;if(h.st.weak>0)n*=0.75;if(f.st.vuln>0)n*=1.5;return Math.max(0,Math.floor(n));}
function dmgToHero(f,base){let n=Math.round(base*(f.dm||1))+f.st.atk;if(f.st.weak>0)n*=0.75;if(C.hero.st.vuln>0)n*=1.5;
  if(C.hero.stance==='shell')n*=0.7;else if(C.hero.stance==='surge')n*=1.25;n=Math.floor(n);if(C.hero.st.magmaArmor&&C.hero.heat>=8)n-=C.hero.st.magmaArmor;if(has('eviolite')&&C.hero.gimmick==='mimic')n-=2;return Math.max(0,n);}
function hurtFoe(f,n,type,pierce){const b=pierce?0:Math.min(f.block,n);f.block-=b;n-=b;const tgt='f'+C.foes.indexOf(f);f.hp-=n;f.turnDmg=(f.turnDmg||0)+Math.max(0,n);fx(tgt,n>0?'-'+n:'막음','dmg',{kind:'hit',n,type:type||'노말',eff:type?typeEff(type,f.type):1,blockedAll:n===0&&b>0});
  if(f.hp<=0){f.hp=0;fx(tgt,'','faint',{kind:'faint',dex:f.dex});log(`${f.name} 쓰러짐!`);onKO(f);if(f.stolen){C.run.coins+=f.stolen;log(`훔쳐 간 코인 ${f.stolen}개를 되찾았다!`);f.stolen=0;}
    for(const g of C.foes)if(g!==f&&g.hp>0&&g.gim==='grudge'){g.st.atk+=2;g.block+=Math.round(8*(g.dm||1));fx('f'+C.foes.indexOf(g),'💀원한↑','info');log(`${g.name}의 원한이 깊어졌다!`);}}
  else{const ph=f.tr.phase;if(ph&&!f.phase2&&f.hp<=f.maxHp*ph.at){f.phase2=true;f.pi=0;f.block+=Math.round((ph.block||0)*(f.dm||1));log(ph.text);fx('f'+C.foes.indexOf(f),'2단계!','info');nextIntent(f);}}
  return n;}
/* 공격 기술 한 번이 적 하나를 칠 때: 비행(피해 절반, 맞을 때마다 1 줄고 0이면 떨어져 한 턴 쉼) · 웅크리기(처음 맞으면 막기) · 분노(맞을 때마다 공격↑) · 독가시(때리면 나도 독) */
function hitFoe(c,base,f,pierce){const h=C.hero;let d=dmgToFoe(c,base,f)+(pierce&&has('dragonfang')?3:0);if(f.fly>0)d=Math.floor(d/2);
  if(f.gim==='moon')d=Math.floor(d*[1.5,1,0.5][f.moon]);if(f.gim==='armor'&&!pierce)d=Math.max(0,d-6);if(f.gim==='veil'&&f.veil>0&&d>0){d=Math.max(0,d-6);f.veil=0;fx('f'+C.foes.indexOf(f),'🦋장막 -6','info');}
  const zz=f.st.sleep>0&&c.kind==='atk';if(zz&&has('sleepmask'))d=Math.floor(d*1.5);
  const dealt=hurtFoe(f,d,c.type,pierce);
  if(zz&&f.hp>0){if(f.shadow){f.shadow=false;fx('f'+C.foes.indexOf(f),'👻 쿨쿨','info');}else wake(f);} // 잠든 적은 공격 기술에 맞으면 깸 (팬텀: 한 번은 버팀)
  if(f.gim==='chill'&&c.kind==='atk'){h.st.chill=(h.st.chill||0)+1;if(h.st.chill>=5){h.st.chill=0;C.energyNext-=2;fx('hero','❄️얼어붙음','info',{kind:'debuff'});log('얼어붙었다! 다음 턴 기력 -2');}}
  if(f.intent&&f.intent.reflect&&dealt>0&&f.hp>0){hurtHero(Math.floor(dealt/2));fx('f'+C.foes.indexOf(f),'🪞반사','info');}
  if(f.hp>0){if(f.tr.curl&&!f.curlUsed){f.curlUsed=true;f.block+=f.tr.curl;fx('f'+C.foes.indexOf(f),'웅크리기','info');log(`${f.name}이(가) 몸을 웅크렸다!`);}
    if(f.tr.rage){f.st.atk+=f.tr.rage;fx('f'+C.foes.indexOf(f),'분노↑','info');}
    if(f.fly>0){f.fly--;if(f.fly===0){f.grounded=true;f.intent={key:'_stun',name:'떨어져서 허둥지둥',intent:'stun'};log(`${f.name}이(가) 떨어졌다!`);fx('f'+C.foes.indexOf(f),'추락!','info');}}}
  if(f.tr.poisonSkin){h.st.poison+=f.tr.poisonSkin;}
  if(f.tr.thorns)hurtHero(f.tr.thorns);
  return dealt;}
function hurtHero(n,pierce){const h=C.hero;C.lastBlocked=0;if(!pierce){const b=Math.min(h.block,n);h.block-=b;n-=b;C.lastBlocked=b;C.blockedNow=(C.blockedNow||0)+b;}const was=h.hp;const full=n;h.hp-=n;if(h.endure&&h.hp<1)h.hp=1;fx('hero',n>0?'-'+n:'막음!','dmg',{kind:n>0?'hurt':'blocked',n});
  if(n>0&&h.hp>0&&has('weaknesspolicy')&&!C.wp){C.wp=true;C.energyNext+=2;C.wpDraw=2;log('약점보험: 다음 턴 기력 +2 · 카드 2장 더');}
  if(has('oranberry')&&!C.berry&&was>=h.maxHp/2&&h.hp>0&&h.hp<h.maxHp/2){C.berry=true;h.hp=Math.min(h.maxHp,h.hp+10);log('오랭열매를 먹었다! 체력 +10');}
  if(h.hp<=0&&has('focusband')&&!C.banded){C.banded=true;h.hp=1;log('기합의머리띠로 버텼다!');}
  if(n>0&&h.hp>0&&h.st.curseDoll){const f=randFoe();if(f)applySt(f,{curse:h.st.curseDoll});}
  if(h.gimmick==='fury'&&h.hp>0){if(n>0&&h.st.brink)addFury(h.st.brink);if(has('rattled')&&!C.rattled&&was>=h.maxHp/2&&h.hp<h.maxHp/2){C.rattled=true;addFury(5);}}
  return n;}
// 씨뿌리기는 쌓이지 않음(더 큰 값으로 덮어씀) — 쌓이면 회복이 끝없이 커짐(시뮬레이션에서 확인)
function applySt(t,st){for(const [k,v] of Object.entries(st)){if(k==='doze'&&t!==C.hero){addDoze(t,v);continue;}if(k==='nightmare'&&has('nmcharm')&&t!==C.hero){t.st.nightmare+=v+2;continue;}if(k==='curse'&&has('grudgetag')&&t!==C.hero){t.st.curse+=v+1;continue;}if(k==='poison'&&has('venomfang')&&t!==C.hero&&C.hero.gimmick==='dream'){t.st.poison+=v+1;continue;}if(k==='seed')t.st.seed=Math.max(t.st.seed||0,v);else t.st[k]=Math.max(0,(t.st[k]||0)+v);}}
function checkOver(){if(C.over)return;if(C.hero.hp<=0){C.over='lose';return;}if(!alive().length){C.over='win';}}
/* ---------- 캐릭터 기믹 ----------
   열기(파이리): 불꽃 기술을 쓸 때마다 +1(최대 10), 5 이상이면 불꽃 피해 +2, 턴 끝에 1 식음. 오버히트 등이 한꺼번에 소모
   자세(꼬부기): 껍질(받는 피해 ×0.7 · 주는 피해 ×0.75 · 막기 유지) ↔ 물살(주는 피해 ×1.3 · 받는 피해 ×1.25). 바꿀 때마다 전환 보너스
   정원(이상해씨): 화분 3칸에 씨앗을 심음. 내 턴 끝마다 씨앗 효과, 칸이 차 있는데 또 심으면 가장 오래된 씨앗이 개화 */
const SEED={poison:{icon:'☠️',name:'독씨앗',tick:'무작위 적 독 2',bloom:'모든 적 독 5'},life:{icon:'💚',name:'생명씨앗',tick:'막기 1',bloom:'체력 1 회복 · 막기 4'},thorn:{icon:'🌵',name:'가시씨앗',tick:'무작위 적 피해 4',bloom:'무작위 적 피해 10'}};
const randFoe=()=>{const a=alive();return a.length?a[ri(a.length)]:null;};
const hasSt=f=>f&&['weak','vuln','poison','sleep','seed','burn','doze','nightmare','curse'].some(k=>f.st[k]>0);
function seedTick(s,bloom){if(bloom&&has('sunflower')&&C.hero.st.sun>0&&!C.sunTwice){C.sunTwice=true;seedTick(s,true);C.sunTwice=false;}const h=C.hero,mul=bloom?1:1+(has('miracleseed')?1:0)*0;const bonus=(has('miracleseed')?1:0)+(h.st.sun>0&&h.gimmick==='garden'&&s!=='life'?1:0)+(s==='poison'&&has('blacksludge')?2:0);if(bloom&&has('grassyseed'))h.block+=4;
  if(s==='poison'){if(bloom)alive().forEach(f=>f.st.poison+=5+bonus);else{const f=randFoe();if(f)f.st.poison+=(2+bonus)*(h.st.powderHell&&hasSt(f)?2:1);}}
  else if(s==='life'){const n=(bloom?1:0)+bonus;if(n){h.hp=Math.min(h.maxHp,h.hp+n);fx('hero','+'+n,'heal',{kind:'heal'});}h.block+=bloom?4:1;}
  else if(s==='thorn'){const f=randFoe();if(f)hurtFoe(f,((bloom?10:4)+bonus)*(h.st.powderHell&&hasSt(f)?2:1));}}
/* 화면용 미리보기: 씨앗 하나가 매 턴(또는 개화 때) 내는 값, 이번 적 차례에 받을 피해 */
function seedVal(s,bloom){const h=C.hero,bonus=(has('miracleseed')?1:0)+(h.st.sun>0&&h.gimmick==='garden'&&s!=='life'?1:0)+(s==='poison'&&has('blacksludge')?2:0);
  if(s==='poison')return {n:(bloom?5:2)+bonus,all:!!bloom};if(s==='life')return {hp:(bloom?1:0)+bonus,block:bloom?4:1};return {n:(bloom?10:4)+bonus};}
function incoming(){if(!C||C.over)return null;const h=C.hero;let atk=0,hits=0;for(const f of alive()){const m=f.intent;if(m&&m.dmg&&!(f.st.sleep>0)){atk+=dmgToHero(f,m.dmg)*(m.hits||1);hits++;}}
  let blk=h.block;for(const sd of h.seeds)if(sd==='life')blk+=seedVal('life',false).block;const after=Math.max(0,atk-blk)+(h.st.burn>0?4:0);return {atk,after,hits,blk};}
function plant(s){const h=C.hero;if(h.seeds.length>=h.slots){const old=h.seeds.shift();log(`${SEED[old].name}이(가) 개화했다!`);fx('hero','🌸 개화!','heal',{kind:'bloom',s:old});seedTick(old,true);}h.seeds.push(s);fx('hero',SEED[s].icon,'info',{kind:'plant',s,slot:h.seeds.length-1});}
function bloomAll(){const h=C.hero,list=h.seeds.splice(0);if(list.length)fx('hero','🌸 개화!','heal',{kind:'bloom',n:list.length});for(const s of list){seedTick(s,true);}if(list.length)log(`씨앗 ${list.length}개가 한꺼번에 개화했다!`);}
function setStance(st){const h=C.hero;if(h.stance===st)return;if(h.stance==='shell'&&!h.st.keepBlock)h.block=Math.floor(h.block/2);h.stance=st;fx('hero',st==='shell'?'🐢 껍질!':st==='surge'?'🌊 물살!':'','info',{kind:'stance',s:st});log(st==='shell'?'껍질 자세!':st==='surge'?'물살 자세!':'자세를 풀었다');
  if(h.st.switchBlock)h.block+=h.st.switchBlock;if(has('shellarmor'))drawN(1);if(h.st.switchEnergy&&!C.swE){C.swE=true;C.energy+=h.st.switchEnergy;fx('hero','⚡+'+h.st.switchEnergy,'info');}if(h.st.switchDmg){const f=randFoe();if(f)hurtFoe(f,h.st.switchDmg);}if(has('conch')){const f=randFoe();if(f)bySrc('소라나팔',()=>hurtFoe(f,4));}}
/* 격분(잉어킹): 적에게 맞을 때마다 +2(막아도), 가득 차면 이번 전투 동안 격노(그림은 그대로, 붉게 물듦 · 공격 ×1.5).
   격노 중에는 맞아도 안 차고 내 턴 끝마다 4씩 줄어 0이면 가라앉음. 1막 보스 뒤 갸라도스로 진화하면 격노 전 ×1, 2막 보스 뒤 격분 8에 격노 */
const FURY={hit:2,karp:0.75,tf:1.5,evo:1,drain:4,max:10,max2:8}; // 수치 조정: tools/test/rogue.sim.js (FURY='{...}'로 바꿔 보기)
function addFury(n){const h=C.hero;if(h.gimmick!=='fury'||!(n>0))return;h.fury=Math.min(h.furyMax,(h.fury||0)+n);fx('hero','💢+'+n,'info',{kind:'fury'});if(!h.tf&&h.fury>=h.furyMax)transform();}
function transform(){const h=C.hero;h.tf=true;h.fury=h.furyMax;
  if(C.tfTurn==null)C.tfTurn=C.inFoe?C.turn+1:C.turn;if(!C.inFoe)C.tfTurns=(C.tfTurns||0)+1;C.tfN=(C.tfN||0)+1;fx('hero','격노!','info',{kind:'rage'});log(`${h.name}이(가) 격노했다!`);
  if(has('dragonwhisker'))h.block+=12;if(has('swiftswim'))drawN(2);if(has('megaring')){if(C.inFoe)C.energyNext+=1;else C.energy+=1;drawN(1);}
  if(has('lakerage'))for(const f of alive()){hurtFoe(f,12);if(f.hp>0)applySt(f,{weak:1});}}
function revert(){const h=C.hero;h.tf=false;h.fury=0;fx('hero','가라앉았다','info',{kind:'calm'});log(`${h.name}의 격노가 가라앉았다.`);}
/* 졸음·잠(팬텀): 졸음이 기준에 닿으면 잠듦. 잠들 때마다 기준이 오름. 잠든 적은 행동을 건너뛰고, 공격 기술에 맞으면 깸.
   진화: 고우스트는 기준 -1 · 팬텀은 잠든 적이 처음 맞는 공격 한 번은 버팀 */
const DREAM={base:{weak:3,strong:3,elite:5,boss:7},inc:4,incBoss:8,sleep:{weak:2,strong:2,elite:2,boss:2},evo1:1}; // 수치 조정: rogue.sim.js (DREAM='{...}')
function dozeMax(f){if(f.dozeMax==null)f.dozeMax=(DREAM.base[f.kind]||4)-((C.run.evo||0)>=1&&C.hero.gimmick==='dream'?DREAM.evo1:0);return f.dozeMax;}
function addDoze(f,n){if(!f||f.hp<=0||f.fled||!(n>0))return;const mx=dozeMax(f);if(f.st.sleep>0){f.st.doze=Math.min(mx-1,f.st.doze+n);return;}
  f.st.doze+=n;fx('f'+C.foes.indexOf(f),'😪+'+n,'info',{kind:'debuff'});if(f.st.doze>=mx)fallAsleep(f);}
function fallAsleep(f,n){const h=C.hero;const k=n||(DREAM.sleep[f.kind]||2)+(h.st.deepSleep||0);f.st.sleep+=k;f.st.doze=0;f.dozeMax=dozeMax(f)+(f.kind==='boss'&&DREAM.incBoss?DREAM.incBoss:DREAM.inc);C.sleeps=(C.sleeps||0)+1;if(h.st.badDreams)applySt(f,{nightmare:h.st.badDreams});
  f.shadow=h.gimmick==='dream'&&(C.run.evo||0)>=2;fx('f'+C.foes.indexOf(f),'💤 잠들었다','info',{kind:'sleep'});log(`${f.name}이(가) 잠들었다!`);
  if(has('dreamshard'))drawN(1);if(has('darkorb')&&!C.orb){C.orb=1;C.energy+=1;fx('hero','⚡+1','info');}if(has('gengarite'))for(const g of alive()){hurtFoe(g,6);}}
function wake(f){if(!(f.st.sleep>0))return;f.st.sleep=0;f.shadow=false;fx('f'+C.foes.indexOf(f),'깼다!','info',{kind:'wake'});log(`${f.name}이(가) 잠에서 깼다!`);}
/* 흉내(메타몽): 「변신」으로 적 하나를 고르면 모습이 바뀌고, 흉내 카드가 그 적의 기술이 됨(카드마다 차례로 하나씩).
   기술 수치는 적의 기본값 × 막 배율(적의 만남 배율은 빼고). 비용은 세기에 따라 0~3 */
const MIM={evo:[1.1,1.1,1.1],boss:0.85};
function mimMoves(id){const d=RG_FOES[id];return Object.keys(d.moves).filter(k=>!d.moves[k].summon&&mimFx(d.moves[k],1,0).fx.length);}
// 칭호 뺀 이름: '숲의 주인 버터플' → '버터플', '텅구리 무리' → '텅구리'
function monName(d){const w=d.name.split(' ');return w.length<2?d.name:w[w.length-1]==='무리'?w[0]:w[w.length-1];}
function mimSlot(raw){const L=C.hero.mimMoves||[];return L.length?{foe:C.hero.mim,key:L[(raw.slot||0)%L.length]}:null;}
function mimFx(m,mul,plus){const am=(RG_ACT_MUL[CUR_ACT]||RG_ACT_MUL[1]).dmg,r=x=>Math.max(1,Math.round(x*am));const fx=[];let val=0;
  if(m.dmg){const b=r(m.dmg);fx.push({k:'dmg',n:Math.round(b*mul)+plus,hits:m.hits||1});val+=b*(m.hits||1);}
  const bl=m.block||m.allyBlock;if(bl){const b=r(bl);fx.push({k:'block',n:Math.round(b*mul)+plus});val+=b*0.8;}
  if(m.st){const st={};for(const [k,v] of Object.entries(m.st)){if(['weak','vuln','poison','burn'].includes(k))st[k]=(st[k]||0)+v;else if(k==='frail')st.weak=(st.weak||0)+v;}if(Object.keys(st).length){fx.push({k:'foe',...st});val+=(st.weak||0)*2.5+(st.vuln||0)*3+(st.poison||0)*0.8+(st.burn||0)*2.5;}}
  if(m.selfst){const a=Math.min(2,m.selfst.atk||0),d=Math.min(2,m.selfst.def||0);if(a>0||d>0){const s={k:'self'};if(a>0)s.atk=a;if(d>0)s.def=d;fx.push(s);val+=a*6+d*5;}}
  if(m.drain&&m.dmg){fx.push({k:'lifesteal'});val+=2;}
  if(m.intent==='charge'){fx.push({k:'energyNext',n:1});val+=4;}
  if(m.steal){fx.push({k:'coins',n:Math.min(10,m.steal)});val+=2;}
  return {fx,val};}
function mimCard(foeId,key,o,mul,plus){const d=RG_FOES[foeId],m=d&&d.moves[key];if(!m)return null;const {fx,val}=mimFx(m,mul,plus);if(!fx.length)return null;
  const cost=val<=4?0:val<=11?1:val<=20?2:3,self=!m.dmg&&!m.st,kind=m.dmg?'atk':(m.block||m.allyBlock)&&!m.st?'def':'skill';
  return {...o,name:m.name,type:d.type,cost:Math.max(0,cost-(o.mimDisc||0)),kind,target:self?'self':'foe',fx:[...fx,...(o.mimX||[]).map(e=>({...e}))],mimOn:monName(d),mimDex:d.dex,tf:null,text:null};}
// 스케치로 덱에 남긴 기술: 카드 id 'sk_<적>_<기술>' — 처음 찾을 때 만들어 둠
RG_CARD_MAKE.fn=(t,k)=>{const m=/^sk_([a-z0-9]+)_([a-zA-Z0-9]+)$/.exec(k);if(!m||!RG_FOES[m[1]]||!RG_FOES[m[1]].moves[m[2]])return undefined;const mv=RG_FOES[m[1]].moves[m[2]];
  return t[k]={id:k,name:mv.name,type:RG_FOES[m[1]].type,cost:1,kind:'skill',r:'U',target:'foe',fx:[],mimic:true,sketch:true,mv:{foe:m[1],key:m[2]},up:{}};};
function mimicFoe(f){const h=C.hero;if(!f||f.hp<=0)return;if(h.baseDex==null){h.baseDex=h.dex;h.baseName=h.name;}const from=h.dex;h.mim=f.id;h.mimBoss=f.kind==='boss';h.mimMoves=mimMoves(f.id);h.dex=f.dex;h.mimName=monName(RG_FOES[f.id]);C.tfCount=(C.tfCount||0)+1;
  let i=0;for(const pile of [C.hand,C.draw,C.discard,C.exhaust])for(const r of pile)if(RG_CARD[r.id]&&RG_CARD[r.id].mimic&&!r.mv&&!RG_CARD[r.id].mv)r.slot=i++;
  fx('hero','변신!','info',{kind:'transform',dex:f.dex,from});log(`${h.name}이(가) ${h.mimName}(으)로 변신했다!`);
  if(h.st.tfJoy){h.block+=h.st.tfJoy;fx('hero','+'+h.st.tfJoy,'block',{kind:'block'});drawN(1);}if(has('transformgem')&&!C.gemUsed){C.gemUsed=true;C.energy+=1;fx('hero','⚡+1','info');}if(has('copycard'))drawMimic(1);if(has('dittoflag'))applySt(f,{weak:1});if(h.st.copyBuff){const n=Math.max(1,f.st.atk||0);h.st.atk+=n;fx('hero','공격↑'+n,'info');}}
function drawMimic(n){for(let k=0;k<n&&C.hand.length<10;k++){let j=C.draw.findIndex(r=>RG_CARD[r.id]&&RG_CARD[r.id].mimic&&!r.mv);let from=C.draw;if(j<0){j=C.discard.findIndex(r=>RG_CARD[r.id]&&RG_CARD[r.id].mimic&&!r.mv);from=C.discard;}if(j<0)break;C.hand.push(from.splice(j,1)[0]);}}
/* 쓰러뜨릴 때: 자기과신 · 왕의징표석 · 승리의 깃발 */
function onKO(f){const h=C.hero;if(h.mim&&has('imposterring'))drawN(1);if(f.st.curse>0&&has('reapercloth')){h.hp=Math.min(h.maxHp,h.hp+5);fx('hero','+5','heal',{kind:'heal'});}if(h.st.moxie){h.st.atk+=h.st.moxie;fx('hero','😤공격↑','info');}if(has('kingsrock'))drawN(2);if(has('victoryflag')){addFury(5);drawN(1);}}
/* 버리기(파도타기): 손에서 무작위로 버림 · 버린 수는 전투 내내 셈 */
function discardRand(n){for(let k=0;k<n&&C.hand.length;k++){const raw=C.hand.splice(ri(C.hand.length),1)[0];C.discard.push(raw);C.discarded=(C.discarded||0)+1;
  if(C.hero.st.ripple){C.hero.block+=C.hero.st.ripple;fx('hero','+'+C.hero.st.ripple,'block',{kind:'block'});}}}
/* 여러 번 때리기(덩굴): 덩굴 뻗기는 한 번마다 +, 넝쿨 장갑은 한 번 더, 가시덩굴은 때릴 때마다 독 */
function multiHits(c,base,hits,targets){const h=C.hero;let dealt=0;const multi=hits>1;const b=base+(multi?h.st.multiHit||0:0);
  for(let k=0;k<hits;k++){HIT_K=k;for(const f of targets.filter(x=>x.hp>0)){dealt+=hitFoe(c,b,f);}}HIT_K=0;
  if(has('shellbell')&&dealt>0)h.hp=Math.min(h.maxHp,h.hp+1);
  if(multi){if(has('vineglove')){h.block+=2;fx('hero','+2','block',{kind:'block'});}if(has('thornyvine'))for(const f of targets.filter(x=>x.hp>0))f.st.poison+=3;}return dealt;}
/* 소멸: 낙엽 갑옷(막기) · 부엽토(씨앗) */
function exhaustCard(raw){C.exhaust.push(raw);const h=C.hero;if(h.st.leafArmor){h.block+=h.st.leafArmor;fx('hero','+'+h.st.leafArmor,'block',{kind:'block'});}if(has('humus')&&h.gimmick==='garden')plant(pick(['poison','life','thorn']));}
/* 카드 내기 */
function canPlay(i){const c=cardOf(C.hand[i]);return !C.over&&!c.unplayable&&!c.noRep&&c.cost<=C.energy;}
function needsTarget(i){const c=cardOf(C.hand[i]);return c.target==='foe'&&alive().length>1;}
function playCard(i,ti){if(!canPlay(i))return false;const raw=C.hand[i],c=cardOf(raw),h=C.hero;
  const tgt=c.target==='foe'?(C.foes[ti]&&C.foes[ti].hp>0?C.foes[ti]:alive()[0]):null;
  C.energy-=c.cost;C.hand.splice(i,1);log(`${h.name}의 ${c.name}!`);let dealt=0;const alive0=alive(),killed=()=>alive0.filter(f=>f.hp<=0).length;
  const spl=!!RG_CARD[raw.id].splash;if(spl){C.splashes=(C.splashes||0)+1;if(h.st.karpPride){const f=randFoe();if(f)hurtFoe(f,h.st.karpPride);}if(has('splashtrophy')&&(C.trophy||0)<2){C.trophy=(C.trophy||0)+1;drawN(1);}}
  for(const e of c.fx){const targets=c.target==='all'?alive():tgt?[tgt]:[];
    switch(e.k){
      case 'dmg':dealt+=multiHits(c,e.n,e.hits||1,targets);
        if(h.st.blaze&&c.type==='불꽃')h.st.atk+=1;break;
      case 'block':{let b=Math.floor((e.n+h.st.def+(spl&&has('goldscale')?3:0)+(c.r==='S'&&has('silkscarf')?3:0))*(h.st.frail>0?0.75:1)*(spl&&h.st.legendKarp?2:1));if(c.kind==='def'&&has('hardback')&&!C.hbUsed){C.hbUsed=true;b+=4;}h.block+=b;fx('hero','+'+b,'block',{kind:'block'});break;}
      case 'draw':drawN(e.n);break;
      case 'heal':h.hp=Math.min(h.maxHp,h.hp+e.n);fx('hero','+'+e.n,'heal',{kind:'heal'});break;
      case 'foe':for(const f of targets){const st=Object.fromEntries(Object.entries(e).filter(([k])=>k!=='k'));if(st.burn&&has('charcoal'))st.burn+=1;if(st.poison&&has('poisonbarb'))st.poison+=1;applySt(f,st);}if(has('powderpouch')&&targets.length){h.block+=2;}break;
      case 'self':for(const [k,v] of Object.entries(e))if(k!=='k')h.st[k]=(h.st[k]||0)+v;if(h.st.rain>8)h.st.rain=8;if(h.st.sun>8)h.st.sun=8;break; // 공격↑·방어↑는 음수도 가능(오버히트·껍질깨기)
      case 'blockToDmg':C.noStance=true;for(const f of targets)dealt+=hitFoe(c,h.block,f);C.noStance=false;break;
      case 'poisonX':for(const f of targets)f.st.poison*=e.n;break;
      case 'lifesteal':{const n=Math.ceil(dealt/3);h.hp=Math.min(h.maxHp,h.hp+n);break;} // 준 피해의 ⅓ 회복 (회복이 판 전체를 지배하지 않게)
      case 'recoil':bySrc('반동',()=>hurtHero(e.n,true));break;
      case 'tired':C.tired+=2;break;
      case 'energyNext':C.energyNext+=e.n;break;
      case 'cleanse':h.st.weak=0;h.st.vuln=0;h.st.poison=0;h.st.burn=0;break;
      case 'heat':h.heat=Math.min(h.heatMax||10,h.heat+e.n);fx('hero','','info',{kind:'heat'});break;
      case 'heatBlast':fx('hero','🔥 오버히트!','info',{kind:'blast'});for(const f of targets)dealt+=hitFoe(c,e.n+h.heat*e.per,f);h.heat=0;break;
      case 'dmgBurn':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+(f.st.burn>0?e.bonus:0),f);break;
      case 'burnX':for(const f of targets)f.st.burn*=e.n;break;
      case 'stance':setStance(e.s);break;
      case 'dmgStance':for(const f of targets.filter(x=>x.hp>0))for(let k=0;k<(h.stance==='surge'?2:1);k++)dealt+=hitFoe(c,e.n,f);if(h.stance==='shell')h.block+=e.shellBlock+h.st.def;break;
      case 'plant':plant(e.s);break;
      case 'bloom':bloomAll();break;
      case 'slots':h.slots+=e.n;break;
      case 'dmgPerSeed':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n*h.seeds.length,f);break;
      case 'blazeUp':h.blazeAt=0.5;break;
      case 'endure':h.endure=true;break;
      case 'dmgToBlock':for(const f of targets.filter(x=>x.hp>0)){const d=hitFoe(c,e.n,f);dealt+=d;h.block+=d*(h.stance==='shell'?2:1);}break;
      case 'heatEnergy':if(h.heat>=e.min){C.energy+=e.n;fx('hero','⚡+'+e.n,'info');}break;
      case 'blockPerHeat':{const b=h.heat*e.n+h.st.def;h.block+=b;fx('hero','+'+b,'block',{kind:'block'});break;}
      case 'dmgHp':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+Math.floor(e.max*h.hp/h.maxHp),f);break;
      case 'stanceSwap':setStance(h.stance==='surge'?'shell':'surge');break;
      case 'dmgLow':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,f.hp<=f.maxHp/2?e.n*2:e.n,f);break;
      case 'hitsPerSeed':dealt+=multiHits(c,e.n,h.seeds.length+1+(e.plus||0),targets);break;
      case 'hitsSlots':dealt+=multiHits(c,e.n,h.slots,targets);break;
      case 'dmgPerPlayed':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*C.played,f);break;
      case 'comboBonus':if(C.played>=e.min){C.energy+=e.energy||0;drawN(e.draw||0);fx('hero','⚡','info');}break;
      case 'dmgHeat':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+h.heat*e.per,f);break;
      case 'pierce':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n,f,true);break;
      case 'dmgIfAtk':dealt+=multiHits(c,e.n,h.st.atk>0?2:1,targets);break;
      case 'rampage':{const r=C.rampage||(C.rampage={});for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+(r[c.id]||0)*e.inc,f);r[c.id]=(r[c.id]||0)+1;break;}
      case 'blockIfShell':if(h.stance==='shell'){h.block+=e.n;fx('hero','+'+e.n,'block',{kind:'block'});}break;
      case 'blockToDmgAll':{const b=h.block;C.noStance=true;for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,b,f);C.noStance=false;h.block=0;break;}
      case 'dmgBlocked':C.noStance=true;for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+(C.blockedLast||0),f);C.noStance=false;break;
      case 'blockRain':{const b=(h.st.rain||0)*e.per;if(b){h.block+=b;fx('hero','+'+b,'block',{kind:'block'});}break;}
      case 'dmgRain':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+(h.st.rain||0)*e.per,f);break;
      case 'rainX':h.st.rain=Math.min(8,(h.st.rain||0)*e.n);break;
      case 'discardRand':discardRand(e.n);break;
      case 'dmgPerDiscard':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+(C.discarded||0)*e.per,f);break;
      case 'dmgStorm':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+(h.st.rain||0),f);break;
      case 'dmgPerStatus':for(const f of targets.filter(x=>x.hp>0)){const k=['weak','vuln','poison','sleep','seed','burn','doze','nightmare','curse'].filter(x=>f.st[x]>0).length;dealt+=hitFoe(c,e.n+k*e.per,f);}break;
      case 'dmgIfPoison':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,f.st.poison>0?e.n*2:e.n,f);break;
      case 'growth':{const m=h.st.sun>0?2:1;h.st.atk+=(e.atk||0)*m;h.st.def+=(e.def||0)*m;break;}
      case 'healSun':{const n=e.n*(h.st.sun>0?2:1);h.hp=Math.min(h.maxHp,h.hp+n);fx('hero','+'+n,'heal',{kind:'heal'});break;}
      case 'dmgPerAtk':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*((C.kinds||{}).atk||0),f);break;
      case 'dmgIfDef':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,(C.kinds||{}).def?e.n*2:e.n,f);break;
      case 'hitsSkillHand':{const k=C.hand.filter(x=>cardOf(x).kind==='skill').length;if(k)dealt+=multiHits(c,e.n,k,targets);break;}
      case 'fury':addFury(e.n*(spl&&h.st.legendKarp?2:1));break;
      case 'dmgLost':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+Math.floor((h.maxHp-h.hp)/e.per),f);break;
      case 'dmgLostHalf':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+Math.floor((h.maxHp-h.hp)/3),f);break;
      case 'dmgHalfHp':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,h.hp<=h.maxHp/2?e.low:e.n,f);break;
      case 'dmgIfHit':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,C.hitLast>0?e.n*2:e.n,f);break;
      case 'dmgHitCount':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*(C.hitTotal||0),f);break;
      case 'dmgFuryPer':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+Math.floor((h.fury||0)/e.per),f);break;
      case 'furyBlast':{const b=e.per*(h.fury||0);for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,b,f);h.fury=0;break;}
      case 'hpLoss':hurtHero(e.n,true);break;
      case 'transformNow':if(h.gimmick==='fury'){if(h.tf)h.fury=h.furyMax;else addFury(h.furyMax);}break;
      case 'killEnergy':if(killed()){C.energy+=e.n;fx('hero','⚡+'+e.n,'info');}break;
      case 'killFury':if(killed())addFury(e.n);break;
      case 'killBlock':{const k=killed();if(k){h.block+=e.n*k;fx('hero','+'+e.n*k,'block',{kind:'block'});}break;}
      case 'killMaxHp':if(killed()){C.run.maxHp+=e.n;h.maxHp+=e.n;h.hp+=e.n;fx('hero','최대 체력 +'+e.n,'heal',{kind:'heal'});log(`최대 체력 +${e.n}!`);}break;
      case 'dmgSplash':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*(C.splashes||0),f);break;
      case 'hitsSplashDeck':{const k=C.run.deck.filter(x=>RG_CARD[x.id]&&RG_CARD[x.id].splash).length;if(k)dealt+=multiHits(c,e.n,k,targets);break;}
      case 'fetchSplash':{const j=C.discard.findIndex(x=>RG_CARD[x.id]&&RG_CARD[x.id].splash);if(j>=0&&C.hand.length<10)C.hand.push(C.discard.splice(j,1)[0]);break;}
      case 'dmgIfWeak':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,f.st.weak>0?e.n*2:e.n,f);break;
      case 'dmgPerWeak':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*(f.st.weak||0),f);break;
      case 'furyPerWeak':addFury(e.n*alive().filter(f=>f.st.weak>0).length);break;
      case 'taunt':for(const f of targets.filter(x=>x.hp>0&&x.intent&&x.intent.intent!=='stun')){const mv=Object.entries(RG_FOES[f.id].moves).filter(([,m])=>m.dmg).sort((a,b)=>b[1].dmg*(b[1].hits||1)-a[1].dmg*(a[1].hits||1))[0];
        if(mv){f.intent={key:mv[0],...mv[1]};fx('f'+C.foes.indexOf(f),'😠도발!','info');}}break;
      // 팬텀
      case 'dmgSleep':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,f.st.sleep>0?Math.floor(e.n*(e.mul||2)):e.n,f);break;
      case 'nightmareX':for(const f of targets)f.st.nightmare*=e.n;break;
      case 'blockIfSleep':if(alive().some(f=>f.st.sleep>0)){h.block+=e.n;fx('hero','+'+e.n,'block',{kind:'block'});}break;
      case 'dmgIfFoeAtk':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,f.intent&&f.intent.dmg&&!(f.st.sleep>0)?e.hi:e.n,f);break;
      case 'ghost':h.ghost=true;fx('hero','👻','info');break;
      case 'sleepNow':for(const f of targets.filter(x=>x.hp>0&&!(x.st.sleep>0)))fallAsleep(f);break;
      // 메타몽
      case 'mimic':if(tgt)mimicFoe(tgt);else if(alive()[0])mimicFoe(alive()[0]);break;
      case 'drawMimic':drawMimic(e.n);break;
      case 'copyIntent':{const f=tgt||alive()[0];const m=f&&f.intent;if(m&&RG_FOES[f.id].moves[m.key]&&mimFx(m,1,0).fx.length&&C.hand.length<10){C.hand.push({id:'mimtemp',mv:{foe:f.id,key:m.key},temp:true});const j=C.hand.length-1,save=C.energy;C.energy=99;playCard(j,C.foes.indexOf(f));C.energy=save;}break;}
      case 'repeatMimic':if(C.lastMim&&C.hand.length<10){const r={...C.lastMim,temp:true};C.hand.push(r);const j=C.hand.length-1,save=C.energy;C.energy=99;playCard(j,ti);C.energy=save;}break;
      case 'cloneMimic':{const L=C.hand.filter(r=>cardOf(r).mimic&&!r.temp);if(L.length&&C.hand.length<10)C.hand.push({...pick(L),temp:true});break;}
      case 'addMimic':for(let k=0;k<e.n&&C.hand.length<10;k++)C.hand.push({id:'mimicmove',up:false,temp:true,slot:ri(8)});break;
      case 'dmgTf':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*(C.tfCount||0),f);break;
      case 'blockIfTf':{const b=e.n+(C.tfCount?e.bonus:0)+h.st.def;h.block+=b;fx('hero','+'+b,'block',{kind:'block'});break;}
      case 'coins':C.run.coins+=e.n;fx('hero','🪙+'+e.n,'info');break;
      case 'copyAtk':if(tgt){const n=Math.max(e.min||0,tgt.st.atk||0);h.st.atk+=n;fx('hero','공격↑'+n,'info');}break;
      case 'stealBlock':if(tgt&&tgt.block>0){h.block+=tgt.block;fx('hero','+'+tgt.block,'block',{kind:'block'});tgt.block=0;}break;
      case 'stealAtk':for(const f of targets)if(f.st.atk>0){h.st.atk+=f.st.atk;fx('hero','공격↑'+f.st.atk,'info');f.st.atk=0;}break;
      case 'dmgIntent':for(const f of targets.filter(x=>x.hp>0)){const m=f.intent;const b=m&&m.dmg?dmgToHero(f,m.dmg)*(m.hits||1):e.n;dealt+=hitFoe(c,b,f);}break;
      case 'reflectAll':h.st.reflectAll=1;fx('hero','🪞','info');break;
      case 'sketch':{const f=tgt||alive()[0];const m=f&&f.intent;if(m&&RG_FOES[f.id].moves[m.key]&&mimFx(m,1,0).fx.length){const id='sk_'+f.id+'_'+m.key;C.run.deck.push({id,up:false});C.discard.push({id,up:false});fx('hero','🖌️ '+m.name,'info');log(`${m.name}을(를) 스케치했다!`);if(has('sketchpad'))drawN(2);}break;}
      case 'dmgPerSketch':{const k=C.run.deck.filter(x=>/^sk_/.test(x.id)).length;for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*k,f);break;}
      case 'blockPerSketch':{const k=C.run.deck.filter(x=>/^sk_/.test(x.id)).length,b=e.n+e.per*k+h.st.def;h.block+=b;fx('hero','+'+b,'block',{kind:'block'});break;}
      case 'fetchSketch':for(let k=0;k<(e.n||1)&&C.hand.length<10;k++){let j=C.draw.findIndex(r=>/^sk_/.test(r.id)),from=C.draw;if(j<0){j=C.discard.findIndex(r=>/^sk_/.test(r.id));from=C.discard;}if(j<0)break;C.hand.push(from.splice(j,1)[0]);}break;
      case 'drawPerSketch':drawN(Math.min(e.max||4,C.run.deck.filter(x=>/^sk_/.test(x.id)).length));break;
      case 'metronome':{const s0=RG_STARTERS.find(x=>x.id===C.run.starter);const pool=[...new Set([...learnOf(s0),...RG_NORMAL])].filter(id=>id!=='metronome'&&['U','R'].includes(RG_CARD[id].r));const id=pick(pool);
        if(C.hand.length<10){C.hand.push({id,up:false,free:true});const j=C.hand.length-1;const save=C.energy;C.energy=99;log(`손가락흔들기 → ${RG_CARD[id].name}!`);playCard(j,ti);C.energy=save;}break;}
    }}
  if(c.mimOn){if(raw.id!=='mimtemp')C.lastMim={...raw,temp:false};if(h.st.mimicFlow&&(C.mimDraw||0)<2){C.mimDraw=(C.mimDraw||0)+1;drawN(h.st.mimicFlow);}}
  C.played=(C.played||0)+1;{const K=C.kinds||(C.kinds={});K[c.kind]=(K[c.kind]||0)+1;
    if(c.kind==='atk'&&h.st.rageBlock){h.block+=h.st.rageBlock;fx('hero','+'+h.st.rageBlock,'block',{kind:'block'});}
    if(c.kind==='def'&&h.st.guardAtk)h.st.tempAtk=(h.st.tempAtk||0)+h.st.guardAtk;
    if(c.kind==='power'&&has('flameemblem')){h.heat=Math.min(h.heatMax||10,h.heat+2);fx('hero','','info',{kind:'heat'});}
    if(c.kind==='power'&&has('studynote'))drawN(1);
    for(const f of alive()){if(f.gim==='static'&&C.played===6){C.energyNext-=1;fx('hero','⚡마비','info',{kind:'debuff'});log('정전기! 다음 턴 기력 -1');}if(f.gim==='enrage'&&c.kind!=='atk'){f.st.atk+=1;fx('f'+C.foes.indexOf(f),'😡역린↑','info');}}
    if(c.kind==='atk'&&K.atk===3&&has('triplecharm')){h.block+=4;fx('hero','+4','block',{kind:'block'});}}
  if(c.kind==='atk'){C.atkUsed=true;if(has('razorclaw')){C.run.claw=(C.run.claw||0)+1;if(C.run.claw%10===0){C.energy+=1;fx('hero','⚡+1','info');log('예리한손톱: 기력 +1');}}}if(has('phoenixfeather')&&C.played===5){C.energy+=1;fx('hero','⚡+1','info');}
  if(c.type==='불꽃'&&has('magmaheart')&&h.heat>=(h.heatMax||10)){const f=randFoe();if(f)hurtFoe(f,5);}
  if(c.kind==='atk'&&has('lifeorb'))bySrc('생명의구슬',()=>hurtHero(1,true));if(c.kind==='atk'&&h.stance==='surge'&&has('wavebell'))h.block+=3;
  if(h.gimmick==='heat'&&c.type==='불꽃'&&!c.fx.some(e=>e.k==='heatBlast'))h.heat=Math.min(h.heatMax||10,h.heat+1+(h.st.sun?1:0));fx('hero','','info',{kind:'heat'});
  if(c.kind==='power'||c.exhaust||c.kind==='status'||raw.temp)exhaustCard(raw);else C.discard.push(raw);
  checkOver();return true;}
/* 턴 끝: 내 턴 끝 효과 → 적 행동 → 지속 시간 감소 → 새 턴 */
function endTurn(){if(C.over)return;log('— 상대 차례 —');const h=C.hero;C.pearl=has('pearl')&&h.stance==='shell';
  // 방해 카드: 손에 남은 독침은 턴 끝에 피해, 혼란·졸음(덧없음)은 그대로 사라짐
  {const hw=alive().find(f=>f.gim==='heatwave');if(hw&&C.hand.length){log(`열풍! 손에 남은 카드 ${C.hand.length}장`);hurtHero(3*C.hand.length);}}
  for(const f of alive())if(f.gim==='claw'&&f.intent&&f.intent.key==='charge'&&f.turnDmg>=Math.round(f.maxHp*0.15)){f.skipNext=true;fx('f'+C.foes.indexOf(f),'🦀집게 빠짐!','info');log(`${f.name}의 집게가 빠졌다!`);}
  for(const raw of C.hand){const c=cardOf(raw);if(c.endDmg)hurtHero(c.endDmg);if(c.ethereal||raw.temp)exhaustCard(raw);else C.discard.push(raw);}C.hand=[];
  if(has('assaultvest')&&h.block===0){h.block+=6;fx('hero','+6','block',{kind:'block'});}if(h.st.burn>0){bySrc('화상',()=>hurtHero(4,true));h.st.burn--;}if(h.st.regen)h.hp=Math.min(h.maxHp,h.hp+h.st.regen);
  for(const sd of h.seeds)seedTick(sd,false);if(h.gimmick==='heat'&&h.heat>0&&!h.st.heatKeep)h.heat--;if(h.st.rainDish&&h.st.rain>0){h.hp=Math.min(h.maxHp,h.hp+2);fx('hero','+2','heal',{kind:'heal'});}
  for(const f of alive())if(f.st.seed>0){const d=Math.min(f.hp,f.st.seed);f.hp-=d;f.st.seed--;h.hp=Math.min(h.maxHp,h.hp+Math.floor(d/2));fx('f'+C.foes.indexOf(f),'씨 -'+d,'dmg');if(f.hp<=0)log(`${f.name} 쓰러짐!`);}
  if(h.st.nmGrow)for(const f of alive())if(f.st.sleep>0)f.st.nightmare+=h.st.nmGrow;
  if(h.gimmick==='fury'&&h.tf){h.fury-=Math.max(1,FURY.drain-(h.st.longFury||0));if(h.fury<=0)revert();}
  checkOver();if(C.over)return;C.inFoe=true;
  for(const f of alive()){f.block=0;
    if(f.st.poison>0){bySrc('독',()=>hurtFoe(f,f.st.poison));if(!(f.st.sleep>0&&has('sludgeheart')))f.st.poison--;if(f.hp<=0)continue;}
    if(f.st.curse>0){hurtFoe(f,f.st.curse);fx('f'+C.foes.indexOf(f),'💀','info');if(f.hp<=0)continue;}
    if(f.grounded){f.grounded=false;f.fly=f.tr.fly||0;log(`${f.name}이(가) 다시 날아올랐다.`);}
    else if(f.st.sleep>0){f.st.sleep--;log(`${f.name}은(는) 잠들어 있다.`);const nm=f.st.nightmare||0;if(nm>0){fx('f'+C.foes.indexOf(f),'🌙','info');hurtFoe(f,nm);}if(f.hp>0&&f.st.sleep===0){f.shadow=false;fx('f'+C.foes.indexOf(f),'깼다!','info',{kind:'wake'});}}
    else foeAct(f);
    if(f.hp>0&&f.st.burn>0){bySrc('화상',()=>hurtFoe(f,4));f.st.burn--;}
    checkOver();if(C.over){C.inFoe=false;return;}}
  C.inFoe=false;for(const t of [h,...C.foes]){if(t.st.weak>0)t.st.weak--;if(t.st.vuln>0)t.st.vuln--;if(t.st.frail>0)t.st.frail--;}if(h.st.rain>0)h.st.rain--;if(h.st.sun>0)h.st.sun--;h.st.tempAtk=0;
  for(const f of alive()){if(f.gim==='moon')f.moon=(f.moon+2)%3;nextIntent(f);}
  startTurn();}
function foeAct(f){const m=f.intent,h=C.hero;log(`${f.name}의 ${m.name}!`);const ft='f'+C.foes.indexOf(f);fx(ft,m.name,'info',{kind:'lunge',atk:!!m.dmg});
  if(f.gim==='coinarmor'&&f.stolen>=10){const b=Math.floor(f.stolen/10)*Math.round(4*(f.dm||1));f.block+=b;fx(ft,'💰🛡️+'+b,'block',{kind:'fblock'});}
  let unb=0,raw=0;if(m.dmg)for(let k=0;k<(m.hits||1);k++){let d0=dmgToHero(f,m.dmg);if(h.ghost)d0=0;if(d0>0&&has('shadowcloak')&&!C.cloak){C.cloak=1;d0=0;fx('hero','🧥','info');}if(d0>0&&has('mirrorarmor')&&!C.mirA){C.mirA=1;d0=Math.floor(d0/2);}if(h.st.reflectAll&&d0>0&&f.hp>0){hurtFoe(f,d0);fx(ft,'🪞','info');d0=0;}raw+=d0;const d=hurtHero(d0);unb+=d;
    if(h.st.mirrorBody&&C.lastBlocked>0&&f.hp>0)hurtFoe(f,h.st.mirrorBody);
    C.hitNow=(C.hitNow||0)+1;C.hitTotal=(C.hitTotal||0)+1;if(h.gimmick==='fury'){if(!h.tf&&h.hp>0)addFury(FURY.hit+(has('angerpoint')?1:0)+(has('blackglasses')&&f.st.weak>0?1:0));}if(m.drain&&d>0)f.hp=Math.min(f.maxHp,f.hp+d);if(has('shellmirror')&&C.lastBlocked>1&&f.hp>0)hurtFoe(f,Math.floor(C.lastBlocked/2));if(h.hp<=0)break;}
  if(m.dmg&&h.st.counter&&f.hp>0)hurtFoe(f,h.st.counter);
  if(m.dmg&&h.st.gooey&&f.hp>0)applySt(f,{weak:h.st.gooey});
  if(m.dmg&&h.st.bide&&raw>0&&f.hp>0&&h.hp>0){fx(ft,'🫸참기','info');hurtFoe(f,raw);}
  if(m.block){f.block+=Math.round(m.block*(f.dm||1));fx(ft,'🛡️+'+Math.round(m.block*(f.dm||1)),'block',{kind:'fblock'});}
  if(m.allyBlock){const al=alive().filter(x=>x!==f).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]||f;al.block+=Math.round(m.allyBlock*(f.dm||1));fx('f'+C.foes.indexOf(al),'🛡️'+Math.round(m.allyBlock*(f.dm||1)),'info');log(`${f.name}이(가) ${al.name}을(를) 감쌌다!`);}
  if(m.steal&&(!m.dmg||unb>0)){const n=Math.min(C.run.coins,m.steal);C.run.coins-=n;f.stolen+=n;if(n)log(`${f.name}이(가) 코인 ${n}개를 훔쳤다!`);}
  if(m.selfKO&&f.hp>0){f.hp=0;fx(ft,'','faint',{kind:'faint',dex:f.dex});log(`${f.name}은(는) 쓰러졌다!`);}
  if(m.escape){f.fled=true;log(`${f.name}이(가) ${f.stolen?`코인 ${f.stolen}개를 들고 `:''}도망쳤다!`);}
  if(m.summon&&alive().length<3){const n=makeFoe(m.summon,f.kind,C.foes.filter(x=>x.id===m.summon).length);C.foes.push(n);nextIntent(n);log(`${n.name}이(가) 나타났다!`);}
  if(m.addCards){const a=m.addCards;for(let k=0;k<a.n;k++){const card={id:a.id,up:false};if(a.to==='draw')C.draw.splice(ri(C.draw.length+1),0,card);else if(a.to==='hand'&&C.hand.length<10)C.hand.push(card);else C.discard.push(card);}log(`${RG_CARD[a.id].name} 카드 ${a.n}장이 섞여 들어왔다!`);}
  if(m.dmg&&f.hp>0){if(has('flamebody'))applySt(f,{burn:2});if(has('rockyhelmet')&&h.stance==='shell')hurtFoe(f,5);}
  if(m.st){applySt(h,m.st);fx('hero',Object.keys(m.st).map(k=>ST_NAME[k]).join(' '),'info',{kind:'debuff'});}
  if(m.selfst){applySt(f,m.selfst);fx(ft,'⬆️ '+Object.keys(m.selfst).map(k=>ST_NAME[k]).join(' '),'info',{kind:'fbuff'});}}
/* ---------- (C6) 화면용 미리 셈: 복사본에서 그대로 돌림 (원래 전투·난수는 안 바뀜) ----------
   forecast(pre): 지금(또는 pre로 카드를 낸 뒤) 턴을 끝내면 다음 내 턴 시작까지 잃는 체력. {loss, hp, after, block, badges:[적마다 기믹 배지]} */
function gimBadges(f){if(!f||!f.gim||f.hp<=0||f.fled)return[];const G=RG_GIM[f.gim];if(!G)return[];const o=[],b=t=>o.push({ic:G.icon,t,gim:f.gim});
  switch(f.gim){case 'veil':if(f.veil>0)b('첫 타 −6');break;case 'tailwind':b('비행 '+(f.fly||0));break;case 'moon':b(['🌑 ×1.5','🌓 ×1','🌕 ×0.5'][f.moon]);break;
    case 'claw':if(f.intent&&f.intent.key==='charge'){b((f.turnDmg||0)+'/'+Math.round(f.maxHp*0.15));}break;case 'static':b((C.played||0)+'/6');break;
    case 'grudge':if(f.st.atk>0)b('공격↑'+f.st.atk);else b('원한');break;case 'coinarmor':b('💰'+(f.stolen||0));break;case 'chill':b((C.hero.st.chill||0)+'/5');break;
    case 'heatwave':b('손 '+C.hand.length+' → −'+C.hand.length*3);break;case 'enrage':b('공격↑'+(f.st.atk||0));break;case 'armor':b('맞을 때 −6');break;
    case 'reflect':if(f.intent&&f.intent.reflect)b('이번 차례 반사');break;}
  return o;}
function forecast(pre){if(!C||C.over)return null;const keep=C,rs=RS,hk=HIT_K;let out=null;
  try{C=JSON.parse(JSON.stringify(keep));if(pre)pre();const badges=C.foes.map(f=>gimBadges(f).map(x=>x.t).join('|'));const h=C.hero,hp=h.hp,block=h.block;
    if(!C.over)endTurn();out={loss:Math.max(0,hp-Math.max(0,C.hero.hp)),hp,after:Math.max(0,C.hero.hp),block,badges,dead:C.over==='lose',win:C.over==='win'};}
  catch(e){out=null;}finally{C=keep;RS=rs;HIT_K=hk;}return out;}
/* [C7] 방금 낸 카드 되돌리기용 (읽기만 함): 내기 전 사진, 되돌려도 되는지 */
function undoSnap(){if(!C||C.over)return null;return {j:JSON.stringify({...C,run:undefined}),rs:RS,run:JSON.stringify(C.run),draw:C.draw.length,disc:C.discard.length,turn:C.turn};}
function undoOk(s){return !!(s&&C&&!C.over&&C.turn===s.turn&&RS===s.rs&&C.draw.length===s.draw&&JSON.stringify(C.run)===s.run);}
/* 의도 글자: 화면과 시뮬레이터가 같이 씀 */
const ST_NAME={weak:'약화',vuln:'취약',frail:'손상',poison:'독',burn:'화상',atk:'공격↑',def:'방어↑'};
function intentText(f){const m=f.intent;if(!m)return '';const parts=[];if(f.st&&f.st.sleep>0)return `💤 잠듦${f.st.sleep>1?' '+f.st.sleep:''}`;if(m.intent==='stun')return '💫 쉼';if(m.intent==='charge')return '💤 기 모으는 중';
  if(m.dmg)parts.push(`⚔️${dmgToHero(f,m.dmg)}${m.hits>1?'×'+m.hits:''}`);if(m.block)parts.push(`🛡️${Math.round(m.block*(f.dm||1))}`);if(m.allyBlock)parts.push('🛡️동료');
  if(m.selfst)parts.push('⬆️'+Object.entries(m.selfst).map(([k,v])=>ST_NAME[k]+v).join(' '));if(m.st)parts.push('🔻'+Object.entries(m.st).map(([k,v])=>ST_NAME[k]+v).join(' '));
  if(m.selfKO)parts.push('💥자폭');if(m.reflect)parts.push('🪞반사');if(m.steal)parts.push('💰훔치기');if(m.escape)parts.push('🏃도망');if(m.summon)parts.push('📣부르기');if(m.addCards)parts.push(`🃏${RG_CARD[m.addCards.id].name}×${m.addCards.n}`);return parts.join(' ');}

/* ---------- 지도: 15층 갈림길 + 보스. 길 6개를 아래에서 위로 그어(옆 칸으로만 이동) 겹친 칸이 노드가 된다 ---------- */
function genMap(asc=0){const F=15,W=5,nodes={},edges=new Set();const key=(f,c)=>f+':'+c;
  for(let p=0;p<6;p++){let c=p<2?(p===0?1:3):ri(W);for(let f=0;f<F;f++){nodes[key(f,c)]=nodes[key(f,c)]||{f,c};if(f<F-1){const nc=Math.max(0,Math.min(W-1,c+ri(3)-1));
      // 길이 서로 엇갈려 지나가지 않게: 이미 반대로 엇갈린 선이 있으면 곧게
      const cross=nc!==c&&edges.has(key(f,nc)+'>'+key(f+1,c));const n2=cross?c:nc;edges.add(key(f,c)+'>'+key(f+1,n2));c=n2;}}}
  const list=Object.values(nodes).sort((a,b)=>a.f-b.f||a.c-b.c);list.forEach((n,i)=>{n.id=i;});const idOf={};list.forEach(n=>idOf[key(n.f,n.c)]=n.id);
  const E=[...edges].map(e=>e.split('>').map(k=>idOf[k]));
  const MW=RG_TUNING.mapW,weights=f=>f<2?MW.start.map(x=>x.slice()):f<5?MW.early.map(x=>x.slice()):MW.late.map(x=>x[0]==='elite'&&!(asc>=1)?['elite',MW.eliteLow]:x.slice());
  for(const n of list){if(n.f===0){n.type='weak';continue;}if(n.f===F-1){n.type='rest';continue;}if(n.f===7){n.type='treasure';continue;}
    let w=weights(n.f).filter(([t,x])=>x>0&&!(t==='rest'&&n.f===F-2));
    // 같은 줄기에서 강적·쉼터가 연달아 나오지 않게
    const prev=E.filter(([a,b])=>b===n.id).map(([a])=>list[a].type);w=w.filter(([t])=>!((t==='elite'||t==='rest')&&prev.includes(t)))||w;
    const tot=w.reduce((t,[,x])=>t+x,0);let r=rnd()*tot;for(const [t,x] of w){r-=x;if(r<0){n.type=t;break;}}n.type=n.type||'weak';}
  // 상점이 하나도 없으면 중간 층 하나를 상점으로
  if(!list.some(n=>n.type==='shop')){const mid=list.filter(n=>n.f>=5&&n.f<=11&&(n.type==='weak'||n.type==='strong'));if(mid.length)pick(mid).type='shop';}
  const boss={id:list.length,f:F,c:2,type:'boss'};list.push(boss);for(const n of list)if(n.f===F-1)E.push([n.id,boss.id]);
  return {nodes:list,edges:E};}
function reachable(run){const m=run.map;if(run.pos==null)return m.nodes.filter(n=>n.f===0).map(n=>n.id);return m.edges.filter(([a])=>a===run.pos).map(([,b])=>b);}
function encounterFor(run,type){const A=RG_MAPS[run.mapId]||RG_MAPS.forest,last=run.lastEnc||'';const L=type==='weak'?A.weak:type==='strong'?A.strong:type==='elite'?A.elite:[A.boss];
  let opts=L.filter(e=>e.join()!==last);if(!opts.length)opts=L;const e=pick(opts);run.lastEnc=e.join();return e;}
function evolve(run){const s=RG_STARTERS.find(x=>x.id===run.starter),e=s.evo[run.evo];if(!e)return null;const from=run.dex;run.evo++;run.dex=e.dex;run.name=e.name;run.maxHp+=e.hp;run.hp+=e.hp;return {from,to:e.dex,name:e.name,hp:e.hp};}
/* ---------- 상점 · 이벤트 ---------- */
const PRICE={C:[45,55],U:[70,82],R:[140,160]};
function shopOffers(run){const s=RG_STARTERS.find(x=>x.id===run.starter);const own=learnOf(s).map(id=>RG_CARD[id]),norm=RG_NORMAL.filter(id=>!lockedFor(s.id).has(id)).map(id=>RG_CARD[id]);const out=[],seen=new Set();
  const take=(pool,n)=>{for(let t=0;t<30&&n>0;t++){const c=pick(pool);if(seen.has(c.id))continue;seen.add(c.id);const p=PRICE[c.r]||PRICE.C;out.push({id:c.id,price:p[0]+ri(p[1]-p[0]+1),sold:false});n--;}};
  take(own,3);take(norm,2);const relics=[];const own2=new Set(run.relics);for(let t=0;t<20&&relics.length<2;t++){const r=relicChoice(run);if(r&&!relics.some(x=>x.id===r)&&!own2.has(r))relics.push({id:r,price:130+ri(51),sold:false});}
  return {cards:out,relics,removePrice:75+25*(run.removed||0),removeUsed:false};}
/* ? 칸: 대부분 이벤트, 가끔 싸움(10%)·상점(3%)·보물(2%). 안 나올수록 그 확률이 처음 값만큼 오르고, 나오면 처음 값으로 */
function resolveUnknown(run){const q=run.q||(run.q={m:0.1,s:0.03,t:0.02});const r=rnd();let type='event';
  if(r<q.m)type='fight';else if(r<q.m+q.s)type='shop';else if(r<q.m+q.s+q.t)type='treasure';
  q.m=type==='fight'?0.1:q.m+0.1;q.s=type==='shop'?0.03:q.s+0.03;q.t=type==='treasure'?0.02:q.t+0.02;
  return type==='event'?{type,ev:pickEvent(run)}:{type};}
function pickEvent(run){const seen=run.events||(run.events=[]);const ok=e=>!seen.includes(e.id);
  const late=(run.act||1)>=2,here=late?RG_EVENTS.filter(e=>e.pool==='map'&&e.map===run.mapId&&ok(e)):[];
  // 2·3막: 그 지역 사건이 먼저(60%), 아니면 사당 · 2·3막 공용 — 1막 숲 사건은 다 떨어졌을 때만
  let pool=here.length&&rnd()<0.6?here:rnd()<0.25?RG_EVENTS.filter(e=>e.pool==='shrine'&&ok(e)):[];
  if(!pool.length)pool=RG_EVENTS.filter(e=>e.pool===(late?'late':'act1')&&ok(e));if(!pool.length&&late)pool=here;if(!pool.length)pool=RG_EVENTS.filter(e=>e.pool==='act1'&&ok(e));if(!pool.length)pool=RG_EVENTS.filter(e=>e.pool==='act1');
  const e=pick(pool);seen.push(e.id);return e;}
function transformCard(run,idx){const s=RG_STARTERS.find(x=>x.id===run.starter);const pool=learnOf(s).filter(id=>RG_CARD[id].r!=='S'&&id!==run.deck[idx].id);const n=pick(pool);run.deck[idx]={id:n,up:false};return n;}
function blessings(run){const base=shuffle(RG_BLESS.filter(b=>!b.starter)).slice(0,3);const own=run&&RG_BLESS.find(b=>b.starter===run.starter&&!lockedFor(run.starter).has(b.id));return own?[...base,own]:base;}

function cardChoices(run,kind){const s=RG_STARTERS.find(x=>x.id===run.starter);const pool=[...new Set(learnOf(s))].map(id=>RG_CARD[id]).filter(c=>c.r!=='S'&&c.r!=='X'&&c.kind!=='status');
  const a=run.act||1,L=LVS[run.starter]||0,W=kind==='elite'?{C:50-5*a,U:40,R:10+5*a}:kind==='boss'?{C:0,U:40,R:60}:{C:70-5*a,U:28+3*a,R:2+2*a};const out=[];
  const nOut=run.relics.includes('shinycharm')?4:3;for(let t=0;t<40&&out.length<nOut;t++){let r=rnd()*100,rar=r<W.C?'C':r<W.C+W.U?'U':'R';const cand=pool.filter(c=>c.r===rar&&!out.includes(c.id));if(cand.length)out.push(pick(cand).id);}
  return out.map(id=>RG_CARD[id].up&&RG_CARD[id].r!=='R'&&rnd()<RG_FAM.up*L?id+'+':id);} // 숙련: 레벨마다 보통·고급 보상 카드가 강화된 채로 나올 확률 +4%
// 지닌 물건 희귀도: 일반 50 · 고급 35 · 희귀 15 (내 기믹 전용 물건은 나에게만)
function relicChoice(run,minR){const own=new Set(run.relics);const g=(RG_STARTERS.find(x=>x.id===run.starter)||{}).gimmick;
  const ok=k=>!own.has(k)&&!lockedFor(run.starter).has(k)&&(!RG_RELICS[k].for||RG_RELICS[k].for===g);const W=minR==='R'?{R:1}:minR==='U'?{U:70,R:30}:{C:50,U:35,R:15};
  for(let t=0;t<6;t++){let r=rnd()*Object.values(W).reduce((a,b)=>a+b,0),rar='C';for(const [k,w] of Object.entries(W)){r-=w;if(r<0){rar=k;break;}}
    const pool=Object.keys(RG_RELICS).filter(k=>ok(k)&&RG_RELICS[k].r===rar);if(pool.length)return pick(pool);}
  const any=Object.keys(RG_RELICS).filter(k=>ok(k)&&RG_RELICS[k].r!=='X');return any.length?pick(any):null;}
function endCombat(){const run=C.run;run.hp=Math.max(0,C.hero.hp);run.logs=[...(run.logs||[]),{t:`${run.act||1}막 ${run.floor}층 · ${C.foes.map(f=>f.name).join('·')} · ${C.over==='win'?'승리':'패배'}`,l:C.log.slice(-300)}].slice(-3);if(C.over==='win'){if(run.relics.includes('leftovers'))run.hp=Math.min(run.maxHp,run.hp+6);if(run.relics.includes('luckyegg'))run.hp=Math.min(run.maxHp,run.hp+4);if(run.relics.includes('expshare'))run.coins+=8;if(run.relics.includes('amuletcoin'))run.coins+=12;}return C.over;}

/* (F3) 사건 단계: 맞바꾸기가 켜져 있으면 나쁜 사건의 선택 하나를 바꿔 보여 줌(원본은 그대로) */
function evStage(ev,stage){const stg=ev.stages[stage||'start'],t=RG_TUNING.on.trade&&(stage||'start')==='start'&&RG_TRADE[ev.id];if(!t)return stg;
  const choices=stg.choices.slice();choices[t.i]={label:t.label,desc:t.desc,cond:t.cond,fx:t.fx,trade:1};return {...stg,choices};}
root.RG={TUNING:Object.assign(RG_TUNING,{fury:FURY,dream:DREAM,mim:MIM,price:PRICE}),TRADE:RG_TRADE,evStage,undoSnap,undoOk,forecast,gimBadges,FURY,DREAM,MIM,FAM:RG_FAM,dozeMax:f=>dozeMax(f),mimMoves,seedVal,incoming,ASC:RG_ASC,restHeal,GIM:RG_GIM,MAPS:RG_MAPS,ACTS:RG_ACTS,ACT_MUL:RG_ACT_MUL,mapChoices,nextAct,mapOf:run=>RG_MAPS[run.mapId]||RG_MAPS.forest,rngGet:()=>RS,rngSet:v=>{RS=v;},GLOSSARY:RG_GLOSSARY,BLESS:RG_BLESS,UNLOCKS:RG_UNLOCKS,SHARED_UNLOCKS:RG_SHARED_UNLOCKS,sharedLvOf,normalChoices,NORMAL:RG_NORMAL,UNLOCK_XP:RG_UNLOCK_XP,UNLOCK_XP_V1:RG_UNLOCK_XP_V1,lvOf,setProgress,runScore,isLocked:(id,sid)=>lockedFor(sid).has(id),AXES:RG_AXES,axOf:(id,sid)=>(RG_CARD_AX[sid]||{})[id]||null,SEED,shopOffers,pickEvent,resolveUnknown,transformCard,blessings,EVENTS:RG_EVENTS,seedRG,genMap,reachable,encounterFor,evolve,rnd:()=>rnd(),newRun,startCombat,playCard,canPlay,needsTarget,endTurn,endCombat,cardOf,intentText,cardChoices,relicChoice,dmgToFoe:(c,b,f,k)=>{HIT_K=k||0;const v=dmgToFoe(c,b,f);HIT_K=0;return v;},dmgToHero,
  get C(){return C;},set C(v){C=v;},get SCALE(){return RG_SCALE;},CARDS:RG_CARDS,CARD:RG_CARD,STARTERS:RG_STARTERS,FOES:RG_FOES,ACT1:RG_ACT1,RELICS:RG_RELICS,NORMAL:RG_NORMAL};
})(typeof window!=='undefined'?window:globalThis);
