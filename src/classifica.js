/* ===== Classifica mondiale: si spegne lasciando vuoti questi due campi ===== */
const ONLINE={ url:"https://meogfmkvfoteualsstks.supabase.co", key:"sb_publishable_uPwLaelSwbLcMMwbfHVCUA_TPWIVVA_" }; // indirizzo del progetto Supabase e chiave pubblica (sb_publishable_…). Mai la chiave segreta.

/* ===== Punti e classifica ===== */
const TOP=10, MAXP=1500, esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`), punti_=n=>`${Math.round(n).toLocaleString("it-IT",{useGrouping:"always"})} punti`;
const monday=(d=new Date())=>{ const x=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())); x.setUTCDate(x.getUTCDate()-(x.getUTCDay()+6)%7); return x.toISOString().slice(0,10); };
const rnd_=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,"0")).join("");
const cleanNick=s=>String(s).normalize("NFC").replace(/[^\p{L}\p{N} ._'-]/gu,"").replace(/\s+/g," ").trim().slice(0,14);
function rank(){ const r=store.get("rank",null)||{nick:"",tot:0,n:0,world:false,fid:rnd_(4),key:rnd_(16)}; if(r.week!==monday()){ r.week=monday(); r.best=[]; } return r; }
const weekScore=(r=rank())=>r.best.reduce((a,b)=>a+b,0);
function pointsFor(won){ let p=Math.sqrt(Math.max(0,won))+(G.good?40:0)+G.won*25; if(G.mode.seed||G.mode.special) p*=1.5; p*=(G.rule?.x||1)*(G.good?serieX():1); return Math.min(MAXP,Math.round(p)); }
function addPoints(won){
  const p=pointsFor(won), r=rank(), old=weekScore(r); r.best=[...r.best,p].sort((a,b)=>b-a).slice(0,TOP); r.tot+=p; r.n++; store.set("rank",r); const now=weekScore(r); if(now>old) sendWorld().then(ok=>ok&&r.world&&placeToast());
  return `Punti: +${p}${now-old<p?` (in classifica contano le tue ${TOP} migliori partite: +${now-old})`:""}.${serieEnd()}`;
}
/* Codice da mandare agli amici: nickname, settimana e punti */
const sum_=s=>{ let h=2166136261; for(const c of "pacco"+s) h=Math.imul(h^c.codePointAt(0),16777619)>>>0; return h.toString(36); };
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""), unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)));
function myCode(){ const r=rank(), s=[r.fid,r.week,weekScore(r),Math.round(r.tot),r.nick].join("|"); return "CP1."+b64(s+"|"+sum_(s)); }
function readCode(t){
  const m=/CP1\.([\w-]+)/.exec(t); if(!m) return "Qui dentro non c'è un codice.";
  try{ const a=unb64(m[1]).split("|"), c=a.pop(), [id,w,p,tot,nick]=a; if(a.length!==5||sum_(a.join("|"))!==c||!/^[0-9a-f]{8}$/.test(id)||!/^\d{4}-\d\d-\d\d$/.test(w)||!(+p>=0&&+p<=TOP*MAXP)||!(+tot>=0)) return "Il codice è rovinato. Fattelo rimandare.";
    if(id===rank().fid) return "Questo è il tuo codice. Mandalo agli altri."; const f=store.get("friends",{}), o=f[id]; if(o&&(o.w>w||o.w===w&&o.p>+p)) return `Di ${o.n} hai già un punteggio più recente.`;
    f[id]={n:cleanNick(nick)||"Anonimo",w,p:+p,tot:+tot}; store.set("friends",f); return ""; }catch{ return "Il codice è rovinato. Fattelo rimandare."; }
}
/* I parenti giocano anche loro: così c'è sempre qualcuno da battere */
const BOTS=[[15,.92],[27,.7],[2,.55],[18,.42],[16,.28],[33,.12]];
function botScores(){ const w=monday(), day=((new Date().getUTCDay()+6)%7+1)/7; return BOTS.map(([k,f])=>{ let h=parseInt(sum_(w+k),36); return {n:KIN[k].n,p:Math.round((f*1900+h%420)*(.35+.65*day)),kin:k}; }); }
/* Collegamento al mondo */
async function api(fn,body){
  const h={"Content-Type":"application/json",apikey:ONLINE.key}; if(ONLINE.key.startsWith("eyJ")) h.Authorization="Bearer "+ONLINE.key;
  const r=await fetch(`${ONLINE.url.replace(/\/+$/,"")}/rest/v1/rpc/${fn}`,{method:"POST",headers:h,body:JSON.stringify(body),signal:AbortSignal.timeout(9000)}); if(!r.ok) throw new Error("server "+r.status); return r.status===204?null:r.json();
}
async function sendWorld(){ const r=rank(); if(!ONLINE.url||!r.world||!r.nick) return true; try{ await api("segna_punti",{p_chiave:r.key,p_nick:r.nick,p_punti:weekScore(r)}); return true; }catch{ return false; } }
async function placeToast(){ try{ const me=(await api("classifica",{p_chiave:rank().key})).find(x=>x.tu); if(me) toast(`Classifica mondiale: sei al posto ${+me.posto} con ${punti_(+me.punti)}.`); }catch{} }
addEventListener("online",()=>sendWorld()); sendWorld(); // se l'ultima volta non c'era connessione, il punteggio parte adesso
let rankTab=ONLINE.url?"world":"week", rankMsg="", liveT=0;
function rankRows(l){ let k=0; return `<ol class="rank_">${l.map((x,i)=>`<li class="${x.me?"me":""}"><i>${x.pos??i+1}</i>${x.kin!==undefined?portrait(KIN[x.kin]):`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="${x.me?"#d9442c":"#3f8fb5"}"/></svg><u>${esc([...x.n][0]||"?").toUpperCase()}</u>`}<b>${esc(x.n)}${x.me?" (tu)":""}</b><span>${x.kin!==undefined?"parente":x.old?"settimana scorsa":""}</span><em>${punti_(x.p)}</em></li>`).join("")}</ol>`; }
function rankView(v,back){
  const r=rank(), f=Object.values(store.get("friends",{})), me={n:r.nick||"Tu",me:true}, tabs=[...(ONLINE.url?[["world","Mondo"]]:[]),["week","Amici e parenti"],["all","Di sempre"]]; clearTimeout(liveT);
  if(!r.nick||rankTab==="nick"){ const t=ONLINE.url?"world":"week";
    v.innerHTML=`<div class="top">${back}<h2>Classifica</h2></div><form class="duel"><p>Come ti chiami in classifica? Va bene un soprannome, non serve il nome vero.${ONLINE.url&&(!r.nick||r.world)?" Il soprannome e i tuoi punti vanno online da soli e li vedono tutti i giocatori.":""}</p><label>Soprannome<input name="n" maxlength="14" autocomplete="off"></label><button class="big">Entra in classifica</button></form>`;
    const q=v.querySelector("form"); q.n.value=r.nick; rankTab=t; q.onsubmit=e=>{ e.preventDefault(); const n=cleanNick(q.n.value); if(n.length<2){ toast("Servono almeno due lettere."); return; } store.set("rank",{...r,nick:n,world:r.nick?r.world:!!ONLINE.url}); rankTab=t; menu("classifica"); if(!r.nick&&ONLINE.url) toast("Sei online. I tuoi punti si aggiornano da soli."); }; return; }
  let list=""; if(rankTab==="week") list=rankRows([{...me,p:weekScore(r)},...f.map(x=>({n:x.n,p:x.w===r.week?x.p:0,old:x.w!==r.week})),...botScores()].sort((a,b)=>b.p-a.p||(a.me?-1:1)));
  if(rankTab==="all") list=rankRows([{...me,p:r.tot},...f.map(x=>({n:x.n,p:x.tot}))].sort((a,b)=>b.p-a.p));
  if(rankTab==="world") list=r.world?`<div id="wList"><p class="note_">Chiedo al mondo…</p></div>`:`<div class="note_"><p>Per comparire nella classifica mondiale il gioco manda solo il soprannome e i punti della settimana. Li vedono tutti.</p><button class="big_" data-rank="join">Partecipa</button></div>`;
  v.innerHTML=`<div class="top">${back}<h2>Classifica</h2><p>Contano le tue ${TOP} migliori partite della settimana. Si riparte da zero ogni lunedì.</p></div><div class="tabs_">${tabs.map(([k,n])=>`<button class="mini ${rankTab===k?"on_":""}" data-rank="${k}" aria-pressed="${rankTab===k}">${n}</button>`).join("")}</div>${list}
    <div class="note_">${rankTab==="world"&&r.world?`<p><b>Classifica in diretta.</b> I tuoi punti partono da soli a fine partita e qui si aggiorna tutto ogni 15 secondi. Non devi mandare niente a nessuno.</p>`:rankTab!=="week"?"":`<p><b>Senza internet?</b> Copia il tuo punteggio e mandalo in chat. Loro lo incollano qui sotto, e tu incolli il loro.</p><form class="code_"><button type="button" data-rank="copy">Copia il mio punteggio</button><input name="c" autocomplete="off" aria-label="Codice di un amico" placeholder="Incolla qui il messaggio di un amico"><button>Aggiungi</button></form>`}<p id="rMsg" aria-live="polite">${esc(rankMsg)}</p>
    <p class="how_">Punti di una partita: la radice quadrata della vincita (10.000 € fanno 100, 100.000 € fanno 316), più 40 se hai scelto bene e 25 per ogni sfida vinta. Sfida del giorno e serate speciali valgono una volta e mezza. Contano anche la regola scelta nella Festa e le scelte giuste di fila: ognuna aggiunge il 10%, fino al 50%. In due e tra amici non si fanno punti.</p><button class="sec" data-rank="nick">Cambia soprannome</button>${f.length?` <button class="sec" data-rank="clear">Togli gli amici</button>`:""}${ONLINE.url&&r.world?` <button class="sec" data-rank="leave">Esci dal mondo</button>`:""}</div>`; rankMsg="";
  const cf=v.querySelector(".code_"); if(cf) cf.onsubmit=e=>{ e.preventDefault(); const t=e.target.c.value, x=readCode(t); rankMsg=x||"Aggiunto. Vediamo chi ride adesso."; if(x) $("rMsg").textContent=x; else menu("classifica"); };
  if(rankTab==="world"&&r.world) loadWorld();
}
async function loadWorld(first=true){
  const box=()=>$("menu").hidden?null:$("wList"), say=t=>{ const b=box(); if(b) b.innerHTML=`<p class="note_">${t}</p>`; }, ok=first?await sendWorld():true; clearTimeout(liveT); if(!box()) return; liveT=setTimeout(()=>loadWorld(false),15000); if(document.hidden&&!first) return; try{ const d=await api("classifica",{p_chiave:rank().key}); if(!box()) return; if(!d.length){ say("Questa settimana non ha ancora giocato nessuno. Il primo posto è libero."); return; }
    box().innerHTML=`${rankRows(d.map(x=>({n:cleanNick(x.nick)||"Anonimo",p:+x.punti||0,pos:+x.posto||0,me:x.tu===true})))}${ok?"":`<p class="note_">Il tuo ultimo punteggio non è partito. Riprova tra poco.</p>`}`;
  }catch{ if(first||!box()?.querySelector(".rank_")) say("La classifica mondiale non risponde. Controlla la connessione: riprovo da sola."); }
}
async function rankClick(k){
  const r=rank(); if(k==="copy"){ const t=`Che Pacco? Questa settimana ho ${punti_(weekScore(r))}. Incolla questo messaggio nella Classifica del gioco: ${myCode()}`; try{ await navigator.clipboard.writeText(t); $("rMsg").textContent="Copiato. Incollalo nella chat."; }catch{ const i=document.querySelector(".code_ input"); i.value=t; i.select(); $("rMsg").textContent="Copialo da qui: è già selezionato."; } return; }
  if(k==="clear"){ if(!confirm("Togli tutti gli amici dalla classifica?")) return; store.set("friends",{}); }
  else if(k==="join"){ store.set("rank",{...r,world:true}); rankTab="world"; }
  else if(k==="leave"){ if(!confirm("Esci dalla classifica mondiale? Il tuo punteggio viene cancellato.")) return; try{ await api("esci",{p_chiave:r.key}); }catch{ toast("Non risponde. Riprova tra poco."); return; } store.set("rank",{...r,world:false}); rankTab="week"; }
  else rankTab=k; menu("classifica");
}
/* Banner della serata e compleanno */
const MESI=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"], GIORNI=[31,29,31,30,31,30,31,31,30,31,30,31];
const when_=n=>n===1?"domani":`tra ${n} giorni`;
function feastBanner(){ const s=special(); if(!s) return ""; const t=THEMES[s.k]; THEME=t; const p=portrait(KIN[t.who]); THEME=null; return `<button class="feast_" data-theme="${s.k}">${p}<span><b>Oggi è ${s.name}!</b> ${s.k==="compleanno"?"C'è la torta. Punti":t.name+": punti"} una volta e mezza, salvadanaio doppio.</span><em>Gioca</em></button>`; }
function bdayForm(v){
  const b=store.get("bday",null)||{}, f=v.querySelector(".bday_"), n=nextFeast(); f.innerHTML=`<p>${n?`Prossima serata speciale: <b>${n.name}</b>, ${when_(n.in)}. `:""}Nel giorno giusto il pranzo appare da solo nel menu e vale di più.</p><label>Il tuo compleanno <select name="d" aria-label="Giorno"><option value="">giorno</option>${seq(31,i=>`<option ${b.d===i+1?"selected":""}>${i+1}</option>`)}</select> <select name="m" aria-label="Mese"><option value="">mese</option>${MESI.map((x,i)=>`<option value="${i+1}" ${b.m===i+1?"selected":""}>${x}</option>`).join("")}</select></label><button>Salva</button>`;
  f.onsubmit=e=>{ e.preventDefault(); const d=+f.d.value, m=+f.m.value; if(!d&&!m){ store.set("bday",null); toast("Compleanno tolto."); } else if(!d||!m||d>GIORNI[m-1]){ toast("Questa data non esiste."); return; } else { store.set("bday",{d,m}); toast("Segnato. Porta la torta."); } menu("tema"); };
}
TROPHIES.push(["Mai a casa propria","Gioca una serata speciale nel suo giorno",()=>!!G.mode.special],["Il migliore dei parenti","Supera Nonna Nunzia nella classifica della settimana",()=>weekScore()>botScores()[0].p],["Settimana santa","Fai 2.500 punti in una settimana",()=>weekScore()>=2500]);
