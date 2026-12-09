document.addEventListener("DOMContentLoaded", async () => {
  const mainEl = document.getElementById("contenuto-principale");
  const genreItems = document.querySelectorAll(".generi-item");
  if (!mainEl || !genreItems.length) return;

  // Legge il link del CSV direttamente dall'attributo data-csv dell'HTML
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
        creato = true;
      }

      item.classList.toggle("is-open", apri);
      toggleBtn.setAttribute("aria-expanded", String(apri));
      panel.hidden = !apri;
    });
  });
});

// Converte il testo CSV in un array di oggetti film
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
    film.generi = (film.generi || "").split(";").map((g) => g.trim());
    return film;
  });
}

// Gestisce correttamente anche le virgole dentro le descrizioni tra virgolette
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