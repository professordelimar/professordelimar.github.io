/* Professor Delimar: gerenciador de preferências de privacidade (medição de audiência).
 * Guarda localmente apenas a escolha do visitante e mostra a interface de decisão.
 * Não carrega nem aciona nenhuma ferramenta de análise: isso é feito em analytics.js. */
(function () {
  'use strict';
  if (window.PDConsent) return;

  var KEY = 'pd_consent_v1';
  var DISMISS_KEY = 'pd_consent_dismissed';
  var TTL_MS = 365 * 24 * 60 * 60 * 1000;
  var script = document.currentScript;
  var base = (script && script.src) || location.href;

  function url(rel) { try { return new URL(rel, base).href; } catch (e) { return rel; } }

  var mem = null; // valor em memória quando o armazenamento local não está disponível
  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && (o.a === 'granted' || o.a === 'denied') && Date.now() - (o.t || 0) < TTL_MS) return o.a;
        localStorage.removeItem(KEY);
      }
    } catch (e) { return mem; }
    return mem;
  }
  function write(value) {
    mem = value;
    try { localStorage.setItem(KEY, JSON.stringify({ a: value, t: Date.now() })); } catch (e) { /* sem armazenamento: vale só nesta página */ }
  }
  function dismissed() { try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; } }
  function setDismissed() { try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (e) { /* ignora */ } }

  var opts = { canPrompt: false, gpc: false, canCollectHere: false, onChange: function () {} };
  var banner = null, panel = null, lastFocus = null, cssLoaded = false;

  function loadCss() {
    if (cssLoaded) return; cssLoaded = true;
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = url('../css/consent-manager.css');
    document.head.appendChild(l);
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function privacyLink() {
    var a = el('a', null, 'Política de privacidade');
    a.href = url('../privacidade.html');
    return a;
  }
  function textBlock() {
    var p = el('p', 'pdc-text');
    p.appendChild(document.createTextNode(
      'Usamos o Google Analytics 4 para entender, de forma agregada, quais páginas são acessadas e de onde vêm os visitantes. ' +
      'Não usamos anúncios, remarketing nem cadastro, e o acesso gratuito não depende da sua escolha. ' +
      'Esta medição não é aplicada nas áreas de Ensino Fundamental e Médio. Menores de idade devem consultar um responsável. '));
    p.appendChild(privacyLink());
    p.appendChild(document.createTextNode('.'));
    return p;
  }
  function decide(value) {
    write(value);
    hideBanner(); hidePanel();
    try { opts.onChange(value); } catch (e) { /* o portal não depende do Analytics */ }
  }
  function actions(withClose) {
    var wrap = el('div', 'pdc-actions');
    if (opts.gpc) {
      var c0 = el('button', 'pdc-btn', 'Fechar'); c0.type = 'button';
      c0.addEventListener('click', hidePanel); wrap.appendChild(c0); return wrap;
    }
    var ok = el('button', 'pdc-btn', 'Aceitar medição de audiência'); ok.type = 'button';
    var no = el('button', 'pdc-btn', 'Recusar medição de audiência'); no.type = 'button';
    ok.addEventListener('click', function () { decide('granted'); });
    no.addEventListener('click', function () { decide('denied'); });
    wrap.appendChild(ok); wrap.appendChild(no);
    return wrap;
  }
  function hideBanner() { if (banner) { banner.hidden = true; } }
  function hidePanel() {
    if (panel) { panel.hidden = true; }
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { /* ignora */ } lastFocus = null; }
  }

  function showBanner() {
    if (banner) { banner.hidden = false; return; }
    loadCss();
    banner = el('div', 'pdc-banner');
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-modal', 'false');
    banner.setAttribute('aria-labelledby', 'pdc-b-title');
    var t = el('p', 'pdc-title', 'Medição de audiência'); t.id = 'pdc-b-title';
    var x = el('button', 'pdc-x', '×'); x.type = 'button';
    x.setAttribute('aria-label', 'Fechar sem escolher. A medição permanece desativada.');
    x.addEventListener('click', function () { setDismissed(); hideBanner(); });
    banner.appendChild(x); banner.appendChild(t); banner.appendChild(textBlock()); banner.appendChild(actions());
    document.body.appendChild(banner);
  }

  function statusText() {
    if (opts.gpc) return 'Seu navegador enviou um sinal de privacidade (GPC). A medição de audiência permanece desativada.';
    var v = read();
    if (v === 'granted') return 'Situação atual: medição de audiência aceita.';
    if (v === 'denied') return 'Situação atual: medição de audiência recusada.';
    return 'Situação atual: nenhuma escolha feita. A medição permanece desativada.';
  }
  function openPanel(evt) {
    if (evt && evt.preventDefault) evt.preventDefault();
    loadCss();
    hideBanner();
    lastFocus = document.activeElement;
    if (panel) { panel.parentNode && panel.parentNode.removeChild(panel); panel = null; }
    panel = el('div', 'pdc-panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-labelledby', 'pdc-p-title');
    var t = el('p', 'pdc-title', 'Preferências de privacidade'); t.id = 'pdc-p-title';
    var x = el('button', 'pdc-x', '×'); x.type = 'button';
    x.setAttribute('aria-label', 'Fechar preferências'); x.addEventListener('click', hidePanel);
    var s = el('p', 'pdc-status', statusText()); s.setAttribute('role', 'status');
    panel.appendChild(x); panel.appendChild(t); panel.appendChild(s); panel.appendChild(textBlock());
    if (!opts.canCollectHere && !opts.gpc) {
      panel.appendChild(el('p', 'pdc-text', 'Nesta página não há medição. A sua escolha vale para as páginas em que a medição é aplicada.'));
    }
    panel.appendChild(actions());
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') hidePanel(); });
    document.body.appendChild(panel);
    var first = panel.querySelector('.pdc-btn'); if (first) first.focus();
  }

  function addFooterLink() {
    if (document.querySelector('[data-pd-prefs]')) return;
    var a = el('a', 'pdc-link', 'Preferências de privacidade');
    a.href = '#preferencias-de-privacidade'; a.setAttribute('data-pd-prefs', '');
    a.addEventListener('click', openPanel);
    var ref = document.querySelector('.portal-footer a[href$="privacidade.html"]');
    if (ref && ref.parentNode) {
      var p = document.createElement('p'); p.appendChild(a);
      ref.parentNode.parentNode.insertBefore(p, ref.parentNode.nextSibling);
    } else {
      var f = el('div', 'pdc-foot'); f.appendChild(a); document.body.appendChild(f);
      loadCss();
    }
  }

  window.PDConsent = {
    read: read,
    /* o: { canPrompt, canCollectHere, gpc, onChange } ; devolve a escolha atual ('granted' | 'denied' | null) */
    init: function (o) {
      for (var k in o) { if (Object.prototype.hasOwnProperty.call(o, k)) opts[k] = o[k]; }
      var cur = opts.gpc ? 'denied' : read();
      document.addEventListener('click', function (e) {
        var t = e.target && e.target.closest ? e.target.closest('[data-pd-open-prefs]') : null;
        if (t) openPanel(e);
      });
      var go = function () {
        addFooterLink();
        if (opts.canPrompt && !opts.gpc && cur === null && !dismissed()) showBanner();
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
      return cur;
    },
    open: openPanel
  };
})();
