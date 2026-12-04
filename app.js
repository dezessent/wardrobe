{
'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CFG=window.WARDROBE_CONFIG||{};
const BASE=location.origin+location.pathname.replace(/index\.html$/,'');
const SCOPES='https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive.appdata';
const DRIVE='https://www.googleapis.com/drive/v3/';

/* ================= catalog ================= */
const CATS={outer:'Верхній одяг',top:'Верх',bottom:'Низ',shoes:'Взуття',acc:'Аксесуари'};
const STY={casual:'Кежуал',smart:'Смарт-кежуал',classic:'Класика',evening:'Вечірній',sport:'Спорт'};
const SEA={winter:'Зима',demi:'Весна/осінь',summer:'Літо'};
const COL=[['black','Чорний','#1a1a1a',1],['white','Білий','#f4f4f2',1],['grey','Сірий','#8a8d91',1],['navy','Темно-синій','#1f2c4c',1],['lightblue','Блакитний','#a9c6e8',1],['denim','Денім','#4a6a94',1],['beige','Бежевий','#d8c3a0',1],['khaki','Хакі','#a89f6a',1],['brown','Коричневий','#6b4226',1],['olive','Оливковий','#6b6b3a',1],['burgundy','Бордовий','#6d1f2b',0],['red','Червоний','#c0302b',0],['green','Зелений','#2f6b45',0],['blue','Синій','#2e62c9',0],['yellow','Жовтий','#e3b52b',0],['orange','Помаранчевий','#e0742a',0],['pink','Рожевий','#e7a1b0',0],['purple','Фіолетовий','#6a4b8c',0],['pattern','Візерунок','repeating-linear-gradient(45deg,#888 0 6px,#ddd 6px 12px)',0]];
const COLM=Object.fromEntries(COL.map(c=>[c[0],{n:c[1],h:c[2],neu:!!c[3]}]));
const TYPES={
 coat:['Пальто','outer',4,['classic','smart'],'coat пальто'],puffer:['Пуховик','outer',1,['casual','sport'],'puffer пухов'],
 jacket:['Куртка','outer',2,['casual','smart'],'jacket куртк парк'],leather:['Шкіряна куртка','outer',2,['casual','evening'],'leather шкір'],
 blazer:['Піджак','outer',4,['classic','smart','evening'],'blazer піджак жакет suit'],bomber:['Бомбер','outer',2,['casual'],'bomber бомбер'],
 shirt:['Сорочка','top',4,['classic','smart','evening'],'shirt сороч'],oxford:['Оксфорд-сорочка','top',3,['smart','casual'],'oxford оксфорд'],
 tee:['Футболка','top',1,['casual'],'tee tshirt t-shirt футбол'],polo:['Поло','top',2,['smart','casual'],'polo поло'],
 knit:['Светр / джемпер','top',3,['smart','casual'],'sweater jumper knit светр джемпер кардиган'],turtle:['Водолазка','top',3,['smart','evening','classic'],'turtleneck водолаз гольф'],
 hoodie:['Худі / світшот','top',1,['casual','sport'],'hoodie sweatshirt худі світшот'],sporttop:['Спортивний верх','top',1,['sport'],'sport training спорт'],
 trousers:['Класичні штани','bottom',5,['classic','evening'],'trousers штани брюки'],chinos:['Чіноси','bottom',3,['smart','casual'],'chino чінос'],
 jeans:['Джинси','bottom',2,['casual','smart'],'jeans джинс'],shorts:['Шорти','bottom',1,['casual','sport'],'shorts шорт'],joggers:['Спортивні штани','bottom',1,['sport','casual'],'joggers jogger спортивн'],
 oxfords:['Оксфорди / дербі','shoes',5,['classic','evening'],'derby туфл oxfords'],loafers:['Лофери','shoes',4,['smart','classic','evening'],'loafer лофер мокас'],
 chelsea:['Челсі','shoes',3,['smart','casual','evening'],'chelsea челсі'],boots:['Черевики','shoes',2,['casual'],'boots черевик ботин'],
 sneakers:['Кеди','shoes',2,['casual','smart'],'sneaker кеди'],runners:['Кросівки','shoes',1,['sport','casual'],'running trainers кросів'],
 tie:['Краватка','acc',5,['classic','evening'],'tie крават'],belt:['Ремінь','acc',3,['classic','smart','casual'],'belt ремін пояс'],
 watch:['Годинник','acc',3,['classic','smart','casual','evening'],'watch годинник'],scarf:['Шарф','acc',3,['smart','casual','classic'],'scarf шарф'],cap:['Кепка / шапка','acc',1,['casual','sport'],'cap hat кепк шапк']};
const EVS={
 office:{n:'Офіс',f:[3,4],s:['classic','smart']},business:{n:'Ділова зустріч',f:[4,5],s:['classic'],outer:1},
 date:{n:'Побачення',f:[3,4],s:['smart','evening','casual']},dinner:{n:'Ресторан',f:[3,4],s:['smart','evening','classic']},
 party:{n:'Вечірка',f:[2,4],s:['evening','smart','casual']},wedding:{n:'Весілля / урочистість',f:[4,5],s:['classic','evening'],outer:1},
 walk:{n:'Прогулянка',f:[1,3],s:['casual','smart']},travel:{n:'Подорож',f:[1,3],s:['casual','sport']},sport:{n:'Спорт',f:[1,2],s:['sport']}};

/* ================= state & local storage ================= */
const m=new Date().getMonth();
let S={items:{},outfits:{},settings:{}};
const ui={tab:'looks',ev:'office',season:m<2||m===11?'winter':m<5||m>7?'demi':'summer',catF:'all',shown:[],used:new Set(),cur:[],ai:null};
const live=o=>Object.entries(o).filter(([,v])=>v&&!v.del);
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
let idbP=null;
function idb(){if(!idbP)idbP=new Promise((ok,no)=>{try{const r=indexedDB.open('wardrobe',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});return idbP}
async function idbGet(k){const d=await idb();return new Promise((ok,no)=>{const r=d.transaction('kv').objectStore('kv').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function idbSet(k,v){const d=await idb();return new Promise((ok,no)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
let localOk=true;
function persist(){idbSet('state',S).catch(()=>{localOk=false;render()})}
function change(kind,id,data){
  const now=Date.now();
  if(kind==='settings')S.settings={...data,u:now};
  else S[kind][id]=data?{...data,u:now}:{del:1,u:now};
  persist();scheduleUpload();render();
}
function merge(remote){
  let localNewer=false;
  for(const k of ['items','outfits']){
    const L=S[k],R=(remote&&remote[k])||{};
    for(const id in R)if(!L[id]||(R[id].u||0)>(L[id].u||0))L[id]=R[id];
    for(const id in L)if(!R[id]||(L[id].u||0)>(R[id].u||0))localNewer=true;
  }
  const rs=(remote&&remote.settings)||{};
  if((rs.u||0)>(S.settings.u||0))S.settings=rs;else if((S.settings.u||0)>(rs.u||0))localNewer=true;
  return localNewer;
}

/* ================= Google auth (OAuth implicit redirect) ================= */
let tok=null;try{tok=JSON.parse(ls.get('wd_tok')||'null')}catch(e){}
const tokValid=()=>tok&&tok.t&&tok.exp>Date.now()+60000;
const email=()=>ls.get('wd_email')||'';
function signIn(after,switchAcct){
  if(!CFG.clientId){topMsg('Вхід через Google ще не налаштований: у файлі config.js немає Client ID. Інструкція є в README.');return}
  const state=Math.random().toString(36).slice(2)+Date.now().toString(36);
  try{sessionStorage.setItem('wd_state',state);sessionStorage.setItem('wd_after',after||'')}catch(e){}
  const p=new URLSearchParams({client_id:CFG.clientId,redirect_uri:BASE,response_type:'token',scope:SCOPES,include_granted_scopes:'true',state});
  if(switchAcct||!email())p.set('prompt','select_account consent');else p.set('login_hint',email());
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?'+p);
}
function readRedirect(){
  if(!location.hash||location.hash.length<2)return null;
  const h=new URLSearchParams(location.hash.slice(1));
  if(!h.get('access_token')&&!h.get('error'))return null;
  let st='',after='';try{st=sessionStorage.getItem('wd_state');after=sessionStorage.getItem('wd_after')||''}catch(e){}
  history.replaceState(null,'',location.pathname+location.search);
  if(h.get('error')){topMsg(h.get('error')==='access_denied'?'Ви не дали доступ до Google Drive. Без нього застосунок працює лише на цьому пристрої.':'Google повернув помилку входу: '+h.get('error'));return null}
  if(!st||h.get('state')!==st){topMsg('Вхід не вдалося перевірити. Спробуйте увійти ще раз.');return null}
  const granted=(h.get('scope')||'');
  if(!granted.includes('drive.readonly')||!granted.includes('drive.appdata'))topMsg('Google видав не всі дозволи. Увійдіть ще раз і поставте всі галочки доступу до Drive.');
  tok={t:h.get('access_token'),exp:Date.now()+(+h.get('expires_in')||3600)*1000};ls.set('wd_tok',JSON.stringify(tok));
  return {after};
}
function signOut(){
  if(tok&&tok.t)fetch('https://oauth2.googleapis.com/revoke?token='+encodeURIComponent(tok.t),{method:'POST'}).catch(()=>{});
  tok=null;ls.set('wd_tok',null);ls.set('wd_email',null);remoteId=null;render();
}
async function gapi(url,opt={}){
  if(!tokValid())throw {code:'auth'};
  let r;try{r=await fetch(url.startsWith('http')?url:DRIVE+url,{...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+tok.t}})}catch(e){throw {code:'net'}}
  if(r.status===401){tok=null;ls.set('wd_tok',null);throw {code:'auth'}}
  if(!r.ok){let msg='';try{msg=(await r.json()).error.message}catch(e){}throw {code:'http',status:r.status,message:msg}}
  return r;
}
function errText(e){
  if(!e)return 'Невідома помилка.';
  if(e.code==='auth')return 'Сесія Google завершилась. Увійдіть ще раз.';
  if(e.code==='net')return 'Немає з’єднання з Google. Перевірте інтернет.';
  if(e.status===403)return 'Google не дає доступу ('+(e.message||'403')+'). Перевірте, що Google Drive API увімкнено в проєкті і що ви дали всі дозволи.';
  if(e.status===404)return 'Папку або файл не знайдено в цьому акаунті Google.';
  return 'Помилка Google Drive '+(e.status||'')+': '+(e.message||'');
}

/* ================= cloud copy of the wardrobe (appDataFolder) ================= */
let remoteId=null,upTimer=null,syncing=false,cloudState='';
async function remoteFind(){const r=await gapi('files?spaces=appDataFolder&fields=files(id)&q='+encodeURIComponent("name='wardrobe.json'"));const j=await r.json();return (j.files||[])[0]||null}
async function pull(){const f=await remoteFind();if(!f){remoteId=null;return null}remoteId=f.id;return (await gapi('files/'+f.id+'?alt=media')).json()}
async function push(){
  const body=JSON.stringify(S);
  if(remoteId){await gapi('https://www.googleapis.com/upload/drive/v3/files/'+remoteId+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':'application/json'},body});return}
  const b='wd'+Date.now();const meta=JSON.stringify({name:'wardrobe.json',parents:['appDataFolder']});
  const r=await gapi('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--`});
  remoteId=(await r.json()).id;
}
function scheduleUpload(){clearTimeout(upTimer);if(tokValid()){cloudState='pending';upTimer=setTimeout(cloudSync,2500)}else cloudState='local'}
async function cloudSync(){
  if(!tokValid()){cloudState='local';render();return}
  if(syncing){clearTimeout(upTimer);upTimer=setTimeout(cloudSync,1500);return}
  syncing=true;cloudState='busy';renderSub();
  try{const remote=await pull();const newer=remote?merge(remote):true;persist();if(newer)await push();cloudState='ok';ls.set('wd_synced',String(Date.now()))}
  catch(e){cloudState='err';topMsg(errText(e),e.code==='auth'?'login':'')}
  syncing=false;render();
}

/* ================= Drive photo folder ================= */
async function whoami(){try{const j=await (await gapi('about?fields=user(emailAddress)')).json();if(j.user&&j.user.emailAddress)ls.set('wd_email',j.user.emailAddress)}catch(e){}}
async function listFolders(q){
  let query="mimeType='application/vnd.google-apps.folder' and trashed=false";
  if(q)query+=" and name contains '"+q.replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'";
  const r=await gapi('files?pageSize=40&orderBy=modifiedTime%20desc&fields=files(id,name)&q='+encodeURIComponent(query));
  return (await r.json()).files||[];
}
async function folderDialog(){
  if(!tokValid()){signIn('pick');return}
  $('#fq').value='';$('#fold').showModal();await showFolders('');
}
async function showFolders(q){
  $('#fres').innerHTML='<p class="note">Завантажую папки…</p>';
  try{const fs=await listFolders(q);$('#fres').innerHTML=fs.length?fs.map(f=>`<button class="btn ghost" type="button" data-fid="${esc(f.id)}" data-fname="${esc(f.name)}">${esc(f.name)}</button>`).join(''):'<p class="note">Папок не знайдено.</p>'}
  catch(e){$('#fres').innerHTML=`<div class="alert warn">${esc(errText(e))}</div>`}
}
async function findFolder(){
  const raw=$('#fq').value.trim();
  const link=raw.match(/folders\/([A-Za-z0-9_-]{10,})/)||raw.match(/[?&]id=([A-Za-z0-9_-]{10,})/);
  if(!link){showFolders(raw);return}
  try{const f=await (await gapi('files/'+encodeURIComponent(link[1])+'?fields=id,name,mimeType')).json();
    if(f.mimeType!=='application/vnd.google-apps.folder'){$('#fres').innerHTML='<div class="alert warn">Це посилання не на папку.</div>';return}
    chooseFolder(f.id,f.name)}
  catch(e){$('#fres').innerHTML=`<div class="alert warn">${esc(errText(e))}</div>`}
}
function chooseFolder(id,name){change('settings',null,{...S.settings,folderId:id,folderName:name});$('#fold').close();folderSync()}
let fsync=false;
async function folderSync(){
  if(fsync||!S.settings.folderId)return;
  if(!tokValid()){signIn('sync');return}
  fsync=true;msg('wardMsg','Перевіряю нові фото в папці…');
  try{
    const fid=S.settings.folderId.replace(/'/g,"\\'");let token='',files=[];
    do{const r=await gapi('files?pageSize=200&fields=nextPageToken,files(id,name,mimeType)&q='+encodeURIComponent(`'${fid}' in parents and mimeType contains 'image/' and trashed=false`)+(token?'&pageToken='+encodeURIComponent(token):''));
      const j=await r.json();files.push(...(j.files||[]));token=j.nextPageToken||''}while(token&&files.length<1000);
    const have=new Set(Object.values(S.items).map(i=>i.fileId).filter(Boolean));let added=0;const now=Date.now();
    for(const f of files){if(have.has(f.id))continue;
      const name=String(f.name||'Річ').replace(/\.[a-z0-9]{2,5}$/i,'').replace(/[_-]+/g,' ').slice(0,60);
      const type=guess(name),t=TYPES[type];const it={name,fileId:f.id,added:now+added,seasons:['winter','demi','summer'],styles:t?[...t[3]]:[],u:now};
      if(t){it.type=type;it.cat=t[1];it.formality=t[2]}const c=guessColor(name);if(c)it.color=c;
      S.items['d_'+f.id.replace(/[^A-Za-z0-9_-]/g,'')]=it;added++}
    S.settings={...S.settings,synced:now,u:now};persist();scheduleUpload();
    msg('wardMsg',added?`Нових фото: ${added}. Завантажую їх…`:`Нових фото немає. Усього в папці: ${files.length}.`);
    render();await loadThumbs();
    if(added)msg('wardMsg',`Додано речей: ${added}. Відкрийте ті, що з позначкою «Без тегів», і вкажіть тип та колір.`);
  }catch(e){msg('wardMsg',errText(e),true)}
  fsync=false;render();
}
let thumbRun=false;
async function loadThumbs(){
  if(thumbRun||!tokValid())return;thumbRun=true;
  const q=live(S.items).filter(([,i])=>i.fileId&&!i.thumb&&!i.thumbErr);
  const work=async()=>{while(q.length){const [id]=q.shift();const cur=S.items[id];if(!cur)continue;
    try{const blob=await (await gapi('files/'+encodeURIComponent(cur.fileId)+'?alt=media')).blob();const url=URL.createObjectURL(blob);
      try{S.items[id]={...S.items[id],thumb:await shrink(url),u:Date.now()}}finally{URL.revokeObjectURL(url)}}
    catch(e){if(e&&e.code==='auth'){q.length=0;break}S.items[id]={...S.items[id],thumbErr:1,u:Date.now()}}
    persist();render()}};
  await Promise.all([work(),work(),work()]);thumbRun=false;scheduleUpload();
}

/* ================= photos from camera / gallery ================= */
function shrink(src){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const k=Math.min(1,380/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.75))};im.onerror=()=>no(new Error('decode'));im.src=src})}
async function addPhotos(files){
  files=[...files];if(!files.length)return;msg('wardMsg',`Обробляю фото: ${files.length}…`);let ok=0,single=null;
  for(const f of files){const url=URL.createObjectURL(f);
    try{const t=await shrink(url);const it={name:'Річ '+(live(S.items).length+ok+1),thumb:t,added:Date.now()+ok,seasons:['winter','demi','summer'],styles:[]};const id='p_'+Date.now().toString(36)+ok;
      if(files.length===1)single={id,it};else S.items[id]={...it,u:Date.now()};ok++}
    catch(e){}finally{URL.revokeObjectURL(url)}}
  if(single){msg('wardMsg','');openEdit(null,single.it,single.id);if(aiKey())editAi();return}
  persist();scheduleUpload();ui.catF='none';
  msg('wardMsg',ok?`Додано речей: ${ok}. Відкрийте кожну з позначкою «Без тегів» і вкажіть тип та колір.`:'Не вдалося відкрити фото. Спробуйте JPEG або PNG.',!ok);render();
}
function guess(name){const n=name.toLowerCase();for(const [k,t] of Object.entries(TYPES))if(t[4].split(' ').some(w=>n.includes(w)))return k;return ''}
function guessColor(name){const n=name.toLowerCase();const map={black:'black чорн',white:'white біл',grey:'grey gray сір',navy:'navy темно-син',lightblue:'light blue блакит',denim:'denim',beige:'beige беж',khaki:'khaki хакі',brown:'brown коричн',olive:'olive олив',burgundy:'burgundy бордо',red:'red червон',green:'green зелен',blue:'blue син',yellow:'yellow жовт',orange:'orange помаранч',pink:'pink рожев',purple:'purple фіолет'};for(const [k,w] of Object.entries(map))if(w.split(' ').some(x=>n.includes(x)))return k;return ''}

/* ================= outfit rules ================= */
const tagged=i=>i.cat&&i.color;
function itemFit(i,ev){const f=i.formality||3;const d=f<ev.f[0]?ev.f[0]-f:f>ev.f[1]?f-ev.f[1]:0;const sty=(i.styles||[]).some(s=>ev.s.includes(s));return {sc:-d*3+(i.styles&&i.styles.length?(sty?2:-2):0),d,sty}}
const inSeason=(i,s)=>!i.seasons||!i.seasons.length||i.seasons.includes(s);
function scoreCombo(list,ev){
  let sc=0,pen=0;const why=[];
  for(const i of list){const f=itemFit(i,ev);sc+=f.sc;if(f.d){pen++;why.push(`${i.name}: формальність ${i.formality}, а треба ${ev.f[0]}–${ev.f[1]}`)}if(i.styles&&i.styles.length&&!f.sty)pen++}
  const cols=list.map(i=>i.color);const acc=cols.filter(c=>COLM[c]&&!COLM[c].neu);const pats=cols.filter(c=>c==='pattern').length;
  if(acc.length===0){sc+=1;why.push('Нейтральна гама, усе поєднується')}
  else if(acc.length===1){sc+=2;why.push(`Один акцент: ${COLM[acc[0]].n.toLowerCase()}`)}
  else if(acc.length===2&&pats<2){sc-=1;pen++;why.push('Два яскраві кольори, сміливо')}
  else{sc-=4;pen++;why.push('Забагато яскравих кольорів')}
  if(pats>1){sc-=3;pen++;why.push('Два візерунки сперечаються')}
  const by=Object.fromEntries(list.map(i=>[i.cat,i]));
  if(by.top&&by.bottom&&by.top.color===by.bottom.color&&by.top.color!=='denim'&&!COLM[by.top.color]?.neu){sc-=2;pen++;why.push('Верх і низ одного яскравого кольору')}
  if(by.shoes&&by.bottom&&by.shoes.color==='brown'&&by.bottom.color==='black'){sc-=2;pen++;why.push('Коричневе взуття з чорними штанами')}
  if(by.top&&by.bottom&&[by.top.color,by.bottom.color].sort().join()==='black,navy'){sc-=1;pen++;why.push('Чорний з темно-синім зливаються')}
  if(by.shoes&&by.bottom&&Math.abs((by.shoes.formality||3)-(by.bottom.formality||3))>2){sc-=2;pen++;why.push('Взуття не того рівня, що штани')}
  const fs=list.map(i=>i.formality||3);const spread=Math.max(...fs)-Math.min(...fs);
  if(spread<=1){sc+=2;why.unshift('Речі одного рівня формальності')}else if(spread>2){sc-=2;pen++}
  const dark=['black','navy','brown','denim','olive','burgundy'];
  if(by.top&&by.bottom&&dark.includes(by.top.color)!==dark.includes(by.bottom.color)){sc+=1;why.push('Контраст світлого і темного')}
  return {sc,pen,why};
}
function generate(){
  const ev=EVS[ui.ev];const pool=live(S.items).map(([id,i])=>({...i,id})).filter(i=>tagged(i)&&inSeason(i,ui.season));
  const by={};for(const c in CATS)by[c]=pool.filter(i=>i.cat===c).sort((a,b)=>itemFit(b,ev).sc-itemFit(a,ev).sc).slice(0,10);
  const needOuter=ui.season==='winter';if(needOuter)by.outer=by.outer.filter(i=>i.type!=='blazer');
  const miss=['top','bottom','shoes'].filter(c=>!by[c].length);if(needOuter&&!by.outer.length)miss.push('outer');
  if(miss.length)return {miss};
  const outers=needOuter?by.outer:[null,...by.outer.slice(0,6)];const res=[];
  for(const t of by.top)for(const b of by.bottom)for(const s of by.shoes)for(const o of outers){
    const list=[o,t,b,s].filter(Boolean);const r=scoreCombo(list,ev);
    if(ev.outer&&!o){r.sc-=2;r.pen++;r.why.push('Для цієї події краще додати піджак')}
    if(o&&!needOuter&&!ev.outer&&itemFit(o,ev).sc<=0)r.sc-=1;
    r.sc-=list.filter(i=>ui.used.has(i.id)).length*1.5;
    res.push({list,...r,key:list.map(i=>i.id).join('|')});
  }
  res.sort((a,b)=>b.sc-a.sc);const pick=[];
  for(const r of res){if(ui.shown.includes(r.key))continue;if(pick.some(p=>p.list.filter(i=>r.list.includes(i)).length>=2))continue;pick.push(r);if(pick.length===3)break}
  for(const p of pick){let best=null,bs=0;for(const a of by.acc){const f=itemFit(a,ev);const c=scoreCombo([...p.list,a],ev);const g=f.sc+(c.sc-p.sc);if(f.sc>=1&&g>bs){bs=g;best=a}}if(best)p.list.push(best)}
  return {pick,total:res.length};
}

/* ================= AI: OpenAI (ChatGPT) API, key kept on this device only ================= */
const OAI='https://api.openai.com/v1/';
const aiKey=()=>ls.get('wd_ai_key')||'';
const aiModel=()=>ls.get('wd_ai_model')||'gpt-5-mini';
const hasThumb=i=>typeof i.thumb==='string'&&i.thumb.startsWith('data:image/');
const genericName=n=>!n||/^\s*(img|dsc|pxl|photo|image|screenshot|whatsapp|річ|нова річ|\d)/i.test(n);
async function oai(path,body,key){
  key=key||aiKey();if(!key)throw {ai:'nokey'};
  let r;try{r=await fetch(OAI+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined})}catch(e){throw {ai:'net'}}
  if(!r.ok){let m='';try{m=(await r.json()).error.message||''}catch(e){}throw {ai:'http',status:r.status,message:m}}
  return r.json();
}
function aiErrText(e){
  if(!e||!e.ai)return 'Помилка ШІ.';
  if(e.ai==='nokey')return 'Спершу додайте ключ OpenAI: кнопка «ШІ» вгорі.';
  if(e.ai==='net')return 'Немає з’єднання з OpenAI. Перевірте інтернет.';
  if(e.ai==='bad')return 'ChatGPT повернув незрозумілу відповідь. Спробуйте ще раз.';
  if(e.status===401)return 'OpenAI не прийняв ключ. Перевірте його в налаштуваннях «ШІ».';
  if(e.status===429)return 'OpenAI відмовив: забагато запитів або на балансі API закінчились кошти. '+(e.message||'');
  if(e.status===404||(e.status===400&&/model/i.test(e.message||'')))return 'Модель «'+aiModel()+'» недоступна для вашого ключа. Виберіть іншу в налаштуваннях «ШІ». '+(e.message||'');
  return 'Помилка OpenAI '+(e.status||'')+': '+(e.message||'');
}
async function aiJSON(messages){
  const j=await oai('chat/completions',{model:aiModel(),messages,response_format:{type:'json_object'}});
  const c=j&&j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content;
  try{const o=JSON.parse(c);if(o&&typeof o==='object')return o}catch(e){}
  throw {ai:'bad'};
}
const TAG_SYS=`Ти стиліст чоловічого гардеробу. На фото одна річ: одяг, взуття або аксесуар. Визнач її і поверни лише JSON:
{"name":"коротка назва українською, 2-4 слова, з кольором","type":"ключ з TYPES","color":"ключ з COLORS (основний колір; pattern якщо помітний візерунок)","formality":1-5,"styles":["ключі зі STYLES"],"seasons":["ключі з SEASONS"]}
formality: 1 спорт, 2 кежуал, 3 смарт-кежуал, 4 діловий, 5 костюм.
TYPES: ${Object.entries(TYPES).map(([k,t])=>k+'='+t[0]).join(', ')}
COLORS: ${COL.map(c=>c[0]+'='+c[1]).join(', ')}
STYLES: ${Object.entries(STY).map(([k,n])=>k+'='+n).join(', ')}
SEASONS: ${Object.entries(SEA).map(([k,n])=>k+'='+n).join(', ')}
Якщо на фото немає речі одягу, поверни {"type":""}.`;
async function aiTag(thumb){
  const j=await aiJSON([{role:'system',content:TAG_SYS},{role:'user',content:[{type:'text',text:'Визнач цю річ і поверни JSON.'},{type:'image_url',image_url:{url:thumb,detail:'low'}}]}]);
  const t=TYPES[j.type];if(!t)return null;
  const arr=(v,dict)=>(Array.isArray(v)?v:[]).filter(s=>dict[s]);
  const out={type:j.type,cat:t[1],formality:[1,2,3,4,5].includes(+j.formality)?+j.formality:t[2],styles:arr(j.styles,STY),seasons:arr(j.seasons,SEA)};
  if(!out.styles.length)out.styles=[...t[3]];if(!out.seasons.length)out.seasons=['winter','demi','summer'];
  if(COLM[j.color])out.color=j.color;
  if(typeof j.name==='string'&&j.name.trim())out.aiName=j.name.trim().slice(0,60);
  return out;
}
let aiTagging=false;
async function aiTagAll(){
  if(!aiKey()){openAi();return}
  if(aiTagging)return;aiTagging=true;$('#aiTagAll').disabled=true;
  const q=live(S.items).filter(([,i])=>!tagged(i)&&hasThumb(i));let done=0,fail=0,stop=null;
  for(const [id] of q){
    const cur=S.items[id];if(!cur||cur.del)continue;
    msg('wardMsg',`ШІ розпізнає речі: ${done+fail+1} з ${q.length}…`);
    try{const r=await aiTag(cur.thumb);if(!r){fail++;continue}
      const {aiName,...tags}=r;const now=S.items[id];
      S.items[id]={...now,...tags,...(aiName&&genericName(now.name)?{name:aiName}:{}),u:Date.now()};done++;persist();render()}
    catch(e){if(e.ai==='bad'){fail++;continue}stop=e;break}
  }
  aiTagging=false;$('#aiTagAll').disabled=false;scheduleUpload();
  if(stop)msg('wardMsg',(done?`Розпізнано речей: ${done}. `:'')+aiErrText(stop),true);
  else msg('wardMsg',`ШІ розпізнав речей: ${done}${fail?`, не впізнав: ${fail}`:''}. Перевірте теги: відкрийте річ, щоб виправити.`,!done&&fail>0);
  render();
}
const AI_SYS=`Ти особистий стиліст чоловіка. Збирай образи ЛИШЕ з речей його гардероба зі списку (у кожної є id). Враховуй подію, погоду, сезон, формальність, поєднання кольорів. Кожен образ: верх, низ, взуття; за потреби верхній одяг і один аксесуар. Образи мають відрізнятися між собою.
Поверни лише JSON: {"outfits":[{"title":"коротка назва","ids":["id","id"],"why":"1-2 речення українською, чому це працює"}],"note":"необов'язково: якої речі бракує, щоб було краще"}
Дай 2-3 образи. Якщо зібрати неможливо, поверни порожній outfits і поясни в note.`;
async function aiStylist(){
  const q=$('#aiQ').value.trim();if(!q){$('#aiQ').focus();return}
  if(!aiKey()){openAi();return}
  const items=live(S.items).map(([id,i])=>({...i,id})).filter(tagged);
  const cats=new Set(items.map(i=>i.cat));
  if(!cats.has('top')||!cats.has('bottom')||!cats.has('shoes')){msg('aiMsg','Для ШІ-стиліста потрібні речі з тегами: щонайменше верх, низ і взуття.',true);return}
  const list=items.map(i=>[i.id,i.name,TYPES[i.type]?TYPES[i.type][0]:CATS[i.cat],COLM[i.color].n,'формальність '+(i.formality||3),(i.styles||[]).map(s=>STY[s]).join('/'),(i.seasons||[]).map(s=>SEA[s]).join('/')].join(' | ')).join('\n');
  const b=$('#aiGo');b.disabled=true;b.textContent='ШІ думає…';msg('aiMsg','');ui.ai=null;renderAi();
  try{
    const j=await aiJSON([{role:'system',content:AI_SYS},{role:'user',content:`Запит: ${q}\nСезон, вибраний у застосунку: ${SEA[ui.season]}.\nГардероб (id | назва | тип | колір | формальність | стилі | сезони):\n${list}`}]);
    const outs=(Array.isArray(j.outfits)?j.outfits:[]).map(o=>({title:String(o.title||'Образ').slice(0,60),why:String(o.why||'').slice(0,400),
      list:[...new Set(Array.isArray(o.ids)?o.ids.map(String):[])].map(id=>S.items[id]&&!S.items[id].del&&{...S.items[id],id}).filter(Boolean)})).filter(o=>o.list.length>=2).slice(0,4);
    ui.ai={q,outs};
    if(!outs.length)msg('aiMsg',j.note?String(j.note):'ШІ не зміг зібрати образ з ваших речей. Спробуйте сформулювати запит інакше.',true);
    else if(j.note)msg('aiMsg','Порада стиліста: '+String(j.note));
  }catch(e){msg('aiMsg',aiErrText(e),true)}
  b.disabled=false;b.textContent='Підібрати з ШІ';renderAi();
}
function renderAi(){const a=ui.ai;$('#aiOuts').innerHTML=a&&a.outs.length?a.outs.map((o,n)=>outfitCard(o.list,null,o.why?[o.why]:[],o.title,`<button class="btn" type="button" data-aisave="${n}">Зберегти образ</button>`)).join(''):''}
function pickModel(ids){
  const ok=ids.filter(id=>/^(gpt-\d|o\d)/.test(id)&&!/(audio|realtime|tts|transcribe|search|image|embed|instruct|codex|nano|oss|\d{4}-\d{2}-\d{2})/.test(id));
  const ver=id=>{const m=id.match(/^gpt-(\d+(?:\.\d+)?)/);return m?+m[1]:0};
  ok.sort((a,b)=>ver(b)-ver(a)||a.length-b.length||a.localeCompare(b));
  return {list:ok,best:ok.find(id=>/^gpt-[\d.]+-mini$/.test(id))||ok.find(id=>/^gpt-[\d.]+$/.test(id))||ok[0]||''};
}
function openAi(){$('#aiKey').value=aiKey();$('#aiModel').value=ls.get('wd_ai_model')||'';$('#aiModel').placeholder='Виберу автоматично';msg('aiDlgMsg','');$('#aiDel').hidden=!aiKey();$('#aiDlg').showModal()}

/* ================= render ================= */
function msg(where,text,warn){$('#'+where).innerHTML=text?`<div class="alert${warn?' warn':''}">${esc(text)}</div>`:''}
function topMsg(text,action){$('#topMsg').innerHTML=text?`<div class="alert warn">${esc(text)}${action==='login'?'<br><button class="btn" type="button" data-login="1">Увійти з Google</button>':''}</div>`:''}
function thumbHTML(i){
  const t=typeof i.thumb==='string'&&i.thumb.startsWith('data:image/')?i.thumb:'';
  if(t)return `<img alt="${esc(i.name)}" src="${esc(t)}">`;
  if(i.fileId&&!i.thumbErr)return '<div class="ph">Фото завантажується…</div>';
  const c=COLM[i.color];return c?`<div class="sw" style="background:${c.h}"></div>`:`<div class="ph">${i.thumbErr?'Фото не відкрилось':'Без фото'}</div>`;
}
const itemTile=i=>`<div class="it">${thumbHTML(i)}<div class="cap">${esc(i.name)}</div></div>`;
function outfitCard(list,pen,why,title,actions){
  const lvl=pen==null?['ok','ШІ']:pen===0?['ok','Точне попадання']:pen===1?['','Добрий варіант']:['warn','Компроміс'];
  const order=['outer','top','bottom','shoes','acc'];const l=[...list].sort((a,b)=>order.indexOf(a.cat)-order.indexOf(b.cat));
  return `<article class="of"><div class="row" style="justify-content:space-between"><h3>${esc(title)}</h3><span class="tag ${lvl[0]}">${lvl[1]}</span></div>
  <div class="lay">${l.map(itemTile).join('')}</div>${why&&why.length?`<ul class="why">${why.slice(0,4).map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:''}<div class="row">${actions}</div></article>`;
}
function renderSub(){
  const n=live(S.items).length;const cs={ok:'збережено в Google Drive',busy:'синхронізація…',pending:'зберігаю…',err:'помилка синхронізації',local:'лише на цьому пристрої'}[cloudState]||(tokValid()?'':'лише на цьому пристрої');
  $('#sub').textContent=(n?`${n} реч.`:'Підбір образів з ваших речей')+(cs?' · '+cs:'')+(localOk?'':' · пам’ять пристрою недоступна');
  const e=email();$('#acct').textContent=tokValid()?(e||'Акаунт Google'):e?'Увійти знову':'Увійти з Google';
}
function renderLooks(){
  $('#evs').innerHTML=Object.entries(EVS).map(([k,e])=>`<button class="chip" type="button" data-ev="${k}" aria-pressed="${k===ui.ev}">${esc(e.n)}</button>`).join('');
  $('#seas').innerHTML=Object.entries(SEA).map(([k,n])=>`<button class="chip" type="button" data-sea="${k}" aria-pressed="${k===ui.season}">${n}</button>`).join('');
  $('#aiHint').textContent=aiKey()?'Модель: '+aiModel()+' · сезон: '+SEA[ui.season].toLowerCase():'Потрібен ключ OpenAI: кнопка «ШІ» вгорі';
  const all=live(S.items).map(([,i])=>i);
  if(!all.length){$('#lookMsg').innerHTML='<div class="alert">У гардеробі ще немає речей. Відкрийте вкладку «Гардероб»: сфотографуйте речі, додайте з галереї або підключіть папку Google Drive.</div>';$('#outs').innerHTML='';$('#more').hidden=true;return}
  const g=generate();
  if(g.miss){$('#lookMsg').innerHTML=`<div class="alert warn">Щоб зібрати образ, бракує речей з тегами в категоріях: <b>${g.miss.map(c=>esc(CATS[c])).join(', ')}</b>${ui.season==='winter'&&g.miss.includes('outer')?' (взимку потрібен теплий верхній одяг)':''}. Відкрийте річ у «Гардеробі» і вкажіть тип та колір.</div>`;$('#outs').innerHTML='';$('#more').hidden=true;return}
  const untag=all.filter(i=>!tagged(i)).length;
  $('#lookMsg').innerHTML=untag?`<p class="note">Речей без тегів: ${untag}. Вони не беруть участі в підборі.</p>`:'';
  if(!g.pick.length){$('#outs').innerHTML='<div class="empty">Ви переглянули всі комбінації. Змініть подію або сезон.</div>';$('#more').hidden=true;return}
  ui.cur=g.pick;
  $('#outs').innerHTML=g.pick.map((p,n)=>outfitCard(p.list,p.pen,p.why,`Варіант ${n+1}`,`<button class="btn" type="button" data-save="${n}">Зберегти образ</button>`)).join('');
  $('#more').hidden=g.total<=ui.shown.length+g.pick.length;
}
function renderWard(){
  const s=S.settings;
  $('#drv').innerHTML=s.folderId?`<b>${esc(s.folderName)}</b>${s.synced?` · перевірено ${esc(new Date(s.synced).toLocaleString('uk-UA',{dateStyle:'short',timeStyle:'short'}))}`:''}`:'Не вибрана. Нові фото з неї підтягуватимуться автоматично.';
  $('#sync').hidden=!s.folderId;
  const all=live(S.items).map(([id,i])=>({...i,id}));
  const cnt=c=>all.filter(i=>c==='all'?1:c==='none'?!tagged(i):i.cat===c).length;
  const toTag=all.filter(i=>!tagged(i)&&hasThumb(i)).length;$('#aiTagRow').hidden=!toTag;
  if(!aiTagging)$('#aiTagAll').textContent=`Розпізнати речі без тегів з ШІ · ${toTag}`;
  $('#cats').innerHTML=[['all','Усі'],...Object.entries(CATS),['none','Без тегів']].map(([k,n])=>`<button class="chip" type="button" data-cat="${k}" aria-pressed="${k===ui.catF}">${esc(n)} · ${cnt(k)}</button>`).join('');
  const list=all.filter(i=>ui.catF==='all'?1:ui.catF==='none'?!tagged(i):i.cat===ui.catF).sort((a,b)=>(a.added||0)-(b.added||0));
  $('#items').innerHTML=list.length?list.map(i=>`<button class="card" type="button" data-item="${esc(i.id)}"><div class="it">${thumbHTML(i)}${tagged(i)?'':'<span class="flag">Без тегів</span>'}</div><div class="meta"><b>${esc(i.name)}</b><span>${COLM[i.color]?`<i class="dot" style="background:${COLM[i.color].h}"></i>`:''}${esc(TYPES[i.type]?TYPES[i.type][0]:CATS[i.cat]||'Тип не вказано')}</span></div></button>`).join(''):`<div class="empty" style="grid-column:1/-1">${all.length?'У цій категорії порожньо.':'Ще немає речей. Сфотографуйте річ або додайте фото з галереї.'}</div>`;
}
function renderSaved(){
  const os=live(S.outfits).sort((a,b)=>(b[1].at||0)-(a[1].at||0));
  $('#savedList').innerHTML=os.length?os.map(([id,o])=>{const list=(o.ids||[]).map(x=>S.items[x]&&!S.items[x].del&&{...S.items[x],id:x}).filter(Boolean);
    const ai=o.ev==='ai';
    return outfitCard(list,ai?null:o.pen||0,ai&&o.why?[o.why]:[],(ai?(o.title||'Образ від ШІ'):(EVS[o.ev]?.n||'Образ'))+' · '+(SEA[o.season]||''),`<button class="btn ghost" type="button" data-unsave="${esc(id)}">Прибрати</button>`)}).join(''):'<div class="empty" style="grid-column:1/-1">Збережені образи з’являться тут.</div>';
}
function render(){renderSub();if(ui.tab==='looks')renderLooks();else if(ui.tab==='ward')renderWard();else renderSaved()}
function setTab(t){ui.tab=t;for(const b of document.querySelectorAll('.tabs button'))b.setAttribute('aria-selected',b.dataset.tab===t);for(const s of ['looks','ward','saved'])$('#'+s).hidden=s!==t;render()}

/* ================= item editor ================= */
let eId=null,eNew=null,eDraft=null;
function openEdit(id,preset,newId){
  eId=id;eNew=newId||null;const i=id?S.items[id]:preset||{name:'Нова річ',added:Date.now()};
  eDraft={...i,styles:[...(i.styles||[])],seasons:[...(i.seasons||['winter','demi','summer'])]};delete eDraft.u;
  $('#eTitle').textContent=id?'Річ':'Нова річ';$('#eName').value=eDraft.name||'';$('#eDel').hidden=!id;msg('eMsg','');
  $('#eType').innerHTML='<option value="">Оберіть тип…</option>'+Object.entries(CATS).map(([c,n])=>`<optgroup label="${n}">${Object.entries(TYPES).filter(t=>t[1][1]===c).map(([k,t])=>`<option value="${k}"${k===eDraft.type?' selected':''}>${t[0]}</option>`).join('')}</optgroup>`).join('');
  drawEdit();$('#edit').showModal();
}
function drawEdit(){
  const d=eDraft;$('#ePrev').innerHTML=`<div class="it" style="border:0;height:100%">${thumbHTML(d)}</div>`;$('#eAi').hidden=!hasThumb(d);$('#eType').value=d.type||'';
  $('#eCol').innerHTML=COL.map(c=>`<button type="button" title="${c[1]}" aria-label="${c[1]}" data-col="${c[0]}" aria-pressed="${d.color===c[0]}" style="background:${c[2]}"></button>`).join('');
  $('#eForm').innerHTML=[1,2,3,4,5].map(n=>`<button type="button" class="chip" data-form="${n}" aria-pressed="${d.formality===n}">${n}</button>`).join('');
  $('#eSty').innerHTML=Object.entries(STY).map(([k,n])=>`<button type="button" class="chip" data-sty="${k}" aria-pressed="${d.styles.includes(k)}">${n}</button>`).join('');
  $('#eSea').innerHTML=Object.entries(SEA).map(([k,n])=>`<button type="button" class="chip" data-esea="${k}" aria-pressed="${d.seasons.includes(k)}">${n}</button>`).join('');
}

/* ================= events ================= */
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.tab)setTab(d.tab);
  else if(d.ev){ui.ev=d.ev;ui.shown=[];ui.used=new Set();render()}
  else if(d.sea){ui.season=d.sea;ui.shown=[];ui.used=new Set();render()}
  else if(d.save!==undefined){const p=ui.cur[+d.save];if(!p)return;change('outfits','o_'+Date.now().toString(36),{ids:p.list.map(i=>i.id),ev:ui.ev,season:ui.season,pen:p.pen,at:Date.now()});}
  else if(d.unsave)change('outfits',d.unsave,null);
  else if(d.cat){ui.catF=d.cat;render()}
  else if(d.item)openEdit(d.item);
  else if(d.col){eDraft.color=d.col;drawEdit()}
  else if(d.form){eDraft.formality=+d.form;drawEdit()}
  else if(d.sty){const s=eDraft.styles;s.includes(d.sty)?s.splice(s.indexOf(d.sty),1):s.push(d.sty);drawEdit()}
  else if(d.esea){const s=eDraft.seasons;s.includes(d.esea)?s.splice(s.indexOf(d.esea),1):s.push(d.esea);drawEdit()}
  else if(d.fid)chooseFolder(d.fid,d.fname);
  else if(d.aisave!==undefined){const o=ui.ai&&ui.ai.outs[+d.aisave];if(!o)return;change('outfits','o_'+Date.now().toString(36),{ids:o.list.map(i=>i.id),ev:'ai',q:ui.ai.q,title:o.title,why:o.why,season:ui.season,pen:0,at:Date.now()});b.textContent='Збережено';b.disabled=true}
  else if(d.login)signIn('');
});
$('#more').onclick=()=>{for(const p of ui.cur){ui.shown.push(p.key);p.list.forEach(i=>ui.used.add(i.id))}render()};
$('#eType').onchange=()=>{const k=$('#eType').value,t=TYPES[k];eDraft.type=k;if(t){eDraft.cat=t[1];eDraft.formality=t[2];eDraft.styles=[...t[3]]}drawEdit()};
$('#eCancel').onclick=()=>$('#edit').close();
$('#eSave').onclick=()=>{eDraft.name=$('#eName').value.trim()||'Річ';if(!eDraft.cat){$('#eType').focus();return}change('items',eId||eNew||'p_'+Date.now().toString(36),eDraft);$('#edit').close()};
const delBtn=$('#eDel');
delBtn.onclick=()=>{if(delBtn.dataset.armed){change('items',eId,null);$('#edit').close()}else{delBtn.dataset.armed=1;delBtn.textContent='Точно видалити?'}};
$('#edit').addEventListener('close',()=>{delete delBtn.dataset.armed;delBtn.textContent='Видалити'});
$('#ePhoto').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const url=URL.createObjectURL(f);try{eDraft.thumb=await shrink(url);delete eDraft.thumbErr;drawEdit()}catch(x){}URL.revokeObjectURL(url)};
$('#cam').onchange=e=>{addPhotos(e.target.files);e.target.value=''};
$('#gal').onchange=e=>{addPhotos(e.target.files);e.target.value=''};
$('#addNo').onclick=()=>openEdit(null);
$('#pick').onclick=folderDialog;
$('#sync').onclick=folderSync;
$('#fgo').onclick=findFolder;$('#fq').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();findFolder()}};
$('#fclose').onclick=()=>$('#fold').close();
$('#acct').onclick=()=>{if(!tokValid()){signIn('');return}$('#acctInfo').textContent='Ви увійшли як '+(email()||'користувач Google')+'.';$('#acctDlg').showModal()};
$('#acctClose').onclick=()=>$('#acctDlg').close();
$('#switchAcct').onclick=()=>{$('#acctDlg').close();signIn('',true)};
$('#signOut').onclick=()=>{$('#acctDlg').close();signOut()};
let eAiRun=0;
async function editAi(){
  if(!aiKey()){openAi();return}if(!hasThumb(eDraft))return;
  const run=++eAiRun,draft=eDraft,b=$('#eAi');b.disabled=true;b.textContent='Розпізнаю…';msg('eMsg','');
  try{const r=await aiTag(draft.thumb);if(run!==eAiRun||draft!==eDraft)return;
    if(!r)msg('eMsg','ШІ не впізнав річ на фото. Вкажіть тип вручну.',true);
    else{const {aiName,...tags}=r;Object.assign(eDraft,tags);if(aiName&&genericName($('#eName').value))$('#eName').value=aiName;drawEdit();msg('eMsg','ШІ заповнив теги. Перевірте і натисніть «Зберегти».')}}
  catch(e){if(run===eAiRun)msg('eMsg',aiErrText(e),true)}
  finally{if(run===eAiRun){b.disabled=false;b.textContent='Теги з ШІ'}}
}
$('#eAi').onclick=editAi;
$('#aiBtn').onclick=openAi;
$('#aiClose').onclick=()=>$('#aiDlg').close();
$('#aiDel').onclick=()=>{ls.set('wd_ai_key',null);$('#aiKey').value='';$('#aiDel').hidden=true;msg('aiDlgMsg','Ключ видалено з цього пристрою.');render()};
$('#aiSave').onclick=async()=>{
  const key=$('#aiKey').value.trim();if(!key){$('#aiKey').focus();return}
  const b=$('#aiSave');b.disabled=true;msg('aiDlgMsg','Перевіряю ключ…');
  try{const j=await oai('models',null,key);const ids=(j.data||[]).map(m=>m.id);const p=pickModel(ids);
    $('#aiModels').innerHTML=p.list.map(id=>`<option value="${esc(id)}">`).join('');
    let model=$('#aiModel').value.trim();if(!ids.includes(model))model=p.best||model;$('#aiModel').value=model;
    ls.set('wd_ai_key',key);ls.set('wd_ai_model',model);$('#aiDel').hidden=false;
    msg('aiDlgMsg','Ключ працює. Модель: '+model+'. Можна закривати.');render()}
  catch(e){msg('aiDlgMsg',aiErrText(e),true)}
  b.disabled=false;
};
$('#aiGo').onclick=aiStylist;
$('#aiQ').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();aiStylist()}};
$('#aiTagAll').onclick=aiTagAll;
window.addEventListener('online',()=>{if(tokValid())cloudSync()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&tokValid()&&!syncing)cloudSync()});

/* ================= boot ================= */
(async()=>{
  const back=readRedirect();
  try{const saved=await idbGet('state');if(saved&&saved.items)S={items:saved.items||{},outfits:saved.outfits||{},settings:saved.settings||{}}}catch(e){localOk=false}
  cloudState=tokValid()?'':'local';render();
  if(tokValid()){
    if(back||!email())await whoami();
    await cloudSync();
    if(back&&back.after==='pick'){setTab('ward');folderDialog()}
    else if(S.settings.folderId)folderSync();
    else loadThumbs();
  }
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
}
