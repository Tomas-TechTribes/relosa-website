// Relosa prijzenpagina: maand/jaar-schakelaar en rekenmodule.
(function () {
  'use strict';
  var state = { yearly: false, adm: 10, users: 4, conn: 1, setup: true };
  var LIMITS = { adm: [1, 40], users: [1, 40], conn: [0, 10] };
  var CONNECTOR = 75;
  var SETUP_FROM = 750;
  var PLANS = [
    { name: 'Start', price: 39, adm: 3, users: 2 },
    { name: 'Groep', price: 119, adm: 10, users: 8 },
    { name: 'Holding', price: 249, adm: 25, users: 20 }
  ];

  function fmt(n) {
    var cents = Math.round(n * 100) % 100;
    return '€' + n.toLocaleString('nl-BE', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: 2 });
  }
  function $(sel) { return document.querySelector(sel); }
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function pickPlan() {
    for (var i = 0; i < PLANS.length; i++) {
      if (state.adm <= PLANS[i].adm && state.users <= PLANS[i].users) return PLANS[i];
    }
    return null;
  }

  function render() {
    var f = state.yearly ? 10 / 12 : 1;

    // schakelaar en pakketkaarten
    $all('[data-period]').forEach(function (b) {
      b.setAttribute('aria-pressed', String((b.getAttribute('data-period') === 'year') === state.yearly));
    });
    $all('[data-price]').forEach(function (el) { el.textContent = fmt(Number(el.getAttribute('data-price')) * f); });
    $all('[data-bill]').forEach(function (el) {
      el.textContent = state.yearly ? 'per maand, jaarlijks gefactureerd' : 'per maand, maandelijks opzegbaar';
    });
    $all('[data-alt]').forEach(function (el) {
      var p = Number(el.getAttribute('data-alt'));
      el.textContent = state.yearly ? fmt(p * 10) + ' per jaar · je bespaart ' + fmt(p * 2) : 'Of ' + fmt(p * 10) + ' per jaar bij jaarbetaling';
    });

    // rekenmodule
    ['adm', 'users', 'conn'].forEach(function (k) { var o = $('[data-out="' + k + '"]'); if (o) o.textContent = state[k]; });
    var setupBtn = $('[data-setup]');
    if (!setupBtn) return;
    setupBtn.setAttribute('aria-pressed', String(state.setup));
    setupBtn.textContent = state.setup ? 'Inbegrepen' : 'Toevoegen';

    var plan = pickPlan();
    $('[data-plan]').textContent = plan ? plan.name : 'Enterprise';
    $('[data-ent]').hidden = !!plan;
    $('[data-std]').hidden = !plan;
    if (!plan) return;

    var monthly = plan.price + state.conn * CONNECTOR;
    var lines = [['Pakket ' + plan.name, fmt(plan.price * f)]];
    if (state.conn > 0) lines.push([state.conn + (state.conn > 1 ? ' extra connectoren' : ' extra connector') + ' à €75', fmt(state.conn * CONNECTOR * f)]);
    var box = $('[data-lines]');
    box.textContent = '';
    lines.forEach(function (l) {
      var row = document.createElement('div'); row.className = 'line';
      var a = document.createElement('span'); a.textContent = l[0];
      var b = document.createElement('span'); b.textContent = l[1];
      row.appendChild(a); row.appendChild(b); box.appendChild(row);
    });
    $('[data-total]').textContent = fmt(monthly * f);
    $('[data-year]').textContent = state.yearly
      ? fmt(monthly * 10) + ' per jaar, in één keer gefactureerd'
      : 'Jaarlijks betalen: ' + fmt(monthly * 10) + ' per jaar, je bespaart ' + fmt(monthly * 2);
    $('[data-setupline]').textContent = state.setup ? 'Plus eenmalig: inrichting vanaf ' + fmt(SETUP_FROM) : 'Zonder inrichting door ons';
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('button') : null;
    if (!t) return;
    if (t.hasAttribute('data-period')) { state.yearly = t.getAttribute('data-period') === 'year'; render(); }
    else if (t.hasAttribute('data-step')) {
      var k = t.getAttribute('data-step'), d = Number(t.getAttribute('data-d'));
      state[k] = Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], state[k] + d)); render();
    } else if (t.hasAttribute('data-setup')) { state.setup = !state.setup; render(); }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
})();
