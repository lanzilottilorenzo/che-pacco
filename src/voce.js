/* ===== Bocca: la bocca segue le sillabe, senza suoni ===== */
const VOC={a:"a",à:"a",e:"e",è:"e",é:"e",i:"e",ì:"e",o:"o",ò:"o",u:"o",ù:"o"};
function syll(t){ // [forma, durata, lettera]
  const out=[]; for(const c of t.toLowerCase().replace(/\.(?=\d)/g,"")){ const v=VOC[c], p=out[out.length-1];
    if(v){ if(p&&p[0]===v) p[1]=Math.min(170,p[1]+45); else out.push([v,108,c]); }
    else if(c>="0"&&c<="9") out.push(["c",50],["aeo"[c%3],100,"aeo"[c%3]]);
    else if("mbpfv".includes(c)){ if(p&&p[0]==="c") p[0]="b"; else if(!p||p[0]!=="b") out.push(["b",62]); }
    else if(/[a-z]/.test(c)){ if(!p||p[0]!=="c"&&p[0]!=="b") out.push(["c",52]); }
    else if(/[.,…?!:;]/.test(c)&&p){ if(p[0]==="b") p[1]=Math.max(p[1],200); else out.push(["b",c===","?140:220]); } }
  out.push(["b",70]); return out;
}
const VOICE={Dani:{f:142,q:1},Paco:{f:92,q:1.08,old:1},"Nonno Ettore":{f:104,q:1.15,old:1}};
KIN.forEach((k,i)=>VOICE[k.n]={f:k.f?(k.old?196:206+i*37%64):(k.old?104+i*13%22:116+i*29%50),q:.88+(i*7%10)/30,old:k.old});
function hush(e){ if(!e) return; clearTimeout(e._t); e._say=0; e.removeAttribute("data-v"); }
const hushAll=()=>document.querySelectorAll("[data-v]").forEach(hush);
function talk(e,text,ms=0,then){
  hush(e); if(!e||speed<.5||!text) return; const s=syll(text), tot=s.reduce((a,x)=>a+x[1],0), V=VOICE[e.querySelector("[data-n]")?.dataset.n]||VOICE.Dani, k=ms?Math.min(V.q,ms*.94/tot):V.q; let i=0;
  e._say=1; const step=()=>{ if(i>=s.length||!e.isConnected){ hush(e); then?.(); return; } const [v,d]=s[i++]; e.setAttribute("data-v",v); e._t=setTimeout(step,d*k); }; step();
}
/* chi parla quando cambia il testo sul foglio: lo zio al telefono, altrimenti Dani */
const NARRA=/^(Silenzio|Sta facendo|Si sente|Sospira|La moneta|Ci sta pensando|Scegli il pacco che|C'è scritto|Vendi il pacco|Quanto vuoi per|…)/;
let bubbleOn=-1;
function speak(text,pal){
  const z=$("zio"), n=$("nando"), p=$("palFace"); [z,n,p].forEach(hush); if(!G||G.mode.names||speed<.5) return;
  if(document.body.classList.contains("phone")){ const after=()=>pal&&talk(p,pal); $("stage").classList.contains("ring")||NARRA.test(text)?after():talk(z,text,0,after); }
  else if(!NARRA.test(text)&&!person_(bubbleOn)?._say) talk(n,text,0,()=>pal&&talk(n,pal));
}
