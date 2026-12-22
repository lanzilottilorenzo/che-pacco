/* ===== Disegno: colori e sfumature ===== */
const mix=(a,b,k)=>{ const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), x=p(a), y=p(b); return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,"0")).join(""); };
const lite=(c,k)=>mix(c,"#fff4dc",k), dark=(c,k)=>mix(c,"#210d16",k);
let DEFS=""; const seen=new Set();
function grad(kind,c){
  const id=kind+c.slice(1);
  if(!seen.has(id)){ seen.add(id);
    const st=(a,b,d)=>`<stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${d}"/>`;
    DEFS+= kind==="k" ? `<radialGradient id="${id}" cx=".38" cy=".32" r=".85">${st(lite(c,.42),lite(c,.06),mix(c,"#8c3a22",.42))}</radialGradient>` : kind==="b" ? `<radialGradient id="${id}" cx=".36" cy=".28" r=".85">${st(lite(c,.38),c,dark(c,.38))}</radialGradient>`
                      : `<linearGradient id="${id}" x1="0" y1="0" x2=".55" y2="1">${st(lite(c,.24),c,dark(c,.42))}</linearGradient>`; }
  return `url(#${id})`;
}
const skinG=c=>grad("k",c), ball=c=>grad("b",c), slope=c=>grad("s",c);
const P=(d,fill,extra="")=>`<path d="${d}" fill="${fill}" ${extra}/>`;
const S=(d,stroke,w,extra="")=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const C=(x,y,r,fill,extra="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const E=(x,y,rx,ry,fill,extra="")=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
const both=f=>f(-1)+f(1);

/* ===== Capelli: [dietro, davanti] ===== */
const HAIR={
  short:(c,w,h)=>["",P(`M${-w-2} 2C${-w-6} ${-h*1.66} ${w+6} ${-h*1.66} ${w+2} 2C${w} -8 ${w-2} -14 ${w-6} -19C6 -13 -8 -14 ${-w+7} -20C${-w+3} -14 ${-w} -8 ${-w-2} 2Z`,ball(c))+S(`M-12 -31C-4 -35 8 -35 16 -29`,lite(c,.35),2,'opacity=".6"')],
  slick:(c,w,h)=>["",P(`M${-w-1} 0C${-w-6} ${-h*1.68} ${w+6} ${-h*1.7} ${w+1} 0C${w-1} -12 ${w-5} -21 8 -25C-6 -27 ${-w+4} -20 ${-w-1} 0Z`,ball(c))+S("M-14 -27C-6 -36 6 -37 15 -32M-8 -27C0 -33 9 -33 18 -27",lite(c,.4),1.4,'opacity=".7"')],
  curls:(c,w,h)=>["",seq(11,i=>{const a=Math.PI*(1.04-.108*i+.0);return C((Math.cos(a)*(w+1)).toFixed(1),(-Math.sin(a)*h*.86-5).toFixed(1),8.5,ball(c));})+seq(6,i=>C(-16+i*6.4,-27-(i%2)*3,7.5,ball(c)))],
  big:(c,w,h)=>[seq(17,i=>{const a=Math.PI*(1.36-.107*i);return C((Math.cos(a)*(w+11)).toFixed(1),(-Math.sin(a)*(h+7)-2).toFixed(1),12.5,ball(c));})+both(s=>C(s*(w+5),32,12,ball(c))),
    seq(8,i=>{const a=Math.PI*(.93-.123*i);return C((Math.cos(a)*(w-1)).toFixed(1),(-Math.sin(a)*h*.82-6).toFixed(1),8.5,ball(c));})],
  part:(c,w)=>["",P(`M0 -36C-22 -40 ${-w-8} -22 ${-w-3} 6C${-w+1} -8 -14 -16 -1 -24C12 -16 ${w-1} -8 ${w+3} 6C${w+8} -22 22 -40 0 -36Z`,ball(c))+S(`M-1 -35L-1 -25`,dark(c,.5),1.2)+S("M-9 -31C-17 -28 -22 -20 -24 -12M8 -31C16 -28 21 -21 23 -13",lite(c,.4),1.4,'opacity=".6"')],
  bun:(c,w,h)=>[C(0,-41,12,ball(c))+S("M-6 -45C-2 -49 5 -48 7 -43",lite(c,.4),1.5,'opacity=".7"'),HAIR.part(c,w,h)[1]],
  long:(c,w,h)=>[P(`M${-w-5} -10C${-w-8} -52 ${w+8} -52 ${w+5} -10C${w+8} 18 ${w+12} 40 ${w+8} 66C12 74 -12 74 ${-w-8} 66C${-w-12} 40 ${-w-8} 18 ${-w-5} -10Z`,slope(c)),HAIR.part(c,w,h)[1]],
  bob:(c,w,h)=>[P(`M${-w-6} -8C${-w-9} -52 ${w+9} -52 ${w+6} -8C${w+9} 10 ${w+9} 20 ${w+5} 31C14 35 -14 35 ${-w-5} 31C${-w-9} 20 ${-w-9} 10 ${-w-6} -8Z`,slope(c)),
    P(`M${-w-4} 8C${-w-9} ${-h*1.66} ${w+9} ${-h*1.66} ${w+4} 8C${w} -6 ${w-2} -12 ${w-4} -16C8 -12 -6 -14 -12 -23C-15 -15 ${-w+1} -8 ${-w-4} 8Z`,ball(c))],
  braids:(c,w,h)=>["",HAIR.part(c,w,h)[1]+both(s=>seq(5,i=>E(s*(w+4+Math.sin(i)),14+i*10,6.5-i*.4,7,ball(c)))+C(s*(w+4),62,4,"#d9442c")+P(`M${s*(w+1)} 64L${s*(w+9)} 74L${s*(w-1)} 74Z`,c))],
  bald:(c,w)=>["",both(s=>E(s*(w+1),-3,5.5,11,ball(c)))+E(-8,-22,9,5,"#fff",'opacity=".35" transform="rotate(-24 -8 -22)"')],
  none:()=>["",""]
};
/* ===== Cappelli ===== */
const HAT={
  tirol:()=>P("M-23 -22C-22 -52 -9 -53 0 -47C9 -53 22 -52 23 -22Z",ball("#3f6b3a"))+P("M-23.500 -30C-8 -25 8 -25 23.500 -30L23.500 -22L-23.500 -22Z","#7d2a24")+E(0,-21,37,6.5,slope("#345a31"))+S("M19 -30C28 -44 30 -56 25 -68",  "#f3ead6",5)+S("M19 -30C27 -44 28 -55 25 -66","#b9442c",1.6),
  boater:()=>P("M-22 -26L-21 -46C-8 -50 8 -50 21 -46L22 -26Z",slope("#efcf85"))+P("M-22 -34C-8 -30 8 -30 22 -34L22 -25L-22 -25Z","#c9302c")+E(0,-24,38,6.5,slope("#e8c273"))+E(0,-25.500,24,2.5,"#a8843f",'opacity=".5"')+P("M16 -28L31 -14L26 -11L15 -22Z","#c9302c"),
  sailor:()=>P("M-29 -21C-36 -46 -10 -49 0 -49C10 -49 36 -46 29 -21Z",ball("#24457a"))+P("M-28 -26C-10 -32 10 -32 28 -26L28 -17C10 -24 -10 -24 -28 -17Z","#16294b")+P("M-25 -18C-10 -26 10 -26 25 -18C16 -9 -16 -9 -25 -18Z","#0e1a30")+S("M-16 -17C-6 -20 4 -20 10 -19","#7d93b8",1.5)+C(0,-32,5,"#f4c531")+S("M0 -35L0 -29M-2.500 -31C-2 -29 2 -29 2.500 -31","#7a5300",1.2),
  coppola:(c="#7a6a52")=>P("M-31 -15C-36 -43 -8 -50 9 -47C32 -46 38 -29 32 -14C12 -25 -12 -25 -31 -15Z",ball(c))+S("M-20 -34C-8 -44 12 -44 24 -34M-4 -46C-6 -38 -6 -32 -5 -24M14 -45C14 -38 15 -32 17 -23",dark(c,.35),1,'opacity=".5"')+P("M-30 -16C-12 -28 14 -28 33 -15C31 -7 22 -8 16 -11C0 -17 -14 -16 -25 -9C-31 -9 -32 -13 -30 -16Z",slope(dark(c,.25)))+C(3,-47,2.5,dark(c,.3)),
  berritta:()=>P("M-29 -10C-33 -46 -4 -53 14 -48C37 -43 50 -20 47 20C40 24 34 16 32 -2C28 -19 -12 -23 -29 -10Z",ball("#2b2630"))+S("M-24 -14C-10 -24 20 -22 31 -5",  "#4c4354",3)+S("M10 -42C28 -36 38 -20 41 8","#5b5266",1.6,'opacity=".7"'),
  bonnet:()=>seq(6,i=>C(-21+i*8.4,-36-Math.sin((i+.5)/6*3.14)*8,11,ball("#f6f0e6")))+P("M-28 -29C-10 -37 10 -37 28 -29L27 -18C10 -26 -10 -26 -27 -18Z",slope("#ece2d0"))+S("M-24 -24C-8 -31 8 -31 24 -24","#c9302c",1.6),
  scarf:(c="#6b2737",w=26,h=31)=>`<path fill-rule="evenodd" d="M${-w-7} 8C${-w-14} -56 ${w+14} -56 ${w+7} 8C${w+4} 28 12 40 0 42C-12 40 ${-w-4} 28 ${-w-7} 8ZM0 -23C-17 -23 ${-w+2} -10 ${-w+2} 4C${-w+2} 22 -12 31 0 31C12 31 ${w-2} 22 ${w-2} 4C${w-2} -10 17 -23 0 -23Z" fill="${ball(c)}"/>`+[[-22,-26],[-6,-36],[12,-35],[25,-22],[-31,-6],[31,-4],[-28,17],[28,18]].map(([x,y])=>C(x,y,3,"#e8a13a")+C(x,y,1.2,"#fff2d8")).join("")+P("M-5 38L-15 54L-3 49L4 55L13 53L5 38Z",slope(c))+C(0,39,5,ball(c)),
  cone:()=>P("M-26 -20C-17 -32 -12 -64 3 -67C13 -66 17 -34 26 -20Z",ball("#4a3b35"))+S("M-19 -30C-6 -25 8 -25 20 -30","#d9442c",3.4)+S("M-14 -42C-4 -38 8 -38 15 -43","#f4c531",2.6)+E(0,-19,34,6.5,slope("#3e312c"))+S("M22 -24C30 -14 30 -4 33 6M26 -22C36 -14 36 -6 40 2","#d9442c",2),
  flowers:()=>seq(9,i=>{const a=Math.PI*(.95-.1125*i),x=Math.cos(a)*27,y=-Math.sin(a)*27-6,c=["#f0627b","#fff0c9","#f4a531"][i%3];return E(x+4,y+3,5,3,"#4d8a45",`transform="rotate(${i*40} ${x} ${y})"`)+seq(5,k=>C(x+Math.cos(k*1.257)*3.6,y+Math.sin(k*1.257)*3.6,3,c))+C(x,y,2.2,"#8c4a12");}),
  beanie:()=>C(0,-52,8.5,ball("#f6efe0"))+P("M-29 -18C-32 -54 32 -54 29 -18Z",ball("#b3252e"))+S("M-25 -34L-19 -41L-13 -34L-7 -41L-1 -34L5 -41L11 -34L17 -41L23 -34","#fff2d8",2.2)+P("M-30 -26C-10 -33 10 -33 30 -26L30 -14C10 -22 -10 -22 -30 -14Z",slope("#fff2d8"))+seq(9,i=>S(`M${-24+i*6} ${-27-Math.sin((i+.5)/9*3.14)*4}l0 8`,"#cdbb98",1.2)),
  buttero:()=>P("M-22 -24C-22 -50 -10 -52 0 -47C10 -52 22 -50 22 -24Z",ball("#7b5232"))+P("M-22 -32C-8 -27 8 -27 22 -32L22 -23L-22 -23Z","#2d1b12")+P("M-46 -26C-30 -16 30 -16 46 -26C40 -10 -40 -10 -46 -26Z",slope("#6b4529")),
  shades:()=>both(s=>P(`M${s*2} -29C${s*8} -33 ${s*20} -31 ${s*22} -25C${s*20} -16 ${s*7} -16 ${s*2} -25Z`,slope("#2a1c22")))+S("M-18 -28L-12 -22M6 -29L12 -23","#fff",1.6,'opacity=".5"')+S("M-3 -27L3 -27","#d8a640",2),
  flower:()=>seq(6,k=>C(23+Math.cos(k*1.047)*5.5,-21+Math.sin(k*1.047)*5.5,4.6,ball("#d62839")))+C(23,-21,3.2,"#f4c531"),
  none:()=>""
};
/* ===== Barbe ===== */
const BEARD={
  full:(c,w,h)=>P(`M${-w-1} 0C${-w-1} 24 ${-w*.7} ${h+9} 0 ${h+10}C${w*.7} ${h+9} ${w+1} 24 ${w+1} 0C${w-3} 10 14 11 8 14C4 12 -4 12 -8 14C-14 11 ${-w+3} 10 ${-w-1} 0Z`,ball(c))+S(`M-12 26C-10 32 -8 35 -5 37M12 26C10 32 8 35 5 37M0 29L0 38`,lite(c,.35),1.2,'opacity=".6"'),
  long:(c,w,h)=>P(`M${-w-1} 0C${-w-3} 26 -20 ${h+18} 0 ${h+27}C20 ${h+18} ${w+3} 26 ${w+1} 0C${w-3} 10 14 11 8 14C4 12 -4 12 -8 14C-14 11 ${-w+3} 10 ${-w-1} 0Z`,ball(c))+S("M-13 27C-11 38 -8 44 -4 50M13 27C11 38 8 44 4 50M0 30L0 52",dark(c,.25),1.2,'opacity=".5"'),
  stubble:(c,w,h)=>P(`M${-w} 2C${-w} 14 ${-w*.72} ${h} 0 ${h}C${w*.72} ${h} ${w} 14 ${w} 2C${w-4} 12 12 11 8 13C4 11 -4 11 -8 13C-12 11 ${-w+4} 12 ${-w} 2Z`,c,'opacity=".32"'),
  goatee:c=>P("M-9 24C-8 36 -4 41 0 41C4 41 8 36 9 24C4 28 -4 28 -9 24Z",ball(c)), none:()=>""
};
const MUST={ thick:c=>P("M0 12C-6 9 -17 12 -20 20C-12 22 -5 20 0 17C5 20 12 22 20 20C17 12 6 9 0 12Z",ball(c)),
  curl:c=>P("M0 12C-6 10 -14 13 -18 17C-22 19 -26 16 -25 11C-29 17 -25 24 -18 22C-11 21 -4 19 0 16C4 19 11 21 18 22C25 24 29 17 25 11C26 16 22 19 18 17C14 13 6 10 0 12Z",ball(c)),
  thin:c=>P("M0 14C-5 12 -11 14 -14 17C-8 18 -4 17 0 16C4 17 8 18 14 17C11 14 5 12 0 14Z",c), none:()=>"" };
/* ===== Vestiti: disegnati dentro la sagoma del corpo ===== */
const flowersOn=(a,b)=>[[-34,66],[-22,56],[-27,82],[-10,76],[4,88],[12,68],[26,58],[33,76],[22,86],[-40,90]].map(([x,y],i)=>seq(5,k=>C(x+Math.cos(k*1.257)*3,y+Math.sin(k*1.257)*3,2.3,i%2?a:b))+C(x,y,1.7,"#f4c531")).join("");
const WEAR={
  suit:(c,o)=>P("M-15 38L0 80L15 38Z",slope("#f7f1e6"))+(o.tie?P("M-4 47L4 47L6 74L0 82L-6 74Z",slope(o.tie))+P("M-5 43L5 43L3 50L-3 50Z",dark(o.tie,.15)):"")+(o.bow?P("M0 48L-12 42L-12 55ZM0 48L12 42L12 55Z",slope(o.bow))+C(0,48.5,3,o.bow):"")+both(s=>P(`M${s*14} 38L${s*25} 50L${s*18} 58L${s*24} 62L${s*2} 96L0 82Z`,slope(dark(c,.18))))+(o.pocket?P("M22 70L34 68L33 73L23 75Z",o.pocket):""),
  vest:(c,o)=>both(s=>P(`M${s*13} 40L${s*29} 47C${s*33} 62 ${s*34} 80 ${s*35} 97L${s*1} 97L${s*2} 76Z`,slope(c)))+S("M0 60L0 97",dark(c,.4),1)+both(s=>P(`M0 48L${s*13} 38L${s*16} 47L${s*6} 57Z`,"#fffaf0",'stroke="#cbbd9f" stroke-width=".8"'))+seq(3,i=>C(4,76+i*8,2.1,o.btn||"#f4c531")),
  stripes:c=>seq(6,i=>S(`M-52 ${54+i*9}C-20 ${48+i*9} 20 ${48+i*9} 52 ${54+i*9}`,c,4))+P("M-14 38L0 54L14 38Z","#e6b48c"),
  checks:c=>seq(9,i=>S(`M${-44+i*11} 40L${-48+i*12} 98`,c,3.4,'opacity=".55"'))+seq(5,i=>S(`M-50 ${52+i*11}L50 ${52+i*11}`,c,3.4,'opacity=".55"'))+both(s=>P(`M0 49L${s*14} 37L${s*19} 47L${s*7} 60Z`,"#fff2d8",`stroke="${c}" stroke-width="1"`)),
  knit:(c,o)=>P("M-15 32C-6 38 6 38 15 32L17 46C6 52 -6 52 -17 46Z",slope(lite(c,.12)))+seq(8,i=>S(`M${-13+i*3.700} 37l0 9`,dark(c,.3),.9))+(o.nordic?S("M-46 66L-38 58L-30 66L-22 58L-14 66L-6 58L2 66L10 58L18 66L26 58L34 66L42 58","#fff2d8",3)+S("M-46 73L46 73","#fff2d8",2)+seq(9,i=>P(`M${-40+i*10} 80l4 4l-4 4l-4 -4Z`,"#fff2d8")):seq(6,i=>S(`M${-30+i*12} 54C${-33+i*12} 62 ${-27+i*12} 68 ${-30+i*12} 76C${-33+i*12} 84 ${-27+i*12} 90 ${-30+i*12} 98`,lite(c,.2),2.2,'opacity=".55"'))),
  apron:(c,o)=>(o.flor?flowersOn("#fff0c9","#f08a9b"):"")+P("M-15 38C-10 50 10 50 15 38Z",o.skinC)+P("M-19 62C-6 66 6 66 19 62L30 98L-30 98Z",slope("#fbf5e8"))+S("M-19 62L-15 41M19 62L15 41","#fbf5e8",4.5)+P("M-9 78L9 78L8 90L-8 90Z","#efe4cd",'stroke="#d8c8a6" stroke-width="1"'),
  floral:(c,o)=>flowersOn("#fff0c9","#f6b1b8")+P("M-16 38C-10 56 10 56 16 38Z",o.skinC)+S("M-17 40C-10 58 10 58 17 40",lite(c,.5),2.6),
  shawl:(c,o)=>P("M-50 97C-46 64 -26 46 -10 41L0 72L10 41C26 46 46 64 50 97L22 97L0 74L-22 97Z",slope(o.shawl))+seq(6,i=>S(`M${-44+i*8} ${70+i*2}l-4 -8M${44-i*8} ${70+i*2}l4 -8`,lite(o.shawl,.45),1.6))+C(0,72,4,ball("#f4c531")),
  fleece:()=>both(s=>seq(5,r=>seq(3,k=>C(s*(12+k*9+r*.8),50+r*11,7.5,ball("#efe3c8"))))),
  leather:(c,o)=>P("M-14 38C-9 56 9 56 14 38L10 97L-10 97Z",slope("#f4ede0"))+P("M-14 38C-9 52 9 52 14 38Z",o.skinC)+both(s=>P(`M${s*14} 38L${s*28} 48L${s*20} 66L${s*9} 60Z`,slope(lite(c,.12)))+S(`M${s*10} 62L${s*10} 97`,"#c9c2b4",1.8,'stroke-dasharray="2 1.6"')),
  dress:(c,o)=>P("M-19 37C-14 62 14 62 19 37Z",o.skinC)+S("M-20 40C-14 65 14 65 20 40",lite(c,.4),3),
  tee:(c,o)=>P("M-13 38C-8 50 8 50 13 38Z",o.skinC)+S("M-14 39C-8 53 8 53 14 39",dark(c,.3),2.6),
  cape:(c,o)=>P("M-50 97C-48 60 -26 44 -12 40L-3 97Z",slope(o.cape))+P("M50 97C48 60 26 44 12 40L3 97Z",slope(o.cape))+S("M-12 41L-3 97M12 41L3 97",lite(o.cape,.35),2)+S("M-10 48C-4 54 4 54 10 48","#f4c531",2.4)
};
const EXTRA={
  coral:()=>seq(9,i=>{const a=Math.PI*(.1+.1*i);return C(Math.cos(a)*15,38+Math.sin(a)*15,3,ball("#e0402f"));})+P("M-1 53C-4 60 0 66 3 70C6 64 4 58 2 53Z",ball("#d11f2b")),
  gold:()=>S("M-14 40C-9 56 9 56 14 40","#e9b93a",1.8)+C(0,53,3,ball("#f4c531")),
  chili:()=>[[-10,50,24],[-4,54,8],[3,54,-10],[10,50,-26]].map(([x,y,r])=>P(`M${x} ${y}C${x-4} ${y+6} ${x-3} ${y+13} ${x} ${y+17}C${x+4} ${y+12} ${x+4} ${y+5} ${x} ${y}Z`,ball("#d7261e"),`transform="rotate(${r} ${x} ${y})"`)+C(x,y,1.8,"#4d8a45")).join("")+S("M-15 41C-9 55 9 55 15 41","#7a5a35",1.5),
  scarfNeck:()=>P("M-17 40C-6 48 6 48 17 40L14 52C5 57 -5 57 -14 52Z",slope("#d9442c"))+P("M-3 53L-13 72L-1 66L7 73L6 53Z",slope("#c43a24")),
  silver:()=>both(s=>C(s*7,49,3.4,ball("#dfe3e6"))+seq(3,i=>C(s*22,62+i*10,2.6,ball("#dfe3e6")))),
  none:()=>""
};

/* ===== Un personaggio: la testa è centrata in (0,0) ===== */
let uid=0;
function person(o){
  const w=o.w||26, h=o.h||31, j=o.j??.74, sk=o.skin, id="clip"+(uid++), ln=dark(sk,.5), bw=o.bw||(o.f?42:47), brow=o.brow||dark(o.hair,.25);
  const head=`M${-w} -5C${-w} ${-h*1.32} ${w} ${-h*1.32} ${w} -5C${w} 13 ${w*j} ${h} 0 ${h}C${-w*j} ${h} ${-w} 13 ${-w} -5Z`;
  const body=`M${-bw} 100C${-bw} 63 ${-bw*.72} 48 -13 41L13 41C${bw*.72} 48 ${bw} 63 ${bw} 100Z`;
  const [hb,hf]=HAIR[o.style||"none"](o.hair,w,h), q={...o,skinC:skinG(sk)}, n=o.nose||1;
  const eye=s=>E(s*10.5,-1,6,o.f?5.9:5.3,"#fffdf6")+C(s*10.5+.6,-.4,3.7,o.eye||"#5a3620")+C(s*10.5+.6,-.4,2,"#160a08")+C(s*10.5-.7,-2,1.2,"#fff")+S(`M${s*10.5-6.500} -2.500C${s*10.5-4} -8.500 ${s*10.5+4} -8.500 ${s*10.5+6.500} -2.500`,ln,o.f?2.4:1.7)+(o.f?S(`M${s*16.500} -4L${s*19.500} -7`,ln,1.7):"");
  return `<clipPath id="${id}"><path d="${body}"/></clipPath>`+
  `<g class="arms">${both(s=>S(`M${s*(bw-9)} 70L${s*(bw+7)} 40L${s*(bw+1)} 8`,dark(o.top,.12),14)+C(s*(bw+1),0,8,skinG(sk))+S(`M${s*(bw+1)-4} -4l-3 -6M${s*(bw+1)} -5l0 -7M${s*(bw+1)+4} -4l3 -6`,sk,3.6))}</g>`+
  `<g class="bob">${hb}${P(body,slope(o.top))}<g clip-path="url(#${id})">${WEAR[o.wear](o.top,q)}${P(body,"url(#sideShade)")}</g>`+
  P("M-10 20L-11 42C-6 49 6 49 11 42L10 20Z",slope(dark(sk,.14)))+P("M-10 27C-4 35 6 35 10 26L10 34C5 41 -5 41 -10 35Z",dark(sk,.45),'opacity=".45"')+EXTRA[o.extra||"none"]()+
  both(s=>E(s*w,2,5.5,8,skinG(sk))+S(`M${s*w} -2C${s*(w+3)} 0 ${s*(w+2)} 4 ${s*w} 6`,ln,1.1,'opacity=".6"')+(o.ring?C(s*(w+1),13,o.ring,"none",'stroke="#f0bd3a" stroke-width="2.2"'):""))+
  P(head,skinG(sk))+P(head,"url(#sideShade)")+both(s=>E(s*15,11,7,4.6,"#e2473a",`opacity="${o.f?.3:.2}"`))+
  (o.old?S("M-12 -18C-5 -20 5 -20 12 -18M-9 -22.500C-4 -24 4 -24 9 -22.500",ln,1,'opacity=".45"')+both(s=>S(`M${s*19} -1l${s*4} -2M${s*19} 2l${s*4} 1M${s*9} 11C${s*13} 14 ${s*14} 18 ${s*13} 21`,ln,1,'opacity=".5"')):"")+
  BEARD[o.beard||"none"](o.hair,w,h)+
  `<g class="e0">${both(eye)}</g><g class="lid">${both(s=>E(s*10.5,-1,6.8,6.8,dark(sk,.07))+S(`M${s*10.5-6} 1C${s*10.5-3} 4 ${s*10.5+3} 4 ${s*10.5+6} 1`,ln,1.8))}</g>`+
  `<g class="eh">${both(s=>S(`M${s*10.5-6} 1C${s*10.5-4} -6 ${s*10.5+4} -6 ${s*10.5+6} 1`,ln,2.6))}</g>`+
  both(s=>`<g class="br br${s<0?"l":"r"}">${S(`M${s*4.500} -10.500C${s*9} -14.500 ${s*14} -14 ${s*17.500} -9.500`,brow,o.f?2.4:3.8)}</g>`)+
  P(`M${-1.500*n} 0C${-3*n} 7 ${-6.500*n} 9 ${-5*n} 13C${-2*n} 16 ${3*n} 16 ${5.500*n} 13C${7*n} 9 ${3*n} 7 ${1.500*n} 0Z`,skinG(lite(sk,.07)))+S(`M${-5*n} 13C${-2*n} 16 ${3*n} 16 ${5.500*n} 12.500`,ln,1.3,'opacity=".7"')+E(-.5,9,1.7*n,2.4*n,"#fff",'opacity=".32"')+
  `<g class="m0">${o.f?P("M-9 19.500C-3 19 3 19 9 19.500C4 27 -4 27 -9 19.500Z",o.lips||"#b93a3f")+S("M-9.500 19C-4 22.500 4 22.500 9.500 19",dark("#b93a3f",.4),1):S("M-9.500 19.500C-4 26 4.500 26 10 19",dark(sk,.62),2.3)}</g>`+
  `<g class="mh">${P("M-11 18C-4 20 4 20 11 18C10 30 -10 30 -11 18Z","#6d1a20",`stroke="${ln}" stroke-width="1"`)}${P("M-9.500 19.500C-4 21 4 21 9.500 19.500L9 22.500C4 24 -4 24 -9 22.500Z","#fffaf0")}${E(0,26,5,2.2,"#e2656b")}</g>`+
  `<g class="ms">${S("M-7 25C-3 20 3 20 7 25",dark(sk,.62),2.4)}</g><g class="mm">${S("M-7 22C0 25 6 23 11 17",dark(sk,.62),2.4)}</g>`+
  MUST[o.must||"none"](o.hair)+hf+
  (o.glasses?both(s=>`<rect x="${s*11-8.5}" y="-8" width="17" height="15" rx="${o.glasses==="round"?7.5:4}" fill="#cfe6ea" fill-opacity=".22" stroke="${o.gcol||"#3a2418"}" stroke-width="2"/>`+S(`M${s*11-4} 2l5 -6`,"#fff",1.3,'opacity=".7"'))+S("M-2.500 -2C-1 -3.500 1 -3.500 2.500 -2",o.gcol||"#3a2418",2):"")+
  HAT[o.hat||"none"](o.hatC,w,h)+(o.over||"")+`</g>`;
}

/* ===== I parenti, nello stesso ordine delle righe dei piatti ===== */
const KIN=[
  {n:"Zio Aldo",say:"Con garbo, per favore.",skin:"#eab994",hair:"#8d8a88",style:"slick",must:"curl",glasses:"round",gcol:"#b98a2e",wear:"suit",top:"#6d2438",bow:"#e0b040",pocket:"#fff2d8",old:1,j:.7},
  {n:"Cugina Corinne",say:"Quassù nevica, sai?",f:1,skin:"#f6cfb4",hair:"#e0b050",style:"braids",hat:"beanie",eye:"#3f7fa8",wear:"knit",nordic:1,top:"#b3252e",w:25},
  {n:"Cugino Gianmaria",say:"Dai che ho una call!",skin:"#d99f72",hair:"#33221b",style:"slick",beard:"stubble",glasses:"square",gcol:"#1c1c24",wear:"suit",top:"#2a3c66",tie:"#7fb3d5",pocket:"#f7f1e6",j:.86},
  {n:"Zio Sepp",say:"In quota si ragiona meglio.",skin:"#f2bd9d",hair:"#b5582a",style:"short",beard:"full",must:"thick",hat:"tirol",eye:"#4b8a72",wear:"vest",top:"#f4ecdc",vestC:1,w:28,bw:52},
  {n:"Cugino Alvise",say:"Attento all'acqua alta!",skin:"#dfa87c",hair:"#5a3a22",style:"short",hat:"boater",wear:"stripes",top:"#fbf5ea",eye:"#4f7f96",j:.84,bw:50},
  {n:"Nonna Jole",say:"Copriti, che tira vento.",f:1,skin:"#efc3a4",hair:"#d9d4cc",style:"none",hat:"scarf",hatC:"#6b2737",wear:"shawl",top:"#3d3a4c",shawl:"#33584f",old:1,nose:1.15,brow:"#a39c94",eye:"#5f7f8e",lips:"#c06a62"},
  {n:"Nonno Baciccia",say:"Costa caro lo spago, eh.",skin:"#d49468",hair:"#f0ece3",style:"none",beard:"full",must:"thick",hat:"sailor",wear:"knit",top:"#24395c",old:1,nose:1.3,eye:"#3f7fa8",brow:"#e6e0d4",w:27},
  {n:"Zia Ivana",say:"Ma hai già mangiato?",f:1,skin:"#f1bd9a",hair:"#a8452a",style:"curls",hat:"bonnet",wear:"apron",flor:1,top:"#d8627a",ring:4.5,w:28,bw:47,eye:"#6b7a35"},
  {n:"Cugino Lapo",say:"Un'è mica colpa mia!",skin:"#dba274",hair:"#6b4426",style:"short",beard:"stubble",hat:"buttero",wear:"checks",top:"#efe3cb",chk:"#b8492e",extra:"scarfNeck",nose:1.15,j:.84},
  {n:"Cugina Chiara",say:"Io me la sento bene.",f:1,skin:"#9a6242",hair:"#2a1a16",style:"big",hat:"flowers",wear:"dress",top:"#4f8a5b",extra:"gold",w:25,lips:"#a83a48"},
  {n:"Zio Nazzareno",say:"Dopo suono qualcosa.",skin:"#e6b08a",hair:"#77706a",style:"bald",glasses:"square",must:"thick",wear:"suit",top:"#7a5a34",bow:"#2f6b5e",old:1,nose:1.2,w:28,j:.88},
  {n:"Cugina Sabrina",say:"Aò, io ve l'avevo detto.",f:1,skin:"#cf9266",hair:"#241619",style:"bob",hat:"shades",wear:"leather",top:"#2b242b",ring:7,lips:"#c2202f",extra:"gold"},
  {n:"Zio Berardo",say:"Le pecore stanno bene, grazie.",skin:"#c98a5e",hair:"#8b8178",style:"short",beard:"long",must:"thick",hat:"coppola",hatC:"#5c5a50",wear:"fleece",top:"#6d5a45",old:1,nose:1.2,bw:52,w:27},
  {n:"Cugino Nico",say:"Sì, esisto davvero.",skin:"#c08256",hair:"#1f1614",style:"short",beard:"goatee",must:"thin",hat:"cone",wear:"cape",cape:"#39424f",top:"#f1e6d0",j:.7},
  {n:"Zia Assunta",say:"Tocca il cornetto, presto!",f:1,skin:"#dba077",hair:"#2c1914",style:"big",wear:"dress",top:"#c92d3a",extra:"coral",ring:5.5,w:28,bw:48,lips:"#c81f2e"},
  {n:"Nonna Nunzia",say:"Ti vedo sciupato, mangia.",f:1,skin:"#d9a47c",hair:"#e4e0da",style:"bun",glasses:"round",gcol:"#8a5a2c",wear:"apron",flor:1,top:"#4d74a8",old:1,nose:1.15,brow:"#aaa39a",lips:"#b8605a",w:27},
  {n:"Zio Rocco",say:"Io non parlo, osservo.",skin:"#bd7f54",hair:"#2a1c18",style:"short",must:"thick",beard:"stubble",hat:"coppola",hatC:"#3d3436",wear:"vest",top:"#efe6d6",vestC:2,nose:1.2,j:.9},
  {n:"Cugino Mimmo",say:"Piccante, il mio!",skin:"#b0744a",hair:"#1c1210",style:"curls",beard:"full",must:"thick",wear:"tee",top:"#f2ede2",extra:"chili",bw:52,w:27,j:.86},
  {n:"Zia Carmela",say:"Che spettacolo, signori!",f:1,skin:"#c98c62",hair:"#17100f",style:"long",hat:"flower",wear:"floral",top:"#e08a1e",ring:6,extra:"gold",lips:"#b51d2c",w:25},
  {n:"Nonno Efisio",say:"Piano piano si apre tutto.",skin:"#c78a60",hair:"#ece8e0",style:"none",must:"curl",beard:"stubble",hat:"berritta",wear:"vest",top:"#fbf6ea",vestC:3,extra:"silver",old:1,nose:1.2,brow:"#d8d2c8"}
];
const VESTS=["","#8a2f2a","#5a4632","#2b2630"];
for(const k of KIN){ if(k.vestC){ const c=VESTS[k.vestC]; k.wearC=c; } }
const baseVest=WEAR.vest, baseChecks=WEAR.checks;
WEAR.vest=(c,o)=>baseVest(o.wearC||c,o); WEAR.checks=(c,o)=>baseChecks(o.chk||c,o);
WEAR.stripes=(f=>(c,o)=>f("#27518c",o))(WEAR.stripes);
const PACO={skin:"#d9a070",hair:"#5b5048",style:"short",must:"thick",hat:"coppola",hatC:"#6b4a2c",wear:"vest",wearC:"#7a2b24",top:"#f1e8d6",old:1,nose:1.3,w:29,j:.9,bw:52,
  over:P("M33 -17C45 -18 48 -8 48 6C48 20 45 30 33 30C27 29 27 17 32 16C36 15 37 11 37 6C37 1 36 -3 32 -4C27 -5 27 -16 33 -17Z",ball("#d9442c"))+C(36,24,8.500,ball("#d9a070"))+S("M41 32C54 44 44 56 54 70C58 78 50 88 56 98","#9c2a1a",2.6)};

/* ===== Pacchi: la base è centrata in (0,0) ===== */
const TWINE=["#d9442c","#2f6b5e","#24457a","#8a4b1f","#a63c6b"];
function wrapName(t){
  if(t.length<=9||!t.includes(" ")) return [t];
  const w=t.split(" "); let best=null;
  for(let i=1;i<w.length;i++){ const a=w.slice(0,i).join(" "), b=w.slice(i).join(" "), m=Math.max(a.length,b.length); if(!best||m<best[0]) best=[m,a,b]; }
  return best.slice(1);
}
function parcel(i,name,who){
  const tw=TWINE[who%5], k=["#c8925a","#cf9c62","#bd874f"][who%3], L=wrapName(name), fs=Math.min(12.5,72/(Math.max(1,...L.map(x=>x.length))*.56)).toFixed(1);
  const lab=(y,s,fill)=>L.map((t,n)=>`<text x="0" y="${y+(n-(L.length-1)/2)*s*1.02+s*.35}" font-size="${s}" fill="${fill}">${t}</text>`).join("");
  const front=P("M-43 -44L43 -44L42 0L-42 0Z",slope(k));
  return E(0,1,52,8,"url(#shadow)")+
  `<g class="shut">${front}<g class="leak">${E(0,-50,50,24,"url(#glow)")}</g><g class="lid2">${P("M-43 -44L43 -44L35 -60L-35 -60Z",slope(lite(k,.2)))}${S("M-43 -44L43 -44",lite(k,.45),1.2)}${P("M-7 -60L7 -60L8.500 -44L-8.500 -44Z","#ecd2a4",'opacity=".75"')}</g>`+
    '<g class="twine">'+S("M-42.500 -22L42.500 -22M0 -44L0 0M0 -60L0 -44",tw,2.4)+S("M-42.500 -21L42.500 -21","#fff",.8,'opacity=".5" stroke-dasharray="3 3"')+
    S("M0 -52C-12 -64 -19 -54 0 -52C12 -64 19 -54 0 -52M0 -52L-9 -46M0 -52L9 -46",tw,2.6)+"</g>"+
    `<g transform="rotate(${[-1.6,1.2,-.7,1.8][who%4]} 0 -20)"><rect x="-38" y="-35" width="76" height="31" rx="2" fill="#4a2c12" opacity=".25" transform="translate(1 2)"/><rect x="-38" y="-35" width="76" height="31" rx="2" fill="#fff6e2"/><rect x="-36" y="-33" width="72" height="27" rx="1" fill="none" stroke="${tw}" stroke-width="1" stroke-dasharray="4 2.500"/>${lab(-19.5,Number(fs),"#2b1d12")}</g>`+
    `<g class="pnum">${C(-34,-49,9.5,ball("#d9442c"))}${C(-34,-49,7.4,"none",'stroke="#ffe9c9" stroke-width=".9"')}<text x="-34" y="-45" font-size="11.5" fill="#fff6e2">${i+1}</text></g>`+
    `<g class="peek"><rect x="4" y="-66" width="44" height="14" rx="3" fill="#1d6a52"/><text class="pt" x="26" y="-55.500" font-size="9.500" fill="#fff6e2"></text></g></g>`+
  `<g class="opened">${P("M-36 -58L36 -58L43 -42L-43 -42Z",dark(k,.62))}`+
    `<g class="gold" transform="translate(0 -14) scale(1 .7)">${E(0,-56,46,26,"url(#glow)")}${[-20,-7,7,20].map((x,n)=>`<g transform="translate(${x} -46) rotate(${(n-1.5)*13})"><rect x="-9" y="-27" width="18" height="30" rx="1.500" fill="${n%2?"#8fc58c":"#6fae7a"}" stroke="#3d7a50" stroke-width="1"/><circle cx="0" cy="-15" r="4.500" fill="#dff0cf"/></g>`).join("")}${[-27,-13,0,14,27].map(x=>E(x,-45,8,4.500,ball("#f4c531"),'stroke="#a87812" stroke-width=".8"')).join("")}</g>`+
    `<g class="dust">${E(-8,-47,8,3.6,ball("#b9774a"),'stroke="#6b3d1f" stroke-width=".8"')}${S("M14 -58C16 -66 24 -66 22 -72","#e8dcc4",1.2,'stroke-dasharray="1.500 2.500"')}${P("M24 -75C19 -81 14 -76 22 -73ZM24 -75C29 -81 34 -76 26 -73Z","#d9cdb8")}</g>`+
    P("M-43 -44L-55 -34L-47 -30L-36 -44Z",slope(lite(k,.12)))+P("M43 -44L55 -34L47 -30L36 -44Z",slope(dark(k,.1)))+front+
    `<rect class="tagbg" x="-41" y="-41" width="82" height="24" rx="3"/><text class="amt" x="0" y="-23" font-size="17"></text>${`<text x="0" y="-5.500" font-size="${Math.min(10.5,78/((name.length||1)*.55)).toFixed(1)}" fill="#fff6e2">${name}</text>`}</g>`;
}

/* ===== Stanza e tavola ===== */
const LAYOUT={
  wide:{W:1040,H:700,table:[150,890,918,122,232,712],mine:[520,686,1.28],
    seats:[...Array.from({length:8},(_,i)=>({x:180+97.1*i,y:150,bx:180+97.1*i,by:292,s:1,bs:1,side:"t"})),
      ...[-1,1].flatMap(d=>Array.from({length:6},(_,k)=>{const y=296+k*64,e=150-28*(y-232)/480,X=v=>d<0?v:1040-v;return {x:X(e-34-(k%2?52:0)),y,bx:X(e+53),by:y+58,s:.96,bs:.98,side:d<0?"l":"r"};}))]},
  tall:{W:400,H:760,table:[74,326,342,58,128,772],mine:[200,752,1],
    seats:[...Array.from({length:4},(_,i)=>({x:95+70*i,y:76,bx:95+70*i,by:172,s:.78,bs:.76,side:"t"})),
      ...[-1,1].flatMap(d=>Array.from({length:8},(_,k)=>{const y=206+k*61,e=74-14*(y-128)/640,X=v=>d<0?v:400-v;return {x:X(e-28),y,bx:X(e+38),by:y+44,s:.7,bs:.74,side:d<0?"l":"r"};}))]}
};
function room(L,wide){
  const {W,H}=L, [tl,tr,br,bl,ty,by]=L.table, wall=wide?250:140;
  let s=`<rect width="${W}" height="${H}" fill="#7a3f27"/>`;
  s+=seq(wide?9:12,r=>seq(2,k=>`<rect x="${k?W-(wide?190:100)+(r%2)*24:-24+(r%2)*24}" y="${wall+r*54}" width="${wide?190:100}" height="52" fill="${r%2?"#8c4a2e":"#94532f"}" opacity=".8"/>`));
  s+=`<rect width="${W}" height="${wall}" fill="#3a7566"/>`+seq(Math.ceil(W/52),i=>`<rect x="${i*52}" width="26" height="${wall}" fill="#437f6f"/>`+P(`M${i*52+13} 34c-7 8 -7 14 0 20c7 -6 7 -12 0 -20Z`,"#e8c778",'opacity=".28"')+P(`M${i*52+39} 84c-7 8 -7 14 0 20c7 -6 7 -12 0 -20Z`,"#e8c778",'opacity=".28"'));
  s+=`<rect y="${wall-70}" width="${W}" height="70" fill="${slope("#6b4027")}"/><rect y="${wall-74}" width="${W}" height="7" fill="#8f5a36"/>`;
  if(wide){
    s+=`<g><rect x="40" y="18" width="118" height="112" rx="4" fill="${slope("#8f5a36")}"/><rect x="49" y="27" width="100" height="94" fill="url(#sky)"/>${C(124,48,11,"#fff0c2")}${P("M49 104L66 84L78 96L92 70L112 98L126 86L149 106L149 121L49 121Z","#27324f")}${[[60,108],[74,110],[98,106],[118,110],[134,112]].map(([x,y])=>`<rect x="${x}" y="${y}" width="4" height="5" fill="#ffcf62"/>`).join("")}${S("M99 27L99 121M49 74L149 74","#8f5a36",5)}${P("M36 14C60 40 58 84 40 134L28 134L28 14Z",slope("#b8402c"))}${P("M162 14C138 40 140 84 158 134L170 134L170 14Z",slope("#b8402c"))}<rect x="24" y="9" width="150" height="8" rx="4" fill="#c9973f"/></g>`;
    s+=`<g><rect x="872" y="70" width="140" height="9" rx="2" fill="${slope("#8f5a36")}"/>${[[886,"#4d7a3a"],[906,"#7a2433"],[926,"#c98f2b"]].map(([x,c])=>P(`M${x-7} 70L${x-7} 46C${x-7} 40 ${x-3} 38 ${x-3} 32L${x-3} 24L${x+3} 24L${x+3} 32C${x+3} 38 ${x+7} 40 ${x+7} 46L${x+7} 70Z`,ball(c))+`<rect x="${x-6}" y="50" width="12" height="11" fill="#fff2d8"/>`).join("")}${E(966,64,21,6,ball("#e8dcc4"))}${E(966,54,17,10,ball("#dc8a2e"))}${C(957,48,8,ball("#e39a34"))}${C(973,47,8,ball("#d97a24"))}</g>`;
    s+=[[232,"#e8c08a"],[770,"#b9cbb6"]].map(([x,c],n)=>`<rect x="${x-26}" y="16" width="56" height="50" rx="3" fill="${slope("#c9973f")}"/><rect x="${x-20}" y="22" width="44" height="38" fill="${c}"/>${n?P(`M${x-20} 60L${x-6} 38L${x+4} 50L${x+12} 42L${x+24} 60Z`,"#5a7d62"):C(x-4,40,6,"#8a5a3a")+C(x+9,40,6,"#c98a5e")+P(`M${x-14} 60C${x-12} 46 ${x+4} 46 ${x+5} 60ZM${x} 60C${x+1} 47 ${x+17} 47 ${x+19} 60Z`,"#4a2c3a")}`).join("");
  }
  s+=`<rect width="${W}" height="${H}" fill="url(#lamp)"/>`;
  const X=W/2, z=wide?1:.7;
  s+=`<g transform="translate(${X} 0) scale(${z})">${S("M0 0L0 14","#2b1d12",3)}${P("M-12 14L12 14L44 46C20 54 -20 54 -44 46Z",ball("#d9442c"))}${E(0,47,43,6.5,"#ffe9a8")}${C(0,50,8,"#fffbe6")}</g>`;
  return s;
}
function table(L,wide){
  const [tl,tr,br,bl,ty,by]=L.table, nx=wide?26:12, ny=wide?17:26, pv=v=>v/(v+(1-v)*(wide?1.7:1.25));
  const pt=(u,v)=>{const t=pv(v),l=tl+(bl-tl)*t,r=tr+(br-tr)*t;return `${(l+(r-l)*u).toFixed(1)} ${(ty+(by-ty)*t).toFixed(1)}`;};
  const cell=(a,b,c,d)=>`M${pt(a,b)}L${pt(c,b)}L${pt(c,d)}L${pt(a,d)}Z`;
  let cols="",rows="";
  for(let i=0;i<nx;i+=2) cols+=cell(i/nx,0,(i+1)/nx,1);
  for(let k=0;k<ny;k+=2) rows+=cell(0,k/ny,1,Math.min(1,(k+1)/ny));
  const all=cell(0,0,1,1);
  let s=`<path d="${all}" fill="#1c0b0b" opacity=".45" transform="translate(0 9)" stroke="#1c0b0b" stroke-width="14"/>`+P(all,"#fff3df")+P(cols,"#cf3a2c",'opacity=".52"')+P(rows,"#cf3a2c",'opacity=".52"')+P(all,"url(#cloth)")+S(`M${pt(0,1)}L${pt(0,0)}L${pt(1,0)}L${pt(1,1)}`,"#fff8ea",5)+S(`M${pt(0,1)}L${pt(0,0)}L${pt(1,0)}L${pt(1,1)}`,"#d9b98a",2,'stroke-dasharray="1 6"');
  if(wide){
    s+=`<g class="props">`;
    s+=`<g transform="translate(318 676)">${E(4,0,30,7,"url(#shadow)")}${P("M-20 -10C-20 -40 -7 -46 -6 -66L-6 -84L6 -84L6 -66C7 -46 20 -40 20 -10C20 2 -20 2 -20 -10Z",ball("#3f6b3a"))}${P("M-20.500 -12C-21 -32 -15 -36 -11 -42C-4 -38 4 -38 11 -42C15 -36 21 -32 20.500 -12C20 3 -20 3 -20.500 -12Z",ball("#d9ab5c"))}${S("M-18 -24C-6 -19 6 -19 18 -24M-20 -13C-6 -8 6 -8 20 -13M-8 -39L-10 0M8 -39L10 0","#a87b35",1.3)}<rect x="-6.500" y="-88" width="13" height="9" rx="2" fill="#8a2433"/></g>`;
    s+=`<g transform="translate(378 682)">${E(0,0,18,5,"url(#shadow)")}${S("M0 -2L0 -20","#e9f1ef",3)}${E(0,-2,11,3,"#e9f1ef",'opacity=".8"')}${P("M-12 -46C-14 -26 -8 -20 0 -20C8 -20 14 -26 12 -46Z","#fff",'opacity=".35"')}${P("M-12.500 -37C-12 -26 -7 -21 0 -21C7 -21 12 -26 12.500 -37C6 -34 -6 -34 -12.500 -37Z",ball("#8a1f33"))}</g>`;
    s+=`<g transform="translate(700 678)">${E(0,2,56,9,"url(#shadow)")}${E(-18,-30,24,13,ball("#d2924a"),'transform="rotate(-16 -18 -30)"')}${E(18,-31,25,13,ball("#c47f38"),'transform="rotate(14 18 -31)"')}${S("M-30 -34l6 8M-19 -38l6 8M8 -38l5 9M20 -37l5 9","#f3cf96",2.6)}${P("M-46 -26C-20 -18 20 -18 46 -26L36 0C16 5 -16 5 -36 0Z",slope("#a8703a"))}${seq(8,i=>S(`M${-38+i*11} -22L${-31+i*9} 1`,"#7d4f24",1.4))}${S("M-42 -14C-16 -7 16 -7 42 -14","#d29a5c",2)}</g>`;
    s+="</g>";
  }
  const [mx,my,ms]=L.mine;
  return s+`<g transform="translate(${mx} ${my}) scale(${ms})"><g class="place">${E(0,-3,60,13,"#fff8ea",'stroke="#d9a63a" stroke-width="2.500"')}${E(0,-3,46,9,"none",'stroke="#d9a63a" stroke-width="1" stroke-dasharray="3 3"')}</g></g>`;
}
const FIXED=`<linearGradient id="sideShade" x1="0" x2="1"><stop offset=".55" stop-color="#2a0d18" stop-opacity="0"/><stop offset="1" stop-color="#2a0d18" stop-opacity=".34"/></linearGradient>
<radialGradient id="shadow"><stop offset=".3" stop-color="#2a0d10" stop-opacity=".55"/><stop offset="1" stop-color="#2a0d10" stop-opacity="0"/></radialGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#fff3a8" stop-opacity=".95"/><stop offset="1" stop-color="#ffd84a" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp" cx=".5" cy=".06" r=".75"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".62"/><stop offset=".45" stop-color="#ffcf7a" stop-opacity=".12"/><stop offset="1" stop-color="#1b0a16" stop-opacity=".5"/></radialGradient>
<radialGradient id="cloth" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".38"/><stop offset=".6" stop-color="#8a3a20" stop-opacity=".06"/><stop offset="1" stop-color="#3a1018" stop-opacity=".42"/></radialGradient>
<linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#1f2f5c"/><stop offset="1" stop-color="#d9805a"/></linearGradient>
<linearGradient id="day" x2="0" y2="1"><stop offset="0" stop-color="#7fc0dc"/><stop offset=".7" stop-color="#fbe6b8"/><stop offset="1" stop-color="#ffd9a0"/></linearGradient>`;

