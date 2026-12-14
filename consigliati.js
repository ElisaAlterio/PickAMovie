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
        renderPicker(getFilteredMovies());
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

      card.addEventListener("click", () => {
        if (window.matchMedia("(min-width: 1280px)").matches) return;
        const flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-pressed", String(flipped));
      });

      resultsGrid.appendChild(card);
    });

    resultsSection.hidden = false;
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

  resetBtn.addEventListener("click", () => {
    selectedId = null;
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