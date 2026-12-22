/* ===== Il secondo parente di ogni regione: stesso ordine dei primi venti ===== */
Object.assign(HAT,{
  basco:(c="#2b2630")=>P("M-30 -18C-42 -38 -16 -52 6 -48C34 -46 40 -26 29 -17C12 -27 -12 -27 -30 -18Z",ball(c))+S("M6 -48L9 -55",dark(c,.2),3)+S("M-27 -19C-10 -28 12 -28 28 -18",dark(c,.35),2.4),
  ghiaccio:(c="#e06a2b")=>P("M-29 -16C-32 -52 32 -52 29 -16C10 -24 -10 -24 -29 -16Z",ball(c))+S("M-28 -19C-10 -27 10 -27 28 -19",dark(c,.3),4)+`<rect x="-24" y="-40" width="48" height="17" rx="8.500" fill="#2b2630"/>`+`<rect x="-21" y="-37.500" width="42" height="12" rx="6" fill="${slope("#6fc3d6")}"/>`+S("M-15 -28L-7 -36M4 -28L12 -36","#fff",2,'opacity=".6"'),
  rovescio:(c="#d9442c")=>P("M-29 -15C-32 -50 32 -50 29 -15C10 -24 -10 -24 -29 -15Z",ball(c))+P("M-14 -20C-10 -34 10 -34 14 -20C6 -23 -6 -23 -14 -20Z",dark(c,.45))+S("M-29 -16C-10 -25 10 -25 29 -16",dark(c,.25),3)+C(0,-44,2.6,dark(c,.3)),
  postina:()=>P("M-30 -20C-36 -46 -12 -50 0 -50C12 -50 36 -46 30 -20Z",ball("#2c5f9e"))+P("M-29 -26C-10 -33 10 -33 29 -26L29 -17C10 -25 -10 -25 -29 -17Z","#f4c531")+P("M-25 -18C-10 -26 10 -26 25 -18C16 -8 -16 -8 -25 -18Z","#1b3557")+`<rect x="-7" y="-44" width="14" height="10" rx="1" fill="#fffaf0"/>`+S("M-7 -44L0 -38L7 -44","#2c5f9e",1.4),
  suora:(c="#2b2a36",w=26,h=31)=>`<path fill-rule="evenodd" d="M${-w-8} 10C${-w-15} -60 ${w+15} -60 ${w+8} 10C${w+12} 34 ${w+15} 50 ${w+12} 60C${w-2} 48 ${w-2} 40 0 40C${-w+2} 40 ${-w+2} 48 ${-w-12} 60C${-w-15} 50 ${-w-12} 34 ${-w-8} 10ZM0 -19C-17 -19 ${-w+1} -8 ${-w+1} 4C${-w+1} 22 -12 31 0 31C12 31 ${w-1} 22 ${w-1} 4C${w-1} -8 17 -19 0 -19Z" fill="${ball(c)}"/>`+P(`M${-w-4} -8C${-w-2} -40 ${w+2} -40 ${w+4} -8C${w-2} -26 ${-w+2} -26 ${-w-4} -8Z`,slope("#fffaf0")),
  cuffie:()=>S("M-29 0C-36 -56 36 -56 29 0","#2b2630",5.5)+S("M-28 -6C-32 -50 32 -50 28 -6","#5c5666",1.6)+both(s=>`<rect x="${s*31-7}" y="-9" width="14" height="24" rx="6.500" fill="${ball("#d9442c")}"/>`+`<rect x="${s*28-3}" y="-7" width="6" height="20" rx="3" fill="#2b2630"/>`),
  cuoco:()=>P("M-23 -22L-24 -38C-42 -42 -36 -66 -18 -62C-12 -76 12 -76 18 -62C36 -66 42 -42 24 -38L23 -22Z",ball("#fffaf0"))+S("M-12 -40L-11 -56M0 -40L0 -60M12 -40L11 -56","#d8cdb8",1.6)+P("M-24 -31C-8 -36 8 -36 24 -31L24 -20C8 -26 -8 -26 -24 -20Z",slope("#efe6d4")),
  panama:()=>P("M-23 -23C-24 -52 -12 -54 0 -48C12 -54 24 -52 23 -23Z",ball("#fbf3e0"))+P("M-23.500 -33C-8 -28 8 -28 23.500 -33L23.500 -23L-23.500 -23Z","#2b2630")+E(0,-22,40,7,slope("#efe3c6"))+S("M-36 -21C-20 -16 20 -16 36 -21","#cbb98f",1.4),
  bandana:(c="#c9302c")=>P("M-29 -12C-33 -44 33 -44 29 -12C14 -24 -14 -24 -29 -12Z",ball(c))+[[-18,-26],[-8,-32],[4,-33],[15,-28],[-2,-26],[23,-20]].map(([x,y])=>C(x,y,1.8,"#fffaf0")).join("")+P("M27 -14L42 -20L38 -9L44 0L27 -8Z",slope(dark(c,.12))),
  pettine:()=>P("M-14 -36C-20 -60 20 -60 14 -36C6 -41 -6 -41 -14 -36Z",ball("#17141b"),'opacity=".92"')+[-9,-3,3,9].map(x=>C(x,-46+Math.abs(x)*.3,2,"#c9b8a0")).join("")
});
Object.assign(HAIR,{
  corona:(c,w,h)=>["",HAIR.part(c,w,h)[1]+seq(9,i=>{ const a=Math.PI*(.92-.105*i); return E((Math.cos(a)*(w+1)).toFixed(1),(-Math.sin(a)*(h+3)-5).toFixed(1),8,6.6,ball(c),`transform="rotate(${(90-a*57.3).toFixed(0)} ${(Math.cos(a)*(w+1)).toFixed(1)} ${(-Math.sin(a)*(h+3)-5).toFixed(1)})"`); })],
  cotonata:(c,w,h)=>[P(`M${-w-8} 6C${-w-20} -70 ${w+20} -70 ${w+8} 6C${w+12} 22 ${w+4} 30 ${w-2} 28L${-w+2} 28C${-w-4} 30 ${-w-12} 22 ${-w-8} 6Z`,ball(c)),P(`M${-w-5} 4C${-w-10} -62 ${w+12} -66 ${w+5} 4C${w-1} -14 14 -20 -4 -27C-12 -16 ${-w+1} -10 ${-w-5} 4Z`,ball(lite(c,.12)))+S("M-16 -44C-4 -52 12 -50 20 -40M-20 -32C-8 -42 4 -42 14 -37",lite(c,.5),1.8,'opacity=".7"')],
  coda:(c,w,h)=>[P(`M${w-6} -30C${w+26} -40 ${w+30} 8 ${w+14} 44C${w+12} 20 ${w+6} -2 ${w-8} -16Z`,slope(c)),HAIR.part(c,w,h)[1]+C(w-1,-25,4.2,"#d9442c")]
});
Object.assign(WEAR,{
  pelliccia:c=>P("M-50 97C-50 60 -30 44 -12 39L0 70L12 39C30 44 50 60 50 97Z",slope(c))+both(s=>seq(5,i=>C(s*(13+i*2.500),44+i*11,9,ball(lite(c,.22)))))+seq(14,i=>S(`M${-42+i*6.500} ${70+(i%3)*8}l-2 6`,dark(c,.25),1.4,'opacity=".6"')),
  salopette:(c,o)=>P("M-13 38C-8 50 8 50 13 38Z",o.skinC)+P("M-20 62L20 62L32 98L-32 98Z",slope("#33567f"))+S("M-19 64L-20 42M19 64L20 42","#33567f",7)+both(s=>C(s*19,64,2.8,"#f4c531"))+`<rect x="-10" y="72" width="20" height="14" rx="2" fill="#294669"/>`+S("M-10 76L10 76","#7f9cc0",1.2,'stroke-dasharray="2 2"'),
  felpa:c=>P("M-22 40C-24 56 -10 60 0 60C10 60 24 56 22 40C12 50 -12 50 -22 40Z",slope(dark(c,.2)))+S("M-7 56L-8 76M7 56L8 74","#fffaf0",2)+P("M-20 80L20 80L25 98L-25 98Z",dark(c,.14)),
  tonaca:c=>P("M-24 38C-26 66 -10 74 0 74C10 74 26 66 24 38C12 46 -12 46 -24 38Z",slope("#fffaf0"))+S("M0 62L0 84M-6 69L6 69","#c9973f",2.8),
  camicia:(c,o)=>flowersOn("#f4c531","#fffaf0")+P("M-14 38L0 74L14 38Z",o.skinC)+both(s=>P(`M${s*13} 37L${s*24} 44L${s*15} 60L${s*4} 66Z`,slope(lite(c,.18)))),
  canotta:(c,o)=>P("M-30 40C-24 50 -20 62 -24 70L-50 74L-52 44Z",o.skinC)+P("M30 40C24 50 20 62 24 70L50 74L52 44Z",o.skinC)+P("M-15 38C-10 58 10 58 15 38Z",o.skinC),
  dirndl:(c,o)=>P("M-24 38L0 62L24 38L34 60L30 98L-30 98L-34 60Z",slope("#fffaf0"))+P("M-19 62L0 70L19 62L23 98L-23 98Z",slope(c))+S("M-9 70L9 78M9 70L-9 78M-9 80L9 88M9 80L-9 88","#fffaf0",1.6)+P("M-15 38C-10 54 10 54 15 38Z",o.skinC)
});
Object.assign(EXTRA,{
  perle:()=>seq(11,i=>{ const a=Math.PI*(.06+.088*i); return C((Math.cos(a)*16).toFixed(1),(38+Math.sin(a)*15).toFixed(1),2.8,ball("#fffaf0")); }),
  catena:()=>S("M-13 40C-8 62 8 62 13 40","#e9b93a",3.4)+S("M0 56L0 70M-5 61L5 61","#e9b93a",3),
  metro:()=>S("M-15 40C-20 60 -18 80 -20 96M15 40C20 58 18 74 19 88","#f4c531",6)+seq(6,i=>S(`M${-21} ${50+i*8}l4 0M${17} ${50+i*7}l4 0`,"#7a5300",1.2)),
  borsa:()=>S("M-30 48L26 98","#6b4027",7)+S("M-30 47L26 97","#a8713f",1.6),
  cane:()=>`<g transform="translate(27 82)">${E(0,6,15,14,ball("#b9774a"))}${both(s=>E(s*13,4,5,10,ball("#7a4826"),`transform="rotate(${-s*14} ${s*13} 4)"`)+C(s*5,2,2,"#160a08"))}${E(0,10,7,5.500,"#efd9bd")}${E(0,7.500,3,2.2,"#2b1510")}</g>`
});
KIN.push(
  {n:"Cugina Margherita",say:"Barolo, giù dal tavolo.",f:1,skin:"#efc09c",hair:"#8a3a22",style:"bob",hat:"basco",hatC:"#33584f",wear:"knit",top:"#6b7a3a",extra:"cane",eye:"#4f7a52",w:25},
  {n:"Nonno Ferdinand",say:"Fiato, che è salita.",skin:"#d99a74",hair:"#e9e5dc",style:"short",beard:"long",must:"thick",hat:"ghiaccio",wear:"felpa",top:"#2f6f8f",old:1,nose:1.2,brow:"#dcd6ca",eye:"#3f7fa8",bw:50},
  {n:"Zia Carla",say:"Tesoro, che pacco cheap.",f:1,skin:"#efc3a0",hair:"#e3c37a",style:"cotonata",glasses:"round",gcol:"#7a2b54",wear:"pelliccia",top:"#8a6242",extra:"perle",ring:4.5,lips:"#c2205a",old:1,bw:48,brow:"#a07a3a"},
  {n:"Cugina Greta",say:"Puntuali, per favore.",f:1,skin:"#f7d3bb",hair:"#d9b066",style:"corona",wear:"dirndl",top:"#2f6b5e",eye:"#4f8fb0",w:25,lips:"#cc5a5a"},
  {n:"Nonna Elide",say:"Un'ombra e poi si apre.",f:1,skin:"#eebd9c",hair:"#c9d0da",style:"curls",glasses:"square",gcol:"#2c5f9e",wear:"shawl",top:"#7a2b54",shawl:"#b5568a",old:1,nose:1.1,lips:"#c03a55",brow:"#a3a9b3"},
  {n:"Cugino Igor",say:"Grappa?",skin:"#e9b592",hair:"#7a4a2a",style:"bald",beard:"full",must:"thick",wear:"felpa",top:"#4a4a55",w:29,j:.9,bw:55,nose:1.15,eye:"#5f8f9e"},
  {n:"Zia Ornella",say:"Lo spago lo tengo io.",f:1,skin:"#dca27a",hair:"#a9a49c",style:"bob",glasses:"round",gcol:"#c9302c",wear:"stripes",top:"#fbf5ea",old:1,ring:4,w:25,brow:"#86817a"},
  {n:"Cugino Loris",say:"Oh, si va di gas!",skin:"#d99d74",hair:"#4a2e1c",style:"short",beard:"goatee",must:"thin",hat:"rovescio",hatC:"#c9302c",wear:"salopette",top:"#f4c531",j:.86,bw:50},
  {n:"Nonna Isolina",say:"Apri, bischero!",f:1,skin:"#e6b18c",hair:"#f0ece4",style:"cotonata",wear:"floral",top:"#5b4a86",old:1,nose:1.2,ring:5,lips:"#b8404a",brow:"#b5aea4",w:27},
  {n:"Zia Suor Letizia",say:"Prego per te. Serve.",f:1,skin:"#efc2a2",hair:"#6b4a35",style:"none",hat:"suora",hatC:"#2b2a36",glasses:"round",gcol:"#8a7a5a",wear:"tonaca",top:"#33323f",lips:"#c4766c",brow:"#7a5a44"},
  {n:"Cugina Ilenia",say:"Belle scarpe. Le tue no.",f:1,skin:"#dfa780",hair:"#3a241a",style:"coda",wear:"suit",top:"#b0563a",tie:"",extra:"gold",ring:4.5,lips:"#b8323f",w:25},
  {n:"Nonno Cesare",say:"Sedete, che si fredda.",skin:"#cf9468",hair:"#c9c3b8",style:"short",must:"thick",beard:"stubble",hat:"cuoco",wear:"canotta",top:"#fbf6ea",old:1,nose:1.3,w:29,j:.92,bw:54,brow:"#8d867c"},
  {n:"Zia Filomena",say:"Gli stecchi li conto io.",f:1,skin:"#cc9067",hair:"#5a4a42",style:"none",hat:"scarf",hatC:"#2f6b5e",wear:"apron",flor:1,top:"#a83e2c",old:1,nose:1.1,w:28,bw:50,lips:"#b04a44"},
  {n:"Cugina Loredana",say:"Raccomandata. Firmi qui.",f:1,skin:"#d09a72",hair:"#6b3f28",style:"bob",hat:"postina",wear:"tee",top:"#e8b52c",extra:"borsa",w:25,eye:"#4f6f3a"},
  {n:"Zio Gennaro",say:"Questa è per voi, uagliù!",skin:"#c98a5a",hair:"#17110f",style:"slick",beard:"stubble",glasses:"square",gcol:"#17110f",gfill:"#6b3a1f",wear:"camicia",top:"#7a2b8a",extra:"catena",j:.84,bw:50},
  {n:"Cugino Vito",say:"Scusa, dove siamo?",skin:"#b87a4e",hair:"#2a1a14",style:"curls",hat:"bandana",hatC:"#c9302c",beard:"goatee",wear:"vest",wearC:"#2b2630",top:"#fffaf0",j:.74,w:25,bw:45},
  {n:"Zia Rosaria",say:"Io non dovrei dirlo, ma…",f:1,skin:"#c78d62",hair:"#33201a",style:"curls",wear:"dress",top:"#2f7a8c",ring:7,extra:"coral",lips:"#cf2f3c",w:27,bw:46},
  {n:"Nonna Concetta",say:"Che bella cera che hai.",f:1,skin:"#d2a27e",hair:"#8a8580",style:"bun",hat:"pettine",wear:"shawl",top:"#1f1c24",shawl:"#2f2b36",old:1,nose:1.25,lips:"#8f4a4a",brow:"#5c5650",w:25},
  {n:"Zio Tano",say:"Silenzio in sala.",skin:"#c08a60",hair:"#3a322e",style:"short",must:"thin",beard:"goatee",hat:"panama",wear:"suit",top:"#efe3c6",tie:"#8a1c2a",pocket:"#8a1c2a",old:1,nose:1.15,j:.7},
  {n:"Zia Grazia",say:"Un punto alla volta.",f:1,skin:"#c98f66",hair:"#1d1512",style:"long",wear:"shawl",top:"#8a1c2a",shawl:"#2b2630",extra:"metro",ring:4.5,w:25,lips:"#b5303a"}
);
const reg=w=>w%20; // la regione di un parente: 0-19 i primi, 20-39 i secondi
