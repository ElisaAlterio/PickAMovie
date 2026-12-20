/* --- Menu laterale Mobile / Tablet (375px e 768px) --- */
const menuToggle = document.querySelector('.menu-toggle');
const menuClose = document.querySelector('.menu-close');
const mobileNav = document.querySelector('#mobile-nav');
const navBackdrop = document.querySelector('#nav-backdrop');
const mobileSubmenuToggle = document.querySelector('.nav-submenu-toggle');
const mobileCatalogoSublist = document.querySelector('#mobile-catalogo-sublist');

function openMobileMenu() {
  mobileNav.hidden = false;
  navBackdrop.hidden = false;
  menuToggle.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
  menuClose.focus();
}

function closeMobileMenu() {
  mobileNav.hidden = true;
  navBackdrop.hidden = true;
  menuToggle.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  menuToggle.focus();
}

if (menuToggle && menuClose && mobileNav && navBackdrop) {
  menuToggle.addEventListener('click', openMobileMenu);
  menuClose.addEventListener('click', closeMobileMenu);
  navBackdrop.addEventListener('click', closeMobileMenu);
}

if (mobileSubmenuToggle && mobileCatalogoSublist) {
  mobileSubmenuToggle.addEventListener('click', () => {
    const isExpanded = mobileSubmenuToggle.getAttribute('aria-expanded') === 'true';
    mobileSubmenuToggle.setAttribute('aria-expanded', String(!isExpanded));
    mobileCatalogoSublist.hidden = isExpanded;
  });
}

/* --- Dropdown Catalogo su Desktop (>= 1280px) --- */
const desktopDropdownToggle = document.querySelector('.desktop-dropdown-toggle');
const desktopCatalogoMenu = document.querySelector('#desktop-catalogo-menu');

if (desktopDropdownToggle && desktopCatalogoMenu) {
  desktopDropdownToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isExpanded = desktopDropdownToggle.getAttribute('aria-expanded') === 'true';
    desktopDropdownToggle.setAttribute('aria-expanded', String(!isExpanded));
    desktopCatalogoMenu.hidden = isExpanded;
  });

  document.addEventListener('click', (e) => {
    if (!desktopCatalogoMenu.hidden && !e.target.closest('.desktop-dropdown')) {
      desktopDropdownToggle.setAttribute('aria-expanded', 'false');
      desktopCatalogoMenu.hidden = true;
    }
  });
}

/* --- Chiusura menu con tasto Escape --- */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (mobileNav && !mobileNav.hidden) {
      closeMobileMenu();
    }
    if (desktopCatalogoMenu && !desktopCatalogoMenu.hidden) {
      desktopDropdownToggle.setAttribute('aria-expanded', 'false');
      desktopCatalogoMenu.hidden = true;
      desktopDropdownToggle.focus();
    }
  }
});

/* --- Chiude il menu mobile se si allarga la finestra oltre 1280px --- */
window.addEventListener('resize', () => {
  if (window.innerWidth >= 1280 && mobileNav && !mobileNav.hidden) {
    mobileNav.hidden = true;
    navBackdrop.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});

/* --- Funzione riutilizzabile: animazione lettera per lettera --- */
function animateLetters(element, delayStart = 200, stepMs = 45, onComplete = null) {
  const fullText = element.textContent.trim().replace(/\s+/g, ' ');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    if (onComplete) onComplete();
    return;
  }

  element.setAttribute('aria-label', fullText);
  element.textContent = '';

  const chars = [];
  const words = fullText.split(' ');

  words.forEach((word, wordIndex) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = 'intro-word';
    wordSpan.setAttribute('aria-hidden', 'true');

    Array.from(word).forEach((char) => {
      const charSpan = document.createElement('span');
      charSpan.className = 'hero-char';
      charSpan.textContent = char;
      wordSpan.appendChild(charSpan);
      chars.push(charSpan);
    });

    element.appendChild(wordSpan);

    if (wordIndex < words.length - 1) {
      element.appendChild(document.createTextNode(' '));
    }
  });

  requestAnimationFrame(() => {
    chars.forEach((span, index) => {
      setTimeout(() => {
        span.classList.add('is-visible');
        if (index === chars.length - 1 && onComplete) {
          onComplete();
        }
      }, delayStart + index * stepMs);
    });
  });
}

/* --- Avvio animazione Hero ("Pick A Movie") --- */
const heroTitle = document.querySelector('.hero-center-title');
if (heroTitle) {
  animateLetters(heroTitle, 200, 55);
}

/* --- Avvio comparsa pillole Sezione Introduttiva allo scroll --- */
const introSection = document.querySelector('#intro');

if (introSection) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    introSection.classList.add('is-visible');
  } else {
    const introObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            introSection.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    introObserver.observe(introSection);
  }
}

// Linea sottile sotto la navbar desktop quando si scrolla
  const siteHeader = document.querySelector(".site-header");
  if (siteHeader) {
    const toggleHeaderBorder = () => {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 10);
    };
    toggleHeaderBorder();
    window.addEventListener("scroll", toggleHeaderBorder, { passive: true });
  }

/* --- Stato "caricamento" delle locandine --- */
function segnaCaricamentoLocandina(img) {
  const card = img.closest(".film-card");
  if (!card || img.complete) return;

  card.classList.add("is-loading");
  const finito = () => card.classList.remove("is-loading");
  img.addEventListener("load", finito, { once: true });
  img.addEventListener("error", finito, { once: true });
}

/* =========================================================
   HOME — locandine che compaiono seguendo il mouse
   Muovendo il cursore sulla hero, ogni tanto compare una locandina
   (presa dal foglio Google) che poi si dissolve. Effetto decorativo:
   se qualcosa non funziona, la hero resta com'è.
   ========================================================= */
(function () {
  const contenitore = document.querySelector(".hero-posters");
  const main = document.getElementById("contenuto-principale");
  if (!contenitore || !main || !main.dataset.csv) return;

  // Con "riduci animazioni" l'effetto non parte
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const hero = contenitore.closest(".hero-stage") || contenitore.parentElement;
  const grande = window.matchMedia("(min-width: 1280px)").matches;

  const NUMERO_LOCANDINE = grande ? 14 : 10;  // locandine scaricate (poche e leggere)
  const NUMERO_ELEMENTI = grande ? 9 : 6;     // locandine visibili contemporaneamente
  const DISTANZA_MIN = grande ? 120 : 80;     // px percorsi dal mouse prima della locandina successiva
  const INTERVALLO_MIN = 60;                  // ms minimi tra due comparse
  const DURATA_VISIBILE = 1400;               // ms prima che inizi a dissolversi
  const DIMENSIONE = grande ? "w342" : "w185"; // versione TMDB: più piccola = più leggera

  const elementi = [];  // le <img> riutilizzate a rotazione
  const pronte = [];    // indirizzi delle locandine già scaricate
  let prossimoElemento = 0;
  let prossimaLocandina = 0;
  let ultimo = null;    // ultima posizione che ha fatto comparire una locandina
  let ultimaComparsa = 0;

  const casuale = (min, max) => min + Math.random() * (max - min);

  function mescola(lista) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  // Per questo effetto bastano immagini piccole: se l'indirizzo è di TMDB si chiede la versione leggera
  function locandinaLeggera(url) {
    return url.replace(/\/t\/p\/(?:w\d+|original)\//, `/t/p/${DIMENSIONE}/`);
  }

  async function leggiLocandine() {
    if (typeof Papa === "undefined") throw new Error("Papa Parse non disponibile");
    const risposta = await fetch(main.dataset.csv);
    if (!risposta.ok) throw new Error(`HTTP ${risposta.status}`);
    const parsed = Papa.parse(await risposta.text(), {
      header: true,
      skipEmptyLines: true,
      transformHeader: (nome) => nome.trim()
    });
    const url = parsed.data
      .map((riga) => (riga.locandina || "").trim())
      .filter((u) => /^https?:\/\//.test(u));
    return [...new Set(url)];
  }

  function creaElementi() {
    for (let i = 0; i < NUMERO_ELEMENTI; i++) {
      const img = document.createElement("img");
      img.className = "hero-poster";
      img.alt = ""; // decorativa
      img.decoding = "async";
      contenitore.append(img);
      elementi.push(img);
    }
  }

  // Scarica in anticipo poche locandine; si usano man mano che arrivano
  function precarica(urls) {
    urls.forEach((url) => {
      const img = new Image();
      img.fetchPriority = "low"; // non compete con il titolo e i font
      img.onload = () => pronte.push(img.src);
      img.src = locandinaLeggera(url);
    });
  }

  function mostra(x, y) {
    if (pronte.length === 0) return;

    const el = elementi[prossimoElemento];
    prossimoElemento = (prossimoElemento + 1) % elementi.length;
    const src = pronte[prossimaLocandina % pronte.length];
    prossimaLocandina++;

    clearTimeout(el._timer);
    el.classList.remove("is-on");
    el.style.transition = "none"; // lo stato nascosto si applica subito, senza scivolare dalla posizione precedente
    if (el.getAttribute("src") !== src) el.src = src;
    el.style.setProperty("--px", `${x}px`);
    el.style.setProperty("--py", `${y}px`);
    el.style.setProperty("--rot", `${casuale(-9, 9).toFixed(1)}deg`);
    el.style.setProperty("--s", casuale(0.85, 1.15).toFixed(2));
    void el.offsetWidth; // forza il browser ad applicare lo stato nascosto
    el.style.transition = "";
    el.classList.add("is-on");

    el._timer = setTimeout(() => el.classList.remove("is-on"), DURATA_VISIBILE);
  }

  function alMovimento(evento) {
    if (evento.pointerType === "touch") return; // sul touch si usa il tocco (vedi sotto)
    const area = hero.getBoundingClientRect();
    const x = evento.clientX - area.left;
    const y = evento.clientY - area.top;

    if (!ultimo) {
      ultimo = { x, y };
      return;
    }
    if (Math.hypot(x - ultimo.x, y - ultimo.y) < DISTANZA_MIN) return;

    const ora = performance.now();
    if (ora - ultimaComparsa < INTERVALLO_MIN) return;

    ultimo = { x, y };
    ultimaComparsa = ora;
    mostra(x, y);
  }

  function alTocco(evento) {
    if (evento.pointerType !== "touch") return;
    const area = hero.getBoundingClientRect();
    mostra(evento.clientX - area.left, evento.clientY - area.top);
  }

  async function avvia() {
    try {
      const urls = await leggiLocandine();
      if (urls.length === 0) return;

      creaElementi();
      precarica(mescola(urls).slice(0, NUMERO_LOCANDINE));

      hero.addEventListener("pointermove", alMovimento, { passive: true });
      hero.addEventListener("pointerleave", () => { ultimo = null; });
      hero.addEventListener("pointerdown", alTocco, { passive: true });
    } catch (err) {
      console.warn("Locandine della hero non disponibili:", err);
    }
  }

  // Parte dopo il caricamento della pagina, così non rallenta la comparsa del titolo
  if (document.readyState === "complete") {
    avvia();
  } else {
    window.addEventListener("load", avvia, { once: true });
  }
})();