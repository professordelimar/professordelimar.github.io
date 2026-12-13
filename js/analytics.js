/* Professor Delimar: medição de audiência com Google Analytics 4 (GA4).
 * - Consent Mode BÁSICO: a tag do Google só é carregada após consentimento válido.
 * - Coleta restrita às rotas autorizadas (POLICY). Todo o resto permanece sem medição.
 * - Sem anúncios, remarketing, Google Signals, User-ID ou dados pessoais.
 * - INTERRUPTOR GLOBAL: CFG.collectionEnabled. Entregue como false (desativado): nenhuma página exibe aviso,
 *   carrega o gtag.js, grava cookie ou envia dado ao Google, mesmo nas 211 páginas candidatas.
 *   Só altere para true com autorização expressa do proprietário (ver docs/GOOGLE_ANALYTICS.md).
 * Guia de manutenção: docs/GOOGLE_ANALYTICS.md */
(function () {
  'use strict';
  if (window.__pdAnalytics) return;
  window.__pdAnalytics = true;

  var CFG = {
    /* INTERRUPTOR GLOBAL. false = infraestrutura preservada, mas sem aviso, sem cookies e sem nenhuma
     * transmissão ao Google em todas as páginas. true = coleta nas rotas elegíveis (POLICY), só após aceite. */
    collectionEnabled: false,
    measurementId: 'G-YZVY9TT87B',
    hosts: ['professordelimar.github.io'],
    localHosts: ['localhost', '127.0.0.1', '[::1]', '::1', '0.0.0.0'],
    communityHandles: ['delimaroficial'],
    cookieExpiresSeconds: 15552000
  };

  /* ---------------------------------------------------------------------------
   * POLÍTICA DE ROTAS. Fonte única, lida também por tools/ga4_integrate.py.
   * mode: enabled = mede (com consentimento) | prefs = só exibe preferências | off = sem nada.
   * Regras avaliadas em ordem; vale a primeira que casar. Sem correspondência = off.
   * reason documenta o motivo. Para liberar ou bloquear uma área, edite apenas aqui.
   * ------------------------------------------------------------------------- */
  /*PD-POLICY-BEGIN*/
  var POLICY = [
    {"re": "^privacidade\\.html$", "mode": "prefs", "kind": "privacy", "reason": "Exibe apenas as preferências de privacidade (permite revogar); sem medição"},
    {"re": "^direitos-autorais\\.html$", "mode": "off", "kind": "legal", "reason": "EXCLUÍDO: termos de uso e direitos autorais"},
    {"re": "^(index|sobre|contato|livros|cursos)\\.html$", "mode": "off", "kind": "institutional", "reason": "EXCLUÍDO (decisão V3): páginas institucionais e comerciais, acessíveis também por crianças e adolescentes"},
    {"re": "^(simulados|slides|materiais)\\.html$", "mode": "off", "kind": "hub", "reason": "EXCLUÍDO (decisão V3): centrais gerais de público misto"},
    {"re": "^conteudos/simulados/INDEX\\.html$", "mode": "off", "kind": "hub", "reason": "EXCLUÍDO (decisão V3): índice geral de simulados de público misto"},
    {"re": "^conteudos/simulados/(AlgebraLinear|Calculo)_[^/]+/INDEX\\.html$", "mode": "enabled", "kind": "quiz_index", "reason": "ELEGÍVEL sob aceite: Cálculo e Álgebra Linear (conteúdo de graduação)"},
    {"re": "^conteudos/simulados/(AlgebraLinear|Calculo)_[^/]+/[^/]+\\.(html|HTM)$", "mode": "enabled", "kind": "quiz", "reason": "ELEGÍVEL sob aceite: Cálculo e Álgebra Linear (conteúdo de graduação)"},
    {"re": "^conteudos/simulados/(Financeira|Raciocinio_Logico)_", "mode": "off", "kind": "quiz", "reason": "EXCLUÍDO (decisão V3): Matemática Financeira e Raciocínio Lógico"},
    {"re": "^conteudos/simulados/Teoria_dos_Numeros_", "mode": "off", "kind": "quiz", "reason": "PENDENTE: público misto, elegibilidade não estabelecida"},
    {"re": "^conteudos/simulados/(EM_[123]Ano|Matematica_Basica)/", "mode": "off", "kind": "quiz", "reason": "EXCLUÍDO: Ensino Médio, ENEM e Matemática Básica (público provavelmente menor de idade)"},
    {"re": "^conteudos/slides/introducao_calculo_[0-9]+\\.html$", "mode": "enabled", "kind": "slide", "reason": "ELEGÍVEL sob aceite: Introdução ao Cálculo (limites e derivadas)"},
    {"re": "^conteudos/slides/matematica_concursos_[0-9]+\\.html$", "mode": "off", "kind": "slide", "reason": "PENDENTE (reavaliado na V3): concursos reúne conteúdo básico e público misto"},
    {"re": "^conteudos/slides/raciocinio_logico_[0-9]+\\.html$", "mode": "off", "kind": "slide", "reason": "EXCLUÍDO (decisão V3): Raciocínio Lógico"},
    {"re": "^conteudos/slides/matematica_basica_[0-9]+\\.html$", "mode": "off", "kind": "slide", "reason": "EXCLUÍDO: Matemática Básica (público provavelmente menor de idade)"},
    {"re": "^conteudos/ferramentas/matematica-superior/[^/]+\\.html$", "mode": "enabled", "kind": "tool", "reason": "ELEGÍVEL sob aceite: Matemática Superior"},
    {"re": "^conteudos/ferramentas/financeira/", "mode": "off", "kind": "tool", "reason": "EXCLUÍDO (decisão V3): Matemática Financeira"},
    {"re": "^conteudos/ferramentas/(estatistica|geradores)/", "mode": "off", "kind": "tool", "reason": "PENDENTE: público misto, elegibilidade não estabelecida"},
    {"re": "^conteudos/ferramentas/(algebra|geometria|matematica-basica)/", "mode": "off", "kind": "tool", "reason": "EXCLUÍDO: Ensino Fundamental e Médio (público provavelmente menor de idade)"}
  ];
  /*PD-POLICY-END*/

  /* ----------------------------- utilitários ------------------------------- */
  function routePath() {
    var p = (location.pathname || '/').replace(/^\/+/, '');
    try { p = decodeURIComponent(p); } catch (e) { /* mantém */ }
    if (p === '' || /\/$/.test(p)) p += 'index.html';
    return p;
  }
  function classify(path) {
    for (var i = 0; i < POLICY.length; i++) {
      if (new RegExp(POLICY[i].re).test(path)) return POLICY[i];
    }
    return { mode: 'off', kind: 'unknown', reason: 'Sem regra: coleta desativada por padrão' };
  }
  function slug(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80);
  }
  function stem(path) { var f = path.split('/').pop() || ''; return slug(f.replace(/\.[a-z0-9]+$/i, '')); }

  /* Parâmetros autorizados: nada fora desta lista é enviado. */
  var ALLOWED = {
    content_id: 1, education_level: 1, school_year: 1, subject: 1, topic: 1, quiz_id: 1, quiz_category: 1,
    question_count: 1, tool_id: 1, tool_name: 1, tool_category: 1, product_id: 1, product_name: 1,
    product_category: 1, destination_platform: 1, link_category: 1, source_section: 1, course_id: 1,
    course_name: 1, course_category: 1
  };
  function cleanValue(v) {
    if (typeof v === 'number') return isFinite(v) ? v : undefined;
    if (typeof v !== 'string') return undefined;
    v = v.replace(/\s+/g, ' ').trim().slice(0, 100);
    if (!v || v.indexOf('@') >= 0 || /\d{7,}/.test(v) || /https?:|www\./i.test(v)) return undefined;
    return v;
  }
  function cleanParams(p) {
    var out = {};
    for (var k in p) {
      if (!Object.prototype.hasOwnProperty.call(p, k) || !ALLOWED[k]) continue;
      var v = cleanValue(p[k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }

  /* Endereço enviado ao GA4: sem parâmetros de consulta, exceto utm_* seguros. */
  function cleanLocation() {
    var q = [];
    try {
      var sp = new URLSearchParams(location.search);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
        var v = sp.get(k);
        if (v && /^[a-z0-9_.\-]{1,60}$/i.test(v) && !/\d{7,}/.test(v)) q.push(k + '=' + encodeURIComponent(v));
      });
    } catch (e) { /* ignora */ }
    return location.origin + location.pathname + (q.length ? '?' + q.join('&') : '');
  }
  function cleanReferrer() {
    try { if (!document.referrer) return undefined; var u = new URL(document.referrer); return u.origin + u.pathname; } catch (e) { return undefined; }
  }

  /* ------------------------------- ambiente -------------------------------- */
  var isLocal = CFG.localHosts.indexOf(location.hostname) >= 0 || location.protocol === 'file:';
  var testMode = false;
  try {
    var qs = new URLSearchParams(location.search);
    if (isLocal && qs.get('pd_ga_test') === '1') { sessionStorage.setItem('pd_ga_test', '1'); }
    testMode = isLocal && sessionStorage.getItem('pd_ga_test') === '1';
  } catch (e) { testMode = false; }
  var debugMode = false;
  try { debugMode = new URLSearchParams(location.search).get('pd_ga_debug') === '1'; } catch (e) { debugMode = false; }
  // pd_ga_test só vale em ambiente local e nunca carrega a biblioteca do Google (ver loadTag).
  var envOk = CFG.hosts.indexOf(location.hostname) >= 0 || testMode;
  var gpc = !!(navigator.globalPrivacyControl);

  var path = routePath();
  var route = classify(path);
  if (!CFG.collectionEnabled) { // interruptor global desativado: nada é carregado, exibido, gravado ou enviado
    window.PDAnalytics = { route: route, enabled: false, track: function () {}, version: 1 };
    return;
  }
  if (route.mode === 'off' || !envOk) return; // nada é carregado, exibido ou coletado

  var state = { active: false, tagLoaded: false, sent: {} };
  var ID = CFG.measurementId;

  /* ------------------------------- envio ----------------------------------- */
  function gtagFn() { window.dataLayer.push(arguments); }

  function track(name, params, dedupeKey) {
    try {
      if (!state.active) return;
      if (dedupeKey) { if (state.sent[dedupeKey]) return; state.sent[dedupeKey] = 1; }
      window.gtag('event', name, cleanParams(params || {}));
    } catch (e) { /* o portal não depende do Analytics */ }
  }

  function clearCookies() {
    try {
      var host = location.hostname, parts = host.split('.'), domains = [host, '.' + host];
      if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
      document.cookie.split(';').forEach(function (c) {
        var n = c.split('=')[0].trim();
        if (/^(_ga|_gid|_gat)/.test(n)) {
          document.cookie = n + '=; Max-Age=0; path=/';
          domains.forEach(function (d) { document.cookie = n + '=; Max-Age=0; path=/; domain=' + d; });
        }
      });
    } catch (e) { /* ignora */ }
  }

  function loadTag() {
    if (state.tagLoaded || route.mode !== 'enabled') return;
    state.tagLoaded = true;
    try {
      window['ga-disable-' + ID] = !!testMode;
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || gtagFn;
      // Modo de teste local: a biblioteca do Google NUNCA é carregada. Os eventos ficam só em window.dataLayer.
      if (testMode) { window['ga-disable-' + ID] = true; window.__pdGaTestMode = true; }
      window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
      window.gtag('js', new Date());
      window.gtag('set', 'ads_data_redaction', true);
      var conf = {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        transport_type: 'beacon',
        cookie_expires: CFG.cookieExpiresSeconds,
        cookie_flags: 'SameSite=Lax;Secure',
        page_location: cleanLocation()
      };
      var ref = cleanReferrer(); if (ref) conf.page_referrer = ref;
      if (debugMode && !testMode) conf.debug_mode = true;
      window.gtag('config', ID, conf);
      if (!testMode) {
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
        s.onerror = function () { state.active = false; };
        document.head.appendChild(s);
      }
      state.active = true;
      firePageEvents();
    } catch (e) { state.active = false; }
  }

  function stopCollection() {
    var wasLoaded = state.tagLoaded;
    state.active = false;
    window['ga-disable-' + ID] = true;
    try { if (window.gtag) window.gtag('consent', 'update', { analytics_storage: 'denied' }); } catch (e) { /* ignora */ }
    clearCookies();
    if (wasLoaded) { try { location.reload(); } catch (e) { /* ignora */ } }
  }

  /* ----------------------- eventos de página (uma vez) ---------------------- */
  function sectionOf(node) {
    if (!node || !node.closest) return 'page';
    var m = node.closest('[data-pd-section]');
    if (m) return slug(m.getAttribute('data-pd-section'));
    if (node.closest('.portal-footer,footer')) return 'footer';
    if (node.closest('nav')) return 'nav';
    if (node.closest('header')) return 'header';
    var s = node.closest('section[id]'); if (s) return slug(s.id);
    if (node.closest('article')) return 'card';
    if (node.closest('main')) return 'main';
    return 'page';
  }

  function simuladoMeta() {
    var g = path.split('/')[2] || '';
    var kind = /^AlgebraLinear_/.test(g) ? 'algebra_linear' : (/^Calculo_/.test(g) ? 'calculo' : slug(g.split('_')[0]));
    var topic = slug(g.replace(/^[A-Za-z]+_/, ''));
    var nn = (document.title.match(/Simulado\s+(\d{1,3})/i) || [])[1] || (path.match(/Simulado_(\d{1,3})/i) || [])[1] || '';
    return {
      quiz_id: slug(g) + (nn ? '_' + nn : '_' + stem(path)),
      quiz_category: kind, subject: kind, topic: topic, education_level: 'superior'
    };
  }

  function bindQuiz() {
    var $ = function (i) { return document.getElementById(i); };
    var ini = $('ini'), res = $('tela-resultado'), ok = $('m-ok'), mt = $('m-t');
    if (!ini || !res || !ok) return;
    var meta = simuladoMeta();
    var qc = (($('tela-inicio') || {}).textContent || '').match(/(\d{1,3})\s+quest/i);
    if (qc) meta.question_count = parseInt(qc[1], 10);
    var attempt = 1, done = false;
    ini.addEventListener('click', function () {
      // somente início efetivo: "CONTINUAR" (progresso salvo) não conta como novo início
      if (/^\s*INICIAR/i.test(ini.textContent || '')) track('quiz_start', meta, 'quiz_start:' + attempt);
    }, true);
    ok.addEventListener('click', function () {
      if (/^\s*(Recome|Refaz)/i.test((mt && mt.textContent) || '')) {
        attempt++; done = false;
        track('quiz_restart', meta, 'quiz_restart:' + attempt);
      }
    }, true);
    var hiddenBefore = res.hidden;
    new MutationObserver(function () {
      var h = res.hidden;
      if (hiddenBefore && !h && !done) { done = true; track('quiz_complete', meta, 'quiz_complete:' + attempt); }
      hiddenBefore = h;
    }).observe(res, { attributes: true, attributeFilter: ['hidden'] });
  }

  function productCtx(a) {
    var card = a && a.closest ? a.closest('[data-product-id],article.publication,article.entry') : null;
    var h = card && (card.querySelector('h2,h3'));
    var name = h ? h.textContent : '';
    return {
      product_id: (card && card.getAttribute('data-product-id')) || slug(name) || 'desconhecido',
      product_name: name,
      product_category: (card && card.getAttribute('data-category')) || ''
    };
  }

  function observeProducts() {
    if (!('IntersectionObserver' in window)) return;
    var timers = new WeakMap();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var n = en.target;
        if (en.isIntersecting && en.intersectionRatio >= 0.6) {
          if (!timers.has(n)) timers.set(n, setTimeout(function () {
            var c = productCtx(n.querySelector('h2,h3') || n);
            track('product_view', c, 'product_view:' + c.product_id);
          }, 1500));
        } else if (timers.has(n)) { clearTimeout(timers.get(n)); timers.delete(n); }
      });
    }, { threshold: [0.6] });
    var seen = new WeakSet();
    function scan() {
      document.querySelectorAll('article.publication').forEach(function (n) { if (!seen.has(n)) { seen.add(n); io.observe(n); } });
    }
    scan();
    var box = document.getElementById('resultados');
    if (box) new MutationObserver(scan).observe(box, { childList: true });
  }

  function observeCourses() {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var n = en.target;
          track('course_view', {
            course_id: n.getAttribute('data-course-id'),
            course_name: n.getAttribute('data-course-name') || '',
            course_category: n.getAttribute('data-course-category') || ''
          }, 'course_view:' + n.getAttribute('data-course-id'));
        }
      });
    }, { threshold: [0.6] });
    var seen = new WeakSet();
    function scan() { document.querySelectorAll('[data-course-id]').forEach(function (n) { if (!seen.has(n)) { seen.add(n); io.observe(n); } }); }
    scan();
    var box = document.getElementById('resultados');
    if (box) new MutationObserver(scan).observe(box, { childList: true });
  }

  var pageEventsDone = false;
  function firePageEvents() {
    if (pageEventsDone) return; pageEventsDone = true;
    var go = function () {
      switch (route.kind) {
        case 'slide': {
          var s = stem(path);
          track('slide_open', {
            content_id: s, subject: s.replace(/_\d+$/, ''),
            education_level: /^introducao_calculo/.test(s) ? 'superior' : 'concursos'
          }, 'slide_open:' + s);
          break;
        }
        case 'tool': {
          var parts = path.split('/'), t = stem(path);
          track('tool_open', { tool_id: t, tool_name: t.replace(/_/g, ' '), tool_category: slug(parts[2]) }, 'tool_open:' + t);
          break;
        }
        case 'institutional':
          if (path === 'livros.html') observeProducts();
          if (path === 'cursos.html') observeCourses();
          break;
        default: break;
      }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }

  /* --------------------------- cliques em links ---------------------------- */
  function classifyLink(a) {
    var u; try { u = new URL(a.href, location.href); } catch (e) { return null; }
    var h = u.hostname.replace(/^www\./, '').toLowerCase();
    if (h === 'wa.me' || h === 'api.whatsapp.com' || h === 'whatsapp.com') {
      return { name: 'whatsapp_click', p: { destination_platform: 'whatsapp', link_category: 'atendimento' } };
    }
    if (h === 't.me' || h === 'telegram.me') {
      var first = (u.pathname.split('/')[1] || '').toLowerCase();
      return CFG.communityHandles.indexOf(first) >= 0
        ? { name: 'community_click', p: { destination_platform: 'telegram', link_category: 'comunidade' } }
        : { name: 'telegram_click', p: { destination_platform: 'telegram', link_category: 'atendimento' } };
    }
    if (h === 'instagram.com') return { name: 'instagram_click', p: { destination_platform: 'instagram', link_category: 'rede_social' } };
    if (h === 'youtube.com' || h === 'm.youtube.com' || h === 'youtu.be') return { name: 'youtube_click', p: { destination_platform: 'youtube', link_category: 'rede_social' } };
    if (h === 'kiwify.com.br' || /\.kiwify\.com\.br$/.test(h)) return { name: 'purchase_click', p: { destination_platform: 'kiwify', link_category: 'compra' }, product: true };
    if (/(^|\.)amazon\.[a-z.]+$/.test(h) || h === 'amzn.to' || h === 'a.co') return { name: 'purchase_click', p: { destination_platform: 'amazon', link_category: 'compra' }, product: true };
    if (u.origin === location.origin && /\.pdf$/i.test(u.pathname) && a.closest('article.publication,[data-product-id]')) {
      return { name: 'sample_open', p: { link_category: 'amostra', content_id: stem(u.pathname) }, product: true };
    }
    return null;
  }

  var lastEl = null, lastAt = 0;
  function onLinkClick(e) {
    try {
      if (!state.active) return;
      var t = e.target; if (!t || !t.closest) return;
      var custom = t.closest('[data-pd-event]');
      if (custom) {
        var nm = custom.getAttribute('data-pd-event');
        if (/^(share_click|lesson_open|course_view)$/.test(nm)) {
          track(nm, {
            content_id: custom.getAttribute('data-pd-content-id'),
            destination_platform: custom.getAttribute('data-pd-platform'),
            source_section: sectionOf(custom)
          });
        }
        return;
      }
      var a = t.closest('a[href]'); if (!a) return;
      var now = Date.now();
      if (a === lastEl && now - lastAt < 500) return; // click + auxclick
      var c = classifyLink(a); if (!c) return;
      lastEl = a; lastAt = now;
      var p = c.p;
      p.source_section = sectionOf(a);
      if (c.product) { var pc = productCtx(a); for (var k in pc) { p[k] = pc[k]; } }
      track(c.name, p);
    } catch (err) { /* nunca interfere na navegação */ }
  }
  document.addEventListener('click', onLinkClick, true);
  document.addEventListener('auxclick', function (e) { if (e.button === 1) onLinkClick(e); }, true);

  /* -------------------------------- início --------------------------------- */
  if (route.kind === 'quiz') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindQuiz); else bindQuiz();
  }

  var initial = 'denied';
  if (window.PDConsent) {
    initial = window.PDConsent.init({
      canPrompt: route.mode === 'enabled',
      canCollectHere: route.mode === 'enabled',
      gpc: gpc,
      onChange: function (v) {
        if (v === 'granted') loadTag(); else stopCollection();
      }
    });
  } else if (!gpc) {
    initial = 'denied'; // sem o gerenciador de consentimento nada é coletado
  }
  if (initial === 'granted' && !gpc) loadTag();

  window.PDAnalytics = { route: route, enabled: true, track: track, version: 1 };
})();
