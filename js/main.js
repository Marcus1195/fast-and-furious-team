/**
 * Fast And Furious Team - Site vitrine
 * Navigation, statut ouvert/ferme, formulaire RDV (FormSubmit AJAX)
 */

(function () {
  'use strict';


  // Fermeture estivale : visible jusqu'au 01/08/2026 inclus (réouverture 03/08)
  (function initClosureBanner() {
    const banner = document.getElementById('closure-banner');
    if (!banner) return;

    const endInclusive = new Date('2026-08-01T23:59:59+02:00');
    if (new Date() > endInclusive) {
      banner.remove();
      document.body.classList.remove('closure-active');
      return;
    }

    banner.hidden = false;
    document.body.classList.add('closure-active');

    const setHeight = () => {
      document.documentElement.style.setProperty(
        '--closure-banner-height',
        `${banner.offsetHeight}px`
      );
    };
    setHeight();
    window.addEventListener('resize', setHeight, { passive: true });
  })();

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  const navEntry = performance.getEntriesByType('navigation')[0];
  if (navEntry?.type === 'reload') {
    history.replaceState(null, '', `${window.location.pathname}${window.location.search}#accueil`);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      document.getElementById('accueil')?.scrollIntoView();
    });
  }

  const HOURS = {
    monday: [[9, 12], [13.5, 18]],
    tuesday: [[9, 12], [13.5, 18]],
    wednesday: [[9, 12], [13.5, 18]],
    thursday: [[9, 12], [13.5, 18]],
    friday: [[9, 12], [13.5, 18]],
    saturday: [[9, 12], [13.5, 18]],
    sunday: null,
  };

  const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const FORM_ENDPOINT = 'https://formsubmit.co/ajax/contact.fastandfurious@gmail.com';
  const SUBMIT_COOLDOWN_MS = 60000;
  const SUBMIT_STORAGE_KEY = 'fft_last_submit';

  const menuBtn = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuIconOpen = document.getElementById('menu-icon-open');
  const menuIconClose = document.getElementById('menu-icon-close');

  function toggleMenu(forceClose) {
    if (!mobileMenu || !menuBtn) return;
    const isOpen = mobileMenu.classList.contains('open');
    const shouldOpen = forceClose === true ? false : !isOpen;
    mobileMenu.classList.toggle('open', shouldOpen);
    mobileMenu.setAttribute('aria-hidden', String(!shouldOpen));
    menuBtn.setAttribute('aria-expanded', String(shouldOpen));
    if (menuIconOpen) menuIconOpen.classList.toggle('hidden', shouldOpen);
    if (menuIconClose) menuIconClose.classList.toggle('hidden', !shouldOpen);
    document.body.classList.toggle('overflow-hidden', shouldOpen);
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => toggleMenu());
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleMenu(true));
    });
  }

  const header = document.getElementById('header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('[data-nav]');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => {
            link.classList.toggle('nav-link-active', link.dataset.nav === entry.target.id);
          });
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );
  sections.forEach((s) => observer.observe(s));

  function isOpenNow() {
    const now = new Date();
    const dayKey = DAY_KEYS[now.getDay()];
    const slots = HOURS[dayKey];
    if (!slots) return false;
    const current = now.getHours() + now.getMinutes() / 60;
    return slots.some(([start, end]) => current >= start && current < end);
  }

  function updateStatusBadge() {
    const badge = document.getElementById('status-badge');
    const badgeMobile = document.getElementById('status-badge-mobile');
    const open = isOpenNow();
    const text = open ? 'Ouvert maintenant' : 'Ferm\u00e9 actuellement';
    const cls = open
      ? 'bg-green-500/20 text-green-400 border-green-500/30'
      : 'bg-red-500/20 text-red-400 border-red-500/30';

    [badge, badgeMobile].forEach((el) => {
      if (!el) return;
      el.textContent = text;
      el.className = `inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border ${cls}`;
    });
  }
  updateStatusBadge();
  setInterval(updateStatusBadge, 60000);

  const dateInput = document.getElementById('date');
  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.min = tomorrow.toISOString().split('T')[0];

    dateInput.addEventListener('change', () => {
      const selected = new Date(dateInput.value + 'T12:00:00');
      if (selected.getDay() === 0) {
        dateInput.setCustomValidity('Le garage est ferm\u00e9 le dimanche. Veuillez choisir un autre jour.');
        dateInput.reportValidity();
      } else {
        dateInput.setCustomValidity('');
      }
    });
  }

  const timeSelect = document.getElementById('heure');
  if (timeSelect) {
    const slots = [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00',
      '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
    ];
    slots.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t.replace(':', 'h');
      timeSelect.appendChild(opt);
    });
  }

  const form = document.getElementById('rdv-form');
  const formSuccess = document.getElementById('form-success');
  const formError = document.getElementById('form-error');
  const submitBtn = document.getElementById('submit-btn');

  function validatePhone(value) {
    return /^(?:(?:\+33|0)[1-9])(?:[\s.-]?\d{2}){4}$/.test(value.replace(/\s/g, ''));
  }

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function normalizePlaque(value) {
    return value.trim().toUpperCase().replace(/\s+/g, '-');
  }

  function validatePlaque(value) {
    const plaque = normalizePlaque(value).replace(/-/g, '');
    const siv = /^[A-HJ-NP-TV-Z]{2}\d{3}[A-HJ-NP-TV-Z]{2}$/;
    const old = /^\d{1,4}[A-Z]{2,3}\d{2,3}$/;
    return siv.test(plaque) || old.test(plaque);
  }

  function isRateLimited() {
    try {
      const last = sessionStorage.getItem(SUBMIT_STORAGE_KEY);
      if (!last) return false;
      return Date.now() - Number(last) < SUBMIT_COOLDOWN_MS;
    } catch {
      return false;
    }
  }

  function markSubmitted() {
    try {
      sessionStorage.setItem(SUBMIT_STORAGE_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      formSuccess.classList.add('hidden');
      formError.classList.add('hidden');

      const honeypot = form.querySelector('[name="_honey"]');
      if (honeypot?.value.trim()) return;

      const nom = form.nom.value.trim();
      const tel = form.telephone.value.trim();
      const email = form.email.value.trim();
      const immatriculation = form.immatriculation.value.trim();
      const service = form.service.value;
      const date = form.date.value;
      const heure = form.heure.value;
      const message = form.message.value.trim();
      const rgpdConsent = form.querySelector('#rgpd-consent');

      if (!nom || !tel || !email || !immatriculation || !service || !date || !heure) {
        formError.textContent = 'Veuillez remplir tous les champs obligatoires.';
        formError.classList.remove('hidden');
        return;
      }

      if (!validatePlaque(immatriculation)) {
        formError.textContent = 'Plaque d\'immatriculation invalide (ex. AB-123-CD).';
        formError.classList.remove('hidden');
        return;
      }

      form.immatriculation.value = normalizePlaque(immatriculation);

      if (nom.length > 100) {
        formError.textContent = 'Le nom ne doit pas d\u00e9passer 100 caract\u00e8res.';
        formError.classList.remove('hidden');
        return;
      }

      if (!validateEmail(email)) {
        formError.textContent = 'Adresse email invalide.';
        formError.classList.remove('hidden');
        return;
      }

      if (!validatePhone(tel)) {
        formError.textContent = 'Num\u00e9ro de t\u00e9l\u00e9phone invalide.';
        formError.classList.remove('hidden');
        return;
      }

      if (message.length > 2000) {
        formError.textContent = 'Le message ne doit pas d\u00e9passer 2000 caract\u00e8res.';
        formError.classList.remove('hidden');
        return;
      }

      if (rgpdConsent && !rgpdConsent.checked) {
        formError.textContent = 'Veuillez accepter la politique de confidentialit\u00e9 pour envoyer votre demande.';
        formError.classList.remove('hidden');
        return;
      }

      const selectedDate = new Date(date + 'T12:00:00');
      if (selectedDate.getDay() === 0) {
        formError.textContent = 'Le garage est ferm\u00e9 le dimanche.';
        formError.classList.remove('hidden');
        return;
      }

      if (isRateLimited()) {
        formError.textContent = 'Veuillez patienter une minute avant de renvoyer une demande.';
        formError.classList.remove('hidden');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Envoi en cours\u2026';

      const formData = new FormData(form);

      try {
        const response = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });

        if (response.ok) {
          markSubmitted();
          form.reset();
          formSuccess.classList.remove('hidden');
          form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          throw new Error('Erreur serveur');
        }
      } catch {
        formError.textContent = 'Une erreur est survenue. Veuillez r\u00e9essayer ou nous appeler directement.';
        formError.classList.remove('hidden');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Envoyer ma demande';
      }
    });
  }

  if ('loading' in HTMLImageElement.prototype) {
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
      img.decoding = 'async';
    });
  }
})();
