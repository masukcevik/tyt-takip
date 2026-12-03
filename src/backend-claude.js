// Claude artifact veritabanı (claude.use("db")) ile çalışan arka uç.
export const hasAuth=false;
let db=null;let unsubs=[];
export function watchAuth(cb){
 cb({state:'in',user:''});
 (async()=>{let d=null;try{d=window.claude&&window.claude.use?await window.claude.use('db'):null}catch(e){d=null}db=d;cb({state:'in',user:'',db:!!d})})();
}
const Q={};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export function put(path,data,onErr){if(!db)return;const q=Q[path]||(Q[path]={busy:false,next:undefined});q.next=data;if(!q.busy)flush(path,onErr)}
async function flush(path,onErr){const q=Q[path];q.busy=true;while(q.next!==undefined){const d=q.next;q.next=undefined;for(let t=0;t<2;t++){try{if(d===null)await db.doc(path).delete();else await db.doc(path).set(d);break}catch(e){if(e&&e.code==='unavailable'&&t===0){await sleep(600+Math.random()*900);continue}onErr(e);break}}}q.busy=false}
export function unsubscribe(){unsubs.forEach(u=>{try{u()}catch(e){}});unsubs=[]}
export function subscribe(feeds,ok,fail){
 unsubscribe();if(!db)return;
 for(const f of feeds){
  const ref=f.t==='doc'?db.doc(f.p):db.collection(f.p);
  unsubs.push(ref.onSnapshot(s=>{
   if(f.t==='doc')f.on(s.exists?s.data():null);else f.on(s.docs.map(x=>({...x.data(),id:x.id})));
   ok(f.k,!(s.metadata&&s.metadata.fromCache))
  },e=>fail(f.k,e)));
 }
}
export const signIn=async()=>{};export const logOut=async()=>{};export const forgot=async()=>{};
