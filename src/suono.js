/* ===== Musica originale, suonata dal vivo dal browser: corde pizzicate, contrabbasso, melodia, spazzole ===== */
let musicOn=store.get("music",true), mus=null;
const hz=m=>440*2**((m-69)/12);
function string_(ctx,m,secs,bright,decay){ // corda pizzicata (Karplus-Strong), intonata con un passa-tutto
  const sr=ctx.sampleRate, n=Math.floor(sr*secs), buf=ctx.createBuffer(1,n,sr), y=buf.getChannelData(0), T_=sr/hz(m), N=Math.floor(T_-.5-.1), fr=T_-.5-N, a=(1-fr)/(1+fr), g=Math.pow(.001,1/(hz(m)*decay)), line=new Float32Array(N+1); let lp=0, mean_=0;
  for(let i=0;i<=N;i++){ lp+=(Math.random()*2-1-lp)*bright; line[i]=lp; mean_+=lp; } mean_/=N+1; let pk=0; for(let i=0;i<=N;i++){ line[i]-=mean_; pk=Math.max(pk,Math.abs(line[i])); } for(let i=0;i<=N;i++) line[i]/=pk||1;
  let p=0, x1=0, y1=0; const L_=N+1; for(let i=0;i<n;i++){ const o=line[p], q=line[(p+1)%L_]; y[i]=o; const av=(o+q)*.5*g, z=a*av+x1-a*y1; x1=av; y1=z; line[p]=z; p=(p+1)%L_; }
  for(let i=0;i<400&&i<n;i++) y[n-1-i]*=i/400; for(let i=0;i<40;i++) y[i]*=i/40; return buf;
}
function band(ctx,out){ // gli strumenti: tutto passa da qui, anche nelle prove senza altoparlanti
  const B={ctx,cache:{}}, bus=B.bus=ctx.createGain(), duck=B.duck=ctx.createGain(), comp=ctx.createDynamicsCompressor(), rev=ctx.createConvolver(), wet=ctx.createGain(), n=Math.floor(ctx.sampleRate*1.1), ir=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let c=0;c<2;c++){ const d=ir.getChannelData(c); let l=0; for(let i=0;i<n;i++){ l+=(Math.random()*2-1-l)*.45; d[i]=l*Math.pow(1-i/n,3.2); } } rev.buffer=ir; wet.gain.value=.3; comp.threshold.value=-16; comp.ratio.value=3; bus.gain.value=0;
  B.send=ctx.createGain(); B.send.connect(rev).connect(wet).connect(bus); B.dry=ctx.createGain(); B.dry.connect(bus); bus.connect(duck).connect(comp).connect(out);
  const nz=B.noise=ctx.createBuffer(1,ctx.sampleRate/2,ctx.sampleRate), nd=nz.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
  const put=(node,pan,w)=>{ let o=node; if(ctx.createStereoPanner){ o=ctx.createStereoPanner(); o.pan.value=pan; node.connect(o); } o.connect(B.dry); if(w){ const s=ctx.createGain(); s.gain.value=w; o.connect(s).connect(B.send); } };
  const pluck=(kind,m,t,g,pan,cut)=>{ const [secs,br,dc]={gtr:[1.5,.42,1.5],bass:[1.3,.16,1.5],mando:[.8,.75,.7]}[kind], b=B.cache[kind+m]??=string_(ctx,m,secs,br,dc), s=ctx.createBufferSource(), v=ctx.createGain(); s.buffer=b; v.gain.setValueAtTime(g,t); if(cut){ v.gain.setValueAtTime(g,t+cut); v.gain.exponentialRampToValueAtTime(.001,t+cut+.09); } s.connect(v); put(v,pan,kind==="bass"?.05:.35); s.start(t); if(cut) s.stop(t+cut+.12); };
  B.gtr=(ms,t,g,cut)=>ms.forEach((m,i)=>pluck("gtr",m,t+i*.011,g*(.8+Math.random()*.25),-.28,cut));
  B.bass=(m,t,g,d)=>{ pluck("bass",m,t,g,0,d); const o=ctx.createOscillator(), v=ctx.createGain(); o.frequency.value=hz(m); v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g*.55,t+.012); v.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(v); put(v,0,0); o.start(t); o.stop(t+d+.02); };
  const odd=ctx.createPeriodicWave(new Float32Array([0,0,0,0,0,0,0,0]),new Float32Array([0,1,.04,.42,.03,.2,.02,.08]));
  B.lead={ clar(m,t,d,g){ const o=ctx.createOscillator(), f=ctx.createBiquadFilter(), v=ctx.createGain(), l=ctx.createOscillator(), lg=ctx.createGain(); o.setPeriodicWave(odd); o.frequency.setValueAtTime(hz(m)*.985,t); o.frequency.linearRampToValueAtTime(hz(m),t+.05); l.frequency.value=5.1; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(d>.35?hz(m)*.007:0,t+Math.min(d,.45)); l.connect(lg).connect(o.frequency); f.type="lowpass"; f.frequency.value=1900; v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g,t+.035); v.gain.setValueAtTime(g*.85,t+Math.max(.04,d*.7)); v.gain.linearRampToValueAtTime(0,t+d+.05); o.connect(f).connect(v); put(v,.22,.5); o.start(t); l.start(t); o.stop(t+d+.08); l.stop(t+d+.08); },
    fisa(m,t,d,g){ const v=ctx.createGain(), f=ctx.createBiquadFilter(); f.type="lowpass"; f.frequency.value=2300; v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g*.42,t+.045); v.gain.linearRampToValueAtTime(g*.34,t+d*.8); v.gain.linearRampToValueAtTime(0,t+d+.06); for(const c of [-7,7]){ const o=ctx.createOscillator(); o.type="sawtooth"; o.detune.value=c; o.frequency.value=hz(m); o.connect(f); o.start(t); o.stop(t+d+.09); } f.connect(v); put(v,.25,.4); },
    mando(m,t,d,g){ const n=d>.3?Math.round(d/.078):1; for(let i=0;i<n;i++) pluck("mando",m,t+i*(d/n),g*(i?.62:1)*(.85+Math.random()*.2),.26,n>1?d/n*1.4:0); },
    bell(m,t,d,g){ [[1,1,1.3],[2.76,.28,.5],[5.4,.1,.2]].forEach(([k,a,s])=>{ const o=ctx.createOscillator(), v=ctx.createGain(); o.frequency.value=hz(m+12)*k; v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g*a*.6,t+.004); v.gain.exponentialRampToValueAtTime(.0008,t+s); o.connect(v); put(v,.22,.6); o.start(t); o.stop(t+s+.02); }); } };
  B.brush=(t,g,hi)=>{ const s=ctx.createBufferSource(), f=ctx.createBiquadFilter(), v=ctx.createGain(); s.buffer=nz; f.type="bandpass"; f.frequency.value=hi?7600:3400; f.Q.value=.8; v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g,t+.008); v.gain.exponentialRampToValueAtTime(.0008,t+(hi?.05:.16)); s.connect(f).connect(v); put(v,-.1,.1); s.start(t,Math.random()*.2,.2); };
  return B;
}
const CH={C:[[55,60,64,69],48,43],A7:[[55,61,64,69],45,52],Dm:[[57,60,65,69],50,45],G7:[[55,59,65,71],43,50],F:[[57,60,65,69],41,48],Fm:[[56,60,65,68],41,48],D7:[[57,60,66,69],50,45],Am:[[57,60,64,69],45,52],E7:[[56,62,64,68],40,47],Bd:[[56,59,62,65],47,41]};
// Ogni battuta: accordi, poi note [ottavo, durata, nota]
const TEMA_A=[["C",[0,1,67],[1,1,72],[2,3,76],[6,1,74],[7,1,72]],["A7",[0,3,73],[4,2,69],[6,2,64]],["Dm",[1,1,65],[2,1,69],[3,1,72],[4,3,77],[7,1,76]],["G7",[0,2,74],[3,1,71],[4,4,67]],["C",[0,1,67],[1,1,72],[2,3,76],[6,1,79],[7,1,76]],["A7",[0,3,81],[4,2,79],[6,2,73]],["Dm G7",[0,1,74],[1,1,77],[2,2,76],[4,1,74],[5,1,71],[6,2,74]],["C",[0,5,72]]];
const TEMA_B=[["F",[0,2,81],[2,1,77],[3,3,72],[7,1,74]],["Fm",[0,2,80],[2,1,77],[3,4,72]],["C",[0,2,79],[2,1,76],[3,3,72],[7,1,74]],["A7",[0,2,76],[2,1,73],[3,4,69]],["D7",[1,1,69],[2,1,74],[3,1,78],[4,3,81],[7,1,79]],["D7",[0,2,78],[2,2,74],[4,3,69]],["G7",[0,1,71],[1,1,74],[2,1,77],[3,3,76],[6,2,74]],["G7",[0,4,67],[5,1,69],[6,1,71],[7,1,74]]];
const TEMA_T=[["Am",[4,3,69]],["Am",[0,1,68],[1,1,69],[2,4,72]],["E7",[4,3,68]],["E7",[0,1,67],[1,1,68],[2,4,71]],["Dm",[4,3,74]],["Bd",[0,2,71],[4,2,74],[6,2,77]],["E7",[0,3,76],[4,3,68]],["Am",[0,4,69]]];
const SONG=[...TEMA_A,...TEMA_A,...TEMA_B,...TEMA_A];
/* suona una battuta e restituisce quanto dura */
function bar_(B,how,i,t,lead){
  const tense=how==="tense", src=tense?TEMA_T:SONG, b=src[i%src.length], bpm={film:122,menu:112,game:104,tense:96,dark:88}[how], q=60/bpm, at=e=>t+(Math.floor(e/2)+(e%2?.62:0))*q, cs=b[0].split(" "), ch=k=>CH[cs[k]||cs[0]], hum=()=>(Math.random()-.5)*.012, last=i%8===7, chorus=Math.floor(i/src.length);
  B.bass(ch(0)[1],t,.5,q*1.5); B.bass(cs[1]?ch(1)[1]:ch(0)[2],t+2*q,.42,q*1.4); if(!tense&&Math.random()<.22) B.bass(ch(1)[2]-(Math.random()<.5?1:-1),at(7),.26,q*.4);
  if(how==="dark") return 4*q;
  if(tense){ for(const e of [2,6]) B.gtr(ch(e>3?1:0)[0].slice(1),at(e)+hum(),.13,.1); for(let k=0;k<4;k++) B.brush(t+k*q,.03,true); if(chorus%2===0||how!=="tense") for(const [e,d,n] of b.slice(1)) B.lead.mando(n,at(e)+hum(),d*q*.5,.13); return 4*q; }
  B.gtr(ch(0)[0],t+q+hum(),.2,q*.42); B.gtr(ch(1)[0],t+3*q+hum(),.22,q*.42); if(Math.random()<.4) B.gtr(ch(1)[0].slice(1),at(5)+hum(),.12,.12); if(last) B.gtr(ch(0)[0],at(4),.2,0);
  for(let e=0;e<8;e++) B.brush(at(e)+hum(),e%2?.018:.03,true); B.brush(t+q,.07); B.brush(t+3*q,.08);
  // la melodia riposa un giro ogni tanto, così non stanca
  if(how!=="game"||chorus%2===0||i%32>=24) for(const [e,d,n] of b.slice(1)){ const g=how==="game"?.13:.17, k=Math.random()<.06&&d>1?1:0; if(k) B.lead[lead](n+2,at(e)-.07,.06,g*.6); B.lead[lead](n,at(e)+hum(),(d*.5*q)*.94,g); }
  return 4*q;
}
const VOL={film:.85,menu:.5,game:.36,tense:.44,dark:.45};
const scene_=()=>!$("film").hidden?"film":document.body.classList.contains("inmenu")||!G?"menu":G.dark?"dark":!$("spot").hidden||document.body.classList.contains("phone")||closed().length<=6&&G.result===undefined?"tense":"game";
function out_(){ audio??=new (window.AudioContext||window.webkitAudioContext)(); return audio; }
function tune(){ // guarda avanti di poco e prepara la battuta successiva
  if(!musicOn||!sound||speed<.5||document.hidden) return; const ctx=out_(); if(ctx.state!=="running") return; mus??=Object.assign(band(ctx,ctx.destination),{i:0,next:0,how:"",solo:"clar"});
  const how=scene_(), M=mus; if(how!==M.want){ M.want=how; M.bus.gain.setTargetAtTime(VOL[how],ctx.currentTime,.5); }
  if(M.next<ctx.currentTime) M.next=ctx.currentTime+.08; if(M.next-ctx.currentTime>.45) return;
  if((how==="tense"||how==="dark")!==(M.how==="tense"||M.how==="dark")||how==="film"&&M.how!=="film") M.i=0;
  if(M.i%16===0) M.solo=THEME?({natale:"bell",mare:"mando",nozze:"fisa",capodanno:"clar",pasqua:"bell"}[THEME.id]||"fisa"):how==="film"?pick(["fisa","mando"]):pick(["clar","fisa","mando"].filter(x=>x!==M.solo)); M.how=how; M.next+=bar_(M,how,M.i++,M.next,M.solo);
}
setInterval(tune,150);
const quiet=()=>{ if(mus){ mus.bus.gain.setTargetAtTime(0,audio.currentTime,.12); mus.want=""; } };
for(const e of ["pointerdown","keydown"]) document.addEventListener(e,()=>{ if(sound) try{ const c=out_(); if(c.state==="suspended") c.resume(); }catch{} },{capture:true});
document.addEventListener("visibilitychange",()=>{ if(audio) document.hidden?audio.suspend():audio.resume(); });
music=()=>()=>{}; // la vecchia musichetta non c'è più: i filmati usano la canzone

/* ===== Effetti ===== */
let fx=null; const FX=f=>()=>{ if(!sound||!speed) return; try{ const c=out_(); fx??=(()=>{ const b=band(c,c.destination); b.bus.gain.value=1.5; return b; })(); f(fx,c.currentTime+.005); }catch{} };
const thud=(B,t,f,g,d)=>{ const o=B.ctx.createOscillator(), v=B.ctx.createGain(); o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*.45,t+d); v.gain.setValueAtTime(g,t); v.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(v).connect(B.dry); o.start(t); o.stop(t+d); };
const wah=(B,m,t,d,g)=>{ const o=B.ctx.createOscillator(), f=B.ctx.createBiquadFilter(), v=B.ctx.createGain(); o.type="sawtooth"; o.frequency.setValueAtTime(hz(m),t); o.frequency.linearRampToValueAtTime(hz(m)*(d>.4?.93:.99),t+d); f.type="lowpass"; f.Q.value=4; f.frequency.setValueAtTime(350,t); f.frequency.linearRampToValueAtTime(1300,t+d*.35); f.frequency.linearRampToValueAtTime(320,t+d); v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g,t+.03); v.gain.linearRampToValueAtTime(0,t+d); o.connect(f).connect(v).connect(B.dry); o.start(t); o.stop(t+d+.02); };
Object.assign(sfx,{
  tap:FX((B,t)=>{ thud(B,t,170,.35,.09); B.brush(t,.12); }),
  tick:FX((B,t)=>thud(B,t,1250,.09,.045)),
  low:FX((B,t)=>[72,76,79,84].forEach((m,i)=>B.lead.mando(m,t+i*.065,.2,.3))),
  high:FX((B,t)=>{ wah(B,58,t,.24,.13); wah(B,57,t+.25,.24,.13); wah(B,55,t+.5,.62,.14); }),
  win:FX((B,t)=>{ [[0,60],[.13,64],[.26,67],[.42,72],[.62,67],[.76,72]].forEach(([d,m])=>{ B.lead.fisa(m+12,t+d,d>.7?.7:.13,.11); B.lead.mando(m+12,t+d,.2,.09); }); B.gtr([60,64,67,72],t+.76,.17,0); B.bass(48,t,.22,.23); B.bass(48,t+.76,.26,.52); }),
  ring:FX((B,t)=>{ for(const p of [0,.42]) for(let i=0;i<9;i++){ const x=t+p+i*.036; for(const [f,g] of [[1180,.05],[1490,.04],[2960,.016]]){ const o=B.ctx.createOscillator(), v=B.ctx.createGain(); o.frequency.value=f*(i%2?1.012:1); v.gain.setValueAtTime(g,x); v.gain.exponentialRampToValueAtTime(.0005,x+.11); o.connect(v).connect(B.dry); o.start(x); o.stop(x+.12); } } })
});
