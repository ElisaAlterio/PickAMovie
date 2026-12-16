document.addEventListener("DOMContentLoaded", async () => {
  const mainEl = document.getElementById("contenuto-principale");
  const pickerGrid = document.getElementById("catalogo-picker-grid");
  const searchInput = document.getElementById("cerca-film");
  const countEl = document.getElementById("conteggio-catalogo");
  const emptyEl = document.getElementById("nessun-risultato");

  const resultsSection = document.getElementById("risultati-consigliati");
  const resultsGrid = document.getElementById("consigliati-grid");
  const chosenTitleEl = document.getElementById("film-scelto-nome");
  const resetBtn = document.getElementById("reset-selezione");

  if (!mainEl || !pickerGrid) return;

  // Riquadro testo pulito per i 4 stati del catalogo CSV
  const carouselEl = pickerGrid.closest(".picker-carousel") || pickerGrid;
  const statusEl = document.createElement("p");
  statusEl.className = "data-status";
  statusEl.setAttribute("role", "status");
  statusEl.setAttribute("aria-live", "polite");
  carouselEl.parentNode.insertBefore(statusEl, carouselEl);

  function setPickerStatus(state, message = "") {
    statusEl.className = "data-status";
    if (state === "data") {
      statusEl.hidden = true;
      return;
    }
    statusEl.hidden = false;
    if (state === "error") statusEl.classList.add("data-status--error");
    if (state === "empty") statusEl.classList.add("data-status--empty");
    statusEl.textContent = message;
  }

  const csvUrl = mainEl.dataset.csv;
  if (!csvUrl) {
    setPickerStatus("error", "Errore: sorgente dati CSV non configurata.");
    return;
  }

  // STATO 1 CSV: CARICAMENTO
  setPickerStatus("loading", "Caricamento dei film disponibili in corso...");
  countEl.textContent = "Caricamento...";

  let movies = [];
  try {
    const response = await fetch(csvUrl);
    if (!response.ok) throw new Error(`Errore HTTP: ${response.status}`);
    const csvText = await response.text();

    // Parsing del CSV tramite libreria CDN Papa Parse
    const parsed = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true
    });

    movies = parsed.data.map((row) => {
      const film = {};
      Object.keys(row).forEach((col) => {
        film[col.trim()] = (row[col] || "").trim();
      });
      film.generi = (film.generi || "").split(";").map((g) => g.trim());
      return film;
    });

    // STATO 3 CSV: NESSUN DATO
    if (movies.length === 0) {
      setPickerStatus("empty", "Nessun film presente nel catalogo.");
      countEl.textContent = "0 film disponibili";
      return;
    }

    // STATO 2 CSV: DATI CARICATI
    setPickerStatus("data");
  } catch (err) {
    // STATO 4 CSV: ERRORE
    console.error("Impossibile caricare il CSV da Google Fogli:", err);
    setPickerStatus("error", "Errore nel caricamento del catalogo. Controlla la connessione e riprova.");
    countEl.textContent = "Catalogo non disponibile";
    return;
  }

  let selectedId = null;

  // Caricamento progressivo delle locandine durante lo scorrimento
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      if (img.dataset.src) {
        img.src = img.dataset.src;
        img.removeAttribute("data-src");
        segnaCaricamentoLocandina(img);
      }
      obs.unobserve(img);
    });
  }, { root: pickerGrid, rootMargin: "0px 300px" });

  // Renderizza la griglia dei film di partenza
  function renderPicker(list, keepScroll = false) {
    const savedScroll = pickerGrid.scrollLeft;
    pickerGrid.innerHTML = "";
    countEl.textContent = `${list.length} ${list.length === 1 ? "film disponibile" : "film disponibili"}`;
    emptyEl.hidden = list.length > 0;

    list.forEach((film, index) => {
      const filmKey = film.id || `${film.titolo}-${index}`;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "film-card picker-card";
      if (selectedId === filmKey) card.classList.add("is-selected");
      card.setAttribute("aria-label", `Scegli ${film.titolo} per ricevere consigli simili`);

      if (selectedId === filmKey) {
        const badge = document.createElement("span");
        badge.className = "film-saga-badge";
        badge.textContent = "Scelto";
        card.appendChild(badge);
      }

      const img = document.createElement("img");
      img.className = "film-poster";
      img.dataset.src = film.locandina;
      img.alt = film.alt_locandina || `Locandina di ${film.titolo}`;
      img.loading = "lazy";
      img.decoding = "async";

      card.appendChild(img);

      card.addEventListener("click", () => {
        selectedId = filmKey;
        renderPicker(getFilteredMovies(), true);
        showRecommendations(film);
      });

      pickerGrid.appendChild(card);
      observer.observe(img);
    });

    pickerGrid.scrollLeft = keepScroll ? savedScroll : 0;   // <- NUOVA
    updateArrows();
  }

  // Calcola e mostra i 5 film più simili
  function showRecommendations(targetFilm) {
    const scored = movies
      .filter((m) => m.titolo !== targetFilm.titolo)
      .map((candidate) => computeSimilarity(targetFilm, candidate))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    chosenTitleEl.textContent = targetFilm.titolo;
    resultsGrid.innerHTML = "";

    scored.forEach(({ movie, reason }) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "film-card";
      card.setAttribute("aria-pressed", "false");
      card.setAttribute("aria-label", `Mostra dettagli di ${movie.titolo}`);

      const badge = document.createElement("span");
      badge.className = "film-saga-badge film-reason-badge";
      badge.textContent = reason;

      const img = document.createElement("img");
      img.className = "film-poster";
      img.src = movie.locandina;
      img.alt = movie.alt_locandina || `Locandina di ${movie.titolo}`;
      img.loading = "eager";
      img.decoding = "async";

      const info = document.createElement("div");
      info.className = "film-info";

      const title = document.createElement("h3");
      title.className = "film-info-title";
      title.textContent = movie.titolo;

      const year = document.createElement("p");
      year.className = "film-info-year";
      year.textContent = movie.anno;

      const director = document.createElement("p");
      director.className = "film-info-director";
      director.textContent = `Regista: ${movie.regista.replace(/;\s*/g, ", ")}`;

      const desc = document.createElement("p");
      desc.className = "film-info-desc";
      desc.textContent = movie.descrizione;

      info.append(title, year, director, desc);
      card.append(badge, img, info);
      segnaCaricamentoLocandina(img);

      card.addEventListener("click", () => {
        if (window.matchMedia("(min-width: 1280px)").matches) return;
        const flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-pressed", String(flipped));
      });

      resultsGrid.appendChild(card);
    });

    resultsSection.hidden = false;
    if (window.mostraAttoriComuni) window.mostraAttoriComuni(targetFilm, movies);
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Algoritmo Content-Based Filtering con spiegazione per il badge
  function computeSimilarity(base, other) {
    let score = 0;

    const baseDirs = base.regista.split(";").map((d) => d.trim().toLowerCase()).filter(Boolean);
    const otherDirs = other.regista.split(";").map((d) => d.trim().toLowerCase()).filter(Boolean);
    const sameDirector = baseDirs.some((d) => otherDirs.includes(d));
    if (sameDirector) score += 4.5;

    const sharedGenres = base.generi.filter((g) => g && other.generi.includes(g));
    score += sharedGenres.length * 3;

    const sameDuration = base.fascia_durata && base.fascia_durata === other.fascia_durata;
    if (sameDuration) score += 1.5;

    const yearDiff = Math.abs(Number(base.anno) - Number(other.anno));
    if (!Number.isNaN(yearDiff) && yearDiff <= 8) score += 1;

    const kwOverlap = countKeywordOverlap(base.descrizione, other.descrizione);
    score += kwOverlap * 0.6;

    let reason = "Affinità trama";
    if (sameDirector && sharedGenres.length > 0) {
      reason = `Stesso regista • ${sharedGenres[0]}`;
    } else if (sameDirector) {
      reason = "Stesso regista";
    } else if (sharedGenres.length >= 2) {
      reason = `${sharedGenres[0]} • ${sharedGenres[1]}`;
    } else if (sharedGenres.length === 1) {
      reason = sameDuration ? `${sharedGenres[0]} • Durata simile` : sharedGenres[0];
    } else if (sameDuration) {
      reason = "Stessa durata";
    }

    return { movie: other, score, reason };
  }

  function countKeywordOverlap(textA, textB) {
    const stopWords = new Set([
      "della", "delle", "degli", "dello", "nella", "nelle", "negli", "sulla",
      "anche", "come", "dove", "mentre", "dopo", "prima", "verso", "senza",
      "propria", "proprio", "loro", "viene", "quando", "tutto", "tutti", "vita", "film"
    ]);
    const tokenize = (str) =>
      new Set(
        (str || "")
          .toLowerCase()
          .replace(/[^\p{L}\s]/gu, " ")
          .split(/\s+/)
          .filter((w) => w.length >= 5 && !stopWords.has(w))
      );
    const setA = tokenize(textA);
    const setB = tokenize(textB);
    let matches = 0;
    setA.forEach((word) => {
      if (setB.has(word)) matches++;
    });
    return matches;
  }

  function getFilteredMovies() {
    const q = (searchInput.value || "").trim().toLowerCase();
    if (!q) return movies;
    return movies.filter(
      (m) =>
        m.titolo.toLowerCase().includes(q) ||
        m.regista.toLowerCase().includes(q)
    );
  }

  searchInput.addEventListener("input", () => {
    renderPicker(getFilteredMovies());
  });

    // Pulsante X personalizzato per cancellare la ricerca
  const clearBtn = document.getElementById("cerca-film-reset");

  if (clearBtn) {
    searchInput.addEventListener("input", () => {
      clearBtn.hidden = searchInput.value === "";
    });

    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchInput.dispatchEvent(new Event("input")); // aggiorna la griglia e nasconde la X
      searchInput.focus();
    });
  }

  resetBtn.addEventListener("click", () => {
    selectedId = null;
    if (window.azzeraAttoriComuni) window.azzeraAttoriComuni();
    resultsSection.hidden = true;
    renderPicker(getFilteredMovies());
    searchInput.focus();
  });

    // Frecce del carosello
  const prevBtn = document.getElementById("picker-prev");
  const nextBtn = document.getElementById("picker-next");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function updateArrows() {
    prevBtn.disabled = pickerGrid.scrollLeft <= 4;
    nextBtn.disabled = pickerGrid.scrollLeft + pickerGrid.clientWidth >= pickerGrid.scrollWidth - 4;
  }

  function scrollPicker(direction) {
    pickerGrid.scrollBy({
      left: direction * pickerGrid.clientWidth * 0.85,
      behavior: reduceMotion ? "auto" : "smooth"
    });
  }

  prevBtn.addEventListener("click", () => scrollPicker(-1));
  nextBtn.addEventListener("click", () => scrollPicker(1));
  pickerGrid.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);

  renderPicker(movies);
});

/* =========================================================
   Selezione basata sugli attori (dati da Wikidata)
   ========================================================= */
(function () {
  const blocco = document.getElementById("attori-comuni");
  if (!blocco) return;

  const nomeFilmEl = document.getElementById("attori-film-nome");
  const statusEl = document.querySelector("#attori-stato .data-status");
  const legendaEl = document.getElementById("attori-legenda");
  const listaEl = document.getElementById("attori-lista");

  /* Indirizzi dei servizi. Per provare lo stato d'errore basta
     sbagliare di proposito uno di questi due indirizzi. */
  const API_URL = "https://www.wikidata.org/w/api.php";
  const SPARQL_URL = "https://query.wikidata.org/sparql";

  const MAX_ATTORI = 6;            // attori mostrati
  const MAX_FILM_PER_ATTORE = 4;   // film mostrati per ogni attore
  const SOGLIA_NOTORIETA = 15;     // un film conta se ha almeno 15 versioni linguistiche su Wikipedia
  const RITARDO_MS = 300;          // evita richieste se l'utente clicca molto in fretta
  const TIMEOUT_MS = 40000;

  const TIPI_FILM = "wd:Q11424 wd:Q24869 wd:Q202866 wd:Q29168811";

  let catalogo = [];         // i film del sito (passati da consigliati.js)
  let richiestaCorrente = 0; // per ignorare le risposte di scelte già superate
  const cacheId = new Map();         // film del sito -> identificativo Wikidata
  const cacheAttori = new Map();     // identificativo -> dati già scaricati

  /* ---------- Stati della sezione ---------- */
  function setStatus(stato, messaggio = "") {
    statusEl.className = "data-status";
    if (stato === "idle" || stato === "data") {
      statusEl.hidden = true;
      statusEl.textContent = "";
      return;
    }
    statusEl.hidden = false;
    if (stato === "error") statusEl.classList.add("data-status--error");
    if (stato === "empty") statusEl.classList.add("data-status--empty");
    statusEl.textContent = messaggio;
  }

  function svuota() {
    listaEl.textContent = "";
    legendaEl.hidden = true;
  }

  function messaggioErrore(err) {
    if (err && err.name === "AbortError") {
      return "Wikidata sta impiegando troppo tempo a rispondere. Riprova tra poco.";
    }
    if (err && err.status === 429) {
      return "Wikidata ha ricevuto troppe richieste. Aspetta qualche secondo e riprova.";
    }
    if (err && (err.status === 500 || err.status === 504)) {
      return "Wikidata non è riuscito a elaborare la richiesta. Riprova tra poco.";
    }
    return "Non riesco a contattare Wikidata in questo momento. I film consigliati qui sopra restano disponibili: riprova più tardi.";
  }

  /* ---------- Rete ---------- */
  async function richiediJson(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const risposta = await fetch(url, { signal: controller.signal });
      if (!risposta.ok) {
        const errore = new Error(`HTTP ${risposta.status}`);
        errore.status = risposta.status;
        throw errore;
      }
      return await risposta.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function sparql(query) {
    const params = new URLSearchParams({ query, format: "json" });
    const dati = await richiediJson(`${SPARQL_URL}?${params}`);
    return dati.results.bindings;
  }

  /* ---------- Collegare un film del sito a Wikidata ---------- */
  async function cercaCandidati(testo, lingua) {
    const params = new URLSearchParams({
      action: "wbsearchentities",
      search: testo,
      language: lingua,
      uselang: lingua,
      type: "item",
      limit: "10",
      format: "json",
      origin: "*"
    });
    const dati = await richiediJson(`${API_URL}?${params}`);
    return (dati.search || []).map((s) => s.id).filter((id) => /^Q\d+$/.test(id));
  }

  /* Tra i candidati tiene solo i film veri (la ricerca restituisce
     anche libri, colonne sonore, serie...), con l'anno di uscita. */
  async function filtraFilm(ids) {
    const query = `SELECT ?item ?anno WHERE {
  VALUES ?item { ${ids.map((i) => "wd:" + i).join(" ")} }
  VALUES ?tipo { ${TIPI_FILM} }
  ?item wdt:P31 ?tipo .
  OPTIONAL { ?item wdt:P577 ?data . BIND(YEAR(?data) AS ?anno) }
}`;
    const righe = await sparql(query);
    const perId = new Map();
    righe.forEach((b) => {
      const qid = b.item.value.split("/").pop();
      const anno = b.anno ? Number(b.anno.value) : null;
      const esistente = perId.get(qid);
      if (!esistente) {
        perId.set(qid, { id: qid, anno });
      } else if (anno && (!esistente.anno || anno < esistente.anno)) {
        esistente.anno = anno;
      }
    });
    return ids.filter((id) => perId.has(id)).map((id) => perId.get(id));
  }

  // Sceglie il candidato giusto grazie all'anno del film nel foglio
  function scegliPerAnno(candidati, anno) {
    if (candidati.length === 0) return null;
    if (!anno) return candidati[0];
    const esatto = candidati.find((c) => c.anno === anno);
    if (esatto) return esatto;
    return candidati.find((c) => c.anno && Math.abs(c.anno - anno) <= 1) || null;
  }

  /* Se nel foglio c'è la colonna "wikidata_id" viene usata (collegamento
     esatto); altrimenti l'identificativo si ricava da titolo e anno. */
  async function trovaQid(film) {
    if (film.wikidata_id && /^Q\d+$/i.test(film.wikidata_id)) {
      return film.wikidata_id.toUpperCase();
    }
    const chiave = `${film.titolo}|${film.anno}`;
    if (cacheId.has(chiave)) return cacheId.get(chiave);

    const anno = Number(film.anno) || null;
    let qid = null;
    for (const lingua of ["it", "en"]) {
      const ids = await cercaCandidati(film.titolo, lingua);
      if (ids.length === 0) continue;
      const scelto = scegliPerAnno(await filtraFilm(ids), anno);
      if (scelto) {
        qid = scelto.id;
        break;
      }
    }
    cacheId.set(chiave, qid);
    return qid;
  }

  /* ---------- Attori del film e loro altri film ---------- */
  function costruisciQueryAttori(qid) {
    return `SELECT ?attore ?nome ?film ?filmLabel ?anno ?pop WHERE {
  wd:${qid} wdt:P161 ?attore .
  ?attore rdfs:label ?nome .
  FILTER(LANG(?nome) = "en")
  ?film wdt:P161 ?attore .
  FILTER(?film != wd:${qid})
  VALUES ?tipo { ${TIPI_FILM} }
  ?film wdt:P31 ?tipo .
  ?film wikibase:sitelinks ?pop .
  FILTER(?pop >= ${SOGLIA_NOTORIETA})
  OPTIONAL { ?film wdt:P577 ?data . BIND(YEAR(?data) AS ?anno) }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "it,en". }
}`;
  }

  // Raggruppa le righe per attore
  function raggruppaPerAttore(righe) {
    const perAttore = new Map();
    righe.forEach((b) => {
      const label = b.filmLabel ? b.filmLabel.value : "";
      if (!label || /^Q\d+$/.test(label)) return; // film senza titolo in Wikidata
      const attoreId = b.attore.value.split("/").pop();
      const filmId = b.film.value.split("/").pop();
      const anno = b.anno ? Number(b.anno.value) : null;
      const pop = b.pop ? Number(b.pop.value) : 0;

      if (!perAttore.has(attoreId)) {
        perAttore.set(attoreId, { nome: b.nome.value, film: new Map() });
      }
      const filmDellAttore = perAttore.get(attoreId).film;
      const esistente = filmDellAttore.get(filmId);
      if (!esistente) {
        filmDellAttore.set(filmId, { id: filmId, label, anno, pop });
      } else if (anno && (!esistente.anno || anno < esistente.anno)) {
        esistente.anno = anno;
      }
    });
    return perAttore;
  }

  /* ---------- Confronto con il catalogo del sito ---------- */
  function normalizza(testo) {
    return (testo || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function nelCatalogo(qid, titolo, anno) {
    const titoloNorm = normalizza(titolo);
    return catalogo.some((film) => {
      if (film.wikidata_id && /^Q\d+$/i.test(film.wikidata_id)) {
        return film.wikidata_id.toUpperCase() === qid;
      }
      if (normalizza(film.titolo) !== titoloNorm) return false;
      const annoFoglio = Number(film.anno);
      return !anno || !annoFoglio || Math.abs(annoFoglio - anno) <= 1;
    });
  }

  /* Prima gli attori con più film nel catalogo, poi quelli con film più noti.
     Per ogni attore, prima i film del catalogo, poi i più noti. */
  function preparaVoci(perAttore) {
    const voci = [];
    perAttore.forEach((attore) => {
      const film = Array.from(attore.film.values()).map((f) => ({
        ...f,
        catalogo: nelCatalogo(f.id, f.label, f.anno)
      }));
      film.sort((a, b) => Number(b.catalogo) - Number(a.catalogo) || b.pop - a.pop);

      voci.push({
        nome: attore.nome,
        film,
        nCatalogo: film.filter((f) => f.catalogo).length,
        notorieta: film.slice(0, MAX_FILM_PER_ATTORE).reduce((somma, f) => somma + f.pop, 0)
      });
    });
    voci.sort(
      (a, b) =>
        b.nCatalogo - a.nCatalogo ||
        b.notorieta - a.notorieta ||
        a.nome.localeCompare(b.nome, "it")
    );
    return voci.slice(0, MAX_ATTORI);
  }

  /* ---------- Visualizzazione ---------- */
  function mostraVoci(voci) {
    listaEl.textContent = "";

    voci.forEach((voce) => {
      const li = document.createElement("li");
      li.className = "attori-item";

      const nome = document.createElement("strong");
      nome.className = "attori-nome";
      nome.textContent = voce.nome;

      const elenco = document.createElement("ul");
      elenco.className = "attori-film";

      voce.film.slice(0, MAX_FILM_PER_ATTORE).forEach((f) => {
        const chip = document.createElement("li");
        chip.className = f.catalogo ? "attori-chip attori-chip--catalogo" : "attori-chip";
        chip.append(f.anno ? `${f.label} (${f.anno})` : f.label);

        if (f.catalogo) {
          const nota = document.createElement("span");
          nota.className = "visually-hidden";
          nota.textContent = " (nel catalogo)";
          chip.append(nota);
        }
        elenco.append(chip);
      });

      const altri = voce.film.length - MAX_FILM_PER_ATTORE;
      if (altri > 0) {
        const piu = document.createElement("li");
        piu.className = "attori-altri";
        piu.textContent = `e altri ${altri} film`;
        elenco.append(piu);
      }

      li.append(nome, elenco);
      listaEl.append(li);
    });

    legendaEl.hidden = false;
  }

  /* ---------- Flusso principale ---------- */
  async function elabora(film, id) {
    try {
      await new Promise((resolve) => setTimeout(resolve, RITARDO_MS));
      if (id !== richiestaCorrente) return;

      const qid = await trovaQid(film);
      if (id !== richiestaCorrente) return;

      if (!qid) {
        setStatus(
          "empty",
          "Non riesco a collegare questo film a Wikidata, quindi non posso mostrare gli altri film dei suoi attori."
        );
        return;
      }

      let perAttore = cacheAttori.get(qid);
      if (!perAttore) {
        perAttore = raggruppaPerAttore(await sparql(costruisciQueryAttori(qid)));
        cacheAttori.set(qid, perAttore);
      }
      if (id !== richiestaCorrente) return;

      const voci = preparaVoci(perAttore);
      if (voci.length === 0) {
        setStatus(
          "empty",
          "Wikidata non elenca gli attori di questo film, oppure non trova altri film molto noti con gli stessi attori."
        );
        return;
      }

      setStatus("data");
      mostraVoci(voci);
    } catch (err) {
      if (id !== richiestaCorrente) return;
      console.error("Errore Wikidata:", err);
      svuota();
      setStatus("error", messaggioErrore(err));
    }
  }

  /* ---------- Funzioni usate da consigliati.js ---------- */
  window.mostraAttoriComuni = function (film, filmDelSito) {
    catalogo = Array.isArray(filmDelSito) ? filmDelSito : [];
    const id = ++richiestaCorrente;
    nomeFilmEl.textContent = film.titolo;
    svuota();
    setStatus("loading", `Cerco gli attori di ${film.titolo} su Wikidata…`);
    elabora(film, id);
  };

  window.azzeraAttoriComuni = function () {
    richiestaCorrente++;
    svuota();
    setStatus("idle");
  };

  setStatus("idle");
})();