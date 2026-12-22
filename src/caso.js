/* ===== Impostazioni facili da cambiare ===== */
const NAME = "Che Pacco?";
// Una riga per regione: a ogni partita ne esce un piatto per riga. Si possono aggiungere piatti liberamente.
const DISHES = [
  ["Agnolotti","Vitello tonnato","Bagna cauda","Tajarin","Bonet","Brasato"],
  ["Fonduta","Carbonade","Seupa","Mocetta","Tegole"],
  ["Ossobuco","Pizzoccheri","Cassoeula","Cotoletta","Casoncelli","Sbrisolona"],
  ["Canederli","Strudel","Spätzle","Strangolapreti","Tortel di patate","Zelten"],
  ["Risi e bisi","Baccalà mantecato","Bigoli","Sarde in saor","Pandoro","Pastin"],
  ["Frico","Cjarsons","Jota","Gubana","Brovada"],
  ["Trofie al pesto","Farinata","Pansoti","Focaccia di Recco","Cima","Cappon magro"],
  ["Tortellini","Lasagne","Passatelli","Gnocco fritto","Erbazzone","Piadina"],
  ["Ribollita","Pappa al pomodoro","Pici","Cacciucco","Cantucci","Panzanella"],
  ["Strangozzi","Torta al testo","Umbricelli","Rocciata","Torcolo"],
  ["Olive ascolane","Vincisgrassi","Brodetto","Crescia","Ciauscolo","Frustingo"],
  ["Carbonara","Cacio e pepe","Amatriciana","Supplì","Saltimbocca","Maritozzo"],
  ["Arrosticini","Chitarra","Pallotte cacio e ova","Timballo","Parrozzo","Bocconotti"],
  ["Cavatelli","Pampanella","Caciocavallo","Pezzata","Caragnoli"],
  ["Babà","Sfogliatella","Pizza margherita","Pastiera","Genovese","Gattò"],
  ["Orecchiette","Panzerotto","Fave e cicorie","Tiella","Bombette","Pasticciotto"],
  ["Peperoni cruschi","Crapiata","Rafanata","Lagane e ceci","Strazzate"],
  ["'Nduja","Fileja","Morzello","Cuzzupa","Pitta 'mpigliata"],
  ["Cannolo","Arancino","Caponata","Cassata","Pasta alla Norma","Panelle"],
  ["Culurgiones","Malloreddus","Fregola","Seadas","Porceddu","Pane frattau"]
];
const LOW  = [0,1,5,10,20,50,75,100,200,500];
const HIGH = [10000,15000,20000,30000,50000,75000,100000,200000,300000]; // più il Pacco Sorpresa
const LUCKY = [100000,50000];


/* ===== Caso ===== */
let seeded=null; // solo per la Sfida del giorno: stessi pacchi per tutti
const R = () => seeded ? seeded() : crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
function seedFrom(t){ let h=1779033703; for(const c of t){ h=Math.imul(h^c.charCodeAt(0),3432918353); h=h<<13|h>>>19; } return ()=>{ h=h+0x6D2B79F5|0; let x=Math.imul(h^h>>>15,1|h); x=x+Math.imul(x^x>>>7,61|x)^x; return ((x^x>>>14)>>>0)/4294967296; }; }
const U = (a,b) => a + (b-a)*R();
const ri = (a,b) => Math.floor(U(a,b+1));
const chance = p => R() < p;
const pick = a => a[Math.floor(R()*a.length)];
const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
const gauss = (m,s) => m + s*Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*Math.PI*R());
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]];} return a; };
const weighted = l => { let x=R()*l.reduce((s,e)=>s+e[1],0); for(const [v,w] of l){ if((x-=w)<0) return v; } return l[l.length-1][0]; };
const mean = a => a.reduce((s,x)=>s+x,0)/a.length;
const eur = n => n.toLocaleString("it-IT",{useGrouping:"always"}) + " €";
const store = { get(k,d){ try{ return JSON.parse(localStorage.getItem("chepacco."+k)) ?? d; }catch{ return d; } },
                set(k,v){ try{ localStorage.setItem("chepacco."+k,JSON.stringify(v)); }catch{} } };

/* ===== Battute: ogni gruppo si esaurisce prima di ripetersi, anche tra partite diverse ===== */
const T = {
  start:["Uno solo resta con te fino alla fine. Come i parenti, ma questo lo scegli.","Prendine uno e non guardare indietro. Si offendono.","Scegli il tuo pacco. Quello che senti, non quello che ragioni.","Sono arrivati tutti, e ognuno ha portato qualcosa. Quale pacco ti tieni?","Uno di questi vale una casa, uno vale zero. Prendine uno.","La famiglia è a tavola. Da chi prendi il pacco?","Guardali in faccia: chi ti ha portato quello buono?","Venti parenti, e si parlano solo oggi. Scegli un pacco prima che litighino."],
  mine:["{f}. Bella scelta, o pessima. Lo scopriamo dopo.","{w} si commuove: hai scelto {f}.","{f}, da {w}. È tuo, non aprirlo.","{w} ti passa il suo pacco: {f}. Tienilo stretto.","Hai preso {f}. Da adesso lo zio vuole proprio quello.","{f} resta con te. Vediamo gli altri."],
  quota:["Lo zio ne vuole vedere {n}.","Adesso {n}. Con calma, non scappano.","Tocca a {n}. Io sono qui.","{n}, e poi lo zio chiama. Forse.","{n}, e scegli bene.","Ne apriamo {n}? Dai.","Facciamo {n}, uno alla volta.","Lo zio dice {n}. Io dico: piano."],
  palOpen:["Respira, che si apre.","Piano piano. Il cuore è uno solo.","Se è uno spicciolo, ti abbraccio.","Hai scelto tu, ma soffro pure io.","Uno sguardo a me. Ok, vai.","Io dico che è basso. Lo dico sempre.","Dimmi che te lo senti.","Non guardo. Anzi sì, guardo.","Che almeno sia una cosa piccola.","Tieni strette le dita, tutte.","Il nonno se n'è andato sereno. Non aveva ancora visto questi pacchi.","Se sviene qualcuno si va avanti lo stesso, l'abbiamo deciso prima."],
  palBig:["{v} sono ancora in giro. Non qui, per favore.","Se qui dentro ci sono {v}, mi siedo per terra.","Basta che non siano {v}. Tutto il resto va bene.","Lo sai cosa rischiamo: {v}."],
  palLate:["Adesso ogni pacco pesa.","Qui si fa sul serio.","Se va bene, lo zio deve alzare. Se va male… va bene.","Non parlo più. Apri.","Mi sudano le mani, e il pacco non è neanche mio.","Ne restano pochi. Questo conta davvero.","Ho la pressione di un condannato, e non gioco neanche io."],
  palMine:["Ci siamo. L'hai tenuto fino a qui.","Qualunque cosa ci sia, hai giocato bene.","Tutta la partita per questo momento.","È il tuo. È sempre stato lì."],
  palFake:["Aspetta aspetta aspetta…","No, richiudi un attimo!","Un secondo. Devo prepararmi.","Ho visto qualcosa. Forse."],
  palYes:["Sììì! Vieni qui!","Che ti dicevo? Basso!","Uno in meno, e quello giusto!","Bellissimo. Bruttissimo, ma bellissimo.","Così! Lo zio ora suda.","Questo lo incornicio.","Se morissi adesso morirei contento. Però non adesso."],
  palBad:["No… vabbè. Siamo ancora in piedi.","Fa male, lo so. Andiamo avanti.","Lo zio adesso ride. Lasciamolo ridere.","Guardami: la partita non è finita.","Questa brucia.","Capita. Doveva capitare proprio ora?","Ho visto funerali più allegri.","Se vuoi un minuto di silenzio, te lo reggo io."],
  palGood:["Guarda che è una bella cifra.","Io ci penserei seriamente.","Questa volta non sta scherzando.","Se dici di no, ci vuole un bel coraggio."],
  palMid:["Non è male, non è bene. È da zio.","Secondo me può salire ancora.","Dipende da quanto ti fidi del tuo pacco.","Io non so. Tu che senti?"],
  palLow:["Ci sta provando.","Con questa ci paghi il caffè a tutti e finisce lì.","Troppo poco. Ma decidi tu.","È la cifra di uno che spera che tu abbia paura.","Con questi ci compri una corona di fiori. Piccola."],
  palSure:["Se firmi, non si torna indietro.","È la tua ultima parola? Io ti seguo comunque.","Ultima occasione per ripensarci.","Guardami e dimmi che è un sì.","Il mio divorzio è stato meno definitivo di così. Firmi?"],
  sure:["{f}? Te la senti?","Proprio {f}? Pensaci un secondo.","{f}. Lo apriamo davvero?","Vuoi {f}. Ne restano pochi, lo sai."],
  left:["Restano {n}. Non guardare me.","{n}, e nessuno si fa male.","Altri {n}. Respira.","Mancano {n} alla telefonata. Più o meno.","Ancora {n}.","Ne mancano {n}.","{n} e poi vediamo.","Avanti, {n}."],
  wait:["{w} cerca gli occhiali…","{w} si asciuga le mani…","{w} sposta il pane e apre…","{w} fa finta di niente…","Piano, dice {w}…","{w} scioglie lo spago…","Tocca a {w}. Un attimo…","{w} apre {f}…","{w} guarda dentro…","{w} taglia lo spago…","Vediamo cosa ha portato {w}…","{w} solleva il coperchio…"],
  kin:["L'ho incartato io!","Speriamo bene…","Non so cosa c'è, giuro.","Tre giri di spago, ci ho messo.","Proprio il mio?","Era ora!","Ha viaggiato in treno con me.","Pronti?","Mi tremano le mani.","Se è brutto, non è colpa mia."],
  kinLow:["Evviva!","Te l'avevo detto!","Solo spiccioli!","Brindiamo!","E vai!","Visto che roba?","Meglio qui che da te!"],
  kinHigh:["Ops.","Scusami…","Non è colpa mia!","Mi dispiace tanto.","Non guardarmi così.","E io che volevo aiutare…","Me ne torno a casa.","Toglimi pure dal testamento."],
  huge:["{v}. Abbassate le tapparelle.","{v}. Quello era il pacco. Era.","Ciao, {v}. È stato bello immaginarti.","{v}. Un minuto di silenzio.","Ahia, {v}. Si è sentito fino a giù.","{v} se ne vanno. Lo zio sta ridendo.","No. {v}.","{v}. Respira.","Erano {v}. Erano.","{v}, salutali con la mano.","{v}. Ora del decesso: adesso.","{v}. Riposino in pace."],
  high:["{v}. Qualcuno abbassi la musica.","Via {v}. Non era amore.","{v}. Mastica piano e non pensarci.","Se ne vanno {v}. Neanche un bacio.","{v}. Lo zio ha appena stappato.","{v}. Fa male, ma si va avanti.","{v} in meno sul tabellone.","Peccato, {v}.","{v}. Poteva andare peggio.","{v}. Quelli facevano comodo.","Fuori {v}.","{v}. Condoglianze."],
  low:["{v}. Ti sei tolto un sasso dalla scarpa.","{v}! Lo zio ha smesso di masticare.","Fuori {v}. Il tabellone respira.","{v}. Con quelli non ci compravi neanche il pane.","Ecco {v}. Applausi, ma con moderazione.","{v}! Così si fa.","{v}. Perfetto, quello non lo volevi.","Solo {v}. Ottimo.","{v}. Allo zio è andato di traverso il caffè.","{v}, via dai piedi.","Bene, {v}.","{v}. Continua così."],
  zero:["Zero! Meglio lì che da te.","Vuoto. Neanche una briciola, e va benissimo.","Zero euro. Il pacco peggiore è fuori.","Zero, come l'eredità della prozia."],
  ring:["Il telefono. Nessuno si alza, tocca a te.","Squilla. Qualcuno abbassi il volume dello zio.","Suona. A quest'ora può essere solo lui.","Squilla il telefono.","Driiin. Prefisso di giù.","Il telefono. Di nuovo lui.","Chiama lo zio.","Aspetta, sta squillando.","Indovina chi è al telefono.","Il telefono. O è lo zio, o è morto qualcuno."],
  early:["Fermo tutto, chiama prima del previsto.","Aveva detto dopo, e invece chiama adesso.","Squilla già. Ha cambiato idea.","Non ha resistito: è al telefono."],
  offer:["Ti do questi e non se ne parla più.","Fammi un favore, prendili.","Senti a me, questa è una cifra seria.","Ho fatto due conti sul tovagliolo.","Te lo dico una volta sola.","Mi sento in vena. Approfitta.","Con questi ci fai una bella estate.","Il pacco a me, i soldi a te.","La zia dice che esagero. Eccoli.","Niente giri di parole.","Dormici sopra. Anzi no, decidi adesso.","È una proposta onesta, più o meno.","Prendili: nella bara non ci sono tasche.","Erano per il mio funerale. Vuol dire che muoio più avanti.","L'avvocato del divorzio voleva di più. Per te è un affare."],
  offerUp:["Il tabellone ti vuole bene, e mi tocca alzare.","Stai andando troppo forte per i miei gusti.","Va bene, hai fortuna. Vediamo se hai anche testa.","Mi costringi a prendere l'altro portafoglio."],
  offerDown:["Dopo quello che hai aperto, ringrazia che chiamo.","Momento difficile, eh? Ti vengo incontro.","Non è più la partita di prima. Neanche l'offerta.","Mi dispiace per come va. Un pochino.","Ho mandato una corona di fiori al tuo tabellone."],
  lure:["Quel pacco mi piace. Troppo.","Il tuo pacco lo vorrei proprio io.","Non ti dico perché, ma a questo ci tengo.","Fossi in te mi chiederei perché insisto."],
  cold:["Il tuo pacco? Mah. Lo faccio per affetto.","Lì dentro non c'è niente di speciale, te lo dico io.","Se lo apri ci rimani male. Io ti ho avvisato.","Prendi i soldi e scordati quel pacco.","Quel pacco è come il mio primo matrimonio: da fuori sembrava pieno."],
  last:["Ultima chiamata. Poi si apre.","Siamo alla fine. Questa è l'ultima cifra che senti da me.","Due pacchi e una proposta. Pensaci.","Dopo questa, stacco il telefono.","Ultima chiamata. Alla mia età suona male anche a me."],
  refuse:["Hai detto no a me. A tavola, poi.","Va bene. Richiamo quando hai fame.","Orgoglio. Quello non lo compro.","Come vuoi. Me lo segno.","Testa dura. È di famiglia.","Va bene, va bene. Ci risentiamo.","Te ne pentirai, o forse no.","Allora apri, che ti devo dire.","Rispetto. Non condivido, ma rispetto.","Lo sapevo. La zia ha vinto la scommessa.","Eri nel mio testamento. Eri."],
  yes:["Affare fatto. Non si torna indietro.","E va bene, mi hai convinto. Prendili.","Hai la faccia tosta. Accetto.","Andata, prima che la zia mi senta."],
  counter:["Troppo. Però arrivo fino a qui.","Non esageriamo. Questa la posso fare.","A metà strada, forse. Tieni.","Mi stai spremendo. Ecco."],
  firm:["No. Resta quella di prima.","Hai sentito la cifra. Non si muove.","Neanche per sogno. Quella era e quella è."],
  insult:["Ma per chi mi hai preso? Ritiro tutto.","Con quella cifra ci compro il paese. Offerta annullata.","Ho capito, oggi non si ragiona. Ciao.","Per quella cifra mi devi prima seppellire."],
  ask:["Oggi il prezzo lo fai tu. Quanto vuoi?","Sono stanco di fare offerte. Spara una cifra.","Dimmi tu. Quanto vale quel pacco per te?","Ribaltiamo: chiedi, e io dico sì o no."],
  swap:["Niente soldi. Vuoi cambiare pacco?","Ti lascio cambiare. Senza trucchi, forse.","Se quel pacco non ti convince, cambialo adesso.","Facciamo un giro di pacchi?","Un cambio. Pensaci bene."],
  keep:["Fedele fino in fondo. Vedremo.","Te lo tieni. D'accordo.","Nessun cambio. Interessante.","Bene, resta tutto com'è."],
  swapped:["Fatto. Adesso il tuo è {f}.","{f} passa a te. Speriamo bene.","Cambio concluso: ti tieni {f}."],
  choice:["Soldi o cambio? Uno dei due, l'altro sparisce.","Scegli tu: ti faccio un'offerta o ti faccio cambiare?","Due strade: contrattiamo, oppure cambi pacco."],
  cards:["Ho due biglietti piegati: su uno c'è un'offerta, sull'altro un cambio. Pesca.","Facciamo decidere al caso. Biglietto di destra o di sinistra?","La zia ha scritto due biglietti. Scegline uno."],
  taunt:["Volevo solo sentire la tua voce. Continua.","Niente offerta. Mi godo lo spettacolo.","Ho sbagliato numero. O forse no.","Ti chiamo per dirti che non ti offro niente.","Sto mangiando. Vai avanti pure, io guardo il tabellone.","Sono a un funerale, parlo piano. Tu continua."],
  lucky:["Resta un'altra strada: lasci i due pacchi e provi a indovinare il Piatto Fortunato.","In una busta c'è scritto uno dei 20 piatti. Lasci tutto e provi a indovinarlo?","Se questi due pacchi non ti piacciono, c'è il Piatto Fortunato."],
  noffer:["Stavolta niente offerta. Si apre e basta.","Non chiama. Il telefono resta muto.","Lo zio tace. Tocca al pacco.","Non chiama. O ha finito i soldi, o ha finito gli anni."]
};
function line(key,vars={}){
  const all=T[key], used=store.get("l."+key,[]).filter(i=>i<all.length);
  let free=all.map((_,i)=>i).filter(i=>!used.includes(i)), keep=used;
  if(!free.length){ const last=used[used.length-1]; free=all.map((_,i)=>i).filter(i=>i!==last); keep=[last]; }
  const i=pick(free); store.set("l."+key,[...keep,i]);
  return all[i].replace(/\{(\w)\}/g,(_,k)=>vars[k]);
}

/* ===== Audio sintetizzato ===== */
let audio=null, sound=store.get("sound",true);
function tone(f,t,d,type="sine",g=.08){
  if(!sound||!speed) return;
  try{
    audio ??= new (window.AudioContext||window.webkitAudioContext)();
    const o=audio.createOscillator(), v=audio.createGain(), s=audio.currentTime+t;
    o.type=type; o.frequency.value=f; v.gain.setValueAtTime(g,s); v.gain.exponentialRampToValueAtTime(.0001,s+d);
    o.connect(v).connect(audio.destination); o.start(s); o.stop(s+d);
  }catch{}
}
const sfx={ ring(){ for(let i=0;i<8;i++) tone(i%2?620:780,i*.07,.09,"square",.035); },
  low(){ tone(520,0,.14); tone(780,.1,.22); }, high(){ tone(230,0,.28,"triangle",.14); tone(160,.17,.5,"triangle",.14); },
  win(){ [523,659,784,1046].forEach((f,i)=>tone(f,i*.11,.3,"triangle",.1)); }, tick(){ tone(880,0,.05,"square",.03); }, tap(){ tone(140,0,.07,"triangle",.12); } };


