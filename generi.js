document.addEventListener("DOMContentLoaded", async () => {
  const mainEl = document.getElementById("contenuto-principale");
  const accordionList = document.querySelector(".generi-list");
  const genreItems = document.querySelectorAll(".generi-item");
  if (!mainEl || !accordionList || !genreItems.length) return;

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

  // Legge il link del CSV direttamente dall'attributo data-csv dell'HTML
  const csvUrl = mainEl.dataset.csv;
  if (!csvUrl) {
    setStatus("error", "Errore: link alla sorgente dati non trovato.");
    return;
  }

  // STATO 1: CARICAMENTO
  setStatus("loading", "Caricamento del catalogo per generi in corso...");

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
      film.generi = (film.generi || "").split(";").map((g) => g.trim());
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

  // Collega ogni genere alle rispettive locandine
  genreItems.forEach((item) => {
    const genere = item.dataset.genere;
    const toggleBtn = item.querySelector(".generi-toggle");
    const panel = item.querySelector(".generi-panel");
    const grid = item.querySelector(".film-grid");
    const filmDelGenere = movies.filter((m) => m.generi.includes(genere));
    let creato = false;

    toggleBtn.addEventListener("click", () => {
      const apri = !item.classList.contains("is-open");

      if (apri && !creato) {
        if (filmDelGenere.length === 0) {
          const emptyGenre = document.createElement("p");
          emptyGenre.className = "data-status data-status--empty";
          emptyGenre.textContent = "Nessun film disponibile per questo genere.";
          grid.appendChild(emptyGenre);
        } else {
          filmDelGenere.forEach((film) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "film-card";
            card.setAttribute("aria-pressed", "false");
            card.setAttribute("aria-label", `Mostra dettagli di ${film.titolo}`);

            // Se nel CSV la colonna "saga" vale "Sì", aggiunge il box Saga
            const sagaVal = (film.saga || "").toLowerCase();
            const isSaga = sagaVal === "sì" || sagaVal === "si";
            const sagaBadgeHTML = isSaga ? `<span class="film-saga-badge">Saga</span>` : "";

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

            if (sagaBadgeHTML) {
              card.insertAdjacentHTML("beforeend", sagaBadgeHTML);
            }
            card.append(img, info);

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