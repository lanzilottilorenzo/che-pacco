/* ===== Prima partita guidata: Dani spiega una cosa alla volta, quando serve ===== */
const unmark=()=>document.querySelectorAll(".qui_").forEach(x=>x.classList.remove("qui_"));
async function tip(text,hint,sel){
  if(!G.guide) return; unmark(); if(sel) document.querySelectorAll(sel).forEach(x=>x.classList.add("qui_"));
  show(text,{hint,who:"happy"}); const go=await buttons([["Ho capito",1,true],["Basta spiegazioni",0]]); unmark(); if(!go) G.guide=false;
}
async function guideStart(){
  show("Ciao, io sono Dani. È la prima volta che giochi?",{who:"happy",hint:"Ti spiego tutto mentre giochiamo, una cosa alla volta."});
  store.set("guida",1); if(!await buttons([["Sì, spiegami",1,true],["No, so già giocare",0]])){ G.guide=false; return; }
  await tip("Venti parenti, venti pacchi. In ognuno c'è un premio, da 0 a 300.000 €.","Tra poco ne scegli uno. È il tuo, e resta chiuso fino alla fine.","#packs");
}
const guideBoard=()=>tip("Questi sono i premi ancora in gioco.","Quando apri un pacco, il suo premio sparisce. Quindi speri di trovare le cifre piccole, a sinistra.","#low,#high");
async function guideAfter(i){
  if(!G.guide||G.guided) return; G.guided=true; const p=G.boxes[i].prize;
  await tip(p.side==="low"?"Bene: era una cifra piccola. I premi grossi sono ancora in giro.":"Peccato, era una cifra alta. Capita: ce ne sono altre.","Se i parenti ti dicono «basso» o «alto», ascoltali. Ma c'è chi mente, e chi sbaglia.");
}
async function guideCall(){
  await tip("Adesso chiama Zio Paco. Vuole comprare il tuo pacco.","Se accetti, prendi i soldi e la partita finisce. Se rifiuti, si va avanti. Con «Rilancio» chiedi di più, ma può arrabbiarsi.");
}
async function guideHelps(){
  if(G.mode.helps) await tip("Questi sono gli aiuti. Li usi quando vuoi, e se ne vincono altri con le sfide.","La Soffiata, per esempio, ti dice se in un pacco ci sono spiccioli o soldoni.","#helps");
  await tip("Il trucco è tutto qui: vendere al momento giusto.","Quando restano tanti premi alti, lo zio paga bene. Se spariscono, offre meno. Da qui in poi decidi tu."); G.guide=false;
}

/* ===== I parenti si ricordano di te ===== */
const BOND={
  first:["L'altra volta hai aperto il mio pacco per primo. Come se niente fosse.","Il mio, per primo. L'ho raccontato a tutti, sai?"],
  kept:["L'altra volta hai tenuto il mio pacco fino alla fine. In famiglia non l'aveva mai fatto nessuno.","Ti sei fidato di me fino in fondo. Me lo sono segnato."],
  big:["Con il mio pacco hai fatto i soldi. E neanche un cioccolatino.","Il tuo colpo grosso veniva da casa mia. Prego."],
  left:["L'altra volta hai dato via il mio pacco. Come un maglione brutto.","Mi hai cambiato con un altro. Dopo tutto quel pranzo."],
  warned:["Te l'avevo detto di non aprirlo. Hai voluto fare di testa tua.","L'altra volta non mi hai dato retta. Com'è andata, poi?"],
  trust:["L'altra volta mi hai dato retta. Fa piacere.","Tu sì che ascolti. Gli altri masticano."],
  secret:["Quella cosa che ti ho raccontato… acqua in bocca.","Hai parlato con qualcuno? Mi guardano strano."]
};
BOND.kept[1]="Hai creduto nel mio pacco fino in fondo. Me lo sono segnato.";
const ricordi=()=>store.get("ricordi",{}), bond=w=>ricordi()[w]?.v||0;
const bondText=w=>{ const v=bond(w); return v>=2?"Ti vuole bene: ogni tanto ti aiuta.":v>=1?"Ti ha in simpatia.":v<=-2?"Ce l'ha con te: non crederci troppo.":v<=-1?"Ha un conto in sospeso con te.":""; };
const honesty=w=>{ const h=honesty_(w), v=pacoOn()?bond(w):0; return ["rosa","dramma"].includes(NATURE[w])?h:v>=2?Math.max(h,.86):v<=-2?Math.min(h,.3):h; };
function kinGreets(){ // chi ha qualcosa da dirti la dice appena ti siedi
  if(!pacoOn()||G.mode.timer) return; const r=ricordi(), c=G.boxes.map((b,i)=>[i,r[b.who]]).filter(([,m])=>m?.k&&Math.abs(m.v)>=.8); if(!c.length||!chance(.8)) return;
  const [i,m]=pick(c.sort((a,b)=>Math.abs(b[1].v)-Math.abs(a[1].v)).slice(0,3)); mood(i,m.v>0?"x-h":"x-a",4600); bubble(i,pick(BOND[m.k]),4600);
}
function grudge(){ // chi ce l'ha con te al primo giro tiene chiuso il pacco
  if(!pacoOn()||G.guide) return; const i=pick(others().filter(i=>bond(G.boxes[i].who)<=-2)); if(i===undefined) return; G.boxes[i].sulk=true; mood(i,"x-a",3000); bubble(i,pick(["Il mio, per adesso, non lo apri.","Da me non aspettarti favori.","Prima mi chiedi scusa. Poi vediamo."]),3000); draw();
}
function favour(){ // chi ti vuole bene, una volta a partita, ti dice una cosa vera
  if(G.favour||!pacoOn()||G.mode.blind) return false; const f=G.boxes.map((_,i)=>i).filter(i=>bond(G.boxes[i].who)>=2), c=others().filter(i=>!G.boxes[i].peek&&!f.includes(i)); if(!f.length||!c.length||!chance(.6)) return false;
  G.favour=true; const i=pick(f), j=pick(c); G.boxes[j].peek=peekOf(G.boxes[j]); draw(); mood(i,"x-m",4200); bubble(i,`Te lo dico perché sei tu: in ${G.boxes[j].name} ${G.boxes[j].peek==="sorpresa"?"c'è una sorpresa":`ci sono ${G.boxes[j].peek}`}.`,4400); return true;
}
function kinRemember(won,how){
  if(!pacoOn()) return; const r=ricordi(), at=new Set(G.boxes.map(b=>b.who)); for(const w of at) if(r[w]) r[w].v*=.8;
  const add=(w,v,k)=>{ const m=r[w]??={v:0}; m.v=clamp(m.v+v,-3,3); m.k=k; };
  for(const b of G.boxes) if(b.told&&!G.mode.liars&&b.openedBy&&!b.prize.mystery){ const low=b.prize.side==="low"; if(b.told==="alto"&&!low) add(b.who,-.8,"warned"); if(b.told==="basso"&&low) add(b.who,.6,"trust"); }
  if(G.first!==undefined) add(G.first,-1,"first"); for(const w of new Set(G.leftKin||[])) add(w,-1,"left");
  const w=G.boxes[G.mine].who; add(w,how.startsWith("aprendo")&&won>=50000?1.8:1.2,how.startsWith("aprendo")&&won>=50000?"big":"kept"); store.set("ricordi",r);
}
function secretBond(w){ if(!pacoOn()) return; const r=ricordi(), m=r[w]??={v:0}; m.v=clamp(m.v+.8,-3,3); m.k="secret"; store.set("ricordi",r); }

/* ===== Scenette: due parenti si parlano. Prima le coppie scritte apposta, poi quelle buone per tutti ===== */
const DUET=[
  [32,33,"Passami il sale, anche se non esisti.","Te lo passo dal 1963."],
  [14,16,"Rocco, di' qualcosa.","No.","Ecco. Adesso chi lo ferma più."],
  [36,13,"Nico, chi è il signore che dorme da te?","Quale signore?","Quello col cappello del nonno.","È un attaccapanni."],
  [15,5,"Jole, la tua ricetta del brodo non funziona.","Lo so. Te l'ho data nel 1971."],
  [7,15,"Le mie lasagne hanno steso un uomo.","Le mie lo tenevano in vita fino al dolce."],
  [37,19,"Mirko, ti trovo benissimo!","Toccate ferro. Tutti."],
  [2,21,"Quest'anno vengo a sciare da voi.","Preparo l'elicottero."],
  [31,17,"Ma che hai messo nella carbonara?","Un cucchiaio di 'nduja.","Portatelo via."],
  [29,34,"Che bella voce. La usi per il bene?","Per i matrimoni.","Quindi no."],
  [6,0,"Dividiamo il conto?","Ma siamo a casa sua.","Appunto. Quaranta a testa."],
  [26,22,"Bella pelliccia. Quanto?","Tesoro, non si chiede.","Allora l'hai pagata troppo."],
  [18,10,"Nazzareno, lei è vedovo?","No, signora.","Pazienza. Ho tempo."],
  [35,11,"Scusa, il bagno dov'è?","Vito, siamo a casa tua."],
  [12,20,"Il tuo cane mi guarda la pecora.","Le dica di non provocare."],
  [38,8,"Quando menti, reciti male.","Un'è vero!","Ecco. Appunto."],
  [23,11,"Il pranzo era alle dodici e trenta.","Infatti so' arrivata alle due. In anticipo."],
  [24,25,"Igor, grappa o spritz?","Sì."],
  [28,2,"Ma te, di preciso, che lavoro fai?","Ottimizzo i processi.","Quindi nulla."],
  [27,3,"Da Rimini ci ho messo due ore.","Sono quattro ore.","Appunto!"],
  [39,30,"Belle scarpe. Le cuci tu?","Io. E tu cuci la bocca a quello?","Su ordinazione."],
  [14,38,"Ho sognato il nonno. Faceva il morto.","Male. Gliel'avevo detto."],
  [9,37,"Sento un'energia scura.","Sono io, cara. Passami il pane."],
  [1,19,"Da noi, sei mesi di neve.","Da noi, sei mesi di turisti.","Vinci tu."],
  [4,26,"Zia, mi presti venti euro?","Te li ho prestati nel 2009."],
  [33,6,"C'è una multa per lei.","Qui non c'è nessuno.","Le sto passando l'olio."],
  [7,23,"Prendi il bis.","Grazie, sono sazia.","Non era una domanda."],
  [34,5,"Ve ne canto una?","Sì. Fuori, però."],
  [37,31,"Che bel ristorante. Dura?","Fuori."],
  [29,17,"Hai qualcosa da confessare?","La 'nduja nel tiramisù.","Quella non si assolve."]
];
const DUO=[["Quanti anni fai, quest'anno?","Gli stessi dell'anno scorso."],["Ci vediamo troppo poco.","Funziona proprio per quello."],["Al mio funerale ci vieni?","Se non piove."],["Ti ricordi del mio compleanno?","Cerco di no."],["Chi l'ha invitato, quello?","È tuo cugino.","Non ha risposto."],["Mi passi l'acqua?","È vino.","Mi passi l'acqua?"],["Hai messo su peso.","E tu hai messo giù i capelli."],["Ti trovo in forma.","Quale forma?"],["Hai cucinato tu?","Sì.","Ah. E chi altro lo sa?"],["Il tuo pacco è leggero.","Anche il tuo regalo di nozze lo era."]];
async function scenetta(){
  const at=w=>G.boxes.findIndex(b=>b.who===w), used=store.get("l.duet",[]), c=DUET.map((d,k)=>[d,k]).filter(([d,k])=>at(d[0])>=0&&at(d[1])>=0&&!used.includes(k)); let d;
  if(c.length&&chance(.8)){ const [x,k]=pick(c); store.set("l.duet",[...used,k].slice(-20)); d=[at(x[0]),at(x[1]),...x.slice(2)]; }
  else{ const g=store.get("l.duo",[]), k=pick(DUO.map((_,k)=>k).filter(k=>!g.includes(k))); store.set("l.duo",[...g,k].slice(-6)); d=[...shuffle(G.boxes.map((_,i)=>i)).slice(0,2),...DUO[k]]; }
  G.scena=true; G.log.push("scena"); const [i,j,...L_]=d, n=[i,j].map(k=>KIN[G.boxes[k].who].n); phone(false); show(`${n[0]} e ${n[1]} si parlano.`,{hint:"In diretta dal tavolo. Clicca qui per saltare."}); [i,j].forEach(k=>person_(k).classList.add("star"));
  for(const [k,t] of L_.entries()){ const w=k%2?j:i, ms=1300+t.length*42; mood(w,"x-m",ms); bubble(w,t,ms); await sleep(ms+150); }
  [i,j].forEach(k=>person_(k).classList.remove("star"));
  const o=[i,j].filter(k=>k!==G.mine&&!G.boxes[k].open&&!G.boxes[k].peek); if(o.length&&!G.mode.blind&&chance(.35)){ const b=G.boxes[pick(o)]; b.peek=peekOf(b); draw(); sfx.low(); show(`Mentre discutono, si vede dentro ${b.name}: ${b.peek}.`,{who:"smug"}); await sleep(2100); }
}
TROPHIES.push(["Cocco di famiglia","Fatti voler bene da tre parenti",()=>Object.values(ricordi()).filter(m=>m.v>=2).length>=3],["Persona non gradita","Fatti detestare da due parenti",()=>Object.values(ricordi()).filter(m=>m.v<=-2).length>=2]);
