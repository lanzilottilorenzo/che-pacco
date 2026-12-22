function drawStats(){ const s=store.get("stats",{n:0,best:0,sum:0}), m=G.mode;
  if(m.level!==undefined){ $("stats").textContent=`${m.name} · ★ ${eur(m.stars[0])} · ★★ ${eur(m.stars[1])} · ★★★ ${eur(m.stars[2])}${m.need?" · "+m.need[0]:""}`; return; }
  if(m.cap!==undefined){ $("stats").textContent=`${m.name} · ${m.need_}`; return; }
  if(m.names){ $("stats").textContent=`Apre ${m.names[m.round]}, fa lo zio ${m.names[1-m.round]}`; return; }
  if(m.party){ $("stats").textContent=m.party.map((n,k)=>`${k===G.turn?"▸ ":""}${n} ${G.pts?.[k]??0}`).join(" · "); return; }
  $("stats").textContent=m.name+" · "+(s.n?`Partite ${s.n} · Record ${eur(s.best)}`:"Prima partita")+(G.rule?` · ${G.rule.n}`:"")+(serie().n>1?` · Serie ${serie().n}`:"")+` · Salvadanaio ${eur(savings())}`; }

/* ===== Stato ===== */
function newState(mode){
  if(mode.seed) seeded=seedFrom(mode.seed);
  const LO=mode.low||LOW, HI=mode.high||HIGH, all=[...LO,...HI];
  const prizes=[...LO.map(v=>({value:v,side:"low"})),{mystery:true,side:"high",value:pick(all)},...HI.map(v=>({value:v,side:"high"}))];
  const last=mode.seed?[]:store.get("dishes",[]), foods=(THEME?THEME.dishes:DISHES).map(d=>{ const f=d.filter(x=>!last.includes(x)); return pick(f.length?f:d); }); if(!mode.seed) store.set("dishes",foods);
  const seats=guests(mode), names=shuffle(foods.map((name,r)=>({name,who:seats[r]}))), dealt=shuffle(prizes);
  const g={ mode, helps:{...mode.helps}, refused:0, won:0, sinceSfida:1, lostHigh:null, myst:mean(all), topHigh:Math.max(...HI), prizes, foods, boxes:names.map((n,i)=>({...n,prize:dealt[i],open:false})), mine:-1, lucky:pick(foods),
    calls:[], swaps:0, offers:[], lastEV:null, log:[],
    // L'umore dello zio cambia a ogni partita e si sposta durante il gioco
    zio:{ gen:clamp(gauss(mode.helps&&!mode.level&&mode.level!==0?.92:1,.13),.68,1.32), bluff:U(.05,.6), temper:U(.08,.5), nerve:U(.05,.26), wild:U(.05,.16), talk:U(.6,1.5), ...mode.zio } };
  seeded=null; return g;
}
const closed=()=>G.boxes.filter(b=>!b.open);
const others=()=>G.boxes.map((b,i)=>i).filter(i=>i!==G.mine&&!G.boxes[i].open);
const known=p=>p.mystery?G.myst:p.value;
const topValue=()=>Math.max(...closed().map(b=>b.prize.mystery?G.topHigh:b.prize.value));

function human(n){ // cifre "da persona", a volte tonde e a volte no
  const st = n<20?1 : n<100?5 : n<1000?pick([10,50]) : n<10000?pick([100,100,250,500]) : n<50000?pick([500,1000,1000]) : pick([1000,1000,2000,5000]);
  return Math.max(1,Math.round(n/st)*st);
}
function price(){
  const v=closed().map(b=>known(b.prize)), ev=mean(v), safe=mean(v.map(Math.sqrt))**2, z=G.zio;
  const t=(20-v.length)/18;
  let p=clamp(.2+.72*(t-.3)/.7,.14,.92)*z.gen*gauss(1,z.wild);
  if(G.lastEV){ if(ev<G.lastEV*.75) p*=U(1.02,1.28); else if(ev>G.lastEV*1.2) p*=U(.86,1); }
  if(G.offers.length&&chance(.22)) p*=U(.82,.95);
  const mine=G.boxes[G.mine].prize; let tone=null;
  if(!mine.mystery){ // lo zio sa cosa hai: a volte si tradisce, a volte bluffa
    const dir=mine.value>ev*1.4?1:mine.value<ev*.4?-1:0, d=chance(z.bluff)?-dir:dir;
    p*=1+d*U(0,.16); if(d&&chance(G.mode.liar?.95:.4)) tone=d>0?"lure":"cold";
  }
  const w=U(.05,.25), base=ev*(1-w)+safe*w;
  const top=topValue(), amount=clamp(human(base*clamp(p,.06,1.05)),1,Math.max(1,Math.floor(top*.97)));
  return {amount,ev,tone};
}
function drift(){ const z=G.zio; z.gen=clamp(z.gen*gauss(1,.06),.66,1.35); if(!G.mode.liar) z.bluff=clamp(z.bluff+U(-.12,.12),0,.7); }

/* ===== Telefonate: restituiscono la cifra se si chiude l'affare, altrimenti null ===== */
async function ring(early){
  phone(true); $("stage").classList.add("ring"); show(line(early?"early":"ring")); face(pick(["calm","smug"]));
  const n=ri(1,3); for(let i=0;i<n;i++){ sfx.ring(); await sleep(U(650,1000)); }
  $("stage").classList.remove("ring"); await sleep(U(150,900));
}
async function haggle(final){
  const q=price(); let o=q.amount, rounds=weighted([[1,5],[2,4],[3,1]]);
  let key=final&&chance(.7)?"last":q.tone;
  if(!key&&G.lastEV&&chance(.55)) key=q.ev>G.lastEV*1.15?"offerUp":q.ev<G.lastEV*.8?"offerDown":null;
  G.lastEV=q.ev; G.offers.push(o); G.log.push("offer");
  let text=line(key||"offer"); face(pick(["smug","calm","happy"]));
  const max=Math.max(...closed().map(b=>b.prize.mystery?G.topHigh:b.prize.value));
  while(true){
    show(text,{big:eur(o),pal:palOffer(o,q.ev)});
    const list=[["Accetto",1,true],["Rifiuto",0]]; if(rounds>0&&max>o+1) list.push(["Rilancio",2]);
    const a=await buttons(list,{def:0,helps:["boost","swap"]});
    if(a==="h:boost"){ G.helps.boost--; drawHelps(); G.log.push("h:boost"); o=Math.max(o+1,Math.min(max,human(o*1.2))); face("angry"); text=pick(["Va bene, va bene. Ma mi rovini.","Chi ti ha insegnato a trattare così?","E sia. Però non dirlo alla zia."]); sfx.low(); continue; }
    if(a==="h:swap"){ await useHelp("swap"); return null; }
    if(a===1){ if(dramatic()){ show(`Vendi il pacco per ${eur(o)}?`,{pal:line("palSure")}); if(!await buttons([["Confermo",1,true],["Ci ripenso",0]])) continue; } return o; }
    if(a===0){ G.refused++; G.bigNo=Math.max(G.bigNo||0,o); face(pick(["angry","smug","calm"])); show(line(pacoOn()&&PM().ref>3.2&&chance(.4)?"mAncora":"refuse")); await sleep(U(900,1500)); return null; }
    show("Quanto vuoi per il tuo pacco?",{hint:`Lui è a ${eur(o)}. Se accetta la tua cifra, l'affare è chiuso.`});
    const chips=[...new Set([1.15,1.35,1.7].map(k=>clamp(human(o*k),o+1,max)))];
    const w=await askPrice(o+1,max,chips,"Lascia stare"); if(w===null) continue;
    rounds--; show(pick(["Silenzio al telefono…","Sta facendo i conti…","Si sente la zia in sottofondo…","Sospira…"])); face("calm"); await sleep(U(900,2400));
    const limit=o*(1+Math.max(0,gauss(.17,.13)));
    if(w<=limit){ face("happy"); show(line("yes"),{big:eur(w)}); G.log.push("raise-ok"); await sleep(1300); return w; }
    if(w>limit*1.35&&chance(G.zio.temper)){ face("angry"); show(line("insult")); G.log.push("insult"); await sleep(1600); return null; }
    const next=human(U(o,Math.min(limit,w)));
    if(next>o&&next<w&&chance(.75)){ o=next; text=line("counter"); face("smug"); G.offers.push(o); } else { text=line("firm"); face("angry"); }
  }
}
async function doSwap(must){
  G.swaps++; G.log.push("swap");
  const pickOne=async()=>{ const free=others().filter(i=>!G.boxes[i].peek); show("Scegli il pacco che vuoi al posto del tuo.",{hint:free.length&&free.length<others().length?"Quelli di cui conosci già il contenuto non valgono.":""}); const i=await choose((b,i)=>!b.open&&i!==G.mine&&(!free.length||!b.peek)); (G.leftKin??=[]).push(G.boxes[G.mine].who); G.mine=i; G.log.push("cambiato"); draw(); sfx.tap(); mood(i,"x-h",1400); show(line("swapped",{f:G.boxes[i].name})); await sleep(1300); };
  if(must){ await pickOne(); return null; }
  face("smug"); show(line("swap"));
  if(await buttons([["Cambio",1,true],["Tengo il mio",0]],{def:0})) await pickOne(); else { show(line("keep")); await sleep(1100); }
  return null;
}
async function doAsk(){
  G.log.push("ask"); const q=price(); G.lastEV=q.ev; const max=Math.max(2,topValue()), limit=q.amount*U(.92,1.3);
  face("smug"); show(line("ask"),{hint:"Se dice sì, l'affare è chiuso."});
  const chips=[...new Set([.2,.5,.9].map(k=>clamp(human(q.ev*k*U(.85,1.15)),1,max)))].sort((a,b)=>a-b);
  const w=await askPrice(1,max,chips,"Non vendo");
  if(w===null){ show(line("refuse")); await sleep(1100); return null; }
  show("Ci sta pensando…"); await sleep(U(1000,2600));
  if(w<=limit){ face("happy"); show(line("yes"),{big:eur(w)}); await sleep(1300); return w; }
  if(chance(.5)){ show("Troppo. Te la faccio io la cifra."); await sleep(1200); return haggle(); }
  face("angry"); show(pick(["No, troppo. Andiamo avanti.","Troppo per me. Non se ne fa niente.","Con quella cifra il pacco te lo tieni."])); await sleep(1300); return null;
}
async function doCoin(){
  G.log.push("coin"); const q=price(); G.lastEV=q.ev; const hi=Math.min(topValue(),human(q.amount*1.75)), lo=Math.max(1,human(q.amount*.4)); face("smug");
  show("Ce la giochiamo a testa o croce?",{hint:`Testa: ${eur(hi)}. Croce: ${eur(lo)}. Se accetti, l'affare è chiuso comunque.`});
  if(!await buttons([["Lancia la moneta",1,true],["No, grazie",0]],{def:0})){ G.refused++; show(line("refuse")); await sleep(1100); return null; }
  show("La moneta gira…"); for(let i=0;i<9;i++){ $("big").textContent=i%2?"Croce":"Testa"; sfx.tick(); await sleep(90+i*28); }
  const win=chance(.5); $("big").textContent=win?"Testa!":"Croce!"; win?sfx.win():sfx.high(); face(win?"angry":"happy"); await sleep(1500); return win?hi:lo;
}
async function call(early){
  if(guestDue()) return guestCall();
  await ring(early); drift(); if(!G.mode.names){ const g=pacoGreets(); if(g){ face(g[1]); show(g[0]); await sleep(2700); } }
  const left=closed().length, prev=G.calls[G.calls.length-1], dry=G.offers.length===0&&G.calls.length>0;
  let w=[["offer",U(35,65)],["swap",G.swaps>1?0:12],["choice",G.swaps>1?0:11],["cards",G.swaps>1?0:11],["ask",9],["taunt",left>6&&!dry?7:0],["coin",G.mode.coin?11:0]];
  if(G.mode.talky) w=[["offer",9],["ask",1],["swap",G.swaps?0:1]];
  if(prev&&prev!=="offer") w=w.map(([k,x])=>[k,k===prev?0:k==="offer"?x*2:x]);
  if(left<=5&&!G.swaps) w=[["swap",3],["cards",2],["choice",2],["offer",3]];
  if(G.mode.names) return duelCall();
  const kind=G.guide&&!G.calls.length?"offer":weighted(w); G.calls.push(kind);
  if(kind==="coin") return doCoin();
  if(kind==="offer") return haggle();
  if(kind==="swap") return doSwap();
  if(kind==="ask") return doAsk();
  if(kind==="taunt"){ face(pick(["happy","smug"])); G.log.push("taunt"); show(line("taunt")); await sleep(1900); return null; }
  if(kind==="choice"){ show(line("choice")); return await buttons([["Voglio l'offerta",1,true],["Voglio il cambio",0]],{def:ri(0,1)}) ? haggle() : doSwap(true); }
  show(line("cards")); await buttons([["Sinistra",0],["Destra",1]],{def:0});
  const isSwap=chance(.5); show(isSwap?"C'è scritto: cambio.":"C'è scritto: offerta."); await sleep(1200);
  return isSwap?doSwap():haggle();
}

/* ===== Apertura ===== */
/* Il caso puro fa anche file di sei pacchi alti. Dopo due uguali di seguito, il prossimo tende a essere dell'altro tipo:
   vale nei due sensi e scambia solo pacchi chiusi di cui nessuno sa niente. Il pacco del giocatore non si tocca mai. */
function bilancia(i){
  const b=G.boxes[i], n=Math.abs(G.fila||0), m=G.mode, side=G.fila>0?"high":"low"; if(n<2||m.seed||m.names||m.party||b.told||b.peek||b.prize.mystery||b.prize.side!==side||!chance([0,0,.4,.75,.9][Math.min(n,4)])) return;
  const c=others().map(k=>G.boxes[k]).filter(o=>o!==b&&!o.told&&!o.peek&&!o.prize.mystery&&o.prize.side!==side); if(!c.length) return; const o=pick(c); [b.prize,o.prize]=[o.prize,b.prize];
}
async function openBox(i,ended){
  if(!ended) bilancia(i);
  const b=G.boxes[i], p=b.prize, el=pack_(i), kin=KIN[b.who];
  const commit=()=>{ b.open=true; p.gone=true; const al=collected(); if(!al.has(b.name)&&DISHES[reg(b.pw??b.who)].includes(b.name)) store.set("album",[...al,b.name]); b.shown={hi:p.mystery?true:p.side==="high",text:p.mystery&&!ended?"Sorpresa":eur(p.value)}; draw(i); };
  if(!ended){ b.openedBy=!G.auto; if(!G.auto) G.first??=b.who; }
  if(!ended) (G.met??=[]).push(b.who), store.set("seen",[...new Set([...store.get("seen",[]),b.who])]);
  if(dramatic()&&!G.auto&&(!ended||i===G.mine)){ phone(false); draw(); await spotlight(i,commit,ended&&i===G.mine); }
  else{
  draw(); el.classList.add("shake"); sfx.tap();
  phone(false); if(!ended){ show(line("wait",{f:b.name,w:kin.n})); if(chance(.75)) bubble(i,chance(.35)?kin.say:line("kin"),1300); }
  // L'attesa non dipende dal contenuto, così non fa da spia
  await sleep(ended?U(260,520):U(450,1300)+(closed().length<7?U(200,1200):0));
  commit(); b.shown.hi?sfx.high():sfx.low();
  }
  const hi=b.shown.hi;
  if(!p.mystery) mood(i,hi?"x-s":"x-h");
  if(ended) return;
  if(p.mystery){ await surprise(); return; }
  if(hi) G.lostHigh=p; G.fila=hi?Math.max(0,G.fila||0)+1:Math.min(0,G.fila||0)-1;
  if(p.value>=100000) G.boxes.forEach((o,k)=>{ if(k!==i&&chance(.6)) mood(k,"x-s",1700); });
  if(chance(.65)) bubble(i,react(b.who,hi),1500);
  show(line(p.value===0?"zero":p.value>=100000?"huge":hi?"high":"low",{v:eur(p.value)}),{who:hi?"angry":"happy"});
  await sleep(U(700,1000)); await afterOpen(i);
}
async function surprise(){
  show("Il Pacco Sorpresa! Dentro c'è un biglietto…"); face("smug"); await sleep(1500);
  const cl=closed(), num=cl.filter(b=>!b.prize.mystery&&b.prize.value>=10);
  const back=G.prizes.filter(p=>p.gone&&!p.mystery&&p.value>=10000), poor=cl.filter(b=>b.prize.side==="low"&&b!==G.boxes[G.mine]);
  const peek=others().map(i=>G.boxes[i]).filter(b=>b.prize.side==="low"&&!b.peek);
  const w=[["none",1]];
  if(num.length) w.push(["double",3],["half",2]);
  if(back.length&&poor.length) w.push(["back",3]);
  if(peek.length) w.push(["peek",2]);
  if(others().length>1) w.push(["force",2]);
  if(G.mode.helps) w.push(["gift",3]);
  const k=weighted(w); G.log.push("s:"+k); let msg;
  if(k==="gift"){ const h=pick(Object.keys(HELP)); gain(h); msg=`Un regalo: aiuto «${HELP[h].n}».`; }
  if(k==="double"){ const p=pick(num).prize, v=p.value; p.value*=2; p.changed=true; msg=`Un premio raddoppia: ${eur(v)} diventano ${eur(p.value)}.`; }
  if(k==="half"){ const p=pick(num).prize, v=p.value; p.value=Math.round(v/2); p.changed=true; msg=`Un premio si dimezza: ${eur(v)} diventano ${eur(p.value)}.`; }
  if(k==="back"){ const b=pick(poor), old=b.prize, p=pick(back); old.gone=true; p.gone=false; p.changed=true; b.prize=p; b.peek=false; msg=`Tornano in gioco ${eur(p.value)}, al posto di ${eur(old.value)}.`; }
  if(k==="peek"){ const b=pick(peek); b.peek="spiccioli"; msg=`Una soffiata: dentro ${b.name} ci sono solo spiccioli.`; }
  if(k==="force"){ G.mine=pick(others()); msg=`Cambio obbligato. Adesso il tuo pacco è ${G.boxes[G.mine].name}.`; }
  if(k==="none") msg=pick(["«Saluti da giù, copriti bene.» Nient'altro.","Una ricetta della zia. Utile, ma non adesso.","Solo un barattolo di melanzane sott'olio."]);
  draw(); show(G.mode.blind&&["double","half","back"].includes(k)?"Qualcosa è cambiato sul tabellone. Ma è spento.":msg); await buttons([["Avanti",1,true]],{def:1});
}

/* ===== Partita ===== */
const NUM=["","un pacco","due pacchi","tre pacchi","quattro pacchi","cinque pacchi","sei pacchi","sette pacchi","otto pacchi"];
const cap=s=>s[0].toUpperCase()+s.slice(1);
function nextQuota(){
  const max=others().length-1, first=!G.calls.length;
  const n=first?weighted([[4,2],[5,4],[6,5],[7,2]]):max>7?weighted([[2,3],[3,5],[4,3],[5,1]]):weighted([[1,3],[2,4],[3,3]]);
  return clamp(n+(G.mode.hurry?2:0),1,max);
}
let lastMode=MODES.festa;
async function play(mode=lastMode){
  lastMode=mode; gameId++; THEME=mode.theme?THEMES[mode.theme]:null; timerStop(); onPick=null; onHelp=null; closeMini(); $("mBody").className=""; $("menu").hidden=true; document.body.classList.remove("inmenu"); hushAll(); $("scene").classList.remove("dark_"); G=newState(mode); unmark(); G.guide=!!speed&&["festa","classica"].includes(mode.id)&&(!!mode.guide||!store.get("guida",0)&&!store.get("stats",{n:0}).n); delete mode.guide; pacoTune(); if(!mode.timer&&!mode.seed&&!mode.names&&!mode.party&&!mode.theme&&mode.level!==0){ const g=store.get("impGap",2)+1; store.set("impGap",g); G.imp=g>=2&&chance(.42)?ri(1,2):0; } document.body.classList.toggle("aids",!!mode.helps); document.body.classList.toggle("duo",!!mode.names); drawHelps(); $("stage").classList.remove("ring"); $("bubble").className=""; phone(false); $("spot").hidden=true; $("film").hidden=true; if(!mode.round) await playFilm(mode.theme); zioBack(); buildScene(true); drawStats(); face("calm");
  if(mode.level!==undefined){ show(mode.t,{hint:`${mode.d} Per la prima stella: almeno ${eur(mode.stars[0])}.`}); await buttons([["Comincia",1,true]]); }
  if(mode.cap!==undefined){ show(mode.name,{hint:`${CAPI[mode.cap].p.d} ${mode.need_}.`}); await buttons([["Comincia",1,true]]); }
  if(mode.names){ show(`${mode.names[mode.round]} apre i pacchi, ${mode.names[1-mode.round]} fa lo zio.`); await buttons([["Pronti",1,true]]); }
  if(G.guide){ G.imp=0; G.scena=true; await guideStart(); }
  if(mode.id==="festa"&&!G.guide&&store.get("stats",{n:0}).n>0){ await chooseRule(); mode=G.mode; }
  if(!G.guide&&!mode.level&&mode.level!==0&&!mode.names&&!mode.party&&!mode.timer&&mode.cap===undefined&&chance(mode.id==="festa"?.25:.55)){
    const d=shuffle(DREAMS).slice(0,3); show(pick(["Prima di cominciare: se oggi si vince, che ci fai?","Dimmi una cosa. Con i soldi del pacco, cosa ti regali?","Io sono Dani, e oggi soffro con te. Che ci fai se vinci?"]),{who:"happy"}); G.dream=d[await buttons(d.map((x,i)=>[x[0],i]))]; show(pick(["Bello. Allora ce lo andiamo a prendere.","Mi piace. Ne parliamo a fine partita.","Ok. Adesso ho un motivo in più per agitarmi."]),{who:"happy"}); await sleep(1500);
  }
  if(mode.party) await partyTurn(true);
  show(line("start")); kinGreets(); G.mine=await choose(()=>true);
  if(mode.seed){ const d=store.get("day",{}); store.set("day",{date:mode.seed.slice(8),won:null,streak:d.streak||0,last:d.won===null?d.last:d.date}); }
  draw(); sfx.tap(); mood(G.mine,"x-h",1400); bubble(G.mine,KIN[G.boxes[G.mine].who].say,1600);
  show(line("mine",{f:G.boxes[G.mine].name,w:KIN[G.boxes[G.mine].who].n})); await sleep(1500);
  let deal=null; await guideBoard();
  if(!mode.names&&!G.guide&&chance(.1)){ await ring(); G.calls.push("swap"); await doSwap(); G.calls.length=0; }
  while(others().length>1&&deal===null){
    phone(false); let quota=nextQuota(), total=quota, early=false; G.boxes.forEach(b=>b.sulk=false); if(!G.calls.length) grudge(); let busy=false;
    if(mode.party&&G.calls.length) await partyTurn();
    if(THEME&&G.calls.length>=2&&!G.themed&&others().length>3){ G.themed=busy=true; await THEME.event(); }
    if(G.imp&&G.calls.length>=G.imp&&others().length>4&&!busy){ busy=true; const d=await mishap(); if(d!==null){ deal=d; break; } phone(false); quota=Math.min(quota,others().length-1); }
    if(!busy&&!G.scena&&G.calls.length&&!mode.names&&!mode.timer&&!mode.seed&&others().length>4&&chance(.45)) await scenetta();
    for(let k=0;quota>0&&others().length>1;k++){
      show(cap(line(k?"left":"quota",{n:NUM[quota]}))); if((k<2||mode.chatty)&&!(G.calls.length&&!k&&favour())) whisper();
      if(others().every(i=>G.boxes[i].sulk)) G.boxes.forEach(b=>b.sulk=false);
      const i=await choose((b,i)=>!b.open&&i!==G.mine&&!b.sulk,["peek","swap","rescue"]); if(typeof i==="string"){ await useHelp(i.slice(2)); k=0; continue; }
      if(mode.party) await partyBets(i);
      await openBox(i); quota--; await guideAfter(i); if(mode.party) await partySettle(i);
      if(quota>0&&!mode.names&&spyCall(i)){ await sleep(1800); early=true; break; }
      if(mode.sfide&&++G.sinceSfida>(mode.ogni??4)&&(G.sfideN||0)<(mode.maxSfide??2)&&others().length>2&&chance(mode.sfide)) await challenge(i);
      // A volte lo zio non rispetta quello che ha detto
      const lost=G.boxes[i].prize.value>=100000;
      if(quota>0&&20-closed().length>=3&&(k>0||total<4)&&chance(G.zio.nerve*(lost?1.7:.8))){ early=true; break; }
      if(quota===0&&others().length>3&&chance(.12)){ quota=1; show(pick(["Aspetta. Aprine un altro, per simpatia.","Non chiamo ancora. Un altro.","Facciamo uno in più."])); await sleep(1300); }
    }
    await lights(); if(others().length>1){ if(G.guide&&!G.calls.length) await guideCall(); const no_=G.refused; deal=await call(early); if(deal===null) await afterCall(G.refused>no_); if(G.guide&&deal===null){ phone(false); await guideHelps(); } }
    if(mode.force&&deal===null&&others().length>1){ phone(false); G.mine=pick(others()); draw(); show(`Si cambia posto! Adesso hai ${G.boxes[G.mine].name}.`); await sleep(1700); }
  }
  if(deal===null) deal=await finale(); else await endDeal(deal);
}
async function finale(){
  const two=closed().map(b=>known(b.prize)), avg=mean(two);
  phone(false); show(`Restano due pacchi: il tuo, ${G.boxes[G.mine].name}, e ${G.boxes[others()[0]].name}.`); await sleep(1900);
  if(!G.mode.names&&chance(avg<30000?1:.6)){
    face("calm"); show(line("lucky"),{hint:`${eur(LUCKY[0])} al primo tentativo, ${eur(LUCKY[1])} al secondo. Poi più niente.`});
    if(await buttons([["Tento il Piatto Fortunato",1],["Resto sui pacchi",0,true]],{def:0})) return lucky();
  }
  const steps=[]; if(G.mode.names){ const d=await duelCall(true); if(d!==null) return endDeal(d); } else if(chance(.9)) steps.push("offer"); if(!G.mode.names&&(!G.swaps||chance(.35))) steps.push("swap");
  for(const s of shuffle(steps)){
    await ring(); drift();
    const d=s==="offer"?await haggle(true):await doSwap();
    if(d!==null) return endDeal(d);
  }
  phone(false); if(!G.mode.names&&!steps.includes("offer")){ show(line("noffer")); await sleep(1500); }
  show(`Hai ${G.boxes[G.mine].name}. È il momento.`); await buttons([["Apri il tuo pacco",1,true]],{def:1});
  const mine=G.mine, other=others()[0], won=G.boxes[mine].prize.value; G.good=won>=G.boxes[other].prize.value;
  show("…"); if(!dramatic()){ pack_(mine).classList.add("shake"); await sleep(U(1200,2600)); }
  await openBox(mine,true); show("Dentro c'erano",{big:eur(won)}); await sleep(1600);
  await openBox(other,true); const alt=G.boxes[other].prize.value;
  finish(won,won>alt?`Nell'altro pacco c'erano solo ${eur(alt)}. Hai tenuto quello giusto.`:won<alt?`Nell'altro pacco c'erano ${eur(alt)}.`:"L'altro pacco valeva uguale.","aprendo il pacco");
}
async function endDeal(won){
  G.soldAt=closed().length;
  phone(true); show("Affare fatto. Vediamo cosa hai lasciato.",{big:eur(won)}); face("happy"); await buttons([["Apri i pacchi rimasti",1,true]],{def:1});
  const mine=G.mine;
  for(const i of shuffle(others())) await openBox(i,true);
  if(!dramatic()){ pack_(mine).classList.add("shake"); await sleep(U(900,1900)); } await openBox(mine,true);
  const had=G.boxes[mine].prize.value; G.good=won>=had;
  finish(won,had>won?`Nel tuo pacco c'erano ${eur(had)}. ${G.mode.names?"Affarone per lo zio.":(G.buyer?`Se la ride ${G.buyer}.`:"Ha vinto lo zio.")}`:had<won?`Nel tuo pacco c'erano ${eur(had)}. Hai fregato ${G.buyer||"lo zio"}.`:"Nel tuo pacco c'era la stessa cifra.",G.buyer?`vendendo il pacco a ${G.buyer}`:"vendendo il pacco allo zio");
}
async function lucky(){
  phone(false);
  const guess=async text=>{ show(text,{hint:"Clicca sul piatto o sul parente che l'ha portato."}); const i=await choose((b,i)=>!G.dim?.has(i)); bubble(i,G.boxes[i].name+"?",1800); return i; };
  let i=await guess(`Per ${eur(LUCKY[0])}: quale piatto c'è scritto nella busta?`), won=0;
  show(`${G.boxes[i].name}. Apro la busta…`); await sleep(U(1400,2800));
  if(G.boxes[i].name===G.lucky) won=LUCKY[0];
  else{
    mood(i,"x-s"); const all=G.boxes.map((_,k)=>k), wrong=shuffle(all.filter(k=>k!==i&&G.boxes[k].name!==G.lucky)).slice(0,9);
    G.dim=new Set([i,...wrong]); draw();
    // restano 10 piatti: quello giusto e altri 9
    i=await guess(`Non è ${G.boxes[i].name}. Ne restano dieci, per ${eur(LUCKY[1])}.`);
    show(`${G.boxes[i].name}. Vediamo…`); await sleep(U(1400,2800)); if(G.boxes[i].name===G.lucky) won=LUCKY[1]; else mood(i,"x-s");
  }
  G.dim=null; draw();
  const mine=G.mine, other=others()[0]; await openBox(other,true); await openBox(mine,true);
  G.good=won>0; finish(won,`Il Piatto Fortunato era ${G.lucky}. Nel tuo pacco c'erano ${eur(G.boxes[mine].prize.value)}.`,"con il Piatto Fortunato");
}
async function finish(won,note,how){
  const m=G.mode; G.result=won; G.how=how; phone(false); draw();
  if(m.names) return duelEnd(won,note);
  if(G.tax&&won>0){ const t=Math.round(won*G.tax); won-=t; note+=` La comare si è presa ${eur(t)}.`; }
  if(!m.party&&coffeeOk(won)){ const w=await coffee(won); if(w!==won) note+=` Con il caffè sei passato da ${eur(won)} a ${eur(w)}.`; won=w; } G.result=won;
  if(!m.timer&&!G.buyer){ const f=endingFor(won,how); if(f) await playFilm(f); }
  if(m.party) return partyEnd(won,note);
  if(!G.buyer) pacoLearns(won,how); kinRemember(won,how); if(!m.timer&&!m.seed) await secret();
  const s=store.get("stats",{n:0,best:0,sum:0}), record=won>s.best&&s.n>0; s.n++; s.sum+=won; s.best=Math.max(s.best,won); store.set("stats",s); let put=cassa(won); if(m.id==="lampo") put=Math.max(100,put/2); if(m.seed||m.special) put*=2; const pts=addPoints(won); put+=G.won*100;
  let head=record?"Nuovo record! Vinci":"Vinci", stars=0, next=false;
  if(m.level!==undefined){
    const ok=!m.need||m.need[1](); stars=ok?m.stars.filter(x=>won>=x).length:0; const all=levelStars(); put+=Math.max(0,stars-all[m.level])*400; all[m.level]=Math.max(all[m.level],stars); store.set("levels",all); next=all[m.level]>0&&m.level<11;
    head=stars?`${starText(stars)} Pranzo superato! Vinci`:ok?`Servivano ${eur(m.stars[0])}. Vinci solo`:`Obiettivo mancato: ${m.need[0].toLowerCase()}. Vinci`;
  }
  if(m.seed){ const d=store.get("day",{}), y=new Date(); y.setDate(y.getDate()-1); const ys=`${y.getFullYear()}-${String(y.getMonth()+1).padStart(2,"0")}-${String(y.getDate()).padStart(2,"0")}`; store.set("day",{date:m.seed.slice(8),won,streak:d.last===ys?(d.streak||0)+1:1}); }
  if(m.theme) store.set("themes",[...new Set([...store.get("themes",[]),m.theme])]);
  const inc=tratDay(won); if(m.cap!==undefined){ stars=G.capOk?1:0; head=G.capOk?`${m.name}: ce l'hai fatta! Vinci`:`${m.name}: non basta. Vinci`; }
  G.stars=m.cap===undefined?stars:0; put+=goalsEnd(won,how); put=Math.round(put+checkTrophies(won,how)*500); save_(put+inc); drawStats();
  const mine_=owned(), buyable=ITEMS.filter(x=>!mine_.includes(x.id)&&x.p<=savings()).sort((a,b)=>b.p-a.p)[0], next_=ITEMS.filter(x=>!mine_.includes(x.id)&&x.p>savings()).sort((a,b)=>a.p-b.p)[0];
  const tn=tratNext(), wish=!T_get().intro?"Nonna Assunta ti ha lasciato una cosa. Guarda in Trattoria.":chance(.75)?`Trattoria. ${tn.s}.`:buyable?`Al negozio ora puoi prendere: ${buyable.n}.`:next_?`Ti mancano ${eur(next_.p-savings())} per: ${next_.n}.`:"";
  if(won>=10000||stars){ sfx.win(); crowd("x-h"); confetti(); } else crowd("x-s");
  while(true){
    show(head,{big:eur(won),hint:`${note} Nel salvadanaio: +${eur(put)}${inc?`, più ${eur(inc)} dalla trattoria`:""}. ${pts}`,who:won>=10000||stars?"happy":"calm",pal:T_get().intro&&chance(.25)?`Obiettivo: ${goalText(pick(goals()))}.`:wish&&(!G.dream||chance(.6))?wish:G.dream?(won>=G.dream[2]?`E adesso ${G.dream[1]} si fa. Mi porti?`:`Per ${G.dream[1]} serve un'altra partita.`):""});
    const a=await buttons([...(next?[["Prossimo pranzo",3,true]]:[]),...(inc&&m.level===undefined?[["Trattoria",6,true]]:[]),...(m.seed||m.cap!==undefined?[]:[[m.level!==undefined?"Riprova":"Gioca ancora",1,!next&&m.level!==undefined]]),["Menu",2],...(ONLINE.url&&!rank().nick?[["Vai online",5]]:[]),["Cartolina",0]]);
    if(a===3) return play(levelMode(m.level+1)); if(a===1) return play(m.base||m); if(a===2) return menu(m.level!==undefined?"scalata":"home"); if(a===6) return menu("trattoria"); if(a===5) return menu("classifica");
await postcard(won,how);
  }
}

/* ===== Avvio ===== */
$("name").textContent=document.title=NAME;
narrow.onchange=()=>{ if(G) buildScene(false); };
dress();
const drawRitmo=()=>$("bPace").textContent="Ritmo: "+RITMI[ritmo]; drawRitmo();
$("bPace").onclick=()=>{ ritmo=(ritmo+1)%3; store.set("ritmo",ritmo); drawRitmo(); };
const drawSound=()=>$("bSound").textContent="Audio: "+(sound?"sì":"no"); drawSound();
$("bSound").onclick=()=>{ sound=!sound; store.set("sound",sound); drawSound(); if(!sound) quiet(); };
const drawMusic=()=>$("bMusic").textContent="Musica: "+(musicOn?"sì":"no"); drawMusic();
$("bMusic").onclick=()=>{ musicOn=!musicOn; store.set("music",musicOn); drawMusic(); if(!musicOn) quiet(); };
$("bGuide").onclick=()=>{ $("help").close(); if(!G||G.mine<0||G.result!==undefined||$("menu").hidden===false||confirm("Lasci questa partita?")) play({...MODES.festa,guide:1}); };
$("bHelp").onclick=()=>$("help").showModal(); $("bClose").onclick=()=>$("help").close(); $("sClose").onclick=()=>$("story").close(); $("cClose").onclick=()=>$("card").close();
$("bNew").onclick=()=>{ if(!G||G.mine<0||G.result!==undefined||confirm("Lasci questa partita?"+(G.mode.seed?" La sfida di oggi andrà persa.":""))) menu(G?.mode.level!==undefined?"scalata":G?.mode.cap!==undefined?"trattoria":"home"); };
menu();
