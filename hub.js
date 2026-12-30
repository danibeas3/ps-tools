/* psTools launcher script — 100% ES5 estricto para navegador PS4 */
(function () {
  var SOUND_KEY = 'ps_tools_sfx_enabled';
  var FX_KEY = 'ps_tools_fx_enabled';

  var grid = document.getElementById('tools-grid');
  var searchInput = document.getElementById('tool-search');
  var statActive = document.getElementById('stat-active');
  var statBrowser = document.getElementById('stat-browser');
  var statusLed = document.getElementById('status-led');
  var statusLabel = document.getElementById('status-label');
  var soundToggle = document.getElementById('sound-toggle');
  var fxToggle = document.getElementById('fx-toggle');
  var filterBtns = document.querySelectorAll('.filter-pill');

  var activeFilter = 'all';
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
  } catch (err) {
    /* Ignorar restricciones de almacenamiento */
  }

  function detectPs4() {
    var ua = navigator.userAgent || '';
    var match = ua.match(/PlayStation 4[\/\s]+([0-9]+\.[0-9]+)/i);
    if (ua.indexOf('PlayStation 4') !== -1) {
      if (statusLed) {
        statusLed.className = 'status-led is-ps4';
      }
      if (statusLabel) {
        statusLabel.textContent = match ? ('PS4 DETECTADA · FW ' + match[1]) : 'PS4 DETECTADA';
      }
      if (statBrowser) {
        statBrowser.textContent = match ? ('WebKit PS4 ' + match[1]) : 'WebKit PS4';
      }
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
      /* AudioContext bloqueado o no soportado */
    }
  }

  function playXmbConfirm() {
    playTone(660, 0.08, 0.04);
    setTimeout(function () {
      playTone(990, 0.12, 0.035);
    }, 45);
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

  function hasCategory(cats, target) {
    var i;
    for (i = 0; i < cats.length; i++) {
      if (cats[i] === target) {
        return true;
      }
    }
    return false;
  }

  function artworkSvg(kind) {
    if (kind === 'ps4') {
      return (
        '<svg viewBox="0 0 180 94" width="166" height="86" fill="none" aria-hidden="true">' +
        '<polygon points="18,60 148,46 164,62 34,76" fill="#071124" stroke="#62b9ff" stroke-width="1.8"/>' +
        '<polygon points="22,42 150,28 164,44 36,58" fill="#0f2344" stroke="#38e8ff" stroke-width="1.8"/>' +
        '<line x1="25" y1="49" x2="152" y2="35" stroke="#38e8ff" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="136" cy="18" r="10" fill="rgba(56,232,255,0.16)" stroke="#38e8ff" stroke-width="1.5"/>' +
        '<text x="136" y="21.5" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#f1f6ff">HEN</text>' +
        '<text x="58" y="39" font-family="Chakra Petch, sans-serif" font-size="13" font-weight="700" fill="#f1f6ff">PS4</text>' +
        '</svg>'
      );
    }
    if (kind === 'ps3') {
      return (
        '<svg viewBox="0 0 180 94" width="166" height="86" fill="none" aria-hidden="true">' +
        '<rect x="30" y="18" width="120" height="58" rx="14" stroke="#7c96c2" stroke-width="2" stroke-dasharray="6 5"/>' +
        '<line x1="90" y1="34" x2="90" y2="60" stroke="#38e8ff" stroke-width="2.6" stroke-linecap="round"/>' +
        '<line x1="77" y1="47" x2="103" y2="47" stroke="#38e8ff" stroke-width="2.6" stroke-linecap="round"/>' +
        '</svg>'
      );
    }
    return (
      '<svg viewBox="0 0 180 94" width="166" height="86" fill="none" aria-hidden="true">' +
      '<rect x="24" y="20" width="132" height="54" rx="22" stroke="#7c96c2" stroke-width="2" stroke-dasharray="6 5"/>' +
      '<rect x="52" y="30" width="76" height="34" rx="4" stroke="#5eb0ff" stroke-width="1.5"/>' +
      '<circle cx="39" cy="47" r="5" stroke="#2ee69f" stroke-width="1.8"/>' +
      '<circle cx="141" cy="47" r="5" stroke="#ff6ea8" stroke-width="1.8"/>' +
      '</svg>'
    );
  }

  function renderTools() {
    var tools = window.PS_TOOLS || [];
    var activeCount = 0;
    var i;
    var j;
    var query = searchInput ? searchInput.value.replace(/^\s+|\s+$/g, '').toLowerCase() : '';
    var filtered = [];
    var html = '';

    for (i = 0; i < tools.length; i++) {
      if (tools[i].status === 'ready') {
        activeCount++;
      }
      var matchCat = (activeFilter === 'all') || hasCategory(tools[i].categories, activeFilter);
      var matchQuery = true;
      if (query) {
        var hay = (
          tools[i].title + ' ' +
          tools[i].consoleLabel + ' ' +
          tools[i].description + ' ' +
          tools[i].features.join(' ')
        ).toLowerCase();
        matchQuery = hay.indexOf(query) !== -1;
      }
      if (matchCat && matchQuery) {
        filtered.push(tools[i]);
      }
    }

    if (statActive) {
      statActive.textContent = String(activeCount);
    }

    if (!grid) {
      return;
    }

    if (filtered.length === 0) {
      grid.innerHTML =
        '<div class="empty-state">No hay herramientas que coincidan con tu búsqueda. Prueba con «PS4», «WebKit» o cambia el filtro.</div>';
      return;
    }

    for (i = 0; i < filtered.length; i++) {
      var tool = filtered[i];
      var isReady = tool.status === 'ready';
      var featuresHtml = '';
      for (j = 0; j < tool.features.length; j++) {
        featuresHtml += '<li>' + escapeHtml(tool.features[j]) + '</li>';
      }

      var actionHtml = isReady
        ? '<a href="' + escapeHtml(tool.href) + '" class="launch-link">' +
          '<span class="ps-x-badge" aria-hidden="true">×</span>' +
          '<span>Abrir herramienta</span>' +
          '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">' +
          '<path d="M5 12h14M13 6l6 6-6 6"/></svg></a>'
        : '<span class="launch-disabled">En preparación · Slot reservado</span>';

      html +=
        '<article class="tool-tile' + (isReady ? '' : ' is-upcoming') + '">' +
        '<div class="tile-art ' + escapeHtml(tool.artClass) + '">' +
        '<span class="tile-slot-tag">' + escapeHtml(tool.slot) + '</span>' +
        '<div class="tile-svg-wrap">' + artworkSvg(tool.artwork) + '</div>' +
        '</div>' +
        '<div class="tile-body">' +
        '<div class="tile-meta">' +
        '<span class="console-tag">' + escapeHtml(tool.consoleLabel) + '</span>' +
        '<span class="status-badge ' + (isReady ? 'status-ready' : 'status-soon') + '">' +
        (isReady ? 'Disponible' : 'Próximamente') +
        '</span>' +
        '</div>' +
        '<h3 class="tile-title">' + escapeHtml(tool.title) + '</h3>' +
        '<p class="tile-desc">' + escapeHtml(tool.description) + '</p>' +
        '<ul class="tile-features">' + featuresHtml + '</ul>' +
        '<div class="tile-footer">' + actionHtml + '</div>' +
        '</div>' +
        '</article>';
    }

    grid.innerHTML = html;
  }

  /* ======================================================================
     Ondas luminosas XMB + símbolos PlayStation flotantes (Canvas ligero)
     ====================================================================== */
  var canvas = document.getElementById('xmb-canvas');
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  var particles = [];
  var timeVal = 0;

  function resizeCanvas() {
    if (!canvas) {
      return;
    }
    var w = window.innerWidth || document.documentElement.clientWidth || 1280;
    var h = window.innerHeight || document.documentElement.clientHeight || 720;
    canvas.width = w;
    canvas.height = h;
    if (particles.length === 0) {
      var chars = ['△', '○', '×', '□'];
      var colors = ['rgba(46,230,159,0.22)', 'rgba(255,110,168,0.20)', 'rgba(56,232,255,0.24)', 'rgba(199,166,255,0.20)'];
      var k;
      for (k = 0; k < 20; k++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: 0.08 + Math.random() * 0.22,
          vy: -0.05 + Math.random() * 0.1,
          size: 11 + Math.random() * 12,
          char: chars[k % 4],
          color: colors[k % 4],
          phase: Math.random() * Math.PI * 2
        });
      }
    }
  }

  function drawWave(w, h, baseY, amp, freq, speed, phase, color, lineWidth) {
    ctx.beginPath();
    var step = 22;
    var x;
    for (x = 0; x <= w + step; x += step) {
      var y = baseY + Math.sin(x * freq + timeVal * speed + phase) * amp + Math.cos(x * freq * 0.55 - timeVal * speed * 0.6) * (amp * 0.4);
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
    ctx.fillStyle = color.replace(/[\d\.]+\)$/, '0.035)');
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

    timeVal += 0.012;
    drawWave(w, h, h * 0.56, 36, 0.0032, 0.9, 0.0, 'rgba(0, 112, 209, 0.28)', 1.6);
    drawWave(w, h, h * 0.62, 28, 0.0041, -0.75, 1.8, 'rgba(56, 232, 255, 0.22)', 1.4);
    drawWave(w, h, h * 0.68, 22, 0.0026, 0.55, 3.4, 'rgba(28, 146, 255, 0.16)', 1.2);

    var i;
    for (i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy + Math.sin(timeVal + p.phase) * 0.08;
      if (p.x > w + 30) {
        p.x = -20;
      }
      if (p.y < -30) {
        p.y = h + 20;
      }
      if (p.y > h + 30) {
        p.y = -20;
      }
      ctx.fillStyle = p.color;
      ctx.font = '700 ' + Math.round(p.size) + 'px Arial, sans-serif';
      ctx.fillText(p.char, p.x, p.y);
    }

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
    } else {
      drawFrame();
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
        playTone(840, 0.07, 0.045);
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

  if (searchInput) {
    searchInput.addEventListener('input', renderTools);
  }

  var idx;
  for (idx = 0; idx < filterBtns.length; idx++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter');
        var k;
        for (k = 0; k < filterBtns.length; k++) {
          var isAct = filterBtns[k] === btn;
          filterBtns[k].className = isAct ? 'filter-pill is-active' : 'filter-pill';
          filterBtns[k].setAttribute('aria-pressed', isAct ? 'true' : 'false');
        }
        playTone(780, 0.055, 0.035);
        renderTools();
      });
    })(filterBtns[idx]);
  }

  if (grid) {
    grid.addEventListener('click', function (e) {
      var target = e.target;
      while (target && target !== grid) {
        if (target.className && String(target.className).indexOf('launch-link') !== -1) {
          playXmbConfirm();
          return;
        }
        target = target.parentNode;
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    var key = e.key || '';
    var activeTag = document.activeElement ? document.activeElement.tagName : '';
    if (
      key === '/' &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      activeTag !== 'INPUT' &&
      activeTag !== 'TEXTAREA' &&
      activeTag !== 'SELECT'
    ) {
      if (e.preventDefault) {
        e.preventDefault();
      }
      if (searchInput) {
        searchInput.focus();
      }
    }
  });

  window.addEventListener('resize', resizeCanvas);

  detectPs4();
  syncSoundBtn();
  renderTools();
  syncFxBtn();
})();
