{
'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CFG=window.WARDROBE_CONFIG||{};
const BASE=location.origin+location.pathname.replace(/index\.html$/,'');
const SCOPES='https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive.appdata';
const DRIVE='https://www.googleapis.com/drive/v3/';

/* ================= icons ================= */
const svg=(p,sz=22)=>`<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={
 hanger:'<path d="M10 5.5a2 2 0 1 1 2 2v1.8l8.6 6.2a1 1 0 0 1-.6 1.8H4a1 1 0 0 1-.6-1.8L12 9.3"/>',
 spark:'<path d="M11 3l1.9 4.9L17.8 10l-4.9 1.9L11 17l-1.9-5.1L4.2 10l4.9-2.1z"/><path d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
 mirror:'<circle cx="12" cy="7" r="3.2"/><path d="M5 21c.8-4.2 3.6-6.5 7-6.5s6.2 2.3 7 6.5"/>',
 book:'<path d="M6 3.5h12v17l-6-4-6 4z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 unlock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.6-1.8"/>',
 shuffle:'<path d="M3 7h3.5c2 0 3.2 1 4.3 2.6l2.4 3.8C14.3 15 15.5 16 17.5 16H21M3 16h3.5c1.4 0 2.4-.5 3.2-1.3M14 8.3c.8-.8 1.9-1.3 3.5-1.3H21M18 4l3 3-3 3M18 13l3 3-3 3"/>',
 user:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.6 18.4c1.3-1.9 3.2-2.9 5.4-2.9s4.1 1 5.4 2.9"/>',
 camera:'<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 image:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/>',
 drive:'<path d="M8.5 4h7l5 8.5-3.5 6h-10L3.5 12.5z"/><path d="M8.5 4l5 8.5h7M3.5 12.5h10l-3.5 6"/>',
 pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 bookmark:'<path d="M6 3.5h12v17l-6-4-6 4z"/>',
 saved:'<path d="M6 3.5h12v17l-6-4-6 4z" fill="currentColor"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
 moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'};
const ic=(n,sz)=>svg(IC[n],sz);
for(const el of document.querySelectorAll('[data-ic]'))el.outerHTML=ic(el.dataset.ic);

/* ================= catalog ================= */
const CATS={outer:'Верхній одяг',top:'Верх',bottom:'Низ',shoes:'Взуття',acc:'Аксесуари'};
const ORDER=['outer','top','bottom','shoes','acc'];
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
/* stylist quick scenarios: ev = rule profile; p = wording sent to the AI */
const SCN=[
 {id:'office',n:'Офіс',ev:'office'},
 {id:'casual',n:'Casual на щодень',ev:'walk',p:'casual на щодень, місто'},
 {id:'date',n:'Побачення',ev:'date'},
 {id:'cold',n:'Прохолодна погода',ev:'walk',outer:1,p:'прохолодна погода, близько +5, вітер'},
 {id:'dinner',n:'Ресторан',ev:'dinner'},
 {id:'business',n:'Ділова зустріч',ev:'business'},
 {id:'party',n:'Вечірка',ev:'party'},
 {id:'wedding',n:'Урочистість',ev:'wedding',p:'весілля або урочиста подія'},
 {id:'travel',n:'Подорож',ev:'travel'},
 {id:'sport',n:'Спорт',ev:'sport'}];
const ANY_EV={n:'Свій запит',f:[1,5],s:Object.keys(STY)};
const evFor=s=>s?{...EVS[s.ev],...(s.outer?{outer:1}:{})}:ANY_EV;
const ROMAN=['I','II','III','IV'];

/* ================= state & local storage ================= */
const m=new Date().getMonth();
let S={items:{},outfits:{},settings:{}};
const ui={tab:'ward',season:m<2||m===11?'winter':m<5||m>7?'demi':'summer',catF:'all',
  scn:null,q:'',looks:[],more:false,busy:false,shown:[],used:new Set(),
  to:{seg:'looks',sel:{},busy:false}};
let avatar=null,tryRes=null;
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
function chooseFolder(id,name){change('settings',null,{...S.settings,folderId:id,folderName:name});$('#fold').close();setTab('ward');folderSync()}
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
    if(added)msg('wardMsg',`Додано речей: ${added}. Речі з помаранчевою позначкою ще без тегів.`);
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
function shrink(src,max=380,q=.75){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',q))};im.onerror=()=>no(new Error('decode'));im.src=src})}
async function addPhotos(files){
  files=[...files];if(!files.length)return;setTab('ward');msg('wardMsg',`Обробляю фото: ${files.length}…`);let ok=0,single=null;
  for(const f of files){const url=URL.createObjectURL(f);
    try{const t=await shrink(url);const it={name:'Річ '+(live(S.items).length+ok+1),thumb:t,added:Date.now()+ok,seasons:['winter','demi','summer'],styles:[]};const id='p_'+Date.now().toString(36)+ok;
      if(files.length===1)single={id,it};else S.items[id]={...it,u:Date.now()};ok++}
    catch(e){}finally{URL.revokeObjectURL(url)}}
  if(single){msg('wardMsg','');openEdit(null,single.it,single.id);if(aiKey())editAi();return}
  persist();scheduleUpload();ui.catF='none';
  msg('wardMsg',ok?`Додано речей: ${ok}. Розпізнайте їх з ШІ або відкрийте кожну й вкажіть тип та колір.`:'Не вдалося відкрити фото. Спробуйте JPEG або PNG.',!ok);render();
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
function generate(ev,opt={}){
  const pool=live(S.items).map(([id,i])=>({...i,id})).filter(i=>tagged(i)&&inSeason(i,ui.season));
  const by={};for(const c in CATS)by[c]=pool.filter(i=>i.cat===c).sort((a,b)=>itemFit(b,ev).sc-itemFit(a,ev).sc).slice(0,10);
  const needOuter=ui.season==='winter'||!!opt.outer;if(needOuter)by.outer=by.outer.filter(i=>i.type!=='blazer');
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
const curScn=()=>SCN.find(x=>x.id===ui.scn)||null;
function rulesLooks(){
  const s=curScn()||SCN[1];const ev=evFor(s);const g=generate(ev,{outer:s.outer});
  if(g.miss){ui.looks=[];ui.more=false;msg('lookMsg',`Щоб зібрати образ, бракує речей з тегами: ${g.miss.map(c=>CATS[c].toLowerCase()).join(', ')}${g.miss.includes('outer')?' (у холод потрібен теплий верхній одяг)':''}. Відкрийте річ у «Гардеробі» і вкажіть тип та колір.`,true);renderStylist();return}
  if(!g.pick.length){ui.looks=[];ui.more=false;msg('lookMsg','Ви переглянули всі комбінації. Змініть сценарій або сезон.');renderStylist();return}
  msg('lookMsg','');
  ui.looks=g.pick.map((p,k)=>({title:'Образ '+ROMAN[k],kick:s.n,why:p.why,list:p.list,pen:p.pen,src:'rules',locked:[],ev,key:p.key,fresh:true}));
  ui.more=g.total>ui.shown.length+g.pick.length;renderStylist();
}
/* Lock & Shuffle: replace every unlocked piece with the best-matching other piece of the same category */
function shuffleLook(n){
  const L=ui.looks[n];if(!L)return;const ev=L.ev||ANY_EV;const lock=new Set(L.locked);
  const free=L.list.map((it,k)=>k).filter(k=>!lock.has(L.list[k].id));
  if(!free.length){msg('lookMsg','Усі речі зафіксовані. Зніміть замок з тих, що хочете замінити.');return}
  const pool=live(S.items).map(([id,i])=>({...i,id})).filter(i=>tagged(i)&&inSeason(i,ui.season));
  const list=[...L.list];let changed=0;
  for(const k of free){const cur=list[k];
    const cands=pool.filter(p=>p.cat===cur.cat&&!list.some(x=>x.id===p.id)&&!(p.cat==='outer'&&ui.season==='winter'&&p.type==='blazer'));
    let best=null,bs=-1e9;for(const c of cands){const nl=list.map((x,j)=>j===k?c:x);const sc=scoreCombo(nl,ev).sc+Math.random()*4;if(sc>bs){bs=sc;best=c}}
    if(best){list[k]=best;changed++}}
  if(!changed){msg('lookMsg','У гардеробі немає інших речей цих категорій для заміни.',true);return}
  const r=scoreCombo(list,ev);msg('lookMsg','');
  ui.looks[n]={...L,list,why:r.why,pen:r.pen,src:'mix',key:list.map(i=>i.id).join('|'),saved:false,fresh:true};
  renderStylist();
}

/* ================= AI: OpenAI (ChatGPT) API, key kept on this device only ================= */
const OAI='https://api.openai.com/v1/';
const aiKey=()=>ls.get('wd_ai_key')||'';
const aiModel=()=>ls.get('wd_ai_model')||'gpt-5-mini';
const imgModel=()=>ls.get('wd_ai_img')||'визначиться при першій примірці';
const hasThumb=i=>!!i&&typeof i.thumb==='string'&&i.thumb.startsWith('data:image/');
const genericName=n=>!n||/^\s*(img|dsc|pxl|photo|image|screenshot|whatsapp|річ|нова річ|\d)/i.test(n);
async function oaiFetch(path,init,key){
  key=key||aiKey();if(!key)throw {ai:'nokey'};
  let r;try{r=await fetch(OAI+path,{...init,headers:{...(init.headers||{}),Authorization:'Bearer '+key}})}catch(e){throw {ai:'net'}}
  if(!r.ok){let m='';try{m=(await r.json()).error.message||''}catch(e){}throw {ai:'http',status:r.status,message:m}}
  return r.json();
}
const oai=(path,body,key)=>oaiFetch(path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{method:'GET'},key);
function aiErrText(e){
  if(!e||!e.ai)return 'Помилка ШІ.';
  if(e.ai==='nokey')return 'Спершу додайте ключ OpenAI: кнопка профілю вгорі → «ШІ».';
  if(e.ai==='net')return 'Немає з’єднання з OpenAI. Перевірте інтернет.';
  if(e.ai==='bad')return 'ChatGPT повернув незрозумілу відповідь. Спробуйте ще раз.';
  if(e.ai==='noimg')return 'Вашому ключу OpenAI не доступна жодна модель зображень. Найчастіше причина — непідтверджена організація: platform.openai.com → Settings → Organization → Verify. Після підтвердження спробуйте ще раз.';
  if(e.status===401)return 'OpenAI не прийняв ключ. Перевірте його в налаштуваннях ШІ.';
  if(e.status===429)return 'OpenAI відмовив: забагато запитів або на балансі API закінчились кошти. '+(e.message||'');
  if(e.status===403)return 'OpenAI не дає доступу до моделі. Для генерації зображень OpenAI вимагає верифікувати організацію: platform.openai.com → Settings → Organization → Verify. '+(e.message||'');
  if(e.status===404||(e.status===400&&/model/i.test(e.message||'')))return 'Модель недоступна для вашого ключа. '+(e.message||'');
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
  else msg('wardMsg',`ШІ розпізнав речей: ${done}${fail?`, не впізнав: ${fail}`:''}. Торкніться речі, щоб перевірити теги.`,!done&&fail>0);
  render();
}
const AI_SYS=`Ти особистий стиліст чоловіка. Збирай образи ЛИШЕ з речей його гардероба зі списку (у кожної є id). Враховуй подію, погоду, сезон, формальність, поєднання кольорів. Кожен образ: верх, низ, взуття; за потреби верхній одяг і один аксесуар. Образи мають відрізнятися між собою.
Поверни лише JSON: {"outfits":[{"title":"коротка назва, 2-4 слова","ids":["id","id"],"why":"1-2 речення українською, чому це поєднання працює"}],"note":"необов'язково: якої речі бракує, щоб було краще"}
Дай 2-3 образи. Якщо зібрати неможливо, поверни порожній outfits і поясни в note.`;
async function aiStylist(q,scn,more){
  const items=live(S.items).map(([id,i])=>({...i,id})).filter(tagged);
  const cats=new Set(items.map(i=>i.cat));
  if(!cats.has('top')||!cats.has('bottom')||!cats.has('shoes')){msg('lookMsg','Для стиліста потрібні речі з тегами: щонайменше верх, низ і взуття.',true);ui.looks=[];renderStylist();return}
  const list=items.map(i=>[i.id,i.name,TYPES[i.type]?TYPES[i.type][0]:CATS[i.cat],COLM[i.color].n,'формальність '+(i.formality||3),(i.styles||[]).map(s=>STY[s]).join('/'),(i.seasons||[]).map(s=>SEA[s]).join('/')].join(' | ')).join('\n');
  const prev=more?ui.looks.map(l=>l.list.map(i=>i.id).join(',')):[];
  ui.busy=true;msg('lookMsg','');renderStylist();
  try{
    const j=await aiJSON([{role:'system',content:AI_SYS},{role:'user',content:`Запит: ${q}\nСезон, вибраний у застосунку: ${SEA[ui.season]}.\n${prev.length?'Не повторюй ці комбінації: '+prev.join(' ; ')+'\n':''}Гардероб (id | назва | тип | колір | формальність | стилі | сезони):\n${list}`}]);
    const outs=(Array.isArray(j.outfits)?j.outfits:[]).map(o=>({title:String(o.title||'Образ').slice(0,60),why:String(o.why||'').slice(0,400),
      list:[...new Set(Array.isArray(o.ids)?o.ids.map(String):[])].map(id=>S.items[id]&&!S.items[id].del&&{...S.items[id],id}).filter(Boolean)})).filter(o=>o.list.length>=2).slice(0,4);
    const ev=evFor(scn);
    ui.looks=outs.map(o=>({title:o.title,kick:scn?scn.n:'Свій запит',why:o.why?[o.why]:[],list:o.list,pen:null,src:'ai',locked:[],ev,key:o.list.map(i=>i.id).join('|'),fresh:true}));
    ui.more=outs.length>0;
    if(!outs.length)msg('lookMsg',j.note?String(j.note):'Стиліст не зміг зібрати образ з ваших речей. Спробуйте сформулювати запит інакше.',true);
    else if(j.note)msg('lookMsg','Порада стиліста: '+String(j.note));
  }catch(e){msg('lookMsg',aiErrText(e),true);if(!more)ui.looks=[]}
  ui.busy=false;renderStylist();
}
function runRequest(more){
  if(ui.busy)return;
  const s=curScn();
  if(ui.q){if(!aiKey()){msg('lookMsg','Свій запит працює з ШІ. Додайте ключ OpenAI в налаштуваннях.',true);openAi();return}aiStylist(ui.q,null,more);return}
  if(!s)return;
  if(aiKey())aiStylist(s.p||s.n,s,more);
  else{if(more){for(const l of ui.looks){ui.shown.push(l.key);l.list.forEach(i=>ui.used.add(i.id))}}rulesLooks()}
}
function pickModel(ids){
  const ok=ids.filter(id=>/^(gpt-\d|o\d)/.test(id)&&!/(audio|realtime|tts|transcribe|search|image|embed|instruct|codex|nano|oss|\d{4}-\d{2}-\d{2})/.test(id));
  const ver=id=>{const m=id.match(/^gpt-(\d+(?:\.\d+)?)/);return m?+m[1]:0};
  ok.sort((a,b)=>ver(b)-ver(a)||a.length-b.length||a.localeCompare(b));
  return {list:ok,best:ok.find(id=>/^gpt-[\d.]+-mini$/.test(id))||ok.find(id=>/^gpt-[\d.]+$/.test(id))||ok[0]||'',img:pickImg(ids)};
}
/* image model: newest full gpt-image-N first, then chatgpt-image-latest, then the mini variants */
function pickImg(ids){
  const c=ids.filter(id=>/^(gpt|chatgpt)-image/.test(id)&&!/\d{4}-\d{2}-\d{2}/.test(id));
  const ver=id=>{const m=id.match(/image-(\d+(?:\.\d+)?)/);return m?+m[1]:0};
  const rank=id=>/mini/.test(id)?1:/^chatgpt/.test(id)?2:3;
  c.sort((a,b)=>rank(b)-rank(a)||ver(b)-ver(a)||a.length-b.length);
  return c[0]||'';
}
async function ensureImgModel(force){
  if(!force&&ls.get('wd_ai_img'))return imgModel();
  const j=await oai('models');const m=pickImg((j.data||[]).map(x=>x.id));
  if(!m)throw {ai:'noimg'};
  ls.set('wd_ai_img',m);return m;
}
function openAi(){$('#setDlg').open&&$('#setDlg').close();$('#aiKey').value=aiKey();$('#aiModel').value=ls.get('wd_ai_model')||'';$('#aiModel').placeholder='Виберу автоматично';msg('aiDlgMsg','');$('#aiDel').hidden=!aiKey();$('#aiDlg').showModal()}

/* ================= virtual try-on (OpenAI image edit) ================= */
const toBlob=u=>fetch(u).then(r=>r.blob());
const descEn=i=>`${i.color&&i.color!=='pattern'?i.color+' ':''}${i.color==='pattern'?'patterned ':''}${i.type||i.cat||'garment'} ("${i.name}")`;
function tryPrompt(withPic,noPic){
  return `Virtual try-on. Image 1 is a photo of a man.${withPic.length?` The next images are clothing items from his wardrobe: ${withPic.map((i,n)=>`image ${n+2} is ${descEn(i)}`).join('; ')}.`:''}${noPic.length?` Also dress him in: ${noPic.map(descEn).join('; ')}.`:''}
Create a photorealistic image of the SAME man from image 1 wearing exactly these items, replacing what he wears in those categories and keeping the rest.
Keep his face, identity, hairstyle, body shape, skin tone, pose, background and lighting unchanged. Reproduce each garment's colour, fabric, pattern and fit faithfully. Natural fashion photography, vertical framing.`;
}
async function tryOnRun(){
  if(ui.to.busy)return;
  if(!avatar){msg('toMsg','Спершу додайте своє фото: на весь зріст, рівне світло, однотонний фон.',true);return}
  const items=Object.values(ui.to.sel).map(id=>S.items[id]&&!S.items[id].del&&{...S.items[id],id}).filter(Boolean);
  if(!items.length){msg('toMsg','Оберіть річ або готовий образ у каруселі нижче.',true);return}
  if(!aiKey()){openAi();return}
  ui.to.busy=true;msg('toMsg','');renderTryon();
  try{
    const withPic=items.filter(hasThumb).slice(0,8),noPic=items.filter(i=>!hasThumb(i));
    const send=async model=>{
      const fd=new FormData();fd.append('model',model);
      fd.append('image[]',await toBlob(avatar),'person.jpg');
      for(const [n,i] of withPic.entries())fd.append('image[]',await toBlob(i.thumb),`item${n+1}.jpg`);
      fd.append('prompt',tryPrompt(withPic,noPic));fd.append('size','1024x1536');fd.append('quality','medium');fd.append('output_format','jpeg');
      return oaiFetch('images/edits',{method:'POST',body:fd});
    };
    let model=await ensureImgModel(),j;
    try{j=await send(model)}
    catch(e){
      /* the saved model is gone or was never available: ask OpenAI which image models this key has, then retry once */
      if(!(e.status===404||(e.status===400&&/model/i.test(e.message||''))))throw e;
      const again=await ensureImgModel(true);if(again===model)throw e;
      model=again;j=await send(model);
    }
    const d=j&&j.data&&j.data[0];
    const img=d&&d.b64_json?'data:image/jpeg;base64,'+d.b64_json:'';
    if(!img)throw {ai:'bad'};
    tryRes=img;ui.to.reveal=true;idbSet('tryon',{img,ids:items.map(i=>i.id)}).catch(()=>{});
  }catch(e){msg('toMsg',aiErrText(e),true)}
  ui.to.busy=false;renderTryon();
}
async function setAvatar(f){
  if(!f)return;const url=URL.createObjectURL(f);
  try{avatar=await shrink(url,1024,.85);tryRes=null;idbSet('avatar',avatar).catch(()=>{});idbSet('tryon',null).catch(()=>{});msg('toMsg','')}
  catch(e){msg('toMsg','Не вдалося відкрити фото. Спробуйте JPEG або PNG.',true)}
  finally{URL.revokeObjectURL(url)}
  renderTryon();
}
function selectLook(list){ui.to.sel={};for(const i of list)ui.to.sel[i.cat||'x'+i.id]=i.id}

/* ================= render ================= */
function msg(where,text,warn){const el=$('#'+where);if(el)el.innerHTML=text?`<div class="alert${warn?' warn':''}">${esc(text)}</div>`:''}
function topMsg(text,action){$('#topMsg').innerHTML=text?`<div class="alert warn">${esc(text)}${action==='login'?'<br><button class="btn sm" type="button" data-login="1">Увійти з Google</button>':''}</div>`:''}
function pic(i){
  if(hasThumb(i))return `<img alt="${esc(i.name)}" src="${esc(i.thumb)}" loading="lazy">`;
  if(i.fileId&&!i.thumbErr)return '<span class="ph shimmer"></span>';
  const c=COLM[i.color];return `${c?`<span class="sw" style="background:${c.h}"></span>`:''}<span class="nm">${esc(i.name)}${i.thumbErr?' · фото не відкрилось':''}</span>`;
}
const sortList=l=>[...l].sort((a,b)=>ORDER.indexOf(a.cat)-ORDER.indexOf(b.cat));
const TINTS=['--sand','--sky','--sage','--rose'];
function mood(list,n,ti){
  const l=sortList(list).slice(0,6);const locked=n!=null?new Set(ui.looks[n].locked):null;
  return `<div class="mood m${l.length}" style="--t:var(${TINTS[(ti||0)%TINTS.length]})">${l.map((i,k)=>`<div class="pc" style="grid-area:${'abcdef'[k]};--k:${k}">${pic(i)}${locked?`<button class="lock" type="button" data-lock="${n}" data-id="${esc(i.id)}" aria-pressed="${locked.has(i.id)}" aria-label="${locked.has(i.id)?'Зняти фіксацію':'Зафіксувати'}: ${esc(i.name)}">${ic(locked.has(i.id)?'lock':'unlock',18)}</button>`:''}</div>`).join('')}</div>`;
}
const penTag=p=>p==null?['ok','ШІ']:p===0?['ok','Точне попадання']:p===1?['','Добрий варіант']:['warn','Компроміс'];
function lookCard(L,n){
  const t=penTag(L.src==='ai'?null:L.pen);const why=(L.why||[]).slice(0,L.src==='ai'?1:2).join('. ');
  return `<article class="look${L.fresh?' fresh':''}"><div class="look-h"><div><p class="kick">${esc(L.kick||'')}</p><h3>${esc(L.title)}</h3></div><span class="tag ${t[0]}">${t[1]}</span></div>
  ${mood(L.list,n,n)}${why?`<p class="why">${esc(why)}${/[.!?…]$/.test(why)?'':'.'}</p>`:''}
  <div class="acts"><button class="btn" type="button" data-try="${n}">${ic('mirror',18)}Приміряти на собі</button>
  <button class="icon-btn" type="button" data-shuffle="${n}" aria-label="Перемішати незафіксовані речі">${ic('shuffle',20)}</button>
  <button class="icon-btn" type="button" data-save="${n}" aria-pressed="${!!L.saved}" aria-label="${L.saved?'Збережено в лукбук':'Зберегти в лукбук'}">${ic(L.saved?'saved':'bookmark',20)}</button></div></article>`;
}
const TITLES={ward:'Гардероб',stylist:'ШІ-Стиліст',tryon:'Примірочна',saved:'Лукбук'};
function renderSub(){
  const n=live(S.items).length;const cs={ok:'синхронізовано',busy:'синхронізація…',pending:'зберігаю…',err:'помилка синхронізації',local:'лише на пристрої'}[cloudState]||(tokValid()?'':'лише на пристрої');
  const lead={ward:n?`${n} ${n%10===1&&n%100!==11?'річ':n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?'речі':'речей'}`:'Ваша колекція',stylist:aiKey()?'Підбирає ШІ':'Підбір за правилами',tryon:'Віртуальна примірка',saved:`${live(S.outfits).length} образів`}[ui.tab];
  $('#sub').textContent=[lead,cs,localOk?'':'пам’ять пристрою недоступна'].filter(Boolean).join(' · ');
}
const PILLS=[['all','Усі'],['top','Верх'],['bottom','Низ'],['shoes','Взуття'],['outer','Верхній одяг'],['acc','Аксесуари'],['none','Без тегів']];
function renderWard(){
  const all=live(S.items).map(([id,i])=>({...i,id}));
  const cnt=c=>all.filter(i=>c==='all'?1:c==='none'?!tagged(i):i.cat===c).length;
  if(ui.catF==='none'&&!cnt('none'))ui.catF='all';
  $('#cats').innerHTML=PILLS.filter(([k])=>k!=='none'||cnt('none')).map(([k,n])=>`<button class="pill" type="button" data-cat="${k}" aria-pressed="${k===ui.catF}">${esc(n)}<small>${cnt(k)}</small></button>`).join('');
  const toTag=all.filter(i=>!tagged(i)&&hasThumb(i)).length;$('#aiTagRow').hidden=!toTag;
  $('#aiTagTxt').textContent=aiTagging?'ШІ розпізнає речі…':`Без тегів: ${toTag}. ШІ визначить тип, колір і стиль.`;
  const list=all.filter(i=>ui.catF==='all'?1:ui.catF==='none'?!tagged(i):i.cat===ui.catF).sort((a,b)=>(b.added||0)-(a.added||0));
  $('#items').innerHTML=list.length?list.map((i,k)=>`<button class="tile" type="button" style="--i:${k}" data-item="${esc(i.id)}" aria-label="${esc(i.name)}${tagged(i)?'':', без тегів'}">${pic(i)}${tagged(i)?'':'<span class="badge"></span>'}</button>`).join('')
    :all.length?'<div class="empty" style="grid-column:1/-1"><p>У цій категорії порожньо.</p></div>'
    :'<div class="empty" style="grid-column:1/-1"><h2>Гардероб порожній</h2><p>Натисніть + унизу, щоб сфотографувати річ, додати з галереї або підключити папку Google Drive.</p></div>';
}
function renderStylist(){
  $('#scn').innerHTML=SCN.map(s=>`<button class="pill" type="button" data-scn="${s.id}" aria-pressed="${s.id===ui.scn&&!ui.q}">${esc(s.n)}</button>`).join('');
  $('#seas').innerHTML=Object.entries(SEA).map(([k,n])=>`<button type="button" data-sea="${k}" aria-pressed="${k===ui.season}">${n}</button>`).join('');
  $('#aiHint').textContent=aiKey()?`Підбирає ШІ (${aiModel()}) лише з ваших речей.`:'Зараз підбір за правилами. Додайте ключ OpenAI в налаштуваннях, щоб підбирав ШІ.';
  $('#aiGo').disabled=ui.busy;
  if(ui.busy){$('#outs').innerHTML=[0,1].map(()=>'<div class="sk-card"><div class="sk-line shimmer"></div><div class="sk-mood shimmer"></div><div class="sk-line shimmer" style="width:85%"></div></div>').join('');$('#more').hidden=true;return}
  if(!ui.looks.length){$('#outs').innerHTML=$('#lookMsg').innerHTML?'':`<div class="empty" style="grid-column:1/-1"><h2>Що вдягнути?</h2><p>${live(S.items).length?'Оберіть сценарій угорі або опишіть свою подію.':'Спершу додайте речі в гардероб: кнопка + унизу.'}</p></div>`;$('#more').hidden=true;return}
  $('#outs').innerHTML=ui.looks.map(lookCard).join('');$('#more').hidden=!ui.more;
  for(const L of ui.looks)L.fresh=false;
}
const TO_SEG=[['looks','Образи'],['top','Верх'],['bottom','Низ'],['outer','Верхній одяг'],['shoes','Взуття'],['acc','Аксесуари']];
function toLooks(){
  const a=ui.looks.map((L,n)=>({k:'c:'+n,list:L.list}));
  const b=live(S.outfits).sort((x,y)=>(y[1].at||0)-(x[1].at||0)).map(([id,o])=>({k:'s:'+id,list:(o.ids||[]).map(x=>S.items[x]&&!S.items[x].del&&{...S.items[x],id:x}).filter(Boolean)})).filter(o=>o.list.length);
  return [...a,...b];
}
function renderTryon(){
  const img=$('#stImg'),src=tryRes||avatar;
  img.hidden=!src;if(src&&!$('#stage').classList.contains('orig'))img.src=src;
  if(ui.to.reveal){ui.to.reveal=false;img.classList.remove('reveal');void img.offsetWidth;img.classList.add('reveal')}
  $('#stPh').hidden=!!src;$('#stTools').hidden=!avatar||ui.to.busy;$('#stReset').hidden=!tryRes;
  $('#stHint').hidden=!(tryRes&&avatar)||ui.to.busy;$('#stLoad').hidden=!ui.to.busy;
  const looks=toLooks();if(ui.to.seg==='looks'&&!looks.length)ui.to.seg='top';
  $('#toSeg').innerHTML=TO_SEG.filter(([k])=>k!=='looks'||looks.length).map(([k,n])=>`<button class="pill" type="button" data-toseg="${k}" aria-pressed="${k===ui.to.seg}">${n}</button>`).join('');
  const selIds=new Set(Object.values(ui.to.sel));
  if(ui.to.seg==='looks'){
    $('#toCar').innerHTML=looks.map(o=>{const l=sortList(o.list).slice(0,4);const on=l.length&&o.list.every(i=>selIds.has(i.id))&&o.list.length===selIds.size;
      return `<button class="ci lk" type="button" data-tolook="${esc(o.k)}" aria-pressed="${on}" aria-label="Образ: ${esc(o.list.map(i=>i.name).join(', '))}">${l.map(i=>`<span class="mini">${pic(i)}</span>`).join('')}</button>`}).join('');
  }else{
    const items=live(S.items).map(([id,i])=>({...i,id})).filter(i=>i.cat===ui.to.seg).sort((a,b)=>(b.added||0)-(a.added||0));
    $('#toCar').innerHTML=items.length?items.map(i=>`<button class="ci" type="button" data-toitem="${esc(i.id)}" aria-pressed="${selIds.has(i.id)}" aria-label="${esc(i.name)}">${pic(i)}</button>`).join(''):`<p class="note" style="margin:8px 0">У категорії «${esc(CATS[ui.to.seg])}» поки немає речей з тегами.</p>`;
  }
  const names=sortList(Object.values(ui.to.sel).map(id=>S.items[id]&&{...S.items[id],id}).filter(Boolean)).map(i=>i.name);
  $('#toSel').textContent=names.length?'Обрано: '+names.join(', '):'Оберіть готовий образ або окремі речі.';
  const b=$('#toGo');b.disabled=ui.to.busy;b.textContent=ui.to.busy?'Приміряю…':avatar?'Приміряти':'Спершу додайте своє фото';
}
function renderSaved(){
  const os=live(S.outfits).sort((a,b)=>(b[1].at||0)-(a[1].at||0));
  const box=$('#savedList');const keep=box.classList.contains('book')?box.scrollLeft:0;
  box.className=os.length?'book':'looks';$('#bookBar').hidden=!os.length;
  const pad=n=>String(n).padStart(2,'0');
  box.innerHTML=os.length?os.map(([id,o],k)=>{const list=(o.ids||[]).map(x=>S.items[x]&&!S.items[x].del&&{...S.items[x],id:x}).filter(Boolean);
    const ai=o.ev==='ai';const why=Array.isArray(o.why)?o.why.slice(0,2).join('. '):String(o.why||'');
    const title=o.title||(EVS[o.ev]?.n)||'Образ';const kick=['№ '+pad(k+1),o.kick||(ai?'Від ШІ':EVS[o.ev]?.n),SEA[o.season]].filter(Boolean).join(' · ');
    return `<article class="look" data-slide="${k}"><div class="look-h"><div><p class="kick">${esc(kick)}</p><h3>${esc(title)}</h3></div></div>${list.length?mood(list,null,k):'<div class="empty">Речі з цього образу видалені.</div>'}${why?`<p class="why">${esc(why)}</p>`:''}
    <div class="acts">${list.length?`<button class="btn" type="button" data-trysaved="${esc(id)}">${ic('mirror',18)}Приміряти</button>`:''}<button class="btn ghost" type="button" data-unsave="${esc(id)}">Прибрати</button></div></article>`}).join('')
    :'<div class="empty" style="grid-column:1/-1"><h2>Лукбук порожній</h2><p>Збережіть образ у «Стилісті», натиснувши закладку на картці.</p></div>';
  $('#bookDots').innerHTML=os.length>1?os.map((o,k)=>`<button type="button" data-dot="${k}" aria-label="Образ ${k+1}"></button>`).join(''):'';
  box.scrollLeft=keep;bookWatch(os.length);
}
/* lookbook carousel: which slide is centred drives the counter, dots and the scale of the neighbours */
let bookObs=null,bookCur=0;
function bookMark(k,n){
  bookCur=k;for(const s of document.querySelectorAll('#savedList .look'))s.classList.toggle('on',+s.dataset.slide===k);
  for(const d of document.querySelectorAll('#bookDots button'))d.setAttribute('aria-current',+d.dataset.dot===k);
  $('#bookCount').innerHTML=`${String(k+1).padStart(2,'0')} <small>/ ${String(n).padStart(2,'0')}</small>`;
}
function bookWatch(n){
  if(bookObs)bookObs.disconnect();if(!n)return;
  bookMark(Math.min(bookCur,n-1),n);
  if(!('IntersectionObserver' in window)){for(const s of document.querySelectorAll('#savedList .look'))s.classList.add('on');return}
  bookObs=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)bookMark(+e.target.dataset.slide,n)},{root:$('#savedList'),threshold:.6});
  for(const s of document.querySelectorAll('#savedList .look'))bookObs.observe(s);
}
function renderSet(){
  const e=email(),on=tokValid();
  $('#acctInfo').textContent=on?'Ви увійшли як '+(e||'користувач Google')+'.':e?'Сесія Google завершилась ('+e+'). Увійдіть знову, щоб синхронізувати.':'Ви ще не увійшли. Без входу все працює лише на цьому пристрої.';
  $('#signInBtn').hidden=on;$('#signInBtn').textContent=e?'Увійти знову':'Увійти з Google';$('#switchAcct').hidden=!on;$('#signOut').hidden=!on;
  const s=S.settings;
  $('#drv').innerHTML=s.folderId?`<b>${esc(s.folderName)}</b>${s.synced?` · перевірено ${esc(new Date(s.synced).toLocaleString('uk-UA',{dateStyle:'short',timeStyle:'short'}))}`:''}`:'Не вибрана. Нові фото з неї підтягуватимуться автоматично.';
  $('#sync').hidden=!s.folderId;
  $('#aiState').textContent=aiKey()?`Ключ додано. Текст: ${aiModel()}, примірка: ${imgModel()}.`:'Не підключено. Без ключа стиліст підбирає за правилами, а примірка недоступна.';
  $('#addDriveTxt').textContent=s.folderId?'Оновити з Google Drive':'Папка Google Drive';
}
function render(){renderSub();renderSet();({ward:renderWard,stylist:renderStylist,tryon:renderTryon,saved:renderSaved})[ui.tab]()}
let animT=null,firstTab=true;
function setTab(t){
  const changed=ui.tab!==t||firstTab;if(ui.tab!==t)window.scrollTo(0,0);ui.tab=t;
  document.body.dataset.tab=t;
  for(const b of document.querySelectorAll('.dock [data-tab]')){if(b.dataset.tab===t)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
  for(const s of Object.keys(TITLES))$('#'+s).hidden=s!==t;
  if(changed){
    $('#title').innerHTML=`<span class="w">${esc(TITLES[t])}</span>`;
    const sec=$('#'+t);for(const s of document.querySelectorAll('main>section'))s.classList.remove('anim');
    void sec.offsetWidth;sec.classList.add('anim');clearTimeout(animT);animT=setTimeout(()=>sec.classList.remove('anim'),1300);
  }
  firstTab=false;render();moveInd();
}
/* dock indicator follows the active icon */
function moveInd(){
  const ic=document.querySelector('.dock [aria-current=page] svg'),ind=$('#dockInd');if(!ic||!ind)return;
  const d=$('.dock').getBoundingClientRect(),r=ic.getBoundingClientRect();
  ind.style.transform=`translate(${Math.round(r.left-d.left+r.width/2-28)}px,${Math.round(r.top-d.top+r.height/2-16)}px)`;
}
window.addEventListener('resize',moveInd);

/* ================= theme: light (milk) / dark (black) / system ================= */
const darkMQ=matchMedia('(prefers-color-scheme: dark)');
const themePref=()=>ls.get('wd_theme')||'light';
function applyTheme(){
  const t=themePref(),dark=t==='dark'||(t==='system'&&darkMQ.matches);
  document.documentElement.setAttribute('data-theme',dark?'dark':'light');
  const mt=document.querySelector('meta[name=theme-color]');if(mt)mt.content=dark?'#0E0E10':'#FAF9F6';
  const b=$('#themeBtn');b.innerHTML=ic(dark?'sun':'moon');b.setAttribute('aria-label',dark?'Увімкнути світлу тему':'Увімкнути темну тему');
  $('#themeSeg').innerHTML=[['light','Світла'],['dark','Темна'],['system','Як у системі']].map(([k,n])=>`<button type="button" data-theme-set="${k}" aria-pressed="${k===t}">${n}</button>`).join('');
}
function setTheme(t){ls.set('wd_theme',t);applyTheme()}
darkMQ.addEventListener&&darkMQ.addEventListener('change',()=>{if(themePref()==='system')applyTheme()});
$('#themeBtn').onclick=()=>setTheme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark');
applyTheme();

/* ================= item editor (bottom sheet) ================= */
let eId=null,eNew=null,eDraft=null;
function openEdit(id,preset,newId){
  eId=id;eNew=newId||null;const i=id?S.items[id]:preset||{name:'Нова річ',added:Date.now()};
  eDraft={...i,styles:[...(i.styles||[])],seasons:[...(i.seasons||['winter','demi','summer'])]};delete eDraft.u;
  $('#eTitle').textContent=id?'Річ':'Нова річ';$('#eName').value=eDraft.name||'';$('#eDel').hidden=!id;msg('eMsg','');
  $('#eType').innerHTML='<option value="">Оберіть тип…</option>'+Object.entries(CATS).map(([c,n])=>`<optgroup label="${n}">${Object.entries(TYPES).filter(t=>t[1][1]===c).map(([k,t])=>`<option value="${k}"${k===eDraft.type?' selected':''}>${t[0]}</option>`).join('')}</optgroup>`).join('');
  drawEdit();$('#edit').showModal();
}
function drawEdit(){
  const d=eDraft;$('#ePrev').innerHTML=pic(d);$('#eAi').hidden=!hasThumb(d);$('#eType').value=d.type||'';
  $('#eCol').innerHTML=COL.map(c=>`<button type="button" title="${c[1]}" aria-label="${c[1]}" data-col="${c[0]}" aria-pressed="${d.color===c[0]}" style="background:${c[2]}"></button>`).join('');
  $('#eForm').innerHTML=[1,2,3,4,5].map(n=>`<button type="button" data-form="${n}" aria-pressed="${d.formality===n}">${n}</button>`).join('');
  $('#eSty').innerHTML=Object.entries(STY).map(([k,n])=>`<button type="button" class="pill" data-sty="${k}" aria-pressed="${d.styles.includes(k)}">${n}</button>`).join('');
  $('#eSea').innerHTML=Object.entries(SEA).map(([k,n])=>`<button type="button" class="pill" data-esea="${k}" aria-pressed="${d.seasons.includes(k)}">${n}</button>`).join('');
}
let eAiRun=0;
async function editAi(){
  if(!aiKey()){openAi();return}if(!hasThumb(eDraft))return;
  const run=++eAiRun,draft=eDraft,b=$('#eAi');b.disabled=true;b.textContent='Розпізнаю…';msg('eMsg','');
  try{const r=await aiTag(draft.thumb);if(run!==eAiRun||draft!==eDraft)return;
    if(!r)msg('eMsg','ШІ не впізнав річ на фото. Вкажіть тип вручну.',true);
    else{const {aiName,...tags}=r;Object.assign(eDraft,tags);if(aiName&&genericName($('#eName').value))$('#eName').value=aiName;drawEdit();msg('eMsg','ШІ заповнив теги. Перевірте і натисніть «Зберегти».')}}
  catch(e){if(run===eAiRun)msg('eMsg',aiErrText(e),true)}
  finally{if(run===eAiRun){b.disabled=false;b.innerHTML=ic('spark')+'Теги з ШІ'}}
}

/* ================= events ================= */
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.tab)setTab(d.tab);
  else if(d.cat){ui.catF=d.cat;render()}
  else if(d.item)openEdit(d.item);
  else if(d.scn){ui.scn=d.scn;ui.q='';$('#aiQ').value='';ui.shown=[];ui.used=new Set();ui.looks=[];runRequest(false)}
  else if(d.sea){ui.season=d.sea;ui.shown=[];ui.used=new Set();if((ui.scn||ui.q)&&ui.looks.length&&!aiKey())runRequest(false);else render()}
  else if(d.lock!==undefined){const L=ui.looks[+d.lock];if(!L)return;const s=new Set(L.locked);s.has(d.id)?s.delete(d.id):s.add(d.id);L.locked=[...s];renderStylist()}
  else if(d.shuffle!==undefined)shuffleLook(+d.shuffle);
  else if(d.save!==undefined){const L=ui.looks[+d.save];if(!L||L.saved)return;
    change('outfits','o_'+Date.now().toString(36),{ids:L.list.map(i=>i.id),ev:L.src==='rules'?(curScn()||SCN[1]).ev:'ai',kick:L.kick,title:L.title,why:(L.why||[]).slice(0,2),season:ui.season,pen:L.pen||0,at:Date.now()});L.saved=true;renderStylist()}
  else if(d.try!==undefined){const L=ui.looks[+d.try];if(!L)return;selectLook(L.list);ui.to.seg='looks';setTab('tryon')}
  else if(d.trysaved){const o=S.outfits[d.trysaved];if(!o)return;selectLook((o.ids||[]).map(x=>S.items[x]&&!S.items[x].del&&{...S.items[x],id:x}).filter(Boolean));ui.to.seg='looks';setTab('tryon')}
  else if(d.unsave)change('outfits',d.unsave,null);
  else if(d.toseg){ui.to.seg=d.toseg;renderTryon()}
  else if(d.toitem){const i=S.items[d.toitem];if(!i)return;ui.to.sel[i.cat]===d.toitem?delete ui.to.sel[i.cat]:ui.to.sel[i.cat]=d.toitem;renderTryon()}
  else if(d.tolook){const o=toLooks().find(x=>x.k===d.tolook);if(o){selectLook(o.list);renderTryon()}}
  else if(d.col){eDraft.color=d.col;drawEdit()}
  else if(d.form){eDraft.formality=+d.form;drawEdit()}
  else if(d.sty){const s=eDraft.styles;s.includes(d.sty)?s.splice(s.indexOf(d.sty),1):s.push(d.sty);drawEdit()}
  else if(d.esea){const s=eDraft.seasons;s.includes(d.esea)?s.splice(s.indexOf(d.esea),1):s.push(d.esea);drawEdit()}
  else if(d.themeSet)setTheme(d.themeSet);
  else if(d.dot!==undefined){const s=document.querySelector(`#savedList .look[data-slide="${+d.dot}"]`);if(s){const box=$('#savedList');box.scrollTo({left:s.offsetLeft-(box.clientWidth-s.clientWidth)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}}
  else if(d.fid)chooseFolder(d.fid,d.fname);
  else if(d.login)signIn('');
});
for(const dl of document.querySelectorAll('dialog'))dl.addEventListener('click',e=>{if(e.target===dl)dl.close()});
$('#more').onclick=()=>runRequest(true);
$('#askForm').onsubmit=e=>{e.preventDefault();const q=$('#aiQ').value.trim();if(!q){$('#aiQ').focus();return}ui.q=q;ui.scn=null;ui.looks=[];$('#aiQ').blur();runRequest(false)};
$('#eType').onchange=()=>{const k=$('#eType').value,t=TYPES[k];eDraft.type=k;if(t){eDraft.cat=t[1];eDraft.formality=t[2];eDraft.styles=[...t[3]]}drawEdit()};
$('#eCancel').onclick=()=>$('#edit').close();
$('#eSave').onclick=()=>{eDraft.name=$('#eName').value.trim()||'Річ';if(!eDraft.cat){$('#eType').focus();msg('eMsg','Оберіть тип речі.',true);return}change('items',eId||eNew||'p_'+Date.now().toString(36),eDraft);$('#edit').close()};
const delBtn=$('#eDel');
delBtn.onclick=()=>{if(delBtn.dataset.armed){change('items',eId,null);$('#edit').close()}else{delBtn.dataset.armed=1;delBtn.textContent='Точно видалити?'}};
$('#edit').addEventListener('close',()=>{delete delBtn.dataset.armed;delBtn.textContent='Видалити'});
$('#ePhoto').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const url=URL.createObjectURL(f);try{eDraft.thumb=await shrink(url);delete eDraft.thumbErr;drawEdit()}catch(x){}URL.revokeObjectURL(url)};
$('#eAi').onclick=editAi;
$('#addBtn').onclick=()=>{$('#addDlg').showModal();$('#addBtn').classList.add('open')};
$('#addDlg').addEventListener('close',()=>$('#addBtn').classList.remove('open'));
$('#addClose').onclick=()=>$('#addDlg').close();
$('#cam').onchange=e=>{$('#addDlg').close();addPhotos(e.target.files);e.target.value=''};
$('#gal').onchange=e=>{$('#addDlg').close();addPhotos(e.target.files);e.target.value=''};
$('#addNo').onclick=()=>{$('#addDlg').close();openEdit(null)};
$('#addDrive').onclick=()=>{$('#addDlg').close();if(S.settings.folderId){setTab('ward');folderSync()}else folderDialog()};
$('#setBtn').onclick=()=>{renderSet();$('#setDlg').showModal()};
$('#setClose').onclick=()=>$('#setDlg').close();
$('#signInBtn').onclick=()=>signIn('');
$('#switchAcct').onclick=()=>{$('#setDlg').close();signIn('',true)};
$('#signOut').onclick=()=>{signOut();renderSet()};
$('#pick').onclick=()=>{$('#setDlg').close();folderDialog()};
$('#sync').onclick=()=>{$('#setDlg').close();setTab('ward');folderSync()};
$('#aiOpen').onclick=openAi;
$('#fgo').onclick=findFolder;$('#fq').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();findFolder()}};
$('#fclose').onclick=()=>$('#fold').close();
$('#aiClose').onclick=()=>$('#aiDlg').close();
$('#aiDel').onclick=()=>{ls.set('wd_ai_key',null);$('#aiKey').value='';$('#aiDel').hidden=true;msg('aiDlgMsg','Ключ видалено з цього пристрою.');render()};
$('#aiSave').onclick=async()=>{
  const key=$('#aiKey').value.trim();if(!key){$('#aiKey').focus();return}
  const b=$('#aiSave');b.disabled=true;msg('aiDlgMsg','Перевіряю ключ…');
  try{const j=await oai('models',null,key);const ids=(j.data||[]).map(m=>m.id);const p=pickModel(ids);
    $('#aiModels').innerHTML=p.list.map(id=>`<option value="${esc(id)}">`).join('');
    let model=$('#aiModel').value.trim();if(!ids.includes(model))model=p.best||model||'gpt-5-mini';$('#aiModel').value=model;
    ls.set('wd_ai_key',key);ls.set('wd_ai_model',model);if(p.img)ls.set('wd_ai_img',p.img);$('#aiDel').hidden=false;
    msg('aiDlgMsg',`Ключ працює. Текст: ${model}. Примірка: ${imgModel()}. Можна закривати.`);render()}
  catch(e){msg('aiDlgMsg',aiErrText(e),true)}
  b.disabled=false;
};
$('#aiTagAll').onclick=aiTagAll;
$('#toGo').onclick=()=>{if(!avatar){$('#avGal').click();return}tryOnRun()};
$('#avCam').onchange=e=>{setAvatar(e.target.files[0]);e.target.value=''};
$('#avGal').onchange=e=>{setAvatar(e.target.files[0]);e.target.value=''};
$('#stReset').onclick=()=>{tryRes=null;idbSet('tryon',null).catch(()=>{});renderTryon()};
/* before / after: hold the photo to see the original */
const stage=$('#stage');
const showOrig=on=>{if(!tryRes||!avatar||ui.to.busy)return;stage.classList.toggle('orig',on);$('#stImg').src=on?avatar:tryRes;$('#stHint').textContent=on?'Оригінал':'Утримуйте, щоб побачити оригінал'};
stage.addEventListener('pointerdown',e=>{if(e.target.closest('.tools,label,button'))return;showOrig(true)});
for(const ev of ['pointerup','pointercancel','pointerleave'])stage.addEventListener(ev,()=>{if(stage.classList.contains('orig'))showOrig(false)});
stage.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('online',()=>{if(tokValid())cloudSync()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&tokValid()&&!syncing)cloudSync()});

/* ================= boot ================= */
(async()=>{
  const back=readRedirect();
  try{const saved=await idbGet('state');if(saved&&saved.items)S={items:saved.items||{},outfits:saved.outfits||{},settings:saved.settings||{}}}catch(e){localOk=false}
  try{avatar=(await idbGet('avatar'))||null;const t=await idbGet('tryon');tryRes=t&&t.img||null}catch(e){}
  cloudState=tokValid()?'':'local';setTab(ui.tab);
  if(tokValid()){
    if(back||!email())await whoami();
    await cloudSync();
    if(back&&back.after==='pick'){setTab('ward');folderDialog()}
    else if(S.settings.folderId)folderSync();
    else loadThumbs();
  }
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
})();
}
