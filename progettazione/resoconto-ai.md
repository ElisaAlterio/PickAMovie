# Sessione 1
Ho utilizzato come chatbot Gemini per impostare la struttura iniziale del sito, dopo aver stabilito lo stile e la palette da usare.  
Ho realizzato la home page, con navbar che varia in base alla viewport: menù hamburger per 375 e 768px, e floating navigation bar per 1280px.
Creato un file javascript per le animazioni del menù a tendina e dei testi.

Problemi risolti:
* **Resa grafica del pulsante freccia nella hero:** Il carattere testuale `↓` risultava decentrato e troppo spesso; risolto sostituendolo con un'icona SVG centrata tramite Flexbox.
* **Variazione indesiderata dello spessore del font al passaggio del mouse nel menu:** Il tag `<button>` del sottomenu applicava una sintesi grassetto automatica e l'hover sembrava assottigliare il tratto di *Nighty Font*; risolto impostando esplicitamente `font-weight: 400` e `font-synthesis: none` su tutte le voci del menu.
* **Ritorno a capo delle voci del menu su smartphone (375 px):** Aumentata la larghezza massima adattiva del pannello laterale (`width: min(94vw, 410px)`) con `white-space: nowrap` per mantenere ogni voce su una singola linea senza scorrimento orizzontale[cite: 1].
* **Leggibilità del titolo `<h1>` in *Nighty Font*:** A dimensioni medie e con il grassetto predefinito del browser, le lettere risultavano troppo vicine e impastate; risolto impostando `font-weight: normal`, aumentando il corpo del carattere e bilanciando `letter-spacing` (`0.025em`) e `line-height` (`0.8`).

Che cosa è stato usato, modificato o scartato:
* **Scartato:**
   * Le prime versioni dell'header a barra piena e del pulsante hamburger senza riquadro, sostituite da un layout flottante più pulito.
  * Gli script inline in fondo a `index.html`, estratti in un file esterno dedicato (`script.js`) per poterli riutilizzare nelle altre pagine del sito.
* **Usato e modificato:**
  * **Navigazione responsive:** Su 375 e 768 px, pulsante hamburger sticky in colore primario (`#d92200`, hover `#5a0006`) con linee color sfondo (`#f2f2ed`) che apre il drawer destro in rosso secondario (`#920004`) con voci in *Nighty Font* e sottomenu *Catalogo* espandibile; su 1280 px, navbar a pillola sticky in colore primario con dropdown per *Generi* e *Durata* nello stesso colore e hover terziario.
  * **Animazioni e accessibilità (`script.js`):** Implementata la funzione `animateLetters` (con `IntersectionObserver` per attivarsi allo scroll nella sezione introduttiva, `requestAnimationFrame` per fluidità su desktop e controllo `prefers-reduced-motion`).
  * **Tipografia della sezione introduttiva:** Centrato il blocco su tutte le viewport e regolati dimensione (`clamp(2.4rem, 5.5vw, 4.4rem)`), peso (`normal`), spaziatura (`0.025em`) e interlinea (`0.8`) dell'`<h1>` per garantire piena leggibilità con *Nighty Font*.

  # Sessione 2
Ho creato un database con collegamento dinamico con Google Fogli (CSV).
Successivamente ho ultimato le due pagine Generi e Durata:
* **Layout e breakpoint (`375px`, `768px`, `1280px`):** Titolo **Generi** (*Nighty Font*) e `<h1>` allineati a sinistra (spostati al margine sinistro su `1280px`), seguiti dalla lista a tutta larghezza separata da linee spesse (`3px`).
* **Colori e fisarmonica:** Stati normali con box color sfondo (`--color-bg`) e testo scuro (`--color-text`), hover in rosso primario (`--color-primary`) con testo chiaro, e ritorno ai colori iniziali quando il box del genere si espande verso il basso.
* **Card delle locandine:**
  * Rettangolari con angoli arrotondati, `alt` letto dal CSV e **caricamento progressivo allo scorrimento** (`IntersectionObserver` + `loading="lazy"`).
  * Badge **SAGA** rosso primario in alto a destra per i film appartenenti a una saga.
  * Scheda informativa (sfondo rosso terziario `--color-tertiary` con **Titolo**, **Anno**, **Regista:** su riga dedicata e **Descrizione** in *Open Sans*) attivabile tramite **click** su mobile/tablet (`375px` e `768px`) e tramite **hover** su desktop (`1280px+`).
* **Struttura e filtri:** Replicata l'architettura della pagina Generi con le tre fasce del catalogo (**LUNGO (> 135 MIN)**, **STANDARD (100 - 135 MIN)**, **BREVE (< 100 MIN)**) alimentate dallo stesso CSV.
* **Badge minutaggio:** Al posto del badge *Saga*, tutte le locandine mostrano in alto a destra il box rosso primario con i minuti esatti del film (es. `148`).

Problemi risolti:
* **Immagini locandine non visibili**: Risolto sostituendo i percorsi locali mancanti (posters/...webp) con gli URL diretti delle locandine presi dal web (TMDB https://www.themoviedb.org/) e inseriti nel Foglio Google.

Che cosa è stato usato, modificato o scartato:
* **Scartato:**
   *Parola MIN nel badge della durata: Scartata per lasciare solo il valore numerico pulito.
* **Usato e modificato:**
  * Fonte dati unica live: Google Sheets pubblicato come CSV letto tramite fetch() dall'attributo data-csv del tag <main>.
  * Caricamento progressivo: IntersectionObserver + loading="lazy" per caricare le locandine solo quando entrano nello schermo.
  * Card informativa (retro): L'informazione sulla regia è stata spostata su una riga separata sotto l'anno (non più affiancata con il pallino •) con l'etichetta esplicita Regista: .... 
  Su desktop (1280px e superiori) l'apertura della scheda informativa è stata passata da click a hover (mantenendo il click su 375px e 768px).
  * Badge in alto a destra sulle locandine:In generi.html: il badge SAGA è stato spostato temporaneamente in basso a destra e poi riportato nella posizione definitiva in alto a destra.
  In durata.html: il badge mostra solo il numero dei minuti (es. 148) senza la scritta MIN.

## Sessione 3
Inizio impostazione della pagina Consigliati per te.
Aggiunta dei quattro stati.
Sistemazione titoli e gerarchie dei paragrafi.

Che cosa è stato modificato:
  * **Stile della barra di ricerca:** quando si scrive il titolo del film il box diventa rosso.

## Sessione 4
Cambio disposizione locandine nella pagina Consigliati per te.
Cambio font per i titoli.

Che cosa è stato modificato:
  * **Carosello:** le card nella pagina dei Consigliati sono state diposte in un carosello.
  * **Font:** cambiamento del font dei titoli da Nightydemo a Unbounded, font di Google Fonts.

## Sessione 5
Test per verificare se l'API Wikidata funziona, con codice html generato da Claude.
Ho aperto il sito da Github Pages per controllare che funzionasse anche non in locale, per poter poi procedere all'integrazione dell'API sul mio sito.

## Sessione 6
Cambiamenti sulla grafica.
Integrazione dell'API Wikidata usando Claude.
Impostazione del footer.

Che cosa è stato modificato:
  * **Nuova navbar desktop (style.css / script.js):** sostituzione della navbar a pillola fluttuante su viewport 1280px con una barra sticky a tutta larghezza color sfondo (--color-bg), brand Pick A Movie a sinistra, voci di navigazione a destra e comparsa di una linea sottile inferiore color testo (--color-text) allo scorrimento.
  * **Ottimizzazione delle spaziature verticali (style.css):** riduzione del padding-top di .page-section su desktop (1280px) per avvicinare le intestazioni alle pagine Generi, Durata e Consigliati per te.
  * **Inversione cromatica della sezione Hero**(sfondo --color-bg e titolo animato Pick A Movie in --color-text).
  * **Trasformazione della sezione introduttiva** #intro in un blocco a tutto schermo (100vh) scuro (--color-text) con titolo fisso compattato su 4 righe (max-width: 15ch), privo di animazione lettera per lettera.

Cosa è stato aggiunto:
  * **Inserimento di 5 pillole interattive animabili allo scroll** (Regista, Generi, Simili, Attori, Durata) con font Unbounded, sfondo rosso primario (--color-primary), stato hover in rosso terziario (--color-tertiary) e collegamenti diretti alle pagine del sito (generi.html, durata.html, consigliati.html).
  * **Wikidata API** nella pagina Consigliati per te, quando si seleziona un film compaiono gli attori e altri film in cui si possono trovare.

Problemi risolti:
  * **Sovrapposizione tra pillole e testo nella Home:** dopo aver ingrandito le pillole con il font Unbounded, le etichette laterali toccavano le lettere dell'intestazione; risolto riducendo max-width di .intro-heading a 15ch, allargando .intro-stage a 1180px, aumentando i margini esterni delle pillole su 768px e 1280px e impostando z-index: 3 su .intro-pills per garantire la piena cliccabilità di ogni link.
  * **Verifica responsive e accessibilità:** controllata la disposizione delle pillole in flex-wrap su 375px (senza scorrimento orizzontale) e il posizionamento assoluto su 768px e 1280px, mantenendo visibili gli stati :focus-visible per la navigazione da tastiera.
  * **Posizionamento sbagliato degli elementi dell'API nell'html** che non facevano seguire le stesse regole grafiche dei film basati sui contenuti.
  * **Linee di separazione** con spessori diverse a causa dell'errato posizionamento del codice nel file css.
  * **Il paragrafo del conteggio dei film era stato cancellato:** lo script andava in errore e il carosello restava vuoto. L'ho rimesso.
  * **Il blocco degli attori era fuori dal contenitore dei risultati:** era sempre visibile e attaccato al bordo. L'ho spostato dentro.
  * **Le linee tra gli attori avevano spessori diversi:** le ho disegnate con un bordo invece che con un rettangolo trasformato.
  * **Il click sulle locandine ridisegnava la fila due volte e riportava il carosello all'inizio:** ho eliminato la chiamata doppia.
  * Frammenti di HTML duplicati in fondo a `consigliati.html` e `</main>` mancante in `index.html`: sistemati.

## Sessione 7
Revisione degli stati di caricamento, dati, nessun dato ed errore.

Come è stato verificato:
Ho provato ogni stato una pagina alla volta (generi, durata, consigliati) con gli strumenti per sviluppatori del browser e ripristinato i file con `git restore` dopo ogni prova.

| Stato | Come l'ho provato | Cosa ho visto | generi | durata | consigliati |
|---|---|---|---|---|---|
| Caricamento | Network, Slow 3G, cache disattivata | Messaggio di caricamento, poi i film | [✔ / ✘] | [✔ / ✘] | [✔ / ✘] |
| Dati | Ricarica normale | Film mostrati, messaggio nascosto | [✔ / ✘] | [✔ / ✘] | [✔ / ✘] |
| Nessun dato | `data-csv` che punta a un CSV con la sola intestazione | Messaggio "nessun film" | [✔ / ✘] | [✔ / ✘] | [✔ / ✘] |
| Errore | Indirizzo del CSV sbagliato di una lettera | Messaggio d'errore in rosso | [✔ / ✘] | [✔ / ✘] | [✔ / ✘] |

API Wikidata (blocco attori):
- Caricamento: [✔ / ✘] con Slow 3G.
- Dati: [✔ / ✘] dal sito pubblicato su GitHub Pages.
- Nessun dato: [✔ / ✘] alzando temporaneamente la soglia di notorietà.
- Errore: [✔ / ✘] sbagliando di proposito l'indirizzo di Wikidata; il messaggio compare solo nel blocco attori e i 5 consigliati restano.

## Sessione 8
Ottimizzazione del footer.
Visualizzando il sito web da tablet e Mobile ho notato dei problemi di Responsive, quindi ho risolto problemi di leggibilità per le viewport 375/768px nella pagina dei Consigliati.

Che cosa è stato modificato:
  * **Ottimizzazione del footer**:
    - Mandare a capo la riga dei crediti subito dopo Wikidata (CC0). per migliorare la gerarchia di lettura.
    - Nella viewport desktop (1280px), avvicinare gli elementi del footer ai margini laterali (2.5rem) per allinearli alla navbar superiore.
    - Nelle viewport tablet (768px) e desktop (1280px), mantenere il logo TMDB e la dicitura ufficiale ("This product uses the TMDB API but is not endorsed or certified by TMDB.") su un'unica riga, lasciando la normale andata a capo su mobile (375px).

  * **Risoluzione dei problemi di leggibilità su 375px e 768px:** nella pagina Consigliati per te, i badge rossi con il motivo della raccomandazione (.film-reason-badge) troncavano il testo con i puntini di sospensione (STESSO REGISTA • F...). È stato richiesto di far espandere il box mandando il testo a capo e centrandolo all'interno della pillola su mobile e tablet.

## Sessione 9
Aggiunta logo e animazione con il passaggio del mouse nella Home.