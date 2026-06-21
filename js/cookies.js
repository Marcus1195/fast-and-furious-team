/**
 * Gestion des cookies — Fast And Furious Team
 * Essentiels : mémorisation du choix (localStorage)
 * Google Maps : chargé directement dans la page (cookies tiers Google)
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'fft_cookie_consent';
  const CONSENT_VERSION = 2;

  const banner = document.getElementById('cookie-banner');
  const panel = document.getElementById('cookie-panel');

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

  function saveConsent() {
    const data = {
      version: CONSENT_VERSION,
      necessary: true,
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

  function acceptCookies() {
    saveConsent();
    hideBanner();
  }

  function openPanel() {
    if (!panel || !banner) return;
    const intro = document.getElementById('cookie-intro');
    panel.classList.remove('hidden');
    if (intro) intro.classList.add('hidden');
    banner.classList.remove('cookie-banner--hidden');
    banner.setAttribute('aria-hidden', 'false');
  }

  document.getElementById('cookie-accept-all')?.addEventListener('click', acceptCookies);
  document.getElementById('cookie-save')?.addEventListener('click', acceptCookies);
  document.getElementById('cookie-customize')?.addEventListener('click', openPanel);

  document.querySelectorAll('[data-cookie-open]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openPanel();
    });
  });

  if (getConsent()) {
    hideBanner();
  } else {
    showBanner();
  }
})();
