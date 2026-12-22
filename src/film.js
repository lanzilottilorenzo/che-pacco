/* ===== L'amico al tuo fianco ===== */
const NANDO={n:"Dani",skin:"#e3ab82",hair:"#7a4526",style:"curls",beard:"stubble",glasses:"round",gcol:"#5a3420",wear:"suit",top:"#c78a1f",pocket:"#2f6b5e",eye:"#4b7a4a",j:.8,bw:48};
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
function full(o,carry){ // figura intera: testa in (0,0), piedi a 187
  const pants=o.pants||["#39343f","#4a3a30","#2f3d4c"][o.n.length%3], bw=o.bw||(o.f?42:47), top=dark(o.top,.12);
  const leg=s=>{ const c=o.f?skinShade(o.skin,s):s<0?dark(pants,.14):pants, w=o.f?11:19; return `<g class="hip" data-s="${s}" transform="translate(${s*14} 104)"><g class="th">${S("M0 0L0 37",c,w)}<g transform="translate(0 37)"><g class="sh">${S("M0 0L0 33",c,w-2)}<g transform="translate(0 33)"><g class="ft">${P("M-10 1C-10 -5 8 -6 13 2C18 5 17 12 12 12L-9 12C-12 11 -12 5 -10 1Z",ball("#2b1a16"),s<0?'class="shoe" transform="scale(-1 1)"':'class="shoe"')}</g></g></g></g></g></g>`; };
  const arm=s=>carry?S(`M${s*(bw-6)} 68L${s*(bw+3)} 98L${s*35} 118`,top,13)+C(s*35,120,7.5,skinG(o.skin)):`<g class="side" transform="translate(${s*(bw-9)} 68)"><g class="ua" data-s="${s}">${S(`M0 0L${s*9} 30`,top,13)}<g transform="translate(${s*9} 30)"><g class="fa">${S(`M0 0L${-s*2} 25`,top,12)}${C(-s*2,32,7.5,skinG(o.skin))}</g></g></g></g>`;
  return `${E(0,187,44,7,"url(#shadow)")}<g class="fig"><g class="legs">${both(leg)}${o.f?P("M-36 90L36 90L46 148C16 157 -16 157 -46 148Z",slope(o.top)):P("M-35 92L35 92L29 122L-29 122Z",slope(pants))}</g>${person(o)}${o.f?"":`<rect x="-36" y="95" width="72" height="8" rx="3" fill="#33211c"/><rect x="-6" y="94" width="12" height="10" rx="2" fill="#d9b25a"/>`}${carry?`<g class="held"><g transform="translate(0 140) scale(.82)"><g class="in">${parcel(o.k??3,"",o.k??3)}</g></g></g>`:""}${both(arm)}</g>`;
}
const PAV=`<rect y="250" width="1040" height="340" fill="${slope("#8c4a2e")}"/><rect y="250" width="1040" height="14" fill="#000" opacity=".18"/>${[306,372,450,538].map(y=>S(`M0 ${y}L1040 ${y}`,"#5f301d",2,'opacity=".5"')).join("")}`;
const skinShade=(c,s)=>s<0?dark(c,.1):c;
/* Un passo intero: angoli di coscia, ginocchio e piede. La fase dipende dalla strada fatta, così i piedi non scivolano. */
const STEP={ th:[[0,-26],[.12,-20],[.3,0],[.5,24],[.62,14],[.76,-14],[.9,-29]], sh:[[0,3],[.12,13],[.3,4],[.5,14],[.62,50],[.76,50],[.9,10]], ft:[[0,-2],[.12,6],[.3,-4],[.5,-14],[.62,-24],[.76,-24],[.9,0]] };
function cyc(k,p){ p=((p%1)+1)%1; const n=k.length; let i=n-1; while(i>0&&k[i][0]>p) i--; const at=j=>{ const q=((j%n)+n)%n; return [k[q][0]+Math.floor(j/n),k[q][1]]; }, [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)], u=(p-b[0])/(c[0]-b[0]), m1=(c[1]-a[1])/(c[0]-a[0])*(c[0]-b[0]), m2=(d[1]-b[1])/(d[0]-b[0])*(c[0]-b[0]), u2=u*u, u3=u2*u; return (2*u3-3*u2+1)*b[1]+(u3-2*u2+u)*m1+(3*u2-2*u3)*c[1]+(u3-u2)*m2; }
function pose(n,p,amp,dir){
  const set=(e,v)=>e&&e.setAttribute("transform",v), rad=Math.PI/180, hips=n.querySelectorAll(".hip"); let reach=0;
  n.querySelectorAll(".face").forEach(f=>set(f,`translate(${(dir*5*amp).toFixed(2)} 0)`));
  if(!hips.length){ set(n.querySelector(".pinw"),`translate(0 ${(-Math.abs(Math.sin(p*Math.PI*2))*7*amp).toFixed(2)}) rotate(${(Math.sin(p*Math.PI*2)*2*amp).toFixed(2)})`); return; }
  hips.forEach(h=>{ const s=+h.dataset.s, q=p+(s<0?.5:0), t=cyc(STEP.th,q)*amp, k=cyc(STEP.sh,q)*amp, f=cyc(STEP.ft,q)*amp; reach=Math.max(reach,37*Math.cos(t*rad)+33*Math.cos((t+k)*rad));
    set(h,`translate(${(s*(14-8*amp)).toFixed(2)} 104)`); set(h.querySelector(".th"),`rotate(${(dir*t).toFixed(2)})`); set(h.querySelector(".sh"),`rotate(${(dir*k).toFixed(2)})`); set(h.querySelector(".ft"),`rotate(${(dir*f).toFixed(2)})`); set(h.querySelector(".shoe"),`scale(${amp>.05?dir:s} 1)`); });
  n.querySelectorAll(".ua").forEach(a=>{ const w=cyc(STEP.th,p+(+a.dataset.s<0?0:.5))*amp*.75; set(a,`rotate(${(dir*w).toFixed(2)})`); set(a.querySelector(".fa"),`rotate(${(-dir*(14+w*-.4)*amp).toFixed(2)})`); });
  const drop=70-reach; set(n.querySelector(".fig"),`translate(0 ${drop.toFixed(2)}) rotate(${(dir*1.8*amp+Math.sin(p*Math.PI*2)*.9*amp).toFixed(2)} 0 187)`); set(n.querySelector(".held"),`translate(0 ${(-drop*.5).toFixed(2)})`);
}
KIN.forEach((k,i)=>k.k=i);
const BG={
  fuori:({neve,sera}={})=>`<rect width="1040" height="585" fill="${neve?slope("#8fa9c9"):sera?slope("#f0b98a"):"url(#day)"}"/>${C(170,120,44,neve?"#fffaf0":"#fff3c4")}${[[290,86,74,17],[338,74,46,19],[520,120,70,15]].map(([x,y,a,b])=>E(x,y,a,b,"#fff",'opacity=".7"')).join("")}
    ${P("M0 370C150 280 300 300 440 350C580 290 760 310 1040 340L1040 585L0 585Z",slope(neve?"#cfdce8":"#7ba45a"))}${P("M0 430C220 385 460 400 1040 415L1040 585L0 585Z",slope(neve?"#e9f0f6":"#8fb663"))}${P("M-20 500C260 480 560 478 1060 478L1060 600L-20 600Z",slope(neve?"#f4f8fb":"#d9b98a"))}
    ${[90,175,470].map(x=>P(`M${x} 440C${x-30} 360 ${x-11} 270 ${x} 215C${x+11} 270 ${x+30} 360 ${x} 440Z`,ball(neve?"#4a7568":"#3d6b3f"))).join("")}
    <rect x="610" y="165" width="430" height="315" fill="${slope("#eec48d")}"/><rect x="610" y="440" width="430" height="40" fill="${slope("#c99a68")}"/>
    <rect x="746" y="196" width="148" height="284" rx="4" fill="${slope("#8a5230")}"/><rect x="760" y="208" width="120" height="270" fill="${slope("#ffe0a0")}"/><rect x="760" y="380" width="120" height="66" fill="#d99c5c"/><rect x="760" y="376" width="120" height="6" fill="#b87840"/><rect x="760" y="444" width="120" height="34" fill="#a4683c"/>
    <rect x="818" y="262" width="40" height="32" fill="#c9973f"/><rect x="823" y="267" width="30" height="22" fill="#8fb6a5"/>${C(820,216,9,"#fffbe6")}${E(820,250,62,48,"#fff6d0",'opacity=".45"')}
    ${P("M760 208L790 224L790 464L760 478Z",slope("#2f6b5e"))}${C(783,350,4,"#f0c66a")}<rect x="738" y="478" width="164" height="13" rx="3" fill="${slope("#cfc4b4")}"/>
    <rect x="640" y="236" width="76" height="92" rx="3" fill="#6b4027"/><rect x="648" y="244" width="60" height="76" fill="#ffd98a"/>${S("M678 244L678 320M648 282L708 282","#6b4027",4)}<rect x="634" y="326" width="88" height="15" rx="3" fill="${slope("#a4552f")}"/>${seq(6,i=>C(642+i*14,322,8,i%2?"#d9442c":"#4d8a45"))}
    ${P("M572 182L825 66L1078 182L1078 200L572 200Z",slope("#b8492e"))}${neve?P("M572 182L825 66L1078 182C1010 168 990 172 940 146C900 140 870 112 825 104C780 112 750 142 706 146C660 172 640 168 572 182Z","#fff"):""}
    ${neve?seq(26,i=>C(i*131%1040,0,2.2+i%3,"#fff",`class="snow" style="--d:${-(i*.37%7).toFixed(2)}s;--t:${5+i%5}s"`)):""}`,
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
  F.clip=x=>{ const g=document.createElementNS("http://www.w3.org/2000/svg","g"); g.innerHTML=`<clipPath id="fclip"><rect x="-200" y="-200" width="${x+200}" height="1000"/></clipPath>`; g.setAttribute("clip-path","url(#fclip)"); art.append(g); return g; };
  F.add=(h,x,y,s=1,cls="",box=art)=>{ const g=document.createElementNS("http://www.w3.org/2000/svg","g"), n=document.createElementNS("http://www.w3.org/2000/svg","g"); n.setAttribute("class",cls); n.innerHTML=`<g class="pinw">${h}</g>`; g.append(n); box.append(g); syncDefs();
    const A={g,n,x,y,s,r:0,o:1, put(){ g.style.transform=`translate(${A.x}px,${A.y}px) rotate(${A.r}deg) scale(${A.s})`; g.style.opacity=A.o; },
      to(p,ms=600,e="ease-in-out"){ g.getBoundingClientRect(); g.style.transition=`transform ${ms*speed}ms ${e},opacity ${ms*speed}ms`; Object.assign(A,p); A.put(); return F.wait(ms); },
      walk(pts,v=1){ // pts: [x, terra, scala]; la velocità è in passi, non in secondi
        const legs=!!n.querySelector(".hip"), P0=[{x:A.x,y:A.y,s:A.s},...pts.map(([x,f,s=A.s])=>({x,y:f===undefined?A.y:legs?f-190*s:f,s}))], seg=P0.slice(1).map((p,i)=>Math.hypot(p.x-P0[i].x,(p.y+190*p.s)-(P0[i].y+190*P0[i].s))/((p.s+P0[i].s)/2)), tot=seg.reduce((a,b)=>a+b,0), V=240*v, dur=(tot/V+.3)*1000*speed;
        g.style.transition="none"; return guard(new Promise(done=>{ const t0=performance.now(); const f=()=>{ if(F.dead) return; const u=Math.min(1,(performance.now()-t0)/dur), r=Math.min(.4,.3*1000*speed/dur), e=u<r?u*u/(2*r):u>1-r?1-r-(1-u)**2/(2*r):u-r/2, d=e/(1-r)*tot; let k=0, q=d; while(k<seg.length-1&&q>seg[k]){ q-=seg[k]; k++; } const a=P0[k], b=P0[k+1], w=seg[k]?Math.min(1,q/seg[k]):1; A.s=a.s+(b.s-a.s)*w; A.x=a.x+(b.x-a.x)*w; A.y=a.y+(b.y-a.y)*w; A.put(); if(F.who===A) A.tip(); const amp=Math.min(1,u/r,(1-u)/r); pose(n,d/128,amp*amp*(3-2*amp),b.x>=a.x?1:-1); u<1?(document.hidden?setTimeout(f,30):requestAnimationFrame(f)):done(); }; f(); })); },
      mood(m){ n.classList.remove("x-h","x-s","x-m","x-a"); if(m) n.classList.add(m); }, cls(c,on=true){ n.classList.toggle(c,on); },
      say(t,ms=clamp(650+t.length*42,1000,1900)){ const b=$("fBub"); n.classList.add("talk"); b.textContent=t; F.who=A; A.tip(); b.classList.add("on"); clearTimeout(F.bt); const tk=A.tk=(A.tk||0)+1, id=F.bid=(F.bid||0)+1; return F.wait(ms).then(()=>{ if(A.tk===tk) n.classList.remove("talk"); if(F.bid===id){ b.classList.remove("on"); F.who=null; } }); }, tip(){ const b=$("fBub"), hw=b.offsetWidth/2/b.parentElement.clientWidth*100+1; b.style.left=clamp(A.x/FW*100,hw,100-hw)+"%"; b.style.setProperty("--tip",clamp(50+(A.x/FW*100-clamp(A.x/FW*100,hw,100-hw))/(hw*2)*100,10,90)+"%"); b.style.top=clamp((A.y-52*A.s)/FH*100,14,90)+"%"; }, rm(){ g.remove(); } };
    A.put(); return A; };
  F.act=(o,x,floor,s=1,carry=false,box)=>F.add(full(o,carry),x,floor-190*s,s,carry?"carry":"",box);
  return F;
}
const some=(n,not=[])=>shuffle(KIN.filter((_,i)=>!not.includes(i))).slice(0,n);
const IN=[[690,545,1],[812,481,.93],[975,481,.93]], OUT=[[812,481,.93],[690,545,1],[-90,545,1]];
const FILMS={
  async arrivo(F){
    F.bg(BG.fuori()); F.cap(pick(["Domenica, ore 12:47.","Pranzo alle dodici e mezza. Sono le una meno dieci.","Oggi si mangia dalla nonna."])); const nonna=F.act(KIN[15],965,532,.95), door=F.clip(880), say=shuffle(["Permesso!","Scusate il ritardo!","Ho portato un pensierino.","Piano, che è fragile!","Dove lo appoggio?"]); let last;
    for(const [i,o] of some(3,[15]).entries()){ const a=F.act(o,i?-70:120,545,1,true,door); last=a.walk(IN); await F.wait(900); a.say(say[i]); await F.wait(950); }
    await last; nonna.mood("x-h"); await nonna.say("Tutti a tavola!",1400);
  },
  async cucina(F){
    F.bg(BG.cucina()); F.cap("Intanto, in cucina."); const zia=F.add(person(KIN[7]),640,300,1.5), t=F.add(person(some(1,[7])[0]),-80,320,1.4); F.add(BG.bancone(),0,0); F.add(PENTOLA,470,420,1.3); F.add(seq(3,i=>C(i*16-16,0,13,"#fff",`class="puff" style="--i:${i}"`)),470,316,1.3); const sp=F.add(S("M0 0L0 -92","#a9713d",9)+E(0,-104,17,22,ball("#c48a4e")),760,425,1);
    await F.wait(500); await t.walk([[320]]); t.mood("x-m"); await t.say("Un assaggino e me ne vado…"); zia.mood("x-a"); sp.to({r:-52,x:600,y:400},200,"ease-in"); await F.wait(190); sfx.high(); t.mood("x-s"); t.to({x:285,y:330},180,"ease-out"); await zia.say("Giù le mani!",1200); sp.to({r:0,x:760,y:425},400); t.walk([[-120]],1.3); await F.wait(700); zia.mood("x-h"); await zia.say("È pronto! Portate i pacchi!",1500);
  },
  async viaggio(F){
    const [a,b]=some(2); F.bg(BG.strada()); F.cap(pick(["Intanto, da qualche parte sull'autostrada.","Partenza alle cinque del mattino, per sicurezza.","Novecento chilometri con i pacchi sul tetto."])); const car=F.add(AUTO(a,b),-260,420,1.15); await car.to({x:520},1700,"cubic-bezier(.1,.6,.3,1)");
    const says=(dx,t)=>{ const o=car.x, y=car.y; car.x=o+dx; car.y=y-36; const p=car.say(t); car.x=o; car.y=y; return p; }, look=(o,n)=>car.n.querySelectorAll(".f1,.f2").forEach(x=>{ x.classList.remove(o||"-"); x.classList.add(n); });
    await says(-60,"Siamo arrivati?"); await says(60,"Mancano settecento chilometri."); car.cls("bump"); sfx.high(); look("","x-s"); await says(0,"Il pacco!"); await F.wait(450); look("x-s","x-h"); await says(60,"Salvo. Non diciamolo a nessuno."); await car.to({x:1340},900,"cubic-bezier(.6,0,.9,.5)");
  },
  async zio(F){
    F.bg(BG.salotto()); F.cap("Nel frattempo, a casa dello zio."); F.add(POLTRONA,520,370,1.3); const z=F.add(person(PACO),520,280,1.6); F.add(BRACCIOLI,520,370,1.3); await F.wait(600); await z.say(pick(["Pronto? No, sto provando la voce.","Uno, due, tre. Prova offerta.","Oggi non sgancio un euro."])); z.mood("x-m"); await z.say("Ti offro… cinquanta euro."); z.mood("x-h"); sfx.win(); z.cls("laugh"); await z.say("Ah ah ah! Ci cascano sempre!",1700); z.cls("laugh",false); F.cap("Lo zio è pronto a chiamare."); await F.wait(700);
  },
  async tavola(F){
    F.bg(room(LAYOUT.wide,true)+PAV); F.cap("Ognuno il suo pacco, e nessuno tocchi quello degli altri."); const seats=[160,340,520,700,880], who=some(5), ppl=who.map((o,i)=>F.add(person(o),seats[i],290,1.4)); const [ca,cb]=clothOf(); F.add(`<rect y="0" width="1040" height="220" fill="${ca}"/>${seq(11,i=>`<rect x="${i*100-10}" width="50" height="220" fill="${cb}" opacity=".5"/>`)}<rect width="1040" height="9" fill="#fff" opacity=".6"/>`,0,410); await F.wait(500);
    for(const i of shuffle([0,1,2,3,4])){ const p=F.add(`<g class="in">${parcel(i,"",who[i].k)}</g>`,seats[i],-60,1.45); p.to({y:505},430,"cubic-bezier(.5,0,.8,.6)").then(()=>{ sfx.tap(); p.n.classList.add("land"); ppl[i].mood("x-h"); setTimeout(()=>F.dead||ppl[i].mood(),700); }); await F.wait(260); }
    await F.wait(500); await ppl[1].say("Il mio non lo tocca nessuno!"); ppl[3].mood("x-m"); await ppl[3].say("Il mio pesa di più."); ppl.forEach(p=>p.mood("x-h")); F.cap("Si comincia!"); await F.wait(900);
  },
  async notte(F){
    const o=some(1)[0]; F.bg(BG.notte()); F.cap("La notte prima."); const p=F.add(person(o),620,293,1.55); F.add(`<rect x="320" y="430" width="620" height="24" rx="5" fill="${slope("#7a4a2c")}"/>${S("M370 454L360 600M890 454L900 600","#5d3720",16)}`,0,0); F.add(`${S("M0 0L0 -120L-60 -180","#c9973f",8)}${P("M-100 -190L-20 -190L-8 -140L-112 -140Z",slope("#2f6b5e"))}${E(0,2,36,8,ball("#c9973f"))}`,860,430,1.1);
    const b=F.add(`<g class="pk open"><g class="in">${parcel(o.k,"",o.k)}</g></g>`,430,430,1.8), gold=chance(.5); await F.wait(600); await p.say("Allora, cosa ci metto…"); const it=F.add(gold?MAZZETTA:C(0,0,11,ball("#b9774a"),'stroke="#6b3d1f" stroke-width="2"'),590,400,1.7); p.mood(gold?"x-h":"x-m"); await it.to({x:500,y:270},380,"ease-out"); await it.to({x:430,y:370,s:.7,o:0},380,"ease-in"); sfx.low(); b.n.querySelector(".pk").setAttribute("class","pk"); b.n.classList.add("land"); await F.wait(500); p.mood("x-m"); await p.say("Shh. Tu non hai visto niente."); F.cap("Domani si apre."); await F.wait(600);
  },
  async foto(F){
    F.bg(room(LAYOUT.wide,true)+PAV); F.cap("La foto di famiglia, prima di aprire i pacchi."); const who=some(5), late=who.pop(), g=who.map((o,i)=>F.act(o,300+i*140,515,1)); await F.wait(500); g.forEach((p,i)=>p.walk([[375+i*92,515]],.6)); await F.wait(700); await g[2].say("Dite: «Pacco!»",1100); g.forEach(p=>p.mood("x-h")); await F.wait(300);
    $("film").classList.add("flash"); sfx.low(); await F.wait(300); $("film").classList.remove("flash"); const l=F.act(late,-80,560,1.1,true); g.forEach(p=>p.mood()); await l.walk([[210,560]],1.3); l.mood("x-s"); await l.say("L'avete già fatta?",1500);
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
async function playFilm(name,always){
  if(!speed||(!films&&!always)) return;
  const seen=store.get("filmSeen",[]), k=name||pick(Object.keys(FILMS).filter(x=>!seen.includes(x))); if(FILMS[k]) store.set("filmSeen",[...seen,k].slice(-4)); else if(!name) return;
  const box=$("film"), F=makeFilm(); $("fBub").classList.remove("on"); box.className=""; box.hidden=false; const end=name&&!THEMES[name]?()=>{}:music(); $("fSkip").focus({preventScroll:true});
  await guard(Promise.race([(FILMS[k]||FILM2[k])(F),new Promise(r=>$("fSkip").onclick=r)])); F.dead=true; end(); $("fBub").classList.remove("on"); box.classList.add("out"); await guard(new Promise(r=>setTimeout(r,480))); box.hidden=true; $("filmArt").replaceChildren();
}
