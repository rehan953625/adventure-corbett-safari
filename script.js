/**
 * ADVENTURE CORBETT SAFARI (Operated by Rahino) — script.js
 * Page-specific interactive logic for Homepage, Zone Pages, & Resorts Page.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'acs_recent_enquiries_v1';

  const ZONE_TARIFFS = {
    'Bijrani Zone': { indian: 7500, foreigner: 15000, unit: 'jeep' },
    'Phato Zone': { indian: 6500, foreigner: 15000, unit: 'jeep' },
    'Garjiya Zone': { indian: 7500, foreigner: 15000, unit: 'jeep' },
    'Dhikala Core Zone': { indian: 3500, foreigner: 7000, unit: 'seat' },
    'Jhirna - Year-Round': { indian: 6500, foreigner: 13000, unit: 'jeep' },
    'Dhela Zone': { indian: 6500, foreigner: 13000, unit: 'jeep' },
    'Hathi Dagar Zone': { indian: 6500, foreigner: 13000, unit: 'jeep' },
    'Durga Devi Zone': { indian: 7500, foreigner: 15000, unit: 'jeep' },
    'Sitabani Buffer': { indian: 6500, foreigner: 12000, unit: 'jeep' },
    'Pakhro Zone': { indian: 6500, foreigner: 13000, unit: 'jeep' }
  };

  function formatINR(num) {
    return '₹' + Number(num).toLocaleString('en-IN');
  }

  window.updateFareEstimator = function () {
    const typeEl = document.getElementById('type');
    const zoneEl = document.getElementById('zone');
    const guestsEl = document.getElementById('guests');
    const nationEl = document.getElementById('nationality');
    const estEl = document.getElementById('fareEstimateValue');
    const noteEl = document.getElementById('fareEstimateNote');
    if (!typeEl || !zoneEl || !guestsEl || !nationEl || !estEl) return;

    const zone = zoneEl.value;
    const type = typeEl.value;
    const isForeign = nationEl.value === 'Foreign National';
    let guests = parseInt(guestsEl.value, 10) || 1;
    guests = Math.max(1, Math.min(16, guests));

    const info = ZONE_TARIFFS[zone] || { indian: 6500, foreigner: 13000, unit: 'jeep' };

    if (type === 'Canter Safari - Dhikala') {
      const seatRate = isForeign ? 7000 : 3500;
      const total = seatRate * guests;
      estEl.textContent = formatINR(total);
      if (noteEl) {
        noteEl.textContent = guests + ' Canter Seat(s) × ' + formatINR(seatRate) + ' (Dhikala Day Tour)';
      }
      return;
    }

    if (type === 'Dhikala Night Stay Package') {
      const nightRate = isForeign ? 30000 : 15500;
      const rooms = Math.ceil(guests / 2);
      estEl.textContent = formatINR(nightRate * rooms);
      if (noteEl) {
        noteEl.textContent = rooms + ' Room(s) / Night Stay + Gypsy Permit';
      }
      return;
    }

    const jeepRate = isForeign ? info.foreigner : info.indian;
    const jeeps = Math.ceil(guests / 6);
    estEl.textContent = formatINR(jeepRate * jeeps);
    if (noteEl) {
      noteEl.textContent = jeeps + ' Private 4x4 Gypsy (' + guests + ' guest' + (guests > 1 ? 's' : '') + ', max 6/jeep)';
    }
  };

  function validateBookingForm() {
    const typeEl = document.getElementById('type');
    const zoneEl = document.getElementById('zone');
    const shiftEl = document.getElementById('shift');
    const dateEl = document.getElementById('date');
    const guestsEl = document.getElementById('guests');
    const nationEl = document.getElementById('nationality');
    const nameEl = document.getElementById('guestname');
    const phoneEl = document.getElementById('guestphone');
    const emailEl = document.getElementById('guestemail');
    const consentEl = document.getElementById('consentCheck');

    const errName = document.getElementById('err-name');
    const errPhone = document.getElementById('err-phone');
    const errEmail = document.getElementById('err-email');
    const errConsent = document.getElementById('err-consent');

    let valid = true;
    const nameVal = nameEl ? nameEl.value.trim() : '';
    const phoneVal = phoneEl ? phoneEl.value.trim() : '';
    const emailVal = emailEl ? emailEl.value.trim() : '';

    if (errName) errName.style.display = 'none';
    if (errPhone) errPhone.style.display = 'none';
    if (errEmail) errEmail.style.display = 'none';
    if (errConsent) errConsent.style.display = 'none';

    if (nameVal.length < 2) {
      if (errName) errName.style.display = 'block';
      valid = false;
    }

    const digitsOnly = phoneVal.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      if (errPhone) errPhone.style.display = 'block';
      valid = false;
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
    if (!emailOk) {
      if (errEmail) errEmail.style.display = 'block';
      valid = false;
    }

    if (consentEl && !consentEl.checked) {
      if (errConsent) errConsent.style.display = 'block';
      valid = false;
    }

    if (!valid) {
      window.showToast('Please complete required fields & accept Terms & Privacy Policy.');
      return null;
    }

    const estEl = document.getElementById('fareEstimateValue');
    return {
      format: typeEl ? typeEl.value : 'Private 4x4 Gypsy Safari',
      zone: zoneEl ? zoneEl.value : 'Bijrani Zone',
      shift: shiftEl ? shiftEl.value : 'Morning',
      date: dateEl && dateEl.value ? dateEl.value : 'Flexible',
      guests: guestsEl ? guestsEl.value : '4',
      nationality: nationEl ? nationEl.value : 'Indian National',
      estimatedFare: estEl ? estEl.textContent : '',
      name: nameVal,
      phone: phoneVal,
      email: emailVal,
      submittedAt: new Date().toLocaleString('en-IN')
    };
  }

  function saveEnquiryLog(entry) {
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      existing.unshift(entry);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing.slice(0, 15)));
    } catch (_) {}
  }

  window.handleBookingWhatsApp = function () {
    const data = validateBookingForm();
    if (!data) return;

    saveEnquiryLog(Object.assign({ channel: 'WhatsApp' }, data));

    const msg = [
      'New Corbett Safari Enquiry (Adventure Corbett Safari / Rahino)',
      'Name: ' + data.name,
      'Phone: ' + data.phone,
      'Email: ' + data.email,
      'Zone: ' + data.zone,
      'Format: ' + data.format,
      'Shift: ' + data.shift,
      'Travel Date: ' + data.date,
      'Guests: ' + data.guests + ' (' + data.nationality + ')',
      data.estimatedFare ? 'Estimated Package: ' + data.estimatedFare : ''
    ]
      .filter(Boolean)
      .join('\n');

    window.openWhatsApp(null, msg);
  };

  window.handleDirectEnquirySubmit = async function () {
    const data = validateBookingForm();
    if (!data) return;

    const btn = document.getElementById('btnSubmitEnquiry');
    const btnText = document.getElementById('btnSubmitText');
    const originalText = btnText ? btnText.textContent : 'Submit Query Directly';

    if (btn) btn.disabled = true;
    if (btnText) btnText.textContent = 'Sending…';

    try {
      await window.submitToWeb3Forms({
        subject: 'New Safari Enquiry: ' + data.zone + ' — ' + data.name,
        name: data.name,
        phone: data.phone,
        email: data.email,
        safari_zone: data.zone,
        safari_format: data.format,
        shift: data.shift,
        travel_date: data.date,
        guests: data.guests,
        visitor_category: data.nationality,
        estimated_package: data.estimatedFare,
        consent_accepted: 'Yes (Terms & Conditions + Privacy Policy)'
      });

      saveEnquiryLog(Object.assign({ channel: 'Direct Email' }, data));
      window.showToast('Enquiry sent to our desk!');
      window.openSuccessModal(
        data.name,
        data.phone,
        data.email,
        'Thanks for connecting with us! Our team (Aman · +91-7457046323) will contact you shortly with live ' +
          data.zone +
          ' slot availability.'
      );
    } catch (err) {
      window.showToast('Could not send directly. Opening WhatsApp backup…');
      window.handleBookingWhatsApp();
    } finally {
      if (btn) btn.disabled = false;
      if (btnText) btnText.textContent = originalText;
      window.syncConsentButtons('consentCheck', ['btnWaEnquiry', 'btnSubmitEnquiry'], 'err-consent');
    }
  };

  window.bookZone = function (zoneName, safariType) {
    const zoneEl = document.getElementById('zone');
    const typeEl = document.getElementById('type');
    if (zoneEl) zoneEl.value = zoneName;
    if (typeEl && safariType) typeEl.value = safariType;
    window.updateFareEstimator();
    const bookingEl = document.getElementById('booking');
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.highlightBookingCard();
      window.showToast('Selected ' + zoneName + ' (' + (safariType || 'Safari') + ')');
    }
  };

  window.enquireResort = function (resortName, nearestZone, rateText) {
    const zoneEl = document.getElementById('zone');
    if (zoneEl && nearestZone) zoneEl.value = nearestZone;
    window.updateFareEstimator();
    const bookingEl = document.getElementById('booking');
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.highlightBookingCard();
      window.showToast('Resort selected: ' + resortName + ' (' + rateText + ')');
    } else {
      window.openWhatsApp(
        null,
        'Hello Aman, I would like to enquire about ' + resortName + ' (' + rateText + ') with Safari package.'
      );
    }
  };

  window.filterZones = function (category, btnEl) {
    document.querySelectorAll('.zone-filter-btn').forEach(function (b) {
      b.classList.remove('active');
    });
    if (btnEl) btnEl.classList.add('active');

    document.querySelectorAll('.z-card[data-cats]').forEach(function (card) {
      const cats = (card.getAttribute('data-cats') || '').split(/\s+/);
      if (category === 'all' || cats.includes(category)) {
        card.classList.remove('hidden-zone');
      } else {
        card.classList.add('hidden-zone');
      }
    });
  };

  window.toggleFaq = function (btn) {
    const item = btn.closest('.faq-item');
    if (!item) return;
    const isOpen = item.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  };

  window.updateReadinessScore = function () {
    const checks = document.querySelectorAll('.readiness-check');
    const badge = document.getElementById('readinessStatus');
    if (!checks.length || !badge) return;
    let checked = 0;
    checks.forEach(function (c) {
      if (c.checked) checked++;
    });
    badge.textContent = checked + ' / ' + checks.length + ' Gate Requirements Checked';
    badge.style.background = checked === checks.length ? '#DCFCE7' : '#FEF3C7';
    badge.style.color = checked === checks.length ? '#166534' : '#92400E';
  };

  window.loadYouTubeFacade = function (el) {
    const ytId = el.getAttribute('data-yt-id');
    const title = el.getAttribute('data-yt-title') || 'Corbett Safari Video';
    if (!ytId) return;
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(ytId) + '?autoplay=1&rel=0';
    iframe.title = title;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    el.innerHTML = '';
    el.appendChild(iframe);
  };

  window.openEnquiriesModal = function () {
    const modal = document.getElementById('enquiriesModal');
    const content = document.getElementById('enquiriesLogContent');
    if (!modal || !content) return;

    let list = [];
    try {
      list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (_) {
      list = [];
    }

    if (!list.length) {
      content.innerHTML =
        '<p style="font-size:0.86rem;color:var(--text-muted);">No enquiries submitted from this browser yet.</p>';
    } else {
      content.innerHTML = list
        .map(function (item) {
          return (
            '<div style="padding:10px 12px;border:1px solid var(--border-light);border-radius:8px;margin-bottom:8px;background:#fff;font-size:0.8rem;">' +
            '<strong>' +
            escapeHtml(item.zone) +
            '</strong> · ' +
            escapeHtml(item.format) +
            '<br/>' +
            '<span>Guest: ' +
            escapeHtml(item.name) +
            ' (' +
            escapeHtml(item.phone) +
            ') | Date: ' +
            escapeHtml(item.date) +
            '</span><br/>' +
            '<small style="color:var(--text-muted);">Via ' +
            escapeHtml(item.channel || 'Web') +
            ' · ' +
            escapeHtml(item.submittedAt || '') +
            '</small>' +
            '</div>'
          );
        })
        .join('');
    }
    modal.classList.add('show');
  };

  window.closeEnquiriesModal = function () {
    const modal = document.getElementById('enquiriesModal');
    if (modal) modal.classList.remove('show');
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initResortSlideshows() {
    document.querySelectorAll('[data-slideshow]').forEach(function (card, cardIdx) {
      const slides = card.querySelectorAll('.resort-slide');
      const dotsWrap = card.querySelector('.resort-dots');
      if (slides.length <= 1) return;

      let current = 0;
      const dots = [];
      if (dotsWrap) {
        dotsWrap.innerHTML = '';
        slides.forEach(function (_, idx) {
          const dot = document.createElement('span');
          dot.className = 'r-dot' + (idx === 0 ? ' active' : '');
          dotsWrap.appendChild(dot);
          dots.push(dot);
        });
      }

      setInterval(function () {
        slides[current].classList.remove('active');
        if (dots[current]) dots[current].classList.remove('active');
        current = (current + 1) % slides.length;
        slides[current].classList.add('active');
        if (dots[current]) dots[current].classList.add('active');
      }, 3600 + cardIdx * 450);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    const dateInput = document.getElementById('date');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.setAttribute('min', today);
      if (!dateInput.value) {
        dateInput.value = today;
      }
    }

    const consentEl = document.getElementById('consentCheck');
    if (consentEl) {
      const sync = function () {
        window.syncConsentButtons('consentCheck', ['btnWaEnquiry', 'btnSubmitEnquiry'], 'err-consent');
      };
      consentEl.addEventListener('change', sync);
      sync();
    }

    window.updateFareEstimator();
    window.updateReadinessScore();
    initResortSlideshows();
  });
})();