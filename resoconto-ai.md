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