/* ===== Il carattere dei parenti: sempre lo stesso, si scopre giocando ===== */
const TRAIT={
  vero:["Di solito dice la verità","Se ti parla del suo pacco, in genere puoi fidarti. Ma a volte sbaglia."], bugia:["Tende a mentire","Se ti parla del suo pacco, in genere è il contrario. Ma a volte dice il vero."],
  rosa:["Vede tutto rosa","Dice quasi sempre che il suo pacco è basso. Lo spera."], dramma:["Fa tragedie","Dice quasi sempre che dentro c'è una fortuna e che la perderai."], nuvole:["Ha la testa altrove","Parla a caso: non sa neanche lui cosa ha portato."],
  iella:["Porta iella","Quando apri il suo pacco, a volte un premio alto si dimezza."], fortuna:["Porta fortuna","Quando apri il suo pacco, a volte un premio basso cresce."],
  spia:["Fa la spia allo zio","Quando apri il suo pacco, lo zio può chiamare subito."], permaloso:["Si offende facilmente",""]
};
const NATURE=["bugia","rosa","spia","iella","dramma","vero","permaloso","rosa","bugia","vero","nuvole","iella","nuvole","fortuna","dramma","permaloso","vero","fortuna","bugia","vero"];
const RIVAL={6:4,15:7}; // chi si offende: di chi è rivale
const natureText=w=>NATURE[w]==="permaloso"?`Ha litigato con ${KIN[RIVAL[w]].n}: se apri prima quel pacco, per un po' il suo resta chiuso.`:TRAIT[NATURE[w]][1];
const known_=()=>store.get("nature",{});
function learn(w,n=1){ const k=known_(), old=k[w]||0; if(old>=2) return; k[w]=old+n; store.set("nature",k); if(k[w]>=2) toast(`${KIN[w].n}: ${TRAIT[NATURE[w]][0].toLowerCase()}`); }
const TELL={
  basso:["Il mio è basso, giuro.","Apri il mio, sono spiccioli.","Nel mio non c'è niente, fidati.","Il mio puoi aprirlo tranquillo."],
  alto:["Il mio non toccarlo, è alto.","Nel mio ci sono tanti soldi.","Se apri il mio, piangi.","Lascia stare il mio, dammi retta."],
  sincero:["Per una volta era vero!","Ogni tanto la verità mi scappa.","Non ci credevi, eh?"], svista:["Stavolta ho sbagliato io.","Giuro, ci credevo.","Mi avevano detto un'altra cosa."],
  giusto:["Te l'avevo detto!","Io non dico bugie.","Visto? Fidati di me."], sbagliato:["Ehm. Scherzavo.","Ah, era quello? Che strano.","Mi sarò confuso.","Oh. Colpa dello spago."]
};
let lastTeller=-1;
/* Quanto è sincero oggi: conta il carattere, ma cambia a ogni partita e ogni tanto qualcuno si comporta al contrario */
const TALKERS=["vero","bugia","rosa","dramma","nuvole"];
const honesty_=w=>(G.honest??={})[w]??=(n=>{ const odd=chance(.12); return n==="vero"?(odd?U(.3,.45):U(.72,.95)):n==="bugia"?(odd?U(.65,.85):U(.12,.36)):n==="rosa"||n==="dramma"?U(.72,.92):n==="nuvole"?.5:U(.35,.8); })(NATURE[w]);
function whisper(){
  const c=others().filter(i=>!G.boxes[i].told&&!G.boxes[i].peek&&G.boxes[i].who!==lastTeller); if(!c.length||!chance(.55)) return banter();
  const i=weighted(c.map(i=>[i,TALKERS.includes(NATURE[G.boxes[i].who])?3:1])), b=G.boxes[i], n=NATURE[b.who], h=honesty(b.who), low=b.prize.mystery?chance(.5):b.prize.side==="low"; lastTeller=b.who;
  const says=G.mode.liars?(chance(.15)?low:!low):n==="rosa"?chance(h):n==="dramma"?!chance(h):chance(h)?low:!low;
  b.told=says?"basso":"alto"; draw(); mood(i,"x-m",3200); bubble(i,accent(b.who,pick(TELL[b.told])),3600);
}
// Dopo l'apertura: chi aveva parlato viene smascherato, e scattano gli effetti del carattere
async function afterOpen(i){
  const b=G.boxes[i], w=b.who, n=NATURE[w], p=b.prize;
  if(!p.mystery){ if(!G.opened&&p.value>=G.topHigh) G.log.push("decesso"); G.hiRun=p.side==="high"?(G.hiRun||0)+1:0; if(G.hiRun>=4) G.log.push("strage"); } G.opened=(G.opened||0)+1;
  if(b.told&&!p.mystery){ const ok=(b.told==="basso")===(p.side==="low"); if(TALKERS.includes(n)) learn(w); bubble(i,pick(TELL[ok?(n==="bugia"?"sincero":"giusto"):n==="vero"?"svista":"sbagliato"]),2000); }
  for(const j of others()){ const o=G.boxes[j]; if(NATURE[o.who]==="permaloso"&&RIVAL[o.who]===w&&!o.sulk&&chance(.75)){ o.sulk=true; learn(o.who,2); mood(j,"x-a",3000); bubble(j,`Prima ${KIN[w].n}? Il mio adesso non lo apri.`,3000); draw(); await sleep(1900); } }
  if((n==="iella"||n==="fortuna")&&!G["did"+w]&&chance(.5)){
    const c=closed().filter(b=>!b.prize.mystery&&(n==="iella"?b.prize.side==="high"&&b.prize.value>=10000:b.prize.side==="low"&&b.prize.value<1000)); if(!c.length) return;
    G["did"+w]=true; const q=pick(c).prize, v=q.value; q.value=n==="iella"?Math.round(v/2):pick([1000,2000,3000]); q.changed=true; draw(); learn(w,2); mood(i,n==="iella"?"x-s":"x-h",2200); n==="iella"?sfx.high():sfx.win();
    show(G.mode.blind?`${KIN[w].n} ${n==="iella"?"porta iella":"porta fortuna"}: qualcosa è cambiato sul tabellone.`:n==="iella"?`${KIN[w].n} porta iella: ${eur(v)} diventano ${eur(q.value)}.`:`${KIN[w].n} porta fortuna: ${eur(v)} diventano ${eur(q.value)}.`,{who:n==="iella"?"angry":"happy"}); await sleep(2200);
  }
}
const spyCall=i=>NATURE[G.boxes[i].who]==="spia"&&others().length>2&&chance(.6)&&(learn(G.boxes[i].who,2),bubble(i,"Pronto, zio? Sì, l'ha aperto adesso…",2200),true);

/* ===== Serata tra amici: uno apre, gli altri puntano ===== */
const PENANCE=["sparecchia","fa il caffè a tutti","racconta una barzelletta","canta il ritornello scelto dagli altri","imita un parente a tavola","fa un complimento a ciascuno","lava i bicchieri","racconta la sua figuraccia peggiore","legge ad alta voce l'ultima ricerca sul telefono","dice chi porterebbe su un'isola deserta e chi ci lascerebbe","paga il prossimo giro"];
const pNames=()=>G.mode.party, pRest=()=>pNames().map((_,k)=>k).filter(k=>k!==G.turn);
async function partyTurn(first){
  G.pts??=pNames().map(()=>0); G.turn=first?ri(0,pNames().length-1):(G.turn+1)%pNames().length; drawStats();
  show(`Tocca a ${pNames()[G.turn]}: sceglie i pacchi e parla con lo zio.`,{hint:first?"Gli altri puntano su ogni pacco: basso o alto? Un punto a chi indovina, tre se era un premio da 100.000 € in su.":"Gli altri puntano.",who:"happy"}); await buttons([["Pronti",1,true]]);
}
async function partyBets(i){
  const b=G.boxes[i], bets=G.bets={}; if(!speed){ pRest().forEach(k=>bets[k]=chance(.5)?"alto":"basso"); return; }
  const m=openMini(b.name,`Il pacco di ${KIN[b.who].n}. Basso o alto?`); m.className="bets";
  await guard(new Promise(r=>{ const go=el("button","stop","Apri il pacco");
    pRest().forEach(k=>{ const row=el("div","bet"), nm=el("span"); nm.textContent=pNames()[k]; row.append(nm,...["basso","alto"].map(x=>{ const q=el("button",x,x==="basso"?"Basso":"Alto"); q.onclick=()=>{ bets[k]=x; row.querySelectorAll("button").forEach(z=>z.classList.toggle("sel",z===q)); sfx.tap(); go.classList.toggle("ready",Object.keys(bets).length===pRest().length); }; return q; })); m.append(row); });
    go.onclick=()=>r(); m.append(go); }));
  closeMini(); $("mBody").className="";
}
async function partySettle(i){
  const p=G.boxes[i].prize, was=p.side==="high"?"alto":"basso", n=was==="alto"&&!p.mystery&&p.value>=100000?3:1, ok=pRest().filter(k=>G.bets[k]===was); ok.forEach(k=>G.pts[k]+=n); if(was==="basso") G.pts[G.turn]++; drawStats();
  show(ok.length?`${ok.map(k=>pNames()[k]).join(", ")}: ${n===1?"un punto":"tre punti"}${ok.length>1?" a testa":""}.`:"Nessuno ha indovinato.",{hint:was==="basso"?`Un punto anche a ${pNames()[G.turn]} per il pacco basso.`:"",who:"happy"}); await sleep(1700);
}
async function partyEnd(won,note){
  const N=pNames(), me=N[G.turn]; if(G.good) G.pts[G.turn]+=5; else pRest().forEach(k=>G.pts[k]+=2); drawStats();
  show(`${me} porta a casa`,{big:eur(won),hint:`${note} ${G.good?`Scelta giusta: cinque punti a ${me}.`:"Scelta sbagliata: due punti a tutti gli altri."}`,who:G.good?"happy":"calm"}); await buttons([["Classifica",1,true]]);
  const rank=N.map((n,k)=>[n,G.pts[k]]).sort((a,b)=>b[1]-a[1]), low=rank[rank.length-1], top=rank.filter(r=>r[1]===rank[0][1]); confetti(); sfx.win(); crowd("x-h");
  const m=openMini(top.length>1?`Primi a pari punti: ${top.map(t=>t[0]).join(" e ")}`:`Vince ${rank[0][0]}!`,rank[0][1]===low[1]?"Tutti pari.":`${low[0]} ${pick(PENANCE)}.`); m.className="rank"; rank.forEach(([n,p],k)=>{ const r=el("div","",`<b>${k+1}</b><span></span><em>${p} ${p===1?"punto":"punti"}</em>`); r.querySelector("span").textContent=n; m.append(r); });
  const v=await guard(new Promise(r=>{ const a=el("button","stop","Rivincita"), b=el("button","stop alt","Menu"), d=el("div","two"); a.onclick=()=>r(1); b.onclick=()=>r(0); d.append(a,b); m.append(d); })); closeMini(); $("mBody").className=""; v?play(G.mode):menu();
}

/* ===== Battute dei parenti: una ogni tanto, mai due volte la stessa finché non sono finite ===== */
const GAG=[["Da noi ci si abbraccia una volta l'anno. Quest'anno abbiamo già dato.", "Falso e cortese? Cortese di sicuro."], ["Siamo in centoventimila, contando gli stambecchi.", "Il mio vicino di casa più vicino è in Francia."], ["Mentre scegli, ho già fatturato.", "Il nonno è morto in ufficio. Se ne sono accorti al rinnovo del badge."], ["Il sentiero è segnato. Chi si perde se l'è cercata.", "In famiglia litighiamo in due lingue, così dura di più."], ["Ne parliamo davanti a uno spritz. Facciamo sei.", "Il nonno voleva le ceneri nel prosecco. L'abbiamo bevuto prima."], ["La bora si porta via i panni. Ogni tanto anche un marito.", "Nessuno sa dove abitiamo. Si sta benissimo."], ["Il funerale della nonna? Di mercoledì, che c'è lo sconto.", "Se è vuoto, la scatola me la ridai."], ["Il nonno è morto a tavola. Abbiamo finito di mangiare, per rispetto.", "Il colesterolo da noi è uno di famiglia."], ["Sulla mia tomba scriveteci: era colpa vostra.", "Dante metteva tutti all'inferno. E quel giorno era di buonumore."], ["Niente mare, niente confini, niente fretta.", "Da noi trovi un santo a ogni angolo. Un parcheggio mai."], ["Meglio un morto in casa che un marchigiano alla porta. Lo dicono, e io suono.", "Siamo al plurale, così sembriamo di più."], ["Ho lasciato la macchina in terza fila. Tanto è un attimo.", "L'autobus? Lo aspettava già mio nonno, pace all'anima sua."], ["Forte e gentile. Gentile fino alle otto.", "L'orso in giardino mangia meno di mio cognato."], ["Mi davano per disperso. Ero a Campobasso.", "Al mio funerale verrà tutta la regione. In una macchina."], ["Ho sognato il nonno morto. Mi ha dato un ambo e si è lamentato.", "Sul caffè non si scherza. Sul resto vediamo."], ["Ho cucinato per sessanta. Siete in venti, forse basta.", "Dodici portate al funerale del nonno. Ne sarebbe morto."], ["Il treno per Matera? Mio padre lo aspetta ancora.", "Ci conosciamo tutti. È per questo che non parlo."], ["La mia 'nduja ha fatto due ricoveri e nessuna lamentela.", "L'autostrada l'hanno finita. Il nonno, purtroppo, prima."], ["Vedova tre volte. Però cucino benissimo.", "Il ponte? Mio nonno aveva già i soldi per il pedaggio."], ["Ho cent'anni e sto benone. Gli eredi un po' meno.", "Il mare più bello è il nostro. Ad agosto ce lo raccontano i turisti."]];
function banter(){
  if(G.gagN>=3||!chance(.2)) return; const used=store.get("l.gag",[]), all=others().flatMap(i=>GAG[G.boxes[i].who].map((t,j)=>[i,t,G.boxes[i].who*2+j])); let free=all.filter(x=>!used.includes(x[2])); if(!free.length){ store.set("l.gag",[]); free=all; } if(!free.length) return;
  const [i,t,n]=pick(free); store.set("l.gag",[...used.filter(()=>free!==all),n]); G.gagN=(G.gagN||0)+1; mood(i,"x-m",4200); bubble(i,t,4600);
}

/* ===== Parlata di casa: ogni tanto scappa un'espressione della propria regione ===== */
const DIA=[["Boja fàuss,", ["Boja fàuss, che bello!"], ["Oh basta là…"]], ["Alors,", ["Voilà!"], ["Mon Dieu…"]], ["Uè,", ["Taac!"], ["Va a ciapà i ratt…"]], ["Ja, ja,", ["Passt!"], ["Na, na, na…"]], ["Ciò,", ["Ostrega, che bon!"], ["Ciò, che desgrassia…"]], ["Orpo,", ["Mandi, spiccioli!"], ["Orpo…"]], ["Belin,", ["Belin, che bello!"], ["Belin…"]], ["Soccia,", ["Soccia, che roba!"], ["Soccia, che botta…"]], ["Maremma,", ["Maremma, che bello!"], ["Maremma maiala…"]], ["Oh, freghi,", ["Gimo!"], ["Oh, poretti noi…"]], ["Oh, fiòli,", ["Eh, sci, sci!"], ["Mannaggia la peppa…"]], ["Aò,", ["Daje!"], ["Mortacci…"]], ["Uagliò,", ["Frechete!"], ["Mo' so' guai…"]], ["Uagliù,", ["Mo' ci vuole!"], ["Uagliù, che guaio…"]], ["Guagliù,", ["Jamme jà!"], ["Maronna mia…"]], ["Meh,", ["Meh, bravi!"], ["Madò…"]], ["Uagliò,", ["Mo' sì!"], ["Eh, mo' basta…"]], ["Cumpà,", ["Jamu!"], ["Mannaja…"]], ["Mizzica,", ["Amunì!"], ["Bedda matri…"]], ["Eia,", ["Aiò!"], ["Mischineddu…"]]];
const react=(w,bad)=>chance(.45)?pick(DIA[reg(w)][bad?2:1]):line(bad?"kinHigh":"kinLow");
const accent=(w,t)=>chance(.4)?`${DIA[reg(w)][0]} ${t[0].toLowerCase()}${t.slice(1)}`:t;
