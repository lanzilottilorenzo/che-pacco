/* ===== L'amico al tuo fianco ===== */
const NANDO={n:"Nando",skin:"#e3ab82",hair:"#7a4526",style:"curls",beard:"stubble",glasses:"round",gcol:"#5a3420",wear:"suit",top:"#c78a1f",pocket:"#2f6b5e",eye:"#4b7a4a",j:.8,bw:48};
const DREAMS=[["Un viaggio lontano","il viaggio",8000],["Una macchina nuova","la macchina",22000],["Rifare la cucina","la cucina",15000],["Una casa tutta mia","la casa",150000],["Una festa enorme","la festa",5000],["Smettere di lavorare","la pensione anticipata",250000],["Una barca","la barca",60000],["Un motorino","il motorino",3000]];
const nando=m=>$("nando").setAttribute("class",MOOD[m]||"");
function palOffer(o,ev){
  if(G.mode.names) return "";
  if(G.dream&&chance(.3)) return o>=G.dream[2]?`Con questi soldi ${G.dream[1]} si fa. Te lo dico e basta.`:`Per ${G.dream[1]} ancora non basta, eh.`;
  return line(o>ev*.85?"palGood":o>ev*.5?"palMid":"palLow");
}
function palBefore(tier){
  const big=closed().filter(b=>!b.prize.mystery&&b.prize.value>=100000).length;
  if(G.dream&&chance(.14)) return `Pensa ${G.dream[1].replace(/^la /,"alla ").replace(/^il /,"al ")}. Anzi no, pensa a respirare.`;
  if(tier===3) return line("palMine"); if(!G.mode.blind&&big&&chance(.5)) return line("palBig",{v:eur(Math.max(...closed().filter(b=>!b.prize.mystery).map(b=>b.prize.value)))});
  return line(tier===2?"palLate":"palOpen");
}

/* ===== Ritmo ===== */
let ritmo=store.get("ritmo",0);
const RITMI=["suspense","normale","veloce"];
const dramatic=()=>!!speed&&!G.mode.timer&&ritmo<2;
const heart=(g=1)=>{ tone(58,0,.16,"sine",.32*g); tone(48,.17,.2,"sine",.24*g); };

/* ===== Apertura al centro della scena ===== */
async function spotlight(i,commit,mine){
  const b=G.boxes[i], kin=KIN[b.who], left=closed().length, tier=mine?3:left>12?0:left>6?1:2, f=ritmo?.55:1, w=(...v)=>sleep(v[tier]*f/ (RIT[ritmo]||1));
  const box=$("spot");
  $("spotArt").innerHTML=`<g transform="translate(260 104) scale(1.12)"><g class="who">${person(kin)}</g></g><g transform="translate(62 262) scale(1)"><g class="pal">${person(NANDO)}</g></g><g transform="translate(260 334) scale(2.15)"><g class="pk big"><g class="in">${parcel(i,b.name,b.who)}</g></g></g>`;
  syncDefs(); const q=s=>$("spotArt").querySelector(s), pk=q(".pk"), who=q(".who"), pal=q(".pal"), amt=q(".amt"), cls=(...c)=>pk.setAttribute("class","pk big "+c.join(" "));
  const say=t=>{ $("spotSay").textContent=t; $("spotSay").classList.toggle("on",!!t); };
  $("spotText").textContent=mine?`${b.name}, il tuo pacco`:`${kin.n} apre ${b.name}`; say(""); box.className=""; box.hidden=false; sfx.tap();
  await w(700,750,850,1000); say(palBefore(tier)); if(chance(.5)) who.setAttribute("class","who x-m");
  heart(); await w(1300,1500,1900,2400);
  cls("untie"); tone(300,0,.12,"triangle",.07); tone(420,.08,.12,"triangle",.07); await w(700,750,850,950);
  const beats=[2,3,4,6][tier]; cls("untie","tremble"); who.setAttribute("class","who");
  for(let k=0;k<beats;k++){ heart(1+k*.12); await w(...[0,0,0,0].map(()=>Math.max(330,520-k*40))); }
  if(chance([0,.16,.3,.5][tier])){ cls("untie","half"); tone(200,0,.3,"triangle",.09); say(line("palFake")); await w(900,900,1000,1200); cls("untie","tremble"); heart(1.4); await w(700,700,800,1000); }
  say(""); cls("untie","half"); tone(200,0,.3,"triangle",.09); await w(500,550,600,700);
  for(let k=0;k<[1,1,2,3][tier];k++){ heart(1.5+k*.15); await w(650,700,700,750); }
  commit(); const hi=b.shown.hi; amt.textContent=b.shown.text; cls("open","just",hi?"hi":"lo"); 
  const bad=mine?b.prize.value<1000:hi&&!b.prize.mystery; who.setAttribute("class","who "+(bad?"x-s":"x-h")); pal.setAttribute("class","pal "+(bad?"x-s":"x-h")); box.className=bad?"bad":"good";
  bad?sfx.high():sfx.low(); if(b.prize.mystery&&!mine) say("E questo cos'è?"); else say(mine?"":line(bad?"palBad":"palYes"));
  await w(1500,1600,1900,2200); box.classList.add("out"); await sleep(260); box.hidden=true;
}

/* ===== Filmati prima della partita ===== */
const FW=1040, FH=585;
function full(o,carry){ // figura intera: la testa è in (0,0), i piedi a circa 190
  const pants=o.pants||["#39343f","#4a3a30","#2f3d4c"][o.n.length%3], bw=o.bw||(o.f?42:47), leg=s=>`<g class="leg ${s<0?"l":"r"}">${S(`M${s*15} 104L${s*15} 174`,o.f?o.skin:pants,o.f?10:19)}${E(s*18,181,13,7,ball("#2b1a16"))}</g>`;
  const arm=s=>carry?S(`M${s*(bw-6)} 68L${s*(bw+3)} 98L${s*35} 118`,dark(o.top,.12),13)+C(s*35,120,7.5,skinG(o.skin)):`<g class="side ${s<0?"l":"r"}">${S(`M${s*(bw-7)} 68L${s*(bw+5)} 98L${s*(bw+3)} 122`,dark(o.top,.12),13)}${C(s*(bw+3),129,7.5,skinG(o.skin))}</g>`;
  return `<g class="fig">${E(0,187,46,8,"url(#shadow)")}<g class="legs">${both(leg)}${o.f?P(`M-36 92L36 92L49 154C16 164 -16 164 -49 154Z`,slope(o.top)):P("M-35 92L35 92L31 124L-31 124Z",slope(pants))}</g>${person(o)}${carry?`<g transform="translate(0 140) scale(.82)" class="held"><g class="in">${parcel(o.k??3,"",o.k??3)}</g></g>`:""}${both(arm)}</g>`;
}
KIN.forEach((k,i)=>k.k=i);
const BG={
  fuori:()=>`<rect width="1040" height="585" fill="url(#day)"/>${C(180,120,46,"#fff3c4")}${E(260,90,70,18,"#fff",'opacity=".75"')}${E(310,78,50,20,"#fff",'opacity=".75"')}${E(620,70,80,16,"#fff",'opacity=".6"')}
    ${P("M0 360C140 270 280 280 420 340C560 270 700 290 1040 330L1040 585L0 585Z",slope("#7ba45a"))}${P("M0 420C200 370 420 390 1040 400L1040 585L0 585Z",slope("#8fb663"))}
    ${P("M-20 520C250 470 520 470 760 478L1040 478L1040 585L-20 585Z",slope("#d9b98a"))}
    ${[70,150,560].map((x,i)=>P(`M${x} 400C${x-26} 330 ${x-10} 250 ${x} 200C${x+10} 250 ${x+26} 330 ${x} 400Z`,ball("#3d6b3f"))+`<rect x="${x-3}" y="396" width="6" height="24" fill="#5d3720"/>`).join("")}
    <rect x="690" y="150" width="350" height="336" fill="${slope("#eec48d")}"/>${P("M660 160L865 60L1080 160L1080 176L660 176Z",slope("#b8492e"))}${seq(8,i=>{ const x=715+i*42; return S(`M${x} 172L${x} ${(x<865?160-(x-660)*.488:60+(x-865)*.465)+6}`,"#8f3420",2,'opacity=".35"'); })}
    ${[730,960].map(x=>`<rect x="${x}" y="220" width="62" height="78" rx="3" fill="#6b4027"/><rect x="${x+6}" y="226" width="50" height="66" fill="#ffd98a"/><rect x="${x-18}" y="216" width="20" height="86" fill="${slope("#2f6b5e")}"/><rect x="${x+60}" y="216" width="20" height="86" fill="${slope("#2f6b5e")}"/><rect x="${x-6}" y="298" width="74" height="16" rx="3" fill="${slope("#a4552f")}"/>${seq(5,i=>C(x+4+i*14,296,8,i%2?"#d9442c":"#e8627a")+C(x+10+i*13,302,6,"#4d8a45"))}`).join("")}
    <rect x="828" y="256" width="104" height="230" rx="50" fill="#8a5230"/><rect x="838" y="266" width="84" height="220" rx="42" fill="#3a1f18"/><rect x="838" y="266" width="84" height="220" rx="42" fill="url(#glow)" opacity=".7"/>`,
  cucina:()=>`<rect width="1040" height="585" fill="#f0d9ac"/>${seq(7,r=>seq(18,c=>`<rect x="${c*60-20+(r%2)*30}" y="${r*46}" width="57" height="43" rx="3" fill="${(r+c)%5===0?"#8fb9c4":"#fbf0d8"}"/>`))}<rect width="1040" height="585" fill="url(#lamp)" opacity=".7"/>
    <rect x="90" y="60" width="170" height="150" rx="5" fill="${slope("#8f5a36")}"/><rect x="101" y="71" width="148" height="128" fill="url(#day)"/>${S("M175 71L175 199M101 135L249 135","#8f5a36",7)}${P("M84 56C130 90 120 130 96 160L84 160ZM266 56C220 90 230 130 254 160L266 160Z",slope("#d9442c"))}
    <rect x="620" y="96" width="330" height="12" rx="3" fill="${slope("#8f5a36")}"/>${[650,700,750,800,850,905].map((x,i)=>i%2?P(`M${x-17} 96L${x-20} 58L${x+20} 58L${x+17} 96Z`,ball(["#b8402c","#e8a13a","#4d8a45"][i%3]))+`<rect x="${x-21}" y="52" width="42" height="8" rx="3" fill="#6b4027"/>`:S(`M${x} 108L${x} 140`,"#6b4027",3)+E(x,158,17,20,ball(["#c98f5b","#8d9aa5","#c4552f"][i%3]))).join("")}
    ${seq(4,i=>S(`M${330+i*26} 0L${334+i*26} ${60+i*9}`,"#c9b98a",3)+seq(5,k=>E(332+i*26+(k%2?7:-7),24+k*11+i*5,8,7,ball("#f3ead6"))))}`,
  bancone:()=>`<rect x="0" y="430" width="1040" height="155" fill="${slope("#8f5a36")}"/><rect x="-5" y="414" width="1050" height="26" rx="4" fill="${slope("#f3e4c8")}"/>${seq(6,i=>`<rect x="${20+i*172}" y="456" width="150" height="120" rx="6" fill="none" stroke="#5d3720" stroke-width="4"/>`+C(95+i*172,478,6,"#e0b040"))}`,
  strada:()=>`<rect width="1040" height="585" fill="url(#day)"/>${C(840,110,44,"#fff3c4")}<g class="scroll slow">${seq(3,i=>`<g transform="translate(${i*1040} 0)">${P("M0 330C130 210 260 240 380 310C520 200 640 230 760 310C860 250 960 270 1040 330L1040 470L0 470Z",slope("#8aa7a0"))}</g>`)}</g><g class="scroll">${seq(3,i=>`<g transform="translate(${i*1040} 0)">${P("M0 410C180 350 330 370 520 400C700 350 880 370 1040 410L1040 585L0 585Z",slope("#86ad5c"))}${[90,330,620,880].map((x,k)=>k%2?P(`M${x} 420C${x-24} 350 ${x-9} 290 ${x} 250C${x+9} 290 ${x+24} 350 ${x} 420Z`,ball("#3d6b3f")):C(x,372,34,ball("#5a8a45"))+`<rect x="${x-5}" y="398" width="10" height="34" fill="#5d3720"/>`).join("")}</g>`)}</g><rect y="440" width="1040" height="145" fill="#5b5560"/><rect y="436" width="1040" height="8" fill="#d9d0c0"/><g class="scroll fast">${seq(24,i=>`<rect x="${i*130}" y="512" width="70" height="9" rx="3" fill="#fff2d8"/>`)}</g>`,
  salotto:()=>`<rect width="1040" height="585" fill="#5c2f3f"/>${seq(20,i=>`<rect x="${i*52}" width="26" height="430" fill="#663648"/>`)}<rect y="430" width="1040" height="155" fill="${slope("#7a4a2c")}"/><rect y="420" width="1040" height="14" fill="#8f5a36"/>${E(520,515,430,52,"#a83a34")}${E(520,515,390,42,"none",'stroke="#f0c66a" stroke-width="4"')}
    <rect x="110" y="70" width="150" height="110" rx="4" fill="${slope("#c9973f")}"/><rect x="122" y="82" width="126" height="86" fill="#8fb0a5"/>${P("M122 168L160 110L190 145L215 120L248 168Z","#3f6b5a")}<rect x="800" y="60" width="110" height="140" rx="4" fill="${slope("#c9973f")}"/><rect x="811" y="71" width="88" height="118" fill="#ead3a4"/><g transform="translate(855 122) scale(.72)">${person(PACO)}</g>
    <rect x="811" y="189" width="88" height="11" fill="#c9973f"/><rect width="1040" height="585" fill="url(#lamp)"/>`,
  notte:()=>`<rect width="1040" height="585" fill="#1d1a33"/>${seq(20,i=>`<rect x="${i*52}" width="26" height="585" fill="#211e3a"/>`)}<rect x="110" y="70" width="190" height="180" rx="4" fill="#3a2a33"/><rect x="122" y="82" width="166" height="156" fill="#26345f"/>${C(235,130,26,"#fff3cf")}${C(225,124,24,"#26345f")}${[[150,110],[170,160],[200,200],[265,190],[145,205]].map(([x,y])=>C(x,y,2,"#fff")).join("")}${S("M205 82L205 238M122 160L288 160","#3a2a33",7)}${P("M728 276L560 432L930 432L830 276Z","#ffdf8a",'opacity=".2"')}`
};
const PENTOLA=`${E(0,2,70,9,"url(#shadow)")}${P("M-62 -66L62 -66L56 -6C40 4 -40 4 -56 -6Z",slope("#b8472e"))}${E(0,-66,62,13,"#7a2416")}${E(0,-65,54,9,"#d95a2c")}${C(-20,-66,6,"#f08a4a")}${C(16,-63,5,"#f08a4a")}${both(s=>S(`M${s*60} -48C${s*82} -50 ${s*82} -30 ${s*58} -30`,"#6b2417",7))}`;
const AUTO=(a,b)=>`${E(0,92,210,14,"url(#shadow)")}<g class="car"><g class="load">${[[-74,-78,0],[4,-78,1],[80,-78,2],[-36,-128,3],[44,-128,4]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(.86)" class="lp lp${k}">${parcel(k+6,"",k*3)}</g>`).join("")}</g>${S("M-120 -78L120 -78","#4a4148",6)}
  ${P("M-124 -4C-120 -70 -96 -78 -60 -78L62 -78C98 -76 120 -40 134 -4Z",slope("#7fb5c0"))}${P("M-108 -8C-104 -58 -88 -66 -62 -66L-6 -66L-6 -8Z","#dff1f2")}${P("M6 -66L58 -66C86 -64 104 -36 116 -8L6 -8Z","#dff1f2")}
  <clipPath id="w1"><path d="M-108 -8C-104 -58 -88 -66 -62 -66L-6 -66L-6 -8Z"/></clipPath><clipPath id="w2"><path d="M6 -66L58 -66C86 -64 104 -36 116 -8L6 -8Z"/></clipPath><g clip-path="url(#w1)"><g transform="translate(-54 -30) scale(.8)" class="f1">${person(a)}</g></g><g clip-path="url(#w2)"><g transform="translate(50 -30) scale(.8)" class="f2">${person(b)}</g></g>
  ${P("M-186 66C-196 20 -176 -2 -124 -8L134 -8C178 -2 200 20 196 66C194 78 -184 78 -186 66Z",slope("#7fb5c0"))}${S("M0 -6L0 68M-178 22L190 22","#4f8894",3)}<rect x="-26" y="4" width="18" height="5" rx="2" fill="#e9eef0"/>${E(188,28,9,13,ball("#fff2c0"))}${E(-182,28,7,10,ball("#d9442c"))}<rect x="150" y="56" width="52" height="11" rx="5" fill="${slope("#dfe3e6")}"/><rect x="-196" y="56" width="52" height="11" rx="5" fill="${slope("#dfe3e6")}"/></g>
  ${[-112,122].map(x=>`<g transform="translate(${x} 68)">${C(0,0,31,"#2b2430")}<g class="wheel">${C(0,0,18,ball("#dfe3e6"))}${S("M-14 0L14 0M0 -14L0 14","#8d949a",3)}</g></g>`).join("")}`;
const POLTRONA=`${E(0,118,170,18,"url(#shadow)")}${P("M-120 100C-140 -90 -90 -130 0 -130C90 -130 140 -90 120 100Z",slope("#7a4a9a"))}${seq(3,r=>seq(3,c=>C(-48+c*48,-88+r*40,4,"#4f2d68")))}`, BRACCIOLI=`${both(s=>P(`M${s*92} 0C${s*92} -34 ${s*160} -34 ${s*160} 4L${s*154} 112L${s*98} 112Z`,slope("#8a58ac")))}${P("M-100 62L100 62L104 114L-104 114Z",slope("#8a58ac"))}`;
const MAZZETTA=`<rect x="-30" y="-16" width="60" height="18" rx="2" fill="#7fb98a" stroke="#3d7a50" stroke-width="1.500"/><rect x="-7" y="-16" width="14" height="18" fill="#fff2d8"/>`;

function makeFilm(){
  const art=$("filmArt"), F={dead:false}, forever=new Promise(()=>{});
  F.wait=ms=>new Promise(r=>setTimeout(()=>F.dead?0:r(),ms*(speed||1)));
  F.cap=t=>{ $("fCap").textContent=t; };
  F.bg=h=>{ art.innerHTML=`<g>${h}</g>`; };
  F.add=(h,x,y,s=1,cls="")=>{ const g=document.createElementNS("http://www.w3.org/2000/svg","g"), n=document.createElementNS("http://www.w3.org/2000/svg","g"); n.setAttribute("class",cls); n.innerHTML=h; g.append(n); art.append(g); syncDefs();
    const A={g,n,x,y,s,r:0,o:1, put(){ g.style.transform=`translate(${A.x}px,${A.y}px) rotate(${A.r}deg) scale(${A.s})`; g.style.opacity=A.o; },
      to(p,ms=600,e="ease-in-out"){ g.getBoundingClientRect(); g.style.transition=`transform ${ms*speed}ms ${e},opacity ${ms*speed}ms`; Object.assign(A,p); A.put(); return F.wait(ms); },
      walk(p,ms){ n.classList.add("walk"); return A.to(p,ms,"linear").then(()=>n.classList.remove("walk")); },
      mood(m){ n.classList.remove("x-h","x-s","x-m","x-a"); if(m) n.classList.add(m); }, cls(c,on=true){ n.classList.toggle(c,on); },
      say(t,ms=1700){ const b=$("fBub"); b.textContent=t; const hw=b.offsetWidth/2/b.parentElement.clientWidth*100+1; b.style.left=clamp(A.x/FW*100,hw,100-hw)+"%"; b.style.setProperty("--tip",clamp(50+(A.x/FW*100-clamp(A.x/FW*100,hw,100-hw))/(hw*2)*100,10,90)+"%"); b.style.top=clamp((A.y-52*A.s)/FH*100,14,90)+"%"; b.classList.add("on"); clearTimeout(F.bt); return F.wait(ms).then(()=>b.classList.remove("on")); }, rm(){ g.remove(); } };
    A.put(); return A; };
  F.act=(o,x,floor,s=1,carry=false)=>F.add(full(o,carry),x,floor-190*s,s,carry?"carry":"");
  return F;
}
const some=(n,not=[])=>shuffle(KIN.filter((_,i)=>!not.includes(i))).slice(0,n);
const FILMS={
  async arrivo(F){
    F.bg(BG.fuori()); F.cap(pick(["Domenica, ore 12:47.","Pranzo alle dodici e mezza. Sono le una meno dieci.","Oggi si mangia dalla nonna."])); const nonna=F.act(KIN[15],790,515,.98); await F.wait(700);
    const say=shuffle(["Permesso!","Scusate il ritardo!","Ho portato un pensierino.","Piano, che è fragile!","C'era un traffico…","Dove lo appoggio?"]); let k=0;
    for(const o of some(4,[15])){ const a=F.act(o,-70,545,1,true); const go=a.walk({x:640},2000); await F.wait(900); a.say(say[k],1100); await go; if(k===1){ nonna.mood("x-m"); await nonna.say("I piedi! Asciugatevi i piedi!",1300); nonna.mood(); } a.walk({x:880,y:a.y-46,s:.72,o:0},700); k++; await F.wait(350); }
    F.cap("E ognuno ha portato un pacco."); nonna.mood("x-h"); await nonna.say("Tutti a tavola!",1500);
  },
  async cucina(F){
    F.bg(BG.cucina()); F.cap("Intanto, in cucina."); const zia=F.add(person(KIN[7]),610,300,1.45), top=F.add(BG.bancone(),0,0), pot=F.add(PENTOLA,470,420,1.25); const puff=F.add(seq(4,i=>C(i*14-20,0,13,"#fff",`class="puff" style="--i:${i}"`)),470,320,1.3); const sp=F.add(S("M0 0L0 -92","#a9713d",9)+E(0,-104,17,22,ball("#c48a4e")),690,425,1); await F.wait(900);
    const thief=some(1,[7])[0], t=F.add(person(thief),-80,320,1.35); art_order(top,pot,puff,sp); zia.say("Manca solo il sale…",1300); await F.wait(1300);
    t.mood("x-m"); await t.to({x:330},1500); await t.say("Un assaggino e me ne vado…",1400); t.to({x:370,y:335},400); await F.wait(350);
    zia.mood("x-a"); sp.to({r:-75,x:560,y:380},170); await F.wait(170); sfx.high(); t.mood("x-s"); t.to({x:250,y:290},180); zia.say("Giù le mani!",1500); await F.wait(200); t.to({y:320},180); sp.to({r:0,x:690,y:425},300); await F.wait(1300);
    t.to({x:-120},700); await F.wait(500); zia.mood("x-h"); F.cap("Il pranzo è servito."); await zia.say("È pronto! Portate i pacchi!",1900);
  },
  async viaggio(F){
    const [a,b]=some(2); F.bg(BG.strada()); F.cap(pick(["Intanto, da qualche parte sull'autostrada.","Partenza alle cinque del mattino, per sicurezza.","Novecento chilometri con i pacchi sul tetto."])); const car=F.add(AUTO(a,b),-260,420,1.1); await car.to({x:520},1900,"ease-out");
    const says=(dx,t,ms)=>{ const o=car.x, y=car.y; car.x=o+dx; car.y=y-36; const p=car.say(t,ms); car.x=o; car.y=y; return p; };
    await says(-60,"Siamo arrivati?",1300); await says(60,"Mancano settecento chilometri.",1600); await says(-60,"E adesso?",1000);
    car.cls("bump"); sfx.high(); car.n.querySelectorAll(".f1,.f2").forEach(x=>x.classList.add("x-s")); await F.wait(250); await says(0,"Il pacco! Il pacco!",1700); car.cls("bump",false); car.n.querySelectorAll(".f1,.f2").forEach(x=>{ x.classList.remove("x-s"); x.classList.add("x-h"); });
    await says(60,"Salvo. Non diciamolo a nessuno.",1700); await car.to({x:1340},1100,"ease-in");
  },
  async zio(F){
    F.bg(BG.salotto()); F.cap("Nel frattempo, a casa dello zio."); F.add(POLTRONA,520,370,1.25); const z=F.add(person(PACO),520,285,1.5); F.add(BRACCIOLI,520,370,1.25); const piles=[0,1,2,3].map(i=>F.add(MAZZETTA,790+(i%2)*4,470-i*18,1.2)); F.add(`${P("M-80 0L80 0L74 14L-74 14Z",slope("#8f5a36"))}${S("M-58 14L-66 84M58 14L66 84","#6b4027",9)}`,790,474,1);
    await F.wait(800); await z.say(pick(["Pronto? No, sto provando la voce.","Uno, due, tre. Prova offerta.","Oggi non sgancio un euro."]),1900); z.mood("x-m"); await z.say("Ti offro… cinquanta euro.",1600); z.mood("x-h"); sfx.win(); z.cls("laugh"); await z.say("Ah ah ah! Ci cascano sempre!",1900); z.cls("laugh",false); z.mood("x-a");
    piles[3].to({x:830,y:520,r:40},500); await z.say("Quella mazzetta la rimetto a posto, però.",1900); F.cap("Lo zio è pronto a chiamare."); await F.wait(900);
  },
  async tavola(F){
    F.bg(room(LAYOUT.wide,true)); F.cap("Prima si apparecchia. Poi si litiga."); const seats=[120,250,380,510,640,770,900], who=some(7), ppl=who.map((o,i)=>F.add(person(o),seats[i],560,1.25));
    const cloth=F.add(`<g>${P("M40 0L1000 0L1040 240L0 240Z","#fff3df")}${seq(12,i=>P(`M${40+i*80} 0L${80+i*80} 0L${43+i*87} 240L${i*87} 240Z`,"#cf3a2c",'opacity=".5"'))}${[20,78,146].map((y,i)=>`<rect x="0" y="${y}" width="1040" height="${24+i*7}" fill="#cf3a2c" opacity=".42"/>`).join("")}</g>`,0,-300,1); await F.wait(300); sfx.tap(); await cloth.to({y:385},700,"cubic-bezier(.3,1.4,.5,1)");
    const drop=[]; for(const i of shuffle([0,1,2,3,4,5,6])){ ppl[i].to({y:285},420,"cubic-bezier(.3,1.6,.5,1)"); const p=F.add(`<g class="in">${parcel(i,"",who[i].k)}</g>`,seats[i],-60,1.3); drop.push(p); setTimeout(()=>F.dead||sfx.tap(),330*speed); p.to({y:470+(i%2)*26},480,"cubic-bezier(.4,0,.7,1.3)"); await F.wait(330); }
    await ppl[2].say("Il mio non lo tocca nessuno!",1500); await ppl[5].say("Il mio pesa di più.",1400);
    const n=F.add(person(NANDO),1180,400,1.75); await n.to({x:860},700,"ease-out"); ppl.forEach(p=>p.mood("x-h")); n.mood("x-h"); await n.say("Ci siamo tutti? Allora si comincia!",2000);
  },
  async notte(F){
    const o=some(1)[0], other=some(1,[o.k])[0]; F.bg(BG.notte()); F.cap("La notte prima."); const p=F.add(person(o),650,300,1.45); F.add(`<rect x="380" y="430" width="560" height="24" rx="5" fill="${slope("#7a4a2c")}"/>${S("M420 454L410 585M900 454L910 585","#5d3720",16)}`,0,0); F.add(`${S("M0 0L0 -120L-60 -180","#c9973f",8)}${P("M-100 -190L-20 -190L-8 -140L-112 -140Z",slope("#2f6b5e"))}${E(0,2,36,8,ball("#c9973f"))}`,850,430,1.1);
    const b=F.add(`<g class="pk open"><g class="in">${parcel(o.k,"",o.k)}</g></g>`,475,430,1.7); await F.wait(900); await p.say(pick(["Allora, cosa ci metto…","Questo sì che li sorprende.","Vediamo se indovinano."]),1600);
    const gold=chance(.5), it=F.add(gold?MAZZETTA:C(0,0,11,ball("#b9774a"),'stroke="#6b3d1f" stroke-width="2"'),720,330,1.6); it.to({x:590,y:300},400); await F.wait(500); p.mood(gold?"x-h":"x-m"); await it.to({x:475,y:360,s:.6,o:0},600); sfx.low(); b.n.querySelector(".pk").setAttribute("class","pk"); sfx.tap(); await F.wait(500);
    const spy=F.add(person(other),1130,330,1.2); await spy.to({x:975},500); await spy.say("Che ci hai messo?",1300); p.mood("x-a"); await p.say("Niente! Vai a dormire!",1400); spy.to({x:1150},400); p.mood("x-m"); F.cap("Domani si apre. Forse."); await p.say("Shh. Tu non hai visto niente.",1900);
  },
  async foto(F){
    F.bg(room(LAYOUT.wide,true)+`<rect y="430" width="1040" height="160" fill="${slope("#7a3f27")}"/>`); F.cap("La foto di famiglia, prima di aprire i pacchi."); const who=some(10), late=who[9], G1=[];
    who.slice(0,5).forEach((o,i)=>G1.push(F.add(person(o),200+i*135,250,1.12))); who.slice(5,9).forEach((o,i)=>G1.push(F.add(person(o),265+i*135,360,1.3))); const cover=F.add(`<rect y="470" width="1040" height="120" fill="${slope("#7a3f27")}"/>`,0,0);
    const n=F.add(person(NANDO)+`<g transform="translate(-44 40)"><rect x="-26" y="-18" width="52" height="36" rx="6" fill="${slope("#3a343c")}"/><rect x="-10" y="-26" width="20" height="10" rx="3" fill="#2b2430"/>${C(0,0,13,ball("#8fb0c4"),'stroke="#1c161c" stroke-width="4"')}</g>`,1160,400,1.6); await n.to({x:880},700,"ease-out"); await n.say("Stringetevi! Più vicini!",1400);
    G1.forEach(p=>p.to({x:470+(p.x-470)*.86},500)); await F.wait(500); await G1[6].say("Mi stai sul piede.",1200); await n.say("Pronti? Dite: «Pacco!»",1300); G1.forEach((p,i)=>i===3?p.mood("x-s"):p.mood("x-h")); await G1[2].say("PACCO!",500);
    $("film").classList.add("flash"); sfx.low(); await F.wait(450); $("film").classList.remove("flash"); await F.wait(600); const l=F.act(late,-90,560,1.35,true); await l.walk({x:230},900); l.mood("x-s"); await l.say("Eccomi! L'avete già fatta?",1700); n.mood("x-h"); await n.say("Ne facciamo un'altra dopo il dolce.",1800);
  }
};
function art_order(...a){ a.forEach(x=>$("filmArt").append(x.g)); }
/* Una melodia originale in 6/8, suonata con toni semplici */
let bus=null;
function music(){
  if(!sound||!speed) return ()=>{};
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)(); bus=audio.createGain(); bus.gain.value=.5; bus.connect(audio.destination); const my=bus;
    const root=pick([220,247,262]), sc=[0,2,3,5,7,8,11,12,14,15], bars=shuffle([[4,5,4,2,1,0],[2,4,7,5,4,2],[1,2,4,2,1,0],[7,6,7,5,4,2],[4,2,4,7,5,4]]), t0=audio.currentTime+.1, d=.17;
    const note=(f,t,l,type,g)=>{ const o=audio.createOscillator(), v=audio.createGain(); o.type=type; o.frequency.value=f; v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g,t+.012); v.gain.exponentialRampToValueAtTime(.0001,t+l); o.connect(v).connect(my); o.start(t); o.stop(t+l); };
    for(let b=0;b<16;b++){ const bar=bars[[0,1,0,2,3,1,4,2][b%8]], t=t0+b*6*d; bar.forEach((n,i)=>note(root*2**(sc[n]/12)*2,t+i*d,.3,"triangle",.12)); const lo=root/2*2**([0,0,5,7][b%4]/12); note(lo,t,.35,"sine",.22); note(lo*1.5,t+3*d,.3,"sine",.14); }
    return ()=>{ my.gain.setTargetAtTime(0,audio.currentTime,.12); setTimeout(()=>my.disconnect(),900); };
  }catch{ return ()=>{}; }
}
let films=store.get("films",true);
async function playFilm(name){
  if(!speed||(!films&&!name)) return;
  const seen=store.get("filmSeen",[]), k=name||pick(Object.keys(FILMS).filter(x=>!seen.includes(x))); store.set("filmSeen",[...seen,k].slice(-4));
  const box=$("film"), F=makeFilm(); $("fBub").classList.remove("on"); box.className=""; box.hidden=false; const end=music(); $("fSkip").focus({preventScroll:true});
  await guard(Promise.race([FILMS[k](F),new Promise(r=>$("fSkip").onclick=r)])); F.dead=true; end(); $("fBub").classList.remove("on"); box.classList.add("out"); await guard(new Promise(r=>setTimeout(r,480))); box.hidden=true; $("filmArt").replaceChildren();
}
