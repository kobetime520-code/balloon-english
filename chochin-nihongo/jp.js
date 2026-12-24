// 日文工具：標音解析、羅馬字、數字讀法、所有要錄音的句子。瀏覽器與 tools/build.mjs 共用。
const JP=(()=>{
const RUN=/([^\s\/ぁ-んァ-ヶー、。？！・「」\[\]]+)\[([ぁ-んァ-ヶー]+)\]/g;
const plain=s=>s.replace(RUN,'$1').replace(/[\s\/]/g,'');
const read=s=>s.replace(RUN,'$2').replace(/\//g,' ').replace(/([、。？！])(?=[^\s」、。？！])/g,'$1 ');
const key=(v,s)=>v+':'+read(s).replace(/[\s、。？！「」・]/g,'');
const esc=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const ruby=s=>esc(s).replace(/&#39;/g,"'").replace(/[\s\/]/g,'').replace(RUN,'<ruby>$1<rt>$2</rt></ruby>');

const H={};
('あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho '
+'まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をo んn がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo だda ぢji づzu でde どdo '
+'ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo ゔvu ぁa ぃi ぅu ぇe ぉo').split(' ').forEach(x=>H[x[0]]=x.slice(1));
for(const [k,b] of Object.entries({き:'ky',し:'sh',ち:'ch',に:'ny',ひ:'hy',み:'my',り:'ry',ぎ:'gy',じ:'j',び:'by',ぴ:'py'}))['ゃa','ゅu','ょo'].forEach(y=>H[k+y[0]]=b+y[1]);
Object.assign(H,{ふぁ:'fa',ふぃ:'fi',ふぇ:'fe',ふぉ:'fo',てぃ:'ti',でぃ:'di',とぅ:'tu',どぅ:'du',うぃ:'wi',うぇ:'we',うぉ:'wo',ちぇ:'che',しぇ:'she',じぇ:'je',ゔぁ:'va',ゔぃ:'vi',ゔぇ:'ve',ゔぉ:'vo',でゅ:'dyu',つぁ:'tsa'});
const hira=s=>s.replace(/[ァ-ヴ]/g,c=>String.fromCharCode(c.charCodeAt()-96));
const BAR={a:'ā',i:'ī',u:'ū',e:'ē',o:'ō'};
function word(w){
  let o='',dbl=false;w=hira(w);
  for(let i=0;i<w.length;i++){
    const c=w[i];
    if(c==='っ'){dbl=true;continue}
    if(c==='ー'){o=o.replace(/[aiueo]$/,v=>BAR[v]);continue}
    let r=H[w.slice(i,i+2)];if(r)i++;else r=H[c]??({'、':', ','。':'.','？':'?','！':'!','・':' ','「':'“','」':'”'}[c]??c);
    if(c==='ん'&&/^[あいうえおやゆよ]/.test(w[i+1]||''))r="n'";
    if(dbl){r=(r.startsWith('ch')?'t':/^[a-z]/.test(r)?r[0]:'')+r;dbl=false}
    o+=r;
  }
  return o;
}
const PART={は:'wa',へ:'e',を:'o'},GREET=/^(こんにち|こんばん)は/;
const romaji=s=>read(s).split(' ').map(w=>{
  const m=w.match(/^(「?.*?)([、。？！」]*)$/);
  return (PART[m[1]]||(GREET.test(m[1])?word(m[1].slice(0,4))+'wa':word(m[1])))+word(m[2]);
}).join(' ').replace(/ +/g,' ').replace(/ ([.,?!])/g,'$1').trim().replace(/(^|[.?!] )([a-z])/g,(_,a,b)=>a+b.toUpperCase());

/* ---------- 數字讀法 ---------- */
const D=['','いち','に','さん','よん','ご','ろく','なな','はち','きゅう'];
const HU=['','ひゃく','にひゃく','さんびゃく','よんひゃく','ごひゃく','ろっぴゃく','ななひゃく','はっぴゃく','きゅうひゃく'];
const TH=['','せん','にせん','さんぜん','よんせん','ごせん','ろくせん','ななせん','はっせん','きゅうせん'];
const four=n=>TH[n/1000|0]+HU[(n/100|0)%10]+((n/10|0)%10?((n/10|0)%10>1?D[(n/10|0)%10]:'')+'じゅう':'')+D[n%10];
function num(n){
  if(!n)return 'ゼロ';
  const o=n/1e8|0,m=(n/1e4|0)%1e4,r=n%1e4,g=x=>x===1000?'いっせん':four(x);
  return (o?g(o)+'おく':'')+(m?g(m)+'まん':'')+four(r);
}
const HR=['れい','いち','に','さん','よ','ご','ろく','しち','はち','く','じゅう','じゅういち','じゅうに'].map(x=>x+'じ');
const mins=m=>{if(!m)return '';const t=m/10|0,u=m%10,ten=t>1?D[t]+'じゅう':t?'じゅう':'';
  return u?ten+['','いっぷん','にふん','さんぷん','よんぷん','ごふん','ろっぷん','ななふん','はっぷん','きゅうふん'][u]:(t>1?D[t]:'')+'じゅっぷん'};
const MO=['','いち','に','さん','し','ご','ろく','しち','はち','く','じゅう','じゅういち','じゅうに'].map(x=>x+'がつ');
const DAY=d=>['','ついたち','ふつか','みっか','よっか','いつか','むいか','なのか','ようか','ここのか','とおか'][d]||(d===20?'はつか':d%10===4?num(d-4)+'よっか':d%10===7?num(d-7)+'しちにち':d%10===9?num(d-9)+'くにち':num(d)+'にち');
const CNT={ // 量詞 1–10
  人:['ひとり','ふたり','さんにん','よにん','ごにん','ろくにん','ななにん','はちにん','きゅうにん','じゅうにん'],
  個:['いっこ','にこ','さんこ','よんこ','ごこ','ろっこ','ななこ','はっこ','きゅうこ','じゅっこ'],
  本:['いっぽん','にほん','さんぼん','よんほん','ごほん','ろっぽん','ななほん','はっぽん','きゅうほん','じゅっぽん'],
  枚:['いちまい','にまい','さんまい','よんまい','ごまい','ろくまい','ななまい','はちまい','きゅうまい','じゅうまい'],
  階:['いっかい','にかい','さんがい','よんかい','ごかい','ろっかい','ななかい','はちかい','きゅうかい','じゅっかい']};
const cm=n=>String(n).replace(/\B(?=(\d{3})+$)/g,',');
const yen=n=>`${cm(n)}円[${num(n).replace(/よん$/,'よ')}えん]`;
const N=[],add=(lv,kind,mask,v,show,ja,zh,tip)=>N.push({lv,kind,mask,v:String(v),show,ja,zh,tip});
const time=(h,m)=>`${h>12?`午後[ごご] ${h-12}`:h}時[${HR[h>12?h-12:h]}]${m?` ${m}分[${mins(m)}]`:''}`;
for(const n of [110,150,280,324,480,550,640,870])add(1,'life','yen',n,`${cm(n)} 円`,`${yen(n)} です。`,`${cm(n)} 日圓。`,n%10===4?'4 後面接「円」時唸 よえん，不唸 よんえん。':/びゃく|ぴゃく/.test(num(n))?'300 さんびゃく、600 ろっぴゃく、800 はっぴゃく，這三個百位數會變音。':n<200?'「一百」只說 ひゃく，不必加 いち；「円」唸 えん。':'200、400、500 直接接 ひゃく；只有 300、600、800 會變音。');
for(const h of [4,7,9,10])add(1,'work','time',String(h).padStart(2,'0')+'00',`${h}:00`,`会議[かいぎ] は ${time(h)} から です。`,`會議 ${h} 點開始。`,'4 時 よじ、7 時 しちじ、9 時 くじ，這三個最容易聽錯。');
for(const n of [1,2,4])add(1,'life','n人',n,`${n} 人`,`${n}人[${CNT.人[n-1]}] です。`,`${n} 位。`,'一個人 ひとり、兩個人 ふたり 是特別的唸法，三人以上才用 にん。');
for(const [c,n,w,z] of [['個',3,'これ','這個'],['個',6,'これ','這個'],['枚',4,'コピー','影本']])add(1,c==='枚'?'work':'life','n'+c,n,`${n} ${c}`,`${w} を ${n}${c}[${CNT[c][n-1]}] お願[ねが]い します。`,`${z}，請給 ${n} ${c==='枚'?'張':'個'}。`,'東西的數量放在「を」後面、動詞前面。');
for(const n of [1,3,7,8])add(1,'work','n階',n,`${n} 階`,`受付[うけつけ] は ${n}階[${CNT.階[n-1]}] です。`,`櫃台在 ${n} 樓。`,'1 階 いっかい、3 階 さんがい、8 階 はちかい 或 はっかい。');
for(const n of [1980,3300,4620,6800,8640,12800,15400])add(2,'life','yen',n,`${cm(n)} 円`,`合計[ごうけい] で、${yen(n)} です。`,`總共 ${cm(n)} 日圓。`,n<2000||n>=1e4?'1,000 只說 せん，不加「一」；到了「萬」才一定要說，10,000 是 いちまん。':'留意變音：300 さんびゃく、600 ろっぴゃく、800 はっぴゃく、3,000 さんぜん、8,000 はっせん。');
for(const [h,m] of [[9,45],[14,10],[16,30],[19,50],[7,24]])add(2,'life','time',String(h).padStart(2,'0')+String(m).padStart(2,'0'),`${h}:${String(m).padStart(2,'0')}`,`次[つぎ] の 電車[でんしゃ] は ${time(h,m)} です。`,`下一班電車是 ${h}:${String(m).padStart(2,'0')}。`,h>12?'聽到 午後（ごご）要加 12，用 24 小時制輸入。':'分鐘：1、3、4、6、8、10 結尾唸 ぷん，2、5、7、9 唸 ふん。');
for(const [m,d] of [[4,1],[7,8],[9,20],[10,4],[12,14],[6,2],[3,10],[11,24]])add(2,'work','date',String(m).padStart(2,'0')+String(d).padStart(2,'0'),`${m}月${d}日`,`締[し]め切[き]り は ${m}月[${MO[m]}] ${d}日[${DAY(d)}] です。`,`截止日是 ${m} 月 ${d} 日。`,d<=10?'1 到 10 日有專用唸法。4 日 よっか 與 8 日 ようか 最容易混淆。':'14 日、24 日結尾是 よっか，20 日是 はつか。');
for(const n of [120000,350000,1500000,48000])add(3,'work','num',n,cm(n),`数量[すうりょう] は ${n%10000?`4万8千[よんまんはっせん]`:`${cm(n/1e4)}万[${num(n)}]`} 個[こ] です。`,`數量是 ${cm(n/1e4)} 萬個。`,n%10000?'万 前面是 4，後面再加 8千，所以是 48,000。':'以「萬」為單位，換成阿拉伯數字時後面補四個零。');
for(const [n,s] of [[230000000,'2億3千万[におくさんぜんまん]'],[80000000,'8千万[はっせんまん]'],[100000000,'1億[いちおく]']])add(3,'work','num',n,cm(n),`売上[うりあげ] は ${s} 円[えん] です。`,`營收是 ${cm(n)} 日圓。`,'1億 是 1 後面八個零。1千万 唸 いっせんまん，3千万 唸 さんぜんまん，8千万 唸 はっせんまん。');
for(const [a,b] of [[97,5],[99,2],[96,8]])add(3,'work','pct',`${a}${b}`,`${a}.${b} %`,`歩留[ぶど]まり は ${a}.${b}%[${num(a)}てん${D[b]}パーセント] です。`,`良率是 ${a}.${b}%。`,'小數點唸 てん，小數點後的數字一個一個唸。');
for(const n of [24800,39600,58300,104500,216000,430000])add(3,'life','yen',n,`${cm(n)} 円`,`税込[ぜいこ]み で、${yen(n)} です。`,`含稅 ${cm(n)} 日圓。`,'税込み 是含稅，税抜き（ぜいぬき）是未稅，看價錢時先確認這兩個字。');
for(const [h,m] of [[17,25],[22,8],[13,36]])add(3,'life','time',`${h}${String(m).padStart(2,'0')}`,`${h}:${String(m).padStart(2,'0')}`,`最終[さいしゅう] の バス は ${time(h,m)} で ございます。`,`最後一班公車是 ${h}:${String(m).padStart(2,'0')}。`,'聽到 午後（ごご）要加 12，用 24 小時制輸入。で ございます 是 です 的鄭重說法，意思一樣。');
for(const t of ['3074','5819','6402'])add(3,'work','ext',t,t,`内線[ないせん] ${t}[${[...t].map(x=>x==='0'?'ゼロ':D[x]).join('')}] まで お願[ねが]い します。`,`請撥分機 ${t}。`,'號碼一個一個唸，0 唸 ゼロ 或 れい，4 唸 よん，7 唸 なな。');

/* ---------- 錄音清單 ---------- */
const NPC={konbini:'n',izakaya:'m',eki:'m',hotel:'n',kaimono:'n',byouin:'m',aisatsu:'n',denwa:'m',mail:'n',kaigi:'m',nouki:'n',houkoku:'m'};
const nv=n=>n.kind==='life'?'n':'m';
function lines(A){
  const L=new Map(),a=(v,ja)=>L.set(key(v,ja),{k:key(v,ja),v,say:read(ja),ja:plain(ja)});
  for(const s of A.scenes){
    for(const p of s.phrases)a(p.who==='me'?'f':NPC[s.id],p.ja);
    for(const t of s.talk.turns){a(NPC[s.id],t.ja);a('f',t.ok.ja)}
  }
  for(const w of A.words){a('f',w.ja);a('f',w.ex.ja)}
  for(const k of A.keigo){a('f',k.from);a('f',k.ok.ja)}
  for(const n of N)a(nv(n),n.ja);
  return [...L.values()];
}
return {plain,read,key,ruby,romaji,num,N,NPC,nv,lines,esc};
})();
if(typeof module!=='undefined')module.exports=JP;
