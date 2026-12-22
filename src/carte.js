/* ===== Che pranzo è: una regola diversa a ogni Festa. x = quanto valgono i punti ===== */
const RULES={
  fretta:{n:"Zio di fretta",d:"Chiama poche volte, ma offre di più.",x:1.1,m:{hurry:1},gen:1.18},
  verde:{n:"Zio al verde",d:"Offerte misere. I soldi veri stanno nei pacchi.",x:1.4,gen:.8},
  tredicesima:{n:"Tredicesima",d:"Lo zio è generoso, ma il premio più alto è 100.000 €.",x:1.2,gen:1.18,high:[10000,15000,20000,25000,30000,50000,75000,75000,100000]},
  colpo:{n:"Colpo grosso",d:"C'è un premio da 500.000 €. Tre di quelli buoni, però, sono spariti.",x:1,high:[1000,2000,3000,30000,50000,75000,100000,200000,500000]},
  modesto:{n:"Famiglia modesta",d:"Nessuno resta a mani vuote, ma il massimo è 60.000 €.",x:1.4,low:[250,500,750,1000,1500,2000,2500,3000,4000,5000],high:[7500,10000,15000,20000,25000,30000,40000,50000,60000]},
  lingue:{n:"Lingue lunghe",d:"I parenti parlano di continuo. Ascoltarli è un'altra cosa.",x:1,m:{chatty:1}},
  bugie:{n:"Primo d'aprile",d:"Oggi mentono quasi tutti. Chi lo sa, ci guadagna.",x:1,m:{liars:1,chatty:1}},
  buio:{n:"È saltata la luce",d:"Tabellone spento: ricordati tu cosa è uscito.",x:1.4,m:{blind:1}},
  sedie:{n:"Gioco delle sedie",d:"Dopo ogni telefonata il tuo pacco cambia da solo.",x:1.3,m:{force:1}},
  forno:{n:"Forno acceso",d:"A ogni telefonata il premio più alto perde un quarto.",x:1.5,m:{forno:1}},
  lievito:{n:"Lievito madre",d:"Ogni volta che dici no allo zio, un premio alto cresce della metà.",x:1,m:{lievito:1}},
  sfide:{n:"Tavolata agitata",d:"I parenti ti sfidano di continuo.",x:1.1,m:{sfide:.6,ogni:1,maxSfide:4}}
};
const per_=x=>"punti ×"+x.toLocaleString("it-IT",{minimumFractionDigits:1});
async function chooseRule(){
  const last=store.get("l.rule",[]), two=shuffle(Object.keys(RULES).filter(k=>!last.includes(k))).slice(0,2);
  show("Che pranzo facciamo oggi?",{who:"happy",hint:"Più è difficile, più valgono i punti."});
  const m=openMini("Che pranzo facciamo oggi?","Più è difficile, più valgono i punti."); m.className="regole";
  const k=await guard(new Promise(r=>{ const born=performance.now(); [...two,""].forEach(k=>{ const R_=RULES[k]||{n:"Pranzo normale",d:"Nessuna sorpresa. Per quanto possibile, in questa famiglia.",x:1}, b=el("button","regola"); b.innerHTML=`<b>${R_.n}</b><span>${R_.d}</span><em>${per_(R_.x)}</em>`; b.onclick=()=>{ if(!speed||performance.now()-born>450) r(k); }; m.append(b); }); }));
  closeMini(); $("mBody").className=""; sfx.tap(); if(!k) return; store.set("l.rule",[...last,k].slice(-6)); applyRule(k);
  store.set("rules",[...new Set([...store.get("rules",[]),k])]); show(`${RULES[k].n}.`,{hint:RULES[k].d,who:"happy"}); await sleep(2300);
}
function applyRule(k){
  const r=RULES[k], put=(side,v)=>v&&G.prizes.filter(p=>p.side===side&&!p.mystery).forEach((p,i)=>p.value=v[i]);
  G.rule=r; G.mode={...G.mode,...r.m,base:G.mode}; G.zio.gen*=r.gen||1; put("low",r.low); put("high",r.high);
  const v=G.prizes.filter(p=>!p.mystery).map(p=>p.value); G.myst=mean(v); G.topHigh=Math.max(...v); const s=G.prizes.find(p=>p.mystery); if(s) s.value=pick(v); drawStats(); draw();
}
async function afterCall(no){ // effetti delle regole dopo una telefonata andata a vuoto
  const c=closed().filter(b=>!b.prize.mystery&&b.prize.side==="high").sort((a,b)=>b.prize.value-a.prize.value); if(!c.length||others().length<2) return;
  if(G.mode.forno){ const p=c[0].prize, v=p.value; p.value=Math.max(1,human(v*.75)); p.changed=true; phone(false); draw(); sfx.high(); show(`Si è bruciato un po' tutto. ${eur(v)} diventano ${eur(p.value)}.`,{who:"angry"}); await sleep(1900); }
  if(G.mode.lievito&&no){ const p=pick(c).prize, v=p.value; p.value=Math.min(500000,human(v*1.5)); p.changed=true; phone(false); draw(); sfx.low(); show(`Ha lievitato! ${eur(v)} diventano ${eur(p.value)}.`,{who:"happy"}); await sleep(1900); }
}

/* ===== Ospiti al telefono: una volta a partita può non essere lo zio ===== */
const FONE=PACO.over, GUESTS={
  commendatore:{o:{n:"Il Commendatore",skin:"#e0a884",hair:"#d8d4cc",style:"bald",must:"curl",glasses:"round",gcol:"#c9973f",wear:"suit",top:"#26324f",tie:"#c9302c",pocket:"#fff2d8",old:1,nose:1.2,w:29,bw:54,over:FONE},run:auction},
  avvocato:{o:{n:"L'avvocato Cavilli",skin:"#eec09c",hair:"#2b2028",style:"slick",must:"thin",glasses:"square",gcol:"#1c1c24",wear:"suit",top:"#3b3b44",bow:"#7a2b54",pocket:"#f7f1e6",j:.7,w:24,over:FONE},run:contract},
  comare:{o:{n:"La comare Ines",f:1,skin:"#d9a47c",hair:"#7a3424",style:"cotonata",glasses:"round",gcol:"#d9442c",wear:"apron",flor:1,top:"#a8486a",old:1,lips:"#c2205a",bw:46,over:FONE},run:gossip}
};
function guestDue(){ return !G.guest&&!G.guide&&["festa","tema"].includes(G.mode.id)&&G.calls.length>=1&&closed().length>4&&store.get("stats",{n:0}).n>0&&chance(.3); }
async function guestCall(){
  const last=store.get("l.guest",""), k=pick(Object.keys(GUESTS).filter(k=>k!==last)), g=GUESTS[k]; store.set("l.guest",k); store.set("guests",[...new Set([...store.get("guests",[]),k])]); G.guest=k; G.calls.push("guest"); G.log.push("guest");
  $("zio").innerHTML=person(g.o); syncDefs(); $("zio").setAttribute("aria-label",g.o.n+" al telefono"); phone(true); face("calm"); $("stage").classList.add("ring"); show("Squilla il telefono. Ma non è lo zio.",{hint:`È ${g.o.n[0].toLowerCase()+g.o.n.slice(1)}.`}); for(let i=0;i<2;i++){ sfx.ring(); await sleep(900); } $("stage").classList.remove("ring");
  const v=await g.run(); if(v!==null) G.buyer=g.o.n; else { phone(false); await sleep(250); zioBack(); } return v;
}
function zioBack(){ $("zio").innerHTML=person(PACO); $("zio").setAttribute("aria-label","Zio Paco al telefono"); }
// Il Commendatore: la cifra sale finché non si stufa
async function auction(){
  const q=price(), top=Math.max(2,Math.floor(topValue()*.97)); let a=Math.min(top,human(q.amount*.6)), sold=false; G.lastEV=q.ev; face("smug");
  show("Parto basso e salgo. Quando ti va bene, dimmi «venduto».",{hint:"Se mi stufo riattacco, e non ti resta niente in mano."});
  if(!await buttons([["Cominci pure",1,true],["Non vendo",0]])){ G.refused++; show("Peccato. Avevo già tolto il tappo alla penna."); await sleep(1300); return null; }
  const end=ri(4,13), b=el("button","main","Venduto!"); show(pick(["Allora…","Sto salendo…","Mi segua…"]),{big:eur(a),hint:"Può riattaccare da un momento all'altro."}); b.onclick=()=>{ sold=true; skip(); }; $("acts").replaceChildren(b);
  for(let k=0;k<end;k++){ await sleep(k>4?U(700,1150):820); if(sold) break; a=Math.min(top,Math.max(a+1,human(a*U(1.07,1.17)))); $("big").textContent=eur(a); tone(420+k*45,0,.07,"square",.03); if(k===5) $("say").textContent=pick(["Sto sudando…","Mia moglie mi guarda male…","Ancora un po'…"]); }
  $("acts").replaceChildren(); if(sold){ face("happy"); show("Venduto. Mi mandi il pacco con il corriere.",{big:eur(a)}); G.log.push("asta"); sfx.win(); await sleep(1500); return a; }
  G.refused++; face("angry"); sfx.high(); show("Clic. Ha riattaccato.",{hint:`Era arrivato a ${eur(a)}.`}); await sleep(2100); return null;
}
// L'avvocato: offre tanto, ma c'è forse una clausola
async function contract(){
  const q=price(), top=Math.max(2,Math.floor(topValue()*.97)), a=Math.min(top,human(q.amount*1.25)), bad=chance(.45), less=Math.max(1,human(a*.6)); G.lastEV=q.ev; face("smug");
  show("Ho un contratto pronto. Firmi qui, qui e qui.",{big:eur(a),hint:"Se lo leggi prima, lui abbassa la cifra del 12%. Se firmi e c'è una clausola, prendi molto meno."});
  let k=await buttons([["Firmo",1],["Prima leggo",2,true],["Rifiuto",0]]), v=a;
  if(k===2){ v=Math.max(1,human((bad?less:a)*.88)); face("angry"); k=await (show(bad?"Trovata: «le spese legali sono a carico di chi firma».":"È tutto regolare. Si è pure offeso.",{big:eur(v),hint:"Questa è la cifra vera, tutto compreso."}),buttons([["Firmo",1,true],["Rifiuto",0]])); }
  else if(k===1){ show("Firma, timbro, marca da bollo…"); await sleep(1900); if(bad){ v=less; face("happy"); sfx.high(); show("Clausola sette: le spese legali le paghi tu.",{big:eur(v)}); G.log.push("clausola"); } else { sfx.win(); show("Nessuna clausola. Oggi si sentiva buono.",{big:eur(v)}); } await sleep(2100); return v; }
  if(k) return v; G.refused++; face("angry"); show("Ci vediamo in tribunale. O a Pasqua."); await sleep(1400); return null;
}
// La comare: sa cosa c'è nel tuo pacco e se lo fa pagare
async function gossip(){
  const p=G.boxes[G.mine].prize, v=closed().map(b=>b.prize).filter(x=>!x.mystery).map(x=>x.value).sort((a,b)=>a-b), mid=v[Math.floor(v.length/2)]; face("smug");
  show("So cosa c'è nel tuo pacco. Me l'ha detto una che l'ha visto.",{hint:"Se te lo dico, a fine partita mi dai il 15% di quello che vinci."});
  if(!await buttons([["Dimmi tutto",1],["Non mi interessa",0,true]])){ show("Fai come vuoi. Poi non dire che non ti ho avvisato."); await sleep(1400); return null; }
  G.tax=.15; G.log.push("comare"); show(p.mystery?"Nel tuo c'è un biglietto. È il Pacco Sorpresa.":p.value>=mid?`Nel tuo ci sono almeno ${eur(mid)}. Parola mia.`:`Nel tuo ci sono meno di ${eur(mid)}. Condoglianze.`,{hint:"Su queste cose non sbaglia mai."}); await buttons([["Grazie, credo",1,true]]); return null;
}

/* ===== L'ultimo caffè: dopo la partita, quanto te la senti di rischiare ===== */
const CUP=`<svg viewBox="-34 -40 68 66" aria-hidden="true">${[-8,2,12].map((x,i)=>S(`M${x} -20q${i%2?4:-4} -6 0 -12`,"#b98a4e",2.4,'opacity=".6"')).join("")}${E(0,17,27,5,ball("#e9dfcf"))}${S("M17 -6C32 -10 32 10 14 8","#fffaf0",5)}${P("M-20 -12L20 -12C20 6 14 15 0 15C-14 15 -20 6 -20 -12Z",slope("#fffaf0"))}${E(0,-12,20,4.6,"#5a301c")}${E(-3,-12.6,9,1.8,"#a8693c")}</svg>`, STEPS=[1.25,1.6,2];
const coffeeOk=won=>won>=1000&&["festa","tema","classica"].includes(G.mode.id)&&!G.guide&&chance(.4);
async function coffee(won){
  const base=won; let cur=won; phone(false); show("Prima di andare, lo zio offre il caffè.",{hint:`Hai vinto ${eur(won)}. Tre tazzine: due buone, una amara. Con una buona sali, con quella amara resti con la metà.`,who:"happy"});
  if(!await buttons([["Rischio",1],["Prendo i soldi",0,true]])) return won;
  for(let k=0;k<STEPS.length;k++){
    const m=openMini(k?"Un altro?":"L'ultimo caffè",`Adesso hai ${eur(cur)}. Se è buono sali a ${eur(Math.round(base*STEPS[k]))}, se è amaro resti con ${eur(Math.round(base/2))}.`), bad=ri(0,2); m.className="caffe";
    const c=await guard(new Promise(r=>{ const born=performance.now(), ok=()=>!speed||performance.now()-born>450, row=el("div","tazze"); for(let i=0;i<3;i++){ const b=el("button","tazza"); b.innerHTML=CUP; b.setAttribute("aria-label",`Tazzina ${i+1}`); b.onclick=()=>ok()&&r(i); row.append(b); } m.append(row); const s=el("button","stop",`Mi fermo a ${eur(cur)}`); s.onclick=()=>ok()&&r(-1); if(k) m.append(s); }));
    if(c<0){ closeMini(); $("mBody").className=""; G.log.push("caffe-stop"); break; }
    const T_=[...m.querySelectorAll(".tazza")]; T_.forEach(b=>b.onclick=null); m.querySelector(".stop")?.remove(); T_[c].classList.add("scelta"); $("mSub").textContent="Un sorso…"; sfx.tap(); await sleep(1500);
    T_[bad].classList.add("amara"); const ok=c!==bad; $("mSub").textContent=ok?pick(["Buono!","Buonissimo. Zuccherato, pure.","Questo resuscita i morti."]):pick(["Amaro. Come la vita, dice lo zio.","Amaro. Era quello della moka del '74."]); ok?sfx.win():sfx.high(); await sleep(1700); closeMini(); $("mBody").className="";
    if(!ok){ cur=Math.round(base/2); G.log.push("caffe-amaro"); break; } cur=Math.round(base*STEPS[k]); if(k===STEPS.length-1) G.log.push("caffe-tre");
  }
  return cur;
}

/* ===== Serie: scelte giuste di fila. Ogni partita giusta alza i punti, una sbagliata azzera ===== */
const serie=()=>store.get("serie",{n:0,best:0}), serieX=(n=serie().n)=>1+Math.min(n,5)*.1;
function serieEnd(){ const s=serie(), old=s.n; s.n=G.good?s.n+1:0; s.best=Math.max(s.best,s.n); store.set("serie",s); return G.good?s.n>1?` Serie: ${s.n} scelte giuste di fila.`:"":old>1?` Serie finita: erano ${old} di fila.`:""; }

/* ===== Obiettivi: tre alla volta, cambiano quando li finisci ===== */
const sold_=h=>h.startsWith("vendendo"), kept_=h=>h.startsWith("aprendo"), GOALS={ // testo, quante volte, premio, quanto avanza
  vendi20:["Vendi il pacco per almeno 20.000 €",1,600,(w,h)=>sold_(h)&&w>=20000], vendi50:["Vendi il pacco per almeno 50.000 €",1,1200,(w,h)=>sold_(h)&&w>=50000],
  tieni:["Tieni il pacco fino in fondo",2,500,(w,h)=>kept_(h)], tieni20:["Tieni il pacco e trovaci almeno 20.000 €",1,1200,(w,h)=>kept_(h)&&w>=20000],
  giuste:["Fai la scelta giusta",3,700,()=>G.good], fila:["Fai due scelte giuste di fila",1,700,()=>serie().n>=2],
  no3:["Rifiuta tre offerte e vinci almeno 10.000 €",1,700,w=>G.refused>=3&&w>=10000], rilancia:["Fatti accettare un rilancio",1,700,()=>G.log.includes("raise-ok")],
  sfide:["Vinci sfide dei parenti",3,700,()=>G.won], presto:["Vendi con almeno dieci pacchi ancora chiusi",1,500,(w,h)=>sold_(h)&&G.soldAt>=10],
  frega:["Frega lo zio: vendi un pacco che vale meno di 1.000 €",1,700,(w,h)=>sold_(h)&&w>=1000&&G.boxes[G.mine].prize.value<1000], somma:["Vinci 100.000 € in tutto",100000,800,w=>w],
  classica:["Gioca due partite Classiche",2,500,()=>G.mode.id==="classica"], scala:["Prendi una stella nella Scalata",1,600,()=>G.stars>0],
  regole:["Gioca tre Feste con una regola speciale",3,600,()=>!!G.rule], dura:["Vinci almeno 15.000 € con una regola da ×1,3 in su",1,1000,w=>G.rule?.x>=1.3&&w>=15000],
  caffe:["Bevi un caffè buono e fermati in tempo",1,600,()=>G.log.includes("caffe-stop")||G.log.includes("caffe-tre")], cambio:["Cambia pacco e fai la scelta giusta",1,700,()=>G.log.includes("cambiato")&&G.good],
  ascolta:["Apri tre pacchi che un parente dava per bassi, in una partita",1,500,()=>G.boxes.filter(b=>b.told==="basso"&&b.openedBy).length>=3], lampo:["Vinci almeno 5.000 € in Lampo",1,600,w=>G.mode.id==="lampo"&&w>=5000]
};
function goals(){ let l=store.get("goals",[]).filter(g=>GOALS[g.k]); if(l.length<3){ const old=store.get("l.goals",[]), free=shuffle(Object.keys(GOALS).filter(k=>!old.includes(k)&&!l.some(g=>g.k===k))); while(l.length<3) l.push({k:free.pop(),p:0}); store.set("goals",l); } return l; }
function goalsEnd(won,how){
  let money=0; const l=goals(), left=l.filter(g=>{ const [t,n,r,f]=GOALS[g.k]; g.p=Math.min(n,g.p+Number(f(won,how)||0)); if(g.p<n) return true; money+=r; store.set("l.goals",[...store.get("l.goals",[]),g.k].slice(-9)); store.set("goalsN",store.get("goalsN",0)+1); toast(`Obiettivo riuscito: +${eur(r)}`); return false; });
  store.set("goals",left); return money;
}
const goalText=g=>{ const [t,n]=GOALS[g.k]; return n>1?`${t} (${g.p.toLocaleString("it-IT")} su ${n.toLocaleString("it-IT")})`:t; };
function goalsView(v,back){ const s=serie();
  v.innerHTML=`<div class="top">${back}<h2>Obiettivi</h2><p>Tre alla volta. Quando ne finisci uno, i soldi vanno nel salvadanaio e ne arriva un altro. Finora ne hai finiti ${store.get("goalsN",0)}.</p></div><div class="levels goals_">${goals().map((g,i)=>{ const [t,n,r]=GOALS[g.k]; return `<div class="level"><i>${i+1}</i><b>${t}</b><span>${n>1?`${g.p.toLocaleString("it-IT")} su ${n.toLocaleString("it-IT")}`:"Basta una volta"}</span><u><s style="width:${g.p/n*100}%"></s></u><em>${eur(r)}</em><button class="sec" data-goal="${i}">Cambialo</button></div>`; }).join("")}</div>
    <div class="note_"><p><b>Serie: ${s.n}</b> ${s.n===1?"scelta giusta":"scelte giuste"} di fila. La prossima, se è giusta, vale ${per_(serieX(s.n))}. Record: ${s.best}.</p><p class="how_">La scelta è giusta se vendi per più di quello che c'era nel pacco, o se tieni il pacco e valeva più dell'altro. Se sbagli, la serie riparte da zero.</p></div>`; }
function swapGoal(i){ const l=goals(), [g]=l.splice(i,1); store.set("l.goals",[...store.get("l.goals",[]),g.k].slice(-9)); store.set("goals",l); menu("obiettivi"); }
TROPHIES.push(["In stato di grazia","Fai cinque scelte giuste di fila",()=>serie().n>=5],["Menu completo","Prova tutte le regole della Festa",()=>store.get("rules",[]).length>=Object.keys(RULES).length],["Terzo caffè","Bevi tre caffè buoni di fila",()=>G.log.includes("caffe-tre")],["Gastrite","Finisci un caffè amaro",()=>G.log.includes("caffe-amaro")],["Agenda piena","Ricevi la telefonata di tutti gli ospiti",()=>store.get("guests",[]).length>=3],["Lista della spesa","Finisci dieci obiettivi",()=>store.get("goalsN",0)>=10]);
