import {Capacitor} from '@capacitor/core';
import {LocalNotifications} from '@capacitor/local-notifications';
import {App as CapApp} from '@capacitor/app';
import * as BE from 'backend';

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const p2=n=>String(n).padStart(2,'0');
const dk=(d=new Date())=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const pd=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,(b||1)-1,c||1)};
const addD=(d,n)=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+n);return x};
const monday=d=>addD(d,-((d.getDay()+6)%7));
const dayDiff=(a,b)=>Math.round((pd(dk(b))-pd(dk(a)))/864e5);
const AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const GUN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
const fmtD=s=>{const d=pd(s);return d.getDate()+' '+AY[d.getMonth()]};
const fmtN=n=>String(Math.round((+n||0)*100)/100).replace('.',',');
const fmtDk=m=>{m=Math.round(+m||0);if(m<60)return m+' dk';const h=Math.floor(m/60),r=m%60;return h+' sa'+(r?' '+r+' dk':'')};
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:0};
const net=o=>o?num(o.d)-num(o.y)/4:0;
const pct=(a,b)=>b?Math.round(a/b*100):0;
const LS={g(k,d){try{const v=localStorage.getItem('tyt_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},s(k,v){try{localStorage.setItem('tyt_'+k,JSON.stringify(v))}catch(e){}}};
const LOGO='<svg class="logo" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="24" fill="#13693f"/><circle cx="50" cy="50" r="38" fill="#1d8a55" opacity=".55"/><path d="M53 14L66 18.5C62.5 40 58.5 61 53.5 81.5C52.6 85.4 47.8 85.6 47.6 81.8C48.6 60.5 50.5 37.5 53 14Z" fill="#fff"/></svg>';
const IC={
 home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 list:'<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 0 2 2h14v-4"/>',
 chart:'<path d="M4 20h16"/><path d="M5 16l4-5 4 3 6-8"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 panel:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>'
};
const icon=k=>'<svg class="i" viewBox="0 0 24 24">'+IC[k]+'</svg>';

/* ---------- curriculum ---------- */
const TYT_DATE=new Date(2027,5,19,10,15);
const AYT_DATE=new Date(2027,5,20,10,15);
const DERS=[
 {k:'tr',n:'Türkçe',ex:'TYT',t:['Sözcükte Anlam','Cümlede Anlam','Paragraf: Anlatım Biçimleri','Paragraf: Konu ve Ana Düşünce','Paragraf: Yardımcı Düşünce','Paragraf: Yapı (akış, bölme, cümle ekleme)','Ses Bilgisi','Yazım Kuralları','Noktalama İşaretleri','Sözcükte Yapı ve Ekler','İsim ve Sıfat','Zamir ve Zarf','Edat, Bağlaç, Ünlem','Fiil: Kip ve Kişi','Ek Fiil','Fiilimsi','Fiilde Çatı','Cümlenin Ögeleri','Cümle Türleri','Anlatım Bozuklukları']},
 {k:'mat',n:'Matematik',ex:'TYT',t:['Temel Kavramlar','Sayı Basamakları','Bölme ve Bölünebilme','EBOB – EKOK','Rasyonel Sayılar','Basit Eşitsizlikler','Mutlak Değer','Üslü Sayılar','Köklü Sayılar','Çarpanlara Ayırma','Oran – Orantı','Denklem Çözme','Sayı Problemleri','Kesir Problemleri','Yaş Problemleri','Yüzde, Kâr – Zarar Problemleri','Karışım Problemleri','Hareket Problemleri','İşçi ve Havuz Problemleri','Grafik ve Tablo Problemleri','Rutin Olmayan Problemler','Kümeler ve Kartezyen Çarpım','Mantık','Fonksiyonlar','Polinomlar','2. Dereceden Denklemler','Permütasyon','Kombinasyon','Olasılık','Veri ve İstatistik']},
 {k:'geo',n:'Geometri',ex:'TYT',t:['Doğruda ve Üçgende Açılar','Dik ve Özel Üçgenler','İkizkenar ve Eşkenar Üçgen','Açıortay ve Kenarortay','Eşlik ve Benzerlik','Üçgende Alan','Açı – Kenar Bağıntıları','Çokgenler','Dörtgenler ve Yamuk','Paralelkenar, Eşkenar Dörtgen, Deltoid','Dikdörtgen ve Kare','Çemberde Açı ve Uzunluk','Dairede Alan','Analitik Geometri (Nokta ve Doğru)','Prizmalar ve Küp','Piramit, Silindir, Koni, Küre']},
 {k:'tar',n:'Tarih',ex:'TYT',t:['Tarih ve Zaman','İnsanlığın İlk Dönemleri','Orta Çağda Dünya','İlk ve Orta Çağlarda Türk Dünyası','İslam Medeniyetinin Doğuşu','İlk Türk-İslam Devletleri','Selçuklu Türkiyesi','Beylikten Devlete Osmanlı','Dünya Gücü Osmanlı','Değişim Çağında Avrupa ve Osmanlı','Uluslararası İlişkilerde Denge (1774–1914)','Devrimler Çağı ve Osmanlı','20. Yüzyıl Başlarında Osmanlı','Millî Mücadele','Atatürkçülük ve Türk İnkılabı']},
 {k:'cog',n:'Coğrafya',ex:'TYT',t:['Doğa ve İnsan','Dünyanın Şekli ve Hareketleri','Coğrafi Konum','Harita Bilgisi','Atmosfer ve Sıcaklık','Basınç ve Rüzgârlar','Nem, Yağış ve İklim Tipleri','İç ve Dış Kuvvetler','Su, Toprak ve Bitki','Nüfus ve Göç','Yerleşme','Ekonomik Faaliyetler','Bölgeler ve Ulaşım','Doğal Afetler ve Çevre']},
 {k:'fel',n:'Felsefe',ex:'TYT',t:['Felsefenin Konusu','Bilgi Felsefesi','Varlık Felsefesi','Ahlak Felsefesi','Sanat Felsefesi','Din Felsefesi','Siyaset Felsefesi','Bilim Felsefesi','İlk Çağ ve Orta Çağ Felsefesi']},
 {k:'din',n:'Din Kültürü',ex:'TYT',t:['Bilgi ve İnanç','Din ve İslam','İslam ve İbadet','Gençlik ve Değerler','Allah – İnsan İlişkisi','Hz. Muhammed (s.a.v.)','Vahiy ve Akıl','İslam Düşüncesinde Yorumlar','Din, Kültür ve Medeniyet']},
 {k:'fiz',n:'Fizik',ex:'TYT',t:['Fizik Bilimine Giriş','Madde ve Özellikleri','Hareket ve Kuvvet','İş, Güç, Enerji','Isı ve Sıcaklık','Elektrostatik','Elektrik Akımı','Manyetizma','Basınç ve Kaldırma Kuvveti','Dalgalar','Optik']},
 {k:'kim',n:'Kimya',ex:'TYT',t:['Kimya Bilimi','Atom ve Periyodik Sistem','Kimyasal Türler Arası Etkileşimler','Maddenin Halleri','Kimyanın Temel Kanunları ve Mol','Kimyasal Tepkimeler','Karışımlar','Asitler, Bazlar, Tuzlar','Kimya Her Yerde']},
 {k:'bio',n:'Biyoloji',ex:'TYT',t:['Canlıların Ortak Özellikleri','Temel Bileşenler','Hücre ve Organeller','Madde Geçişleri','Canlıların Sınıflandırılması','Mitoz ve Eşeysiz Üreme','Mayoz ve Eşeyli Üreme','Kalıtım','Ekosistem Ekolojisi','Güncel Çevre Sorunları']},
 {k:'aede',n:'Edebiyat',ex:'AYT',t:['Anlam Bilgisi','Şiir Bilgisi (nazım birimi, ölçü, uyak)','Edebi Sanatlar','Metin Türleri','İslamiyet Öncesi ve Geçiş Dönemi','Halk Edebiyatı','Divan Edebiyatı','Tanzimat Edebiyatı','Servet-i Fünun ve Fecr-i Âti','Millî Edebiyat','Cumhuriyet: 1923–1940','Cumhuriyet: 1940–1960','Cumhuriyet: 1960 sonrası','Edebî Akımlar','Dünya Edebiyatı']},
 {k:'atar',n:'Tarih (AYT)',ex:'AYT',t:['Tarih Bilimi ve İlk Uygarlıklar','İlk Türk Devletleri','İslam Tarihi ve Türk-İslam Devletleri','Türkiye Tarihi (Selçuklu)','Osmanlı Kuruluş ve Yükselme','Osmanlı Duraklama ve Gerileme','Osmanlı Dağılma Dönemi','20. Yüzyıl Başlarında Osmanlı','Kurtuluş Savaşı','Atatürk İlke ve İnkılapları','Atatürk Dönemi Dış Politika','II. Dünya Savaşı','Soğuk Savaş ve Yumuşama','Küreselleşen Dünya']},
 {k:'acog',n:'Coğrafya (AYT)',ex:'AYT',t:['Ekosistem ve Madde Döngüleri','Nüfus Politikaları','Türkiye\'de Nüfus ve Yerleşme','Ekonomik Faaliyetler ve Doğal Kaynaklar','Türkiye\'de Tarım ve Hayvancılık','Türkiye\'de Madenler, Enerji, Sanayi','Ulaşım, Ticaret, Turizm','Bölgesel Kalkınma Projeleri','Küresel Ortam: Bölgeler ve Ülkeler','Çevre ve Toplum']},
 {k:'afel',n:'Felsefe Grubu',ex:'AYT',t:['Mantık: Klasik Mantık','Mantık: Sembolik Mantık','Psikoloji: Temel Süreçler','Psikoloji: Öğrenme, Bellek, Düşünme','Psikoloji: Ruh Sağlığı','Sosyoloji: Birey ve Toplum','Sosyoloji: Kültür ve Kurumlar','Felsefe: MÖ 6. yy – MS 15. yy','Felsefe: 15. – 20. yy']},
 {k:'adin',n:'Din (AYT)',ex:'AYT',t:['Dünya ve Ahiret','Kur\'an\'a Göre Hz. Muhammed','Kur\'an\'da Bazı Kavramlar','İnançla İlgili Meseleler','Yahudilik ve Hristiyanlık','İslam ve Bilim','Anadolu\'da İslam','Tasavvufi Yorumlar','Güncel Dinî Meseleler','Hint ve Çin Dinleri']}
];
const DM=Object.fromEntries(DERS.map(d=>[d.k,d]));
const TOPIC={};DERS.forEach(d=>d.t.forEach((n,i)=>{TOPIC[d.k+'_'+i]={id:d.k+'_'+i,d:d.k,n}}));
const tIds=k=>DM[k].t.map((_,i)=>k+'_'+i);
const SEC={
 TYT:[{k:'tr',n:'Türkçe',q:40,d:['tr'],h:32},{k:'sos',n:'Sosyal',q:20,d:['tar','cog','fel','din'],h:15,sub:[['tar','Tarih',5],['cog','Coğrafya',5],['fel','Felsefe',5],['din','Din',5]]},{k:'mat',n:'Matematik',q:40,d:['mat','geo'],h:25,sub:[['mat','Matematik',30],['geo','Geometri',10]]},{k:'fen',n:'Fen',q:20,d:['fiz','kim','bio'],h:8,sub:[['fiz','Fizik',7],['kim','Kimya',7],['bio','Biyoloji',6]]}],
 AYT:[{k:'ede',n:'Edebiyat',q:24,d:['aede'],h:16},{k:'atar',n:'Tarih',q:21,d:['atar'],h:12},{k:'acog',n:'Coğrafya',q:17,d:['acog'],h:10},{k:'afel',n:'Felsefe Gr.',q:12,d:['afel'],h:7},{k:'adin',n:'Din',q:6,d:['adin'],h:5}]
};
const LV=['Başlanmadı','Konu çalışıldı','Soru çözüldü','Tekrar edildi','Pekişti'];
const TUR=[['konu','Konu çalışma'],['soru','Soru çözümü'],['tekrar','Tekrar'],['video','Video ders'],['brans','Branş denemesi']];
const TURN=Object.fromEntries(TUR);
const XN={den:'Deneme',gen:'Genel tekrar'};
const dn=k=>DM[k]?DM[k].n:(XN[k]||k);
const DEF={ad:'',mevcut:50,hedef:80,hedefA:50,hd:{tr:32,sos:15,mat:25,fen:8},gSoru:120,gDk:180,not:'',notTs:0,fenOff:true,planStart:'2026-12-04'};
const FEN=['fiz','kim','bio'];const PLAN_V=4;
const pStart=()=>cfg().planStart||'';
const dayOf=(wk,k)=>dk(addD(pd(wk),+k-1));
const preStart=(wk,k)=>!!pStart()&&dayOf(wk,k)<pStart();

/* ---------- store ---------- */
const S={settings:{},topics:{},logs:[],exams:[],tasks:[],books:[],msgs:[],plan:null,prevPlan:null,planKey:dk(monday(new Date())),prevKey:dk(addD(monday(new Date()),-7)),loaded:{},online:null,err:'',auth:'wait',user:'',authErr:''};
function loadCache(){const C=LS.g('cache',null);if(C&&C.user===S.user){S.settings=C.settings||{};S.topics=C.topics||{};S.logs=C.logs||[];S.exams=C.exams||[];S.tasks=C.tasks||[];S.books=C.books||[];S.msgs=C.msgs||[];S.plan=C.planKey===S.planKey?C.plan:null}}
let cacheT=0;
function cache(){clearTimeout(cacheT);cacheT=setTimeout(()=>LS.s('cache',{user:S.user,settings:S.settings,topics:S.topics,logs:S.logs,exams:S.exams,tasks:S.tasks,books:S.books,msgs:S.msgs,plan:S.plan,planKey:S.planKey}),250)}
const errText=e=>{const c=(e&&e.code)||'';return c==='permission-denied'?'Bu hesabın verilere erişim izni yok.':c==='quota_exceeded'?'Depolama dolu: eski kayıtlardan bazılarını sil.':'Kaydedilemedi ('+(c||'hata')+'). İnternet bağlantını kontrol et.'};
function put(path,data){cache();if(S.auth!=='in')return;BE.put(path,data,e=>toast(errText(e)))}
const cfg=()=>{const s=S.settings||{};return{...DEF,...s,hd:{...DEF.hd,...(s.hd||{})}}};
const lvl=id=>+(S.topics[id]||0);
function saveSettings(p){S.settings={...S.settings,...p};put('meta/settings',S.settings);render()}
function setTopic(id,l){S.topics={...S.topics,[id]:l};put('meta/topics',{s:S.topics});render()}
function upsert(col,obj){const arr=S[col].slice();const i=arr.findIndex(x=>x.id===obj.id);if(i>=0)arr[i]=obj;else arr.push(obj);S[col]=arr;const body={...obj};delete body.id;put(col+'/'+obj.id,body);render()}
function removeDoc(col,id){const o=S[col].find(x=>x.id===id);S[col]=S[col].filter(x=>x.id!==id);put(col+'/'+id,null);render();return o}
function savePlan(){put('plans/'+S.planKey,S.plan);render()}
function bookAdd(id,delta){const b=S.books.find(x=>x.id===id);if(!b||!delta)return;const done=Math.max(0,num(b.done)+delta);upsert('books',{...b,done})}

let tmr=0;
const FEEDS=()=>[
 {k:'settings',t:'doc',p:'meta/settings',on:v=>{S.settings=v?{...v}:{}}},
 {k:'topics',t:'doc',p:'meta/topics',on:v=>{S.topics=v&&v.s?{...v.s}:{}}},
 {k:'logs',t:'col',p:'logs',on:v=>{S.logs=v}},
 {k:'exams',t:'col',p:'exams',on:v=>{S.exams=v}},
 {k:'tasks',t:'col',p:'tasks',on:v=>{S.tasks=v}},
 {k:'books',t:'col',p:'books',on:v=>{S.books=v}},
 {k:'msgs',t:'col',p:'msgs',on:v=>{S.msgs=v}},
 {k:'plan',t:'doc',p:'plans/'+S.planKey,on:v=>{S.plan=v?JSON.parse(JSON.stringify(v)):null}},
 {k:'prev',t:'doc',p:'plans/'+S.prevKey,on:v=>{S.prevPlan=v?JSON.parse(JSON.stringify(v)):null}}
];
function startSync(){
 BE.unsubscribe();clearTimeout(tmr);S.loaded={};S.online=true;
 const feeds=FEEDS();const need=feeds.map(f=>f.k);
 tmr=setTimeout(()=>{if(!S.loaded.all){S.err=navigator.onLine===false?'İnternet yok. Kayıtların cihazda tutuluyor; bağlantı gelince kendiliğinden gönderilecek.':'Sunucuya ulaşılamıyor. Gösterilenler bu cihazdaki son kopya; kayıtların bağlantı gelince gönderilecek.';schedule()}},10000);
 BE.subscribe(feeds,(k,server)=>{if(server)S.loaded[k]=true;if(need.every(x=>S.loaded[x])&&!S.loaded.all){S.loaded.all=true;clearTimeout(tmr);S.err=''}cache();schedule()},
  (k,e)=>{S.loaded[k]=true;S.err=e&&e.code==='permission-denied'?'Bu hesabın verilere erişim izni yok. Firebase kurallarındaki e-posta listesine bu hesabı ekle.':'Senkron durdu ('+((e&&e.code)||'hata')+'). Uygulamayı kapatıp yeniden aç.';schedule()});
}
function connect(){
 BE.watchAuth(a=>{
  if(a.state==='nocfg'){S.auth='nocfg';render();return}
  if(a.state==='out'){BE.unsubscribe();clearTimeout(tmr);S.auth='out';S.user='';S.loaded={};S.online=null;render();return}
  const fresh=S.auth!=='in'||S.user!==a.user;S.user=a.user;S.auth='in';
  if(fresh)loadCache();
  if(a.db===true){startSync();setupNotif(LS.g('notif',true))}else if(a.db===false)S.online=false;
  render()
 })
}

/* ---------- native: notifications + back button ---------- */
const NATIVE=Capacitor.isNativePlatform();
async function setupNotif(on){
 if(!NATIVE)return;
 try{
  const ids=[11,12,13,14,15,16,17,20];
  await LocalNotifications.cancel({notifications:ids.map(id=>({id}))});
  if(!on)return;
  let p=await LocalNotifications.checkPermissions();
  if(p.display!=='granted')p=await LocalNotifications.requestPermissions();
  if(p.display!=='granted'){toast('Bildirim izni verilmedi; Android ayarlarından açabilirsin.');return}
  const n=[];
  for(const wd of [2,3,4,5,6])n.push({id:10+wd-1,title:wd===5?'Deneme günü':'Çalışma vakti',body:wd===5?'Okuldaki denemenin netlerini ve yanlış konularını gir, sonra analiz bloğuna geç.':'İlk blok 20 paragraf sorusu. Bugünün programına göz at.',schedule:{on:{weekday:wd,hour:17,minute:25},allowWhileIdle:true}});
  for(const wd of [7,1])n.push({id:wd===7?16:17,title:'Hafta sonu programı',body:'Bugünün ilk bloğu 10.00\'da. Kahvaltıdan sonra başla.',schedule:{on:{weekday:wd,hour:9,minute:45},allowWhileIdle:true}});
  n.push({id:20,title:'Bugünü kaydettin mi?',body:'Çalıştıklarını 30 saniyede gir, seri bozulmasın.',schedule:{on:{hour:21,minute:45},allowWhileIdle:true}});
  await LocalNotifications.schedule({notifications:n});
 }catch(e){}
}
if(NATIVE){CapApp.addListener('backButton',()=>{if(!$('#sheet').hidden){closeSheet();return}const home=NAV[UI.mode][0][0];if(UI.view!==home){location.hash=home;return}CapApp.exitApp()})}

/* ---------- web app: install + offline ---------- */
let deferredInstall=null;
const STANDALONE=()=>(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
const IOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
if(!NATIVE&&BE.hasAuth&&'serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').then(r=>{r.update().catch(()=>{})}).catch(()=>{});let had=!!navigator.serviceWorker.controller,done=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!done&&$('#sheet').hidden&&!($('#m-text')&&$('#m-text').value)){done=true;location.reload()}had=true})});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;schedule()});
addEventListener('appinstalled',()=>{deferredInstall=null;toast('Uygulama ana ekrana eklendi');schedule()});
const canInstall=()=>BE.hasAuth&&!NATIVE&&!STANDALONE()&&(!!deferredInstall||IOS);
function installCard(){if(!canInstall()||LS.g('instHide',false))return '';return '<div class="card span2" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">'+LOGO.replace('class="logo"','class="logo" style="width:48px;height:48px"')+'<div style="flex:1;min-width:12em"><b>Telefona uygulama olarak yükle</b><p class="sm mut">Ana ekranda elif simgesiyle açılır, internet yokken de çalışır.</p></div><div class="btns"><button class="btn pri" data-a="install">Yükle</button><button class="btn sm" data-a="insthide">Gizle</button></div></div>'}

/* ---------- analysis ---------- */
function dayMap(){const m={};for(const l of S.logs){const o=m[l.date]||(m[l.date]={dk:0,soru:0,d:0,y:0,n:0});o.dk+=num(l.dk);o.soru+=num(l.soru);o.d+=num(l.d);o.y+=num(l.y);o.n++}return m}
function streak(M){let n=0,d=new Date();if(!M[dk(d)])d=addD(d,-1);while(M[dk(d)]){n++;d=addD(d,-1)}return n}
function exSorted(tur){return S.exams.filter(e=>e.tur===tur).sort((a,b)=>(a.date+(a.ts||0))<(b.date+(b.ts||0))?-1:1)}
const exTotal=e=>(SEC[e.tur]||[]).reduce((s,x)=>s+net(e.s&&e.s[x.k]),0);
const puan=e=>100+3.3*net(e.s.tr)+3.4*net(e.s.sos)+3.3*net(e.s.mat)+3.4*net(e.s.fen);
function topicAgg(){const a={};const g=id=>a[id]||(a[id]={soru:0,d:0,y:0,dk:0,ex:0});
 for(const l of S.logs)if(l.konu&&TOPIC[l.konu]){const o=g(l.konu);o.soru+=num(l.soru);o.d+=num(l.d);o.y+=num(l.y);o.dk+=num(l.dk)}
 const ex=S.exams.slice().sort((x,y)=>x.date<y.date?1:-1).slice(0,10);
 for(const e of ex)for(const id of (e.yk||[]))if(TOPIC[id])g(id).ex++;
 return a}
function weak(A){return Object.entries(A).map(([id,o])=>{const att=o.d+o.y;const acc=att?o.d/att:1;const sc=o.ex*2+(att>=15&&acc<.6?3:0)+(att>=15&&acc<.7?1:0)-lvl(id)*.3;return{id,sc,acc,att,ex:o.ex}}).filter(x=>x.sc>.5).sort((a,b)=>b.sc-a.sc)}
function dersProg(k){const ids=tIds(k);return ids.reduce((s,id)=>s+lvl(id),0)/(ids.length*4)}
function exProg(ex){const ds=DERS.filter(d=>d.ex===ex);let s=0,n=0;for(const d of ds){for(const id of tIds(d.k)){s+=lvl(id);n++}}return n?s/(n*4):0}
function accFor(keys,daysBack){const from=dk(addD(new Date(),-daysBack));let d=0,y=0;for(const l of S.logs)if(keys.includes(l.ders)&&l.date>=from){d+=num(l.d);y+=num(l.y)}return{d,y,att:d+y,acc:d+y?d/(d+y):null}}
function weekSum(M,start){let dkS=0,soru=0,d=0,y=0,act=0;for(let i=0;i<7;i++){const o=M[dk(addD(start,i))];if(o){dkS+=o.dk;soru+=o.soru;d+=o.d;y+=o.y;act++}}return{dk:dkS,soru,d,y,act}}
function planStats(P,wk){if(P===undefined){P=S.plan;wk=S.planKey}wk=wk||S.planKey;if(!P||!P.days)return{n:0,done:0,dk:0,doneDk:0};let n=0,done=0,dkS=0,doneDk=0;for(const k in P.days)if(!preStart(wk,k))for(const b of P.days[k]){n++;dkS+=num(b.dk);if(P.done&&P.done[b.id]){done++;doneDk+=num(b.dk)}}return{n,done,dk:dkS,doneDk}}
function lastStudy(){const m={};for(const l of S.logs)if(l.konu&&(!m[l.konu]||l.date>m[l.konu]))m[l.konu]=l.date;return m}
const INT={2:7,3:21,4:45};
function dueReviews(){const ls=lastStudy();const t=new Date();const out=[];for(const id in S.topics){const l=lvl(id);if(l<2||!TOPIC[id]||!ls[id])continue;const ago=dayDiff(pd(ls[id]),t);if(ago>=INT[l])out.push({id,ago,over:ago-INT[l]})}return out.sort((a,b)=>b.over-a.over)}
function maxStreak(M){let best=0,cur=0,prev=null;for(const k of Object.keys(M).sort()){const d=pd(k);cur=prev&&dayDiff(prev,d)===1?cur+1:1;if(cur>best)best=cur;prev=d}return best}
function badges(ctx){const tot=S.logs.reduce((a,l)=>a+num(l.soru),0);const ms=maxStreak(ctx.M);const c=cfg();const best=ctx.tyt.length?Math.max(...ctx.tyt.map(exTotal)):0;
 return [['İlk adım','İlk çalışma kaydı',S.logs.length>0],['Bir hafta','7 gün aralıksız',ms>=7],['Bir ay','30 gün aralıksız',ms>=30],['1.000 soru','Toplam 1.000 soru',tot>=1000],['5.000 soru','Toplam 5.000 soru',tot>=5000],['10.000 soru','Toplam 10.000 soru',tot>=10000],['İlk deneme','İlk deneme girildi',S.exams.length>0],['10 deneme','10 deneme girildi',S.exams.length>=10],['+10 net','Başlangıca göre 10 net artış',ctx.tyt.length>0&&best-num(c.mevcut)>=10],['Hedefte','TYT hedef netine ulaştı',ctx.tyt.length>0&&best>=num(c.hedef)],['Yarı yol','TYT konularının yarısı',exProg('TYT')>=.5],['Kitap bitti','İlk kaynak bitti',S.books.some(b=>num(b.total)>0&&num(b.done)>=num(b.total))]]}
function spark(vals,max,goal){if(!vals.length)return '';const n=vals.length;const x=i=>n===1?50:i*100/(n-1);const y=v=>28-(Math.max(0,Math.min(v,max))/max)*26;const pts=vals.map((v,i)=>x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ');
 return '<svg class="spk" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="100" y1="'+y(goal)+'" y2="'+y(goal)+'" stroke="var(--mut)" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>'+(n>1?'<polyline points="'+pts+'" fill="none" stroke="var(--red)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>':'<line x1="45" x2="55" y1="'+y(vals[0])+'" y2="'+y(vals[0])+'" stroke="var(--red)" stroke-width="3" vector-effect="non-scaling-stroke"/>')+'</svg>'}
function weekReport(ctx){const c=cfg();const ws=monday(new Date());const we=addD(ws,6);const tw=weekSum(ctx.M,ws),lw=weekSum(ctx.M,addD(ws,-7));const st=planStats();const lt=ctx.tyt[ctx.tyt.length-1],pt=ctx.tyt[ctx.tyt.length-2];
 return [(c.ad||'Kardeşim')+': haftalık özet ('+ws.getDate()+' '+AY[ws.getMonth()]+' – '+we.getDate()+' '+AY[we.getMonth()]+')',
 'Çalışma: '+fmtDk(tw.dk)+', '+tw.act+' gün'+(lw.dk?' (geçen hafta '+fmtDk(lw.dk)+')':''),
 'Soru: '+tw.soru+(tw.d+tw.y?', doğruluk %'+pct(tw.d,tw.d+tw.y):''),
 'Program: %'+pct(st.done,st.n)+' ('+st.done+'/'+st.n+' blok)',
 lt?'Son TYT: '+fmtN(exTotal(lt))+' net'+(pt?' ('+(exTotal(lt)>=exTotal(pt)?'+':'')+fmtN(exTotal(lt)-exTotal(pt))+')':'')+', hedef '+c.hedef:'',
 ctx.W.length?'Zayıf konular: '+ctx.W.slice(0,3).map(w=>TOPIC[w.id].n).join(', '):'',
 'Seri: '+ctx.st+' gün · TYT\'ye '+dayDiff(new Date(),TYT_DATE)+' gün'].filter(Boolean).join('\n')}

function genPlan(){
 const used=new Set();
 const nx=k=>{const ids=tIds(k);let c=ids.filter(id=>lvl(id)<2&&!used.has(id));if(!c.length)c=ids.filter(id=>!used.has(id)).sort((a,b)=>lvl(a)-lvl(b));const id=c[0]||ids[0];used.add(id);return id};
 const fenOff=cfg().fenOff!==false;const okT=id=>!(fenOff&&FEN.includes(TOPIC[id].d));const WK=weak(topicAgg()).map(w=>w.id).filter(okT);const WS=new Set(WK);const W=[...WK,...dueReviews().map(r=>r.id).filter(id=>okT(id)&&!WS.has(id))];let wi=0;
 const wk=()=>{while(wi<W.length){const id=W[wi++];if(!used.has(id)){used.add(id);return id}}return null};
 const B=(time,ders,dkv,txt,konu)=>({id:uid(),time,ders,dk:dkv,txt,konu:konu||''});
 const K=(time,k,dkv,txt)=>{const id=nx(k);return B(time,k,dkv,(txt?txt+': ':'')+TOPIC[id].n,id)};
 const WB=(time,dkv,fb)=>{const id=wk();return id?B(time,TOPIC[id].d,dkv,(WS.has(id)?'Zayıf konu tekrarı: ':'Tekrar zamanı: ')+TOPIC[id].n,id):fb()};
 const P=t=>B(t,'tr',30,'20 paragraf sorusu (süre tut)');
 const DF=fenOff?{
  '1':()=>[P('17:30'),K('18:10','mat',60,'Konu + 20 soru'),B('19:20','mat',40,'Problemler: 15 soru'),K('20:15','tr',40,'Dil bilgisi'),K('21:00','tar',40,'Konu + test')],
  '2':()=>[P('17:30'),K('18:10','geo',50,'Konu + 15 soru'),B('19:10','mat',40,'Bu haftanın matematik konularından 20 soru'),B('20:00','mat',30,'Problemler: 10 soru'),K('20:40','cog',40,'Konu + test')],
  '3':()=>[P('17:30'),K('18:10','mat',60,'Konu + 20 soru'),B('19:20','mat',30,'Problemler: 10 soru'),K('20:00','fel',30,'Konu + test'),WB('20:40',40,()=>K('20:40','tr',40,'Dil bilgisi'))],
  '4':()=>[B('17:30','den',60,'Okuldaki TYT denemesini uygulamaya gir; yanlış ve boşları çözümleriyle yeniden çöz'),WB('18:45',45,()=>K('18:45','mat',45,'Konu')),P('19:45'),B('20:25','mat',30,'Problemler: 10 soru')],
  '5':()=>[P('17:30'),WB('18:10',50,()=>K('18:10','mat',50,'Konu')),K('19:10','mat',45,'Konu + 15 soru'),B('20:05','mat',30,'Problemler: 10 soru'),K('20:45','aede',30,'AYT hafif tekrar')],
  '6':()=>[B('10:00','mat',90,'Bu haftanın matematik konularından karışık 40 soru'),K('11:45','tr',50,'Dil bilgisi + 20 paragraf'),K('14:00','geo',45,'Konu + 15 soru'),K('15:00','tar',45,'Konu + test'),K('16:00','atar',45,'AYT'),WB('17:00',40,()=>K('17:00','mat',40,'Konu'))],
  '7':()=>[B('10:00','den',165,'Evde süreli TYT denemesi (iki haftada bir; diğer hafta branş denemeleri)'),B('13:30','den',45,'Deneme analizi: yanlış konuları işaretle'),B('15:00','mat',60,'Haftalık matematik tekrarı: karışık 30 soru'),K('16:15','din',30,'Konu + test')]
 }:{
  '1':()=>[P('17:30'),K('18:10','mat',60,'Konu + 20 soru'),B('19:20','mat',40,'Problemler: 15 soru'),K('20:15','tr',40,'Dil bilgisi'),K('21:00','tar',40,'Konu + test')],
  '2':()=>[P('17:30'),K('18:10','geo',50,'Konu + 15 soru'),B('19:10','mat',30,'Problemler: 10 soru'),K('19:50','cog',40,'Konu + test'),K('20:40','fiz',30,'Konu')],
  '3':()=>[P('17:30'),K('18:10','mat',60,'Konu + 20 soru'),K('19:20','fel',30,'Konu + test'),K('20:00','din',30,'Konu + test'),WB('20:40',40,()=>K('20:40','tr',40,'Dil bilgisi'))],
  '4':()=>[B('17:30','den',60,'Okuldaki TYT denemesini uygulamaya gir; yanlış ve boşları çözümleriyle yeniden çöz'),WB('18:45',45,()=>K('18:45','mat',45,'Konu')),P('19:45'),K('20:25','kim',30,'Konu')],
  '5':()=>[P('17:30'),WB('18:10',50,()=>K('18:10','mat',50,'Konu')),B('19:10','mat',40,'Problemler: 15 soru'),K('20:00','aede',30,'AYT hafif tekrar'),K('20:40','bio',30,'Konu')],
  '6':()=>[B('10:00','mat',90,'Bu haftanın matematik konularından karışık 40 soru'),K('11:45','tr',50,'Dil bilgisi + 20 paragraf'),K('14:00','tar',45,'Konu + test'),K('15:00','cog',40,'Konu + test'),K('16:00','aede',45,'AYT'),WB('17:00',40,()=>K('17:00','geo',40,'Konu'))],
  '7':()=>[B('10:00','den',165,'Evde süreli TYT denemesi (iki haftada bir; diğer hafta branş denemeleri)'),B('13:30','den',45,'Deneme analizi: yanlış konuları işaretle'),B('15:00','gen',60,'Haftalık tekrar: bu haftanın konularından karışık 40 soru')]
 };
 const days={};for(const k of ['1','2','3','4','5','6','7'])days[k]=preStart(S.planKey,k)?[]:DF[k]();
 return{days,done:{},created:Date.now(),v:PLAN_V,fen:!fenOff,start:pStart()}
}
function ensurePlan(){const fo=cfg().fenOff!==false;if(S.plan&&(S.plan.v!==PLAN_V||!!S.plan.fen===fo||(S.plan.start||'')!==pStart())&&!Object.keys(S.plan.done||{}).length&&S.loaded.all){S.plan=null}if(S.plan)return;if(S.online===null)return;if(S.online&&!(S.loaded.plan&&S.loaded.topics&&S.loaded.exams&&S.loaded.logs))return;S.plan=genPlan();put('plans/'+S.planKey,S.plan)}

function coach(ctx){
 const out=[];const c=cfg();const now=new Date();const td=ctx.M[dk()]||{dk:0,soru:0};
 if(now<new Date(2027,1,15))out.push({t:'Şu an: konu bitirme dönemi',d:'Şubat ortasına kadar TYT konularını bitirmek ana hedef. Deneme olarak perşembe denemeleri yeterli.'});
 else if(now<new Date(2027,3,15))out.push({t:'Şu an: konu + deneme dönemi',d:'Haftada iki TYT denemesi; eksik konular kısa tekrarlarla kapanmalı.'});
 else out.push({t:'Şu an: deneme ve tekrar dönemi',d:'Haftada üç ve üstü deneme. Yeni konuya az, yanlışların konusuna çok zaman ayır.'});
 if(now.getHours()>=17&&td.dk===0&&td.soru===0)out.push({t:'Bugün henüz kayıt yok',d:'İlk blok 20 paragraf sorusu olsun: 30 dakikada ısınırsın ve gün başlamış olur.'});
 const last=ctx.tyt[ctx.tyt.length-1];
 if(last){const g=SEC.TYT.filter(s=>!(s.k==='fen'&&c.fenOff!==false)).map(s=>({s,g:(c.hd[s.k]??s.h)-net(last.s&&last.s[s.k])})).sort((a,b)=>b.g-a.g)[0];
  if(g.g>0)out.push({t:g.s.n+': hedefin '+fmtN(g.g)+' net gerisinde',d:'Son denemeye göre en büyük açık burada. Bu hafta çalışma süresinin en az üçte biri '+g.s.n.toLocaleLowerCase('tr')+' olsun.'});
  else out.push({t:'Son denemede bütün hedefler tuttu',d:'Ders hedeflerini Ayarlar\'dan biraz yukarı çekmenin zamanı.'})}
 else out.push({t:'İlk denemeni gir',d:'Perşembe denemesinden sonra netleri ve yanlış yaptığın konuları gir; program zayıf konulara göre kendini ayarlar.'});
 if(ctx.W.length)out.push({t:'Tekrar listen',d:ctx.W.slice(0,3).map(w=>TOPIC[w.id].n).join(', ')+'. Denemelerde ve soru çözümünde en çok zorlandığın konular bunlar.'});
 if(ctx.R.length)out.push({t:ctx.R.length+' konunun tekrar zamanı geldi',d:'Öğrendiğin konular unutulmasın diye 1, 3 ve 6 hafta sonra kısa tekrar yap. Liste “Tekrar zamanı” kartında.'});
 const m=accFor(['mat','geo'],14);
 if(m.att>=30&&m.acc<.6)out.push({t:'Matematikte doğruluk %'+Math.round(m.acc*100),d:'Soru sayısını artırmadan önce konu anlatımına dön: önce 10 kolay soru, sonra orta seviye. Yanlışları ertesi gün tekrar çöz.'});
 if(ctx.st>=3)out.push({t:ctx.st+' gündür aralıksız çalışıyorsun',d:'Seriyi bozma; yoğun bir günde bile 30 dakikalık kısa bir blok seriyi korur.'});
 if(c.fenOff!==false)out.push({t:'TYT Fen şimdilik beklemede',d:'Öncelik matematik. Fen konuları programa girmiyor; matematik oturunca Ayarlar\'dan açılacak. AYT sözele haftada iki kısa blok yeter.'});
 out.push({t:'Her gün aynı rutin',d:'20 paragraf + 10 problem. TYT Türkçe ve Matematik netinin büyük kısmı bu iki alışkanlıktan gelir.'});
 return out
}

/* ---------- ui state ---------- */
const UI={mode:LS.g('mode',window.innerWidth>=900?'abi':'ogr'),view:'',kEx:'TYT',dEx:'TYT',open:{},logN:40,logF:'',onb:false};
const NAV={ogr:[['bugun','Bugün','home'],['kayit','Kayıt','list'],['konular','Konular','book'],['deneme','Deneme','chart'],['program','Program','cal']],
 abi:[['panel','Panel','panel'],['kayit','Kayıtlar','list'],['konular','Konular','book'],['deneme','Deneme','chart'],['program','Program','cal']]};
function pickView(){const h=location.hash.slice(1);const ok=h==='mesaj'||NAV[UI.mode].some(n=>n[0]===h);UI.view=ok?h:NAV[UI.mode][0][0];if(UI.view==='mesaj')UI.scrollMsg=true}
pickView();
window.addEventListener('hashchange',()=>{pickView();render();window.scrollTo(0,0)});

let raf=0;function schedule(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;render()})}
const RO=new ResizeObserver(es=>{for(const e of es)drawFig(e.target)});

function render(){
 if(S.auth!=='in'){document.querySelectorAll('.top .ib').forEach(b=>b.style.display='none');$('#nav').innerHTML='';$('#fab').hidden=true;$('#banner').textContent='';$('#who').textContent='';$('#sync').className='dot';$('#view').innerHTML=loginView();return}
 document.querySelectorAll('.top .ib').forEach(b=>b.style.display='');ensurePlan();
 const un=unread();const bd=$('#msgbadge');bd.hidden=!un;bd.textContent=un>9?'9+':String(un);$('#msgbtn').setAttribute('aria-label','Mesajlar'+(un?', '+un+' okunmamış':''));
 const dr=$('#m-text');if(dr){UI.draft=dr.value;UI.draftFocus=document.activeElement===dr}
 const c=cfg();
 $('#who').textContent=(c.ad?c.ad+' · ':'')+(UI.mode==='abi'?'Abi paneli':'Öğrenci');
 const sy=$('#sync');sy.className='dot '+(S.err?'off':S.loaded.all?'on':'');
 sy.title=S.err||(S.loaded.all?'Senkron açık: '+S.user:'Bağlanıyor');
 $('#banner').textContent=S.err;
 $('#nav').innerHTML='<span class="nb">'+LOGO+'TYT Takip</span>'+NAV[UI.mode].map(n=>'<button data-a="go" data-v="'+n[0]+'"'+(UI.view===n[0]?' aria-current="page"':'')+'>'+icon(n[2])+'<span>'+n[1]+'</span></button>').join('');
 $('#fab').hidden=!(UI.mode==='ogr'&&['bugun','kayit','konular'].includes(UI.view));
 const ctx={M:dayMap(),A:topicAgg(),tyt:exSorted('TYT'),ayt:exSorted('AYT')};ctx.W=weak(ctx.A);ctx.st=streak(ctx.M);ctx.R=dueReviews();
 RO.disconnect();
 $('#view').innerHTML=(V[UI.view]||V.bugun)(ctx,c);
 document.querySelectorAll('.fig').forEach(f=>RO.observe(f));
 tick();
 const dr2=$('#m-text');if(dr2&&UI.draft){dr2.value=UI.draft;if(UI.draftFocus){dr2.focus();dr2.setSelectionRange(dr2.value.length,dr2.value.length)}}
 if(UI.view==='mesaj'){markRead();const th=$('#thread');if(th&&UI.scrollMsg){UI.scrollMsg=false;const fm=$('form[data-f=msg]');fm&&fm.scrollIntoView({block:'end'})}}
 if(!UI.onb&&!S.settings.setup&&!S.settings.ad&&(S.online===false||S.loaded.all)&&$('#sheet').hidden){UI.onb=true;setTimeout(onboardSheet,350)}
}

/* ---------- pieces ---------- */
function optik(M){
 const today=new Date();let first=today;
 for(const l of S.logs){const d=pd(l.date);if(d<first)first=d}for(const e of S.exams){const d=pd(e.date);if(d<first)first=d}
 const start=monday(addD(first,0));const end=monday(TYT_DATE);
 const weeks=Math.round((end-start)/(7*864e5))+1;
 const exD=new Set(S.exams.map(e=>e.date));
 const DL=['Pt','Sa','Ça','Pe','Cu','Ct','Pz'];let b=DL.map((n,i)=>'<span class="dl" style="grid-area:'+(i+2)+'/1">'+n+'</span>').join('');let lastM=-1;
 for(let w=0;w<weeks;w++){const ws=addD(start,w*7);const mo=addD(ws,3).getMonth();if(mo!==lastM)b+='<span class="mo" style="grid-area:1/'+(w+2)+'">'+AY[mo]+'</span>';lastM=mo;
  for(let i=0;i<7;i++){const d=addD(ws,i);const k=dk(d);const o=M[k];let cl='bub';
   if(k===dk(TYT_DATE))cl+=' tyt';
   else if(d>today&&k!==dk(today))cl+=' fu';
   else if(o){cl+=o.dk>=150||o.soru>=150?' l3':o.dk>=60||o.soru>=60?' l2':' l1'}
   if(k===dk(today))cl+=' td';if(exD.has(k))cl+=' ex';
   b+='<i class="'+cl+'" style="grid-area:'+(i+2)+'/'+(w+2)+'" title="'+fmtD(k)+(o?': '+fmtDk(o.dk)+', '+o.soru+' soru':'')+'"></i>'}}
 return '<div class="optik" style="grid-template-columns:24px repeat('+weeks+',minmax(0,1fr))" aria-label="Optik takvim: her yuvarlak bir gün">'+b+'</div>'+
 '<div class="leg"><span><i class="bub l1"></i>1 saatten az</span><span><i class="bub l2"></i>1–2,5 saat</span><span><i class="bub l3"></i>2,5 saat+</span><span><i class="bub ex" style="width:14px"></i>Deneme</span><span><i class="bub tyt"></i>TYT</span></div>'
}
function meter(lab,v,max,unit){const p=Math.min(100,pct(v,max));return '<div class="mt"><div class="ch"><b>'+lab+'</b><span class="tn">'+v+' / '+max+' '+unit+'</span></div><div class="bar"><i class="'+(p>=100?'ok':'')+'" style="width:'+p+'%"></i></div></div>'}
function blockRow(b,dayKey,small){const done=!!(S.plan&&S.plan.done&&S.plan.done[b.id]);return '<div class="li'+(done?' done':'')+'"><button class="ck" data-a="pdone" data-v="'+esc(b.id)+'" aria-pressed="'+done+'" aria-label="Tamamlandı"><span></span></button><span class="tm tn">'+esc(b.time)+'</span><div class="tx"><b>'+esc(dn(b.ders))+'</b> <span class="mut nw">'+fmtDk(b.dk)+'</span><br><span'+(small?' class="sm"':'')+'>'+esc(b.txt)+'</span></div>'+(small?'':'<button class="btn sm" data-a="pedit" data-v="'+esc(dayKey)+'|'+esc(b.id)+'">Düzenle</button>')+'</div>'}
function taskRows(list,abi){if(!list.length)return '<div class="empty">'+(abi?'Henüz görev yok. Ona yapılacak bir iş bırak, telefonunda “Görevler” kısmında görünür.':'Abinden gelen ya da kendi eklediğin görevler burada görünür.')+'</div>';
 const t=dk();return list.map(x=>{const late=!x.done&&x.due&&x.due<t;return '<div class="li'+(x.done?' done':'')+'"><button class="ck" data-a="tdone" data-v="'+esc(x.id)+'" aria-pressed="'+!!x.done+'" aria-label="Tamamlandı"><span></span></button><div class="tx">'+esc(x.text)+'<br><span class="sm mut">'+(x.from==='abi'?'Abinden':'Kendi notun')+(x.due?' · son gün '+fmtD(x.due):'')+'</span>'+(late?' <span class="tag w">gecikti</span>':'')+'</div><button class="btn sm del" data-a="tdel" data-v="'+esc(x.id)+'" aria-label="Görevi sil">Sil</button></div>'}).join('')}
const sortTasks=()=>S.tasks.slice().sort((a,b)=>(a.done-b.done)||((a.due||'9')<(b.due||'9')?-1:1));
function trendFig(tur){return '<div class="fig" data-kind="trend" data-tur="'+tur+'" role="img" aria-label="'+tur+' toplam net grafiği"></div>'}
function drawFig(el){
 if(el.dataset.kind!=='trend')return;
 const tur=el.dataset.tur;const list=exSorted(tur);const c=cfg();const goal=tur==='TYT'?num(c.hedef):num(c.hedefA);
 const W=el.clientWidth,H=el.clientHeight;if(!W||!H)return;
 if(!list.length){el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'"><text x="'+(W/2)+'" y="'+(H/2)+'" text-anchor="middle">Deneme girildiğinde net grafiği burada çizilir</text></svg>';return}
 const vals=list.map(exTotal);const max=Math.max(goal,...vals);const yMax=Math.ceil((max+5)/10)*10;
 const L=36,R=W<520?40:64,T=18,Bm=28;const iw=W-L-R,ih=H-T-Bm;
 const x=i=>L+(list.length===1?iw/2:i*iw/(list.length-1));const y=v=>T+ih-(v/yMax)*ih;
 let s='';
 for(let g=0;g<=yMax;g+=yMax>60?20:10){s+='<line x1="'+L+'" x2="'+(L+iw)+'" y1="'+y(g)+'" y2="'+y(g)+'" stroke="var(--line)"/><text x="'+(L-8)+'" y="'+(y(g)+5)+'" text-anchor="end">'+g+'</text>'}
 const pts=vals.map((v,i)=>x(i)+','+y(v)).join(' ');
 if(list.length>1)s+='<polygon points="'+x(0)+','+y(0)+' '+pts+' '+x(list.length-1)+','+y(0)+'" fill="var(--red)" opacity=".14"/>';
 s+='<line x1="'+L+'" x2="'+(L+iw)+'" y1="'+y(goal)+'" y2="'+y(goal)+'" stroke="var(--gr)" stroke-width="2" stroke-dasharray="6 5"/><text x="'+(L+iw+6)+'" y="'+(y(goal)+5)+'" style="fill:var(--ink)">'+(W<520?goal:'Hedef '+goal)+'</text>';
 if(list.length>1)s+='<polyline points="'+pts+'" fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round"/>';
 const step=Math.ceil(list.length/(W<520?4:8));
 list.forEach((e,i)=>{s+='<circle cx="'+x(i)+'" cy="'+y(vals[i])+'" r="'+(i===list.length-1?6:4)+'" fill="var(--red)" stroke="var(--card)" stroke-width="2"/>';if(i%step===0||i===list.length-1)s+='<text x="'+x(i)+'" y="'+(H-6)+'" text-anchor="middle">'+esc(fmtD(e.date))+'</text>'});
 const lv=vals[vals.length-1];const lx=x(list.length-1);
 s+='<text x="'+Math.min(lx,L+iw-4)+'" y="'+(y(lv)-12)+'" text-anchor="end" style="font:700 22px Barlow Condensed,sans-serif;fill:var(--ink)">'+fmtN(lv)+'</text>';
 el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'">'+s+'</svg>'
}
function exCard(e,prev){const tot=exTotal(e);const pt=prev?exTotal(prev):null;const secs=SEC[e.tur]||[];
 return '<div class="li"><div class="tx"><div class="ch"><b>'+esc(e.ad||e.tur+' denemesi')+'</b><span class="mut sm nw">'+fmtD(e.date)+'</span></div><div class="sm">'+secs.map(s=>esc(s.n)+' <b class="tn">'+fmtN(net(e.s&&e.s[s.k]))+'</b>').join(' · ')+'</div>'+((e.yk||[]).length?'<div class="sm mut">Yanlış konular: '+e.yk.filter(id=>TOPIC[id]).map(id=>esc(TOPIC[id].n)).join(', ')+'</div>':'')+'</div><div style="text-align:right"><div class="num" style="font-size:30px">'+fmtN(tot)+'</div>'+(pt!==null?'<div class="sm '+(tot>=pt?'up':'dn')+' nw">'+(tot>=pt?'+':'')+fmtN(tot-pt)+'</div>':'')+'<button class="btn sm" data-a="exedit" data-v="'+esc(e.id)+'">Düzenle</button></div></div>'}

/* ---------- login ---------- */
const authMsg=e=>{const c=(e&&e.code)||'';return /invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)?'E-posta ya da şifre hatalı.':c.includes('network')?'İnternet bağlantısı yok.':c.includes('too-many')?'Çok fazla deneme yapıldı, biraz bekle.':'Giriş yapılamadı ('+(c||'hata')+').'};
function loginView(){
 const logo=LOGO.replace('class="logo"','class="logo" style="width:84px;height:84px"');
 if(S.auth==='wait')return '<div class="band" style="display:grid;place-items:center;min-height:60vh">'+logo+'</div>';
 if(S.auth==='nocfg')return '<div class="wrap"><div class="card"><h2>Firebase ayarı eksik</h2><p style="margin-top:8px">src/firebase-config.js dosyasına Firebase projesinin web yapılandırmasını yapıştır ve uygulamayı yeniden derle.</p></div></div>';
 return '<section class="band hero" style="grid-template-columns:minmax(0,1fr);min-height:42vh;align-content:center;justify-items:start">'+logo+'<h1>TYT Takip</h1><p class="mut">Kardeşinin ve senin hesabın aynı verileri görür. Hesapları Firebase\'de abin oluşturur.</p></section>'+
 '<div class="wrap" style="max-width:520px"><form class="card" data-f="login"><label class="f">E-posta<input id="l-mail" name="mail" type="email" autocomplete="username" inputmode="email" required></label><label class="f">Şifre<input id="l-pass" name="pass" type="password" autocomplete="current-password" required></label>'+(S.authErr?'<p class="sm" role="alert">'+esc(S.authErr)+'</p>':'')+'<div class="btns"><button class="btn pri" type="submit">Giriş yap</button><button class="btn" type="button" data-a="forgot">Şifremi unuttum</button></div></form></div>'
}

/* ---------- messages ---------- */
const MOODS=['İyiyim','Motiveyim','Yorgunum','Bunaldım','Sıkıldım','Yardım lazım'];
const me=()=>UI.mode==='abi'?'abi':'ogr';
const msgsSorted=()=>S.msgs.slice().sort((a,b)=>num(a.ts)-num(b.ts));
const unread=()=>S.msgs.filter(m=>m.from!==me()&&!m.read).length;
let marking=false;
function markRead(){if(marking)return;const list=S.msgs.filter(m=>m.from!==me()&&!m.read);if(!list.length)return;marking=true;for(const m of list){const o={...m,read:true,readTs:Date.now()};const i=S.msgs.findIndex(x=>x.id===m.id);S.msgs[i]=o;const b={...o};delete b.id;put('msgs/'+m.id,b)}marking=false}
const ago=ts=>{const d=new Date(ts);const dd=dayDiff(d,new Date());return(dd===0?'bugün':dd===1?'dün':d.getDate()+' '+AY[d.getMonth()])+' '+p2(d.getHours())+'.'+p2(d.getMinutes())};
function msgBubble(m){const mine=m.from===me();return '<div class="msg'+(mine?' mine':'')+'">'+(m.mood?'<span class="tag hl">'+esc(m.mood)+'</span>':'')+(m.text?'<p>'+esc(m.text).replace(/\n/g,'<br>')+'</p>':'')+'<span class="sm mut">'+(m.from==='abi'?'Abi':(cfg().ad||'Kardeş'))+' · '+ago(m.ts)+(mine&&m.read?' · okundu':'')+(mine?' · <button class="lnk" data-a="msgdel" data-v="'+esc(m.id)+'">sil</button>':'')+'</span></div>'}
function lastMood(){const m=msgsSorted().filter(x=>x.from==='ogr'&&x.mood).pop();return m||null}

/* ---------- views ---------- */
const V_MESAJ=(ctx,c)=>{
 const list=msgsSorted();const other=me()==='abi'?(c.ad||'Kardeşin'):'Abin';
 return '<div class="wrap" style="max-width:760px"><div class="card"><div class="ch"><h2>Mesajlar</h2><span class="sm mut">'+(me()==='abi'?'Sen ve '+esc(other):'Sen ve abin')+'</span></div>'+
 '<p class="sm mut" style="margin:4px 0 12px">'+(me()==='ogr'?'Aklına takılan, zorlandığın ya da canını sıkan her şeyi buraya yazabilirsin. Sadece abin görür.':'Kardeşinin yazdıkları burada. Cevabın telefonunda görünür.')+'</p>'+
 '<div id="thread" class="thread">'+(list.length?list.map(msgBubble).join(''):'<div class="empty">Henüz mesaj yok.'+(me()==='ogr'?' İlk mesajı sen yaz; nasıl gittiğini, neye takıldığını anlat.':'')+'</div>')+'</div></div>'+
 '<form class="card" data-f="msg">'+(me()==='ogr'?'<div><b class="sm">Bugün nasılsın? (isteğe bağlı)</b><div class="seg" style="margin-top:6px">'+MOODS.map(x=>'<button type="button" data-a="mood" data-v="'+esc(x)+'" aria-pressed="'+(UI.mood===x)+'">'+esc(x)+'</button>').join('')+'</div></div>':'')+
 '<label class="f">'+(me()==='ogr'?'Abine yaz':'Cevap yaz')+'<textarea id="m-text" name="text" maxlength="1500" placeholder="'+(me()==='ogr'?'Örn. Problemlerde çok takılıyorum, moralim bozuldu…':'Örn. Yarın beraber bakalım, problemleri ben de çözerim seninle.')+'"></textarea></label><div class="btns"><button class="btn pri" type="submit">Gönder</button></div></form></div>'
};

const V={};
V.mesaj=(ctx,c)=>V_MESAJ(ctx,c);
V.bugun=(ctx,c)=>{
 const now=new Date();const left=Math.max(0,dayDiff(now,TYT_DATE));const td=ctx.M[dk()]||{dk:0,soru:0,d:0,y:0};
 const dayKey=String(now.getDay()||7);const blocks=S.plan&&S.plan.days&&S.plan.days[dayKey]||[];
 const before=!!pStart()&&dk()<pStart();const sKey=before?String(pd(pStart()).getDay()||7):dayKey;const sBlocks=before&&pStart()<=dk(addD(pd(S.planKey),6))&&S.plan&&S.plan.days?(S.plan.days[sKey]||[]):[];
 const tasks=sortTasks().filter(t=>!t.done).slice(0,5);
 const notTs=c.notTs?new Date(c.notTs):null;
 return '<section class="band hero"><div class="cd"><div class="big tn">'+left+'</div><div class="lab">gün kaldı</div><div class="mut">TYT 19 Haziran 2027, 10.15 · AYT ertesi gün</div>'+(ctx.st?'<div style="margin-top:8px"><span class="tag hl">'+ctx.st+' günlük seri</span></div>':'')+'</div>'+optik(ctx.M)+'</section>'+
 '<div class="wrap"><div class="g2">'+installCard()+
 (()=>{const l=msgsSorted();const lastA=l.filter(m=>m.from==='abi').pop();const un=unread();return '<div class="card span2" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:14em"><b>'+(un?'Abinden '+un+' yeni mesaj':'Abine yaz')+'</b><p class="sm mut">'+(lastA&&un?esc(lastA.text.slice(0,120)):'Takıldığın, zorlandığın ya da canını sıkan bir şey varsa yaz. Sadece abin görür.')+'</p></div><button class="btn'+(un?' pri':'')+'" data-a="go" data-v="mesaj">'+(un?'Oku':'Mesaj yaz')+'</button></div>'})()+
 (c.not?'<div class="card note span2"><div class="ch"><h3>Abinden not</h3>'+(notTs?'<span class="sm mut">'+notTs.getDate()+' '+AY[notTs.getMonth()]+'</span>':'')+'</div><p>'+esc(c.not)+'</p></div>':'')+
 '<div class="card"><div class="ch"><h3>Bugün</h3><span class="mut sm">'+GUN[now.getDay()]+', '+now.getDate()+' '+AY[now.getMonth()]+'</span></div><div style="display:grid;gap:12px">'+meter('Soru',td.soru,c.gSoru,'')+meter('Süre',Math.round(td.dk),c.gDk,'dk')+(td.d+td.y?'<div class="sm mut">Doğruluk %'+pct(td.d,td.d+td.y)+' · '+td.d+' doğru, '+td.y+' yanlış</div>':'')+'<div class="btns"><button class="btn pri" data-a="newlog">Kayıt ekle</button><button class="btn" data-a="go" data-v="kayit">Kronometre</button></div></div></div>'+
 '<div class="card"><div class="ch"><h3>'+(before?'Program '+(()=>{const d=pd(pStart());return d.getDate()+' '+AY[d.getMonth()]+' '+GUN[d.getDay()]})()+' başlıyor':'Bugünün programı')+'</h3><button class="btn sm" data-a="go" data-v="program">Haftaya bak</button></div>'+(before?(sBlocks.length?'<p class="sm mut">İlk günün blokları:</p>'+sBlocks.slice().sort((a,b)=>a.time<b.time?-1:1).map(b=>'<div class="li"><span class="tm tn">'+esc(b.time)+'</span><div class="tx"><b>'+esc(dn(b.ders))+'</b> <span class="mut nw">'+fmtDk(b.dk)+'</span><br><span class="sm">'+esc(b.txt)+'</span></div></div>').join(''):'<div class="empty">Program başlangıç gününde burada görünecek.</div>'):blocks.length?blocks.map(b=>blockRow(b,dayKey,true)).join(''):'<div class="empty">Bugün için blok yok. Program sekmesinden ekleyebilirsin.</div>')+'</div>'+
 '<div class="card"><div class="ch"><h3>Görevler</h3><button class="btn sm" data-a="newtask" data-v="ben">Görev ekle</button></div>'+taskRows(tasks,false)+'</div>'+
 (ctx.R.length?'<div class="card"><div class="ch"><h3>Tekrar zamanı</h3><span class="sm mut">'+ctx.R.length+' konu</span></div>'+ctx.R.slice(0,5).map(r=>'<div class="li"><div class="tx">'+esc(TOPIC[r.id].n)+'<br><span class="sm mut">'+esc(dn(TOPIC[r.id].d))+' · '+r.ago+' gün önce çalıştın</span></div><button class="btn sm" data-a="review" data-v="'+r.id+'">Tekrar et</button></div>').join('')+'</div>':'')+
 '<div class="card"><h3>Rehber</h3><div class="adv">'+coach(ctx).map(a=>'<div><b>'+esc(a.t)+'</b><span class="sm">'+esc(a.d)+'</span></div>').join('')+'</div></div>'+
 badgeCard(ctx)+
 '</div></div>'
};
function badgeCard(ctx){const B=badges(ctx);const n=B.filter(b=>b[2]).length;return '<div class="card"><div class="ch"><h3>Rozetler</h3><span class="sm mut tn">'+n+' / '+B.length+'</span></div><div class="bdgs">'+B.map(b=>'<div class="bdg'+(b[2]?' on':'')+'"><b>'+esc(b[0])+'</b>'+esc(b[1])+'</div>').join('')+'</div></div>'}
V.kayit=(ctx,c)=>{
 const all=S.logs.slice().sort((a,b)=>(b.date+(b.ts||0))>(a.date+(a.ts||0))?1:-1);
 const used=[...new Set(all.map(l=>l.ders))].filter(k=>DM[k]);if(UI.logF&&!used.includes(UI.logF))UI.logF='';
 const logs=UI.logF?all.filter(l=>l.ders===UI.logF):all;
 const FM={};for(const l of logs){const o=FM[l.date]||(FM[l.date]={dk:0,soru:0});o.dk+=num(l.dk);o.soru+=num(l.soru)}
 const tot=logs.reduce((a,l)=>{a.dk+=num(l.dk);a.soru+=num(l.soru);a.d+=num(l.d);a.y+=num(l.y);return a},{dk:0,soru:0,d:0,y:0});
 const filt=used.length>1?'<div class="seg" style="margin:4px 0 6px">'+[['','Tümü'],...used.map(k=>[k,DM[k].n])].map(([k,n])=>'<button data-a="logf" data-v="'+k+'" aria-pressed="'+(UI.logF===k)+'">'+esc(n)+'</button>').join('')+'</div>':'';
 const sumL=logs.length?'<p class="sm mut">'+(UI.logF?esc(DM[UI.logF].n)+': ':'Toplam: ')+fmtDk(tot.dk)+' · '+tot.soru+' soru'+(tot.d+tot.y?' · %'+pct(tot.d,tot.d+tot.y)+' doğru':'')+'</p>':'';
 const shown=logs.slice(0,UI.logN);let html='',cur='';
 for(const l of shown){if(l.date!==cur){cur=l.date;const o=FM[cur];html+='<div class="ch" style="margin-top:14px"><h3>'+fmtD(cur)+', '+GUN[pd(cur).getDay()]+'</h3><span class="sm mut tn">'+fmtDk(o.dk)+' · '+o.soru+' soru</span></div>'}
  const t=TOPIC[l.konu];const att=num(l.d)+num(l.y);
  html+='<div class="li"><div class="tx"><b>'+esc(dn(l.ders))+'</b> <span class="tag">'+esc(TURN[l.tur]||l.tur||'')+'</span><br><span class="sm">'+(t?esc(t.n):'Karışık / genel')+'</span>'+(l.kaynak&&S.books.find(b=>b.id===l.kaynak)?'<br><span class="sm mut">'+esc(S.books.find(b=>b.id===l.kaynak).name)+(num(l.test)?' · '+num(l.test)+' test':'')+'</span>':'')+(l.not?'<br><span class="sm mut">'+esc(l.not)+'</span>':'')+'</div><div style="text-align:right" class="sm tn"><b class="nw">'+fmtDk(l.dk)+'</b><br>'+(num(l.soru)?num(l.soru)+' soru':'')+(att?'<br>%'+pct(num(l.d),att)+' doğru':'')+'</div><button class="btn sm" data-a="logedit" data-v="'+esc(l.id)+'" aria-label="Kaydı düzenle">Düzenle</button></div>'}
 const tm=LS.g('tm',{s:null,acc:0});
 return '<div class="wrap">'+(UI.mode==='ogr'?'<div class="card timer"><div class="ch"><h3>Kronometre</h3><span class="sm mut">Uygulamayı kapatsan da saymaya devam eder</span></div><div class="ch"><div class="num tn" id="tmv">00:00:00</div><div class="btns">'+(tm.s?'<button class="btn" data-a="tm" data-v="pause">Duraklat</button>':'<button class="btn pri" data-a="tm" data-v="start">'+(tm.acc?'Devam':'Başlat')+'</button>')+'<button class="btn" data-a="tm" data-v="save"'+(tm.s||tm.acc?'':' disabled')+'>Kayda aktar</button><button class="btn sm" data-a="tm" data-v="reset">Sıfırla</button></div></div></div>':'')+
 '<div class="card"><div class="ch"><h2>Çalışma kayıtları</h2>'+(UI.mode==='ogr'?'<button class="btn pri" data-a="newlog">Kayıt ekle</button>':'')+'</div>'+filt+sumL+(logs.length?html+(logs.length>UI.logN?'<div style="margin-top:12px"><button class="btn" data-a="more">Daha eski kayıtlar ('+(logs.length-UI.logN)+')</button></div>':''):'<div class="empty">Henüz kayıt yok. Her çalışmadan sonra 30 saniyelik bir kayıt yeter: ders, konu, süre, soru sayısı.'+(UI.mode==='ogr'?'<button class="btn pri" data-a="newlog">İlk kaydı ekle</button>':'')+'</div>')+'</div></div>'
};
V.konular=(ctx,c)=>{
 const ex=UI.kEx;const ds=DERS.filter(d=>d.ex===ex);
 const seg='<div class="seg">'+[['TYT','TYT'],['AYT','AYT sözel'],['KAY','Kaynaklar']].map(([x,n])=>'<button data-a="kex" data-v="'+x+'" aria-pressed="'+(ex===x)+'">'+n+'</button>').join('')+'</div>';
 if(ex==='KAY')return booksView(seg);
 return '<div class="wrap"><div class="card"><div class="ch"><h2>Konu takibi</h2>'+seg+'</div>'+
 '<div class="mt" style="margin:4px 0 10px"><div class="ch"><b>'+ex+' genel ilerleme</b><span class="tn">%'+Math.round(exProg(ex)*100)+'</span></div><div class="bar"><i style="width:'+Math.round(exProg(ex)*100)+'%"></i></div></div>'+
 '<div class="lvleg">'+LV.slice(1).map((n,i)=>'<span>'+'●'.repeat(i+1)+' '+n+'</span>').join('')+'</div>'+
 ds.map(d=>{const p=Math.round(dersProg(d.k)*100);const op=!!UI.open[d.k];const ids=tIds(d.k);const fin=ids.filter(id=>lvl(id)>=2).length;
  return '<div class="ders"><button class="dh" data-a="dopen" data-v="'+d.k+'" aria-expanded="'+op+'"><h3>'+esc(d.n)+'</h3><span class="tn sm mut nw">'+fin+'/'+ids.length+' konu · %'+p+'</span><div class="mt"><div class="bar"><i style="width:'+p+'%"></i></div></div></button>'+
  (op?ids.map(id=>{const o=ctx.A[id];const l=lvl(id);const att=o?o.d+o.y:0;
   return '<div class="tp"><div><div>'+esc(TOPIC[id].n)+'</div><div class="s">'+LV[l]+(o&&o.soru?' · '+o.soru+' soru':'')+(att?' · %'+pct(o.d,att)+' doğru':'')+(o&&o.ex?' · <span class="dn">denemede '+o.ex+' kez yanlış</span>':'')+'</div></div><div class="lv" role="group" aria-label="Seviye">'+[1,2,3,4].map(i=>'<button class="'+(l>=i?'on':'')+'" data-a="lv" data-v="'+id+'|'+i+'" aria-label="'+LV[i]+'" title="'+LV[i]+'"><span></span></button>').join('')+'</div></div>'}).join(''):'')+'</div>'}).join('')+
 '</div></div>'
};
function booksView(seg){
 const list=S.books.slice().sort((a,b)=>{const pa=num(a.total)?num(a.done)/num(a.total):0,pb=num(b.total)?num(b.done)/num(b.total):0;return (pa>=1)-(pb>=1)||(DERS.findIndex(d=>d.k===a.ders)-DERS.findIndex(d=>d.k===b.ders))});
 const tD=list.reduce((a,b)=>a+num(b.done),0),tT=list.reduce((a,b)=>a+num(b.total),0);
 return '<div class="wrap"><div class="card"><div class="ch"><h2>Kaynaklar</h2>'+seg+'</div><p class="sm mut" style="margin:4px 0 10px">Soru bankaları ve test kitapları. Çalışma kaydına kaynak ve bitirdiğin test sayısını yazarsan ilerleme kendiliğinden artar.</p>'+
 (list.length?'<div class="mt" style="margin-bottom:6px"><div class="ch"><b>Toplam</b><span class="tn">'+tD+' / '+tT+' test</span></div><div class="bar"><i style="width:'+pct(tD,tT)+'%"></i></div></div>'+list.map(b=>{const p=Math.min(100,pct(num(b.done),num(b.total)));return '<div class="li"><div class="tx"><div class="ch"><b>'+esc(b.name)+'</b><span class="sm mut nw">'+esc(dn(b.ders))+'</span></div><div class="mt"><div class="bar"><i class="'+(p>=100?'ok':'')+'" style="width:'+p+'%"></i></div><span class="sm tn">'+num(b.done)+' / '+num(b.total)+' test · %'+p+'</span></div><div class="btns" style="margin-top:6px"><button class="btn sm" data-a="binc" data-v="'+esc(b.id)+'|-1" aria-label="Bir test geri al">−</button><button class="btn sm" data-a="binc" data-v="'+esc(b.id)+'|1">+1 test</button><button class="btn sm" data-a="bedit" data-v="'+esc(b.id)+'" aria-label="Kaynağı düzenle">Düzenle</button></div></div></div>'}).join(''):'<div class="empty">Henüz kaynak yok. Kullandığın soru bankalarını ekle; bitirdiğin testlerle ilerlemeyi takip et.</div>')+
 '<div style="margin-top:12px"><button class="btn pri" data-a="bnew">Kaynak ekle</button></div></div></div>'
}
V.deneme=(ctx,c)=>{
 const ex=UI.dEx;const list=ex==='TYT'?ctx.tyt:ctx.ayt;const last=list[list.length-1],prev=list[list.length-2];const secs=SEC[ex];
 const hd=k=>ex==='TYT'?(c.hd[k]??0):(SEC.AYT.find(s=>s.k===k)||{}).h;
 const recent=list.slice(-6);
 return '<div class="wrap"><div class="card"><div class="ch"><h2>'+ex+' denemeleri</h2><div class="btns"><div class="seg">'+['TYT','AYT'].map(x=>'<button data-a="dex" data-v="'+x+'" aria-pressed="'+(ex===x)+'">'+x+'</button>').join('')+'</div><button class="btn pri" data-a="newex">Deneme ekle</button></div></div>'+
 (last?'<div class="kv" style="margin-bottom:8px"><div><span class="d">Son net</span><span class="num tn">'+fmtN(exTotal(last))+'</span>'+(prev?'<span class="sm '+(exTotal(last)>=exTotal(prev)?'up':'dn')+'">'+(exTotal(last)>=exTotal(prev)?'+':'')+fmtN(exTotal(last)-exTotal(prev))+' önceki denemeye göre</span>':'')+'</div><div><span class="d">Son 3 ortalama</span><span class="num tn">'+fmtN(list.slice(-3).reduce((s,e)=>s+exTotal(e),0)/Math.min(3,list.length))+'</span></div><div><span class="d">Hedef</span><span class="num tn">'+(ex==='TYT'?c.hedef:c.hedefA)+'</span>'+(ex==='TYT'?'<span class="sm mut">Başlangıç '+c.mevcut+' · '+(exTotal(last)-num(c.mevcut)>=0?'+':'')+fmtN(exTotal(last)-num(c.mevcut))+' net</span>':'')+'</div>'+(ex==='TYT'?'<div><span class="d">Tahmini ham puan</span><span class="num tn">≈ '+Math.round(puan(last))+'</span><span class="sm mut">Yaklaşık, yıla göre değişir</span></div>':'')+'</div>':'')+
 trendFig(ex)+'</div>'+
 (last?'<div class="g2"><div class="card"><h3>Ders ders son deneme</h3><div class="rows">'+secs.map(s=>{const v=net(last.s&&last.s[s.k]);return '<div class="row"><span>'+esc(s.n)+'</span><div class="bar"><i style="width:'+Math.max(0,Math.min(100,v/s.q*100))+'%"></i></div><b>'+fmtN(v)+' <span class="mut">/ '+fmtN(hd(s.k))+'</span></b></div>'+(s.sub&&last.sub?s.sub.filter(x=>last.sub[x[0]]).map(x=>{const sv=net(last.sub[x[0]]);return '<div class="row sub"><span>'+esc(x[1])+'</span><div class="bar"><i style="width:'+Math.max(0,Math.min(100,sv/x[2]*100))+'%"></i></div><b>'+fmtN(sv)+' <span class="mut">/ '+x[2]+'</span></b></div>'}).join(''):'')}).join('')+'</div><p class="sm mut" style="margin-top:8px">Çubuk soru sayısına göre doluluk; sağda net / hedef.</p></div>'+
 '<div class="card"><h3>Zayıf konular</h3>'+(ctx.W.length?ctx.W.slice(0,8).map(w=>'<div class="li"><div class="tx">'+esc(TOPIC[w.id].n)+'<br><span class="sm mut">'+esc(dn(TOPIC[w.id].d))+(w.ex?' · denemede '+w.ex+' kez':'')+(w.att>=15?' · %'+Math.round(w.acc*100)+' doğru':'')+'</span></div></div>').join(''):'<div class="empty">Denemelere yanlış yaptığın konuları işaretledikçe liste oluşur.</div>')+'</div></div>'+
 '<div class="card"><h3>Bölüm bölüm gelişim</h3><p class="sm mut" style="margin-bottom:8px">Son '+Math.min(8,list.length)+' deneme; kesikli çizgi hedef.</p><div class="rows">'+secs.map(s=>{const vals=list.slice(-8).map(e=>net(e.s&&e.s[s.k]));const ch=vals.length>1?vals[vals.length-1]-vals[0]:0;return '<div class="sprow"><span>'+esc(s.n)+'<br><b class="tn">'+fmtN(vals[vals.length-1])+'</b></span>'+spark(vals,s.q,hd(s.k))+'<span class="sm tn '+(ch>0?'up':ch<0?'dn':'mut')+'" style="text-align:right">'+(vals.length>1?(ch>=0?'+':'')+fmtN(ch):'–')+'</span></div>'}).join('')+'</div></div>'+
 '<div class="card"><h3>Son denemeler, ders ders</h3><div class="scroll"><table><thead><tr><th>Tarih</th>'+secs.map(s=>'<th>'+esc(s.n.slice(0,3))+'</th>').join('')+'<th>Toplam</th></tr></thead><tbody>'+recent.slice().reverse().map(e=>'<tr><td>'+fmtD(e.date)+'</td>'+secs.map(s=>'<td class="tn">'+fmtN(net(e.s&&e.s[s.k]))+'</td>').join('')+'<td class="tn"><b>'+fmtN(exTotal(e))+'</b></td></tr>').join('')+'</tbody></table></div></div>':'')+
 '<div class="card"><h3>Tüm '+ex+' denemeleri</h3>'+(list.length?list.slice().reverse().map((e,i,a)=>exCard(e,a[i+1])).join(''):'<div class="empty">Henüz '+ex+' denemesi yok. Perşembe denemesinden sonra doğru-yanlış sayılarını ve yanlış yaptığın konuları gir.<button class="btn pri" data-a="newex">Deneme ekle</button></div>')+'</div></div>'
};
V.program=(ctx,c)=>{
 const ws=pd(S.planKey);const we=addD(ws,6);const st=planStats();const today=String(new Date().getDay()||7);
 if(!S.plan)return '<div class="wrap"><div class="card"><p>Program hazırlanıyor…</p></div></div>';
 return '<div class="wrap"><div class="card"><div class="ch"><div><h2>Bu haftanın programı</h2><span class="mut">'+ws.getDate()+' '+AY[ws.getMonth()]+' – '+we.getDate()+' '+AY[we.getMonth()]+' · hafta içi 17.00 sonrası, perşembe deneme analizi</span></div><button class="btn" data-a="regen">Yeniden oluştur</button></div>'+
 '<div class="mt" style="margin-top:10px">'+'<div class="ch"><b>Tamamlanan</b><span class="tn">'+st.done+' / '+st.n+' blok · '+fmtDk(st.doneDk)+'</span></div><div class="bar"><i style="width:'+pct(st.done,st.n)+'%"></i></div></div>'+
 (pStart()&&pStart()>S.planKey&&pStart()<=dk(we)?'<p class="sm" style="margin-top:8px"><span class="tag hl">Program '+(()=>{const d=pd(pStart());return d.getDate()+' '+AY[d.getMonth()]+' '+GUN[d.getDay()]})()+' başlıyor</span> Önceki günler programa ve yüzdeye sayılmaz.</p>':'')+
 '<p class="sm mut" style="margin-top:8px">Program her pazartesi, yarım kalan konulara ve deneme yanlışlarına göre yeniden hazırlanır. Her bloğu düzenleyebilir, silebilir ya da yeni blok ekleyebilirsin.</p></div>'+
 '<div class="g2">'+['1','2','3','4','5','6','7'].filter(k=>!preStart(S.planKey,k)).map(k=>{const bl=(S.plan.days[k]||[]).slice().sort((a,b)=>a.time<b.time?-1:1);const d=addD(ws,+k-1);const tot=bl.reduce((s,b)=>s+num(b.dk),0);
  return '<div class="card"'+(k===today?' style="border:2px solid var(--hl)"':'')+'><div class="ch"><h3>'+GUN[d.getDay()]+' <span class="mut sm">'+d.getDate()+' '+AY[d.getMonth()]+'</span></h3><span class="sm mut">'+fmtDk(tot)+'</span></div>'+(bl.length?bl.map(b=>blockRow(b,k,false)).join(''):'<div class="empty">Boş gün</div>')+'<div style="margin-top:8px"><button class="btn sm" data-a="padd" data-v="'+k+'">Blok ekle</button></div></div>'}).join('')+'</div></div>'
};
V.panel=(ctx,c)=>{
 const M=ctx.M;const ws=monday(new Date());const tw=weekSum(M,ws),lw=weekSum(M,addD(ws,-7));
 const last=S.logs.reduce((m,l)=>Math.max(m,num(l.ts)||pd(l.date).getTime()),0);
 const lastTxt=last?(()=>{const d=new Date(last);const dd=dayDiff(d,new Date());return(dd===0?'bugün':dd===1?'dün':dd+' gün önce')+' '+p2(d.getHours())+'.'+p2(d.getMinutes())})():'henüz yok';
 const st=planStats();const name=c.ad||'Kardeşin';
 const days=[];for(let i=13;i>=0;i--){const d=addD(new Date(),-i);days.push({d,o:M[dk(d)]})}
 const mx=Math.max(c.gDk,...days.map(x=>x.o?x.o.dk:0));
 const al=[];const sinceLast=last?dayDiff(new Date(last),new Date()):null;
 const pre=!!pStart()&&dk()<pStart();if(pre)al.push('Program '+(()=>{const d=pd(pStart());return d.getDate()+' '+AY[d.getMonth()]+' '+GUN[d.getDay()]})()+' başlıyor.');
 if(pre){}else if(sinceLast===null)al.push('Henüz hiç çalışma kaydı girilmemiş.');else if(sinceLast>=2)al.push(sinceLast+' gündür kayıt yok.');
 if(lw.dk>0&&tw.dk<lw.dk*.5&&new Date().getDay()!==1)al.push('Bu hafta geçen haftanın yarısından az çalışmış ('+fmtDk(tw.dk)+' / '+fmtDk(lw.dk)+').');
 const m=accFor(['mat','geo'],14);if(m.att>=30&&m.acc<.6)al.push('Son 14 günde matematik doğruluğu %'+Math.round(m.acc*100)+'.');
 const late=S.tasks.filter(t=>!t.done&&t.due&&t.due<dk()).length;if(late)al.push(late+' görevin son günü geçti.');
 const un=unread();if(un)al.unshift((c.ad||'Kardeşin')+' sana '+un+' mesaj yazdı.');
 const lastEx=S.exams.reduce((m2,e)=>e.date>m2?e.date:m2,'');if(!(pStart()&&dayDiff(pd(pStart()),new Date())<7)&&(!lastEx||dayDiff(pd(lastEx),new Date())>9))al.push('Son 10 günde deneme girilmemiş; perşembe denemesini girmesini hatırlat.');
 const byD={};for(const l of S.logs)if(l.date>=dk(ws)){byD[l.ders]=(byD[l.ders]||0)+num(l.dk)}
 const bdl=Object.entries(byD).sort((a,b)=>b[1]-a[1]);const bmx=Math.max(1,...bdl.map(x=>x[1]));
 const delta=(a,b)=>b?'<span class="sm '+(a>=b?'up':'dn')+'">'+(a>=b?'+':'')+pct(a-b,b)+'% geçen haftaya göre</span>':'<span class="sm mut">geçen hafta kayıt yok</span>';
 return '<section class="band hero" style="grid-template-columns:minmax(0,1fr)"><div class="ch"><h1>'+esc(name)+' bu hafta</h1><div class="btns" style="align-items:center"><span class="mut">Son kayıt: '+lastTxt+'</span><button class="btn sm" data-a="report">Haftalık özeti kopyala</button></div></div>'+
 '<div class="kv"><div><span class="d">Çalışma süresi</span><span class="num tn">'+fmtDk(tw.dk)+'</span>'+delta(tw.dk,lw.dk)+'</div><div><span class="d">Çözülen soru</span><span class="num tn">'+tw.soru+'</span>'+delta(tw.soru,lw.soru)+'</div><div><span class="d">Doğruluk</span><span class="num tn">'+(tw.d+tw.y?'%'+pct(tw.d,tw.d+tw.y):'–')+'</span><span class="sm mut">'+tw.act+' gün çalıştı</span></div><div><span class="d">Program</span><span class="num tn">%'+pct(st.done,st.n)+'</span><span class="sm mut">'+st.done+'/'+st.n+' blok'+(S.prevPlan&&planStats(S.prevPlan,S.prevKey).n?' · geçen hafta %'+pct(planStats(S.prevPlan,S.prevKey).done,planStats(S.prevPlan,S.prevKey).n):'')+'</span></div><div><span class="d">Seri</span><span class="num tn">'+ctx.st+' gün</span><span class="sm mut">TYT\'ye '+dayDiff(new Date(),TYT_DATE)+' gün</span></div></div></section>'+
 '<div class="wrap"><div class="g2"><div class="card"><div class="ch"><h3>Son 14 gün</h3><span class="sm mut">dakika; koyu = bugün</span></div><div class="cols">'+days.map(x=>{const v=x.o?x.o.dk:0;const isT=dk(x.d)===dk();return '<div title="'+fmtD(dk(x.d))+': '+fmtDk(v)+(x.o?', '+x.o.soru+' soru':'')+'"><i class="'+(isT?'t':v?'':'z')+'" style="height:'+(v?Math.max(3,v/mx*100):3)+'%"></i><span>'+'PSÇPCCP'[(x.d.getDay()+6)%7]+'</span></div>'}).join('')+'</div><p class="sm mut" style="margin-top:8px">Günlük hedef '+fmtDk(c.gDk)+' · boş çubuk: kayıt yok</p></div>'+
 '<div class="card"><h3>Dikkat edilecekler</h3>'+(al.length?al.map(a=>'<div class="li"><span class="tag w">!</span><div class="tx">'+esc(a)+'</div></div>').join(''):'<p>Her şey yolunda görünüyor.</p>')+'<div class="btns" style="margin-top:10px"><button class="btn pri" data-a="newtask" data-v="abi">Görev ver</button><button class="btn" data-a="note">'+(c.not?'Notu değiştir':'Not bırak')+'</button></div></div>'+
 '<div class="card"><div class="ch"><h3>Mesajlar'+(unread()?' <span class="tag w">'+unread()+' yeni</span>':'')+'</h3><button class="btn sm'+(unread()?' pri':'')+'" data-a="go" data-v="mesaj">'+(unread()?'Oku ve cevapla':'Aç')+'</button></div>'+(()=>{const l=msgsSorted().slice(-3);const lm=lastMood();return (lm?'<p class="sm" style="margin-bottom:6px">Son ruh hali: <span class="tag hl">'+esc(lm.mood)+'</span> <span class="mut">'+ago(lm.ts)+'</span></p>':'')+(l.length?l.map(m=>'<div class="li"><div class="tx"><span class="sm mut">'+(m.from==='abi'?'Sen':esc(c.ad||'Kardeşin'))+' · '+ago(m.ts)+'</span><br>'+esc((m.text||m.mood||'').slice(0,140))+'</div></div>').join(''):'<div class="empty">Henüz mesaj yok. Kardeşin yazınca burada görünür.</div>')})()+'</div>'+
 '<div class="card"><div class="ch"><h3>Bugün ne yaptı</h3><span class="sm mut tn">'+fmtDk((M[dk()]||{dk:0}).dk)+' · '+((M[dk()]||{soru:0}).soru)+' soru</span></div>'+(()=>{const tl=S.logs.filter(l=>l.date===dk()).sort((a,b)=>num(a.ts)-num(b.ts));return tl.length?tl.map(l=>{const att=num(l.d)+num(l.y);return '<div class="li"><div class="tx"><b>'+esc(dn(l.ders))+'</b> <span class="sm mut">'+esc(TURN[l.tur]||'')+'</span><br><span class="sm">'+(TOPIC[l.konu]?esc(TOPIC[l.konu].n):'Karışık / genel')+'</span></div><span class="sm tn" style="text-align:right"><b class="nw">'+fmtDk(l.dk)+'</b>'+(num(l.soru)?'<br>'+num(l.soru)+' soru':'')+(att?' · %'+pct(num(l.d),att):'')+'</span></div>'}).join(''):'<div class="empty">Bugün henüz kayıt yok.</div>'})()+'</div>'+
 '<div class="card"><div class="ch"><h3>Kaynaklar</h3><button class="btn sm" data-a="gokay">Tümü</button></div>'+(S.books.length?'<div class="rows">'+S.books.slice(0,8).map(b=>{const p=Math.min(100,pct(num(b.done),num(b.total)));return '<div class="row"><span>'+esc(b.name)+'</span><div class="bar"><i style="width:'+p+'%"></i></div><b>%'+p+'</b></div>'}).join('')+'</div>':'<div class="empty">Kaynak eklenmemiş.</div>')+'</div>'+
 '<div class="card span2"><div class="ch"><h3>TYT net gelişimi</h3><button class="btn sm" data-a="go" data-v="deneme">Denemeler</button></div>'+trendFig('TYT')+'</div>'+
 '<div class="card"><h3>Konu ilerlemesi</h3><div class="rows">'+DERS.map(d=>{const p=Math.round(dersProg(d.k)*100);return '<div class="row"><span>'+esc(d.n)+'</span><div class="bar"><i style="width:'+p+'%"></i></div><b>%'+p+'</b></div>'}).join('')+'</div></div>'+
 '<div class="card"><h3>Bu hafta ders dağılımı</h3>'+(bdl.length?'<div class="rows">'+bdl.map(([k,v])=>'<div class="row"><span>'+esc(dn(k))+'</span><div class="bar"><i style="width:'+(v/bmx*100)+'%"></i></div><b>'+fmtDk(v)+'</b></div>').join('')+'</div>':'<div class="empty">Bu hafta henüz kayıt yok.</div>')+
 '<h3 style="margin-top:18px">Zayıf konular</h3>'+(ctx.W.length?ctx.W.slice(0,6).map(w=>'<div class="li"><div class="tx">'+esc(TOPIC[w.id].n)+' <span class="sm mut">'+esc(dn(TOPIC[w.id].d))+(w.ex?' · denemede '+w.ex+' kez':'')+'</span></div></div>').join(''):'<p class="mut sm">Deneme ve soru kayıtları geldikçe oluşur.</p>')+'</div>'+
 '<div class="card span2"><div class="ch"><h3>Görevler</h3><button class="btn sm" data-a="newtask" data-v="abi">Görev ver</button></div>'+taskRows(sortTasks(),true)+'</div>'+
 (c.not?'<div class="card note span2"><div class="ch"><h3>Telefonunda görünen notun</h3><button class="btn sm" data-a="note">Değiştir</button></div><p>'+esc(c.not)+'</p></div>':'')+
 '</div></div>'
};

/* ---------- sheets ---------- */
function sheet(title,body,onMount){const el=$('#sheet');el.innerHTML='<div class="sh-bg" data-a="close"></div><div class="sh" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="sh-h"><h2>'+esc(title)+'</h2><button class="x" data-a="close" aria-label="Kapat">×</button></div><div class="sh-b">'+body+'</div></div>';el.hidden=false;document.body.classList.add('lock');if(onMount)onMount(el);const f=el.querySelector('input,select,textarea');if(f&&window.innerWidth>=700)f.focus()}
function closeSheet(){const el=$('#sheet');el.hidden=true;el.innerHTML='';document.body.classList.remove('lock')}
const dersOpts=(sel,withX)=>'<optgroup label="TYT">'+DERS.filter(d=>d.ex==='TYT').map(d=>'<option value="'+d.k+'"'+(d.k===sel?' selected':'')+'>'+esc(d.n)+'</option>').join('')+'</optgroup><optgroup label="AYT sözel">'+DERS.filter(d=>d.ex==='AYT').map(d=>'<option value="'+d.k+'"'+(d.k===sel?' selected':'')+'>'+esc(d.n)+'</option>').join('')+'</optgroup>'+(withX?'<optgroup label="Diğer">'+Object.entries(XN).map(([k,n])=>'<option value="'+k+'"'+(k===sel?' selected':'')+'>'+n+'</option>').join('')+'</optgroup>':'');
const konuOpts=(d,sel)=>'<option value="">Karışık / genel</option>'+(DM[d]?tIds(d).map(id=>'<option value="'+id+'"'+(id===sel?' selected':'')+'>'+esc(TOPIC[id].n)+' ('+LV[lvl(id)].toLocaleLowerCase('tr')+')</option>').join(''):'');

const kayOpts=(d,sel)=>{const bs=S.books.filter(b=>b.ders===d);return '<option value="">'+(bs.length?'Kaynak seçme':'Bu derse kaynak eklenmemiş')+'</option>'+bs.map(b=>'<option value="'+esc(b.id)+'"'+(b.id===sel?' selected':'')+'>'+esc(b.name)+' ('+num(b.done)+'/'+num(b.total)+')</option>').join('')};
function logSheet(l){
 l=l||{};const isNew=!l.id;const ders=l.ders||'mat';
 sheet(isNew?'Çalışma kaydı':'Kaydı düzenle','<form data-f="log" data-id="'+esc(l.id||'')+'">'+
 '<div class="fr"><label class="f">Ders<select id="f-ders" name="ders">'+dersOpts(ders)+'</select></label><label class="f">Tarih<input id="f-date" type="date" name="date" value="'+esc(l.date||dk())+'" max="'+dk()+'"></label></div>'+
 '<label class="f">Konu<select id="f-konu" name="konu">'+konuOpts(ders,l.konu)+'</select></label>'+
 '<div class="fr"><label class="f">Kaynak<select id="f-kay" name="kaynak">'+kayOpts(ders,l.kaynak)+'</select></label><label class="f">Biten test<input id="f-test" name="test" type="number" inputmode="numeric" min="0" max="50" value="'+esc(l.test||'')+'"></label></div>'+
 '<div class="seg" role="radiogroup" aria-label="Çalışma türü">'+TUR.map(([k,n])=>'<label><input type="radio" name="tur" value="'+k+'"'+((l.tur||'soru')===k?' checked':'')+'><span>'+n+'</span></label>').join('')+'</div>'+
 '<div class="fr"><label class="f">Süre (dk)<input id="f-dk" name="dk" type="number" inputmode="numeric" min="0" max="900" value="'+esc(l.dk??'')+'"></label><label class="f">Soru<input id="f-soru" name="soru" type="number" inputmode="numeric" min="0" value="'+esc(l.soru??'')+'"></label><label class="f">Doğru<input id="f-d" name="d" type="number" inputmode="numeric" min="0" value="'+esc(l.d??'')+'"></label><label class="f">Yanlış<input id="f-y" name="y" type="number" inputmode="numeric" min="0" value="'+esc(l.y??'')+'"></label></div>'+
 '<p class="sm mut" id="f-sum"></p>'+
 '<label class="f">Not (isteğe bağlı)<input id="f-not" name="not" maxlength="200" value="'+esc(l.not||'')+'" placeholder="Örn. zorlandığın soru tipi"></label>'+
 '<p class="sm mut">Kaydettiğinde konu seviyesi kendiliğinden ilerler: konu çalışma → “Konu çalışıldı”, soru → “Soru çözüldü”, tekrar → “Tekrar edildi”.</p>'+
 '<div class="btns"><button class="btn pri" type="submit">Kaydet</button>'+(isNew?'':'<button class="btn del" type="button" data-a="logdel" data-v="'+esc(l.id)+'">Sil</button>')+'</div></form>',el=>logSum(el.querySelector('form')))
}
function logSum(f){const s=num(f.soru.value),d=num(f.d.value),y=num(f.y.value);const o=$('#f-sum');if(!o)return;if(!(s||d||y)){o.textContent='';return}const tot=s||d+y;const b=tot-d-y;o.textContent=b<0?'Doğru + yanlış, soru sayısından fazla olamaz.':'Boş: '+b+' · Net: '+fmtN(d-y/4)+(d+y?' · Doğruluk %'+pct(d,d+y):'')}

function exSheet(e){
 e=e||{tur:UI.dEx,date:dk(),s:{},yk:[]};const isNew=!e.id;const tur=e.tur;const secs=SEC[tur];const yk=new Set(e.yk||[]);
 const pick=secs.map(s=>'<details'+(s.d.some(k=>tIds(k).some(id=>yk.has(id)))?' open':'')+'><summary>'+esc(s.n)+' konuları</summary>'+s.d.map(k=>'<div class="sm mut" style="margin-top:6px">'+esc(DM[k].n)+'</div><div class="chips">'+tIds(k).map(id=>'<label data-n="'+esc(TOPIC[id].n.toLocaleLowerCase('tr'))+'"><input type="checkbox" name="yk" value="'+id+'"'+(yk.has(id)?' checked':'')+'><span>'+esc(TOPIC[id].n)+'</span></label>').join('')+'</div>').join('')+'</details>').join('');
 sheet(isNew?tur+' denemesi ekle':'Denemeyi düzenle','<form data-f="ex" data-id="'+esc(e.id||'')+'" data-tur="'+tur+'">'+
 (isNew?'<div class="seg">'+['TYT','AYT'].map(x=>'<button type="button" data-a="extur" data-v="'+x+'" aria-pressed="'+(tur===x)+'">'+x+'</button>').join('')+'</div>':'')+
 '<div class="fr"><label class="f">Deneme adı / yayın<input id="e-ad" name="ad" maxlength="60" value="'+esc(e.ad||'')+'" placeholder="Örn. Okul denemesi 7"></label><label class="f">Tarih<input id="e-date" type="date" name="date" value="'+esc(e.date)+'"></label></div>'+
 '<div class="secg"><span class="h">Bölüm</span><span class="h">Doğru</span><span class="h">Yanlış</span><span class="h">Net</span>'+secs.map(s=>{const o=e.s&&e.s[s.k]||{};return '<span><b>'+esc(s.n)+'</b> <span class="sm mut">'+s.q+' soru</span></span><input id="e-'+s.k+'-d" name="'+s.k+'_d" type="number" inputmode="numeric" min="0" max="'+s.q+'" value="'+esc(o.d??'')+'" aria-label="'+esc(s.n)+' doğru"><input id="e-'+s.k+'-y" name="'+s.k+'_y" type="number" inputmode="numeric" min="0" max="'+s.q+'" value="'+esc(o.y??'')+'" aria-label="'+esc(s.n)+' yanlış"><b id="e-'+s.k+'-n">0</b>'+(s.sub?'<details class="subd"'+(e.sub&&s.sub.some(x=>e.sub[x[0]])?' open':'')+'><summary class="sm">'+esc(s.n)+' alt derslere böl</summary><div class="secg">'+s.sub.map(x=>{const so=e.sub&&e.sub[x[0]]||{};return '<span class="sm">'+esc(x[1])+' <span class="mut">'+x[2]+'</span></span><input id="e-s-'+x[0]+'-d" name="sub_'+x[0]+'_d" data-sec="'+s.k+'" type="number" inputmode="numeric" min="0" max="'+x[2]+'" value="'+esc(so.d??'')+'" aria-label="'+esc(x[1])+' doğru"><input id="e-s-'+x[0]+'-y" name="sub_'+x[0]+'_y" data-sec="'+s.k+'" type="number" inputmode="numeric" min="0" max="'+x[2]+'" value="'+esc(so.y??'')+'" aria-label="'+esc(x[1])+' yanlış"><b id="e-s-'+x[0]+'-n" class="sm">0</b>'}).join('')+'</div></details>':'')}).join('')+'<span><b>Toplam</b></span><span></span><span></span><b id="e-tot" style="font-size:20px">0</b></div>'+
 '<p class="sm mut" id="e-warn"></p>'+
 '<div><b>Yanlış ya da boş bıraktığın konular</b><p class="sm mut">Bunlar zayıf konu listesine ve haftalık programa girer.</p><input id="e-q" type="search" placeholder="Konu ara" aria-label="Konu ara" style="margin:8px 0"></div>'+pick+
 '<div class="btns"><button class="btn pri" type="submit">Kaydet</button>'+(isNew?'':'<button class="btn del" type="button" data-a="exdel" data-v="'+esc(e.id)+'">Sil</button>')+'</div></form>',el=>exCalc(el.querySelector('form')))
}
function exCalc(f){const secs=SEC[f.dataset.tur];let tot=0,warn='';for(const s of secs){if(s.sub){let any=false,sd=0,sy=0;for(const x of s.sub){const di=f['sub_'+x[0]+'_d'],yi=f['sub_'+x[0]+'_y'];if(di.value!==''||yi.value!=='')any=true;const a=num(di.value),b=num(yi.value);sd+=a;sy+=b;if(a+b>x[2])warn=x[1]+': doğru + yanlış '+x[2]+' soruyu geçemez.';$('#e-s-'+x[0]+'-n').textContent=fmtN(a-b/4)}f[s.k+'_d'].readOnly=any;f[s.k+'_y'].readOnly=any;if(any){f[s.k+'_d'].value=sd;f[s.k+'_y'].value=sy}}const d=num(f[s.k+'_d'].value),y=num(f[s.k+'_y'].value);if(d+y>s.q)warn=s.n+': doğru + yanlış '+s.q+' soruyu geçemez.';const n=d-y/4;tot+=n;$('#e-'+s.k+'-n').textContent=fmtN(n)}$('#e-tot').textContent=fmtN(tot);$('#e-warn').textContent=warn}

function blockSheet(dayKey,b){
 const isNew=!b;b=b||{time:'18:00',ders:'mat',dk:40,txt:'',konu:''};
 sheet(isNew?'Blok ekle':'Bloğu düzenle','<form data-f="block" data-day="'+esc(dayKey)+'" data-id="'+esc(b.id||'')+'"><div class="fr"><label class="f">Saat<input id="b-time" type="time" name="time" value="'+esc(b.time)+'"></label><label class="f">Süre (dk)<input id="b-dk" type="number" inputmode="numeric" name="dk" min="5" max="300" value="'+esc(b.dk)+'"></label></div><label class="f">Ders<select id="b-ders" name="ders">'+dersOpts(b.ders,true)+'</select></label><label class="f">Ne yapılacak<input id="b-txt" name="txt" maxlength="140" value="'+esc(b.txt)+'" placeholder="Örn. Üslü sayılar: 30 soru"></label><div class="btns"><button class="btn pri" type="submit">Kaydet</button>'+(isNew?'':'<button class="btn del" type="button" data-a="pdel" data-v="'+esc(dayKey)+'|'+esc(b.id)+'">Sil</button>')+'</div></form>')
}
function bookSheet(b){const isNew=!b;b=b||{name:'',ders:'mat',total:'',done:0};
 sheet(isNew?'Kaynak ekle':'Kaynağı düzenle','<form data-f="book" data-id="'+esc(b.id||'')+'"><label class="f">Kitap adı<input id="k-name" name="name" maxlength="60" required value="'+esc(b.name)+'" placeholder="Örn. 3D TYT Matematik Soru Bankası"></label><label class="f">Ders<select id="k-ders" name="ders">'+dersOpts(b.ders)+'</select></label><div class="fr"><label class="f">Toplam test<input id="k-total" name="total" type="number" inputmode="numeric" min="1" max="500" required value="'+esc(b.total)+'"></label><label class="f">Biten test<input id="k-done" name="done" type="number" inputmode="numeric" min="0" max="500" value="'+esc(b.done)+'"></label></div><div class="btns"><button class="btn pri" type="submit">Kaydet</button>'+(isNew?'':'<button class="btn del" type="button" data-a="bdel" data-v="'+esc(b.id)+'">Sil</button>')+'</div></form>')}
function onboardSheet(){const c=cfg();
 sheet('Hoş geldin','<form data-f="onb"><p>Birkaç bilgiyle uygulamayı ayarlayalım. Hepsi sonradan Ayarlar\'dan değiştirilebilir.</p><label class="f">Öğrencinin adı<input id="o-ad" name="ad" maxlength="30" value="'+esc(c.ad)+'"></label><div class="fr"><label class="f">Şu anki TYT neti (yaklaşık)<input id="o-mev" name="mevcut" type="number" min="0" max="120" value="'+esc(c.mevcut)+'"></label><label class="f">Hedef TYT neti<input id="o-hed" name="hedef" type="number" min="1" max="120" value="'+esc(c.hedef)+'"></label></div><div class="fr"><label class="f">Günlük soru hedefi<input id="o-gs" name="gSoru" type="number" min="0" max="1000" value="'+esc(c.gSoru)+'"></label><label class="f">Günlük süre hedefi (dk)<input id="o-gd" name="gDk" type="number" min="0" max="900" value="'+esc(c.gDk)+'"></label></div><p class="sm mut">Ders hedefleri hedef nete göre otomatik bölünür (80 net için Türkçe 32, Sosyal 15, Matematik 25, Fen 8).</p><div class="btns"><button class="btn pri" type="submit">Başla</button></div></form>')}
function taskSheet(from){
 sheet(from==='abi'?'Görev ver':'Görev ekle','<form data-f="task" data-from="'+esc(from)+'"><label class="f">Görev<input id="t-text" name="text" maxlength="160" required placeholder="Örn. 3D TYT Matematik problemler testinin 1–4 arası"></label><label class="f">Son gün (isteğe bağlı)<input id="t-due" type="date" name="due" min="'+dk()+'"></label><div class="btns"><button class="btn pri" type="submit">Ekle</button></div></form>')
}
function settingsSheet(){
 const c=cfg();
 sheet('Ayarlar','<form data-f="set">'+
 '<div><b>Bu cihazda görünüm</b><div class="seg" style="margin-top:6px"><label><input type="radio" name="mode" value="ogr"'+(UI.mode==='ogr'?' checked':'')+'><span>Öğrenci</span></label><label><input type="radio" name="mode" value="abi"'+(UI.mode==='abi'?' checked':'')+'><span>Abi paneli</span></label></div><p class="sm mut" style="margin-top:6px">Telefonda “Öğrenci”, bilgisayarda “Abi paneli” seç. Veriler aynı, sadece ekranlar farklı.</p></div>'+
 '<label class="f">Öğrencinin adı<input id="s-ad" name="ad" maxlength="30" value="'+esc(c.ad)+'"></label>'+
 '<div class="fr"><label class="f">Başlangıç TYT neti<input id="s-mev" name="mevcut" type="number" min="0" max="120" value="'+esc(c.mevcut)+'"></label><label class="f">TYT hedef net<input id="s-hed" name="hedef" type="number" min="0" max="120" value="'+esc(c.hedef)+'"></label><label class="f">AYT hedef net<input id="s-heda" name="hedefA" type="number" min="0" max="80" value="'+esc(c.hedefA)+'"></label></div>'+
 '<div><b>TYT ders hedefleri (net)</b><div class="fr" style="margin-top:6px">'+SEC.TYT.map(s=>'<label class="f">'+esc(s.n)+' / '+s.q+'<input id="s-h-'+s.k+'" name="h_'+s.k+'" type="number" min="0" max="'+s.q+'" step="0.25" value="'+esc(c.hd[s.k])+'"></label>').join('')+'</div><p class="sm mut" style="margin-top:6px">Sözel öğrenci için 80 net örneği: Türkçe 32, Sosyal 15, Matematik 25, Fen 8.</p></div>'+
 '<label class="f" style="display:flex;gap:10px;align-items:center;font-weight:600"><input id="s-fen" name="fenOff" type="checkbox" style="width:24px;min-height:24px"'+(c.fenOff!==false?' checked':'')+'> TYT Fen\'i şimdilik programa koyma (matematiğe ağırlık ver)</label>'+
 '<label class="f">Program başlangıç tarihi<input id="s-ps" name="planStart" type="date" value="'+esc(c.planStart||'')+'"></label>'+
 '<div class="fr"><label class="f">Günlük soru hedefi<input id="s-gs" name="gSoru" type="number" min="0" max="1000" value="'+esc(c.gSoru)+'"></label><label class="f">Günlük süre hedefi (dk)<input id="s-gd" name="gDk" type="number" min="0" max="900" value="'+esc(c.gDk)+'"></label></div>'+
 '<div class="btns"><button class="btn pri" type="submit">Kaydet</button></div></form>'+
 (BE.hasAuth||NATIVE?'<div class="card" style="margin-top:18px"><h3>Hesap</h3>'+(BE.hasAuth?'<p class="sm">Giriş yapılan hesap: <b>'+esc(S.user)+'</b></p>':'')+(NATIVE?'<label class="f" style="display:flex;gap:10px;align-items:center;margin-top:10px"><input id="s-notif" type="checkbox" style="width:24px;min-height:24px" data-a="notif"'+(LS.g('notif',true)?' checked':'')+'> Günlük hatırlatma bildirimleri (17.25, 21.45; hafta sonu 09.45)</label>':'')+''+(BE.hasAuth?'<div class="btns" style="margin-top:10px">'+(canInstall()?'<button class="btn" data-a="install">Telefona yükle</button>':'')+'<button class="btn del" data-a="logout">Çıkış yap</button></div>':'')+'</div>':'')+
 '<div class="card" style="margin-top:12px"><h3>Yedek</h3><p class="sm mut">Tüm verileri metin olarak kopyalayıp bir yere saklayabilir, gerekirse geri yükleyebilirsin.</p><div class="btns" style="margin-top:8px"><button class="btn" data-a="export">Verileri kopyala</button><button class="btn" data-a="importshow">Yedekten geri yükle</button></div><div id="io"></div></div>'+
 '<p class="sm mut" style="margin-top:12px">Durum: '+(S.loaded.all?'senkron açık':'bağlantı bekleniyor; kayıtlar cihazda tutuluyor')+' · '+S.logs.length+' kayıt, '+S.exams.length+' deneme, '+S.books.length+' kaynak</p>')
}

/* ---------- timer ---------- */
const tmGet=()=>LS.g('tm',{s:null,acc:0});
const tmMs=t=>t.acc+(t.s?Date.now()-t.s:0);
function tick(){const el=$('#tmv');if(!el)return;const ms=tmMs(tmGet());const s=Math.floor(ms/1000);el.textContent=p2(Math.floor(s/3600))+':'+p2(Math.floor(s/60)%60)+':'+p2(s%60)}
setInterval(tick,1000);

/* ---------- toast ---------- */
let toastT=0,toastFn=null;
function toast(msg,label,fn){const t=$('#toast');t.innerHTML='<span></span>'+(label?'<button data-a="toastgo"></button>':'');t.firstChild.textContent=msg;if(label)t.lastChild.textContent=label;toastFn=fn||null;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},label?6000:3500)}

/* ---------- actions ---------- */
const ACT={
 go:v=>{if(location.hash.slice(1)===v){render()}else location.hash=v},
 close:closeSheet,
 settings:settingsSheet,
 newlog:()=>logSheet(),
 logedit:v=>logSheet(S.logs.find(l=>l.id===v)),
 logdel:v=>{const o=removeDoc('logs',v);if(o&&o.kaynak&&num(o.test))bookAdd(o.kaynak,-num(o.test));closeSheet();toast('Kayıt silindi','Geri al',()=>{if(!o)return;upsert('logs',o);if(o.kaynak&&num(o.test))bookAdd(o.kaynak,num(o.test))})},
 install:async()=>{if(deferredInstall){const e=deferredInstall;deferredInstall=null;try{await e.prompt();await e.userChoice}catch(x){}render();return}sheet('Ana ekrana ekle','<ol style="display:grid;gap:10px;padding-left:20px"><li>Safari\'de alttaki <b>Paylaş</b> simgesine dokun.</li><li>Listeden <b>Ana Ekrana Ekle</b>\'yi seç.</li><li><b>Ekle</b>\'ye dokun. TYT Takip ana ekranda elif simgesiyle görünür.</li></ol><p class="sm mut" style="margin-top:10px">Android\'de Chrome menüsündeki “Uygulamayı yükle” ya da “Ana ekrana ekle” de aynı işi görür.</p>')},
 insthide:()=>{LS.s('instHide',true);render()},
 mood:v=>{UI.mood=UI.mood===v?'':v;const t=$('#m-text');UI.draft=t?t.value:UI.draft;render()},
 msgdel:v=>{const o=removeDoc('msgs',v);toast('Mesaj silindi','Geri al',()=>o&&upsert('msgs',o))},
 logf:v=>{UI.logF=v||'';render()},
 review:v=>{const t=TOPIC[v];if(t)logSheet({ders:t.d,konu:v,tur:'tekrar',date:dk()})},
 gokay:()=>{UI.kEx='KAY';ACT.go('konular')},
 bnew:()=>bookSheet(),
 bedit:v=>bookSheet(S.books.find(b=>b.id===v)),
 binc:v=>{const[id,d]=v.split('|');bookAdd(id,+d)},
 bdel:v=>{const o=removeDoc('books',v);closeSheet();toast('Kaynak silindi','Geri al',()=>o&&upsert('books',o))},
 report:()=>{const ctx={M:dayMap(),A:topicAgg(),tyt:exSorted('TYT'),ayt:exSorted('AYT')};ctx.W=weak(ctx.A);ctx.st=streak(ctx.M);const txt=weekReport(ctx);sheet('Haftalık özet','<p class="sm mut">WhatsApp\'a ya da aile grubuna yapıştırabilirsin.</p><textarea id="r-text" readonly style="min-height:220px;margin:10px 0"></textarea><div class="btns"><button class="btn pri" data-a="rcopy">Kopyala</button></div>',el=>{el.querySelector('#r-text').value=txt})},
 rcopy:()=>{const t=$('#r-text');if(!t)return;const ok=()=>toast('Özet kopyalandı');try{navigator.clipboard.writeText(t.value).then(ok,()=>{t.select();toast('Metni seçip kopyala')})}catch(e){t.select()}},
 more:()=>{UI.logN+=60;render()},
 kex:v=>{UI.kEx=v;render()},
 dex:v=>{UI.dEx=v;render()},
 dopen:v=>{UI.open[v]=!UI.open[v];render()},
 lv:v=>{const[id,i]=v.split('|');const n=+i;setTopic(id,lvl(id)===n?n-1:n)},
 newex:()=>exSheet(),
 extur:v=>{UI.dEx=v;exSheet({tur:v,date:dk(),s:{},yk:[]})},
 exedit:v=>exSheet(S.exams.find(e=>e.id===v)),
 exdel:v=>{const o=removeDoc('exams',v);closeSheet();toast('Deneme silindi','Geri al',()=>o&&upsert('exams',o))},
 pdone:v=>{if(!S.plan)return;const done={...(S.plan.done||{})};const now=!done[v];if(now)done[v]=true;else delete done[v];S.plan={...S.plan,done};savePlan();
  if(now){let b=null;for(const k in S.plan.days){const f=S.plan.days[k].find(x=>x.id===v);if(f)b=f}if(b&&DM[b.ders]&&UI.mode==='ogr')toast('Blok tamam. Kaç soru çözdün?','Kayıt ekle',()=>logSheet({ders:b.ders,konu:b.konu,dk:b.dk,tur:'soru',date:dk()}))}},
 pedit:v=>{const[k,id]=v.split('|');const b=(S.plan.days[k]||[]).find(x=>x.id===id);if(b)blockSheet(k,b)},
 padd:v=>blockSheet(v),
 pdel:v=>{const[k,id]=v.split('|');const days={...S.plan.days,[k]:(S.plan.days[k]||[]).filter(x=>x.id!==id)};S.plan={...S.plan,days};savePlan();closeSheet()},
 regen:()=>sheet('Programı yeniden oluştur','<p>Bu haftanın programı, şu anki konu ilerlemesine ve zayıf konulara göre baştan hazırlanır. Yaptığın düzenlemeler ve tamamlandı işaretleri silinir.</p><div class="btns" style="margin-top:14px"><button class="btn pri" data-a="regen2">Yeniden oluştur</button><button class="btn" data-a="close">Vazgeç</button></div>'),
 regen2:()=>{S.plan=genPlan();savePlan();closeSheet();toast('Program yenilendi')},
 newtask:v=>taskSheet(v||'ben'),
 tdone:v=>{const t=S.tasks.find(x=>x.id===v);if(t)upsert('tasks',{...t,done:!t.done,doneTs:!t.done?Date.now():0})},
 tdel:v=>{const o=removeDoc('tasks',v);toast('Görev silindi','Geri al',()=>o&&upsert('tasks',o))},
 note:()=>{const c=cfg();sheet('Kardeşine not','<form data-f="note"><label class="f">Not (telefonunda ana ekranın en üstünde görünür)<textarea id="n-text" name="not" maxlength="400">'+esc(c.not)+'</textarea></label><div class="btns"><button class="btn pri" type="submit">Kaydet</button>'+(c.not?'<button class="btn del" type="button" data-a="notedel">Notu kaldır</button>':'')+'</div></form>')},
 notedel:()=>{saveSettings({not:'',notTs:0});closeSheet()},
 tm:v=>{const t=tmGet();if(v==='start'){if(!t.s)t.s=Date.now()}else if(v==='pause'){t.acc=tmMs(t);t.s=null}else if(v==='reset'){t.acc=0;t.s=null}else if(v==='save'){const m=Math.max(1,Math.round(tmMs(t)/60000));LS.s('tm',{s:null,acc:0});render();logSheet({dk:m,date:dk()});return}LS.s('tm',t);render()},
 logout:async()=>{closeSheet();try{await BE.logOut()}catch(e){}LS.s('cache',null);S.settings={};S.topics={};S.logs=[];S.exams=[];S.tasks=[];S.books=[];S.plan=null;S.prevPlan=null;render()},
 notif:(v,b)=>{const on=b.checked;LS.s('notif',on);setupNotif(on);toast(on?'Hatırlatmalar açıldı':'Hatırlatmalar kapatıldı')},
 forgot:async()=>{const em=($('#l-mail')||{}).value||'';if(!em.trim()){S.authErr='Önce e-posta adresini yaz.';render();return}try{await BE.forgot(em.trim());S.authErr='Şifre sıfırlama bağlantısı e-postana gönderildi.'}catch(e){S.authErr=authMsg(e)}render()},
 toastgo:()=>{$('#toast').hidden=true;if(toastFn)toastFn()},
 export:()=>{const data=JSON.stringify({v:1,settings:S.settings,topics:S.topics,logs:S.logs,exams:S.exams,tasks:S.tasks,books:S.books,msgs:S.msgs});const done=()=>toast('Veriler panoya kopyalandı');
  try{navigator.clipboard.writeText(data).then(done,()=>showIO(data))}catch(e){showIO(data)}},
 importshow:()=>{$('#io').innerHTML='<label class="f" style="margin-top:10px">Yedek metnini yapıştır<textarea id="io-t"></textarea></label><div class="btns" style="margin-top:8px"><button class="btn pri" data-a="import">Geri yükle</button></div><p class="sm mut">Aynı kimlikli kayıtların üzerine yazılır, diğerleri korunur.</p>'},
 import:()=>{let o;try{o=JSON.parse($('#io-t').value)}catch(e){toast('Metin okunamadı');return}if(!o||o.v!==1){toast('Bu bir yedek metni değil');return}
  if(o.settings){S.settings={...o.settings};put('meta/settings',S.settings)}if(o.topics){S.topics={...S.topics,...o.topics};put('meta/topics',{s:S.topics})}
  for(const c of ['logs','exams','tasks','books','msgs'])for(const x of (o[c]||[]))if(x&&x.id&&/^[A-Za-z0-9_.~:@+-]+$/.test(x.id)){const arr=S[c].filter(y=>y.id!==x.id);arr.push(x);S[c]=arr;const b={...x};delete b.id;put(c+'/'+x.id,b)}
  closeSheet();render();toast('Yedek geri yüklendi')}
};
function showIO(data){const io=$('#io');if(!io)return;io.innerHTML='<label class="f" style="margin-top:10px">Kopyalanamadı; metni seçip kopyala<textarea id="io-o" readonly></textarea></label>';const t=$('#io-o');t.value=data;t.select()}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const f=ACT[b.dataset.a];if(f){if(b.type!=='checkbox')e.preventDefault();f(b.dataset.v,b)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#sheet').hidden)closeSheet()});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='f-ders'){$('#f-konu').innerHTML=konuOpts(t.value,'');$('#f-kay').innerHTML=kayOpts(t.value,'')}});
document.addEventListener('input',e=>{const f=e.target.form;if(!f)return;if(f.dataset.f==='log')logSum(f);if(f.dataset.f==='ex'){if(e.target.id==='e-q'){const q=e.target.value.trim().toLocaleLowerCase('tr');f.querySelectorAll('.chips label').forEach(l=>{l.hidden=!!q&&!l.dataset.n.includes(q)});if(q)f.querySelectorAll('details').forEach(d=>{d.open=true})}else exCalc(f)}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;const fd=new FormData(f);const g=k=>String(fd.get(k)??'').trim();
 if(f.dataset.f==='log'){
  let soru=num(g('soru')),d=num(g('d')),y=num(g('y'));if(!soru&&(d||y))soru=d+y;
  if(d+y>soru){toast('Doğru + yanlış, soru sayısından fazla olamaz');return}
  if(!num(g('dk'))&&!soru){toast('Süre ya da soru sayısı gir');return}
  const prev=f.dataset.id?S.logs.find(l=>l.id===f.dataset.id):null;
  const o={id:f.dataset.id||uid(),date:g('date')||dk(),ders:g('ders'),konu:g('konu'),tur:g('tur')||'soru',dk:num(g('dk')),soru,d,y,kaynak:g('kaynak'),test:num(g('test')),not:g('not'),ts:prev?prev.ts:Date.now()};
  upsert('logs',o);
  if(prev&&prev.kaynak&&num(prev.test)&&prev.kaynak!==o.kaynak)bookAdd(prev.kaynak,-num(prev.test));
  if(o.kaynak){const dlt=o.test-(prev&&prev.kaynak===o.kaynak?num(prev.test):0);if(dlt)bookAdd(o.kaynak,dlt)}
  if(o.konu){const tgt=o.tur==='tekrar'?(lvl(o.konu)>=3?4:3):({konu:1,video:1,soru:2,brans:2}[o.tur]||0);if(lvl(o.konu)<tgt)setTopic(o.konu,tgt)}
  closeSheet();toast(prev?'Kayıt güncellendi':'Kaydedildi. Bugün '+fmtDk((dayMap()[dk()]||{dk:0}).dk)+' çalıştın.')}
 else if(f.dataset.f==='ex'){
  const tur=f.dataset.tur;const s={};for(const x of SEC[tur]){const d=num(g(x.k+'_d')),y=num(g(x.k+'_y'));if(d+y>x.q){toast(x.n+': doğru + yanlış '+x.q+' soruyu geçemez');return}s[x.k]={d,y}}
  const sub={};for(const x of SEC[tur])if(x.sub)for(const z of x.sub){const a=g('sub_'+z[0]+'_d'),b=g('sub_'+z[0]+'_y');if(a!==''||b!=='')sub[z[0]]={d:num(a),y:num(b)}}
  const prev=f.dataset.id?S.exams.find(x=>x.id===f.dataset.id):null;
  upsert('exams',{id:f.dataset.id||uid(),tur,ad:g('ad'),date:g('date')||dk(),s,sub,yk:fd.getAll('yk').map(String).filter(id=>TOPIC[id]),ts:prev?prev.ts:Date.now()});
  UI.dEx=tur;closeSheet();toast('Deneme kaydedildi')}
 else if(f.dataset.f==='block'){
  const k=f.dataset.day;const id=f.dataset.id||uid();const b={id,time:g('time')||'18:00',ders:g('ders'),dk:num(g('dk'))||30,txt:g('txt')||dn(g('ders')),konu:''};
  const old=(S.plan.days[k]||[]).find(x=>x.id===id);if(old&&old.ders===b.ders)b.konu=old.konu||'';
  const list=(S.plan.days[k]||[]).filter(x=>x.id!==id);list.push(b);S.plan={...S.plan,days:{...S.plan.days,[k]:list}};savePlan();closeSheet()}
 else if(f.dataset.f==='task'){if(!g('text'))return;upsert('tasks',{id:uid(),text:g('text'),due:g('due'),done:false,from:f.dataset.from,ts:Date.now()});closeSheet();toast(f.dataset.from==='abi'?'Görev telefonuna gönderildi':'Görev eklendi')}
 else if(f.dataset.f==='login'){S.authErr='Giriş yapılıyor…';render();BE.signIn(g('mail'),String(fd.get('pass')||'')).then(()=>{S.authErr=''}).catch(er=>{S.authErr=authMsg(er);render()})}
 else if(f.dataset.f==='book'){const id=f.dataset.id||uid();const prev=S.books.find(b=>b.id===id);upsert('books',{id,name:g('name'),ders:g('ders'),total:Math.max(1,num(g('total'))),done:Math.max(0,num(g('done'))),ts:prev?prev.ts:Date.now()});closeSheet();toast(prev?'Kaynak güncellendi':'Kaynak eklendi')}
 else if(f.dataset.f==='onb'){const h=Math.max(1,num(g('hedef')));const hd={};for(const x of SEC.TYT)hd[x.k]=Math.min(x.q,Math.round(DEF.hd[x.k]*h/80*4)/4);saveSettings({ad:g('ad'),mevcut:num(g('mevcut')),hedef:h,hd,gSoru:num(g('gSoru')),gDk:num(g('gDk')),setup:true});closeSheet();toast('Hazırsın. İlk kaydını ekleyerek başla.')}
 else if(f.dataset.f==='msg'){const text=g('text');const mood=me()==='ogr'?(UI.mood||''):'';if(!text&&!mood){toast('Bir şey yaz ya da nasıl olduğunu seç');return}UI.draft='';UI.mood='';UI.scrollMsg=true;if(f.text)f.text.value='';upsert('msgs',{id:uid(),from:me(),text,mood,ts:Date.now(),read:false});toast(me()==='ogr'?'Abine gönderildi':'Gönderildi')}
 else if(f.dataset.f==='note'){saveSettings({not:g('not'),notTs:Date.now()});closeSheet();toast('Not kaydedildi')}
 else if(f.dataset.f==='set'){
  const m=g('mode');if(m&&m!==UI.mode){UI.mode=m;LS.s('mode',m);history.replaceState(null,'','#'+NAV[m][0][0]);pickView()}
  const hd={};for(const s of SEC.TYT)hd[s.k]=num(g('h_'+s.k));
  const fo=fd.get('fenOff')==='on';const fenCh=fo!==(cfg().fenOff!==false);saveSettings({setup:true,fenOff:fo,planStart:g('planStart'),ad:g('ad'),mevcut:num(g('mevcut')),hedef:num(g('hedef')),hedefA:num(g('hedefA')),hd,gSoru:num(g('gSoru')),gDk:num(g('gDk'))});closeSheet();if(fenCh&&S.plan&&Object.keys(S.plan.done||{}).length)toast('Fen ayarı değişti. Bu haftanın programına yansıması için Program\'dan “Yeniden oluştur”a dokun.');else toast('Ayarlar kaydedildi')}
});

render();
connect();
