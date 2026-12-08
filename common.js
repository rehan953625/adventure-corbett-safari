/**
 * ADVENTURE CORBETT SAFARI (Operated by Rahino) — common.js
 * Shared lightweight UI, navigation, consent, Web3Forms submission,
 * and Thank-You modal utilities across all pages.
 * Designed for <script src="common.js" defer></script>.
 */
(function () {
  'use strict';

  const WA_NUMBER = '917457046323';
  const DISPLAY_PHONE = '+91-7457046323';
  const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
  const WEB3FORMS_KEY = 'ba2ab064-6278-40f7-aa4d-bcf6e06e90b1';
  const DEFAULT_WA_MSG =
    'Hello Aman (Adventure Corbett Safari), I would like to enquire about Corbett Safari & Resort packages.';

  window.ACS_CONFIG = {
    waNumber: WA_NUMBER,
    displayPhone: DISPLAY_PHONE,
    web3formsEndpoint: WEB3FORMS_ENDPOINT,
    web3formsKey: WEB3FORMS_KEY
  };

  window.showToast = function (message) {
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toast-text');
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 3200);
  };

  window.toggleMenu = function () {
    const nav = document.getElementById('navLinks');
    const btn = document.getElementById('mobileMenuBtn');
    if (!nav || !btn) return;
    const isOpen = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  };

  window.closeMobileMenu = function () {
    const nav = document.getElementById('navLinks');
    const btn = document.getElementById('mobileMenuBtn');
    if (!nav || !btn) return;
    nav.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  };

  window.openWhatsApp = function (event, customMessage) {
    if (event) event.preventDefault();
    const text = encodeURIComponent(customMessage || DEFAULT_WA_MSG);
    const url = 'https://wa.me/' + WA_NUMBER + '?text=' + text;
    window.showToast('Redirecting to WhatsApp (' + DISPLAY_PHONE + ')…');
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  window.highlightBookingCard = function () {
    const card = document.getElementById('bookingCard');
    if (!card) return;
    card.classList.remove('booking-highlight');
    void card.offsetWidth;
    card.classList.add('booking-highlight');
  };

  window.openSuccessModal = function (clientName, clientPhone, clientEmail, customSummary) {
    const modal = document.getElementById('successModal');
    const titleEl = document.getElementById('successModalTitle');
    const textEl = document.getElementById('successModalText');
    const contactEl = document.getElementById('successModalContact');
    if (!modal || !textEl) return;

    const safeName = (clientName || 'Traveller').trim();
    if (titleEl) {
      titleEl.textContent = 'Thank You for Connecting With Us, ' + safeName + '!';
    }
    textEl.textContent =
      customSummary ||
      'Our safari coordination team (Aman · ' +
        DISPLAY_PHONE +
        ') has received your enquiry and will connect with you shortly.';

    if (contactEl) {
      const parts = [];
      if (clientPhone) parts.push('Phone / WhatsApp: ' + clientPhone);
      if (clientEmail) parts.push('Email: ' + clientEmail);
      contactEl.textContent = parts.join('  |  ');
      contactEl.style.display = parts.length ? 'block' : 'none';
    }

    modal.classList.add('show');
  };

  window.closeSuccessModal = function () {
    const modal = document.getElementById('successModal');
    if (modal) modal.classList.remove('show');
  };

  window.syncConsentButtons = function (checkboxId, buttonIds, errorId) {
    const cb = document.getElementById(checkboxId);
    if (!cb) return true;
    const isChecked = cb.checked;
    const errEl = errorId ? document.getElementById(errorId) : null;
    if (isChecked && errEl) {
      errEl.style.display = 'none';
    }
    (buttonIds || []).forEach(function (btnId) {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      btn.disabled = !isChecked;
      btn.classList.toggle('is-disabled', !isChecked);
      btn.setAttribute('aria-disabled', isChecked ? 'false' : 'true');
    });
    return isChecked;
  };

  window.submitToWeb3Forms = async function (payload) {
    const body = Object.assign(
      {
        access_key: WEB3FORMS_KEY,
        from_name: 'Adventure Corbett Safari (Rahino)'
      },
      payload
    );
    const res = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Submission failed');
    }
    return data;
  };

  document.addEventListener('DOMContentLoaded', function () {
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    document.addEventListener('click', function (e) {
      const nav = document.getElementById('navLinks');
      const header = document.getElementById('stickyHeader');
      if (nav && nav.classList.contains('open') && header && !header.contains(e.target)) {
        window.closeMobileMenu();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        window.closeMobileMenu();
        window.closeSuccessModal();
        if (typeof window.closeEnquiriesModal === 'function') {
          window.closeEnquiriesModal();
        }
      }
    });
  });
})();