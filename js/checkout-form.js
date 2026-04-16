/**
 * iSound Checkout Form — Controller
 * Handles delivery/payment UI logic, cascading dropdowns, and validation.
 * No API calls — uses mock data from checkout-mock-data.js
 */

(function () {
  'use strict';

  // ── State ──────────────────────────────────────────────
  const state = {
    paymentMethod: '',
    deliveryMethod: '',
    region: '',
    city: '',
    point: '',       // branch or postomat ref
    comment: '',
    fullName: '',
    phone: '',
  };

  // ── DOM refs ───────────────────────────────────────────
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const els = {};

  function cacheElements() {
    els.regionSelect    = $('#ck-region');
    els.citySelect      = $('#ck-city');
    els.pointSelect     = $('#ck-point');
    els.pointLabel      = $('#ck-point-label');
    els.pointGroup      = $('#ck-point-group');
    els.deliverySection = $('#ck-delivery-details');
    els.form            = $('#ck-order-form');
    els.commentField    = $('#ck-comment');
    els.fullName        = $('#ck-fullname');
    els.phone           = $('#ck-phone');
  }

  // ── Payment Method ─────────────────────────────────────
  function initPaymentRadios() {
    $$('[name="ck-payment"]').forEach((radio) => {
      const option = radio.closest('.ck-radio-option');
      option.addEventListener('click', () => {
        $$('[name="ck-payment"]').forEach((r) => {
          r.closest('.ck-radio-option').classList.remove('is-selected');
        });
        radio.checked = true;
        option.classList.add('is-selected');
        state.paymentMethod = radio.value;
        clearError('payment');
      });
    });
  }

  // ── Delivery Method ────────────────────────────────────
  function initDeliveryRadios() {
    $$('[name="ck-delivery"]').forEach((radio) => {
      const option = radio.closest('.ck-radio-option');
      option.addEventListener('click', () => {
        $$('[name="ck-delivery"]').forEach((r) => {
          r.closest('.ck-radio-option').classList.remove('is-selected');
        });
        radio.checked = true;
        option.classList.add('is-selected');
        state.deliveryMethod = radio.value;
        clearError('delivery');

        // Update point label based on delivery type
        updatePointLabel();

        // Show delivery details section
        els.deliverySection.style.display = 'block';
        els.deliverySection.classList.add('ck-animate-in');

        // Reset dependent fields
        resetCity();
        resetPoint();

        // Re-populate points if city is already selected
        if (state.city) {
          populatePoints(state.city);
        }
      });
    });
  }

  function updatePointLabel() {
    if (!els.pointLabel) return;
    if (state.deliveryMethod === 'nova_poshta_branch') {
      els.pointLabel.textContent = 'Відділення Нової Пошти';
    } else if (state.deliveryMethod === 'nova_poshta_postomat') {
      els.pointLabel.textContent = 'Поштомат Нової Пошти';
    }
  }

  // ── Region ─────────────────────────────────────────────
  function populateRegions() {
    const select = els.regionSelect;
    select.innerHTML = '<option value="" disabled selected>Оберіть область</option>';
    MOCK_REGIONS.forEach((r) => {
      const opt = document.createElement('option');
      opt.value = r.ref;
      opt.textContent = r.name;
      select.appendChild(opt);
    });
  }

  function initRegionChange() {
    els.regionSelect.addEventListener('change', (e) => {
      state.region = e.target.value;
      clearError('region');

      // Reset dependent
      resetCity();
      resetPoint();

      // Populate cities
      populateCities(state.region);
    });
  }

  // ── City ───────────────────────────────────────────────
  function populateCities(regionRef) {
    const select = els.citySelect;
    const cities = MOCK_CITIES[regionRef] || [];

    select.innerHTML = '<option value="" disabled selected>Оберіть місто</option>';

    if (cities.length === 0) {
      select.innerHTML = '<option value="" disabled selected>Немає міст для цієї області</option>';
      select.disabled = true;
      return;
    }

    cities.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.ref;
      opt.textContent = c.name;
      select.appendChild(opt);
    });

    select.disabled = false;
  }

  function initCityChange() {
    els.citySelect.addEventListener('change', (e) => {
      state.city = e.target.value;
      clearError('city');

      // Reset point
      resetPoint();

      // Populate points
      populatePoints(state.city);
    });
  }

  function resetCity() {
    state.city = '';
    els.citySelect.innerHTML = '<option value="" disabled selected>Оберіть місто</option>';
    els.citySelect.disabled = true;
  }

  // ── Point (Branch / Postomat) ──────────────────────────
  function populatePoints(cityRef) {
    const select = els.pointSelect;
    let points = [];

    if (state.deliveryMethod === 'nova_poshta_branch') {
      points = MOCK_BRANCHES[cityRef] || [];
    } else if (state.deliveryMethod === 'nova_poshta_postomat') {
      points = MOCK_POSTOMAT[cityRef] || [];
    }

    const placeholder = state.deliveryMethod === 'nova_poshta_branch'
      ? 'Оберіть відділення'
      : 'Оберіть поштомат';

    select.innerHTML = `<option value="" disabled selected>${placeholder}</option>`;

    if (points.length === 0) {
      select.innerHTML = `<option value="" disabled selected>Немає пунктів для цього міста</option>`;
      select.disabled = true;
      return;
    }

    points.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.ref;
      opt.textContent = p.name;
      select.appendChild(opt);
    });

    select.disabled = false;
    els.pointGroup.style.display = 'block';
  }

  function initPointChange() {
    els.pointSelect.addEventListener('change', (e) => {
      state.point = e.target.value;
      clearError('point');
    });
  }

  function resetPoint() {
    state.point = '';
    const placeholder = state.deliveryMethod === 'nova_poshta_postomat'
      ? 'Оберіть поштомат'
      : 'Оберіть відділення';
    els.pointSelect.innerHTML = `<option value="" disabled selected>${placeholder}</option>`;
    els.pointSelect.disabled = true;
  }

  // ── Text Inputs ────────────────────────────────────────
  function initTextInputs() {
    if (els.fullName) {
      els.fullName.addEventListener('input', (e) => {
        state.fullName = e.target.value.trim();
        if (state.fullName) clearError('fullname');
      });
    }
    if (els.phone) {
      els.phone.addEventListener('input', (e) => {
        state.phone = e.target.value.trim();
        if (state.phone) clearError('phone');
      });
    }
    if (els.commentField) {
      els.commentField.addEventListener('input', (e) => {
        state.comment = e.target.value.trim();
      });
    }
  }

  // ── Validation ─────────────────────────────────────────
  function showError(fieldId) {
    const errEl = $(`#ck-error-${fieldId}`);
    const input = $(`#ck-${fieldId}`);
    if (errEl) errEl.classList.add('is-visible');
    if (input) input.classList.add('is-invalid');
  }

  function clearError(fieldId) {
    const errEl = $(`#ck-error-${fieldId}`);
    const input = $(`#ck-${fieldId}`);
    if (errEl) errEl.classList.remove('is-visible');
    if (input) input.classList.remove('is-invalid');
  }

  function validate() {
    let valid = true;

    if (!state.fullName) { showError('fullname'); valid = false; }
    if (!state.phone) { showError('phone'); valid = false; }
    if (!state.paymentMethod) { showError('payment'); valid = false; }
    if (!state.deliveryMethod) { showError('delivery'); valid = false; }

    if (state.deliveryMethod) {
      if (!state.region) { showError('region'); valid = false; }
      if (!state.city) { showError('city'); valid = false; }
      if (!state.point) { showError('point'); valid = false; }
    }

    return valid;
  }

  // ── Submit ─────────────────────────────────────────────
  function initSubmit() {
    els.form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!validate()) {
        // Scroll to first error
        const firstErr = document.querySelector('.ck-error-msg.is-visible');
        if (firstErr) {
          firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      // Build order payload (ready for future API integration)
      const orderPayload = {
        customer: {
          fullName: state.fullName,
          phone: state.phone,
        },
        payment: {
          method: state.paymentMethod,
        },
        delivery: {
          method: state.deliveryMethod,
          regionRef: state.region,
          cityRef: state.city,
          pointRef: state.point,
          regionName: els.regionSelect.options[els.regionSelect.selectedIndex]?.text || '',
          cityName: els.citySelect.options[els.citySelect.selectedIndex]?.text || '',
          pointName: els.pointSelect.options[els.pointSelect.selectedIndex]?.text || '',
        },
        comment: state.comment,
        createdAt: new Date().toISOString(),
      };

      console.log('📦 Order Payload:', JSON.stringify(orderPayload, null, 2));

      // Show success feedback
      const btn = els.form.querySelector('.ck-submit-btn');
      btn.textContent = '✓ Замовлення відправлено!';
      btn.style.background = 'linear-gradient(135deg, #34d399, #059669)';
      btn.disabled = true;

      setTimeout(() => {
        btn.textContent = 'Оформити замовлення';
        btn.style.background = '';
        btn.disabled = false;
      }, 3000);
    });
  }

  // ── Init ───────────────────────────────────────────────
  function init() {
    cacheElements();
    populateRegions();
    initPaymentRadios();
    initDeliveryRadios();
    initRegionChange();
    initCityChange();
    initPointChange();
    initTextInputs();
    initSubmit();
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
