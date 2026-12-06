// 그림 묶기: 아티팩트는 버전당 파일 511개 제한이 있어 포켓몬 그림을 묶음(json, data URI)으로 올린다.
//   assets-src/sprites/<도감>.png → sprites/all.json (정지 그림, 작아서 처음에 한 번에)
//   assets-src/back/<도감>.png    → sprites/all.json 의 'b<도감>' (뒷모습, 로드 전투의 내 포켓몬)
//   assets-src/anim/<도감>.gif    → anim/pack-<k>.json (움직이는 그림, 도감 25번씩 묶어 필요할 때만)
// 사용: node tools/build/assets.js   (그림을 더하거나 바꾼 뒤 실행)
const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..','..');
const uri=(f,mime)=>`data:${mime};base64,`+fs.readFileSync(f).toString('base64');
const dexOf=f=>+path.basename(f).split('.')[0];const packOf=d=>Math.min(9,Math.floor((d-1)/25));
const spr={};for(const f of fs.readdirSync(path.join(root,'assets-src/sprites')))spr[dexOf(f)]=uri(path.join(root,'assets-src/sprites',f),'image/png');
// 뒷모습(로드 전투에서 내 포켓몬): assets-src/back/<도감>.png → 같은 묶음에 'b<도감>' 열쇠로
const bk=path.join(root,'assets-src/back');if(fs.existsSync(bk))for(const f of fs.readdirSync(bk))spr['b'+dexOf(f)]=uri(path.join(bk,f),'image/png');
fs.mkdirSync(path.join(root,'sprites'),{recursive:true});fs.writeFileSync(path.join(root,'sprites/all.json'),JSON.stringify(spr));
const packs={};for(const f of fs.readdirSync(path.join(root,'assets-src/anim'))){const d=dexOf(f),k=packOf(d);(packs[k]=packs[k]||{})[d]=uri(path.join(root,'assets-src/anim',f),'image/gif');}
fs.mkdirSync(path.join(root,'anim'),{recursive:true});for(const f of fs.readdirSync(path.join(root,'anim')))if(/^pack-\d+\.json$/.test(f))fs.unlinkSync(path.join(root,'anim',f));
for(const [k,o] of Object.entries(packs))fs.writeFileSync(path.join(root,`anim/pack-${k}.json`),JSON.stringify(o));
const sz=f=>(fs.statSync(path.join(root,f)).size/1024).toFixed(0)+'KB';
console.log('sprites/all.json',Object.keys(spr).length,'장',sz('sprites/all.json'));
for(const k of Object.keys(packs).sort((a,b)=>a-b))console.log(`anim/pack-${k}.json`,Object.keys(packs[k]).length,'장',sz(`anim/pack-${k}.json`));

// 로드 지닌 물건 그림: assets-src/relics/<물건id>.png → items/all.json 의 'relic-<id>' (원작 도트 아이템, 이모지 대신)
{const ip=path.join(root,'items/all.json'),items=fs.existsSync(ip)?JSON.parse(fs.readFileSync(ip,'utf8')):{};const rd=path.join(root,'assets-src/relics');
  if(fs.existsSync(rd)){for(const k of Object.keys(items))if(k.startsWith('relic-'))delete items[k];for(const f of fs.readdirSync(rd))items['relic-'+path.basename(f,'.png')]=uri(path.join(rd,f),'image/png');}
  fs.writeFileSync(ip,JSON.stringify(items));console.log('items/all.json',Object.keys(items).length,'장',sz('items/all.json'));}
