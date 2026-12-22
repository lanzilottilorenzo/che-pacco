/* ===== Tipi di partita ===== */
const MODES={
  festa:{id:"festa",name:"Festa di famiglia",desc:"I parenti ti sfidano e hai aiuti da usare quando vuoi.",who:7,helps:{peek:1},sfide:.34,coin:1},
  classica:{id:"classica",name:"Classica",desc:"Solo tu, venti pacchi e lo zio al telefono.",who:5},
  lampo:{id:"lampo",name:"Lampo",desc:"Pochi secondi per ogni scelta. Se esiti, decide il caso.",who:2,timer:1,pace:.45,coin:1},
  scalata:{id:"scalata",name:"Scalata",desc:"Dodici pranzi sempre più difficili, tre stelle ciascuno.",who:3},
  giorno:{id:"giorno",name:"Sfida del giorno",desc:"Gli stessi pacchi per tutti. Un solo tentativo.",who:9},
  duello:{id:"duello",name:"In due",desc:"Uno apre i pacchi, l'altro fa lo zio. Poi vi scambiate.",who:-1}
};
const LEVELS=[
  {t:"Il primo pranzo",d:"Una partita tranquilla per scaldarsi.",stars:[8000,25000,60000],helps:{peek:2}},
  {t:"Lo zio tirchio",d:"Oggi offre poco. Molto poco.",stars:[12000,22000,40000],zio:{gen:.74},helps:{boost:2}},
  {t:"Mosche in cucina",d:"Sfide a raffica. Devi vincerne almeno una.",stars:[12000,35000,70000],sfide:.7,helps:{},need:["Vinci almeno una sfida",()=>G.won>0]},
  {t:"Il dolce si fredda",d:"Pochi secondi per ogni scelta.",stars:[15000,40000,75000],timer:1,pace:.45,helps:{peek:1}},
  {t:"Testa dura",d:"Devi rifiutare almeno tre offerte.",stars:[15000,40000,80000],helps:{boost:1,rescue:1},talky:1,need:["Rifiuta almeno tre offerte",()=>G.refused>2]},
  {t:"Blackout",d:"Il tabellone è spento: ricorda tu cosa è uscito.",stars:[15000,35000,75000],blind:1,helps:{peek:1}},
  {t:"Tempi di crisi",d:"I premi alti si sono ristretti.",stars:[5000,9000,15000],high:[2000,3000,4000,5000,8000,10000,20000,30000,60000],helps:{rescue:1},sfide:.3},
  {t:"Lo zio bugiardo",d:"Parla tanto, e quasi sempre mente.",stars:[20000,45000,80000],zio:{bluff:.9},liar:1,helps:{peek:1}},
  {t:"Il gioco delle sedie",d:"Dopo ogni telefonata il tuo pacco cambia da solo.",stars:[20000,45000,80000],force:1,helps:{peek:1,rescue:1}},
  {t:"Tutto o niente",d:"Dieci pacchi vuoti, nove da 100.000 € e una sorpresa.",stars:[30000,50000,100000],low:Array(10).fill(0),high:Array(9).fill(100000),helps:{boost:1}},
  {t:"Cena al buio",d:"Tabellone spento e pochi secondi per scegliere.",stars:[20000,40000,90000],blind:1,timer:1,pace:.5,helps:{peek:1,swap:1}},
  {t:"Il gran cenone",d:"Zio tirchio, sfide continue, tutta la famiglia che guarda.",stars:[25000,50000,100000],zio:{gen:.8},sfide:.5,helps:{peek:1,swap:1,boost:1,rescue:1},coin:1}
];
const levelMode=n=>({id:"scalata",name:`Pranzo ${n+1}: ${LEVELS[n].t}`,level:n,...LEVELS[n]});
const levelStars=()=>store.get("levels",Array(12).fill(0));
const today=()=>{ const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const starText=n=>"★".repeat(n)+"☆".repeat(3-n);

/* ===== Aiuti ===== */
const HELP={
  peek:{n:"Soffiata",d:"Scopri se in un pacco ci sono spiccioli o soldoni",svg:E(0,0,17,11,"#fffaf0",'stroke="#2b1510" stroke-width="2.500"')+C(0,0,6.5,"#2f7a8c")+C(0,0,3,"#160a08")+C(-2,-2,1.6,"#fff")},
  swap:{n:"Cambio",d:"Cambia subito il tuo pacco con un altro",svg:S("M-14 -5L12 -5L5 -12M14 6L-12 6L-5 13","#2f6b5e",4.5)},
  boost:{n:"Più soldi",d:"Durante un'offerta: lo zio alza del 30%",svg:C(0,0,15,ball("#f4c531"),'stroke="#a87812" stroke-width="2"')+S("M0 8L0 -8M-6 -2L0 -8L6 -2","#7a4a00",4)},
  rescue:{n:"Ripescaggio",d:"L'ultimo premio alto perso torna al posto di uno basso",svg:S("M10 -10A14 14 0 1 0 14 3","#c9351f",4.5)+P("M4 -16L15 -13L8 -4Z","#c9351f")}
};
let onHelp=null;
function canHelp(k){
  if(!onHelp||!onHelp.keys.includes(k)||!(G.helps[k]>0)) return false;
  if(k==="rescue") return !!G.lostHigh&&G.lostHigh.gone&&closed().some(b=>b.prize.side==="low");
  if(k==="peek") return others().some(i=>!G.boxes[i].peek);
  return true;
}
function drawHelps(){
  const box=$("helps"); box.hidden=!G?.mode.helps; if(box.hidden) return;
  box.replaceChildren(...Object.keys(HELP).map(k=>{ const b=document.createElement("button"), n=G.helps[k]||0; b.dataset.k=k; b.title=HELP[k].d; b.disabled=!canHelp(k); b.className=n?"has-it":"";
    b.innerHTML=`<svg viewBox="-20 -20 40 40" aria-hidden="true">${HELP[k].svg}</svg><b>${n}</b><span>${HELP[k].n}</span>`; b.onclick=()=>{ if(canHelp(k)) onHelp.use(k); }; return b; }));
}
function gain(k){ G.helps[k]=(G.helps[k]||0)+1; drawHelps(); const b=$("helps").querySelector(`[data-k=${k}]`); if(b) b.classList.add("got"); }
async function useHelp(k){
  G.helps[k]--; drawHelps(); G.log.push("h:"+k);
  if(k==="swap") return doSwap(true);
  if(k==="rescue"){ const b=pick(closed().filter(b=>b.prize.side==="low")), old=b.prize, p=G.lostHigh; old.gone=true; p.gone=false; b.prize=p; b.peek=false; G.lostHigh=null; draw(); sfx.win(); show(G.mode.blind?"Il premio perso è tornato in gioco.":`Tornano in gioco ${eur(p.value)}, al posto di ${eur(old.value)}.`); return sleep(1900); }
  if(k==="peek"){
    show("Di quale pacco vuoi la soffiata?",{hint:"Il tuo non vale."}); const i=await choose((b,i)=>!b.open&&i!==G.mine&&!b.peek), b=G.boxes[i];
    b.peek=b.prize.side==="low"?"spiccioli":b.prize.mystery?"sorpresa":"soldoni"; draw(); mood(i,"x-h",1500); bubble(i,{spiccioli:"Solo spiccioli, fidati.",soldoni:"Qui ci sono soldoni!",sorpresa:"C'è un biglietto strano."}[b.peek],1900); show(`${b.name}: ${b.peek}.`); return sleep(1700);
  }
}

/* ===== Sfide dei parenti ===== */
function openMini(title,sub){ $("mTitle").textContent=title; $("mSub").textContent=sub; $("mBody").replaceChildren(); $("mBody").removeAttribute("style"); $("mini").hidden=false; return $("mBody"); }
function closeMini(){ $("mini").hidden=true; $("mBody").replaceChildren(); }
const el=(tag,cls,html="")=>{ const e=document.createElement(tag); if(cls) e.className=cls; e.innerHTML=html; return e; };
const REGIONS=["Piemonte","Valle d'Aosta","Lombardia","Trentino-Alto Adige","Veneto","Friuli-Venezia Giulia","Liguria","Emilia-Romagna","Toscana","Umbria","Marche","Lazio","Abruzzo","Molise","Campania","Puglia","Basilicata","Calabria","Sicilia","Sardegna"];
const FLY=`<svg viewBox="-20 -20 40 40">${E(-8,-6,9,6,"#d8ecf2",'stroke="#5c7a86" stroke-width="1.200" transform="rotate(35 -8 -6)"')}${E(8,-6,9,6,"#d8ecf2",'stroke="#5c7a86" stroke-width="1.200" transform="rotate(-35 8 -6)"')}${E(0,3,6,9,"#2b2430")}${C(-3.5,-7,3.4,"#a32a1c")}${C(3.5,-7,3.4,"#a32a1c")}${S("M-6 2l-6 3M6 2l6 3M-6 7l-5 5M6 7l5 5","#2b2430",1.6)}</svg>`;
const GAMES={
  mosche:{n:"Scaccia le mosche",d:"Colpiscine 8 in 9 secondi.",async run(){
    const b=openMini("Scaccia le mosche","0 su 8"), id=gameId; b.classList.add("cake"); let hit=0, on=true;
    const spawn=()=>{ if(!on||id!==gameId) return; const f=el("button","fly",FLY); f.setAttribute("aria-label","Mosca"); f.style.cssText=`left:${U(4,84)}%;top:${U(4,76)}%;--dx:${U(-60,60)}px;--dy:${U(-45,45)}px;--r:${U(-90,90)}deg`;
      f.onpointerdown=()=>{ if(f.dead||!on) return; f.dead=1; hit++; sfx.tap(); f.classList.add("dead"); $("mSub").textContent=`${hit} su 8`; setTimeout(()=>f.remove(),220); if(hit>=8) end(true); }; f.onclick=e=>{ if(e.detail===0) f.onpointerdown(); };
      b.append(f); setTimeout(()=>f.remove(),U(900,1300)); setTimeout(spawn,U(330,560)); };
    let end; const p=new Promise(r=>end=v=>{ if(on){ on=false; clearTimeout(t); r(v); } }); const t=setTimeout(()=>end(false),9000); drain($("mTime"),9000); spawn(); setTimeout(spawn,250); return guard(p); }},
  tazze:{n:"Le tre scatole",d:"Segui la moneta senza perderla di vista.",async run(i){
    const b=openMini("Le tre scatole","Guarda bene dove finisce la moneta"), X=[6,37,68], kin=G.boxes[i].who, slot=[0,1,2], win=ri(0,2);
    const coin=el("div","coin",`<svg viewBox="-20 -20 40 40">${C(0,0,17,ball("#f4c531"),'stroke="#a87812" stroke-width="2"')}${S("M5 -7C-8 -11 -8 11 5 7M-8 -2L2 -2M-8 2L2 2","#7a4a00",2.6)}</svg>`); b.append(coin);
    const cups=slot.map(k=>{ const c=el("button","cup",`<svg viewBox="-56 -72 112 84">${parcel(k,"?",kin)}</svg>`); c.setAttribute("aria-label",`Scatola ${k+1}`); c.style.left=X[k]+"%"; c.disabled=true; b.append(c); return c; });
    coin.style.left=X[win]+10+"%"; cups[win].classList.add("up"); await sleep(1100); cups[win].classList.remove("up"); await sleep(450); coin.hidden=true;
    const n=ri(6,9); for(let k=0;k<n;k++){ const [a,c]=shuffle([0,1,2]), ms=Math.max(210,380-k*22); [slot[a],slot[c]]=[slot[c],slot[a]]; cups[a].style.zIndex=2; cups[c].style.zIndex=1; for(const q of [a,c]){ cups[q].style.transitionDuration=ms+"ms"; cups[q].style.left=X[slot[q]]+"%"; } sfx.tap(); await sleep(ms+45); }
    $("mSub").textContent="Dov'è la moneta?"; const g=await guard(new Promise(r=>cups.forEach((c,k)=>{ c.disabled=false; c.onclick=()=>r(k); }))); cups.forEach(c=>c.disabled=true);
    coin.style.left=X[slot[win]]+10+"%"; coin.hidden=false; cups[g].classList.add("up"); await sleep(700); if(g!==win){ cups[win].classList.add("up"); await sleep(700); } return g===win; }},
  morra:{n:"Morra cinese",d:"Una mano secca. Se pareggiate, si ripete.",async run(i){
    const H=[["Sasso","✊"],["Carta","✋"],["Forbici","✌️"]], b=openMini("Morra cinese","Scegli la tua mossa"), kin=KIN[G.boxes[i].who]; b.classList.add("morra");
    while(true){
      const row=el("div","row"), g=await guard(new Promise(r=>{ row.append(...H.map(([n,e],k)=>{ const x=el("button","hand",`<i>${e}</i>${n}`); x.onclick=()=>r(k); return x; })); b.replaceChildren(row); }));
      b.replaceChildren(el("div","row",`<div class="hand big"><i class="shakeh">✊</i>Tu</div><div class="hand big"><i class="shakeh">✊</i>${kin.n}</div>`)); for(let k=0;k<3;k++){ sfx.tap(); await sleep(260); }
      const h=ri(0,2); b.replaceChildren(el("div","row",`<div class="hand big"><i>${H[g][1]}</i>Tu</div><div class="hand big"><i>${H[h][1]}</i>${kin.n}</div>`)); const d=(g-h+3)%3; $("mSub").textContent=d?(d===1?"Vinci tu":`Vince ${kin.n}`):"Pari, si ripete"; await sleep(1300); if(d) return d===1; } }},
  quiz:{n:"Indovina la regione",d:"Di dove è un certo piatto? Hai 10 secondi.",async run(){
    const r=ri(0,19), dish=pick(DISHES[r]), b=openMini(dish,"Di quale regione è?"), opts=shuffle([r,...shuffle(REGIONS.map((_,k)=>k).filter(k=>k!==r)).slice(0,3)]); b.classList.add("quiz");
    let t; const g=await guard(new Promise(res=>{ b.append(...opts.map(k=>{ const x=el("button","opt"); x.textContent=REGIONS[k]; x.dataset.k=k; x.onclick=()=>res(k); return x; })); drain($("mTime"),10000); t=setTimeout(()=>res(-1),10000); })); clearTimeout(t); stopDrain($("mTime"));
    b.querySelectorAll(".opt").forEach(x=>{ x.disabled=true; if(+x.dataset.k===r) x.classList.add("good"); else if(+x.dataset.k===g) x.classList.add("bad"); }); $("mSub").textContent=g===r?"Giusto!":`Era ${REGIONS[r]}.`; await sleep(1500); return g===r; }},
  lancetta:{n:"Taglia lo spago",d:"Ferma la lama sul nodo. Due colpi buoni su tre.",async run(){
    const b=openMini("Taglia lo spago","Ferma la lama sul nodo"), id=gameId; b.classList.add("cut"); let good=0;
    for(let k=0;k<3&&good<2&&k-good<2;k++){
      const w=17-k*2, z=U(8,92-w), T=1500-k*230; b.replaceChildren(el("div","rope",`<div class="zone" style="left:${z}%;width:${w}%"></div><div class="blade"></div>`),el("button","stop","Taglia!"),el("p","",`Colpo ${k+1} di 3, buoni ${good}`));
      const blade=b.querySelector(".blade"), t0=performance.now(), at=()=>{ const x=((performance.now()-t0)/T)%2; return (x<1?x:2-x)*100; }; let go=true; const f=()=>{ if(!go||id!==gameId) return; blade.style.left=at()+"%"; requestAnimationFrame(f); }; f();
      const x=await guard(new Promise(r=>{ b.querySelector(".stop").onclick=()=>r(at()); })); go=false; blade.style.left=x+"%"; const ok=x>=z-1&&x<=z+w+1; if(ok) good++; ok?sfx.low():sfx.high(); b.querySelector("p").textContent=ok?"Taglio perfetto!":"Mancato!"; b.querySelector(".stop").disabled=true; await sleep(900); }
    return good>=2; }},
  memoria:{n:"Chi si è alzato",d:"I parenti si alzano uno alla volta. Ripeti l'ordine.",async run(){
    const order=shuffle(G.boxes.map((_,i)=>i)).slice(0,4); show("Guarda bene chi si alza…"); await sleep(1200);
    for(const i of order){ person_(i).classList.add("star"); mood(i,"x-h",620); tone(420+order.indexOf(i)*90,0,.25,"triangle",.1); await sleep(720); person_(i).classList.remove("star"); await sleep(170); }
    for(let k=0;k<4;k++){ show(`Clicca il parente numero ${k+1} di 4.`); const i=await choose(()=>true); if(i!==order[k]){ mood(i,"x-s"); mood(order[k],"x-h"); bubble(order[k],"Ero io!",1500); sfx.high(); show("Sbagliato."); await sleep(1500); return false; } mood(i,"x-h",700); sfx.low(); }
    return true; }}
};
async function challenge(i){
  const recent=store.get("games",[]), k=pick(Object.keys(GAMES).filter(k=>!recent.includes(k))), g=GAMES[k], kin=KIN[G.boxes[i].who]; store.set("games",[...recent,k].slice(-3)); G.sinceSfida=0;
  const nums=closed().filter(b=>!b.prize.mystery), up=nums.filter(b=>b.prize.side==="low"&&b.prize.value<1000), down=nums.filter(b=>b.prize.side==="high");
  const prize=G.mode.helps&&(chance(.72)||!up.length)?weighted([["peek",3],["swap",2],["boost",3],["rescue",2]]):up.length?"up":null; if(!prize) return;
  const risk=down.length&&chance(.6), pt=prize==="up"?"un premio basso diventa da 5.000 €":`aiuto «${HELP[prize].n}»`;
  phone(false); mood(i,"x-m",4000); bubble(i,pick(["Ti sfido!","Vediamo se sei capace.","Una sfida, veloce!","Giochiamo?"]),1800);
  show(`${kin.n} ti sfida: ${g.n}.`,{hint:`${g.d} Se vinci: ${pt}. Se perdi: ${risk?"un premio alto si dimezza":"non succede niente"}.`});
  if(!await buttons([["Ci sto",1,true],["Passo",0]],{def:0})) return;
  G.log.push("sfida:"+k); const ok=speed?await g.run(i):chance(.5); stopDrain($("mTime")); closeMini(); $("mBody").className="";
  if(ok){ G.won++; store.set("won",store.get("won",0)+1); sfx.win(); mood(i,"x-s",1800);
    if(prize==="up"){ const p=pick(up).prize, v=p.value; p.value=5000; p.changed=true; draw(); show(G.mode.blind?"Sfida vinta! Un premio basso è cresciuto.":`Sfida vinta! ${eur(v)} diventano 5.000 €.`); }
    else { gain(prize); show(`Sfida vinta! Hai un aiuto in più: ${HELP[prize].n}.`,{hint:HELP[prize].d+"."}); }
  } else { sfx.high(); mood(i,"x-h",1800);
    if(risk){ const p=pick(down.filter(b=>!b.open)).prize, v=p.value; p.value=Math.round(v/2); p.changed=true; draw(); show(G.mode.blind?"Sfida persa. Un premio alto si è dimezzato.":`Sfida persa. ${eur(v)} diventano ${eur(p.value)}.`); } else show("Sfida persa, ma senza danni.");
  }
  await sleep(2100);
}

/* ===== In due: l'amico fa lo zio ===== */
async function duelCall(final){
  const [P1,Z]=[G.mode.names[G.mode.round],G.mode.names[1-G.mode.round]], v=closed().map(b=>known(b.prize)), top=Math.max(2,topValue());
  await ring(); face("smug"); show(`${Z}, tocca a te. Quanto offri a ${P1}?`,{hint:`In media i pacchi rimasti valgono ${eur(Math.round(mean(v)))}.`});
  const chips=[...new Set([.2,.4,.7].map(k=>clamp(human(mean(v)*k),1,top)))], o=await askPrice(1,top,chips,"Niente offerta",{go:"Offri",extra:["Proponi un cambio","swap"]});
  G.calls.push("duel"); if(o===null) return null;
  if(o==="swap"){ show(`${P1}, ${Z} ti propone un cambio.`); if(await buttons([["Cambio",1,true],["Tengo il mio",0]])) await doSwap(true); return null; }
  G.offers.push(o); face("calm"); show(`${P1}, ${Z} ti offre`,{big:eur(o)});
  const list=[["Accetto",1,true],["Rifiuto",0]]; if(top>o) list.push(["Rilancio",2]); const a=await buttons(list); if(a===1) return o; if(a===0) return null;
  show(`${P1}, quanto chiedi?`,{hint:`${Z} è a ${eur(o)}.`}); const w=await askPrice(o,top,[...new Set([1.2,1.5].map(k=>clamp(human(o*k),o,top)))],"Lascia stare"); if(w===null) return null;
  show(`${Z}, ${P1} chiede`,{big:eur(w)}); return await buttons([["Va bene",1,true],["No",0]]) ? w : null;
}
async function duelEnd(won,note){
  const m=G.mode, scores=[...m.scores,won], [a,b]=m.names;
  if(!m.round){ show(`${a} porta a casa`,{big:eur(won),hint:note}); await buttons([[`Ora apre ${b}`,1,true]]); return play({...m,round:1,scores}); }
  const w=scores[0]===scores[1]?-1:scores[0]>scores[1]?0:1; confetti(); crowd("x-h");
  show(w<0?"Pareggio!":`Vince ${m.names[w]}!`,{big:`${eur(scores[0])} a ${eur(scores[1])}`,hint:`${a} contro ${b}. ${note}`}); $("big").classList.add("small");
  const again=await buttons([["Rivincita",1,true],["Menu",0]]); again?play({...m,round:0,scores:[]}):menu();
}

/* ===== Album e trofei ===== */
const collected=()=>new Set(store.get("album",[]));
const TROPHIES=[
  ["Sei cifre","Vinci almeno 100.000 €",(w)=>w>=100000],["Il pacco dei pacchi","Vinci almeno 300.000 €",(w)=>w>=300000],["A mani vuote","Vinci esattamente 0 €",(w)=>w===0],
  ["Zio fregato","Vendi un pacco per almeno cento volte quello che valeva",(w,h)=>h.startsWith("vendendo")&&w>=1000&&w>=100*G.boxes[G.mine].prize.value],
  ["Testa dura","Rifiuta cinque offerte in una partita",()=>G.refused>4],["Faccia tosta","Fatti accettare un rilancio",()=>G.log.includes("raise-ok")],
  ["Buon palato","Indovina il Piatto Fortunato",(w,h)=>h.includes("Piatto")&&w>0],["Campione di famiglia","Vinci dieci sfide dei parenti",()=>store.get("won",0)>=10],
  ["Il gran cenone","Supera l'ultimo pranzo della Scalata",()=>levelStars()[11]>0],["Puntuale","Gioca la Sfida del giorno per tre giorni di fila",()=>store.get("day",{}).streak>=3],
  ["Buona forchetta","Scopri 60 piatti",()=>collected().size>=60],["Album completo","Scopri tutti i piatti",()=>collected().size>=DISHES.flat().length]
];
function checkTrophies(won,how){ const have=store.get("trophies",[]); TROPHIES.forEach(([n,,f],i)=>{ if(!have.includes(i)&&f(won,how)){ have.push(i); toast(`Trofeo: ${n}`); } }); store.set("trophies",have); }
function toast(t){ const d=el("div","toast"); d.textContent=t; $("toasts").append(d); setTimeout(()=>d.remove(),4200); }

/* ===== Menu ===== */
const portrait=(o,cls="")=>`<svg class="${cls}" viewBox="-54 -72 112 140" aria-hidden="true">${person(o)}</svg>`;
function menu(view="home"){
  gameId++; timerStop(); onPick=null; onHelp=null; closeMini(); $("spot").hidden=true; $("film").hidden=true; document.querySelectorAll(".conf").forEach(x=>x.remove()); G&&(G.result??=-1);
  const m=$("menu"), v=$("view"); m.hidden=false; document.body.classList.add("inmenu"); m.scrollTop=0; const back=`<button class="mini" data-go="home">Indietro</button>`;
  if(view==="home"){
    const st=levelStars().reduce((a,b)=>a+b,0), day=store.get("day",{}), info={festa:"Da provare per prima",scalata:`${st} stelle su 36`,giorno:day.date===today()?(day.won===null?"Abbandonata, torna domani":`Fatta: ${eur(day.won)}`):"Oggi non l'hai ancora giocata",lampo:"Partita veloce",classica:"Come in origine",duello:"Sullo stesso computer"};
    v.innerHTML=`<h2 class="logo">${NAME}</h2><div class="cards">${Object.values(MODES).map((x,i)=>`<button class="card" data-mode="${x.id}" style="--k:${i}">${portrait(x.who<0?PACO:KIN[x.who])}<span class="label"><b>${x.name}</b><span>${x.desc}</span><em>${info[x.id]}</em></span></button>`).join("")}</div>
      <div class="extra"><button class="mini" data-go="album">Album dei piatti: ${collected().size} su ${DISHES.flat().length}</button><button class="mini" data-go="trophies">Trofei: ${store.get("trophies",[]).length} su ${TROPHIES.length}</button><button class="mini" data-films="1">Filmati: ${films?"sì":"no"}</button><button class="mini" data-help="1">Come si gioca</button></div>`;
  }
  if(view==="scalata"){ const s=levelStars();
    v.innerHTML=`<div class="top">${back}<h2>Scalata</h2></div><div class="levels">${LEVELS.map((l,i)=>{ const open=i===0||s[i-1]>0; return `<button class="level" data-level="${i}" ${open?"":"disabled"}><i>${i+1}</i><b>${l.t}</b><span>${open?l.d:"Supera il pranzo precedente"}</span><em>${starText(s[i])}</em></button>`; }).join("")}</div>`; }
  if(view==="album"){ const have=collected();
    v.innerHTML=`<div class="top">${back}<h2>Album dei piatti</h2><p>Ogni pacco che apri aggiunge il suo piatto.</p></div><div class="album">${KIN.map((k,i)=>`<div class="${DISHES[i].every(d=>have.has(d))?"full":""}">${portrait(k)}<p><b>${k.n}</b>${DISHES[i].map(d=>have.has(d)?`<span>${d}</span>`:`<span class="no">???</span>`).join("")}</p></div>`).join("")}</div>`; }
  if(view==="trophies"){ const have=store.get("trophies",[]);
    v.innerHTML=`<div class="top">${back}<h2>Trofei</h2></div><div class="levels">${TROPHIES.map(([n,d],i)=>`<div class="level ${have.includes(i)?"":"off"}"><i>${have.includes(i)?"★":"☆"}</i><b>${n}</b><span>${d}</span></div>`).join("")}</div>`; }
  if(view==="duello"){ const n=store.get("names",["",""]);
    v.innerHTML=`<div class="top">${back}<h2>In due</h2></div><form class="duel"><p>Al primo turno uno apre i pacchi e l'altro, al posto dello zio, fa le offerte. Poi vi scambiate. Vince chi porta a casa di più, quindi allo zio conviene comprare a poco.</p><label>Apre per primo<input name="a" maxlength="14" autocomplete="off"></label><label>Fa lo zio<input name="b" maxlength="14" autocomplete="off"></label><button class="big">Giocate</button></form>`;
    const f=v.querySelector("form"); f.a.value=n[0]; f.b.value=n[1]; f.onsubmit=e=>{ e.preventDefault(); const names=[f.a.value.trim()||"Primo",f.b.value.trim()||"Secondo"]; if(names[0]===names[1]) names[1]+=" 2"; store.set("names",names); play({...MODES.duello,names,round:0,scores:[]}); }; }
  syncDefs();
}
$("menu").onclick=e=>{ const b=e.target.closest("button"); if(!b) return;
  if(b.dataset.go) menu(b.dataset.go); else if(b.dataset.films){ films=!films; store.set("films",films); b.textContent="Filmati: "+(films?"sì":"no"); } else if(b.dataset.help) $("help").showModal(); else if(b.dataset.level) play(levelMode(+b.dataset.level));
  else if(b.dataset.mode){ const k=b.dataset.mode; if(k==="scalata"||k==="duello") menu(k); else if(k==="giorno"){ const d=store.get("day",{}); d.date===today()?toast(d.won===null?"La sfida di oggi è andata. Torna domani!":`Oggi hai già vinto ${eur(d.won)}. Torna domani!`):play({...MODES.giorno,seed:"chepacco"+today()}); } else play(MODES[k]); } };
