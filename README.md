# Che Pacco?

Il gioco dei pacchi, ma con i parenti. Venti parenti a tavola, venti pacchi con un piatto regionale sopra e un premio dentro, e Zio Paco che chiama per comprare il tuo.

È scritto in JavaScript senza librerie. Disegni, animazioni e musica sono fatti dal codice, quindi non ci sono immagini né file audio.

**Si gioca qui:** https://lanzilottilorenzo.github.io/che-pacco/

Il sito si aggiorna da solo a ogni modifica di `main`, in pochi minuti.

## Provarlo sul proprio PC

Serve solo [Python](https://www.python.org/downloads/).

```
python build.py
```

Crea `che-pacco.html`: aprilo con doppio clic. Dopo ogni modifica rilancia il comando e ricarica la pagina.

`che-pacco.html` non è su GitHub perché si ricrea da solo. Non modificarlo a mano: le modifiche si fanno in `src/`.

## Dove sta cosa

| File in `src/` | Cosa contiene |
| --- | --- |
| `shell.html` | Pagina, stili e testo di «Come si gioca» |
| `caso.js` | Piatti, premi, frasi e funzioni di base |
| `art.js` | Disegno dei personaggi |
| `famiglia.js` | I primi venti parenti |
| `cugini.js` | Gli altri venti, i loro segreti e il secondo finale |
| `storie.js` | Segreti dei primi venti e primo finale |
| `kin.js` | Caratteri, bugie, battute e dialetti |
| `tavolata.js` | Partita guidata, scenette e memoria dei parenti |
| `vita.js` | Memoria di Zio Paco, imprevisti e cartolina |
| `casa.js` | Stanza, pranzi a tema e negozio |
| `feste.js` | Capodanno, Pasqua, compleanno e calendario |
| `film.js`, `finali.js` | Filmati di inizio e di fine |
| `modes.js` | Menu, modalità e trofei |
| `classifica.js` | Punti, classifica tra amici e mondiale |
| `carte.js` | Regole della Festa, ospiti al telefono, ultimo caffè, serie e obiettivi |
| `trattoria.js` | Storia della trattoria: capitoli, lavori, clienti, visite serali e disegno della sala |
| `suono.js`, `voce.js` | Musica, effetti e movimento delle bocche |
| `ui.js` | Tavolo, pulsanti e fumetti |
| `logic.js` | Come procede una partita, sfide e telefonate |

Se aggiungi un file, mettilo anche nell'elenco in `build.py`.

## Classifica mondiale

Usa un progetto Supabase. `server/classifica-mondiale.sql` crea la tabella e le funzioni. La chiave in `classifica.js` è quella pubblica e può stare nel codice. La chiave segreta e la password del database non vanno mai messe qui.

**Attenzione:** anche le partite di prova finiscono nella classifica vera, se hai scelto un soprannome.

## Lavorare in due

- `main` è la versione buona: quello che finisce lì va subito online.
- Ognuno lavora sul suo branch, per esempio `dev-lorenzo`.
- Quando una modifica funziona, si apre una pull request verso `main` e l'altro la guarda.
- Prima di iniziare conviene scaricare le novità e avvisarsi su quale file si lavora: molte righe sono lunghe e due modifiche allo stesso punto vanno in conflitto.
