document.addEventListener("DOMContentLoaded", async () => {
  const mainEl = document.getElementById("contenuto-principale");
  const durationItems = document.querySelectorAll(".generi-item");
  if (!mainEl || !durationItems.length) return;

  const csvUrl = mainEl.dataset.csv;
  if (!csvUrl) return;

  let movies = [];
  try {
    const response = await fetch(csvUrl);
    if (!response.ok) throw new Error(`Errore HTTP: ${response.status}`);
    const csvText = await response.text();
    movies = parseCSV(csvText);
  } catch (error) {
    console.error("Impossibile caricare il CSV da Google Fogli:", error);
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
          img.alt = film.alt_locandina;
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

          // Click attivo solo sotto i 1280px; da 1280px funziona con l'hover
          card.addEventListener("click", () => {
            if (window.matchMedia("(min-width: 1280px)").matches) return;
            const flipped = card.classList.toggle("is-flipped");
            card.setAttribute("aria-pressed", String(flipped));
          });

          grid.appendChild(card);
          observer.observe(img);
        });
        creato = true;
      }

      item.classList.toggle("is-open", apri);
      toggleBtn.setAttribute("aria-expanded", String(apri));
      panel.hidden = !apri;
    });
  });
});

function parseCSV(text) {
  const righe = text.trim().split(/\r?\n/);
  if (righe.length < 2) return [];
  const intestazioni = dividiRigaCSV(righe[0]);

  return righe.slice(1).map((riga) => {
    const valori = dividiRigaCSV(riga);
    const film = {};
    intestazioni.forEach((col, i) => {
      film[col.trim()] = (valori[i] || "").trim();
    });
    return film;
  });
}

function dividiRigaCSV(riga) {
  const out = [];
  let campo = "";
  let traVirgolette = false;

  for (let i = 0; i < riga.length; i++) {
    const c = riga[i];
    if (c === '"') {
      if (traVirgolette && riga[i + 1] === '"') {
        campo += '"';
        i++;
      } else {
        traVirgolette = !traVirgolette;
      }
    } else if (c === "," && !traVirgolette) {
      out.push(campo);
      campo = "";
    } else {
      campo += c;
    }
  }
  out.push(campo);
  return out;
}