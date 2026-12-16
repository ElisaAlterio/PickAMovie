document.addEventListener("DOMContentLoaded", async () => {
  const mainEl = document.getElementById("contenuto-principale");
  const accordionList = document.querySelector(".generi-list");
  const durationItems = document.querySelectorAll(".generi-item");
  if (!mainEl || !accordionList || !durationItems.length) return;

  // Riquadro per mostrare i 4 stati (caricamento, dati, nessun dato, errore)
  const statusBox = document.createElement("div");
  statusBox.className = "container";
  statusBox.innerHTML = `<p class="data-status" role="status" aria-live="polite"></p>`;
  const statusText = statusBox.querySelector("p");
  accordionList.parentNode.insertBefore(statusBox, accordionList);

  function setStatus(state, message = "") {
    statusText.className = "data-status";
    if (state === "data") {
      statusBox.hidden = true;
      return;
    }
    statusBox.hidden = false;
    if (state === "error") statusText.classList.add("data-status--error");
    if (state === "empty") statusText.classList.add("data-status--empty");
    statusText.textContent = message;
  }

  const csvUrl = mainEl.dataset.csv;
  if (!csvUrl) {
    setStatus("error", "Errore: link alla sorgente dati non trovato.");
    return;
  }

  // STATO 1: CARICAMENTO
  setStatus("loading", "Caricamento del catalogo per durata in corso...");

  let movies = [];
  try {
    const response = await fetch(csvUrl);
    if (!response.ok) throw new Error(`Errore HTTP: ${response.status}`);
    const csvText = await response.text();

    // Parsing del CSV con la libreria CDN Papa Parse
    const parsed = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true
    });

    movies = parsed.data.map((row) => {
      const film = {};
      Object.keys(row).forEach((col) => {
        film[col.trim()] = (row[col] || "").trim();
      });
      return film;
    });

    // STATO 3: NESSUN DATO
    if (movies.length === 0) {
      setStatus("empty", "Nessun film disponibile al momento nel catalogo.");
      return;
    }

    // STATO 2: DATI CARICATI
    setStatus("data");
  } catch (error) {
    // STATO 4: ERRORE
    console.error("Impossibile caricare il CSV da Google Fogli:", error);
    setStatus("error", "Errore nel caricamento dei dati. Impossibile raggiungere il catalogo.");
    return;
  }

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
  }, { rootMargin: "150px 0px" });

  // Collega ogni fascia di durata alle rispettive locandine
  durationItems.forEach((item) => {
    const fasciaTarget = item.dataset.fascia;
    const toggleBtn = item.querySelector(".generi-toggle");
    const panel = item.querySelector(".generi-panel");
    const grid = item.querySelector(".film-grid");
    const filmDellaFascia = movies.filter((m) => m.fascia_durata === fasciaTarget);
    let creato = false;

    toggleBtn.addEventListener("click", () => {
      const apri = !item.classList.contains("is-open");

      if (apri && !creato) {
        if (filmDellaFascia.length === 0) {
          const emptyDuration = document.createElement("p");
          emptyDuration.className = "data-status data-status--empty";
          emptyDuration.textContent = "Nessun film disponibile in questa fascia di durata.";
          grid.appendChild(emptyDuration);
        } else {
          filmDellaFascia.forEach((film) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "film-card";
            card.setAttribute("aria-pressed", "false");
            card.setAttribute("aria-label", `Mostra dettagli di ${film.titolo}`);

            // Badge rosso primario in alto a destra con i minuti per tutti i film
            const durationBadge = document.createElement("span");
            durationBadge.className = "film-saga-badge";
            durationBadge.textContent = film.durata_min;

            const img = document.createElement("img");
            img.className = "film-poster";
            img.dataset.src = film.locandina;
            img.alt = film.alt_locandina || `Locandina di ${film.titolo}`;
            img.loading = "lazy";
            img.decoding = "async";

            const info = document.createElement("div");
            info.className = "film-info";

            const title = document.createElement("h3");
            title.className = "film-info-title";
            title.textContent = film.titolo;

            const year = document.createElement("p");
            year.className = "film-info-year";
            year.textContent = film.anno;

            const director = document.createElement("p");
            director.className = "film-info-director";
            director.textContent = `Regista: ${film.regista.replace(/;\s*/g, ", ")}`;

            const desc = document.createElement("p");
            desc.className = "film-info-desc";
            desc.textContent = film.descrizione;

            info.append(title, year, director, desc);
            card.append(durationBadge, img, info);

            // Click attivo solo sotto i 1280px (375px e 768px); da 1280px funziona con l'hover
            card.addEventListener("click", () => {
              if (window.matchMedia("(min-width: 1280px)").matches) return;
              const flipped = card.classList.toggle("is-flipped");
              card.setAttribute("aria-pressed", String(flipped));
            });

            grid.appendChild(card);
            observer.observe(img);
          });
        }
        creato = true;
      }

      item.classList.toggle("is-open", apri);
      toggleBtn.setAttribute("aria-expanded", String(apri));
      panel.hidden = !apri;
    });
  });
});