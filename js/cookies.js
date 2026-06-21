/**
 * Gestion des cookies — Fast And Furious Team
 * Essentiels : mémorisation du choix (localStorage)
 * Externes : Google Maps (chargé uniquement après consentement)
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'fft_cookie_consent';
  const CONSENT_VERSION = 1;

  const banner = document.getElementById('cookie-banner');
  const panel = document.getElementById('cookie-panel');
  const toggleExternal = document.getElementById('cookie-toggle-external');

  function getConsent() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (data.version !== CONSENT_VERSION) return null;
      return data;
    } catch {
      return null;
    }
  }

  function saveConsent(external) {
    const data = {
      version: CONSENT_VERSION,
      necessary: true,
      external,
      date: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return data;
  }

  function hideBanner() {
    if (banner) {
      banner.classList.add('cookie-banner--hidden');
      banner.setAttribute('aria-hidden', 'true');
    }
    if (panel) panel.classList.add('hidden');
  }

  function showBanner() {
    if (banner) {
      banner.classList.remove('cookie-banner--hidden');
      banner.setAttribute('aria-hidden', 'false');
    }
  }

  function loadGoogleMap() {
    const iframe = document.getElementById('google-map');
    const placeholder = document.getElementById('map-placeholder');
    if (!iframe || !iframe.dataset.src) return;

    if (!iframe.src) {
      iframe.src = iframe.dataset.src;
    }
    iframe.classList.remove('hidden');
    if (placeholder) placeholder.classList.add('hidden');
  }

  function unloadGoogleMap() {
    const iframe = document.getElementById('google-map');
    const placeholder = document.getElementById('map-placeholder');
    if (iframe) {
      iframe.src = '';
      iframe.classList.add('hidden');
    }
    if (placeholder) placeholder.classList.remove('hidden');
  }

  function applyConsent(consent) {
    if (consent.external) {
      loadGoogleMap();
    } else {
      unloadGoogleMap();
    }
    hideBanner();
  }

  function openPanel() {
    if (!panel || !banner) return;
    const consent = getConsent();
    const intro = document.getElementById('cookie-intro');
    if (toggleExternal) {
      toggleExternal.checked = consent ? consent.external : false;
    }
    panel.classList.remove('hidden');
    if (intro) intro.classList.add('hidden');
    banner.classList.remove('cookie-banner--hidden');
    banner.setAttribute('aria-hidden', 'false');
  }

  document.getElementById('cookie-accept-all')?.addEventListener('click', () => {
    applyConsent(saveConsent(true));
  });

  document.getElementById('cookie-reject-optional')?.addEventListener('click', () => {
    applyConsent(saveConsent(false));
  });

  document.getElementById('cookie-save')?.addEventListener('click', () => {
    const external = toggleExternal ? toggleExternal.checked : false;
    applyConsent(saveConsent(external));
  });

  document.getElementById('cookie-customize')?.addEventListener('click', openPanel);

  document.querySelectorAll('[data-cookie-open]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openPanel();
    });
  });

  const existing = getConsent();
  if (existing) {
    applyConsent(existing);
  } else {
    showBanner();
    unloadGoogleMap();
  }
})();
