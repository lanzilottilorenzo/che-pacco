/* ===== Interfaccia ===== */
const $=id=>document.getElementById(id);
let speed=1, gameId=0, G=null, L=null;
const forever=new Promise(()=>{});
// Se nel frattempo è partita un'altra partita, quella vecchia si ferma qui.
const guard=async p=>{ const id=gameId, v=await p; return id===gameId ? v : forever; };
// Un clic sul foglio salta l'attesa in corso.
let skip=()=>{};
const sleep=ms=>guard(speed ? new Promise(r=>{ const t=setTimeout(r,ms*speed*(G?.mode.pace||RIT[ritmo])); skip=()=>{ clearTimeout(t); r(); }; }) : Promise.resolve());
const MOOD={calm:"",smug:"x-m",angry:"x-a",happy:"x-h"};
function face(m){ $("zio").setAttribute("class",MOOD[m]); }
const phone=on=>document.body.classList.toggle("phone",on);
const RIT=[1.25,.9,.6];
function show(text,{big="",hint="",pal="",who="calm"}={}){ $("palText").textContent=pal; $("pal").hidden=!pal; nando(who); $("say").textContent=text; $("big").textContent=big; $("hint").textContent=hint; $("big").classList.remove("small"); $("acts").replaceChildren(); speak(text,pal); }
/* Tempo: nelle partite a tempo, se non scegli decide il caso */
let timerStop=()=>{};
function drain(b,ms){ b.hidden=false; b.style.animation="none"; b.getBoundingClientRect(); b.style.animation=`drain ${ms}ms linear forwards`; }
function stopDrain(b){ b.hidden=true; b.style.animation="none"; }
function countdown(ms,fn){
  timerStop(); if(!G?.mode.timer||!speed) return;
  const b=$("time"); drain(b,ms); const ticks=[1,2,3].map(k=>setTimeout(()=>sfx.tick(),ms-k*1000)), t=setTimeout(()=>{ timerStop(); fn(); },ms);
  timerStop=()=>{ clearTimeout(t); ticks.forEach(clearTimeout); stopDrain(b); timerStop=()=>{}; };
}
const helpHook=(keys,done)=>{ onHelp=keys&&G.mode.helps?{keys,use:k=>done("h:"+k)}:null; drawHelps(); };
function buttons(list,{def,helps}={}){
  return guard(new Promise(res=>{
    const born=performance.now(), done=v=>{ timerStop(); $("acts").replaceChildren(); helpHook(null); res(v); };
    $("acts").replaceChildren(...list.map(([label,val,main])=>{ const b=document.createElement("button"); b.textContent=label; if(main) b.className="main"; b.onclick=()=>{ if(!speed||G?.mode.timer||performance.now()-born>450) done(val); }; return b; }));
    if(def!==undefined) countdown(9000,()=>done(def)); helpHook(helps,done);
  }));
}
function askPrice(min,max,chips,cancel,{go="Chiedi",extra}={}){
  return guard(new Promise(res=>{
    const done=v=>{ timerStop(); $("acts").replaceChildren(); res(v); };
    const mk=(t,f,c)=>{ const b=document.createElement("button"); b.textContent=t; b.onclick=f; if(c) b.className=c; return b; };
    const inp=document.createElement("input"); inp.type="number"; inp.min=min; inp.max=max; inp.step=1; inp.placeholder="Altra cifra"; inp.setAttribute("aria-label","La tua cifra in euro");
    const send=()=>{ const n=Math.round(Number(inp.value)); if(!inp.value||n<min||n>max){ $("hint").textContent=G.mode.blind?"Questa cifra non va bene.":`Scrivi una cifra tra ${eur(min)} e ${eur(max)}.`; return; } done(n); };
    inp.onkeydown=e=>{ if(e.key==="Enter") send(); };
    $("acts").replaceChildren(...chips.map(c=>mk(eur(c),()=>done(c))),inp,mk(go,send,"main"),...(extra?[mk(extra[0],()=>done(extra[1]))]:[]),mk(cancel,()=>done(null)));
    countdown(14000,()=>done(null));
  }));
}
let onPick=null;
function choose(filter,helps){
  return guard(new Promise(r=>{
    const res=v=>{ timerStop(); onPick=null; helpHook(null); draw(); r(v); };
    onPick={filter,res}; draw(); helpHook(helps,res);
    countdown(7000,()=>res(pick(G.boxes.map((_,i)=>i).filter(i=>filter(G.boxes[i],i)))));
  }));
}
function pickBox(i){ if(onPick&&onPick.filter(G.boxes[i],i))onPick.res(i); }
const narrow=matchMedia("(max-width:820px)");
const person_=i=>$("art").querySelector(`.p[data-i="${i}"]`), pack_=i=>$("art").querySelector(`.pk[data-i="${i}"]`);
const syncDefs=()=>{ $("defs").innerHTML=FIXED+DEFS+`<filter id="ink" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="d"/><feFlood flood-color="#43261a"/><feComposite in2="d" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`; };
function buildScene(arrive){
  document.querySelectorAll(".conf").forEach(x=>x.remove());
  const wide=!narrow.matches; L=LAYOUT[wide?"wide":"tall"];
  const people=L.seats.map((s,i)=>{ const k=KIN[G.boxes[i].who];
    return `<g class="p" data-i="${i}" style="--d:-${U(0,6).toFixed(2)}s;--t:${U(3.5,7.5).toFixed(2)}s;--t2:${U(3,5).toFixed(2)}s;--in:${(U(0,.7)).toFixed(2)}s"><title>${k.n}</title><g transform="translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) scale(${s.s})"><g class="${arrive?"arrive":""}"><g class="pin">${person(k)}</g></g></g></g>`; }).join("");
  const packs=L.seats.map((s,i)=>`<g class="pk" data-i="${i}" role="button"><g class="in">${parcel(i,G.boxes[i].name,G.boxes[i].pw??G.boxes[i].who)}</g></g>`).join("");
  const body=room(L,wide)+people+table(L,wide)+`<g id="packs">${packs}</g>`;
  $("art").setAttribute("viewBox",`0 0 ${L.W} ${L.H}`);
  $("art").innerHTML=body; syncDefs();
  draw();
}
let bubbleTimer;
function bubble(i,text,ms=1500){
  const s=L.seats[i], b=$("bubble"); b.textContent=text; b.style.left=s.x/L.W*100+"%";
  const a=$("art").getBoundingClientRect(); b.style.top=a.top-$("scene").getBoundingClientRect().top+(s.y-44*s.s)/L.H*a.height+"px";
  b.className="on "+(s.side==="t"?(s.x<L.W*.2?"l":s.x>L.W*.8?"r":""):s.side); clearTimeout(bubbleTimer); bubbleTimer=setTimeout(()=>b.classList.remove("on"),ms); if(speed>=.5){ hush($("nando")); if(bubbleOn!==i) hush(person_(bubbleOn)); bubbleOn=i; talk(person_(i),text,ms); }
}
function mood(i,m,ms=2200){ const p=person_(i); if(!p) return; clearTimeout(p.t); p.classList.remove("x-h","x-s","x-m"); if(m){ p.classList.add(m); p.t=setTimeout(()=>p.classList.remove(m),ms); } }
function crowd(m,ms=4500){ G.boxes.forEach((_,i)=>setTimeout(()=>mood(i,m,ms),U(0,500))); }
function confetti(){
  if(!speed) return; const f=document.createDocumentFragment();
  for(let i=0;i<70;i++){ const s=document.createElement("i"); s.className="conf"; s.style.cssText=`left:${U(0,100)}%;background:${pick(["#f7c93b","#d9442c","#7fb8a0","#fff4df","#5a8fd0"])};--t:${U(2,4.2)}s;--d:${U(0,1.2)}s;--x:${U(-60,60)}px`; f.append(s); setTimeout(()=>s.remove(),5600); }
  $("scene").append(f);
}
function draw(just=-1){
  document.body.classList.toggle("has",G.mine>=0);
  const mine=G.mine>=0&&pack_(G.mine);
  if(mine&&mine!==$("packs").lastElementChild){ $("packs").append(mine); mine.getBoundingClientRect(); }
  G.boxes.forEach((b,i)=>{
    const el=pack_(i), p=person_(i), s=L.seats[i], can=!!onPick&&onPick.filter(b,i), me=i===G.mine, dim=G.dim?.has(i);
    const [x,y,k]=me?L.mine:[s.bx,s.by,s.bs];
    el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${k})`;
    el.setAttribute("class","pk"+(can?" can":"")+(me?" mine":"")+(b.open?" open "+(b.shown.hi?"hi":"lo"):"")+(i===just?" just":"")+((b.peek||b.told)&&!b.open?" pk-peek":"")+(b.peek?b.peek==="spiccioli"?"":" rich":b.told?" told":"")+(b.sulk&&!b.open?" sulk":"")+(dim?" dim":""));
    can?el.setAttribute("tabindex","0"):el.removeAttribute("tabindex");
    p.classList.toggle("can",can); p.classList.toggle("dim",!!dim); p.classList.remove("hot");
    el.querySelector(".pt").textContent=b.peek||(b.told?`«${b.told}»`:"");
    if(b.open) el.querySelector(".amt").textContent=b.shown.text;
    el.setAttribute("aria-label",`Pacco ${i+1}, ${b.name}, di ${KIN[b.who].n}${b.open?", aperto: "+b.shown.text:""}${me?", il tuo":""}`);
  });
  if((G.mode.blind||G.dark)&&G.result===undefined){ for(const side of ["low","high"]) $(side).replaceChildren(...Array.from({length:10},()=>{ const li=document.createElement("li"); li.className="gone off"; li.textContent="?"; return li; })); return; }
  for(const side of ["low","high"]){
    $(side).replaceChildren(...G.prizes.filter(p=>p.side===side).map(p=>{ const li=document.createElement("li"); li.textContent=p.mystery?"Sorpresa":narrow.matches?p.value.toLocaleString("it-IT",{useGrouping:"always"}):eur(p.value); li.className=(p.gone?"gone ":"")+(p.changed?"changed":""); return li; }));
  }
}
const seatOf=e=>{ const g=e.target.closest?.("[data-i]"); return g?Number(g.dataset.i):-1; };
$("art").onclick=e=>{ const i=seatOf(e); if(i>=0) pickBox(i); };
$("art").onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ const i=seatOf(e); if(i>=0){ e.preventDefault(); pickBox(i); } } };
$("art").onpointerover=e=>{ const i=seatOf(e); $("art").querySelectorAll(".hot").forEach(x=>x.classList.remove("hot")); if(i>=0){ person_(i).classList.add("hot"); pack_(i).classList.add("hot"); } };

$("scene").addEventListener("click",e=>{ if(e.target.closest("#stage")&&!e.target.closest("button,input")) skip(); });
