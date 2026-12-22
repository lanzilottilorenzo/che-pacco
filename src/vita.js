/* ===== Zio Paco si ricorda di te ===== */
Object.assign(T,{
  mFurbo:["L'altra volta ti ho dato {w} per un pacco da {h}. Lo scontrino l'ho appeso in bagno.","Ancora tu. {w} per {h}: la zia non mi parla più. Oggi si cambia musica.","Ti ricordi il pacco da {h}? Io sì. Tutte le notti.","Prima di cominciare: oggi il pacco lo voglio annusare."],
  mBeffa:["Che bello risentirti! Con il tuo pacco da {h} ho rifatto il tetto.","L'ultima volta mi hai lasciato {h} per {w}. Ti voglio bene, sai?","Ho brindato alla tua salute: {h}, pagati {w}. Facciamo il bis?","La zia ti saluta. Dal mare. Con i tuoi {h}."],
  mTesta:["L'altra volta mi hai detto di no {r} volte. Le ho contate.","Di nuovo tu. Con tutti quei no potresti fare lo sportello delle poste.","Te lo dico subito: se oggi dici no, lo prendo come un fatto personale."],
  mPresto:["L'ultima volta hai venduto subito. Che bel carattere.","Con te si lavora bene: due parole e firmi. Oggi parto piano.","So che hai fretta di vendere. Io, di comprare, no."],
  mInsulto:["L'altra volta hai chiesto una cifra da denuncia. L'avvocato ride ancora.","Le cifre, oggi, le diciamo con rispetto. Siamo d'accordo?"],
  mTieni:["Hai preferito il pacco a me, e hai preso {w}. Ci ho pensato spesso.","L'altra volta niente affari, e {w} a casa. Oggi mi ascolti?","Ti sei tenuto stretto quel pacco da {h}. Io offrivo con il cuore."],
  mTanto:["Siamo a {n} partite. Con mio cognato non ho parlato tanto in tutta la vita.","{n} partite insieme. Mia moglie comincia a sospettare."],
  mAssenza:["Quanto tempo! Pensavo al peggio. Avevo già diviso i tuoi pacchi.","Sei sparito per giorni. Stavo per mandare i fiori."],
  mAncora:["Un altro no. Li colleziono.","No, di nuovo. Lo dici anche al dottore?","Sulla mia lapide scriverò: morto di no.","Va bene. Tanto ormai ti conosco."]
});
const PM=()=>({n:0,deals:0,fooled:0,robbed:0,ref:1.5,sell:.5,mood:0,last:null,t:0,...store.get("paco",{})});
const pacoOn=()=>!G.mode.names&&!G.mode.party&&!G.mode.seed;
function pacoTune(){ // offeso offre meno e si arrabbia prima; con chi vende subito parte basso, con chi rifiuta sempre alza
  if(!pacoOn()) return; const p=PM(), z=G.zio; if(!p.n) return;
  z.gen=clamp(z.gen*(1-p.mood*.05)*(p.n>2&&p.sell>.75?.94:1)*(p.n>2&&p.ref>3.5?1.06:1),.6,1.38); z.temper=clamp(z.temper+p.mood*.08,.03,.7);
}
function pacoGreets(){
  const p=PM(); if(G.greeted||!pacoOn()||!p.n) return null; G.greeted=true; const l=p.last, v={w:eur(l?.w||0),h:eur(l?.h||0),r:l?.r||0,n:p.n};
  if(p.t&&Date.now()-p.t>5*864e5) return [line("mAssenza",v),"smug"]; if(p.n%10===0) return [line("mTanto",v),"happy"]; if(!l||!chance(.85)) return null;
  return [line(l.k,v),{mFurbo:"angry",mBeffa:"happy",mTesta:"angry",mPresto:"happy",mInsulto:"angry"}[l.k]||"smug"];
}
function pacoLearns(won,how){
  if(!pacoOn()) return; const p=PM(), sold=how.startsWith("vendendo"), had=G.boxes[G.mine].prize.value, f=sold&&won>=1000&&had<=won/5, b=sold&&had>=10000&&had>=won*2, ins=G.log.includes("insult");
  p.n++; p.deals+=sold; p.fooled+=f; p.robbed+=b; p.ref=p.ref*.7+G.refused*.3; p.sell=p.sell*.7+(sold?.3:0); p.mood=clamp(p.mood*.6+(f?1.3:b?-1.2:0)+(ins?.6:0),-2,2); p.t=Date.now();
  p.last={k:f?"mFurbo":b?"mBeffa":ins?"mInsulto":G.refused>3?"mTesta":sold&&G.soldAt>=11?"mPresto":sold?null:"mTieni",w:won,h:had,r:G.refused}; if(!p.last.k) p.last=null; store.set("paco",p);
}
function pacoSays(){ const p=PM(); if(!p.n) return "Non ti conosce ancora. Aspetta la prima telefonata.";
  return p.mood>1?"È offeso a morte. Offre meno e perde subito la pazienza.":p.mood>.4?"Ce l'ha con te. Tratta con prudenza.":p.mood<-1?"Ti adora: gli hai fatto fare un affare. È di buonumore, e un po' più generoso.":p.mood<-.4?"Ti ha in simpatia.":p.n>2&&p.sell>.75?"Sa che vendi facilmente, quindi parte basso.":p.n>2&&p.ref>3.5?"Sa che dici sempre di no. Alza le offerte, ma si lamenta.":"Ti sta studiando."; }

/* ===== Imprevisti a tavola: circa uno ogni tre o quattro partite ===== */
const lights=async()=>{ if(!G.dark) return; G.dark=false; $("scene").classList.remove("dark_"); draw(); sfx.low(); show("È tornata la luce.",{who:"happy"}); await sleep(1000); };
async function tradePacks(i,j){
  const A=G.boxes[i], B=G.boxes[j], a=pack_(i), b=pack_(j), t=a.style.transform; A.pw??=A.who; B.pw??=B.who; $("packs").append(a,b); a.getBoundingClientRect(); a.style.transform=b.style.transform; b.style.transform=t; sfx.tap(); await sleep(950);
  for(const k of ["name","prize","peek","told","pw"]) [A[k],B[k]]=[B[k],A[k]];
  for(const [e,x,n] of [[a,A,i],[b,B,j]]){ e.style.transition="none"; e.querySelector(".in").innerHTML=parcel(n,x.name,x.pw); } syncDefs(); draw(); a.getBoundingClientRect(); a.style.transition=b.style.transition="";
}
const peekOf=b=>b.prize.side==="low"?"spiccioli":b.prize.mystery?"sorpresa":"soldoni";
const GUAI={
  async luce(){ if(G.mode.blind) return false;
    sfx.high(); G.dark=true; $("scene").classList.add("dark_"); draw(); crowd("x-s",1500); show("È saltata la luce!",{hint:"Finché non torna, il tabellone resta spento.",who:"angry"}); bubble(pick(others()),pick(["Chi ha acceso il forno e la lavatrice?","La bolletta l'ho pagata. Mi pare.","Nessuno tocchi i pacchi. Vi sento."]),2600); await buttons([["Avanti, al buio",1,true]]); },
  async lite(){ const c=shuffle(others().filter(i=>!G.boxes[i].told&&!G.boxes[i].peek)); if(c.length<2) return false; const [i,j]=c, [x,y]=[i,j].map(k=>KIN[G.boxes[k].who].n), [p,q]=pick([["Il tuo dolce sa di frigo!","Almeno il mio non ha mandato nessuno in ospedale!"],["Mi devi ancora duecento euro!","Te li lascio nel testamento!"],["Al mio matrimonio hai regalato un frullatore usato!","Infatti è durato più del marito!"],["Al funerale ridevi!","Avevano sbagliato la foto!"]]);
    show(`${x} e ${y} litigano.`,{who:"angry"}); mood(i,"x-a",3600); bubble(i,p,1900); await sleep(2000); mood(j,"x-a",3000); bubble(j,q,2100); await sleep(2200); await tradePacks(i,j); const k=pick([i,j]); G.boxes[k].peek=peekOf(G.boxes[k]); draw();
    show("Per ripicca si scambiano il pacco.",{hint:`Nella confusione si è visto dentro ${G.boxes[k].name}: ${G.boxes[k].peek}.`}); await buttons([["Buono a sapersi",1,true]]); },
  async nonna(){ if(!G.boxes.some(b=>isNonna(b.who))) return false; const i=pick(G.boxes.map((b,i)=>i).filter(i=>isNonna(G.boxes[i].who))), k=KIN[G.boxes[i].who].n, e=person_(i); e.classList.add("faint"); sfx.high(); crowd("x-s",1500); show(`${k} è svenuta!`,{hint:"L'emozione. O il limoncello.",who:"angry"}); await sleep(2300);
    await ring(true); const q=price(), o=Math.min(Math.max(2,Math.floor(topValue()*.97)),human(q.amount*1.3)); G.lastEV=q.ev; G.offers.push(o); face("angry"); show("Oddio, la nonna! Prendi questi e chiama un dottore.",{big:eur(o),hint:"Offre più del solito, ma si decide subito."});
    const a=await buttons([["Accetto",1,true],["Prima la partita",0]]); e.classList.remove("faint"); if(a) return o; G.refused++; G.bigNo=Math.max(G.bigNo||0,o); phone(false); mood(i,"x-m",3000); bubble(i,pick(["Quanto ha offerto?","Ero sveglia. Volevo sentire la cifra.","Peccato, recitavo bene."]),2600); show(`${k} si è ripresa. Stranamente in fretta.`,{who:"smug"}); await sleep(2400); },
  async gomito(){ const [i,j]=shuffle(others()), n=KIN[G.boxes[j].who].n; show(`${n} si allunga per prendere il pane…`); mood(j,"x-m",1500); await sleep(1700); sfx.high(); bubble(i,"Il mio pacco!",1500); show("…e con il gomito ne apre uno.",{who:"angry"}); await sleep(1300); G.auto=true; await openBox(i); G.auto=false; bubble(j,pick(["Tanto era da aprire.","Il pane, almeno, è salvo.","Chi l'ha messo lì?"]),2200); show("Questo non conta tra quelli chiesti dallo zio."); await sleep(1700); },
  async finanza(){ const c=closed().filter(b=>!b.prize.mystery&&b.prize.value>=10000).sort((a,b)=>b.prize.value-a.prize.value)[0]; if(!c) return false; const p=c.prize, v=p.value, set=k=>{ p.value=Math.round(v*k); p.changed=true; draw(); }, T_=x=>G.mode.blind?"Il premio più alto è calato.":x;
    sfx.ring(); show("Suonano alla porta. È la Finanza: «Bei pacchi. Dichiarati?»",{who:"angry",hint:G.mode.blind?"Se paghi, il premio più alto perde il 20%. Con le lasagne può andare bene, o costarti il 40%.":`Se paghi, il premio da ${eur(v)} perde il 20%. Con le lasagne può andare bene, o costarti il 40%.`});
    if(!await buttons([["Offri le lasagne",1,true],["Paga",0]])){ set(.8); sfx.high(); show(T_(`${eur(v)} diventano ${eur(p.value)}.`),{hint:"In cambio, una ricevuta bellissima."}); }
    else { show("Assaggiano…"); await sleep(1500); if(chance(.55)){ sfx.win(); show("Fanno il bis, salutano e se ne vanno. Nessuno ha visto niente.",{who:"happy"}); } else { set(.6); sfx.high(); show(T_(`Manca il sale. ${eur(v)} diventano ${eur(p.value)}.`),{who:"angry",hint:"E si sono portati via la teglia."}); } }
    await sleep(2300); }
};
async function mishap(){
  const last=store.get("impLast",[]); G.imp=0; store.set("impGap",0);
  for(const k of shuffle(Object.keys(GUAI).filter(k=>!last.includes(k)))){ const r=await GUAI[k](); if(r===false) continue; store.set("impLast",[...last,k].slice(-2)); store.set("impSeen",[...new Set([...store.get("impSeen",[]),k])]); G.log.push("imp:"+k); return r??null; }
  return null;
}
TROPHIES.push(["Nemico giurato","Frega Zio Paco dieci volte",()=>PM().fooled>=10],["Cliente affezionato","Fatti fregare da Zio Paco cinque volte",()=>PM().robbed>=5],["Sopravvissuto","Vivi tutti gli imprevisti a tavola",()=>store.get("impSeen",[]).length>=5],["Confidente","Ascolta dieci segreti",()=>nSegreti()>=10],["Il nonno sta bene","Scopri la verità su Nonno Ettore",()=>!!store.get("verita",0)],["Archivio di famiglia","Ascolta tutti i 120 segreti",()=>nSegreti()>=120],["Tavolata","Incontra tutti i quaranta parenti",()=>store.get("seen",[]).length>=40]);

/* ===== Cartolina da mandare agli amici ===== */
const TIRA={
  alto:["Da oggi mi date tutti del lei.","Il caffè, da oggi, lo offrite voi.","Parenti mai sentiti mi hanno già chiamato."],
  furbo:["Zio Paco non mangia da allora.","Lo zio ha chiesto il rimborso. Al pacco.","Chi vende così, vende anche il cognato."],
  beffa:["Lo zio ringrazia e saluta dal terrazzo nuovo.","Sì, ho venduto. No, non ne voglio parlare.","Accettiamo condoglianze e bonifici."],
  poco:["Non fiori, ma opere di bene.","Ci pago il parcheggio. Mezz'ora.","La nonna ha detto: l'importante è mangiare."],
  medio:["Si poteva fare peggio. Voi, per esempio.","Abbastanza per vantarsi, poco per sparire.","Il commercialista ha fatto sì con la testa."]
};
const wrap_=(t,n)=>t.split(" ").reduce((a,w)=>{ const l=a[a.length-1]; (l+" "+w).trim().length<=n?a[a.length-1]=(l+" "+w).trim():a.push(w); return a; },[""]);
function cardSVG(won,how){
  const b=G.boxes[G.mine], had=b.prize.value, sold=how.startsWith("vendendo"), day=!!G.mode.seed, k=won>=100000?"alto":sold&&won>=1000&&had<=won/5?"furbo":sold&&had>=10000&&had>=won*2?"beffa":won<5000?"poco":"medio", kin=KIN[b.who], good=k==="alto"||k==="furbo"||k==="medio", disp=`style="font-family:'Cooper Black','Rockwell Extra Bold',Rockwell,'Roboto Slab',Georgia,serif"`, txt=(x,y,s,c,t,e="")=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${e}>${t}</text>`;
  const WL=WALLS[look("wall")]||["#3a7566","#437f6f"], cl=clothOf(), lines=wrap_(TIRA[k][(won+had+b.who)%3],34), note=day?"Sfida del giorno "+G.mode.seed.slice(8).split("-").reverse().join("/"):sold?`Ho venduto un pacco da ${eur(had)}`:how.includes("Piatto")?"con il Piatto Fortunato":`${b.name}, il pacco di ${kin.n}`;
  const body=`<rect width="1080" height="1080" fill="${WL[0]}"/>${seq(14,i=>`<rect x="${i*80}" width="40" height="1080" fill="${WL[1]}"/>`)}<rect width="1080" height="1080" fill="url(#lamp)"/>
    <g transform="translate(230 715) scale(2.75)" class="${good?"x-h":"x-s"}">${person(kin)}</g><g transform="translate(850 715) scale(2.75)" class="${good?"x-h":"x-s"}">${person(NANDO)}</g>
    <rect y="905" width="1080" height="175" fill="${cl[0]}"/>${seq(11,i=>`<rect x="${i*100}" y="905" width="50" height="175" fill="${cl[1]}" opacity=".55"/>`)}<rect y="905" width="1080" height="9" fill="#fff" opacity=".7"/>
    <g transform="translate(540 ${944-(lines.length-1)*44}) scale(3.1)" class="pk ${day?"":"open "+(b.prize.side==="high"||had>=10000?"hi":"lo")}">${parcel(G.mine,day?"?":b.name,b.pw??b.who)}</g>
    <g transform="rotate(-1.5 540 340)"><rect x="150" y="212" width="780" height="288" rx="26" fill="#1c0b0b" opacity=".35" transform="translate(6 12)"/><rect x="150" y="212" width="780" height="288" rx="26" fill="#fffaf0"/><rect x="164" y="226" width="752" height="260" rx="18" fill="none" stroke="#d9442c" stroke-width="4" stroke-dasharray="16 10"/>${txt(540,288,40,"#2b1510","Ho vinto")}${txt(540,405,eur(won).length>9?112:128,"#c9351f",eur(won),disp)}${txt(540,458,note.length>38?27:32,"#75492f",note)}</g>
    ${[[5,"#8a570a"],[0,"#f7c93b"]].map(([d,c])=>txt(540,150+d,118,c,NAME,disp)).join("")}
    <rect x="60" y="${1012-lines.length*46}" width="960" height="${lines.length*46+34}" rx="18" fill="#2b1220" opacity=".93"/>${lines.map((t,i)=>txt(540,1012-(lines.length-1-i)*46+4,38,"#ffe9b8",t)).join("")}`;
  const hide=".sil,.arms,.lid,.eh,.mh,.ms,.mm,.peek,.opened,.gold,.dust,.leak,.vb,.vc,.ve,.va,.vo", css=`text{font-family:'Segoe UI',Roboto,Arial,sans-serif;font-weight:700;text-anchor:middle}${hide}{display:none}.x-h .eh,.x-h .mh,.x-h .arms,.x-s .ms{display:inline}.x-h .e0,.x-h .m0,.x-s .m0{display:none}.x-h .br{transform:translateY(-4px)}.open .shut{display:none}.open .opened,.open.hi .gold,.open.lo .dust{display:inline}.tagbg{fill:#fff6e2}.hi .tagbg{fill:#ffd646}.amt{fill:#2b1510}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080"><style>${css}</style><defs>${FIXED+DEFS}</defs>${body.replace('<text class="amt" x="0" y="-23" font-size="17"></text>',`<text class="amt" x="0" y="-23" font-size="17">${eur(had)}</text>`)}</svg>`;
}
async function cardBlob(won,how){
  const img=new Image(); await new Promise((r,j)=>{ img.onload=r; img.onerror=()=>j(new Error("cartolina")); img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(cardSVG(won,how)); });
  const c=document.createElement("canvas"); c.width=c.height=1080; c.getContext("2d").drawImage(img,0,0,1080,1080); return new Promise((r,j)=>c.toBlob(b=>b?r(b):j(new Error("cartolina")),"image/png"));
}
async function postcard(won,how){
  const d=$("card"), msg=$("cMsg"), q=s=>d.querySelector(s); let blob; try{ blob=await cardBlob(won,how); }catch{ toast("Questo browser non riesce a creare la cartolina."); return; }
  const url=URL.createObjectURL(blob), file=new File([blob],"che-pacco.png",{type:"image/png"}), can=!!navigator.canShare?.({files:[file]}); q("img").src=url; msg.textContent="Mandala agli amici."; $("cShare").hidden=!can; $("cCopy").hidden=!(navigator.clipboard?.write&&window.ClipboardItem);
  $("cShare").onclick=async()=>{ try{ await navigator.share({files:[file],text:`${NAME} Tu quanto fai?`}); }catch{} };
  $("cCopy").onclick=async()=>{ try{ await navigator.clipboard.write([new ClipboardItem({"image/png":blob})]); msg.textContent="Copiata. Incollala nella chat."; }catch{ msg.textContent="Il browser non permette di copiarla. Usa «Salva»."; } };
  $("cSave").onclick=()=>{ const a=document.createElement("a"); a.href=url; a.download="che-pacco.png"; a.click(); msg.textContent="Salvata tra i download."; };
  d.showModal(); await new Promise(r=>d.onclose=r); URL.revokeObjectURL(url);
}
