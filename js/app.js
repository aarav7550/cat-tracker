
// js/app.js: Progress Tracker (v2 UI on real data and Firebase)
import { initializeApp, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, collection, onSnapshot, writeBatch, arrayUnion, arrayRemove, increment, serverTimestamp, query, where, orderBy } from "./vendor/firebase.js";
/* demo mode (app.html?demo): the same app on the same books, but with sample marks kept in memory. It never talks to Firebase, so it cannot touch real progress. */
const QS=new URLSearchParams(location.search),DEMO=QS.has('demo'),FROM_APP=QS.get('demo')==='app';
let app=null,auth={currentUser:null},db=null;
if(!DEMO){
app=initializeApp({apiKey:"AIzaSyDZYhvIHGhQup_D4AaiJEzICZCNJAxnqQs",authDomain:"cat-tracker-c1bd3.firebaseapp.com",projectId:"cat-tracker-c1bd3",storageBucket:"cat-tracker-c1bd3.firebasestorage.app",messagingSenderId:"644798727313",appId:"1:644798727313:web:e08b0d09d1d7788573ab30"});
auth=getAuth(app);
/* data is kept on the device too, so the app opens offline and changes made offline are sent once you are back online */
try{db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})})}catch(e){db=getFirestore(app)}
}

/* ---- real data, in the shape the screens use ---- */
const SUBJ=[{id:'qa',short:'Quants'},{id:'lrdi',short:'LRDI'},{id:'varc',short:'VARC'}],BOOKS=[],UM=new Map();
const done=new Set(),prac={ch:{},gen:{}},COUNTERS=[];
SUBJ.forEach(s=>{
 s.books=window.DATA.filter(d=>d.subject===s.short).map(d=>{
  const b={id:d.id,name:d.name,s};
  b.chs=d.chapters.map(c=>({cid:c.id,name:c.name,sets:c.sections.map(sec=>{
   const grouped=new Set(),units=[];
   const add=(qs,g)=>{const u={id:[d.id,c.id,sec.id,qs[0]].join('.'),qs,g,b:d.id,ch:c.id,sec:sec.id};units.push(u);UM.set(u.id,u)};
   (sec.groups||[]).forEach(g=>{g.questions.forEach(q=>grouped.add(q));add(g.questions,g.id)});
   for(let q=sec.from;q<=sec.to;q++)if(!grouped.has(q))add([q]);
   units.sort((x,y)=>x.qs[0]-y.qs[0]);
   return{name:sec.id==='tyl'?'TYL':'SD'+sec.id.slice(2),sec:sec.id,units};
  })}));
  prac.ch[b.id]=b.chs.map(()=>0);
  b.chs.forEach((c,i)=>COUNTERS.push({d:b.id,c:c.cid,get:()=>prac.ch[b.id][i],set:v=>prac.ch[b.id][i]=v}));
  BOOKS.push(b);return b;
 });
 prac.gen[s.id]=0;
 COUNTERS.push({d:'general-'+s.short,c:'general',get:()=>prac.gen[s.id],set:v=>prac.gen[s.id]=v});
});

/* ---- saving: 2 s after the last change, write only the difference ---- */
let authReady=false,uid=null,hydrated=null;                       // the signed-in user: all data lives under users/{uid}/
const base=new Set(),pbase={},LOG=[];
const pk=c=>c.d+'|'+c.c;
COUNTERS.forEach(c=>pbase[pk(c)]=0);
let saveT=null;
const save=()=>{clearTimeout(saveT);saveT=setTimeout(flush,DEMO?0:2000)};
function flush(){
 clearTimeout(saveT);
 if(!uid&&!DEMO)return;
 const docs={},slot=id=>docs[id]||(docs[id]={q:[],p:[]});
 const change=(k,on)=>{const[uid,q]=k.split(':'),u=UM.get(uid);slot(u.b).q.push({u,q:+q,on})};
 done.forEach(k=>{if(!base.has(k)){change(k,true);base.add(k)}});
 base.forEach(k=>{if(!done.has(k)){change(k,false);base.delete(k)}});
 COUNTERS.forEach(c=>{const n=c.get()-pbase[pk(c)];if(n){slot(c.d).p.push({c:c.c,n});pbase[pk(c)]=c.get()}});
 Object.entries(docs).forEach(([id,x])=>DEMO?demoCommit(id,x):commit(id,x));
 persist();
}
/* demo mode: the change goes into the in-memory log instead of Firebase, so Analytics still moves */
function demoCommit(id,{q,p}){
 const ms=Date.now();
 q.forEach(({u,q,on})=>entries.push({ms,book:id,ch:u.ch,sec:u.sec,q,on}));
 p.forEach(r=>entries.push({ms,book:id,kind:'practice',ch:r.c,n:r.n}));
}
async function commit(id,{q,p}){
 const batch=writeBatch(db),ref=doc(db,'users',uid,'books',id),ms=Date.now(),groups={};
 const log=o=>batch.set(doc(collection(db,'users',uid,'log')),{at:serverTimestamp(),ms,book:id,...o});
 q.forEach(({u,q,on})=>{(groups[u.ch+'|'+u.sec+'|'+on]||=[]).push(q);log({ch:u.ch,sec:u.sec,q,on,...(u.g?{g:u.g}:{})})});
 Object.entries(groups).forEach(([k,list])=>{const[ch,sec,on]=k.split('|');batch.set(ref,{done:{[ch]:{[sec]:(on==='true'?arrayUnion:arrayRemove)(...list)}}},{merge:true})});
 p.forEach(r=>{batch.set(ref,{practice:{[r.c]:increment(r.n)}},{merge:true});log({kind:'practice',ch:r.c,n:r.n})});
 const n=q.length+p.length,name=BOOKS.find(b=>b.id===id)?.name||id.replace('general-','')+' practice';
 const entry={t:new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}),m:name+': '+n+(n>1?' changes':' change'),s:'ok'};
 try{await batch.commit();LOG.unshift(entry)}
 catch(e){entry.s='err';entry.e=e.code||e.message;LOG.unshift(entry);showError()}
 paintSync();
}
addEventListener('pagehide',flush);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
const syncRows=()=>LOG.slice(0,15).map(l=>'<div class="logrow'+(l.s==='err'?' err':'')+'"><span class="dot"></span><div class="lm"><b>'+l.m+'</b><p class="meta">'+l.t+(l.e?' · '+l.e:'')+'</p></div></div>').join('')||'<div class="row2"><span class="lbl">Nothing synced yet.</span></div>';
const paintSync=()=>{const e=document.getElementById('synclist');if(e)e.innerHTML=syncRows()};
function showError(){
 if(document.getElementById('syncerr'))return;
 const a=document.createElement('a');a.id='syncerr';a.className='btn';a.href='#settings';a.textContent='Sync error';
 a.style.cssText='position:fixed;top:12px;right:16px;z-index:30;border-color:#ff5a5a';document.body.append(a);
}
const LOGIN='index.html#login';
const account=()=>DEMO
 ?(FROM_APP?'<div class="acct"><b>Demo mode</b><p class="meta">Sample data only. Your own progress is not touched.</p><div class="acts"><a class="btn solid" href="app.html">Back to my app</a></div></div>':'<div class="acct"><b>Not signed in</b><p class="meta">Log in to save your progress.</p><div class="acts"><a class="btn solid" href="'+LOGIN+'">Log in</a></div></div>')
 :auth.currentUser
 ?'<div class="acct"><p class="meta">Signed in as '+auth.currentUser.email+'</p><div class="acts"><button class="btn" id="signout">Sign out</button></div></div>'
 :'<div class="acct"><b>Not signed in</b><p class="meta">Log in to save your progress.</p><div class="acts"><a class="btn solid" href="'+LOGIN+'">Log in</a></div></div>';

/* ---- reading the books and the log ---- */
let refreshT=null,entries=[];
/* demo seed: js/demo-data.js says which questions are already marked, on top of the real books */
const SEED=window.DEMO_SEED||{};
function buildDemo(){
 done.clear();base.clear();entries=[];
 COUNTERS.forEach(c=>c.set(0));
 const bk=id=>BOOKS.find(b=>b.id===id),units=[];
 (SEED.marks||[]).forEach(([id,ci,sec,from,to])=>{
  const b=bk(id),c=b&&b.chs[ci],st=c&&c.sets.find(x=>x.sec===sec);if(!st)return;
  st.units.forEach(u=>{if(u.qs[0]>=from&&u.qs[u.qs.length-1]<=to)units.push(u)});
 });
 const N=units.length,days=SEED.days||40,now=Date.now()-60000;
 units.forEach((u,i)=>{
  const f=N>1?i/(N-1):1,d=Math.round((days-1)*(1-f)),ms=now-d*864e5-(N-i);
  u.qs.forEach(q=>{const k=u.id+':'+q;done.add(k);base.add(k);entries.push({ms,book:u.b,ch:u.ch,sec:u.sec,q,on:true})});
 });
 (SEED.practice||[]).forEach(([id,ci,n],i)=>{
  const b=bk(id);if(!b||!b.chs[ci])return;
  prac.ch[id][ci]=n;entries.push({ms:now-(i%7)*864e5-i,book:id,kind:'practice',ch:b.chs[ci].cid,n});
 });
 Object.entries(SEED.general||{}).forEach(([sid,n],i)=>{
  const s=SUBJ.find(x=>x.id===sid);if(!s||!n)return;
  prac.gen[sid]=n;entries.push({ms:now-(i+1)*864e5,book:'general-'+s.short,kind:'practice',ch:'general',n});
 });
 COUNTERS.forEach(c=>pbase[pk(c)]=c.get());
 entries.sort((a,b)=>a.ms-b.ms);
}
if(DEMO){authReady=true;buildDemo()}
const refresh=()=>{clearTimeout(refreshT);refreshT=setTimeout(()=>{
 if(curB)paintBook(true);else if(page!=='settings')repaint();
 paintFab()},150)};
const fail=e=>{LOG.unshift({t:'Reading',m:'Could not load data',s:'err',e:e.code||e.message});showError();paintSync()};
const snapshot=()=>JSON.stringify([[...done].sort(),prac]);
let unsubs=[];
const stopListening=()=>{unsubs.forEach(u=>u());unsubs=[]};
function listen(){
 stopListening();
 [...new Set(COUNTERS.map(c=>c.d))].forEach(id=>unsubs.push(onSnapshot(doc(db,'users',uid,'books',id),snap=>{
  const d=snap.data()||{},before=snapshot(),remote=new Set();
  UM.forEach(u=>{if(u.b===id)u.qs.forEach(q=>{if(d.done?.[u.ch]?.[u.sec]?.includes(q))remote.add(u.id+':'+q)})});
  const mine=k=>k.startsWith(id+'.');
  const added=[...done].filter(k=>mine(k)&&!base.has(k)),removed=[...base].filter(k=>mine(k)&&!done.has(k));
  [...base].filter(mine).forEach(k=>base.delete(k));[...done].filter(mine).forEach(k=>done.delete(k));
  remote.forEach(k=>{base.add(k);done.add(k)});added.forEach(k=>done.add(k));removed.forEach(k=>done.delete(k));
  COUNTERS.filter(c=>c.d===id).forEach(c=>{const un=c.get()-pbase[pk(c)],r=d.practice?.[c.c]||0;pbase[pk(c)]=r;c.set(Math.max(0,r+un))});
  if(snapshot()!==before)refresh();
  persist();
 },fail)));
 const from=Date.now()-92*864e5;
 unsubs.push(onSnapshot(query(collection(db,'users',uid,'log'),where('ms','>=',from),orderBy('ms')),s=>{entries=s.docs.map(d=>d.data());if(page==='analytics')refresh()},fail));
}
/* a new sign-in starts from nothing: whatever the account has is read back from Firebase */
function resetState(){
 clearTimeout(saveT);
 done.clear();base.clear();
 COUNTERS.forEach(c=>{c.set(0);pbase[pk(c)]=0});
 entries=[];LOG.length=0;
}
/* instant start: the last known progress is kept on the phone, so Home and Continue show at once
   instead of waiting for Firebase to load and sign in. Firebase still has the final word. */
const CK='pt-cache';let cacheT=0;
function persist(){
 if(DEMO)return;clearTimeout(cacheT);
 cacheT=setTimeout(()=>{if(!uid)return;try{localStorage.setItem(CK,JSON.stringify({u:uid,d:[...done],p:Object.fromEntries(COUNTERS.map(c=>[pk(c),c.get()]))}))}catch(e){}},400);
}
function hydrate(){
 if(DEMO)return;
 try{
  const c=JSON.parse(localStorage.getItem(CK)),u=localStorage.getItem('pt-uid');
  if(!c||!u||c.u!==u)return;
  c.d.forEach(k=>{if(UM.has(k.split(':')[0])){done.add(k);base.add(k)}});
  COUNTERS.forEach(x=>{const v=Math.max(0,+(c.p||{})[pk(x)]||0);x.set(v);pbase[pk(x)]=v});
  hydrated=u;
 }catch(e){}
}
/* a study day starts at 5 a.m. */
const dayKey=ms=>new Date(ms-5*36e5).toDateString();
const subjOf=id=>{const b=BOOKS.find(b=>b.id===id);if(b)return b.s.id;const g=SUBJ.find(s=>'general-'+s.short===id);return g?g.id:null};
function history(){
 const mk=()=>Object.fromEntries(SUBJ.map(s=>[s.id,{}])),n=mk(),qs=mk(),qOn={},marked={},on={},stacks={};
 const bump=(s,d,v)=>n[s][d]=(n[s][d]||0)+v,qbump=(s,d,v)=>qs[s][d]=(qs[s][d]||0)+v;
 entries.forEach(e=>{
  const sj=subjOf(e.book);if(!sj)return;
  const day=dayKey(e.ms);
  if(e.kind==='practice'){
   const st=stacks[e.book+'/'+e.ch]||=[];
   if(e.n>0){st.push([day,e.n]);bump(sj,day,e.n);qbump(sj,day,e.n);return}
   let left=-e.n;while(left>0&&st.length){const top=st.at(-1),t=Math.min(left,top[1]);top[1]-=t;left-=t;bump(sj,top[0],-t);qbump(sj,top[0],-t);if(!top[1])st.pop()}
   return;
  }
  const u=[...UM.values()].find(u=>u.b===e.book&&u.ch===e.ch&&u.sec===e.sec&&u.qs.includes(e.q));
  if(!u)return;
  const k=u.id+':'+e.q;
  if(e.on&&!qOn[k]){qOn[k]=day;qbump(sj,day,1)}else if(!e.on&&qOn[k]){qbump(sj,qOn[k],-1);delete qOn[k]}
  const set=marked[u.id]||=new Set();e.on?set.add(e.q):set.delete(e.q);
  const full=set.size===u.qs.length;
  if(full&&!on[u.id]){on[u.id]=day;bump(sj,day,1)}else if(!full&&on[u.id]){bump(sj,on[u.id],-1);delete on[u.id]}
 });
 const last91=m=>Array.from({length:91},(_,i)=>m[dayKey(Date.now()-(90-i)*864e5)]||0); // oldest first
 const sd=Object.fromEntries(SUBJ.map(s=>[s.id,last91(n[s.id])])),sq=Object.fromEntries(SUBJ.map(s=>[s.id,last91(qs[s.id])]));
 const sum=o=>Array.from({length:91},(_,i)=>SUBJ.reduce((t,s)=>t+o[s.id][i],0));
 const days=sum(sd),qdays=sum(sq);
 const used=entries.length?Math.min(91,Math.floor((Date.now()-entries[0].ms)/864e5)+1):1;
 return{days,qdays,sd,sq,used};
}

/* ---- helpers ---- */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cu=c=>c.sets.flatMap(x=>x.units);
const allU=b=>b.chs.flatMap(cu);
/* cnt counts problems (a group is one, done only when all its questions are); qc counts printed questions */
const uDone=u=>u.qs.every(q=>done.has(u.id+':'+q));
const cnt=us=>[us.filter(uDone).length,us.length];
const qc=us=>us.reduce((a,u)=>[a[0]+u.qs.filter(q=>done.has(u.id+':'+q)).length,a[1]+u.qs.length],[0,0]);
const sdc=all=>{const sets=all.filter(s=>s.name!=='TYL');let d=0;sets.forEach(s=>{const[a,b]=cnt(s.units);if(b&&a===b)d++});return[d,sets.length]};
const subjSets=s=>s.books.flatMap(b=>b.chs.flatMap(c=>c.sets));
const pChSum=b=>prac.ch[b.id].reduce((a,n)=>a+n,0);
const pBook=pChSum;
const pSubjCh=s=>s.books.reduce((a,b)=>a+pChSum(b),0);
const pSubj=s=>pSubjCh(s)+prac.gen[s.id];
const qn=n=>n+(n===1?' question':' questions');
const P=(d,t)=>t?Math.round(d/t*1000)/10:0;
/* subject %: practice counts only after every workbook question is done */
const SP=(d,pr,t)=>P(t&&d===t?d+pr:d,t);
const split=(d,pr,t)=>{const s=t+pr;return s?[d/s*100,pr/s*100]:[0,0]}; // whole bar = book total + practice
const sty=s=>'--ac:var(--'+s.id+');--on:var(--'+s.id+'-on)';
const lbl=u=>u.qs[0]+'–'+u.qs[u.qs.length-1];
const pop=e=>{e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')};

/* count-up: steady digits (tabular font), and paints never fight the animation */
function countUp(el,from){
 const final=el.textContent,m=final.match(/^(\d+(?:\.\d+)?)(%?)$/);if(!m)return;
 const to=+m[1],sfx=m[2],dec=m[1].includes('.'),quiet=from!==undefined;
 if(from===to)return;   /* already showing this value: nothing to animate */
 const a0=from||0;
 /* start counting only when the box holding the number begins to appear */
 let wait=0;for(let a=el;!quiet&&a&&a.id!=='main';a=a.parentElement){const s=parseFloat(getComputedStyle(a).animationDelay);if(s){wait=s*1000;break}}
 const t0=performance.now()+(quiet?0:wait+80);el.textContent=(dec?a0.toFixed(1):a0)+sfx;
 el.dataset.anim='1';
 (function f(now){
  const k=Math.max(0,Math.min(1,(now-t0)/420)),v=a0+(to-a0)*(1-Math.pow(1-k,3));
  if(k<1){el.textContent=(dec?v.toFixed(1):Math.round(v))+sfx;requestAnimationFrame(f)}
  else{delete el.dataset.anim;el.textContent=el._final||final}
 })(t0);
}

/* ---- theme (switcher lives in Settings) ---- */
const THEMES=[['light','White'],['dark','Dark'],['oled','OLED']];
const TCOLOR={light:'#ffffff',dark:'#161616',oled:'#000000'};
let theme=document.documentElement.dataset.theme;
const metaTheme=document.querySelector('meta[name="theme-color"]');
metaTheme.content=TCOLOR[theme];
function reveal(fn,from){
 if(RM||!document.startViewTransition||!from){fn();return}
 const b=from.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
 document.startViewTransition(fn).ready.then(()=>document.documentElement.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+R+'px at '+x+'px '+y+'px)']},{duration:650,easing:'cubic-bezier(.3,.7,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
}
function setTheme(t,from){
 if(t===theme)return;
 const slow=RM||!document.startViewTransition||!from;
 reveal(()=>applyTheme(t,slow),from);
}
function applyTheme(t,slow){
 theme=t;const r=document.documentElement;if(slow)r.classList.add('theming');r.dataset.theme=t;
 try{localStorage.setItem('pt-theme',t)}catch(e){}
 const sg=document.getElementById('themeSeg');
 if(sg){sg.style.setProperty('--i',THEMES.findIndex(x=>x[0]===t));sg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.th===t))}
 metaTheme.content=TCOLOR[t];
 setTimeout(()=>r.classList.remove('theming'),450);
}

/* ---- start tab (Settings) ---- */
let startTab='home';try{startTab=localStorage.getItem('pt-start')||'home'}catch(e){}
function setStart(v){
 startTab=v;try{localStorage.setItem('pt-start',v)}catch(e){}
 const sg=document.getElementById('startSeg');
 if(sg){sg.style.setProperty('--i',v==='analytics'?1:0);sg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.start===v))}
}

/* ---- floating nav bar ---- */
const NAVS=[[.86,'Small'],[1,'Medium'],[1.14,'Large']];
let navSz=1;try{const v=localStorage.getItem('pt-nav');if(NAVS[v])navSz=+v}catch(e){}
function setNav(i){navSz=i;document.documentElement.style.setProperty('--dz',NAVS[i][0])}
setNav(navSz);
/* repaint the subject headers in problems or questions */
function paintAg(q){
 main.querySelectorAll('.ag').forEach((el,i)=>{
  const s=SUBJ[i],[d,t]=(q?qc:cnt)(s.books.flatMap(allU)),[a,b]=split(d,pSubj(s),t),set=(sel,v)=>{const e=el.querySelector(sel);e.textContent=v;numify(e)};
  set('.agpct',SP(d,pSubj(s),t)+'%');set('.figs b',String(d));set('.agt',' / '+t+(q?' questions':' problems'));
  setW(el.querySelector('.agh .bk'),a);setW(el.querySelector('.agh .pr'),b);
 });
}
const NAV=[['home','Home','#home'],['analytics','Analytics','#analytics'],['settings','Settings','#settings']];
/* Lucide-style icons: same 24px grid, same stroke width, same colour via currentColor */
const ICON={
 home:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 analytics:'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
 settings:'<path d="M14 17H5"/><path d="M19 7h-9"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>'
};
const dock=document.getElementById('dock');
dock.innerHTML=NAV.map(([k,l,h])=>'<a class="tab" data-tab="'+k+'" href="'+h+'" aria-label="'+l+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg><b>'+l+'</b></a>').join('');
/* the sliding bubble: one element behind the tabs. It glides to the active tab; the edge it moves towards leaves first and
   the other follows, so it stretches while it travels. Its start is worked out from the numbers below, never read back
   from the screen, so a new tap in the middle of a glide simply carries on from where the bubble is right now. */
const pill=document.createElement('i');pill.className='pill';dock.prepend(pill);
const PILL_MS=420,easeOut=x=>1-Math.pow(1-x,3);
let navKey=null,pillNow=null,pillMove=null;
function pillBox(i){
 const cs=getComputedStyle(dock),v=n=>parseFloat(cs.getPropertyValue(n))||0,t=dock.querySelectorAll('.tab')[i];
 const l=v('--pad')+i*(v('--ts')+v('--gap'));
 return{l,r:l+v('--ex')+(parseFloat(t.style.getPropertyValue('--tw'))||90)};
}
function pillAt(){   /* where the bubble is right now */
 if(!pillMove)return pillNow;
 const p=Math.min(1,(performance.now()-pillMove.t0)/PILL_MS),m=pillMove;
 return{l:m.a.l+(m.b.l-m.a.l)*m.eL(p),r:m.a.r+(m.b.r-m.a.r)*m.eR(p)};
}
function putPill(box){pill.style.left=box.l+'px';pill.style.width=(box.r-box.l)+'px'}
function movePill(i,instant){
 const b=pillBox(i),a=pillAt();
 if(pillMove){pillMove.anim.cancel();pillMove=null}
 if(instant||RM||!a||document.hidden){pillNow=b;putPill(b);return}
 if(Math.abs(a.l-b.l)<.5&&Math.abs(a.r-b.r)<.5){pillNow=b;putPill(b);return}
 const right=b.l+b.r>=a.l+a.r;   /* moving right: the right edge leads */
 const lead=p=>easeOut(Math.min(1,p*1.2)),lag=p=>easeOut(Math.max(0,(p-.16)/.84));
 const m={a,b,t0:performance.now(),eL:right?lag:lead,eR:right?lead:lag},fr=[];
 for(let j=0;j<=14;j++){const p=j/14,l=a.l+(b.l-a.l)*m.eL(p),r=a.r+(b.r-a.r)*m.eR(p);fr.push({left:l+'px',width:Math.max(0,r-l)+'px'})}
 putPill(b);   /* the end state is in place; the animation only covers the way there */
 pillNow=b;
 m.anim=pill.animate(fr,{duration:PILL_MS,easing:'linear'});
 m.anim.onfinish=()=>{if(pillMove===m){pillMove=null;m.anim.cancel()}};
 pillMove=m;
}
/* each tab grows to fit its own label: icon + small gap + label + end padding */
function measureDock(){
 dock.querySelectorAll('.tab').forEach(a=>a.style.setProperty('--tw',a.querySelector('b').offsetWidth+'px'));
 if(navKey!==null)movePill(NAV.findIndex(n=>n[0]===navKey),true);   /* label widths or bar size changed: put the bubble straight on the tab */
}
measureDock();
if(document.fonts){document.fonts.load('700 14.4px "Inter"').then(measureDock).catch(()=>{});document.fonts.ready.then(measureDock)}
window.addEventListener('load',measureDock);
function nav(active){
 dock.querySelectorAll('.tab').forEach(a=>{const on=a.dataset.tab===active;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 const i=NAV.findIndex(n=>n[0]===active);
 if(i<0)return;
 const first=navKey===null,same=navKey===active;navKey=active;
 if(!same)movePill(i,first);
}
/* slide away when scrolling down, come back when scrolling up */
let lastY=window.scrollY,ticking=false;
window.addEventListener('scroll',()=>{
 if(gliding){lastY=window.scrollY;return}
 if(ticking)return;ticking=true;
 requestAnimationFrame(()=>{
  const y=Math.max(0,window.scrollY),d=y-lastY;
  if(y<60||d<-6)dock.classList.remove('hide');else if(d>6)dock.classList.add('hide');
  lastY=y;ticking=false;
 });
},{passive:true});

/* ---- views ---- */
const main=document.getElementById('main');
let page='home',curB=null,curS=null,openCh=null,xg=null,xEl=null;
/* Home shows one subject at a time (picked from the screen edge). HS.i is that subject; gest is the Settings switch. */
const HS={i:0};let gest=true;
const DESK=matchMedia('(pointer: fine)').matches;   /* mouse: the edge rail needs touch, so gestures stay off */
try{gest=!DESK&&localStorage.getItem('pt-gest')!=='off';if(!DEMO)HS.i=Math.max(0,Math.min(SUBJ.length-1,+localStorage.getItem('pt-subj')||0))}catch(e){}
if(DEMO)HS.i=0;   /* the demo opens on the first tab like the app does; the tour moves itself to its subject */
const saveSubj=()=>{if(DEMO)return;try{localStorage.setItem('pt-subj',HS.i)}catch(e){}};

const SNAME={qa:'Quants',lrdi:'LRDI',varc:'VARC'};
function homeView(){
 let n=0;
 return '<h1>Books</h1>'+(gest?'<p class="sub">Hold the edge of the screen to switch subject.</p>':'')+(authReady&&!uid&&!FROM_APP?'<div class="signcard"><div><b>Start tracking your progress</b><p class="meta">Log in or create an account to save your marks and see them on every device.</p></div><a class="btn solid" href="'+LOGIN+'">Log in</a></div>':'')+SUBJ.filter((s,i)=>!gest||i===HS.i).map(s=>{
  const[d,t]=cnt(s.books.flatMap(allU)),[s1,s2]=split(d,pSubj(s),t);
  return '<section style="'+sty(s)+'"><h2 class="sec-h sh">'+SNAME[s.id]+'<span data-t="pc-'+s.id+'">'+SP(d,pSubj(s),t)+'%</span></h2><div class="bar split"><i class="bk" data-w="'+s1+'" data-f="sb-'+s.id+'"></i><i class="pr" data-w="'+s2+'" data-f="sr-'+s.id+'"></i></div><div class="figs" style="margin-bottom:12px"><span><i class="sw ac"></i><b>'+d+'</b> / '+t+' problems</span><span><i class="sw"></i><b data-t="sp-'+s.id+'">'+pSubj(s)+'</b> practice</span></div><div class="books">'+s.books.map(b=>{
   const[bd,bt]=cnt(allU(b)),[w1,w2]=split(bd,pBook(b),bt);
   return '<a class="card" href="#book-'+b.id+'" style="--i:'+(n++)+'"><div class="ch-top"><h3>'+b.name+'</h3><span class="meta">'+(bd===bt?'Complete':P(bd,bt)+'%')+'</span></div><div class="bar split"><i class="bk" data-w="'+w1+'"></i><i class="pr" data-w="'+w2+'"></i></div><div class="figs"><span><i class="sw ac"></i><b>'+bd+'</b> / '+bt+' problems</span><span><i class="sw"></i><b>'+pBook(b)+'</b> practice</span></div></a>';
  }).join('')+
  '<div class="ch mix"><button class="row" data-mix aria-expanded="false"><span class="nm">Mixed practice</span><span class="n" data-t="gn-'+s.id+'">'+prac.gen[s.id]+'</span><span class="chev"></span></button><div class="pw"><div class="pi"><div class="panel"><p class="meta">Count each question you solve in mock tests and mixed sheets.</p><div class="stepper"><button data-step="g:'+s.id+':-1" aria-label="Remove one">−</button><span data-t="gen-'+s.id+'">'+prac.gen[s.id]+'</span><button data-step="g:'+s.id+':1" aria-label="Add one">+</button></div></div></div></div></div></div></section>';
 }).join('');
}

const unitHTML=u=>u.qs.length===1?
 '<button class="u" data-k="'+u.id+':'+u.qs[0]+'">'+u.qs[0]+'</button>':
 '<span class="gx" data-gx="'+u.id+'"><button class="gl" data-g="'+u.id+'" title="Tap to mark all. Hold to open its questions.">'+lbl(u)+'</button></span>';

function bookView(b){
 const s=b.s;
 return '<div style="'+sty(s)+'"><a class="back" href="#home">← All books</a>'+
 '<div class="head"><div><h1>'+b.name+'</h1><p class="meta" data-t="b-meta"></p></div><span class="pct" data-t="b-pct"></span></div>'+
 '<div class="bar split"><i class="bk" data-f="b-bk"></i><i class="pr" data-f="b-pr"></i></div>'+
 '<p class="meta" style="margin-top:10px"><i class="sw"></i><span data-t="b-prac"></span></p>'+
 '<p class="hint">Tap a group to mark all of it. Hold a dashed group to mark its questions one by one.'+(gest?' Hold the edge of the screen to jump between chapters.':'')+'</p>'+
 '<div class="list">'+b.chs.map((c,i)=>
  '<div class="ch'+(openCh===i?' open':'')+'" data-ci="'+i+'" style="--i:'+(i+1)+'"><button class="row" data-ch="'+i+'" aria-expanded="'+(openCh===i)+'"><span class="nm">Chapter '+(i+1)+': '+c.name+'</span>'+
  '<span class="bw"><span class="bar sm split"><i class="bk" data-f="c'+i+'-bk"></i><i class="pr" data-f="c'+i+'-pr"></i></span></span><span class="n"><b data-t="c'+i+'"></b><span data-t="c'+i+'s"></span></span><span class="chev"></span></button>'+
  '<div class="pw"><div class="pi"><div class="panel">'+
  '<p class="meta cq" data-t="cq'+i+'"></p><div class="prow"><div><b>Practice questions</b><p class="meta">Extra questions on this topic.</p></div>'+
  '<div class="stepper"><button data-step="c:'+i+':-1" aria-label="Remove one">−</button><span data-t="cp'+i+'"></span><button data-step="c:'+i+':1" aria-label="Add one">+</button></div></div>'+c.sets.map((st,j)=>
   '<div class="set" data-set="'+j+'"><button type="button" class="st" data-fold><b>'+st.name+'</b><span class="bar sm"><i data-f="s'+i+'-'+j+'"></i></span><span data-t="s'+i+'-'+j+'"></span><i class="chev"></i></button><div class="uw"><div class="ui"><div class="units">'+st.units.map(unitHTML).join('')+'</div></div></div></div>'
  ).join('')+
  ''+
  '</div></div></div></div>').join('')+'</div></div>';
}

/* in-place painters: update text, classes and bar widths without rebuilding the page */
/* wrap every number in text in a span that uses the tabular-figure font, so all digits look and measure the same */
const NUMSKIP='.u,.gl,.pct,.d,.stat b,.summary b,.stepper,.wkrow>b,.row .n,.st,.cnum,.axis,.wkd,.agn,.agc';
function numify(root){
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
 while(w.nextNode()){const n=w.currentNode;if(/\d/.test(n.nodeValue)&&n.parentElement&&!n.parentElement.closest(NUMSKIP))nodes.push(n)}
 nodes.forEach(n=>{
  const s=n.nodeValue,f=document.createDocumentFragment();let last=0;
  s.replace(/\d+(?:[.,:]\d+)*%?/g,(m,i)=>{if(i>last)f.append(s.slice(last,i));const sp=document.createElement('span');sp.className='d';sp.textContent=m;f.append(sp);last=i+m.length;return m});
  if(last<s.length)f.append(s.slice(last));
  n.replaceWith(f);
 });
}
const T=(k,s)=>{const e=main.querySelector('[data-t="'+k+'"]');if(!e)return;if(e.dataset.anim){e._final=s;return}if(e.textContent!==s){e.textContent=s;numify(e)}};
const setW=(e,v)=>{e.style.width=v+'%';if(e.classList.contains('pr'))e.style.marginLeft=v>0?'2px':'0'};
const B=(k,v)=>{const e=main.querySelector('[data-f="'+k+'"]');if(e)setW(e,v)};
function paintBook(bars){
 const b=curB,[d,t]=cnt(allU(b)),sd=sdc(b.chs.flatMap(c=>c.sets)),pr=pChSum(b),[bw,pw]=split(d,pr,t);
 T('b-pct',P(d,t)+'%');T('b-meta',sd[0]+' of '+sd[1]+' SD complete · '+d+' of '+t+' problems · '+qc(allU(b))[1]+' questions in the book');
 T('b-prac','Practice: '+qn(pr));
 if(bars){B('b-bk',bw);B('b-pr',pw)}
 b.chs.forEach((c,i)=>{
  const[cd,ct]=cnt(cu(c)),cp=prac.ch[b.id][i],cset=sdc(c.sets),[w1,w2]=split(cd,cp,ct);
  T('c'+i,(cd?cd===ct?100:Math.min(99,Math.max(1,Math.round(cd/ct*100))):0)+'%');T('c'+i+'s',cd+'/'+ct+' · p'+cp);T('cp'+i,String(cp));T('cq'+i,ct+' problems · '+qc(cu(c))[1]+' questions in the book');
  if(bars){B('c'+i+'-bk',w1);B('c'+i+'-pr',w2)}
  main.querySelector('[data-ci="'+i+'"]').classList.toggle('full',ct>0&&cd===ct);
  c.sets.forEach((st,j)=>{const[a,n]=cnt(st.units);T('s'+i+'-'+j,a+' / '+n);if(bars)B('s'+i+'-'+j,P(a,n))});
 });
 main.querySelectorAll('[data-k]').forEach(e=>e.classList.toggle('done',done.has(e.dataset.k)));
 main.querySelectorAll('.gx').forEach(e=>{
  const u=UM.get(e.dataset.gx),n=u.qs.filter(q=>done.has(u.id+':'+q)).length,part=n>0&&n<u.qs.length;
  e.classList.toggle('done',n===u.qs.length);e.classList.toggle('part',part);
  e.style.setProperty('--f',(n/u.qs.length*100)+'%');e.classList.toggle('open',xg===u.id);
 });
}

const AGI={
 today:'<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 week:'<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>',
 avg:'<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
 streak:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'
};
function analyticsView(){
 if(DEMO)flush();
 const{days:HIST,qdays,sd,sq,used}=history(),avg=HIST.reduce((a,b)=>a+b,0)/used,thisWk=HIST.slice(-7).reduce((a,b)=>a+b,0);
 let streak=0;for(let i=HIST.length-(HIST.at(-1)?1:2);i>=0&&HIST[i]>0;i--)streak++;
 const wk=Array.from({length:13},(_,r)=>HIST.slice(91-7*(r+1),91-7*r).reduce((a,b)=>a+b,0)),wmax=Math.max(...wk),N=wk.length;
 const qwk=wk.map((_,r)=>qdays.slice(91-7*(r+1),91-7*r).reduce((a,b)=>a+b,0));
 const wkOf=(arr,r)=>arr.slice(91-7*(r+1),91-7*r).reduce((a,b)=>a+b,0);
 const wkP=r=>SUBJ.map(s=>wkOf(sd[s.id],r)),wkQ=r=>SUBJ.map(s=>wkOf(sq[s.id],r));
 const today=new Date(),day=n=>{const d=new Date(today);d.setDate(d.getDate()-n);return d};
 const fmt=d=>d.toLocaleDateString(undefined,{day:'2-digit',month:'short'});
 const box=(k,v,l,i)=>'<div class="stat" style="--i:'+i+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+AGI[k]+'</svg><b>'+v+'</b><span class="lbl">'+l+'</span></div>';
 const nums=a=>a.map((v,k)=>'<span class="n-'+SUBJ[k].id+(v?'':' z')+'">'+v+'</span>').join('');
 const wrow=(w,r)=>{const ps=wkP(r);return '<div class="wkrow'+(r?'':' now')+'" data-p="'+w+'" data-q="'+qwk[r]+'" data-ps="'+ps.join(',')+'" data-qs="'+wkQ(r).join(',')+'"><span class="wkd">'+fmt(day(r*7+6))+' – '+fmt(day(r*7))+'</span><div class="bar sm split">'+SUBJ.map((s,k)=>'<i class="sg-'+s.id+'" data-w="'+(wmax?ps[k]/wmax*100:0)+'"></i>').join('')+'</div><b class="nums">'+nums(ps)+'</b></div>'};
 const ag=SUBJ.map(s=>{
  const[d,t]=cnt(s.books.flatMap(allU)),[s1,s2]=split(d,pSubj(s),t);
  return '<div class="ag" style="'+sty(s)+'"><button class="agh" data-ag aria-expanded="false"><h3>'+s.short+'</h3><span class="agpct">'+SP(d,pSubj(s),t)+'%</span><span class="chev"></span><span class="bar split"><i class="bk" data-w="'+s1+'"></i><i class="pr" data-w="'+s2+'"></i></span><span class="figs"><span><i class="sw ac"></i><b>'+d+'</b><em class="agt"> / '+t+' problems</em></span><span><i class="sw"></i><b>'+pSubj(s)+'</b> practice</span></span></button>'+
  '<div class="pw"><div class="pi"><div class="agp"><div class="agmix"><span>Mixed practice</span><span><b>'+prac.gen[s.id]+'</b><small>questions</small></span></div><div class="agr cols"><span>Chapter</span><span class="agc md">Problems</span><span class="agc">Practice</span></div>'+
  s.books.map(b=>'<p class="rh">'+b.name.replace(s.short+' ','')+'</p>'+b.chs.map((c,i)=>{const[cd,ct]=cnt(cu(c)),[qd,qt]=qc(cu(c));return '<div class="agr"><span>'+c.name+'</span><span class="agn" data-p="'+cd+' / '+ct+'" data-q="'+qd+' / '+qt+'">'+cd+' / '+ct+'</span><span class="agn p">'+prac.ch[b.id][i]+'</span></div>'}).join('')).join('')+
  '<button class="agless" type="button"><span>Show less</span><i class="chev"></i></button></div></div></div></div>';
 }).join('');
 return '<h1>Analytics</h1>'+
 '<div class="stats">'+box('today',HIST[HIST.length-1],'Today',0)+box('week',thisWk,'This week',1)+box('streak',streak,'Day streak',2)+box('avg',avg.toFixed(1),'Daily average',3)+'</div>'+
 '<div class="sech"><h2 class="sec-h">Progress by chapter</h2><span class="tip"><button type="button" class="info" data-info aria-label="What counts as a problem?" aria-describedby="tipbox"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7"/><path d="M8 7.3v4.2M8 4.6v.05"/></svg></button><span class="tipbox" role="tooltip" id="tipbox">A puzzle and its questions count as one problem, done once all are marked. Switch to Questions to count each one.</span></span><div class="seg" style="--n:2;--i:0"><button type="button" class="on" data-mode="p">Problems</button><button type="button" data-mode="q">Questions</button></div></div>'+ag+
 '<div class="sech"><h2 class="sec-h">Progress per week</h2><span class="tip"><button type="button" class="info" data-info aria-label="What counts as a problem?" aria-describedby="tipbox2"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7"/><path d="M8 7.3v4.2M8 4.6v.05"/></svg></button><span class="tipbox" role="tooltip" id="tipbox2">Problems counts a puzzle once, in the week its last question is marked. Questions counts each one. Both include practice.</span></span><div class="seg" style="--n:2;--i:0"><button type="button" class="on" data-wmode="p">Problems</button><button type="button" data-wmode="q">Questions</button></div></div>'+
 '<p class="wkleg">'+SUBJ.map(s=>'<span style="'+sty(s)+'"><i class="sw ac"></i>'+s.short+'</span>').join('')+'</p>'+
 '<div class="wk" data-wk role="button" tabindex="0" aria-expanded="false"><div class="wkin">'+wk.slice(0,3).map((w,r)=>wrow(w,r)).join('')+'</div>'+
 '<div class="pw"><div class="pi"><div class="wkin">'+wk.slice(3).map((w,r)=>wrow(w,r+3)).join('')+'</div></div></div>'+
 '<div class="wkt"><span>Show all weeks</span><i class="chev"></i></div></div>';
}

function settingsView(){
 return '<h1>Settings</h1>'+
 '<h2 class="sec-h">Account</h2><div class="panelbox">'+account()+'</div>'+
 '<h2 class="sec-h">Preferences</h2><div class="panelbox">'+
 '<div class="row2"><div><b>Theme</b><p class="meta">White, dark, or OLED black.</p></div>'+
 '<div class="seg" id="themeSeg" style="--n:3;--i:'+THEMES.findIndex(t=>t[0]===theme)+'">'+THEMES.map(([v,l])=>'<button data-th="'+v+'" class="'+(v===theme?'on':'')+'">'+l+'</button>').join('')+'</div></div>'+
 '<div class="row2"><div><b>Nav size</b><p class="meta">The bar at the bottom.</p></div><div class="seg" style="--n:3;--i:'+navSz+'">'+NAVS.map(([v,l],i)=>'<button data-dz="'+i+'" class="'+(i===navSz?'on':'')+'">'+l+'</button>').join('')+'</div></div>'+
 '<div class="row2"><div><b>Sounds</b><p class="meta">Taps, opening and marking.</p></div><div class="seg" style="--n:2;--i:'+(snd?0:1)+'"><button data-snd="on" class="'+(snd?'on':'')+'">On</button><button data-snd="off" class="'+(snd?'':'on')+'">Off</button></div></div>'+
 '<div class="row2"><div><b>Open the app on</b><p class="meta">The tab you see first.</p></div>'+
 '<div class="seg" id="startSeg" style="--n:2;--i:'+(startTab==='analytics'?1:0)+'"><button data-start="home" class="'+(startTab==='home'?'on':'')+'">Home</button><button data-start="analytics" class="'+(startTab==='analytics'?'on':'')+'">Analytics</button></div></div>'+
 (DESK?'':'<div class="row2"><div><b>Gestures</b><p class="meta">Hold a screen edge to switch subject or chapter. Off brings back the full list.</p></div><div class="seg" style="--n:2;--i:'+(gest?0:1)+'"><button data-gest="on" class="'+(gest?'on':'')+'">On</button><button data-gest="off" class="'+(gest?'':'on')+'">Off</button></div></div>')+
 '</div>'+
 (DEMO
  ?'<h2 class="sec-h">Demo</h2><div class="panelbox"><div class="row2"><div><b>Guided tour</b><p class="meta">Walk through the app with demo data.</p></div><button class="btn solid" id="starttour">Start</button></div><div class="row2"><div><b>Reset demo data</b><p class="meta">Puts the demo back as it was.</p></div><button class="btn" id="reset">Reset</button></div></div>'
  :'<h2 class="sec-h">Demo</h2><div class="panelbox"><div class="row2"><div><b>Replay the demo</b><p class="meta">A guided tour on sample data'+(DESK?'':', then the edge gestures')+'. Your own progress is not touched.</p></div><button class="btn" id="replay">Replay</button></div></div>'+
   '<h2 class="sec-h">Sync</h2><div class="panelbox" id="synclist">'+syncRows()+'</div>');
}

function view(){
 if(curB)return bookView(curB);
 if(page==='analytics')return analyticsView();
 if(page==='settings')return settingsView();
 return homeView();
}
/* one holder per counted number, always present, so old and new pages line up by position */
const counted=()=>[...main.querySelectorAll('.pct,.sh>span,.books .meta,.figs b,.agpct,.stat b')].map(h=>h.querySelector('.d')||h);
let lastHTML='';
/* quiet = a background repaint of the page already on screen: numbers and bars move from what they show now */
function render(quiet){
 const nums=quiet?counted().map(e=>parseFloat(e.textContent)):[];
 const widths=quiet?[...main.querySelectorAll('[data-w]')].map(e=>parseFloat(e.style.width)||0):[];
 main.innerHTML=lastHTML=view();
 main.querySelectorAll('.card,.ch,.sh,section>.bar,section>.figs,.sech,.sec-h,.stat,.ag,.wkleg,.wk,.pracbox,.panelbox,#reset').forEach((e,i)=>e.style.setProperty('--i',Math.min(i,6)));
 if(curB)paintBook(false); 
 numify(main);
 if(quiet){main.querySelectorAll('[data-w]').forEach((e,i)=>setW(e,widths[i]||0));void main.offsetHeight}
 setTimeout(()=>{
  main.querySelectorAll('[data-w]').forEach(e=>setW(e,+e.dataset.w));
  if(curB)paintBook(true);
 },40);
 if(!RM)counted().forEach((e,i)=>countUp(e,quiet?nums[i]||0:undefined));
}
/* new data or sign-in: leave the page alone unless it is actually out of date */
function repaint(){
 if(view()===lastHTML)return;
 main.classList.remove('fresh');render(true);
}
let last={b:BOOKS[0].id,c:0},resume=false,hasLast=false;
if(!DEMO)try{const v=JSON.parse(localStorage.getItem('pt-last'));if(v&&BOOKS.some(b=>b.id===v.b)){last=v;hasLast=true}}catch(e){}
const fab=document.getElementById('fab');
function paintFab(){
 const b=BOOKS.find(x=>x.id===last.b),nx=nextSet(b);
 fab.style.cssText=sty(b.s);
 fab.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg><span><b>'+b.name+'</b><small>Ch '+(last.c+1)+', '+(nx?nx.name:'')+'</small></span>';
 fab.setAttribute('aria-label','Resume '+b.name+', chapter '+(last.c+1)+(nx?', from '+nx.name:''));
 fab.hidden=page!=='home'||!nx||!(uid||hydrated||DEMO)||!hasLast;
}
function setLast(b,c,s){if(s===undefined)s=last.b===b&&last.c===c?last.s||0:0;last={b,c,s};hasLast=true;if(DEMO)return;try{localStorage.setItem('pt-last',JSON.stringify(last))}catch(e){}}
/* auto-scroll: ease the chapter name to the top while the box opens. Re-measured every frame, so a box closing above or the page still growing cannot throw it off. A touch or wheel cancels it. */
let glideId=0,gliding=false;
const stopGlide=()=>{cancelAnimationFrame(glideId);gliding=false};
['touchstart','wheel','pointerdown'].forEach(t=>window.addEventListener(t,stopGlide,{passive:true}));
let backTop=0;
function glide(el,top){
 stopGlide();gliding=true;dock.classList.toggle('hide',top===undefined);
 const from=el.getBoundingClientRect().top,probe=parseFloat(getComputedStyle(document.documentElement).paddingTop)||0,to=top===undefined?probe+10:top,t0=performance.now(),dur=RM?1:550;
 (function f(now){
  const k=Math.max(0,Math.min(1,(now-t0)/dur)),want=from+(to-from)*(1-Math.pow(1-k,3));
  window.scrollBy({top:el.getBoundingClientRect().top-want,behavior:'instant'});
  if(k<1)glideId=requestAnimationFrame(f);else setTimeout(()=>{gliding=false},80);
 })(t0);
}
fab.addEventListener('click',()=>{SFX.open();resume=true;goTo('book-'+last.b)});
/* a finished SD folds only when its chapter is opened again, so a fresh mark can still be undone */
function foldSets(ci){
 const el=main.querySelector('[data-ci="'+ci+'"]');el.classList.add('nofx');
 curB.chs[ci].sets.forEach((st,j)=>{const[a,n]=cnt(st.units),e=el.querySelector('[data-set="'+j+'"]'),f=n>0&&a===n;e.classList.toggle('can',f);e.classList.toggle('shut',f);e.querySelector('.st').setAttribute('aria-expanded',!f)});
 void el.offsetHeight;el.classList.remove('nofx');
}
function paintSubjHome(s){
 const[d,t]=cnt(s.books.flatMap(allU)),[a,b]=split(d,pSubj(s),t);
 T('sp-'+s.id,String(pSubj(s)));T('pc-'+s.id,SP(d,pSubj(s),t)+'%');B('sb-'+s.id,a);B('sr-'+s.id,b);
}
document.documentElement.dataset.pal='ocean';
/* resume point: the SD last marked, else the next unfinished one after it, wrapping back to skipped ones */
function nextSet(b){
 const S=b.chs[last.c].sets;
 for(let k=0;k<S.length;k++){const i=((last.s||0)+k)%S.length,[a,n]=cnt(S[i].units);if(a<n)return{i,name:S[i].name}}
 return null;
}
/* sounds, generated in the browser so there are no audio files */
let snd=true;try{snd=localStorage.getItem('pt-snd')!=='off'}catch(e){}
let actx;
function beep(f,to,dur,vol,wait){
 if(!snd)return;
 try{
  actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
  const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+(wait||0);
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+dur);
 }catch(e){}
}
const SFX={tab:()=>beep(520,660,.07,.08),open:()=>beep(330,520,.12,.09),close:()=>beep(460,300,.1,.07),done:()=>{beep(660,660,.09,.12);beep(990,990,.14,.1,.07)},undo:()=>beep(420,260,.12,.09),tick:()=>beep(900,800,.03,.05)};
dock.addEventListener('click',e=>{if(e.target.closest('.tab'))SFX.tab()});
function route(){
 stopGlide();
 page=target();
 curB=page.startsWith('book-')?BOOKS.find(b=>'book-'+b.id===page):null;
 const r=resume&&curB;resume=false;
 openCh=null;xg=null;xEl=null;
 if(curB){const si=SUBJ.indexOf(curB.s);if(si>=0&&si!==HS.i){HS.i=si;saveSubj()}}
 nav(curB?'home':page);
 dock.classList.remove('hide');
 main.classList.add('fresh');
 render();paintFab();window.scrollTo(0,0);lastY=0;
 Gestures.sync();
 if(!DEMO&&page==='home'&&!curB)setTimeout(()=>Gestures.maybeDemo(),900);
 if(r)setTimeout(()=>{const i=last.c,c=curB&&main.querySelector('[data-ci="'+i+'"]');if(!c)return;backTop=c.getBoundingClientRect().top;openCh=i;main.querySelectorAll('.ch').forEach(x=>{const on=+x.dataset.ci===i;x.classList.toggle('open',on);x.querySelector('.row').setAttribute('aria-expanded',on)});foldSets(i);const n=nextSet(curB),st=n&&c.querySelector('[data-set="'+n.i+'"]');glide(st&&st.getBoundingClientRect().bottom-c.getBoundingClientRect().top>innerHeight-20?st:c)},PAGE_IN+100);
}

/* ---- marking ---- */
function mark(fn,el){
 if(!DEMO&&!auth.currentUser&&!hydrated){location.href=LOGIN;return}
 const c=openCh!=null?curB.chs[openCh]:null,before=c?cnt(cu(c)):null;
 const n0=qc(allU(curB))[0];fn();save();if(openCh!=null)setLast(curB.id,openCh,el?+el.closest('[data-set]').dataset.set:undefined);paintBook(true);if(el)pop(el);SFX[qc(allU(curB))[0]>n0?'done':'undo']();
 if(qc(allU(curB))[0]>n0&&!RM)window.fireConfetti?.();
}

/* practice counters: tap = +1. Hold = +1 now, next +1 after 350 ms, then each gap shrinks to 80% of the last, down to 50 ms */
let holdT=null,holdOn=false;
function stepApply(kind,id,d){
 if(!DEMO&&!auth.currentUser&&!hydrated){location.href=LOGIN;return false}
 if(kind==='c'){const a=prac.ch[curB.id],v=a[+id];a[+id]=Math.max(0,v+d);if(a[+id]===v)return false;setLast(curB.id,+id);paintBook(true)}
 else{const v=prac.gen[id];prac.gen[id]=Math.max(0,v+d);if(prac.gen[id]===v)return false;T('gen-'+id,String(prac.gen[id]));T('gn-'+id,String(prac.gen[id]));paintSubjHome(SUBJ.find(s=>s.id===id))}
 SFX.tick();return true;
}
function startHold(btn){
 stopHold();
 const[kind,id,dl]=btn.dataset.step.split(':'),d=+dl;
 if(!stepApply(kind,id,d))return;
 holdOn=true;pop(btn.parentElement.querySelector('span'));
 let iv=350;
 const loop=()=>{if(!stepApply(kind,id,d)){stopHold();return}iv=Math.max(50,iv*.8);holdT=setTimeout(loop,iv)};
 holdT=setTimeout(loop,350);
}
function stopHold(){clearTimeout(holdT);holdT=null;if(holdOn){holdOn=false;save()}}
['pointerup','pointercancel','blur'].forEach(t=>window.addEventListener(t,stopHold));

/* hold a group: an inline row opens under that line and pushes the lines below it down smoothly */
const syncX=()=>main.querySelectorAll('.gx').forEach(e=>e.classList.toggle('open',e.dataset.gx===xg));
/* centre the question box under the group, but keep it inside the row: groups near an edge make it start from that edge */
function placeX(el,gx){
 const inn=el.querySelector('.xin'),w=el.querySelector('.xwrap').clientWidth,cx=gx.offsetLeft+gx.offsetWidth/2;
 inn.style.marginLeft=Math.max(0,Math.min(cx-inn.offsetWidth/2,w-inn.offsetWidth))+'px';
 el.querySelector('.xn').style.transform='translateX('+(cx-8)+'px)';
}
function fillX(el,gx,first){
 const u=UM.get(gx.dataset.gx),inn=el.querySelector('.xin');
 const html=u.qs.map(q=>{const k=u.id+':'+q;return '<button class="u q'+(done.has(k)?' done':'')+'" data-k="'+k+'">'+q+'</button>'}).join('');
 const w=el.querySelector('.xwrap');
 el.classList.add('nofx');inn.innerHTML=html;placeX(el,gx);
 w.style.transformOrigin=(gx.offsetLeft+gx.offsetWidth/2)+'px 0';
 w.style.animation='none';void w.offsetHeight;w.style.animation='';
 el.classList.remove('nofx');
}
function closeX(){
 if(xEl){const el=xEl;xEl=null;el.classList.remove('open');setTimeout(()=>el.remove(),400)}
 xg=null;syncX();
}
function toggleX(gx){
 const id=gx.dataset.gx;
 if(xg===id){closeX();return}
 const kids=[...gx.parentElement.children].filter(c=>!c.classList.contains('xrow')),top=gx.offsetTop;
 let last=gx;
 for(let i=kids.indexOf(gx)+1;i<kids.length&&Math.abs(kids[i].offsetTop-top)<3;i++)last=kids[i];
 if(xEl&&xEl.previousElementSibling===last){fillX(xEl,gx,false)}
 else{
  closeX();
  const el=document.createElement('div');el.className='xrow';
  el.innerHTML='<div class="xp"><div class="xwrap"><i class="xn"></i><div class="xin"></div></div></div>';
  last.after(el);fillX(el,gx,true);void el.offsetHeight;el.classList.add('open');xEl=el;
 }
 xg=id;syncX();
}

function slideAg(ag,open){
 if(RM)return;
 const pw=ag.querySelector('.pw');
 pw.getAnimations().forEach(a=>a.cancel());
 const seen=Math.min(pw.firstElementChild.offsetHeight,Math.max(0,innerHeight-pw.getBoundingClientRect().top));
 const h=[{height:'0px'},{height:seen+'px'}];
 pw.animate(open?h:h.reverse(),{duration:250,easing:'cubic-bezier(.4,0,.2,1)'});
}

let held=false,lp=null,lastAg=null,lastAgT=0;
main.addEventListener('pointerdown',e=>{
 held=false;const sb=e.target.closest('[data-step]');if(sb){e.preventDefault();startHold(sb);return}
 const g=e.target.closest('[data-g]');if(!g)return;
 clearTimeout(lp);
 lp=setTimeout(()=>{held=true;toggleX(g.closest('.gx'));if(navigator.vibrate)navigator.vibrate(15);SFX.open()},300);
});
['pointerup','pointercancel','pointerleave'].forEach(t=>main.addEventListener(t,()=>clearTimeout(lp)));
main.addEventListener('contextmenu',e=>{if(e.target.closest('[data-g],[data-step]'))e.preventDefault()});

main.addEventListener('click',e=>{
 if(held){held=false;return}
 const t=e.target;
 main.querySelectorAll('.tip.on').forEach(x=>{if(!x.contains(t))x.classList.remove('on')});
 if(t.closest('a.card'))SFX.open();if(t.closest('.back'))SFX.close();
 const so=t.closest('[data-snd]');
 if(so){snd=so.dataset.snd==='on';try{localStorage.setItem('pt-snd',so.dataset.snd)}catch(e){}SFX.done();const sg=so.closest('.seg');sg.style.setProperty('--i',snd?0:1);sg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===so));return}
 const th=t.closest('[data-th]');
 if(th){setTheme(th.dataset.th,th);return}
 const fb=t.closest('[data-fxb]');
 if(fb){fx=fb.dataset.fxb;document.documentElement.dataset.fx=fx;try{localStorage.setItem('pt-fx',fx)}catch(e){}const sg=document.getElementById('fxSeg');sg.style.setProperty('--i',FXS.findIndex(x=>x[0]===fx));sg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===fb));return}
 const sb=t.closest('[data-step]');
 if(sb){if(e.detail===0){const[kind,id,dl]=sb.dataset.step.split(':');if(stepApply(kind,id,+dl))save()}return}
 const ge=t.closest('[data-gest]');
 if(ge){gest=ge.dataset.gest==='on';try{localStorage.setItem('pt-gest',ge.dataset.gest)}catch(e){}SFX.tab();const sg=ge.closest('.seg');sg.style.setProperty('--i',gest?0:1);sg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===ge));Gestures.sync();return}
 if(t.id==='replay'){location.href='app.html?demo=app';return}
 if(t.id==='starttour'){if(window.startTour)window.startTour();return}
 if(t.id==='reset'){resetDemo();main.classList.remove('fresh');render();paintFab();return}
 if(t.id==='signout'){flush();signOut(auth).then(()=>{try{localStorage.removeItem('pt-mode')}catch(e){}location.replace('index.html#start')});return}

 const md=t.closest('[data-mode]');
 if(md){const q=md.dataset.mode==='q',sg=md.parentElement;sg.style.setProperty('--i',q?1:0);sg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===md));main.querySelectorAll('.agn[data-p]').forEach(e=>e.textContent=q?e.dataset.q:e.dataset.p);main.querySelectorAll('.md').forEach(e=>e.textContent=q?'Questions':'Problems');paintAg(q);SFX.tab();return}
 const wm=t.closest('[data-wmode]');
 if(wm){const m=wm.dataset.wmode,sg=wm.parentElement,rows=[...main.querySelectorAll('.wkrow')],max=Math.max(1,...rows.map(r=>+r.dataset[m]));
  sg.style.setProperty('--i',m==='q'?1:0);sg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===wm));
  rows.forEach(r=>{const v=r.dataset[m+'s'].split(',');r.querySelectorAll('.bar i').forEach((e,k)=>setW(e,v[k]/max*100));r.querySelectorAll('.nums span').forEach((s,k)=>{s.textContent=v[k];s.classList.toggle('z',!+v[k])})});SFX.tab();return}
 const inf=t.closest('[data-info]');
 if(inf){const tp=inf.parentElement;
  if(matchMedia('(hover:hover)').matches&&tp.matches(':hover')){tp.classList.remove('on');tp.classList.toggle('off');tp.onpointerleave=()=>tp.classList.remove('off')}
  else tp.classList.toggle('on');
  return}
 const agb=t.closest('.ag');
 if(agb){if(!agb.classList.contains('open'))agb.dataset.top=agb.getBoundingClientRect().top;
  const o=agb.classList.toggle('open');slideAg(agb,o);if(!o)glide(agb,+agb.dataset.top);agb.querySelector('[data-ag]').setAttribute('aria-expanded',o);SFX[o?'open':'close']();
  const other=o&&[...main.querySelectorAll('.ag.open')].find(x=>x!==agb);
  if(other){other.classList.remove('open');slideAg(other,false);other.querySelector('[data-ag]').setAttribute('aria-expanded',false);glide(agb)}
  return}
 const wt=t.closest('[data-wk]');
 if(wt){if(!wt.classList.contains('open'))wt.dataset.top=wt.getBoundingClientRect().top;
  const o=wt.classList.toggle('open');if(!o)glide(wt,+wt.dataset.top);SFX[o?'open':'close']();wt.setAttribute('aria-expanded',o);wt.querySelector('.wkt span').textContent=o?'Show fewer weeks':'Show all weeks';return}
 const dz=t.closest('[data-dz]');
 if(dz){setNav(+dz.dataset.dz);try{localStorage.setItem('pt-nav',dz.dataset.dz)}catch(e){}const g=dz.parentElement;g.style.setProperty('--i',dz.dataset.dz);g.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===dz));SFX.tab();return}
 const sg=t.closest('[data-start]');
 if(sg){setStart(sg.dataset.start);return}
 const fd=t.closest('[data-fold]');
 if(fd&&fd.parentElement.classList.contains('can')){const e=fd.parentElement;if(e.classList.contains('can')){closeX();SFX.open();fd.setAttribute('aria-expanded',!e.classList.toggle('shut'))}return}
 const mx=!t.closest('.stepper')&&t.closest('.mix');
 if(mx){const hd=mx.querySelector('[data-mix]');SFX[mx.classList.contains('open')?'close':'open']();hd.setAttribute('aria-expanded',mx.classList.toggle('open'));return}
 let row=t.closest('[data-ch]');
 const oc=t.closest('.ch.open:not(.mix)');
 if(!row&&oc&&!t.closest('button:not(.st),.set.can .st,.gx'))row=oc.querySelector('[data-ch]');
 if(row){
  const i=+row.dataset.ch;if(openCh!==i)backTop=row.parentElement.getBoundingClientRect().top;openCh=openCh===i?null:i;SFX[openCh===null?'close':'open']();
  main.querySelectorAll('.ch').forEach(x=>{const on=+x.dataset.ci===openCh;x.classList.toggle('open',on);x.querySelector('.row').setAttribute('aria-expanded',on)});
  closeX();
  if(openCh!=null){foldSets(openCh);glide(row.parentElement)}else glide(row.parentElement,backTop);
  return;
 }
 const k=t.closest('[data-k]'),g=t.closest('[data-g]');
 if(k){const key=k.dataset.k;mark(()=>done.has(key)?done.delete(key):done.add(key),k);return}
 if(g){const u=UM.get(g.dataset.g),ks=u.qs.map(q=>u.id+':'+q),all=ks.every(q=>done.has(q));mark(()=>ks.forEach(q=>all?done.delete(q):done.add(q)),g);return}
});

/* ---- touch feedback (chosen in Settings): ripple, water, glow or press only ---- */
const FXS=[['ripple','Ripple'],['water','Water'],['glow','Glow'],['press','Press']];
const FXSEL='.card,.row,.ag,.wk,.btn,.u,.gl,.stepper button,.fab,.seg button,.st,.tab,.ch.open';
const fx='water';
document.documentElement.dataset.fx=fx;
let fxH=null,fxG=null,fxX=0,fxY=0,fxT=0;
function fxAt(h,x,y,kind,max){
 const r=h.getBoundingClientRect(),px=x-r.left,py=y-r.top,R=Math.min(max||320,Math.hypot(Math.max(px,r.width-px),Math.max(py,r.height-py))),i=document.createElement('i');
 i.className='fx '+kind;i.style.cssText='left:'+px+'px;top:'+py+'px;--r:'+R+'px;--d:'+(.35+R/700).toFixed(2)+'s';
 h.append(i);if(kind!=='glow')i.addEventListener('animationend',()=>i.remove());return i;
}
document.addEventListener('pointerdown',e=>{
 if(RM||fx==='press')return;
 let h=e.target.closest&&e.target.closest(FXSEL);const mx=e.target.closest&&e.target.closest('.mix');if(mx&&!(h&&h.matches('.stepper button')))h=mx;if(h&&h.matches('.st')&&!h.closest('.set.can'))h=h.closest('.ch');if(!h||(h.matches('.ch')&&e.target.closest('.gx')))return;
 fxH=h;fxX=e.clientX;fxY=e.clientY;
 if(fx==='ripple')fxAt(h,fxX,fxY,'rip');
 else if(fx==='water'){fxAt(h,fxX,fxY,'ring');fxAt(h,fxX,fxY,'rip')}
 else fxG=fxAt(h,fxX,fxY,'glow',90);
});
/* water: dragging across a button sends small rings after the finger. Glow: the light follows the finger. */
document.addEventListener('pointermove',e=>{
 if(!fxH)return;
 if(fx==='glow'&&fxG){const r=fxH.getBoundingClientRect();fxG.style.left=(e.clientX-r.left)+'px';fxG.style.top=(e.clientY-r.top)+'px'}
 else if(fx==='water'&&Math.hypot(e.clientX-fxX,e.clientY-fxY)>38&&e.timeStamp-fxT>110){fxX=e.clientX;fxY=e.clientY;fxT=e.timeStamp;fxAt(fxH,fxX,fxY,'ring',56).style.setProperty('--o','.4')}
});
function fxEnd(){if(fxG){const g=fxG;g.classList.add('out');g.addEventListener('animationend',()=>g.remove());setTimeout(()=>g.remove(),600)}fxH=fxG=null}
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,fxEnd));

const PAGE_OUT=150,PAGE_IN=200,QUICK=.6;   // page change speed in milliseconds; QUICK is the share of that used while dragging the nav bar
/* tgt = the page we are heading to while the address has not caught up yet (a nav-bar drag, or a Back still on its way) */
let tgt=null,leaving=null,entering=null;
const target=()=>{const h=tgt||location.hash.slice(1)||startTab;return ['home','analytics','settings'].includes(h)||BOOKS.some(b=>'book-'+b.id===h)?h:'home'};
/* One fade out, then one draw of whatever page is wanted at that moment, then one fade in. A change that arrives while a
   fade is running only moves the target, so tapping fast can never starve the draw or restart the fade from full. */
function changePage(q){
 if(RM){route();return}
 if(leaving||target()===page)return;
 const cs=getComputedStyle(main),o=Math.min(1,parseFloat(cs.opacity)||1),from=cs.transform&&cs.transform!=='none'?cs.transform:'none';
 if(entering){entering.cancel();entering=null}
 const po=(q?PAGE_OUT*QUICK:PAGE_OUT)*Math.max(o,.3),pi=q?PAGE_IN*QUICK:PAGE_IN;
 const out=leaving=main.animate([{opacity:o,transform:from},{opacity:0,transform:'translateY(-12px)'}],{duration:po,easing:'ease-in',fill:'forwards'});
 out.onfinish=()=>{
  if(leaving!==out)return;
  if(target()!==page)route();   /* back on the page we left (tapped away and back): nothing to redraw */
  out.cancel();leaving=null;
  const inn=entering=main.animate([{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'none'}],{duration:pi,easing:'cubic-bezier(.2,.7,.2,1)'});
  inn.onfinish=()=>{if(entering===inn)entering=null};
 };
}
window.addEventListener('hashchange',()=>changePage());

/* ---- Back button ----
   Home is the bottom of the stack, like in most apps. Opening a tab or a book from Home adds one history step, so Back
   from it lands on Home; Back from Home leaves the app with no warning. Moving between tabs swaps the page in place.
   Steps are marked in history.state: pt 'top' = the first page, pt 'push' = a page opened on top of Home (top = the hash under it). */
const hist=()=>window.history.state&&window.history.state.pt;
if(!DEMO&&hist()!=='top'&&hist()!=='push'){
 const first=location.hash.slice(1)||startTab;
 if(first==='analytics'||first==='settings'){   /* opened straight on a tab: put Home beneath it, so Back goes Home */
  window.history.replaceState({pt:'top'},'','#home');window.history.pushState({pt:'push',top:'#home'},'','#'+first);
 }else window.history.replaceState({pt:'top'},'');
}
/* history.back() is asynchronous: until the browser has really moved, the address and state still describe the old step.
   Writing to them in that gap corrupts the stack (the Home step ends up holding a tab), which is how stacked tabs came
   about. So while a Back is in flight, requests only remember where they were headed and carry it out once the move has landed. */
let backing=false,backT=0,later=null;
function back(k){tgt=k;backing=true;clearTimeout(backT);backT=setTimeout(landed,600);window.history.back()}
function landed(){
 if(!backing)return;
 backing=false;clearTimeout(backT);tgt=null;
 const w=later;later=null;
 if(w&&w!==location.hash)goTo(w.slice(1));
}
window.addEventListener('popstate',()=>{
 const st=window.history.state;
 /* Home is always the bottom step; if a Back of the user's own ever lands on a tab down there, put Home back */
 if(!DEMO&&st&&st.pt==='top'&&/^#(analytics|settings)$/.test(location.hash)){window.history.replaceState(st,'','#home');changePage()}
 landed();
});
const tabOf=k=>k.startsWith('book-')?'home':k;
/* the history step for moving to page k. false = the browser's own Back does the move (hashchange then redraws the page) */
function stepTo(k){
 const h='#'+k,st=window.history.state||{},cur=location.hash.slice(1)||startTab;
 if(st.pt==='push'){
  if(st.top===h){back(k);return false}
  window.history.replaceState(st,'',h);return true
 }
 if(cur==='home'){window.history.pushState({pt:'push',top:location.hash||'#home'},'',h);return true}
 if(k.startsWith('book-'))window.history.pushState({pt:'push',top:location.hash||'#'+startTab},'',h);
 else window.history.replaceState(st,'',h);
 return true;
}
/* every in-app page change goes through here */
function goTo(k){
 if(!k)return;
 if(backing){later='#'+k;tgt=k;nav(tabOf(k));changePage();return}
 finishLive();
 if(location.hash==='#'+k)return;
 nav(tabOf(k));   /* the bar answers at once; the page follows */
 const st=window.history.state||{};
 if(DEMO||(st.pt!=='top'&&st.pt!=='push')){location.hash='#'+k;return}
 stepTo(k);changePage();
}
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest&&e.target.closest('a[href^="#"]');
 const k=a&&a.getAttribute('href').slice(1);
 if(!k)return;
 e.preventDefault();goTo(k);
});
/* nav-bar drag: the page follows the finger, a bit quicker than a tap. While dragging, history is not touched at all
   (only tgt moves); the history step a tap would have made is made when the drag ends (finishLive), or after 700ms of
   holding still. */
let live=false,liveT=0;
function liveTo(k){
 if(backing){later='#'+k;return}
 if(target()===k)return;
 live=true;tgt=k;nav(tabOf(k));changePage(true);
 clearTimeout(liveT);liveT=setTimeout(finishLive,700);
}
function finishLive(){
 clearTimeout(liveT);
 if(!live)return;
 live=false;
 const fin=tgt;tgt=null;
 if(DEMO){window.history.replaceState(window.history.state,'','#'+fin);return}
 const st=window.history.state||{};
 if(fin===(location.hash.slice(1)||startTab)){changePage(true);return}   /* dragged back to where it started */
 if(st.pt!=='top'&&st.pt!=='push'){window.history.replaceState(st,'','#'+fin);return}
 stepTo(fin);changePage(true);   /* a Back in flight keeps tgt on fin (back() sets it) */
}
function restoreTo(h){
 clearTimeout(liveT);live=false;
 if(backing){later=h||null;return}
 tgt=null;changePage(true);
}
window.addEventListener('resize',measureDock);
document.addEventListener('touchstart',()=>{},{passive:true});

/* ---- edge gestures (js/gestures.js asks the app through this small list of hooks) ---- */
function openChapter(i){
 const row=main.querySelector('[data-ch="'+i+'"]');if(!row||openCh===i)return;
 backTop=row.parentElement.getBoundingClientRect().top;openCh=i;SFX.open();
 main.querySelectorAll('.ch').forEach(x=>{const on=+x.dataset.ci===openCh;x.classList.toggle('open',on);x.querySelector('.row').setAttribute('aria-expanded',on)});
 closeX();foldSets(i);glide(row.parentElement);
}
function setSubject(i){
 if(i===HS.i)return;
 HS.i=i;saveSubj();SFX.open();main.classList.add('fresh');render();window.scrollTo(0,0);lastY=0;Gestures.sync();
}
Gestures.init({
 on:()=>gest,
 dock,
 sfx:SFX,
 list(){
  if(curB)return{kind:'chapters',at:openCh!=null?openCh:0,current:openCh,items:curB.chs.map((c,i)=>({label:(i+1)+'. '+c.name})),style:sty(curB.s),accent:()=>'var(--'+curB.s.id+')'};
  if(page==='home')return{kind:'subjects',at:HS.i,current:HS.i,items:SUBJ.map(s=>({label:SNAME[s.id],style:sty(s)})),style:'',accent:i=>'var(--'+SUBJ[i].id+')'};
  return null;
 },
 pick:(kind,i)=>kind==='chapters'?openChapter(i):setSubject(i),
 current:()=>{const t=target();return t.startsWith('book-')?'home':t},   /* where the page is heading, so a drag that is still fading in counts */
 inBook:()=>!!curB,
 preview:k=>nav(k),
 go:k=>goTo(k),
 home:()=>goTo('home'),
 at:()=>location.hash,
 live:liveTo,
 restore:restoreTo,
 settle:finishLive
});

/* demo mode: the tour (js/tour.js) drives the app through this small handle */
function resetDemo(){
 buildDemo();last={b:BOOKS[0].id,c:0};hasLast=false;openCh=null;xg=null;
 HS.i=0;
}
if(DEMO){
 window.PT={
  flags:{FROM_APP},prac,BOOKS,SUBJ,
  get page(){return page},get curB(){return curB},get gliding(){return gliding},get last(){return last},get main(){return main},
  clearHeld(){held=false},
  subject:()=>HS.i,
  setSubject(i){if(i===HS.i)return;HS.i=i;main.classList.add('fresh');render();paintFab();Gestures.sync()},
  reset(){resetDemo();main.classList.remove('fresh');render();paintFab()},
  rerender(){main.classList.remove('fresh');render();paintFab()}
 };
 const ts=document.createElement('script');ts.src='js/tour.js';document.body.append(ts);
}

hydrate();
route();
if(!DEMO)onAuthStateChanged(auth,u=>{
 authReady=true;
 const nu=u?u.uid:null;
 if(nu!==uid||hydrated){
  stopListening();
  const keep=!!nu&&hydrated===nu;   /* what Home already shows came from this same account */
  uid=nu;hydrated=null;
  if(!keep)resetState();
  if(nu){
   try{const prev=localStorage.getItem('pt-uid');if(prev&&prev!==nu){localStorage.removeItem('pt-last');hasLast=false;last={b:BOOKS[0].id,c:0}}localStorage.setItem('pt-uid',nu)}catch(e){}
   listen();
   if(keep)save();   /* push anything marked before sign-in finished */
  }
 }
 if(curB)paintBook(true);else repaint();
 paintFab();
});

/* no long-press or right-click menu (sign-in boxes keep it, so you can paste) */
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input'))e.preventDefault()});
document.addEventListener('dragstart',e=>e.preventDefault());
