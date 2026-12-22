/* ===== Salvadanaio: di ogni vincita se ne mette da parte una quota ===== */
const cassa=w=>Math.max(100,Math.round((Math.min(w,5000)*.2+clamp(w-5000,0,45000)*.05+Math.max(0,w-50000)*.01)/10)*10);
const savings=()=>store.get("cassa",0);
const save_=n=>store.set("cassa",savings()+n);

/* ===== Disegni che si comprano ===== */
const SUN=both(s=>P(`M${s*2} -7C${s*8} -9 ${s*18} -9 ${s*21} -6C${s*21} 5 ${s*16} 8 ${s*11} 8C${s*5} 8 ${s*3} 3 ${s*2} -7Z`,slope("#241a26")))+S("M-3 -6C-1 -7 1 -7 3 -6","#241a26",2.4)+both(s=>S(`M${s*11-4} -4l5 -1`,"#fff",1.6,'opacity=".6"'));
const CROWN=P("M-23 -24L-26 -50L-12 -37L0 -56L12 -37L26 -50L23 -24Z",ball("#f4c531"),'stroke="#a87812" stroke-width="1.5"')+[[-26,-50],[0,-56],[26,-50]].map(([x,y])=>C(x,y,3.4,"#ffe9a8")).join("")+[-13,0,13].map((x,i)=>C(x,-30,3.2,["#d9442c","#2f7a8c","#4d8a45"][i])).join("");
const CONE=`<g transform="rotate(-8 0 -30)">${P("M-17 -30L0 -76L17 -30C8 -25 -8 -25 -17 -30Z",slope("#3f8fb5"))}${S("M-12 -42C-4 -38 6 -38 13 -41M-7 -56C-2 -53 4 -53 8 -55","#ffe07a",4)}${C(0,-77,6.5,ball("#ee6247"))}</g>`;
const SANTA=P("M-29 -16C-31 -50 -4 -60 16 -53C38 -46 50 -20 47 8C41 10 36 2 33 -8C28 -20 -10 -22 -29 -16Z",ball("#cf2a22"))+P("M-31 -25C-10 -34 12 -34 31 -25L31 -13C12 -22 -12 -22 -31 -13Z",ball("#fffaf0"))+C(46,12,8,ball("#fffaf0"));
Object.assign(HAT,{santa:()=>SANTA,crown:()=>CROWN,party:()=>CONE});
const LEI=seq(11,i=>{ const a=Math.PI*(.02+.096*i); return C((Math.cos(a)*21).toFixed(1),(40+Math.sin(a)*22).toFixed(1),5.2,["#f0627b","#ffe07a","#fffaf0","#f4a531"][i%4]); });
const BOW=P("M0 47L-13 40L-13 55ZM0 47L13 40L13 55Z",slope("#7a2b54"))+C(0,47.5,3.4,"#5c1f3f")+C(27,64,5.5,ball("#fffaf0"))+C(27,64,2,"#f4c531");
const FAM={ party:{hat:CONE}, sun:{over:`<g class="face">${SUN}</g>`}, crown:{hat:CROWN}, natale:{hat:SANTA}, mare:{over:`<g class="face">${SUN}</g>`+LEI}, nozze:{over:BOW} };
let THEME=null, TRY=null, EQ=store.get("equip",{});
const look=s=>TRY&&s in TRY?TRY[s]:EQ[s];
const famOf=o=>o.k===undefined?null:FAM[THEME?THEME.id:look("fam")]||null;
const hatOf=(o,w,h)=>{ const a=famOf(o); return a?.hat?(["scarf","flowers","flower","shades","bonnet","suora","pettine"].includes(o.hat)?HAT[o.hat](o.hatC,w,h):"")+a.hat:HAT[o.hat||"none"](o.hatC,w,h); };
const overOf=o=>(o.over||"")+(famOf(o)?.over||"");

const star5=(x,y,r,c)=>P("M"+Array.from({length:10},(_,i)=>{ const a=-Math.PI/2+i*Math.PI/5, q=i%2?r*.45:r; return `${(x+Math.cos(a)*q).toFixed(1)} ${(y+Math.sin(a)*q).toFixed(1)}`; }).join("L")+"Z",c);
const lemon=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${E(7,-7,6,3,"#4d8a45",'transform="rotate(-30 7 -7)"')}${P("M-11 0C-8 -8 6 -9 10 -2L13 0L10 2C6 9 -8 8 -11 0Z",ball("#f4c531"))}</g>`;
/* tovaglie: fondo, colore, disegno */
const CLOTHS={ base:["#fff3df","#cf3a2c","check"], blu:["#f7f6ee","#2c5f9e","check"], verde:["#fbf5e3","#3f8a5b","stripe"], limoni:["#fdf6df","#7fb3d5","motif",(x,y,s)=>lemon(x,y,s)], pizzo:["#fffdf6","#e6d8bd","motif",(x,y,s)=>C(x,y,7*s,"none",'stroke="#e0cfae" stroke-width="2"')+C(x,y,2.5*s,"#e0cfae")], notte:["#1f2c58","#2b3a70","motif",(x,y,s)=>star5(x,y,8*s,"#f4c531")],
  natale:["#a8271f","#8a1c18","motif",(x,y,s)=>star5(x,y,7*s,"#ffe9b8")], mare:["#fffaf0","#3f9fc4","stripe"], nozze:["#fffdf8","#f0d9d6","motif",(x,y,s)=>C(x-3*s,y,3.6*s,"#eeb3b8")+C(x+3*s,y,3.6*s,"#f3c6c8")+C(x,y-3*s,3.6*s,"#f7d8d6")] };
const clothOf=()=>CLOTHS[THEME?THEME.id:look("cloth")]||CLOTHS.base;
/* pareti: due tinte, motivo, colore motivo, legno */
const WALLS={ base:["#ffdf9e","#fbd68d","leaf","#d99a4a","#3f7a68"], terra:["#b5623f","#bd6d49","leaf","#ffe0b0","#5a3323"], blu:["#26355f","#2c3d6b","dot","#f4c531","#4a3328"], rosa:["#c98291","#d08d9b","dot","#fff0e6","#7a4538"], maiolica:["#f3ead6","#efe4cb","tile","#2c5f9e","#2f5a86"], oro:["#7a2433","#842b3b","damask","#e0b040","#3c1f1a"] };
/* cosa si vede dalla finestra, nel riquadro 49,27 100x94 */
const VIEWS={
  base:()=>`<rect x="49" y="27" width="100" height="94" fill="url(#sky)"/>${C(124,48,11,"#fff0c2")}${P("M49 104L66 84L78 96L92 70L112 98L126 86L149 106L149 121L49 121Z","#27324f")}${[[60,108],[74,110],[98,106],[118,110],[134,112]].map(([x,y])=>`<rect x="${x}" y="${y}" width="4" height="5" fill="#ffcf62"/>`).join("")}`,
  mare:()=>`<rect x="49" y="27" width="100" height="94" fill="url(#day)"/>${C(120,52,10,"#fff3c4")}<rect x="49" y="82" width="100" height="39" fill="${slope("#3f9fc4")}"/>${P("M70 92L70 62L90 90ZM66 92L66 68L54 90Z","#fffaf0")}${P("M52 94L94 94L86 101L60 101Z","#a4552f")}${S("M100 96l10 0M118 104l12 0M104 112l8 0","#dff1f2",2)}`,
  monti:()=>`<rect x="49" y="27" width="100" height="94" fill="#a9cbe0"/>${P("M49 121L76 56L98 100L118 46L149 108L149 121Z",slope("#6f87a3"))}${P("M76 56L66 80L74 76L80 82L87 79ZM118 46L106 76L115 71L122 79L132 73Z","#fff")}${[56,70,136].map(x=>P(`M${x} 121L${x-8} 121L${x} 98L${x+8} 121Z`,"#2f5a45")).join("")}`,
  vulcano:()=>`<rect x="49" y="27" width="100" height="94" fill="#3a2440"/>${P("M49 121L88 62C94 66 104 66 110 62L149 121Z",slope("#5a4048"))}${P("M88 62C94 66 104 66 110 62L104 84L100 74L96 92L93 76Z","#ee6247")}${[[99,46,11],[88,38,8],[110,36,9]].map(([x,y,r])=>C(x,y,r,"#6d5560")).join("")}${[[92,52],[106,50],[99,56]].map(([x,y])=>C(x,y,2,"#ffb050")).join("")}`,
  neve:()=>`<rect x="49" y="27" width="100" height="94" fill="#22335c"/>${P("M49 100C70 88 96 96 149 90L149 121L49 121Z","#eef4f8")}${P("M118 94L132 78L146 94Z","#7a3a2c")}<rect x="122" y="94" width="20" height="14" fill="#5d3720"/><rect x="129" y="98" width="6" height="6" fill="#ffcf62"/>${[[60,40],[76,58],[92,38],[106,64],[122,44],[138,60],[66,76],[98,80]].map(([x,y])=>C(x,y,2,"#fff")).join("")}` };
/* lampadari: attaccati in (0,0), luce attorno a y 47 */
const LAMPS={
  base:()=>S("M0 0L0 14","#2b1d12",3)+P("M-12 14L12 14L44 46C20 54 -20 54 -44 46Z",ball("#d9442c"))+E(0,47,43,6.5,"#ffe9a8")+C(0,50,8,"#fffbe6"),
  lanterna:()=>S("M0 0L0 10","#2b1d12",3)+P("M-18 18L0 8L18 18Z","#2f2a30")+`<rect x="-15" y="18" width="30" height="36" fill="#ffd98a" stroke="#2f2a30" stroke-width="3"/>`+S("M0 18L0 54M-15 36L15 36","#2f2a30",2)+C(0,38,8,"#fffbe6")+P("M-19 54L19 54L13 61L-13 61Z","#2f2a30"),
  luci:()=>S("M-330 2C-240 34 -160 34 -84 4C-40 24 40 24 84 4C160 34 240 34 330 2","#2b1d12",2)+[[-300,12],[-262,22],[-222,27],[-182,26],[-142,21],[-104,11],[-56,14],[-20,19],[20,19],[56,14],[104,11],[142,21],[182,26],[222,27],[262,22],[300,12]].map(([x,y],i)=>{ const c=["#ee6247","#ffe07a","#7fc49a","#7fb3e5"][i%4]; return C(x,y+7,11,c,'opacity=".3"')+C(x,y+6,5.5,c); }).join(""),
  cristallo:()=>S("M0 0L0 16","#c9973f",3)+S("M-52 26C-40 48 40 48 52 26M-30 24C-22 40 22 40 30 24","#e0b040",3)+E(0,20,12,6,ball("#e0b040"))+[-52,-30,0,30,52].map((x,i)=>`<rect x="${x-3}" y="${i%2?10:12}" width="6" height="13" fill="#fffaf0"/>`+E(x,i%2?6:8,3.5,6,"#ffe07a")).join("")+[-46,-34,-20,-7,7,20,34,46].map((x,i)=>S(`M${x} ${40-Math.abs(x)*.12}l0 8`,"#dff1f2",1)+P(`M${x} ${48-Math.abs(x)*.12}l4 6l-4 7l-4 -7Z`,i%2?"#e9f6f8":"#c5e4ea")).join("") };
/* oggetti della stanza, in coordinate della scena larga; tall = posizione sul telefono */
const THINGS={
  gatto:{at:"win",vb:"84 74 56 78",d:()=>`<g transform="translate(112 130)">${S("M10 -4C24 -2 22 14 14 18","#c9762e",6)}${E(0,-14,13,16,ball("#dd8a3a"))}${E(0,-9,6,9,"#fbe3c0")}${P("M-10 -38L-11 -51L-2 -44ZM10 -38L11 -51L2 -44Z","#c9762e")}${C(0,-35,11,ball("#dd8a3a"))}${both(s=>E(s*4.4,-36,2.4,2.8,"#dff0a0")+E(s*4.4,-36,.9,2.4,"#1c161c"))}${P("M-2 -31.500L2 -31.500L0 -29.500Z","#a3483a")}${S("M-5 -47l1 5M0 -48l0 5M5 -47l-1 5","#a85c1f",1.6)}</g>`},
  cucu:{x:326,vb:"292 0 68 84",d:()=>`<g transform="translate(326 6)">${P("M-30 22L0 0L30 22L24 26L-24 26Z",slope("#5d3720"))}<rect x="-20" y="22" width="40" height="34" fill="${slope("#8f5a36")}"/>${C(0,40,11,"#fff6e2")}${S("M0 40L0 32M0 40L6 43","#2b1510",1.8)}<rect x="-6" y="11" width="12" height="11" rx="5" fill="#2b1510"/>${E(1,17,4,3.4,"#f4c531")}${S("M-9 56L-9 66M8 56L8 70","#c9973f",1.4)}${E(-9,68,3,5,ball("#6b4027"))}${E(8,72,3,5,ball("#6b4027"))}</g>`},
  pesce:{x:414,vb:"376 6 78 58",d:()=>`<g transform="translate(414 36)">${E(0,0,36,22,slope("#8f5a36"))}${E(0,0,30,17,slope("#6b4027"))}${P("M-22 0C-12 -14 10 -13 18 0L28 -9L26 9L18 1C10 13 -12 13 -22 0Z",ball("#7fa9b5"))}${C(-13,-3,2.4,"#fff")}${C(-13,-3,1.1,"#111")}${S("M-21 2C-18 4 -16 4 -14 3M-6 -8C-3 -3 -3 3 -6 8","#456b78",1.4)}</g>`},
  peperoni:{x:622,vb:"592 0 60 80",d:()=>S("M622 0L622 14","#a87b35",2)+seq(9,i=>`<g transform="translate(${622+(i%2?9:-9)*(i%3?1:.5)} ${12+i*6}) rotate(${i%2?-24:24})">${P("M0 0C-5 5 -4 13 0 18C4 13 5 5 0 0Z",ball(i%4===2?"#e8762e":"#d7261e"))}${C(0,0,2,"#4d8a45")}</g>`)},
  chitarra:{x:692,vb:"664 0 56 82",d:()=>`<g transform="translate(692 3) rotate(9 0 40)"><rect x="-3" y="4" width="6" height="36" fill="#5d3720"/><rect x="-5" y="-2" width="10" height="9" rx="2" fill="#2b1510"/>${C(0,43,12,ball("#d2924a"))}${C(0,60,16,ball("#d2924a"))}${C(0,51,5,"#3a1f18")}<rect x="-7" y="64" width="14" height="3" fill="#3a1f18"/>${S("M-1.500 2L-1.500 65M1.500 2L1.500 65","#fff6e2",.7)}</g>`},
  tv:{big:1,vb:"2 132 124 100",d:()=>`<g transform="translate(64 226)">${E(0,2,54,7,"url(#shadow)")}${S("M-32 -12L-38 2M32 -12L38 2","#3a2418",5)}<rect x="-48" y="-72" width="96" height="62" rx="8" fill="${slope("#8a5230")}"/><rect x="-41" y="-65" width="64" height="48" rx="9" fill="#1b2a33"/><rect x="-39" y="-63" width="60" height="44" rx="8" fill="${ball("#7fb5c0")}"/><g transform="translate(-9 -38) scale(.4)">${person({...PACO,k:undefined})}</g><rect x="-41" y="-65" width="64" height="48" rx="9" fill="none" stroke="#5d3720" stroke-width="4"/>${C(35,-56,5,"#e0b040")}${C(35,-42,5,"#e0b040")}${S("M30 -29l10 0M30 -24l10 0M30 -19l10 0","#3a1f18",1.6)}${S("M-8 -72L-22 -90M-4 -72L12 -90","#b9b2ba",2)}</g>`},
  limone:{big:1,vb:"936 84 100 160",d:()=>`<g transform="translate(990 238)">${E(0,1,32,6,"url(#shadow)")}${S("M0 -44L0 -92M0 -70L-16 -96M0 -76L16 -100","#7a5230",5)}${[[0,-122,30],[-20,-104,21],[21,-106,21],[0,-98,20]].map(([x,y,r])=>C(x,y,r,ball("#4d8a45"))).join("")}${[[-20,-98],[8,-128],[24,-108],[-8,-114],[6,-94]].map(([x,y])=>lemon(x,y,.75)).join("")}${P("M-25 -46L25 -46L18 0L-18 0Z",slope("#b8603a"))}<rect x="-28" y="-52" width="56" height="10" rx="3" fill="${slope("#c9704a")}"/></g>`},
  disco:{big:1,vb:"854 136 100 98",d:()=>`<g transform="translate(904 228)">${E(0,1,44,6,"url(#shadow)")}<rect x="-38" y="-44" width="76" height="40" rx="3" fill="${slope("#6b4027")}"/>${S("M-30 -4L-32 2M30 -4L32 2","#2b1510",5)}<rect x="-32" y="-38" width="64" height="28" fill="#4a2c1c"/>${seq(9,i=>`<rect x="${-29+i*6.6}" y="-36" width="5" height="25" fill="${["#d9442c","#e0b040","#3f8fb5","#fff2d8","#4d8a45"][i%5]}"/>`)}<rect x="-34" y="-56" width="68" height="12" rx="3" fill="${slope("#a4552f")}"/>${E(-6,-58,22,7,"#1c161c")}${E(-6,-59,8,2.6,"#d9442c")}${S("M26 -72L20 -60L8 -58","#dfe3e6",2.4)}</g>`} };
/* carte da pacco: cartone, spago, decoro */
const dotsOn=f=>[[-38,-39],[-20,-40],[0,-39.5],[21,-40],[38,-38],[-39.5,-20],[39.5,-22],[-39,-4],[-14,-2.5],[13,-2.5],[38,-4],[-26,-52],[-9,-54],[14,-52],[29,-53]].map(([x,y],i)=>f(x,y,i)).join("");
const WRAPS={ giornale:{k:"#d9d3c3",tw:"#2b2430",d:dotsOn((x,y)=>S(`M${x-4} ${y-1}l8 0M${x-4} ${y+1.6}l6 0`,"#6d675c",.9))}, rossa:{k:"#c9302c",tw:"#ffe07a",d:dotsOn((x,y)=>C(x,y,2.2,"#fff2d8"))}, stelle:{k:"#2c4f8f",tw:"#fff2d8",d:dotsOn((x,y)=>star5(x,y,3.6,"#f4c531"))}, oro:{k:"#e2ad2c",tw:"#b3252e",d:dotsOn((x,y,i)=>S(`M${x-3} ${y}l6 0M${x} ${y-3}l0 6`,"#fff8da",1.2))},
  natale:[{k:"#b3252e",tw:"#ffe07a",d:dotsOn((x,y)=>star5(x,y,3.2,"#fff2d8"))},{k:"#2f6b45",tw:"#e8453a",d:dotsOn((x,y)=>C(x,y,1.9,"#fff2d8"))}], mare:[{k:"#e8d29a",tw:"#2c7fa8",d:""},{k:"#7fc4d6",tw:"#fffaf0",d:dotsOn((x,y)=>S(`M${x-3} ${y}q1.500 -3 3 0q1.500 3 3 0`,"#fffaf0",1.2))}], nozze:[{k:"#f3ece0",tw:"#c98291",d:dotsOn((x,y)=>C(x,y,1.8,"#e6b3bb"))}] };
const wrapOf=who=>{ const w=WRAPS[THEME?THEME.id:look("pack")]; return Array.isArray(w)?w[who%w.length]:w; };

/* ===== Secondo carico del negozio ===== */
const HALO=`<g>${E(0,-58,24,7,"none",'stroke="#f4c531" stroke-width="5"')}${E(0,-59,24,7,"none",'stroke="#fff3b8" stroke-width="1.6"')}</g>`;
Object.assign(HAT,{halo:()=>HALO});
Object.assign(FAM,{ chef:{hat:HAT.bonnet()}, fiori:{over:LEI}, baffi:{over:`<g class="face">${MUST.thick("#2b1d18")}</g>`}, aureole:{hat:HALO} });
const chili=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s}) rotate(38)">${P("M0 -10C-6 -4 -5 8 1 15C5 8 6 -4 0 -10Z",ball("#d7261e"))}${S("M0 -10L2 -15","#4d8a45",2.6)}</g>`;
const uva=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${[[-5,-4],[2,-5],[8,-3],[-2,2],[5,2],[1,8]].map(([a,b])=>C(a,b,4.2,ball("#7d4a8c"))).join("")}${P("M2 -9C6 -17 14 -15 13 -9C9 -7 5 -7 2 -9Z","#4d8a45")}</g>`;
Object.assign(CLOTHS,{ rosa:["#fff6f3","#d9738a","check"], chili:["#fbf1dc","#d7261e","motif",chili], uva:["#efe4d0","#7d4a8c","motif",uva] });
Object.assign(WALLS,{ sole:["#dba53f","#e2af4d","leaf","#fff3d0","#7a4a2c"], cielo:["#6a9fbd","#76a9c5","dot","#ffffff","#8a5a3a"], lutto:["#2a2630","#312c38","damask","#9a91a6","#17141b"] });
Object.assign(VIEWS,{
  tangenziale:()=>`<rect x="49" y="27" width="100" height="94" fill="#b9bcc0"/>${[[52,58,18],[72,48,15],[90,62,20],[113,44,16],[131,56,18]].map(([x,y,w])=>`<rect x="${x}" y="${y}" width="${w}" height="50" fill="#8f949b"/>`+seq(3,r=>`<rect x="${x+3}" y="${y+6+r*10}" width="4" height="4" fill="#ffe9a8"/><rect x="${x+w-7}" y="${y+6+r*10}" width="4" height="4" fill="#6d737b"/>`)).join("")}<rect x="49" y="92" width="100" height="29" fill="#55525c"/><rect x="49" y="90" width="100" height="4" fill="#dfe3e6"/>${[["#d9442c",54,98],["#e8c08a",80,98],["#3f8fb5",106,98],["#fffaf0",66,109],["#4d8a45",94,109],["#7a2433",121,109]].map(([c,x,y])=>P(`M${x} ${y+7}L${x} ${y+3}L${x+5} ${y+2}L${x+8} ${y-2}L${x+16} ${y-2}L${x+19} ${y+3}L${x+22} ${y+7}Z`,c)+C(x+5,y+7,2.4,"#1c161c")+C(x+17,y+7,2.4,"#1c161c")).join("")}`,
  trulli:()=>`<rect x="49" y="27" width="100" height="94" fill="url(#day)"/><rect x="49" y="96" width="100" height="25" fill="#b7a35e"/>${[[68,102,15],[100,106,19],[133,101,14]].map(([x,y,w])=>`<rect x="${x-w}" y="${y-18}" width="${w*2}" height="22" fill="#fffdf6"/>`+P(`M${x-w-3} ${y-17}L${x} ${y-54}L${x+w+3} ${y-17}Z`,slope("#8b8d92"))+C(x,y-55,3,"#fffdf6")+`<rect x="${x-4}" y="${y-9}" width="8" height="13" rx="4" fill="#5d3720"/>`).join("")}${C(58,48,8,"#fff3c4")}`,
  cimitero:()=>`<rect x="49" y="27" width="100" height="94" fill="#38445f"/>${C(126,48,11,"#fff3cf")}${P("M49 98C80 86 118 88 149 98L149 121L49 121Z","#3f5a48")}${[60,141].map(x=>P(`M${x} 104C${x-9} 84 ${x-3} 60 ${x} 48C${x+3} 60 ${x+9} 84 ${x} 104Z`,"#1f3a33")).join("")}${[[80,102],[101,108],[122,103]].map(([x,y])=>P(`M${x-7} ${y+8}L${x-7} ${y-8}C${x-7} ${y-17} ${x+7} ${y-17} ${x+7} ${y-8}L${x+7} ${y+8}Z`,slope("#b9b6b0"))+S(`M${x} ${y-10}l0 9M${x-3.500} ${y-7}l7 0`,"#6d6a66",1.6)+C(x+9,y+6,2,"#ffb050")).join("")}` });
Object.assign(LAMPS,{
  palla:()=>S("M0 0L0 16","#b9b2ba",2)+[["#ee6247",-150,118],["#ffe07a",-70,150],["#7fc49a",64,150],["#7fb3e5",150,112]].map(([c,x,y])=>P(`M0 38L${x-18} ${y}L${x+18} ${y}Z`,c,'opacity=".16"')).join("")+C(0,38,23,ball("#c3ccd6"))+seq(5,r=>seq(7,k=>{ const y=22+r*8, w=Math.sqrt(Math.max(0,23*23-(y-38)**2)), x=-w+(k+.5)*w*2/7; return `<rect x="${(x-w/9).toFixed(1)}" y="${y-3}" width="${(w/4.5).toFixed(1)}" height="6" fill="${["#fff","#8fa3b5","#dfe9f0","#f3c6d8","#ffe9a8"][(r*3+k*2)%5]}" opacity=".85"/>`; })),
  candele:()=>S("M0 0L-46 34M0 0L46 34M0 0L0 34","#2b1d12",2.4)+E(0,38,54,9,slope("#6b4027"))+E(0,36,54,8,slope("#8f5a36"))+[-46,-24,0,24,46].map(x=>`<rect x="${x-3.5}" y="16" width="7" height="19" fill="#fff6e2"/>`+C(x,9,10,"#ffd98a",'opacity=".35"')+P(`M${x} 2C${x-5} 9 ${x-3} 14 ${x} 14C${x+3} 14 ${x+5} 9 ${x} 2Z`,"#ffb030")).join("") });
Object.assign(THINGS,{
  piccione:{spot:"win",at:"win",vb:"80 84 60 60",d:()=>`<g transform="translate(110 130)">${S("M-3 -2l0 6M4 -2l0 6","#d9442c",2.2)}${P("M-14 -12C-14 -26 6 -28 14 -14L28 -6L12 -2C2 4 -14 0 -14 -12Z",ball("#8d949f"))}${P("M-4 -18C6 -20 14 -12 20 -6C8 -4 -2 -8 -4 -18Z","#6d7480")}${C(-12,-26,8,ball("#76808d"))}${E(-10,-18,7,4,"#5a8a78")}${C(-14,-28,2,"#ff9a3c")}${C(-14,-28,1,"#111")}${P("M-19 -26L-27 -23L-19 -22Z","#d9a24a")}</g>`},
  calendario:{spot:"a",x:326,vb:"296 4 60 82",d:()=>`<g transform="translate(326 10)">${S("M-10 4L0 -4L10 4","#8a8378",1.4)}<rect x="-23" y="4" width="46" height="66" rx="2" fill="#fffaf0"/><rect x="-23" y="4" width="46" height="32" fill="#7fb3d5"/>${P("M-23 36L-8 16L2 28L10 20L23 36Z","#4d8a45")}<text x="0" y="47" font-size="10" fill="#d9442c">1987</text>${seq(3,r=>seq(6,c=>`<rect x="${-19+c*6.6}" y="${51+r*6}" width="4" height="3.4" fill="${c===5?"#d9442c":"#8a8378"}"/>`))}</g>`},
  cinghiale:{spot:"b",x:414,vb:"374 2 80 80",d:()=>`<g transform="translate(414 38)">${P("M-30 -28L30 -28L26 20L0 40L-26 20Z",slope("#6b4027"))}${both(q=>P(`M${q*12} -20L${q*26} -34L${q*24} -10Z`,"#4a3428"))}${E(0,-2,24,23,ball("#5d4334"))}${both(q=>C(q*10,-8,3,"#fff")+C(q*10,-8,1.7,"#111"))}${E(0,12,13,10,ball("#a47a66"))}${both(q=>E(q*4.5,12,2,3,"#3a221a")+P(`M${q*12} 16C${q*18} 14 ${q*19} 6 ${q*17} 1C${q*14} 6 ${q*12} 8 ${q*9} 11Z`,"#fff6e2"))}</g>`},
  corno:{spot:"c",x:622,vb:"596 0 52 80",d:()=>`${S("M622 0L622 12","#c9973f",2)}<rect x="613" y="11" width="18" height="8" rx="3" fill="${slope("#e0b040")}"/>${P("M613 19L631 19C634 38 626 58 606 72C616 54 612 38 613 19Z",ball("#d7261e"))}${S("M617 24C618 38 617 48 613 58","#ff9a86",2.4,'opacity=".7"')}`},
  prosciutto:{spot:"d",x:692,vb:"660 0 64 84",d:()=>`${S("M692 0L692 14","#c9b98a",3)}${P("M686 12L698 12C700 28 718 38 714 60C710 82 676 82 671 60C668 40 684 30 686 12Z",ball("#b8573f"))}${P("M676 58C678 44 688 38 693 34C690 48 700 66 692 74C682 74 675 68 676 58Z","#f3dcc0")}${S("M682 26L704 30M674 46L714 48","#e8dcc0",1.6)}`},
  stufa:{spot:"tv",big:1,vb:"10 100 110 134",d:()=>`<g transform="translate(66 226)">${E(0,2,46,7,"url(#shadow)")}<rect x="-9" y="-120" width="18" height="58" fill="${slope("#4a4650")}"/><rect x="-12" y="-122" width="24" height="7" rx="2" fill="#5b5662"/><rect x="-38" y="-66" width="76" height="58" rx="7" fill="${slope("#3a3640")}"/><rect x="-42" y="-70" width="84" height="8" rx="3" fill="#56515e"/><rect x="-24" y="-54" width="48" height="32" rx="6" fill="#1c161c"/>${P("M-16 -24C-20 -38 -8 -40 -6 -50C2 -44 2 -38 8 -46C16 -38 18 -30 14 -24Z","#ee7a2c")}${P("M-8 -24C-10 -32 -2 -34 0 -40C6 -34 8 -28 6 -24Z","#ffe07a")}${S("M-24 -44L24 -44M-24 -34L24 -34","#3a3640",2)}${S("M-30 -8L-34 3M30 -8L34 3","#2b2730",6)}</g>`},
  bara:{spot:"limone",big:1,vb:"934 92 112 150",d:()=>`<g transform="translate(990 238)">${E(0,1,38,6,"url(#shadow)")}${P("M-20 -136L20 -136L34 -100L22 0L-22 0L-34 -100Z",slope("#5d3720"))}${P("M-16 -130L16 -130L28 -99L18 -6L-18 -6L-28 -99Z",slope("#8f5a36"))}${S("M0 -118L0 -84M-10 -107L10 -107","#e0b040",4)}${both(q=>`<rect x="${q*23-2.5}" y="-66" width="5" height="16" rx="2" fill="#e0b040"/>`)}<rect x="-15" y="-42" width="30" height="14" rx="1" fill="#fff6e2"/><text x="0" y="-32" font-size="8.5" fill="#2b1510">Riserva</text></g>`},
  caffe:{spot:"disco",big:1,vb:"854 132 100 102",d:()=>`<g transform="translate(904 228)">${E(0,1,44,6,"url(#shadow)")}<rect x="-38" y="-40" width="76" height="8" rx="2" fill="${slope("#8f5a36")}"/>${S("M-31 -32L-31 2M31 -32L31 2","#5d3720",6)}<rect x="-28" y="-86" width="56" height="20" rx="5" fill="${slope("#d9442c")}"/><rect x="-24" y="-66" width="48" height="20" fill="${slope("#b9b2ba")}"/><rect x="-30" y="-46" width="60" height="7" rx="2" fill="${slope("#dfe3e6")}"/>${both(q=>`<rect x="${q*12-5}" y="-66" width="10" height="6" fill="#3a343c"/>`+S(`M${q*12} -61L${q*12} -55`,"#4a2412",1.8)+P(`M${q*12-5} -55L${q*12+5} -55L${q*12+4} -47L${q*12-4} -47Z`,"#fffaf0"))}${C(-16,-76,4,"#fff2d8")}${C(0,-76,4,"#fff2d8")}${P("M10 -80l12 0l0 8l-12 0Z","#7a2413")}${seq(3,i=>`<rect x="${-22+i*16}" y="-93" width="11" height="7" rx="2" fill="#fffaf0"/>`)}</g>`} });
/* Il cimelio che nessuno vuole: marmo, mascella, piccione e cartello */
THINGS.benito={spot:"tv",big:1,vb:"8 84 116 150",d:()=>`<g transform="translate(66 226)">${E(0,2,40,7,"url(#shadow)")}<rect x="-30" y="-8" width="60" height="10" rx="2" fill="${slope("#8f8a92")}"/><rect x="-23" y="-50" width="46" height="43" fill="${slope("#a9a3ab")}"/><rect x="-29" y="-56" width="58" height="8" rx="2" fill="${slope("#8f8a92")}"/><rect x="-21" y="-44" width="42" height="12" rx="1" fill="#5d3720"/><text text-anchor="middle" x="0" y="-35" font-size="7.6" fill="#f0c66a">Zio Benito</text>
  ${P("M-34 -56C-34 -72 -20 -78 -10 -80L10 -80C20 -78 34 -72 34 -56Z",slope("#dcd8d2"))}${P("M-11 -92L11 -92L13 -76C6 -70 -6 -70 -13 -76Z",slope("#c2bdb8"))}${P("M-20 -118C-21 -139 21 -139 20 -118C20 -109 21 -101 23 -94C22 -83 12 -79 0 -79C-12 -79 -22 -83 -23 -94C-21 -101 -20 -109 -20 -118Z",slope("#ece8e1"))}${both(q=>E(q*21,-110,3.6,6,"#cfcac3")+E(q*8,-110,4,2.6,"#fffdf8")+S(`M${q*3} -113L${q*14} -117`,"#9d978f",3)+S(`M${q*9} -97C${q*13} -94 ${q*14} -90 ${q*12} -86`,"#b8b2aa",1.3))}
  ${P("M-2.500 -111L2.500 -111L4.500 -101L-4.500 -101Z","#d2cdc5")}${S("M-9 -94C-4 -98 4 -98 9 -94","#8d8780",2.6)}${P("M-13 -90C-6 -93 6 -93 13 -90C13 -82 6 -80 0 -80C-6 -80 -13 -82 -13 -90Z","#f7f4ee",'opacity=".8"')}${S("M12 -132L8 -125L11 -121","#a59f97",1)}
  ${P("M-9 -134C-6 -137 2 -137 4 -133C5 -128 2 -129 1 -125C0 -122 -2 -124 -2 -128C-4 -125 -7 -124 -7 -128C-8 -130 -11 -131 -9 -134Z","#fffef8",'stroke="#b9c2a8" stroke-width=".8"')}${S("M-16 -78L0 -66L16 -78","#7a5a35",1.2)}<g transform="rotate(-5 0 -62)"><rect x="-21" y="-68" width="42" height="12" rx="1" fill="#fff6e2" stroke="#b98a4e" stroke-width=".8"/><text text-anchor="middle" x="0" y="-59.400" font-size="7.4" fill="#c9302c">Da buttare</text></g></g>`};
Object.entries({gatto:"win",cucu:"a",pesce:"b",peperoni:"c",chitarra:"d",tv:"tv",limone:"limone",disco:"disco"}).forEach(([k,p])=>THINGS[k].spot=p);
const flor=(x,y,i)=>seq(5,k=>C((x+Math.cos(k*1.256)*2.1).toFixed(1),(y+Math.sin(k*1.256)*2.1).toFixed(1),1.6,["#e8627a","#f4a531","#7d4a8c"][i%3]))+C(x,y,1.3,"#ffe07a");
Object.assign(WRAPS,{ tratti:{k:"#3f8a5b",tw:"#fff2d8",d:dotsOn((x,y)=>S(`M${x-3} ${y+2}l6 -4`,"#dff0d8",1.6))}, fiori:{k:"#f4e3d6",tw:"#4d8a45",d:dotsOn(flor)}, lutto:{k:"#2b2730",tw:"#d9b25a",d:dotsOn((x,y)=>S(`M${x} ${y-2.8}l0 5.600M${x-1.8} ${y-1}l3.600 0`,"#d9b25a",1.1))} });
/* quadri: due cornici, un soggetto ciascuna, nel riquadro 44x38 centrato in 0,0 */
const GRIGI=o=>({...o,k:undefined,skin:"#d3cec8",hair:"#8f8a86",brow:"#6d6966",top:"#5a565e",wear:"suit",wearC:null,tie:"#2b2730",bow:null,pocket:null,extra:"none",over:"",lips:"#8a8580",eye:"#55504c",hat:"none",ring:0});
const faceIn=o=>`<g transform="translate(0 0) scale(.42)">${person(o)}</g>`;
const PICS={
  estinto:n=>`<rect x="-22" y="-19" width="44" height="38" fill="#bdb8b0"/>${faceIn(GRIGI(KIN[n?15:0]))}${P("M8 -19L18 -19L22 -15L22 -5Z","#17141b")}`,
  pacco:n=>`<rect x="-22" y="-19" width="44" height="38" fill="${n?"#d98a6a":"#6fa3b0"}"/><g transform="translate(0 14) scale(.42)">${parcel(n?6:12,"",n?1:3)}</g>`,
  coppia:n=>`<rect x="-22" y="-19" width="44" height="38" fill="${n?"#a9c0a0":"#ead3a4"}"/>${faceIn({...(n?P0||PACO:N0||NANDO),k:undefined})}`,
  cartoline:n=>`<g transform="translate(-22 -19) scale(.44 .404) translate(-49 -27)">${VIEWS[n?"vulcano":"mare"]()}</g>` };
function frame(n,key){ const id="pic"+(uid++); return `<clipPath id="${id}"><rect x="-22" y="-19" width="44" height="38"/></clipPath><rect x="-28" y="-25" width="56" height="50" rx="3" fill="${slope("#c9973f")}"/><g clip-path="url(#${id})">${PICS[key](n)}</g>`; }
/* mensola: oggetti appoggiati a y 70, tra x 872 e 1012 */
const SHELVES={
  libri:()=>[[880,34,11,"#7a2433"],[892,40,9,"#2c5f9e"],[902,31,12,"#c98f2b"],[915,38,10,"#4d7a3a"],[926,44,8,"#5c2f4a"],[935,33,12,"#b8503a"]].map(([x,h,w,c])=>`<rect x="${x}" y="${70-h}" width="${w}" height="${h}" rx="1" fill="${slope(c)}"/><rect x="${x+2}" y="${76-h}" width="${w-4}" height="3" fill="#f0c66a"/>`).join("")+`<g transform="translate(956 70) rotate(-14)"><rect x="-6" y="-36" width="10" height="36" fill="${slope("#3f8a7a")}"/></g>`+P("M974 70L980 48L998 48L1004 70Z",slope("#b8603a"))+[[980,42],[989,36],[998,42]].map(([x,y])=>C(x,y,9,ball("#4d8a45"))).join(""),
  coppe:()=>[[892,.82],[940,1.12],[988,.82]].map(([x,k])=>`<g transform="translate(${x} 70) scale(${k})"><rect x="-10" y="-8" width="20" height="8" fill="#3a2418"/>${P("M-3 -8L-3 -18L3 -18L3 -8Z","#c9973f")}${P("M-13 -44L13 -44C13 -28 8 -18 0 -17C-8 -18 -13 -28 -13 -44Z",ball("#f4c531"))}${both(q=>S(`M${q*12} -41C${q*22} -42 ${q*21} -28 ${q*9} -26`,"#e0b040",3))}${star5(0,-33,6,"#fff3c4")}</g>`).join(""),
  urna:()=>`${P("M922 70L960 70L956 64L926 64Z",slope("#3a343c"))}${P("M930 64C914 50 918 34 932 30L950 30C964 34 968 50 952 64Z",slope("#6f87a3"))}${P("M930 30L952 30L948 23L934 23Z",slope("#8fa6bf"))}${C(941,20,4,"#e0b040")}<rect x="927" y="42" width="28" height="11" rx="1" fill="#fff6e2"/><text x="941" y="50.500" font-size="8" fill="#2b1510">Prozia</text>${[892,990].map(x=>`<rect x="${x-5}" y="44" width="10" height="26" rx="2" fill="#fff6e2"/>`+C(x,36,11,"#ffd98a",'opacity=".4"')+P(`M${x} 27C${x-5} 34 ${x-3} 41 ${x} 41C${x+3} 41 ${x+5} 34 ${x} 27Z`,"#ffb030")).join("")}`,
  cactus:()=>[[892,"#c9704a"],[940,"#3f8fb5"],[988,"#e0b040"]].map(([x,c],i)=>P(`M${x-13} 52L${x+13} 52L${x+9} 70L${x-9} 70Z`,slope(c))+(i===1?E(x,40,14,13,ball("#4d8a45"))+C(x,27,4,"#e8627a"):`<rect x="${x-6}" y="18" width="12" height="35" rx="6" fill="${slope("#4d8a45")}"/>`+S(`M${x+5} 42C${x+15} 42 ${x+14} 36 ${x+14} 31M${x-5} 38C${x-14} 38 ${x-13} 32 ${x-13} 28`,"#4d8a45",6))).join("") };
const TELS={ oro:["#f4c531","#a87812"], verde:["#4d9a5b","#2c6338"], nero:["#2f2a34","#141118"] };

/* ===== Negozio ===== */
const SHOP=[
  {t:"Tovaglie",s:"cloth",l:[["blu","Quadri blu",1500],["verde","Righe verdi",2000],["limoni","Limoni",4500],["pizzo","Pizzo della nonna",6000],["notte","Notte stellata",9000],["rosa","Quadri rosa",1500],["chili","Peperoncini",5000],["uva","Uva",5500]]},
  {t:"Pareti",s:"wall",l:[["terra","Terracotta",2500],["blu","Blu notte",3500],["rosa","Rosa antico",3500],["maiolica","Maioliche",9000],["oro","Damasco e oro",12000],["sole","Giallo sole",3000],["cielo","Azzurro a pois",3000],["lutto","Lutto elegante",8000]]},
  {t:"Finestra",s:"view",l:[["mare","Vista mare",3000],["monti","Vista montagne",3000],["vulcano","Vista vulcano",7000],["tangenziale","Vista tangenziale",1000],["neve","Nevicata",3500],["trulli","Vista trulli",4500],["cimitero","Vista cimitero",5000]]},
  {t:"Lampadari",s:"lamp",l:[["lanterna","Lanterna",2500],["luci","Lucine colorate",5000],["cristallo","Cristallo",16000],["candele","Ruota di candele",4000],["palla","Palla da discoteca",12000]]},
  {t:"Oggetti",s:"obj",l:[["peperoni","Peperoncini appesi",1500],["cucu","Orologio a cucù",4000],["chitarra","Chitarra",4000],["limone","Pianta di limoni",5000],["pesce","Pesce da parete",6500],["gatto","Gatto alla finestra",8000],["disco","Giradischi",9000],["tv","Televisore",10000],["benito","Zio Benito",2500],["calendario","Calendario del 1987",1500],["corno","Corno portafortuna",2500],["piccione","Piccione alla finestra",3000],["prosciutto","Prosciutto appeso",3500],["cinghiale","Testa di cinghiale",6000],["caffe","Macchina del caffè",7500],["bara","Bara di riserva",9000],["stufa","Stufa a legna",9500]]},
  {t:"Quadri",s:"quadri",l:[["cartoline","Cartoline",2000],["pacco","Ritratti di pacchi",3500],["estinto","I cari estinti",5000],["coppia","Dani e lo zio",6000]]},
  {t:"Mensola",s:"mensola",l:[["libri","Libri mai aperti",2000],["cactus","Cactus",2500],["urna","L'urna della prozia",5500],["coppe","Coppe",10000]]},
  {t:"Pacchi",s:"pack",l:[["giornale","Carta di giornale",2500],["rossa","Carta rossa a pois",4000],["stelle","Carta blu a stelle",6000],["oro","Carta dorata",22000],["tratti","Carta verde a tratti",3000],["fiori","Carta a fiorellini",5000],["lutto","Carta a lutto",8000]]},
  {t:"Dani",s:"nando",l:[["righe","Maglia a righe",2000,{wear:"stripes",top:"#fbf5ea"}],["hawaii","Camicia a fiori",3000,{wear:"floral",top:"#1f8a8a"}],["lana","Maglione della nonna",4000,{wear:"knit",nordic:1,top:"#2f6b5e"}],["smoking","Smoking",8000,{wear:"suit",top:"#24202c",bow:"#d9442c",pocket:"#fffaf0"}],["luccica","Giacca luccicante",11000,{wear:"suit",top:"#8a3fa0",bow:"#f4c531",over:[[-36,66],[-28,80],[-40,88],[-24,94],[34,60],[38,78],[28,90],[42,92],[-31,58]].map(([x,y])=>star5(x,y,4,"#ffe9ff")).join("")}],["stadio","Maglia da stadio",2500,{wear:"stripes",top:"#9cc4e4"}],["chef","Grembiule",3000,{wear:"apron",top:"#c9504a"}],["funerale","Completo da funerale",4500,{wear:"suit",top:"#17151a",tie:"#3a3540",pocket:null}],["pecora","Pelle di pecora",7000,{wear:"fleece",top:"#6b4a36"}]]},
  {t:"Accessori di Dani",s:"nhat",l:[["coppola","Coppola",1500,{hat:"coppola",hatC:"#5c5a50"}],["paglia","Paglietta",2500,{hat:"boater"}],["sole","Occhiali da sole",3500,{glasses:null,eyes:SUN}],["corona","Corona",14000,{hat:"crown"}],["cuoco","Cappello da cuoco",2500,{hat:"bonnet"}],["tirolo","Cappello con la piuma",3000,{hat:"tirol"}],["aureola","Aureola",9000,{hat:"halo"}]]},
  {t:"Zio Paco",s:"zio",l:[["mare","Zio in vacanza",5000,{wear:"floral",top:"#d9762e",hat:"boater",wearC:null}],["smoking","Zio in smoking",7000,{wear:"suit",top:"#24202c",bow:"#d9442c",wearC:null}],["pigiama","Zio in pigiama",3500,{wear:"stripes",top:"#eef2f8",hat:"beanie",wearC:null}],["re","Zio re",20000,{wear:"suit",top:"#7a1f2b",bow:"#f4c531",hat:"crown",wearC:null}]]},
  {t:"Telefono dello zio",s:"tel",l:[["oro","Telefono d'oro",12000],["verde","Telefono verde",4000],["nero","Telefono nero",6000]]},
  {t:"Tutta la famiglia",s:"fam",l:[["party","Cappellini da festa",6000],["sun","Occhiali da sole per tutti",10000],["crown","Corone per tutti",25000],["fiori","Collane di fiori",7000],["chef","Cappelli da cuoco",8000],["baffi","Baffi per tutti",9000],["aureole","Aureole, per portarsi avanti",15000]]}
];
const SLOT=Object.fromEntries(SHOP.map(g=>[g.s,g])), itemOf=(s,k)=>SLOT[s].l.find(x=>x[0]===k), ITEMS=SHOP.flatMap(g=>g.l.map(x=>({s:g.s,k:x[0],n:x[1],p:x[2],id:g.s+"."+x[0]})));
const owned=()=>store.get("owned",[]);
const hasThing=k=>(look("obj")||[]).includes(k);
let N0=null, P0=null;
function dress(){ // rimette i vestiti scelti a Dani e allo zio
  N0??={...NANDO}; P0??={...PACO};
  const put=(o,base,...add)=>{ for(const k in o) delete o[k]; Object.assign(o,base,...add); };
  const a=itemOf("nando",look("nando"))?.[3]||{}, b=itemOf("nhat",look("nhat"))?.[3]||{}; put(NANDO,N0,a,b); NANDO.over=(a.over||"")+(b.eyes||"");
  put(PACO,P0,itemOf("zio",look("zio"))?.[3]||{}); const tl=TELS[look("tel")]; if(tl) PACO.over=P0.over.replace(ball("#d9442c"),ball(tl[0])).replace("#9c2a1a",tl[1]);
  $("zio").innerHTML=person(PACO); $("nando").innerHTML=person(NANDO); $("palFace").innerHTML=person(NANDO); syncDefs();
}
function setTry(t){ TRY=t; dress(); }
const withTry=(t,f)=>{ const old=TRY; setTry(t); const r=f(); setTry(old); return r; };
const placed=k=>[...(EQ.obj||[]).filter(x=>THINGS[x].spot!==THINGS[k].spot),k];
const tryFor=it=>it.s==="obj"?{obj:placed(it.k)}:{[it.s]:it.k};
const isOn=it=>it.s==="obj"?(EQ.obj||[]).includes(it.k):EQ[it.s]===it.k;
function equip(it,on){ if(it.s==="obj") EQ.obj=on?placed(it.k):(EQ.obj||[]).filter(x=>x!==it.k); else if(on) EQ[it.s]=it.k; else delete EQ[it.s]; store.set("equip",EQ); dress(); }
function icon(it){
  const v=(vb,h)=>`<svg viewBox="${vb}" aria-hidden="true">${h}</svg>`, T=f=>withTry(tryFor(it),f);
  if(it.s==="cloth"){ const [a,b,pat,m]=CLOTHS[it.k]; return v("0 0 90 66",`<rect width="90" height="66" rx="6" fill="${a}"/>`+(pat==="motif"?[[18,18],[48,14],[76,24],[30,46],[60,48]].map(([x,y])=>m(x,y,1.1)).join(""):seq(5,i=>`<rect x="${i*18}" width="9" height="66" fill="${b}" opacity=".55"/>`)+(pat==="check"?seq(4,i=>`<rect y="${i*18}" width="90" height="9" fill="${b}" opacity=".55"/>`):""))); }
  if(it.s==="wall") return v("0 0 104 76",wallpaper(WALLS[it.k],104,76));
  if(it.s==="view") return v("49 27 100 74",VIEWS[it.k]());
  if(it.s==="lamp") return v(it.k==="luci"?"-120 -6 240 60":"-62 -4 124 72",LAMPS[it.k]());
  if(it.s==="quadri") return v("-30 -28 122 56",frame(0,it.k)+`<g transform="translate(62 0)">${frame(1,it.k)}</g>`);
  if(it.s==="mensola") return v("868 14 148 68",`<rect x="872" y="70" width="140" height="9" rx="2" fill="${slope("#8f5a36")}"/>`+SHELVES[it.k]());
  if(it.s==="obj") return v(THINGS[it.k].vb,THINGS[it.k].d());
  if(it.s==="pack") return T(()=>v("-58 -72 116 80",parcel(2,"",0)));
  if(it.s==="fam") return T(()=>v("-54 -82 112 140",person(KIN[8])));
  return T(()=>v(it.s==="tel"?"-10 -40 80 90":"-54 -72 112 140",person(it.s==="zio"||it.s==="tel"?PACO:NANDO)));
}
const PV_WHO=[8,1,14,3,5,17,2,18];
function preview(){
  const W=LAYOUT.wide; return room(W,true)+PV_WHO.map((k,i)=>`<g transform="translate(${W.seats[i].x} ${W.seats[i].y})">${person(KIN[k])}</g>`).join("")+table(W,true)+PV_WHO.map((k,i)=>`<g transform="translate(${W.seats[i].bx} ${W.seats[i].by})"><g class="in">${parcel(i,DISHES[reg(k)][0],k)}</g></g>`).join("")+`<g transform="translate(400 430) scale(1.65)">${person(NANDO)}</g><g transform="translate(650 430) scale(1.65)">${person(PACO)}</g>`;
}
let shopTab="cloth", shopSel=null;
function shopView(v,back){
  const own=owned(), money=savings(), g=SLOT[shopTab], it=ITEMS.find(x=>x.id===shopSel);
  setTry(it?tryFor(it):null);
  const act=!it?`<p>Tocca un oggetto per vederlo nella stanza prima di comprarlo.</p>`:`<p><b>${it.n}</b>${own.includes(it.id)?isOn(it)?" · in uso":" · già tuo":" · "+eur(it.p)}</p>`+(own.includes(it.id)?`<button class="buy" data-act="${isOn(it)?"off":"on"}">${isOn(it)?"Togli":"Usa"}</button>`:money>=it.p?`<button class="buy" data-act="buy">Compra per ${eur(it.p)}</button>`:`<span class="miss">Ti mancano ${eur(it.p-money)}</span>`);
  const pv=preview(); setTry(null);
  const top=v.querySelector(".items")?.scrollTop||0;
  v.innerHTML=`<div class="top">${back}<h2>Negozio</h2><p>Nel salvadanaio: <b>${eur(money)}</b>. Comprati ${own.length} oggetti su ${ITEMS.length}.</p></div>
    <div class="shop"><div class="prev"><svg viewBox="0 0 1040 590" aria-label="Anteprima della stanza">${pv}</svg><div class="act">${act}</div></div>
    <div class="side_"><div class="tabs">${SHOP.map(x=>`<button data-tab="${x.s}" class="${x.s===shopTab?"on":""}">${x.t}</button>`).join("")}</div>
    <div class="items">${ITEMS.filter(x=>x.s===shopTab).map(x=>`<button class="item ${x.id===shopSel?"sel":""}" data-item="${x.id}">${icon(x)}<b>${x.n}</b><em class="${own.includes(x.id)?"mine_":money>=x.p?"can_":""}">${own.includes(x.id)?isOn(x)?"In uso":"Tuo":eur(x.p)}</em></button>`).join("")}</div></div></div>`;
  v.querySelector(".items").scrollTop=top;
}
function shopClick(b){
  if(b.dataset.tab){ shopTab=b.dataset.tab; shopSel=null; } else if(b.dataset.item) shopSel=b.dataset.item;
  else { const it=ITEMS.find(x=>x.id===shopSel); if(!it) return; if(b.dataset.act==="buy"){ if(savings()<it.p||owned().includes(it.id)) return; save_(-it.p); store.set("owned",[...owned(),it.id]); equip(it,true); sfx.win(); toast(`Comprato: ${it.n}`); } else { equip(it,b.dataset.act==="on"); sfx.tap(); } }
  shopView($("view"),`<button class="mini" data-go="home">Indietro</button>`); syncDefs();
}

/* ===== Stanza ===== */
function wallpaper([a,b,pat,m],W,wall){
  const n=Math.ceil(W/52); let s=`<rect width="${W}" height="${wall}" fill="${a}"/>`+seq(n,i=>`<rect x="${i*52}" width="26" height="${wall}" fill="${b}"/>`);
  const at=(f)=>seq(n,i=>f(i*52+13,44)+f(i*52+39,94));
  if(pat==="leaf") s+=at((x,y)=>P(`M${x} ${y-10}c-7 8 -7 14 0 20c7 -6 7 -12 0 -20Z`,m,'opacity=".28"'));
  if(pat==="dot") s+=seq(n*2,i=>seq(Math.ceil(wall/34),r=>C(i*26+(r%2)*13,r*34+14,2.6,m,'opacity=".55"')));
  if(pat==="damask") s+=at((x,y)=>P(`M${x} ${y-17}C${x-13} ${y-4} ${x-11} ${y+7} ${x} ${y+17}C${x+11} ${y+7} ${x+13} ${y-4} ${x} ${y-17}ZM${x} ${y-9}C${x+6} ${y-1} ${x+5} ${y+5} ${x} ${y+9}C${x-5} ${y+5} ${x-6} ${y-1} ${x} ${y-9}Z`,m,'opacity=".42" fill-rule="evenodd"'));
  if(pat==="tile") s+=seq(Math.ceil(W/40),i=>seq(Math.ceil(wall/40),r=>{ const x=i*40+20,y=r*40+20; return `<rect x="${x-19}" y="${y-19}" width="38" height="38" fill="${(i+r)%2?"#f8f2e2":"#e9f0f0"}"/>`+P(`M${x} ${y-14}L${x+5} ${y-5}L${x+14} ${y}L${x+5} ${y+5}L${x} ${y+14}L${x-5} ${y+5}L${x-14} ${y}L${x-5} ${y-5}Z`,m,'opacity=".75"')+C(x,y,3.4,"#f4c531")+both(q=>both(z=>C(x+q*18,y+z*18,3,m,'opacity=".6"'))); }));
  return s;
}
function floor_(W,H,wall,wide,a,b){ return `<rect width="${W}" height="${H}" fill="#7a3f27"/>`+seq(wide?9:12,r=>seq(2,k=>`<rect x="${k?W-(wide?190:100)+(r%2)*24:-24+(r%2)*24}" y="${wall+r*54}" width="${wide?190:100}" height="52" fill="${r%2?a:b}" opacity=".8"/>`)); }
function room(L,wide){
  const {W,H}=L, wall=wide?250:140; if(THEME?.room) return THEME.room(W,H,wall,wide);
  const WL=WALLS[look("wall")]||WALLS.base, xmas=THEME?.id==="natale", view=VIEWS[THEME?.view||(xmas?"neve":look("view"))]||VIEWS.base;
  let s=scacchi(W,H,wall,wide)+wallpaper(WL,W,wall);
  const zh=wide?70:44, passo=wide?65:33; // zoccolo di legno a doghe
  s+=`<rect y="${wall-zh}" width="${W}" height="${zh}" fill="${WL[4]}"/>`+seq(Math.ceil(W/passo),i=>S(`M${i*passo} ${wall-zh}V${wall}`,dark(WL[4],.35),2.5))+`<rect x="-9" y="${wall-zh-8}" width="${W+18}" height="9" fill="#fff2d2" stroke="${INK}" stroke-width="3"/><rect x="-9" y="${wall-5}" width="${W+18}" height="6" fill="${INK}"/>`;
  const win=`<rect x="40" y="18" width="118" height="112" rx="4" fill="${slope("#8f5a36")}"/>${view()}${S("M99 27L99 121M49 74L149 74","#8f5a36",5)}${P("M36 14C60 40 58 84 40 134L28 134L28 14Z",slope("#b8402c"))}${P("M162 14C138 40 140 84 158 134L170 134L170 14Z",slope("#b8402c"))}<rect x="24" y="9" width="150" height="8" rx="4" fill="#c9973f"/>${["gatto","piccione"].filter(hasThing).map(k=>THINGS[k].d()).join("")}`;
  const shelf=`<rect x="872" y="70" width="140" height="9" rx="2" fill="${slope("#8f5a36")}"/>${SHELVES[look("mensola")]?SHELVES[look("mensola")]():`${[[886,"#4d7a3a"],[906,"#7a2433"],[926,"#c98f2b"]].map(([x,c])=>P(`M${x-7} 70L${x-7} 46C${x-7} 40 ${x-3} 38 ${x-3} 32L${x-3} 24L${x+3} 24L${x+3} 32C${x+3} 38 ${x+7} 40 ${x+7} 46L${x+7} 70Z`,ball(c))+`<rect x="${x-6}" y="50" width="12" height="11" fill="#fff2d8"/>`).join("")}${E(966,64,21,6,ball("#e8dcc4"))}${E(966,54,17,10,ball("#dc8a2e"))}${C(957,48,8,ball("#e39a34"))}${C(973,47,8,ball("#d97a24"))}`}`;
  if(wide){
    s+=inked(win)+(xmas?`<g transform="translate(958 246)">${inked(TREE)}</g>`:inked(shelf));
    if(PICS[look("quadri")]) s+=[234,772].map((x,n)=>`<g transform="translate(${x} 41)">${inked(frame(n,look("quadri")))}</g>`).join("");
    else s+=inked([[232,"#e8c08a"],[770,"#b9cbb6"]].map(([x,c],n)=>`<rect x="${x-26}" y="16" width="56" height="50" rx="3" fill="${slope("#c9973f")}"/><rect x="${x-20}" y="22" width="44" height="38" fill="${c}"/>${n?P(`M${x-20} 60L${x-6} 38L${x+4} 50L${x+12} 42L${x+24} 60Z`,"#5a7d62"):C(x-4,40,6,"#8a5a3a")+C(x+9,40,6,"#c98a5e")+P(`M${x-14} 60C${x-12} 46 ${x+4} 46 ${x+5} 60ZM${x} 60C${x+1} 47 ${x+17} 47 ${x+19} 60Z`,"#4a2c3a")}`).join(""));
    for(const k in THINGS) if(THINGS[k].spot!=="win"&&hasThing(k)&&!(THEME?.deco&&!["limone","disco"].includes(THINGS[k].spot))&&!(xmas&&["limone","disco"].includes(THINGS[k].spot))) s+=inked(THINGS[k].d());
  } else {
    s+=`<g transform="translate(-5 3) scale(.4)">${inked(win)}</g><g transform="translate(${W-1016*.4} 3) scale(.4)">${xmas?`<g transform="translate(948 170) scale(.7)">${inked(TREE)}</g>`:inked(shelf)}</g>`;
    [["cucu",128],["pesce",86],["peperoni",268],["chitarra",316],["calendario",128],["cinghiale",86],["corno",268],["prosciutto",316]].forEach(([k,x])=>{ if(hasThing(k)&&!THEME?.deco) s+=`<g transform="translate(${x-THINGS[k].x*.34} 1) scale(.34)">${inked(THINGS[k].d())}</g>`; });
  }
  s+=(THEME?.deco?.(W,wall,wide)||"")+`<rect width="${W}" height="${H}" fill="url(#lamp)" opacity=".6"/>`;
  return s+`<g transform="translate(${W/2} 0) scale(${wide?1:.7})">${inked((LAMPS[THEME?.lamp||(xmas?"luci":look("lamp"))]||LAMPS.base)())}</g>`;
}
const TREE=E(0,0,52,8,"url(#shadow)")+`<rect x="-8" y="-22" width="16" height="22" fill="#5d3720"/>`+[[-18,66,64],[-66,54,60],[-112,40,56]].map(([y,w,h])=>P(`M0 ${y-h}L${w} ${y}C${w*.4} ${y+9} ${-w*.4} ${y+9} ${-w} ${y}Z`,ball("#2f6b45"))).join("")+[[-38,-26],[-10,-22],[22,-28],[46,-22],[-28,-70],[4,-66],[32,-74],[-18,-116],[14,-114],[0,-94],[-6,-46],[24,-50]].map(([x,y],i)=>C(x,y,5.5,ball(["#d9442c","#f4c531","#3f8fb5","#fffaf0"][i%4]))).join("")+star5(0,-172,14,"#f4c531");

/* ===== Serate a tema ===== */
const THEMES={
  natale:{id:"natale",name:"Pranzo di Natale",d:"Albero, neve e panettone. A metà pranzo si apre un regalo sotto l'albero: può andare bene o male.",who:7,
    dishes:[["Cappone ripieno","Tronchetto"],["Micooula","Seupa"],["Panettone","Mostarda"],["Zelten","Canederli"],["Pandoro","Mandorlato"],["Gubana","Brovada e muset"],["Pandolce","Natalini in brodo"],["Tortellini in brodo","Cotechino"],["Panforte","Ricciarelli"],["Panpepato","Torciglione"],["Frustingo","Vincisgrassi"],["Pangiallo","Abbacchio"],["Parrozzo","Calcionetti"],["Cardone in brodo","Caragnoli"],["Struffoli","Capitone"],["Cartellate","Purcidduzzi"],["Baccalà e cruschi","Calzoncelli"],["Petrali","Crocette di fichi"],["Buccellato","Sfincione"],["Papassini","Culurgiones"]],
    async event(){ const low=closed().filter(b=>b.prize.side==="low"&&b!==G.boxes[G.mine]), hi=closed().filter(b=>b.prize.side==="high"&&!b.prize.mystery), good=low.length&&(chance(.6)||!hi.length); if(!low.length&&!hi.length) return;
      show("Fermi tutti: sotto l'albero c'è un regalo per te.",{who:"happy"}); await buttons([["Scartalo",1,true]]); const p=pick(good?low:hi).prize, v=p.value; p.value=good?5000:Math.round(v/2); p.changed=true; draw(); good?sfx.win():sfx.high(); show(good?`Che bello! ${eur(v)} diventano ${eur(p.value)}.`:`Carbone. ${eur(v)} diventano ${eur(p.value)}.`,{who:good?"happy":"angry"}); await sleep(2300); }},
  mare:{id:"mare",name:"Ferragosto in spiaggia",d:"Tavolata sulla sabbia. A un certo punto arriva un'onda e rimescola tutti i pacchi, anche il tuo.",who:4,room:beach,
    dishes:[["Vitello tonnato","Acciughe al verde"],["Mocetta","Fontina e mele"],["Insalata di riso","Cotoletta fredda"],["Carne salada","Strudel"],["Sarde in saor","Baccalà mantecato"],["Frico","Prosciutto e melone"],["Focaccia di Recco","Cappon magro"],["Piadina","Erbazzone"],["Panzanella","Cocomero"],["Torta al testo","Bruschette"],["Olive ascolane","Moscioli"],["Pollo coi peperoni","Supplì"],["Arrosticini","Porchetta"],["Caciocavallo","Scamorza"],["Caprese","Impepata di cozze"],["Friselle","Panzerotti"],["Cialledda","Peperoni cruschi"],["Tartufo di Pizzo","'Nduja"],["Granita","Caponata"],["Pane frattau","Bottarga"]],
    async event(){ const c=closed(), p=shuffle(c.map(b=>b.prize)); c.forEach((b,i)=>{ b.prize=p[i]; b.peek=false; b.told=null; }); show("Un'onda!"); $("scene").classList.add("wave"); tone(120,0,1.1,"triangle",.14); await sleep(1300); $("scene").classList.remove("wave"); draw(); show("I premi si sono rimescolati tra i pacchi chiusi. Anche nel tuo.",{who:"angry"}); await buttons([["E adesso?",1,true]]); }},
  nozze:{id:"nozze",name:"Il matrimonio",d:"Si sposa mezza famiglia. Chi prende il bouquet raddoppia il premio nel suo pacco.",who:18,room:garden,
    dishes:[["Bignole","Vitello tonnato"],["Fonduta","Tegole"],["Risotto giallo","Torta Paradiso"],["Canederli","Strudel"],["Tiramisù","Bigoli"],["Cjarsons","Presnitz"],["Pansoti","Canestrelli"],["Lasagne","Zuppa inglese"],["Cantucci","Crostini neri"],["Strangozzi","Torcolo"],["Vincisgrassi","Crescia"],["Tonnarelli","Maritozzo"],["Confetti","Timballo"],["Cavatelli","Pezzata"],["Delizia al limone","Sfogliatella"],["Orecchiette","Bocconotto"],["Strazzate","Lagane e ceci"],["Nacatole","Fileja"],["Cassata","Cannolo"],["Caschettas","Malloreddus"]],
    async event(){ const c=others().filter(i=>!G.boxes[i].prize.mystery&&G.boxes[i].prize.value>0); if(!c.length) return; show("Gli sposi lanciano il bouquet…",{who:"happy"}); for(let k=0;k<6;k++){ const j=pick(c); mood(j,"x-h",400); person_(j).classList.add("star"); sfx.tick(); await sleep(170+k*50); person_(j).classList.remove("star"); }
      const i=pick(c), b=G.boxes[i], p=b.prize; p.value*=2; p.changed=true; draw(); mood(i,"x-h",2600); bubble(i,"L'ho preso io!",2400); sfx.win(); show(`Lo prende ${KIN[b.who].n}: il premio in ${b.name} raddoppia. Il tabellone ti dice qual è.`,{who:"happy"}); await buttons([["Interessante",1,true]]); }}
};
function beach(W,H,wall,wide){
  const k=wide?1:.55;
  return `<rect width="${W}" height="${H}" fill="${slope("#ecd29a")}"/><rect width="${W}" height="${wall*.62}" fill="url(#day)"/>${C(W*.14,wall*.24,34*k,"#fff3c4")}${E(W*.3,wall*.16,56*k,13*k,"#fff",'opacity=".7"')}${E(W*.78,wall*.24,66*k,14*k,"#fff",'opacity=".7"')}<rect y="${wall*.56}" width="${W}" height="${wall*.4}" fill="${slope("#3f9fc4")}"/>`+
  seq(12,i=>S(`M${(i*97+20)*W/1040} ${wall*(.63+(i%4)*.075)}q${8*k} ${-5*k} ${16*k} 0q${8*k} ${5*k} ${16*k} 0`,"#dff1f2",2,'opacity=".7"'))+P(`M0 ${wall*.94}C${W*.2} ${wall*.86} ${W*.35} ${wall} ${W*.5} ${wall*.93}C${W*.7} ${wall*.86} ${W*.85} ${wall} ${W} ${wall*.92}L${W} ${wall*1.1}L0 ${wall*1.1}Z`,"#e9cf97")+S(`M0 ${wall*.94}C${W*.2} ${wall*.86} ${W*.35} ${wall} ${W*.5} ${wall*.93}C${W*.7} ${wall*.86} ${W*.85} ${wall} ${W} ${wall*.92}`,"#fff",4)+
  `<g transform="translate(${W*.88} ${wall*.6}) scale(${k})">${P("M0 0L0 -58L34 -4ZM-5 0L-5 -46L-26 -4Z","#fffaf0")}${P("M-34 2L40 2L28 16L-22 16Z",slope("#d9442c"))}</g>`+
  seq(26,i=>C((i*173%1040)*W/1040,wall*1.12+(i*97%(H-wall*1.12)),2,"#c9a866",'opacity=".6"'))+
  (wide?`<g transform="translate(62 250)">${star5(0,0,17,"#ee8a5a")}</g><g transform="translate(985 226)">${C(0,0,22,"#fffaf0")}${seq(3,i=>P("M0 0L-6 -22A22 22 0 0 1 12 -18Z",["#d9442c","#f4c531","#3f8fb5"][i],`transform="rotate(${i*120})"`))}</g>`:"")+
  `<g transform="translate(${W/2} 0) scale(${wide?1:.62})">${P("M-120 46C-110 -14 110 -14 120 46C100 36 80 36 60 46C40 36 20 36 0 46C-20 36 -40 36 -60 46C-80 36 -100 36 -120 46Z",slope("#fffaf0"))}${P("M-60 46C-50 6 -30 -2 0 2C-20 14 -22 30 -20 41C-34 36 -48 38 -60 46ZM60 46C50 6 30 -2 0 2C20 14 22 30 20 41C34 36 48 38 60 46Z",slope("#d9442c"))}</g><rect width="${W}" height="${H}" fill="url(#lamp)" opacity=".45"/>`;
}
/* pavimento a scacchi in prospettiva, come nella trattoria */
function scacchi(W,H,wall,wide){
  const n=wide?18:12, m=wide?8:12, cx=W/2, y=k=>wall+(H-wall)*Math.pow(k/m,1.35), x=(i,k)=>cx+(i-n/2)*W/n*(1.05+.75*(y(k)-wall)/(H-wall)); let d="";
  for(let k=0;k<m;k++) for(let i=k%2;i<n;i+=2) d+=`M${x(i,k).toFixed(1)} ${y(k).toFixed(1)}L${x(i+1,k).toFixed(1)} ${y(k).toFixed(1)}L${x(i+1,k+1).toFixed(1)} ${y(k+1).toFixed(1)}L${x(i,k+1).toFixed(1)} ${y(k+1).toFixed(1)}Z`;
  return `<rect width="${W}" height="${H}" fill="${slope("#c9784e")}"/>`+P(d,"#ecd2a4",'opacity=".8"');
}
function garden(W,H,wall,wide){
  const k=wide?1:.6, rose=(x,y,r,c)=>C(x,y,r,ball(c))+C(x,y,r*.4,"#fff",'opacity=".45"');
  return `<rect width="${W}" height="${H}" fill="${slope("#6f9a56")}"/><rect width="${W}" height="${wall*.8}" fill="${slope("#f0b9a0")}"/>${C(W*.2,wall*.3,26*k,"#fff0d0")}${P(`M0 ${wall*.62}C${W*.25} ${wall*.35} ${W*.4} ${wall*.6} ${W*.6} ${wall*.5}C${W*.8} ${wall*.38} ${W*.9} ${wall*.55} ${W} ${wall*.45}L${W} ${wall}L0 ${wall}Z`,slope("#8fae6a"))}`+
  seq(15,i=>C(i*W/14,wall*.86,44*k,ball(i%2?"#4d7f45":"#437540")))+seq(30,i=>rose((i*W/29),wall*(.74+(i*7%5)*.05),6*k,["#fffaf0","#f3b3bb","#e8808f"][i%3]))+
  seq(14,r=>`<rect x="0" y="${wall+r*60}" width="${W}" height="30" fill="#7ca661" opacity=".5"/>`)+
  `<g transform="translate(${W/2} 0) scale(${wide?1:.62})">${S("M-150 180C-150 0 150 0 150 180","#fffaf0",10)}${seq(19,i=>{ const a=Math.PI*(1-i/18), x=Math.cos(a)*150, y=178-Math.sin(a)*133; return rose(x.toFixed(0),y.toFixed(0),11,["#fffaf0","#f3b3bb","#e8808f","#fbe0c8"][i%4]); })}</g>`+
  `<g transform="translate(${W/2} 0) scale(${wide?1.5:.62} ${wide?1:.7})">${LAMPS.luci()}</g><rect width="${W}" height="${H}" fill="url(#lamp)" opacity=".6"/>`;
}
