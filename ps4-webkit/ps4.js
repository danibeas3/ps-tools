/* PS4 WebKit Central — 100% ES5 estricto para compatibilidad total con PS4 */
(function () {
  var SOUND_KEY = 'ps_tools_sfx_enabled';
  var FX_KEY = 'ps_tools_fx_enabled';
  var FILTER_KEY = 'ps_tools_ps4_filter_v1';

  var hostsGrid = document.getElementById('hosts-grid');
  var legacyGrid = document.getElementById('legacy-grid');
  var legacyPanel = document.getElementById('legacy-panel');
  var legacyToggle = document.getElementById('legacy-toggle');
  var legacyToggleText = document.getElementById('legacy-toggle-text');
  var emptyState = document.getElementById('empty-state');
  var emptyShowLegacy = document.getElementById('empty-show-legacy');
  var hostCount = document.getElementById('host-count');
  var resetFilterBtn = document.getElementById('reset-filter-btn');
  var exactSelect = document.getElementById('fw-exact');
  var proToggle = document.getElementById('pro-toggle');
  var rangeBtns = document.querySelectorAll('.range-pill');
  var copyBtns = document.querySelectorAll('.copy-btn');
  var faqTriggers = document.querySelectorAll('.faq-trigger');
  var creditsChips = document.getElementById('credits-chips');

  var deviceBanner = document.getElementById('device-banner');
  var deviceStatus = document.getElementById('device-status');
  var deviceText = document.getElementById('device-text');

  var soundToggle = document.getElementById('sound-toggle');
  var fxToggle = document.getElementById('fx-toggle');

  var activeRange = 'all';
  var exactFw = 'all';
  var proOnly = false;
  var legacyOpen = false;
  var hasSavedFilter = false;

  var audioCtx = null;
  var sfxEnabled = true;
  var isPs4 = (navigator.userAgent || '').indexOf('PlayStation 4') !== -1;
  var fxEnabled = !isPs4;
  var reducedMotion = false;
  var rafId = null;

  if (isPs4 && document.body.className.indexOf('is-ps4') === -1) {
    document.body.className = (document.body.className + ' is-ps4').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
  }

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    reducedMotion = true;
  }

  try {
    var savedSound = localStorage.getItem(SOUND_KEY);
    if (savedSound !== null) {
      sfxEnabled = savedSound === 'true';
    }
    var savedFx = localStorage.getItem(FX_KEY);
    if (savedFx !== null) {
      fxEnabled = savedFx === 'true';
    }
    var savedFilterRaw = localStorage.getItem(FILTER_KEY);
    if (savedFilterRaw) {
      var parsed = JSON.parse(savedFilterRaw);
      if (parsed && typeof parsed === 'object') {
        activeRange = parsed.range || 'all';
        exactFw = parsed.exact || 'all';
        proOnly = !!parsed.proOnly;
        hasSavedFilter = true;
      }
    }
  } catch (err) {
    /* Ignorar restricciones de almacenamiento */
  }

  function saveFilterState() {
    try {
      localStorage.setItem(FILTER_KEY, JSON.stringify({
        range: activeRange,
        exact: exactFw,
        proOnly: proOnly
      }));
    } catch (err) {
      /* Ignorar restricciones de almacenamiento */
    }
  }

  function playTone(freq, duration, peakGain) {
    if (!sfxEnabled) {
      return;
    }
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) {
      return;
    }
    try {
      if (!audioCtx) {
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended' && audioCtx.resume) {
        audioCtx.resume();
      }
      var now = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain || 0.045, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {
      /* AudioContext bloqueado */
    }
  }

  function syncSoundBtn() {
    if (soundToggle) {
      soundToggle.setAttribute('aria-pressed', sfxEnabled ? 'true' : 'false');
    }
  }

  function syncFxBtn() {
    var active = fxEnabled && !reducedMotion;
    if (fxToggle) {
      fxToggle.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    if (active) {
      document.body.className = document.body.className.replace(/\bfx-paused\b/g, '').replace(/\s+/g, ' ').trim();
      startXmbCanvas();
    } else {
      if (document.body.className.indexOf('fx-paused') === -1) {
        document.body.className = (document.body.className + ' fx-paused').trim();
      }
      stopXmbCanvas();
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function badgeClass(label) {
    if (label === 'NUEVO') {
      return 'badge badge-new';
    }
    if (label === 'RECOMENDADO') {
      return 'badge badge-rec';
    }
    if (label === 'PS4 PRO') {
      return 'badge badge-pro';
    }
    return 'badge badge-default';
  }

  function buildHostCard(host) {
    var tierClass = 'host-card';
    if (host.tier === 'gold') {
      tierClass += ' host-card-gold';
    } else if (host.tier === 'pro') {
      tierClass += ' host-card-pro';
    } else if (host.tier === 'legacy') {
      tierClass += ' host-card-legacy';
    }

    var badgesHtml = '';
    var b;
    for (b = 0; b < host.badges.length; b++) {
      badgesHtml += '<span class="' + badgeClass(host.badges[b]) + '">' + escapeHtml(host.badges[b]) + '</span>';
    }

    return (
      '<a class="' + tierClass + '" href="' + escapeHtml(host.url) + '">' +
      '<div class="host-top">' +
      '<span class="host-fw">' + escapeHtml(host.label) + '</span>' +
      '<div class="host-badges">' + badgesHtml + '</div>' +
      '</div>' +
      '<span class="host-payload">' + escapeHtml(host.payload) + '</span>' +
      '<h3 class="host-name">' + escapeHtml(host.name) + '</h3>' +
      '<p class="host-note">' + escapeHtml(host.note) + '</p>' +
      '<p class="host-url">' + escapeHtml(host.url) + '</p>' +
      '<div class="host-footer">' +
      '<span class="host-launch-label"><span class="ps-x-badge" aria-hidden="true">×</span><span>LANZAR HOST</span></span>' +
      '<span class="host-arrow" aria-hidden="true">→</span>' +
      '</div>' +
      '</a>'
    );
  }

  function matchesFilter(host) {
    if (proOnly && !host.proOnly) {
      return false;
    }
    if (exactFw !== 'all') {
      var fv = parseFloat(exactFw);
      return fv >= host.min && fv <= host.max;
    }
    if (activeRange !== 'all') {
      var parts = activeRange.split('-');
      var rMin = parseFloat(parts[0]);
      var rMax = parseFloat(parts[1]);
      return host.max >= rMin && host.min <= rMax;
    }
    return true;
  }

  function renderHosts() {
    var activeList = window.PS4_HOSTS_ACTIVE || [];
    var legacyList = window.PS4_HOSTS_LEGACY || [];
    var htmlActive = '';
    var htmlLegacy = '';
    var activeMatches = 0;
    var legacyMatches = 0;
    var i;

    for (i = 0; i < activeList.length; i++) {
      if (matchesFilter(activeList[i])) {
        htmlActive += buildHostCard(activeList[i]);
        activeMatches++;
      }
    }

    for (i = 0; i < legacyList.length; i++) {
      if (matchesFilter(legacyList[i])) {
        htmlLegacy += buildHostCard(legacyList[i]);
        legacyMatches++;
      }
    }

    if (hostsGrid) {
      hostsGrid.innerHTML = htmlActive;
    }
    if (legacyGrid) {
      legacyGrid.innerHTML = htmlLegacy || '<p class="legacy-note">No hay hosts clásicos que coincidan con este filtro.</p>';
    }

    if (emptyState) {
      if (activeMatches === 0) {
        emptyState.className = 'empty-state';
      } else {
        emptyState.className = 'empty-state is-hidden';
      }
    }

    if (legacyToggleText) {
      legacyToggleText.textContent = legacyOpen
        ? ('Ocultar hosts clásicos y alternativos (' + legacyMatches + ')')
        : ('Mostrar hosts clásicos y alternativos (+' + legacyMatches + ')');
    }

    if (resetFilterBtn) {
      var hasActiveFilter = (activeRange !== 'all') || (exactFw !== 'all') || proOnly;
      resetFilterBtn.className = hasActiveFilter ? 'reset-filter-btn' : 'reset-filter-btn is-hidden';
    }

    if (hostCount) {
      var filterDesc = '';
      if (exactFw !== 'all') {
        filterDesc = ' para FW ' + exactFw;
      } else if (activeRange !== 'all') {
        filterDesc = ' para el rango ' + activeRange.replace('-', ' – ');
      }
      if (proOnly) {
        filterDesc += ' (PS4 Pro)';
      }
      hostCount.textContent =
        activeMatches + (activeMatches === 1 ? ' host principal' : ' hosts principales') +
        filterDesc + ' · ' + legacyMatches + ' alternativos disponibles';
    }
  }

  function renderCredits() {
    var list = window.PS4_CREDITS || [];
    var html = '';
    var i;
    for (i = 0; i < list.length; i++) {
      html += '<span class="credit-chip">' + escapeHtml(list[i]) + '</span>';
    }
    if (creditsChips) {
      creditsChips.innerHTML = html;
    }
  }

  function syncRangeButtons() {
    var k;
    for (k = 0; k < rangeBtns.length; k++) {
      var isAct = rangeBtns[k].getAttribute('data-range') === activeRange && exactFw === 'all';
      rangeBtns[k].className = isAct ? 'range-pill is-active' : 'range-pill';
      rangeBtns[k].setAttribute('aria-pressed', isAct ? 'true' : 'false');
    }
  }

  function setLegacyOpen(open) {
    legacyOpen = open;
    if (legacyToggle) {
      legacyToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    if (legacyPanel) {
      legacyPanel.className = open ? 'legacy-panel' : 'legacy-panel is-hidden';
    }
    renderHosts();
  }

  function detectPs4() {
    var ua = navigator.userAgent || '';
    if (ua.indexOf('PlayStation 4') === -1) {
      return;
    }
    var match = ua.match(/PlayStation 4[\/\s]+([0-9]+\.[0-9]+)/i);
    if (deviceBanner) {
      deviceBanner.className = 'device-banner is-ps4-live';
    }
    if (match) {
      var fw = match[1];
      if (deviceStatus) {
        deviceStatus.textContent = 'PS4 DETECTADA · FIRMWARE ' + fw;
      }
      if (deviceText) {
        deviceText.textContent = hasSavedFilter
          ? 'Modo consola activo · Restaurado tu último filtro guardado.'
          : 'Modo consola activo · Filtrado automáticamente según tu versión.';
      }
      if (!hasSavedFilter && exactSelect) {
        var found = false;
        var i;
        for (i = 0; i < exactSelect.options.length; i++) {
          if (exactSelect.options[i].value === fw) {
            exactSelect.value = fw;
            exactFw = fw;
            activeRange = 'all';
            found = true;
            break;
          }
        }
        if (!found) {
          /* Seleccionar el rango más cercano si no coincide opción exacta */
          var fwNum = parseFloat(fw);
          if (fwNum <= 6.72) {
            activeRange = '4.50-6.72';
          } else if (fwNum <= 9.00) {
            activeRange = '7.00-9.00';
          } else if (fwNum <= 11.02) {
            activeRange = '9.00-11.02';
          } else if (fwNum <= 13.00) {
            activeRange = '11.50-13.00';
          } else if (fwNum <= 13.52) {
            activeRange = '13.02-13.52';
          } else if (fwNum <= 14.02) {
            activeRange = '14.00-14.02';
          } else if (fwNum <= 14.04) {
            activeRange = '14.04-14.04';
          } else {
            activeRange = '14.05-14.05';
          }
        }
      }
    } else if (deviceStatus) {
      deviceStatus.textContent = 'PLAYSTATION 4 DETECTADA';
    }
  }

  function applySavedFilterUi() {
    if (exactSelect) {
      exactSelect.value = exactFw;
    }
    if (proToggle) {
      proToggle.className = proOnly ? 'pro-toggle-btn is-active' : 'pro-toggle-btn';
      proToggle.setAttribute('aria-pressed', proOnly ? 'true' : 'false');
    }
    syncRangeButtons();
  }

  /* Copiar DNS con fallback compatible con PS4 / navegadores antiguos */
  function copyText(text, btn) {
    function markCopied() {
      var span = btn.querySelector('.copy-text');
      btn.className = 'copy-btn is-copied';
      if (span) {
        span.textContent = 'Copiado';
      }
      playTone(920, 0.08, 0.04);
      setTimeout(function () {
        btn.className = 'copy-btn';
        if (span) {
          span.textContent = 'Copiar';
        }
      }, 1800);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied, function () {
        fallbackCopy(text, markCopied);
      });
    } else {
      fallbackCopy(text, markCopied);
    }
  }

  function fallbackCopy(text, done) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      done();
    } catch (err) {
      /* En PS4 el usuario puede leer el número en pantalla */
    }
  }

  /* Ondas XMB ligeras en Canvas */
  var canvas = document.getElementById('xmb-canvas');
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  var timeVal = 0;

  function resizeCanvas() {
    if (!canvas) {
      return;
    }
    canvas.width = window.innerWidth || document.documentElement.clientWidth || 1280;
    canvas.height = window.innerHeight || document.documentElement.clientHeight || 720;
  }

  function drawWave(w, h, baseY, amp, freq, speed, phase, color, lineWidth) {
    ctx.beginPath();
    var step = 24;
    var x;
    for (x = 0; x <= w + step; x += step) {
      var y = baseY + Math.sin(x * freq + timeVal * speed + phase) * amp;
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();

    ctx.lineTo(w + step, h + 10);
    ctx.lineTo(0, h + 10);
    ctx.closePath();
    ctx.fillStyle = color.replace(/[\d\.]+\)$/, '0.03)');
    ctx.fill();
  }

  function drawFrame() {
    if (!ctx || !canvas || !fxEnabled || reducedMotion) {
      rafId = null;
      return;
    }
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    timeVal += 0.01;
    drawWave(w, h, h * 0.54, 34, 0.003, 0.85, 0.0, 'rgba(0, 112, 209, 0.25)', 1.5);
    drawWave(w, h, h * 0.62, 26, 0.0039, -0.7, 1.9, 'rgba(56, 232, 255, 0.20)', 1.3);
    drawWave(w, h, h * 0.70, 20, 0.0024, 0.5, 3.6, 'rgba(28, 146, 255, 0.14)', 1.1);
    if (window.requestAnimationFrame) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  }

  function startXmbCanvas() {
    if (!ctx || !canvas || rafId !== null || reducedMotion) {
      return;
    }
    resizeCanvas();
    if (window.requestAnimationFrame) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  }

  function stopXmbCanvas() {
    if (rafId !== null && window.cancelAnimationFrame) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  /* Eventos */
  var i;
  for (i = 0; i < rangeBtns.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        activeRange = btn.getAttribute('data-range');
        exactFw = 'all';
        if (exactSelect) {
          exactSelect.value = 'all';
        }
        saveFilterState();
        syncRangeButtons();
        playTone(760, 0.055, 0.035);
        renderHosts();
      });
    })(rangeBtns[i]);
  }

  if (exactSelect) {
    exactSelect.addEventListener('change', function () {
      exactFw = exactSelect.value;
      activeRange = 'all';
      saveFilterState();
      syncRangeButtons();
      playTone(820, 0.06, 0.035);
      renderHosts();
    });
  }

  if (proToggle) {
    proToggle.addEventListener('click', function () {
      proOnly = !proOnly;
      saveFilterState();
      proToggle.className = proOnly ? 'pro-toggle-btn is-active' : 'pro-toggle-btn';
      proToggle.setAttribute('aria-pressed', proOnly ? 'true' : 'false');
      playTone(proOnly ? 880 : 620, 0.06, 0.035);
      renderHosts();
    });
  }

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', function () {
      activeRange = 'all';
      exactFw = 'all';
      proOnly = false;
      saveFilterState();
      applySavedFilterUi();
      playTone(680, 0.06, 0.035);
      renderHosts();
    });
  }

  for (i = 0; i < faqTriggers.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('aria-controls');
        var panel = targetId ? document.getElementById(targetId) : null;
        var icon = btn.querySelector('.faq-icon');
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        var nextState = !expanded;
        btn.setAttribute('aria-expanded', nextState ? 'true' : 'false');
        if (panel) {
          panel.className = nextState ? 'faq-body' : 'faq-body is-hidden';
        }
        if (icon) {
          icon.textContent = nextState ? '−' : '+';
        }
        playTone(nextState ? 800 : 640, 0.05, 0.03);
      });
    })(faqTriggers[i]);
  }

  if (legacyToggle) {
    legacyToggle.addEventListener('click', function () {
      setLegacyOpen(!legacyOpen);
      playTone(700, 0.06, 0.035);
    });
  }

  if (emptyShowLegacy) {
    emptyShowLegacy.addEventListener('click', function () {
      setLegacyOpen(true);
      playTone(760, 0.06, 0.035);
    });
  }

  for (i = 0; i < copyBtns.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        copyText(btn.getAttribute('data-copy'), btn);
      });
    })(copyBtns[i]);
  }

  if (soundToggle) {
    soundToggle.addEventListener('click', function () {
      sfxEnabled = !sfxEnabled;
      try {
        localStorage.setItem(SOUND_KEY, sfxEnabled ? 'true' : 'false');
      } catch (err) {
        /* ignorar */
      }
      syncSoundBtn();
      if (sfxEnabled) {
        playTone(860, 0.07, 0.04);
      }
    });
  }

  if (fxToggle) {
    fxToggle.addEventListener('click', function () {
      fxEnabled = !fxEnabled;
      try {
        localStorage.setItem(FX_KEY, fxEnabled ? 'true' : 'false');
      } catch (err) {
        /* ignorar */
      }
      if (fxEnabled && reducedMotion) {
        reducedMotion = false;
      }
      syncFxBtn();
      playTone(720, 0.06, 0.035);
    });
  }

  window.addEventListener('resize', resizeCanvas);

  detectPs4();
  applySavedFilterUi();
  syncSoundBtn();
  renderHosts();
  renderCredits();
  syncFxBtn();
})();
