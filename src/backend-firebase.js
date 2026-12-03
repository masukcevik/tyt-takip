import {initializeApp} from 'firebase/app';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,doc,collection,onSnapshot,setDoc,deleteDoc} from 'firebase/firestore';
import {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,onAuthStateChanged,signInWithEmailAndPassword,signOut,sendPasswordResetEmail} from 'firebase/auth';
import {firebaseConfig} from './firebase-config.js';

export const hasAuth=true;
const CONFIGURED=!!(firebaseConfig&&firebaseConfig.apiKey&&!/^BURAYA/.test(firebaseConfig.apiKey));
let fs=null,auth=null;
if(CONFIGURED){const app=initializeApp(firebaseConfig);fs=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence]})}
const ROOT='tytTakip/main/';
let unsubs=[];

export function watchAuth(cb){
 if(!CONFIGURED){cb({state:'nocfg'});return}
 onAuthStateChanged(auth,u=>cb(u?{state:'in',user:u.email||'',db:true}:{state:'out'}));
}
export function put(path,data,onErr){if(!fs)return;const r=doc(fs,ROOT+path);(data===null?deleteDoc(r):setDoc(r,data)).catch(onErr)}
export function unsubscribe(){unsubs.forEach(u=>{try{u()}catch(e){}});unsubs=[]}
export function subscribe(feeds,ok,fail){
 unsubscribe();
 for(const f of feeds){
  const ref=f.t==='doc'?doc(fs,ROOT+f.p):collection(fs,ROOT+f.p);
  unsubs.push(onSnapshot(ref,{includeMetadataChanges:true},s=>{
   if(f.t==='doc')f.on(s.exists()?s.data():null);else f.on(s.docs.map(x=>({...x.data(),id:x.id})));
   ok(f.k,!s.metadata.fromCache)
  },e=>fail(f.k,e)));
 }
}
export const signIn=(e,p)=>signInWithEmailAndPassword(auth,e,p);
export const logOut=()=>signOut(auth);
export const forgot=e=>sendPasswordResetEmail(auth,e);
