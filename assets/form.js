// Relosa: aanvraagformulier (Web3Forms) en knoppen die het formulier voorinvullen.
(function () {
  'use strict';
  var form = document.getElementById('request-form');
  var LABELS = {
    proefperiode: 'Proefperiode van 14 dagen', demo: 'Demo', gesprek: 'Gesprek over Holding',
    partner: 'Partnerformule', enterprise: 'Enterprise', connector: 'Connector-wens', beveiliging: 'Beveiligingsdossier'
  };

  function prefill(kind, plan) {
    if (!form) return;
    var type = form.querySelector('[name="aanvraag"]');
    var pakket = form.querySelector('[name="pakket"]');
    if (kind && LABELS[kind]) type.value = LABELS[kind];
    if (plan) pakket.value = plan;
  }

  // Op de homepage: knoppen vullen het formulier in en scrollen ernaartoe, zonder te herladen.
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[data-aanvraag]') : null;
    if (!a || !form) return;
    e.preventDefault();
    prefill(a.getAttribute('data-aanvraag'), a.getAttribute('data-pakket'));
    document.getElementById('aanvraag').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    setTimeout(function () { form.querySelector('[name="name"]').focus({ preventScroll: true }); }, 400);
  });

  if (!form) return;

  // Komt de bezoeker van een andere pagina (?aanvraag=demo&pakket=Groep), vul dan voor.
  var params = new URLSearchParams(window.location.search);
  prefill(params.get('aanvraag'), params.get('pakket'));

  var consent = form.querySelector('input[name="toestemming"]');
  var button = form.querySelector('button[type="submit"]');
  var status = form.querySelector('.form-status');
  function syncButton() { button.disabled = !consent.checked; }
  consent.addEventListener('change', syncButton);
  syncButton();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var data = {};
    new FormData(form).forEach(function (value, key) { data[key] = value; });
    if (data.botcheck) return; // honeypot ingevuld: stil negeren
    data.subject = 'Relosa: ' + data.aanvraag + (data.organisatie ? ' – ' + data.organisatie : '');

    var label = button.textContent;
    button.disabled = true;
    button.textContent = form.dataset.sending;
    status.className = 'form-status field-wide';
    status.textContent = '';

    fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (json) {
          if (!res.ok || json.success === false) throw new Error(json.message || res.status);
        });
      })
      .then(function () {
        form.reset();
        status.className = 'form-status field-wide ok';
        status.textContent = form.dataset.success;
        if (window.umami && typeof window.umami.track === 'function') window.umami.track('aanvraag', { type: data.aanvraag });
      })
      .catch(function () {
        status.className = 'form-status field-wide err';
        status.textContent = form.dataset.error;
      })
      .finally(function () {
        button.textContent = label;
        syncButton();
      });
  });
})();
