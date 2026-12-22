/* ===== La trattoria: la storia che va avanti di partita in partita =====
   Ogni partita è un giorno. Le vincite pagano i lavori, i lavori portano clienti, i clienti portano l'incasso. */
const INK="#43261a"; // contorno da cartone
const NONNA={n:"Nonna Assunta",f:1,skin:"#dca47e",hair:"#efebe3",style:"bun",glasses:"round",gcol:"#8a5a2c",wear:"apron",top:"#2f6f6a",old:1,nose:1.15,brow:"#cfc8bd",lips:"#b8605a",w:27};
const GENTE={
  ettore:{n:"Ettore, pompe funebri",skin:"#e8d3bd",hair:"#1c1a20",style:"slick",glasses:"round",gcol:"#1c1c24",wear:"suit",top:"#1f1d26",tie:"#1c1c24",pocket:"#fff2d8",nose:1.15},
  dottore:{n:"Il dottor Malanno",skin:"#dba67c",hair:"#8d8378",style:"short",must:"thick",glasses:"square",gcol:"#5c4a3a",wear:"suit",top:"#f1ede4",tie:"#2f6f6a",old:1},
  vedova:{n:"La vedova Carmela",f:1,skin:"#e2b48e",hair:"#2a2026",style:"bun",wear:"tee",top:"#1f1d26",lips:"#b3283a"},
  ugo:{n:"Il signor Ugo",skin:"#e6b591",hair:"#dcd8d0",style:"short",must:"thick",glasses:"round",gcol:"#5c4a3a",wear:"suit",top:"#5b6470",tie:"#7a2b54",old:1,nose:1.2,brow:"#c9c3b8"},
  gino:{n:"Gino il muratore",skin:"#c98a5e",hair:"#2a1c18",style:"short",beard:"stubble",must:"thick",hat:"coppola",hatC:"#d8cfbe",wear:"tee",top:"#e9e2d2",bw:54,w:29},
  nina:{n:"Nina, sette anni",f:1,skin:"#f2c6a4",hair:"#7a4424",style:"braids",wear:"tee",top:"#e0b040",w:22,bw:36,j:.8},
  critico:{n:"Il critico Sbafoni",skin:"#eec09c",hair:"#4a3a34",style:"slick",must:"curl",glasses:"round",gcol:"#1c1c24",wear:"suit",top:"#3a2f4d",bow:"#c9973f",pocket:"#fff2d8",bw:54,w:29},
  vigile:{n:"Il vigile Tonino",skin:"#d99f72",hair:"#33221b",style:"short",must:"thick",glasses:"square",gcol:"#1c1c24",wear:"suit",top:"#24395c",tie:"#fff2d8",pocket:"#fff2d8"}
};
const chi=w=>w==="nonna"?NONNA:w==="paco"?PACO:w==="dani"?NANDO:GENTE[w]||GUESTS[w]?.o||KIN[w];

// Lavori: nome, descrizione, prezzo, clienti in più. Pranzo: la partita che chiude il capitolo.
const CAPI=[
 {t:"Serrande abbassate",l:["Se leggi questa, le chiavi le hai tu. Bene. La trattoria è messa male, ma lo ero anch'io e si mangiava lo stesso.","In dispensa c'è un pacco con il mio nome. Non aprirlo adesso. Aprilo quando i tavoli saranno di nuovo pieni. E non dirlo a Paco."],
  j:[["pulizia","Via le ragnatele","Otto zampe, zero affitto pagato dal 2009.",800,4],["luce","Riattaccare la luce","L'elettricista ha fatto il segno della croce. Prima di entrare.",1200,4],["tavoli","Tre tavoli","Vengono dal circolo anziani. Si sono liberate tutte a gennaio.",2000,6]],
  p:{t:"L'inaugurazione",d:"Si riapre. Con quello che vinci oggi si fa la spesa per tutti.",g:5000},
  ok:["dani","Abbiamo aperto! Sono venuti in undici, e tre erano pure clienti veri."],ko:["dani","Non bastava per la spesa. Abbiamo servito pane e simpatia. Il pane è finito subito."]},
 {t:"I primi clienti",l:["I primi clienti trattali come parenti. Cioè falli mangiare e non ascoltarli.","Se il forno fuma, è normale. Se fuma un cliente, chiama qualcuno."],
  j:[["muri","Dare il bianco","Sotto c'era la sagoma di un cliente. Diremo che era un quadro.",2500,5],["insegna","Rifare l'insegna","La vecchia è caduta sul vigile. Sta bene. L'insegna, no.",3000,5],["forno","Il forno a legna","Era murato. Dentro c'era una teglia del 1994, ancora calda.",3500,7]],
  p:{t:"La tavolata dei vicini",d:"Tutto il condominio a pranzo. Litigano da vent'anni e ti sfidano di continuo.",g:8000,m:{sfide:.55,ogni:1,maxSfide:4}},
  ok:["comare","Io parlo male di tutti, lo sai. Di questo posto non ci riesco. Mi sento poco bene."],ko:["comare","L'ho già detto a tutto il quartiere. Ma se mi inviti di nuovo, posso smentire."]},
 {t:"La concorrenza",l:["Prima o poi qualcuno aprirà di fronte. Tu non guardare la sua vetrina. Guarda se escono sazi.","Una volta Paco ha lavato i piatti qui per un anno intero. Chiediglielo. Dirà che non è vero."],
  j:[["fiori","Fiori alla finestra","Finti no. Nonna se ne accorgerebbe.",3500,5],["pavimento","Rifare il pavimento","Sotto ci sono delle ossa. Pollo. Quasi sicuramente pollo.",4500,6],["cantina","La cantina","Sedici bottiglie e un sommelier. Lui era lì dal 1988.",5500,7]],
  p:{t:"Sfida a Gianmaria",d:"Il cugino Gianmaria ha aperto di fronte «Carbon Area», carbonara in barattolo. Oggi il quartiere sceglie.",g:12000},
  ok:[2,"Ok, hai vinto. Chiudo e faccio un pivot. Ti serve un cameriere? Ho un master."],ko:[2,"Senti, niente di personale, è il mercato. Vuoi un barattolo? Scade domani."]},
 {t:"Il critico",l:["Se viene uno con il taccuino, dagli il tavolo vicino al bagno. Se torna, era bravo.","Non cambiare le ricette per far contento qualcuno. Io ci ho provato con tuo nonno. È andato via lo stesso."],
  j:[["quadri","Le foto di famiglia","Quelli con la faccia tagliata hanno divorziato.",5000,5],["banco","Il banco del caffè","La macchina è del '74. Ha già seppellito tre baristi.",8000,8],["tavoli2","Altri tre tavoli","Così in sala ci stanno anche gli ex. Lontani, ma ci stanno.",9000,10]],
  p:{t:"Il critico a tavola",d:"Sbafoni non guarda i soldi, guarda le decisioni. Vendi per più di quello che c'era nel pacco, o tieni il pacco giusto.",need:1},
  ok:["critico","Ho scritto «commovente». È la prima volta dal funerale di mio zio, e lì mentivo."],ko:["critico","Ho scritto «si respira». Tornerò. Lei nel frattempo rifletta."]},
 {t:"La cambiale",l:["Se sei arrivato fin qui, Paco verrà a chiederti i soldi. C'è una cambiale vecchia, con la mia firma.","Non avercela con lui. Prima gioca, poi apri il pacco, poi decidi."],
  j:[["tovaglie","Tovaglie ricamate","Ci sono le iniziali di nonna. E una macchia di ragù, storica.",9000,8],["lampadario","Il lampadario","Viene da un teatro. O da un furto in un teatro.",10000,8],["piano","Il pianoforte","Il pianista precedente è morto sul palco. Il pubblico ha chiesto il bis.",12000,9]],
  p:{t:"L'ultimo pranzo",d:"Zio Paco vuole la cambiale. Oggi offre poco e mente tanto. O paghi, o qui ci fa un parcheggio.",g:20000,m:{zio:{gen:.86,bluff:.75}}},
  ok:["paco","Hai pagato. Fino all'ultimo centesimo. Adesso apri quel pacco, che sono trent'anni che ci penso."],ko:["paco","Ti do un'altra settimana. È già la terza settimana che dura una settimana."]}
];
const FINE_T=[["nonna","Il pacco della nonna","Dentro non ci sono soldi. Ci sono un quaderno di ricette, un grembiule e un fascio di ricevute."],["nonna","Il pacco della nonna","Le ricevute sono dell'affitto della trattoria. Undici anni, tutte pagate. Tutte firmate da Paco. La cambiale era finta: l'ha scritta lei, per obbligarvi a parlarvi."],["paco","Zio Paco","«Non dovevi saperlo. Mi rovini la reputazione. Chiamo tutti i giorni perché qui, al telefono, ogni tanto rispondeva lei.»"],["dani","Dani","Zio Paco adesso ha un tavolo suo, vicino al telefono. Continua a offrire troppo poco. Però il pranzo lo paga."]];
const SEDI=[["milano","Apri a Milano","Metà porzione, doppio prezzo. Il cliente piange, ma con stile.",40000,30],["newyork","Apri a New York","Chiedono il pollo nella pasta. Gino li ha già minacciati.",70000,45],["luna","Apri sulla Luna","Niente aria. I clienti restano poco, ma non si lamentano. Coperto 9 €.",120000,80]];

/* Chi passa la sera: capitolo minimo, chi, cosa dice, due risposte [bottone, risposta, clienti, soldi]. Le storie con lo stesso nome vanno in ordine. */
const VISITE=[
 ["ugo",0,"ugo","«Un tavolo per due, grazie. No, sono solo.»",["Apparecchio per due","Non dice niente. Però finisce tutto, e lascia la mancia.",2,40],["Gli do il banco","Annuisce e mangia in piedi. Dice che va bene così.",0,20]],
 ["ugo",0,"ugo","«Mia moglie prendeva sempre la minestra. Diceva che era troppo salata. Per quarant'anni.»",["La faccio salata","Ne assaggia un cucchiaio, ride e poi si soffia il naso.",3,0],["La faccio giusta","«Buona. Lei si sarebbe lamentata lo stesso.»",1,30]],
 ["ugo",1,"ugo","Ugo ha portato una foto della moglie. Chiede se può appoggiarla al bicchiere.",["La metto sul muro","«Adele qui, con vista cucina. Finalmente può controllare.»",3,0],["Certo, al bicchiere","La foto cade nel sugo. Ugo dice che è il posto in cui è più felice.",2,20]],
 ["ugo",2,"ugo","Stasera Ugo ha ordinato per due, e sono davvero in due. Con lui c'è la comare Ines.",["Candela sul tavolo","Ines parla per tre ore. Ugo sorride per tre ore. Funziona.",4,60],["Faccio finta di niente","Apprezzano. Domani lo saprà comunque tutto il quartiere, da lei.",3,60]],
 ["ugo",4,"ugo","«Volevo dirti che adesso la minestra la prendo giusta di sale. Adele dice che va bene.»",["Offro io","«No. Pago per tre.» E paga per tre.",4,150],["Lo abbraccio","Resta rigido come un baccalà. Poi ricambia.",5,0]],
 ["gino",0,"gino","«Ho finito il lavoro. Cioè, quasi. Cioè, ho cominciato.»",["Gli do da mangiare","Finisce in un'ora. Il lavoro, dico. Il piatto in due minuti.",2,-30],["Lo guardo male","Finisce in un'ora, ma fischiando apposta.",1,0]],
 ["gino",1,"gino","«Dietro il muro ho trovato un topo. Vi somigliate un po'. Lo tengo?»",["Lo chiamiamo Paco","Paco il topo adesso ha un cappellino. I bambini lo adorano, l'ASL meno.",2,0],["Fuori subito","Il topo se ne va con dignità. Ha preso anche una forma di pecorino.",0,-20]],
 ["gino",3,"gino","«Mi sposo. Volevo fare il pranzo qui. Siamo centoquaranta.»",["Ci stringiamo","Tre svenimenti, due riappacificazioni e un incasso mai visto.",5,250],["Massimo quaranta","Ne ha invitati quaranta. Gli altri cento sono rimasti fuori a cantare.",2,120]],
 ["nina",0,"nina","«Ho tre biglie e un dente. Bastano per il dolce?»",["Bastano","Torna il giorno dopo con altri nove bambini e nessun dente.",3,-20],["Solo per il dente","Ci pensa su. Poi dice che il dente glielo pagano di più altrove.",1,0]],
 ["nina",1,"nina","«Da grande voglio fare la cuoca. O la rapinatrice. Tu cosa mi consigli?»",["La cuoca","«Però comando io.» È già meglio di metà dei cuochi che conosco.",2,0],["Un ristorante in centro","«Così faccio tutte e due!» Sveglia, la bambina.",2,40]],
 ["nina",3,"nina","Nina ha disegnato il menu. La carbonara ha le ali e il prezzo è «tanto».",["Lo uso davvero","Ordinano tutti la carbonara con le ali. Pagano tanto.",4,120],["Lo appendo","Lo firma sul muro. Un giorno varrà qualcosa. Il muro, intendo.",3,0]],
 ["gian",1,2,"«Location super. Hai mai pensato a togliere i tavoli e fare solo delivery?»",["No","«Rispetto il mindset.» Poi ha mangiato due primi, seduto.",2,40],["Hai mai pensato a togliere te?","Se l'è scritto. Lo userà a una riunione.",1,0]],
 ["gian",2,2,"Gianmaria ha aperto di fronte. Sulla vetrina c'è scritto: «Carbon Area. La carbonara, ma smart».",["Porto i nostri avanzi","Li ha messi in un barattolo e li ha venduti. Però adesso la gente chiede chi cucina davvero.",3,0],["Alzo la musica","Si sente fin da lui. I suoi clienti battono il tempo, poi attraversano.",3,30]],
 ["gian",4,2,"«Primo giorno da cameriere. Ho ottimizzato le comande: le ho perse tutte.»",["Lo tengo","Alla fine è bravo con i clienti. Li confonde e ordinano di più.",4,100],["Ai piatti","Sta scrivendo un post intitolato «Cosa mi ha insegnato la schiuma».",2,60]],
 ["paco",0,"paco","«Quel posto cade a pezzi. Dammi retta, ci facciamo un parcheggio. Dodici posti, uno è tuo.»",["Riattacco","Richiama dopo un minuto. Voleva solo sapere cosa c'è per cena.",1,0],["Lo invito a cena","«Non vengo.» Alle otto era già seduto.",2,-20]],
 ["paco",2,"paco","«Ho sentito che hai rifatto il forno. Per me è storto. Non che io sia passato a guardare.»",["Era qui stamattina","«Passavo.» Abita a quaranta chilometri.",2,0],["Gli mando una pizza","Ha rimandato indietro il cartone, vuoto, con scritto «mediocre».",3,-10]],
 ["paco",3,"paco","«È vero, ho lavato i piatti lì. Un anno. Tua nonna diceva che ero negato. Aveva ragione.»",["Il posto è libero","«Non provocarmi.» Però ha chiesto a che ora si comincia.",3,0],["Perché hai smesso?","«Perché lei ha comprato la lavastoviglie.» Silenzio. Ha riattaccato lui.",2,0]],
 ["vig",0,"vigile","«Il tavolino occupa quattro centimetri di marciapiede. Sono 80 €. Oppure si ragiona.»",["Pago","Fa la ricevuta, si siede al tavolino incriminato e ordina.",2,-80],["Ragioniamo","Il ragionamento era una porzione di lasagne. Doppia.",2,-20]],
 ["vig",2,"vigile","«Segnalano canti dopo mezzanotte. Volevo sapere se domani si replica.»",["Si replica","È venuto anche lui, da tenore. La multa se l'è fatta da solo.",4,40],["Mai più","Se n'è andato deluso. È l'unico che fa un controllo e si offende se va bene.",1,0]],
 ["com",1,"comare","«Dicono che la carne sia di piccione. L'ho detto io, ma lo dicono anche gli altri.»",["Le offro da mangiare","Ritira tutto. Adesso dice che è di unicorno.",3,-20],["Metto un cartello","«Qui niente piccioni.» Adesso vengono a chiedere perché.",2,0]],
 ["com",3,"commendatore","«Compro tutto. Muri, forno, lei compreso. Mi dica solo quando dire basta.»",["Basta","«Peccato. Avevo appena cominciato.» Lascia comunque una mancia da ricco.",2,200],["Lo faccio salire","Al settimo rilancio si è commosso e ha ordinato il dolce.",3,120]],
 ["avv",2,"avvocato","«Il suo tiramisù ha fatto piangere una mia cliente. Chiediamo i danni. O la ricetta.»",["I danni","Glieli ho pagati in tiramisù. Adesso piange anche lui.",2,-40],["Mai la ricetta","«Ci vediamo in tribunale.» Si è seduto. «Dopo il caffè.»",2,30]],
 ["prete",1,10,"«Dopo cena suono qualcosa.» Lo zio Nazzareno ha portato la fisarmonica. Nessuno gliel'ha chiesto.",["Suona pure","Ballano tutti, anche Ugo. Al quarto valzer cede una sedia.",3,20],["Magari domani","Ha suonato lo stesso, ma in minore. Tre clienti hanno chiamato la mamma.",1,0]],
 ["nun",0,15,"«Ti vedo sciupato.» Nonna Nunzia è entrata in cucina e non se ne vuole andare.",["La lascio fare","Orecchiette per sessanta. Eravamo in nove. Sono finite.",3,40],["È la mia cucina","«Certo.» Ha cucinato lo stesso, ma guardandoti negli occhi.",2,20]],
 ["ett",0,"ettore","«Bel locale. Tranquillo. Se vi serve, io di clienti ne ho tanti. Parlano poco.»",["Un tavolo in fondo","Mangia in silenzio e misura la sala con gli occhi. Poi misura Dani.",2,30],["Tocco ferro","«Lo fanno tutti.» Ha ordinato il brodo. Nero, se possibile.",1,20]],
 ["ett",1,"ettore","«Facciamo una convenzione: chi mangia da voi ha il dieci per cento di sconto da me.»",["Accetto","Il volantino dice «Dall'antipasto all'addio». Funziona, e la cosa mi preoccupa.",4,60],["Non mi sembra il caso","«Pensateci. Tanto prima o poi passate tutti.»",1,0]],
 ["ett",3,"ettore","Ettore ha portato i colleghi per la cena aziendale. Sono in otto, vestiti di nero, e ridono moltissimo.",["Brindo con loro","«Alla salute!» Silenzio. «Scherzavo.» Sono i più simpatici della settimana.",4,160],["Chiudo le tende","Troppo tardi: tre vicini hanno già mandato le condoglianze. E una torta.",2,90]],
 ["ett",4,"ettore","«Vado in pensione. Ho visto passare tutti. Mi manca solo un cliente: tuo zio Paco.»",["Paco sta benissimo","«Lo so. Sono dodici anni che gli tengo da parte il modello in noce.»",3,60],["Avviso Paco","Paco ha chiesto quanto viene. Poi ha detto che è troppo e ha riattaccato.",4,0]],
 ["dot",0,"dottore","«Io ai miei pazienti vieto tutto quello che c'è nel vostro menu. Mi porti tutto quello che c'è nel vostro menu.»",["Subito, dottore","A metà carbonara ha chiamato un collega. Per dirgli di venire.",3,50],["Le faccio un'insalata","«Signor mio, io sono medico, non malato.»",0,0]],
 ["dot",2,"dottore","«Ho qui tre pazienti a dieta stretta. Fingete di non conoscermi.»",["Mai visto","I pazienti erano già seduti. Si sono salutati tutti con la forchetta.",4,80],["Buonasera, dottore!","È uscito dalla finestra. Siamo al piano terra, per fortuna sua.",1,0]],
 ["ved",0,"vedova","«Sono vedova. Per la terza volta. Mi porti il menu dei funghi.»",["Consiglio la pasta","«Peccato. Coi funghi mi trovo bene.» Ha lasciato il numero di telefono a Dani.",2,40],["Li raccoglie lei?","«Sempre.» Non ho fatto altre domande. Nemmeno i mariti, pare.",1,30]],
 ["ved",2,"vedova","Carmela è tornata con un fidanzato nuovo. Lui è felice. Lei ha chiesto se facciamo la doggy bag, lunga.",["Avviso lui","«Lo so, ma cucina benissimo.» L'amore è un rischio calcolato.",3,60],["Assaggio io per primo","Sono vivo. Lui ha tirato un sospiro. Lei anche, ma di delusione.",2,30]],
 ["ved",4,"vedova","«Mi risposo. Pranzo da voi. E già che ci siamo, prenoto anche per l'anno prossimo. In nero.»",["Prendo due date","Lo sposo ha fatto un discorso bellissimo. Breve, ma se lo sentiva.",4,220],["Una per volta","«Che pessimista.» Ettore, dal fondo, ha preso appunti.",3,120]],
 ["vend",1,"avvocato","«Mio nonno si è strozzato qui nel 1981 con un'oliva. La famiglia vorrebbe ringraziare.»",["Un brindisi al nonno","Con l'eredità ci hanno comprato casa al mare. Hanno ordinato le olive, per rispetto.",3,110],["Condoglianze","«Ma quali condoglianze. Lei non l'ha conosciuto.»",2,60]],
 ["asl",2,"dottore","«Stasera sono qui per l'ASL. In cucina ho trovato una cosa che si muoveva.»",["Era il cuoco","«Allora fategli un contratto.» Ha firmato il verbale con la mano unta di ragù.",2,-20],["Era il topo Paco","Lo ha visitato. Sta meglio di metà dei clienti.",3,0]],
 ["test",3,"commendatore","«Sto scrivendo il testamento. Lascio tutto a chi mi porta il conto più basso.»",["Offre la casa","I figli, al tavolo accanto, hanno smesso di masticare tutti insieme.",3,-40],["Prezzo pieno","«Finalmente uno onesto.» Ha diseredato due nipoti e lasciato la mancia.",2,240]]
];
// Dopo ogni lavoro: chi commenta e cosa dice
const DOPO={
 pulizia:["gino","«Ho trovato il gatto della nonna.» Bene! «Sì. Diciamo che non mangia più.»"], luce:["dani","Adesso si vede tutto. Era meglio prima."], tavoli:["ugo","«Su questa sedia c'è ancora la targhetta del proprietario. Lo conoscevo. Giocava malissimo a briscola.»"],
 muri:["gino","«Ho dato tre mani. La quarta è rimasta attaccata al muro, ma era di gomma. Spero.»"], insegna:["vigile","«Mi è caduta in testa la vecchia. Per dieci minuti ho visto mia madre. Mi ha fatto la multa.»"], forno:["paco","«Il forno a legna? Bravo. Se va male, almeno l'assicurazione ci crede.»"],
 fiori:["ettore","«Belli. Freschi. Li riconosco: ieri li avevo io. Non chiedo, ma li riconosco.»"], pavimento:["gino","«Le ossa erano di pollo. Tranne una. Ma l'ho rimessa giù con educazione.»"], cantina:["dottore","«Un bicchiere al giorno fa bene al cuore. Il mio paziente di prima ne beveva dodici. Aveva un cuore bellissimo.»"],
 quadri:["comare","«Questo è morto, questo è morto, questo è scappato in Brasile. E questa ha il mio foulard.»"], banco:["gino","«La macchina del caffè mi ha preso un dito. Però il caffè è buonissimo.»"], tavoli2:["vedova","«Finalmente un posto accanto a un signore solo. Quanti anni ha? È assicurato?»"],
 tovaglie:["nina","«Questa macchia sembra sangue.» È ragù, Nina. «Lo dicono sempre, nei film.»"], lampadario:["ettore","«Pesa duecento chili. Il tavolo sotto lo prenoto io. Per lavoro.»"], piano:["ugo","«Al mio funerale voglio questa canzone.» Ugo, è Papaveri e papere. «Appunto. Così Adele si arrabbia.»"],
 milano:["dani","A Milano il primo cliente ha pianto davanti al conto. Poi l'ha fotografato."], newyork:["gino","«Uno ha chiesto l'ananas sulla pizza. Lo stanno ancora cercando.»"], luna:["paco","«Sulla Luna ci faccio un parcheggio.»"]
};
// Frasi rubate in sala, una al giorno
const RAGNI=["Mio marito era buonissimo. Letteralmente.","Vogliono riaprire. Vent'anni di silenzio buttati.","L'ultimo cliente è ancora in bagno. Nessuno ha il coraggio di bussare."];
const VOCI=["La dieta la comincio lunedì. Non ho detto di quale anno.","Mio suocero è in coma. Ma se sente il conto si sveglia.","Al funerale si mangiava peggio. Però c'era più gente.","Ho lasciato mio marito. All'autogrill. Nel 2016.","Nonno ha detto le ultime parole: «Chi ha preso il telecomando?»","Siamo venticinque anni sposati. Con condizionale ne avrei fatti dodici.","Il medico mi ha dato sei mesi. Non potevo pagarlo e me ne ha dati altri sei.","Il segreto di un matrimonio lungo? Uno dei due è sordo. L'altro finge.","Zia ha lasciato tutto al gatto. Adesso il gatto ha un avvocato.","Mia madre dice che morirà se non mi sposo. Sono a tre fidanzamenti annullati e lei corre la mezza maratona.","Le ceneri di papà erano nel barattolo dell'origano. Abbiamo mangiato la pizza giovedì.","Mi ha detto: o me o il calcetto. Giochiamo il martedì."];
/* ===== Stato ===== */
const nuova_=()=>({d:0,cap:0,j:[],cl:4,seen:[],q:[],work:1,ko:0,inc:0,fine:0});
const T_get=()=>({...nuova_(),...store.get("trat",{})}), T_set=t=>store.set("trat",t);
const scontrino=t=>10+5*Math.min(t.cap,5), incasso=t=>Math.round(t.cl*scontrino(t)/10)*10;
const lavori=t=>t.cap<5?CAPI[t.cap].j.filter(x=>!t.j.includes(x[0])):SEDI.filter(x=>!t.j.includes(x[0])).slice(0,1);
const posta=t=>{ const p=CAPI[t.cap]?.p; return p?.g?Math.max(1000,Math.round(p.g*Math.max(.5,1-.15*t.ko)/500)*500):0; };
const pronto=t=>t.cap<5&&!lavori(t).length;
function storiaMode(){ const t=T_get(), p=CAPI[t.cap].p; return {...MODES.festa,id:"storia",name:p.t,...p.m,cap:t.cap,posta:posta(t),need_:p.need?"Fai la scelta giusta":`Vinci almeno ${eur(posta(t))}`}; }
function visita(t){ // chi passa stasera
  const open=VISITE.map((v,i)=>[v,i]).filter(([v,i])=>!t.seen.includes(i)&&v[1]<=t.cap&&!VISITE.some((w,j)=>j<i&&w[0]===v[0]&&!t.seen.includes(j)));
  return open.length?{v:pick(open)[1]}:null;
}
function tratDay(won){ // a fine partita: passa un giorno
  const m=G.mode; if(m.names||m.party) return 0; const t=T_get(); t.d++; t.work=1; t.inc=incasso(t); t.vis=visita(t); delete t.esito;
  if(m.cap!==undefined&&m.cap===t.cap&&pronto(t)){
    const c=CAPI[t.cap], ok=G.capOk=CAPI[t.cap].p.need?!!G.good:won>=m.posta, [w,x]=ok?c.ok:c.ko; t.q.push([w,ok?`Capitolo ${t.cap+1} finito`:c.p.t,x+(ok||!c.p.g?"":" La prossima volta basta un po' meno.")]);
    if(ok){ t.cap++; t.ko=0; if(t.cap===5){ t.fine=1; t.q.push(...FINE_T); } else lettera(t); } else t.ko++;
  }
  T_set(t); return t.inc;
}
const lettera=t=>CAPI[t.cap].l.forEach((x,i)=>t.q.push(["nonna",`Capitolo ${t.cap+1}: ${CAPI[t.cap].t}`,(i?"":"Una lettera della nonna. ")+`«${x}»`]));
// Quello che manca, in una riga: serve al menu e a fine partita
function tratNext(){
  const t=T_get(); if(!t.intro) return {t:"Nonna Assunta ti ha lasciato una trattoria",s:"È chiusa da anni. Vai a vedere",k:0}; const l=lavori(t), s=savings();
  if(t.q.length||t.vis) return {t:tratTitle(t),s:"C'è qualcuno che ti aspetta",k:1,hot:1};
  if(pronto(t)) return {t:tratTitle(t),s:`Tutto pronto: ${CAPI[t.cap].p.t}`,k:1,hot:1}; if(!l.length) return {t:tratTitle(t),s:`Incassi ${eur(incasso(t))} al giorno`,k:1};
  const x=[...l].sort((a,b)=>a[3]-b[3])[0], ok=s>=x[3]; return {t:tratTitle(t),s:ok?t.work?`Puoi fare: ${x[1]}`:`Prossimo lavoro: ${x[1]}. Gioca e torna`:`${x[1]}: mancano ${eur(x[3]-s)}`,k:Math.min(1,s/x[3]),hot:ok&&t.work};
}
const tratTitle=t=>t.cap<5?`La trattoria · Capitolo ${t.cap+1} di 5`:"La trattoria di nonna Assunta";
const tratBanner=()=>{ const n=tratNext(); return `<button class="trat_ ${n.hot?"hot":""}" data-go="trattoria"><svg viewBox="180 0 680 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sala(T_get(),1)}</svg><span><b>${n.t}</b><em>${n.s}</em><u><s style="width:${Math.round(n.k*100)}%"></s></u></span></button>`; };

/* ===== Disegno della sala: cambia a ogni lavoro ===== */
function sala(t,small){
  const h=k=>t.j.includes(k), R_=(x,y,w,q,f,e="")=>`<rect x="${x}" y="${y}" width="${w}" height="${q}" fill="${f}" ${e.includes("stroke")||w>=1000||w<13||q<7?"":`stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"`} ${e}/>`, B=(d,f,e="")=>P(d,f,`stroke="${INK}" stroke-width="3.2" ${e}`), wall=h("muri")?"#ffdf9e":"#a9a08e", o=[];
  o.push(R_(0,-50,1040,312,slope(wall)),R_(0,196,1040,66,slope(h("muri")?"#3f7a68":"#7d7768")),R_(0,190,1040,8,h("muri")?"#fff2d2":"#8f8775"));
  if(!h("muri")) o.push(S("M210 0L226 40L212 74L232 118","#7b7363",3),S("M880 20L862 66L882 96","#7b7363",3),P("M640 120q30 -14 52 6q10 26 -18 34q-40 4 -34 -40Z","#8d6a52"),S("M644 134h40M650 148h34M664 122v12M656 134v14M676 134v14","#6d4f3c",2));
  if(h("pavimento")) o.push(R_(0,262,1040,258,slope("#c9784e")),seq(8,r=>seq(14,k=>(k+r)%2?"":P(`M${520+(k-7)*(74+r*9)} ${262+r*r*4.2+r*3}h${74+r*9}l${(k-6.5)*4} ${(r+1)*(r+1)*4.2+3-r*r*4.2}h${-83-r*9}Z`,"#ecd2a4",'opacity=".75"'))));
  else o.push(R_(0,262,1040,258,slope("#7a6450")),[292,330,380,444].map(y=>S(`M0 ${y}L1040 ${y}`,"#5b493a",3)).join(""),S("M320 330L316 380M700 380L708 444M150 292L146 330M860 292L866 330","#5b493a",3),h("pulizia")?"":P("M560 470q60 -24 130 -4q30 26 -40 30q-90 4 -90 -26Z","#4b3b30",'opacity=".5"'));
  // finestra
  o.push(R_(236,54,130,118,"#6b4226",'rx="5"'),R_(244,62,114,102,h("pulizia")?"url(#day)":"#6f7f86"),S("M301 62V164M244 112H358","#6b4226",5));
  if(!h("pulizia")) o.push(`<g transform="rotate(-8 300 110)">${R_(226,84,150,16,"#8b6a48")}</g><g transform="rotate(7 300 130)">${R_(226,124,150,16,"#7c5c3c")}</g>`);
  if(h("fiori")) o.push(R_(232,166,138,17,slope("#b5532f"),'rx="3"'),seq(9,k=>S(`M${242+k*15} 168q${k%2?4:-4} -9 0 -16`,"#3f7a4a",3)+C(242+k*15,150-(k%3)*4,7,["#d9442c","#f7c93b","#f3a5b5"][k%3])+C(242+k*15,150-(k%3)*4,2.4,"#fff4df")),B("M228 46q74 -16 146 0l-6 34q-14 -20 -34 -24l-66 0q-22 6 -34 24Z","#d9442c",'opacity=".9"'));
  // forno
  if(h("forno")) o.push(B("M34 262V150C34 92 186 92 186 150V262Z",slope("#b5603f")),seq(5,r=>S(`M36 ${156+r*22}H184`,"#8a4229",2,'opacity=".6"')),B("M66 232V186C66 146 154 146 154 186V232Z","#2a1210"),B("M82 232C78 206 98 204 100 180C116 196 114 206 122 200C142 214 136 226 138 232Z","#f08a24"),P("M96 232C96 216 108 214 110 200C122 212 124 222 124 232Z","#ffd95a"),R_(56,232,108,10,"#d8c4a4"),R_(88,-52,44,156,slope("#a8563a")));
  else o.push(R_(46,120,128,142,slope("#8a7d6b")),`<g transform="rotate(-4 110 190)">${R_(40,150,140,18,"#7c5c3c")}${R_(40,190,140,18,"#8b6a48")}${R_(40,228,140,18,"#7c5c3c")}</g>`);
  // piano, quadri, dispensa col pacco
  if(h("quadri")) o.push([[700,40,14],[762,30,6],[824,44,18],[700,108,33],[824,112,21]].map(([x,y,k],i)=>`<g transform="translate(${x} ${y})">${R_(0,0,50,56,"#c9973f",'rx="3"')}${R_(5,5,40,46,["#e8d2ac","#a9c0a0","#d9b0a0","#b0c4d0","#ead3a4"][i])}<g transform="translate(25 27) scale(.32)">${person(KIN[k])}</g></g>`).join(""));
  o.push(R_(758,176,104,8,"#6b4226"),`<g transform="translate(810 176) scale(.5)">${parcel(5,"Assunta",14)}</g>`,t.fine?"":C(810,152,46,"#ffe07a",'opacity=".16"'));
  if(h("cantina")) o.push(R_(890,40,126,150,"#5a341e",'rx="4"'),seq(4,r=>R_(896,72+r*36,114,5,"#8a5a34")+seq(4,k=>P(`M${906+k*28} ${72+r*36}v-17q0 -4 3 -5v-7h6v7q3 1 3 5v17Z`,["#2f5b3a","#5a1f2e","#7a5a1c","#24452f"][(r+k)%4]))));
  if(h("banco")) o.push(R_(872,204,168,92,slope("#7a4a2a"),'rx="5"'),R_(864,196,176,12,"#ead9bd",'rx="4"'),R_(900,156,74,40,slope("#c9ced2"),'rx="5"'),R_(908,146,58,12,"#8c2f24",'rx="3"'),C(916,176,6,"#2b1510"),C(958,176,6,"#2b1510"),R_(928,182,18,14,"#fffaf0",'rx="3"'),S("M886 226H1026M886 250H1026","#5d351c",3));
  if(h("piano")) o.push(R_(456,146,158,116,slope("#33201c"),'rx="5"'),R_(448,204,174,16,slope("#4a2e26"),'rx="3"'),R_(458,206,154,8,"#fffaf0"),seq(17,k=>R_(464+k*9,206,3.4,5,"#1b1214")),R_(500,160,70,34,"#fffaf0",'transform="rotate(-2 535 176)"'),S("M508 170h54M508 178h54M508 186h40","#8d7355",1.6));
  // luce
  if(h("lampadario")) o.push(S("M520 -50V84","#c9973f",4),S("M430 104Q520 150 610 104M462 108Q520 60 578 108","#c9973f",6),[430,475,520,565,610].map((x,i)=>R_(x-4,[90,106,112,106,90][i],8,16,"#fffaf0")+C(x,[84,100,106,100,84][i],7,"#ffd95a")+C(x,[84,100,106,100,84][i],22,"#ffe9a0",'opacity=".3"')).join(""));
  else o.push(S(`M390 -50V${h("luce")?70:58}`,"#3a2a20",3),C(390,h("luce")?82:70,11,h("luce")?"#ffe58a":"#77736b"),h("luce")?C(390,82,44,"#ffe9a0",'opacity=".28"'):"");
  // insegna
  const nuovaI=h("insegna"); o.push(`<g ${nuovaI?"":'transform="rotate(5 420 40)"'}>${R_(420,22,230,54,slope(nuovaI?"#7a2b24":"#6e6152"),'rx="8" stroke="'+(nuovaI?"#f0c04a":"#544a3e")+'" stroke-width="4"')}<text x="535" y="58" text-anchor="middle" font-size="27" font-family="Georgia,serif" font-weight="700" fill="${nuovaI?"#ffe07a":"#b7ab95"}">${nuovaI?"Da Assunta":"D  Ass nt"}</text></g>`);
  if(h("forno")) o.push(S("M192 92H232",INK,5),[198,214,229].map((x,i)=>S(`M${x} 92v${12+i*5}`,INK,2.4)+C(x,112+i*5,8.500,"#d9813f",`stroke="${INK}" stroke-width="2.6"`)+E(x-3,109+i*5,2.500,1.600,"#ffd0a0")).join(""));
  if(h("tovaglie")) o.push(E(520,446,250,48,"#a83a34",`stroke="${INK}" stroke-width="3"`),E(520,446,226,39,"none",'stroke="#f7cf5e" stroke-width="4" stroke-dasharray="10 8"'));
  // tavoli e clienti
  const back=h("tavoli2")?[[300,300],[540,292],[770,304]]:[], front=h("tavoli")?[[180,404],[520,412],[860,404]]:[], folla=Math.min((back.length+front.length)*2,Math.round((t.cl-6)/5)), giro=[23,7,30,12,2,35,18,26,9,38,15,33]; let n=0;
  const seat=([x,y],s)=>{ let a=[-1,1].map(d=>R_(x+d*52*s-22*s,y-34*s,44*s,62*s,"#b8743c",`rx="${8*s}"`)+R_(x+d*52*s-14*s,y-24*s,28*s,20*s,"#8a5230",`rx="${5*s}"`)).join(""); if(!small||small===1) for(const d of [-1,1]) if(n<folla){ a+=`<g filter="url(#ink)" transform="translate(${x+d*52*s} ${y-58*s}) scale(${.74*s})">${person(KIN[giro[(n+t.d*5)%12]])}</g>`; n++; } const f=h("tovaglie"); return a+E(x,y+72*s,70*s,10*s,"#000",'opacity=".2"')+R_(x-6*s,y+20*s,12*s,52*s,"#5a341e")+B(`M${x-84*s} ${y}C${x-84*s} ${y+(f?50:34)*s} ${x+84*s} ${y+(f?50:34)*s} ${x+84*s} ${y}Z`,slope(f?"#fffaf0":h("muri")?"#d9442c":"#8a6242"))+(f?S(`M${x-76*s} ${y+17*s}Q${x} ${y+50*s} ${x+76*s} ${y+17*s}`,"#c9973f",3*s,'stroke-dasharray="3 6"'):"")+E(x,y,84*s,20*s,f?"#fffdf6":h("muri")?"#ee6a50":"#a17850",`stroke="${INK}" stroke-width="3"`)+E(x-38*s,y,18*s,6*s,"#fff",'stroke="#43261a" stroke-width="1.6"')+E(x+38*s,y,18*s,6*s,"#fff",'stroke="#43261a" stroke-width="1.6"')+E(x-38*s,y-1*s,10*s,3.500*s,"#d9742c")+E(x+38*s,y-1*s,10*s,3.500*s,"#7f9a3c")+P(`M${x-5*s} ${y-2*s}v${-22*s}h${10*s}v${22*s}Z`,"#2f5b3a"); };
  const sale=[...front.map(p=>[p,1.12]),...back.map(p=>[p,.84])], done=sale.map(([p,s])=>[p[1],seat(p,s)]).sort((a,b)=>a[0]-b[0]); o.push(done.map(x=>x[1]).join(""));
  if(h("luce")&&h("muri")) o.push(E(520,60,1100,620,"#ffcf6a",'opacity=".1"'));
  if(h("tavoli")&&small!==2) o.push(front.map(([x,y])=>[-42,42].map(q=>S(`M${x+q} ${y-14}q-6 -9 0 -17q6 -8 0 -16`,"#fff",3,'class="fumo" opacity=".6"')).join("")).join(""));
  if(!h("tavoli")) o.push(`<g transform="translate(560 360) rotate(-160)">${R_(-40,-8,80,12,"#7c5c3c")}${R_(-36,0,8,60,"#6b4a2e")}${R_(28,0,8,60,"#6b4a2e")}</g>`,h("pulizia")?"":[[250,420],[800,400],[850,420]].map(([x,y])=>R_(x,y-54,74,58,slope("#a9824e"))+S(`M${x+37} ${y-54}v58`,"#8a6538",3)).join(""));
  if(!h("pulizia")) o.push([[0,-44,1],[1040,-44,-1]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s} 1)">${S("M0 0L120 26M0 0L84 84M0 0L26 120M40 9Q34 34 9 40M80 18Q66 66 18 80","#ddd8cc",2,'opacity=".7"')}</g>`).join(""));
  if(!h("luce")) o.push(R_(0,-50,1040,570,"#141126",'opacity=".42"')); else if(!h("lampadario")) o.push(R_(0,-50,1040,570,"#141126",'opacity=".08"'));
  if(t.j.includes("milano")) o.push(`<g transform="translate(20 20)">${SEDI.filter(x=>h(x[0])).map((x,i)=>R_(0,i*30,150,24,"#7a2b24",'rx="5" stroke="#f0c04a" stroke-width="2"')+`<text x="75" y="${i*30+17}" text-anchor="middle" font-size="14" font-weight="700" fill="#ffe07a">${["Milano","New York","Luna"][i]}</text>`).join("")}</g>`);
  return o.flat().join("");
}

/* ===== La pagina ===== */
function tratView(v,back){
  const t=T_get(); if(!t.intro){ t.intro=1; t.q=[["dani","La trattoria di nonna","Nonna Assunta ti ha lasciato la sua trattoria. È chiusa da anni, e dentro ci vivono solo i ragni."],["paco","Zio Paco al telefono","«Io lì ci faccio un parcheggio. Dodici posti. Se la vuoi tenere, dimostrami che sta in piedi.»"],["dani","Come funziona","Con quello che vinci ai pacchi paghiamo i lavori, uno per ogni partita. I lavori portano clienti, e i clienti portano un incasso a ogni partita. Di quelli che passano la sera mi occupo io. Cioè, rispondi tu e io guardo."]]; lettera(t); T_set(t); }
  const s=savings(), c=CAPI[t.cap], l=lavori(t), p=c?.p, done=c?c.j.filter(x=>t.j.includes(x[0])).length:0; let who=null, text="", nome="", mo="", sotto="", tag="";
  const B_=(k,x,cls="")=>`<button data-trat="${k}" class="${cls}">${x}</button>`;
  if(t.q.length){ const [w,h,x]=t.q[0]; who=chi(w); nome=h; text=x; sotto=`<div class="scelte">${B_("q","Avanti")}</div>`; }
  else if(t.esito){ who=chi(t.esito.w); nome=who.n; text=t.esito.x; mo=t.esito.m; sotto=`<div class="scelte"><p>${t.esito.e}</p>${B_("e","Avanti")}</div>`; }
  else if(t.vis){ const v=VISITE[t.vis.v]; who=chi(v[2]); nome=who.n; text=v[3]; sotto=`<div class="scelte">${B_("v0",v[4][0])}${B_("v1",v[5][0],"alt")}</div>`; }
  else {
    const list=c?c.j:l; if(!list.some(x=>x[0]===scelto&&!t.j.includes(x[0]))) scelto=l[0]?.[0]; const x=list.find(y=>y[0]===scelto&&!t.j.includes(y[0]));
    tag=l.map(y=>`<button class="tag ${y[0]===scelto?"on":""} ${s>=y[3]&&t.work?"ok":""}" data-trat="s:${y[0]}" style="left:${POSTI[y[0]][0]/10.4}%;top:${(POSTI[y[0]][1]+44)/5.64}%"><b>${y[1]}</b><span>${eur(y[3])}</span></button>`).join("");
    const lav=x?`<div class="lav"><div><b>${x[1]}</b><span>${x[2]}</span></div><button data-trat="j:${x[0]}" ${s>=x[3]&&t.work?"":"disabled"}>${s<x[3]?`Mancano ${eur(x[3]-s)}`:t.work?`Paga ${eur(x[3])}`:"Domani"}<small>${s>=x[3]&&!t.work?"gioca un'altra partita":`+${x[4]} clienti`}</small></button></div>`:"";
    const pr=pronto(t)?`<div class="lav"><div><b>${p.t}</b><span>${p.d}</span></div><button data-trat="p">Gioca<small>${p.need?"serve la scelta giusta":`servono ${eur(posta(t))}`}</small></button></div>`:"";
    const vo=h_=>h_[t.d*7%h_.length]; sotto=`<p class="voce"><b>${t.j.includes("tavoli")?`Sentito al tavolo ${t.d%3+1}`:"Sentito dai ragni"}</b>«${vo(t.j.includes("tavoli")?VOCI:RAGNI)}»</p><div class="lavagna"><h3>${c?`Capitolo ${t.cap+1} · ${c.t}`:l.length?"Adesso si esagera":"Hai comprato tutto. Goditela."}${c?`<span class="passi">${c.j.map((_,i)=>`<i class="${i<done?"si":""}"></i>`).join("")}<i class="f"></i></span>`:""}</h3>${lav}${pr}</div><div class="scelte">${B_("g",pronto(t)?"Gioca un pranzo normale":"Gioca il pranzo di oggi",pronto(t)?"alt":"")}</div>`;
  }
  v.innerHTML=`<div class="loc ${who?"dial":""}"><div class="hud">${back}<span>Giorno ${t.d+1}</span><span>${t.cl} clienti</span><span title="Incasso a ogni partita">${eur(incasso(t))} a partita</span><span class="soldi">${eur(s)}</span><button class="mini" data-go="shop">Negozio</button></div><div class="scena_"><svg class="sala" viewBox="0 -44 1040 564" preserveAspectRatio="xMidYMid slice" role="img" aria-label="La sala della trattoria">${sala(t,who?2:0)}</svg>
    ${tag}${who?`<svg class="tizio ${mo}" viewBox="-60 -72 124 166" aria-hidden="true"><g filter="url(#ink)">${person(who)}</g></svg><div class="fumetto"><b>${nome}</b><p>${text}</p></div>`:""}</div><div class="bancone">${sotto}</div></div>`;
}
let scelto=null;
const POSTI={pulizia:[110,76],luce:[400,120],tavoli:[540,400],muri:[790,120],insegna:[535,60],forno:[130,200],fiori:[300,120],pavimento:[520,350],cantina:[930,120],quadri:[740,90],banco:[920,250],tavoli2:[520,290],tovaglie:[520,430],lampadario:[340,60],piano:[560,210],milano:[150,90],newyork:[150,90],luna:[150,90]};
function tratClick(k){
  const t=T_get(), money=n=>n?`${n>0?"+":"−"}${eur(Math.abs(n))}`:"", cl=n=>n?`${n>0?"+":"−"}${Math.abs(n)} ${Math.abs(n)===1?"cliente":"clienti"}`:"";
  if(k==="q"){ t.q.shift(); sfx.tap(); }
  else if(k==="e") delete t.esito;
  else if(k==="g") return play(MODES.festa);
  else if(k==="p"){ if(pronto(t)) return play(storiaMode()); }
  else if(k.startsWith("s:")){ scelto=k.slice(2); sfx.tap(); }
  else if(k[0]==="v"&&t.vis){ const v=VISITE[t.vis.v]; let [,x,n,m]=v[4+ +k[1]]; m*=t.cap+1; t.seen.push(t.vis.v);
    if(m<0) m=-Math.min(-m,savings()); t.cl+=n; if(m) save_(m); t.esito={w:v[2],x,m:n>1?"x-h":n<1?"x-s":"",e:[cl(n),money(m)].filter(Boolean).join(" · ")||"Nessun effetto. Capita."}; delete t.vis; n>0?sfx.low():sfx.tap(); }
  else if(k.startsWith("j:")){ const x=lavori(t).find(y=>y[0]===k.slice(2)); if(!x||!t.work||savings()<x[3]) return; save_(-x[3]); t.j.push(x[0]); t.cl+=x[4]; t.work=0; t.q.push([DOPO[x[0]][0],x[1],DOPO[x[0]][1]]); sfx.win(); toast(`${x[1]}: +${x[4]} clienti`); if(pronto(t)) t.q.push(["dani",CAPI[t.cap].p.t,"I lavori sono finiti. Manca solo il pranzo importante: "+CAPI[t.cap].p.d]); }
  T_set(t); menu("trattoria"); if(k.startsWith("j:")) $("view").querySelector(".sala")?.classList.add("nuovo");
}
TROPHIES.push(["Serranda alzata","Riapri la trattoria",()=>T_get().cap>=1],["Tutto esaurito","Porta la trattoria a 80 clienti",()=>T_get().cl>=80],["L'ultima ricevuta","Finisci la storia della trattoria",()=>T_get().fine],["Casa e bottega","Dai retta a 25 persone in trattoria",()=>T_get().seen.length>=25],["Coperto 9 €","Apri sulla Luna",()=>T_get().j.includes("luna")]);
