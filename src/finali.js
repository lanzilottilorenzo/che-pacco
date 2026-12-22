/* ===== Filmati a tema e finali ===== */
const VELO=P("M-30 -26C-44 10 -50 60 -56 104L-30 104C-34 50 -30 4 -22 -20ZM30 -26C44 10 50 60 56 104L30 104C34 50 30 4 22 -20Z","#fff",'opacity=".75"')+seq(7,i=>C(-24+i*8,-30-Math.sin((i+.5)/7*3.14)*8,5,i%2?"#f3b3bb":"#fffaf0"));
const SOLDI=n=>seq(n,i=>`<g class="bill" style="--x:${(i*137)%1040}px;--d:${-(i*.41%4).toFixed(2)}s;--t:${2.6+(i%5)*.4}s">${MAZZETTA}</g>`);
const FILM2={
  async natale(F){
    F.bg(BG.fuori({neve:1})); F.cap("La mattina di Natale."); const door=F.clip(880), zio=F.add(person({...PACO,hat:"santa"}),985,117,.66); F.add(`<rect x="-42" y="0" width="84" height="44" fill="${slope("#a4452e")}"/><rect x="-50" y="-10" width="100" height="16" rx="3" fill="${slope("#8a3826")}"/>${P("M-50 -10C-28 -22 28 -22 50 -10Z","#fff")}`,985,146); const a=F.act(some(1)[0],120,545,1,true,door); a.walk(IN); await F.wait(600); a.say("Buon Natale!"); await F.wait(1300);
    zio.mood("x-s"); await zio.say("Aiuto! Mi sono incastrato!"); const n=F.act(NANDO,-70,552,1.08); await n.walk([[400,552]],1.2); n.mood("x-m"); await n.say("Zio, la porta era aperta."); zio.mood("x-a"); await zio.say("Volevo farvi una sorpresa!");
  },
  async mare(F){
    F.bg(beach(1040,585,330,true)+`<rect y="350" width="1040" height="240" fill="#e9cf97"/>`); F.cap("Ferragosto, ore 13. Quaranta gradi all'ombra."); const who=some(3), ppl=who.map((o,i)=>F.add(person(o),500+i*180,335,1.35)); F.add(`<rect y="455" width="1040" height="140" fill="#e9cf97"/>`,0,0); const pk=who.map((o,i)=>F.add(`<g class="in">${parcel(o.k,"",o.k)}</g>`,500+i*180,520,1.25)); await F.wait(600); await ppl[0].say("I pacchi stanno bene all'ombra.");
    const w=F.add(`<g class="float">${P("M-60 0C60 -46 200 -10 340 -34C480 -56 640 -6 780 -32C900 -52 1020 -14 1160 -28L1160 300L-60 300Z",slope("#3f9fc4"),'opacity=".88"')}${S("M-60 0C60 -46 200 -10 340 -34C480 -56 640 -6 780 -32C900 -52 1020 -14 1160 -28","#fff",12)}</g>`,-20,660); tone(110,0,1.2,"triangle",.14); ppl.forEach(p=>p.mood("x-s")); await w.to({y:455},850,"ease-out"); pk[2].to({x:1190,y:480,r:24},1300,"ease-in"); await F.wait(350); w.to({y:680},1100,"ease-in"); await ppl[2].say("Il mio pacco va in Grecia!");
    const n=F.act(NANDO,-80,575,1.15); n.mood("x-h"); n.walk([[1150,575]],2); await F.wait(900); await n.say("Lo prendo io!",1200); await F.wait(500); F.cap("Lo ha ripreso. Bagnato, ma chiuso."); await F.wait(1100);
  },
  async nozze(F){
    F.bg(garden(1040,585,390,true)); F.cap("Finalmente si sposano."); const [a,b]=some(2,[15]), n=F.act(NANDO,520,500,1.05); const s1=F.act({...a,hat:"none",over:(a.over||"")+VELO},310,565,1.2), s2=F.act(b,715,565,1.2), g=F.act(KIN[15],930,570,1.15); await F.wait(600);
    await n.say("Vuoi tu prendere questo pacco?"); s1.mood("x-m"); await s1.say("Dipende da cosa c'è dentro."); n.mood("x-h"); n.say("Mi basta. Lanciate!",1200); const p=F.add(`<g class="in">${parcel(5,"",b.k)}</g>`,715,300,.95); s2.mood("x-h"); sfx.tap(); await p.to({x:815,y:110,r:160},520,"ease-out"); await p.to({x:930,y:282,r:360},480,"ease-in"); sfx.win(); g.mood("x-h"); s1.mood("x-h"); await g.say("Mio! È mio!",1500);
  },
  async festa(F){
    F.bg(room(LAYOUT.wide,true)+PAV); F.cap(`${eur(G.result)}. Li sentono festeggiare fino in piazza.`); const ppl=some(4).map((o,i)=>F.act(o,[130,310,730,910][i],545,1.1)), n=F.act(NANDO,520,565,1.35); [...ppl,n].forEach((p,i)=>{ p.mood("x-h"); p.n.style.setProperty("--jd",(-i*.13)+"s"); p.cls("hopper"); }); F.add(SOLDI(16),0,-40); sfx.win(); await F.wait(600); await n.say("Ce l'hai fatta!",1700); await ppl[3].say("Offri tu il caffè, vero?",1500);
  },
  async beffa(F){
    F.bg(BG.salotto()); F.cap("Intanto lo zio apre il pacco che gli hai venduto."); F.add(POLTRONA,400,370,1.3); const z=F.add(person(PACO),400,280,1.6); F.add(BRACCIOLI,400,370,1.3); const b=F.add(`<g class="pk"><g class="in">${parcel(G.mine,"",G.boxes[G.mine].who)}</g></g>`,770,485,2); await F.wait(900); b.n.querySelector(".pk").setAttribute("class","pk open hi just"); b.n.querySelector(".amt").textContent=eur(G.boxes[G.mine].prize.value); sfx.win(); z.mood("x-h"); z.cls("laugh"); F.add(SOLDI(10),0,-40); await z.say("E io che l'ho pagato così poco!",2000); await z.say("Chiamatemi quando volete!",1500);
  },
  async furbo(F){
    F.bg(BG.salotto()); F.cap("Intanto lo zio apre il pacco che gli hai venduto."); F.add(POLTRONA,400,370,1.3); const z=F.add(person(PACO),400,280,1.6); F.add(BRACCIOLI,400,370,1.3); const b=F.add(`<g class="pk"><g class="in">${parcel(G.mine,"",G.boxes[G.mine].who)}</g></g>`,770,485,2); await F.wait(900); const v=eur(G.boxes[G.mine].prize.value); b.n.querySelector(".pk").setAttribute("class","pk open lo just"); b.n.querySelector(".amt").textContent=v; sfx.high(); z.mood("x-s"); await F.wait(700); await z.say(`${v}?`,1100); z.mood("x-a"); F.cap(`E tu sei a casa con ${eur(G.result)}.`); await z.say("Questa me la segno sul calendario.",1800);
  },
  async consola(F){
    F.bg(BG.cucina()); F.cap("Dopo la partita, in cucina."); const no=F.add(person(KIN[15]),1120,300,1.5), n=F.add(person(NANDO),400,310,1.6); F.add(BG.bancone(),0,0); n.mood("x-s"); await F.wait(500); await n.say("Potevamo fare tutto meglio."); no.walk([[680]]); const d=F.add(`${E(0,4,60,10,"url(#shadow)")}${E(0,-4,58,13,ball("#fffaf0"))}${P("M-36 -8C-30 -34 30 -34 36 -8Z",ball("#e8b04a"))}${S("M-20 -16C-8 -26 8 -12 22 -20M-24 -10C-6 -18 10 -6 26 -12","#c9401f",5)}`,1120,424,1.3); await d.to({x:400},1500,"cubic-bezier(.2,.6,.3,1)"); await no.say("Mangia, che passa.",1300); n.mood("x-h"); F.cap("E la nonna mette 100 € nel salvadanaio."); await n.say("Ne facciamo un'altra?",1500);
  },
  async saluti(F){
    F.bg(BG.fuori({sera:1})); F.cap("Finito il pranzo, si torna a casa. Con gli avanzi."); const nonna=F.act(KIN[15],965,532,.95), door=F.clip(880), t=shuffle(["Non ci entra più niente!","Ci vediamo domenica!","Io porto via il dolce."]); for(const [i,o] of some(2,[15]).entries()){ const a=F.act(o,975,481,.93,true,door); a.walk(OUT); await F.wait(1500); a.say(t[i]); await F.wait(700); } nonna.mood("x-m"); await nonna.say("Hai mangiato pochissimo!",1700);
  }
};
function endingFor(won,how){
  const had=G.boxes[G.mine].prize.value, sold=how.startsWith("vendendo");
  if(won>=100000) return "festa"; if(sold&&had>=20000&&had>=won*2) return "beffa"; if(sold&&won>=5000&&had<=won/5) return "furbo"; if(won<1000) return "consola"; return chance(.5)?"saluti":null;
}
