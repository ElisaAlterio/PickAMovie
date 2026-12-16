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