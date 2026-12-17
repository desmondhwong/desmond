/* ==========================================================================
   Desmond Wong Portfolio — 17-Slide Presentation Shell, Settings & Tilt
   Classic browser script (file:// and http:// compatible)
   ========================================================================== */
(function () {
  'use strict';

  var CHAPTER_TITLES = {
    'intro': 'Selected work',
    'tangerine': 'Tangerine',
    'one-project': 'One Project',
    'design-workflows': 'Design workflows',
    'orbital-studies': 'Orbital Studies',
    'closing': 'Contact'
  };

  var CHAPTER_ALIASES = {
    'intro': 'intro',
    'introduction': 'intro',
    'selected-work': 'intro',
    'home': 'intro',
    'tangerine': 'tangerine',
    'ch1': 'tangerine',
    'one-project': 'one-project',
    'oneproject': 'one-project',
    'ch2': 'one-project',
    'design-workflows': 'design-workflows',
    'workflows': 'design-workflows',
    'creative-tools': 'design-workflows',
    'new-york': 'design-workflows',
    'new-york-architecture': 'design-workflows',
    'nyc': 'design-workflows',
    'ch3': 'design-workflows',
    'orbital-studies': 'orbital-studies',
    'orbital': 'orbital-studies',
    'ch4': 'orbital-studies',
    'closing': 'closing',
    'contact': 'closing'
  };

  var ALLOWED_SPEEDS = [0.75, 1, 1.5, 2];

  function byId(id) {
    return document.getElementById(id);
  }

  function iconHtml(name, size) {
    return typeof window.dwIcon === 'function' ? window.dwIcon(name, size) : '';
  }

  function pad2(n) {
    var num = Math.max(0, Number(n) || 0);
    return num < 10 ? '0' + num : String(num);
  }

  function nowMs() {
    return (typeof performance !== 'undefined' && typeof performance.now === 'function')
      ? performance.now()
      : Date.now();
  }

  function raf(fn) {
    return typeof window.requestAnimationFrame === 'function'
      ? window.requestAnimationFrame(fn)
      : setTimeout(function () { fn(nowMs()); }, 16);
  }

  function caf(handle) {
    if (typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(handle);
    } else {
      clearTimeout(handle);
    }
  }

  function prefersReducedMotion() {
    return Boolean(
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function safeFocus(el) {
    if (!el || typeof el.focus !== 'function') return;
    try { el.focus({ preventScroll: true }); } catch (e) {
      try { el.focus(); } catch (err) {}
    }
  }

  function cloneParams(obj) {
    var out = {};
    if (obj && typeof obj === 'object') {
      var keys = Object.keys(obj);
      for (var i = 0; i < keys.length; i++) out[keys[i]] = obj[keys[i]];
    }
    return out;
  }

  function paramsEqual(a, b) {
    var ka = a ? Object.keys(a) : [];
    var kb = b ? Object.keys(b) : [];
    if (ka.length !== kb.length) return false;
    for (var i = 0; i < ka.length; i++) {
      if (a[ka[i]] !== b[ka[i]]) return false;
    }
    return true;
  }

  /* ------------------------------------------------------------------------
     Universal Subtle Grab-and-Tilt for Flat UI Cards (Single-Sided, Clamped)
     Never intercepts buttons, sliders, editable text, scroll areas, or 3D
     ------------------------------------------------------------------------ */
  var TILT_IGNORE_SELECTOR =
    'button, a, input, select, textarea, label, canvas:not([data-tilt-surface]), [contenteditable], ' +
    '[role="option"], [role="listbox"], [role="slider"], [data-no-tilt], ' +
    '.dw-seg, .dw-no-tilt';

  window.dwAttachCardTilt = function (cardEl, opts) {
    if (!cardEl || cardEl.__dwTiltBound) return;
    cardEl.__dwTiltBound = true;
    cardEl.classList.add('dw-tilt-card');
    var maxDeg = (opts && typeof opts.maxDeg === 'number') ? opts.maxDeg : 5.0;
    var activePointer = null;
    var engaged = false;
    var suppressClick = false;

    // A cover can be clicked to open it, or dragged to inspect it.
    cardEl.addEventListener('click', function (e) {
      if (!suppressClick || !e.detail) return;
      suppressClick = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);
    var startX = 0;
    var startY = 0;

    cardEl.addEventListener('dragstart', function (e) {
      e.preventDefault();
    });

    function isScrollableInner(target) {
      var el = target && target.nodeType === 1 ? target : (target ? target.parentElement : null);
      while (el && el !== cardEl && el !== document.body) {
        if (typeof window.getComputedStyle === 'function') {
          var st = window.getComputedStyle(el);
          if ((st.overflowY === 'auto' || st.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 2) {
            return true;
          }
          if ((st.overflowX === 'auto' || st.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 2) {
            return true;
          }
        }
        el = el.parentElement;
      }
      return false;
    }

    cardEl.addEventListener('pointerdown', function (e) {
      suppressClick = false;
      if (prefersReducedMotion()) return;
      if (e.button != null && e.button !== 0) return;
      if (!e.isPrimary) return;
      var tgt = e.target && e.target.nodeType === 1 ? e.target : (e.target ? e.target.parentElement : null);
      if (!tgt || tgt.closest('.dw-tilt-card') !== cardEl) return;
      var control = tgt.closest(TILT_IGNORE_SELECTOR);
      if (control && control !== cardEl && cardEl.contains(control)) return;
      if (isScrollableInner(tgt)) return;

      activePointer = e.pointerId;
      engaged = false;
      startX = e.clientX;
      startY = e.clientY;
      // Capture on the pressed surface so taps retain their original target.
      try { tgt.setPointerCapture(e.pointerId); } catch (err) {}
    });

    cardEl.addEventListener('pointermove', function (e) {
      if (activePointer === null || e.pointerId !== activePointer) return;
      if (e.buttons === 0 && e.pointerType === 'mouse') {
        releaseTilt(e);
        return;
      }
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (!engaged) {
        if (Math.hypot(dx, dy) < 4) return;
        var sel = window.getSelection ? window.getSelection() : null;
        if (sel && !sel.isCollapsed && sel.anchorNode && cardEl.contains(sel.anchorNode)) {
          activePointer = null;
          return;
        }
        engaged = true;
        cardEl.classList.add('is-tilting');
      }
      var rect = cardEl.getBoundingClientRect();
      var w = Math.max(160, rect.width || 400);
      var h = Math.max(120, rect.height || 300);
      var rotY = (maxDeg * Math.tanh(dx / (w * 0.36))).toFixed(2) + 'deg';
      var rotX = (-maxDeg * Math.tanh(dy / (h * 0.36))).toFixed(2) + 'deg';
      cardEl.style.setProperty('--tilt-x', rotX);
      cardEl.style.setProperty('--tilt-y', rotY);
    });

    function releaseTilt(e) {
      if (activePointer === null) return;
      if (e && e.pointerId != null && e.pointerId !== activePointer) return;
      suppressClick = engaged && e.type === 'pointerup';
      activePointer = null;
      engaged = false;
      cardEl.classList.remove('is-tilting');
      cardEl.style.setProperty('--tilt-x', '0deg');
      cardEl.style.setProperty('--tilt-y', '0deg');
    }

    cardEl.addEventListener('pointerup', releaseTilt);
    cardEl.addEventListener('pointercancel', releaseTilt);
    cardEl.addEventListener('lostpointercapture', releaseTilt);
  };

  /* ------------------------------------------------------------------------
     Font Preloader
     ------------------------------------------------------------------------ */
  function preloadFonts() {
    if (!document.fonts || typeof document.fonts.load !== 'function') return;
    var specs = [
      '400 16px "Tangerine Display"',
      'italic 400 16px "Tangerine Display"',
      '700 16px "Tangerine Display"',
      'italic 700 16px "Tangerine Display"',
      '800 16px "Tangerine Display"',
      '400 16px "Tangerine Digital"',
      '700 16px "Tangerine Digital"',
      '400 16px "Roboto"',
      '500 16px "Roboto"',
      '700 16px "Roboto"',
      '400 16px "Roboto Serif"',
      '700 16px "Roboto Serif"',
      '40 16px "Orbital Serif VF"',
      'italic 40 16px "Orbital Serif VF"'
    ];
    for (var i = 0; i < specs.length; i++) {
      try {
        var p = document.fonts.load(specs[i]);
        if (p && typeof p.catch === 'function') p.catch(function () {});
      } catch (e) {}
    }
  }

  /* ------------------------------------------------------------------------
     Collect Registered Slides (1..17)
     ------------------------------------------------------------------------ */
  // Asterisks mark publication titles in the captions.
  var CAPTIONS = {
    2: "Custom type for Tangerine’s rebrand with Rethink, shown here in the out-of-home campaign.",
    3: "The wordmark draws on Tangerine Headline, with spacing specific to the name.",
    4: "English and French trade places and weights within the same layout.",
    5: "Regular and Bold with matching italics, plus a separate cut for headlines.",
    6: "A mobile banking prototype set in Tangerine Digital, with weight and spacing adjusted for the screen.",
    7: "Editorial design for three research reports on participatory funding and grantmaking.",
    8: "A charting tool applies One Project’s color standards across five chart types, using data from the reports.",
    9: "A design tool for comparing architectural renderings and testing them in a poster layout.",
    10: "Five Midtown office towers, built between 1952 and 1977, modeled at a common scale.",
    11: "Visual identity for Orbital Studies, a literary science magazine.",
    12: "Art direction and editorial design for the inaugural issue, *Ways of Seeing the Living World*. Cover illustration by Eno Swinnen.",
    13: "Authentic Serif, a variable typeface developed alongside the magazine in roman and italic.",
    14: "Art and writing receive equal billing. Both open with the same title page treatment.",
    15: "The bookmark quotes Robin Wall Kimmerer on asters and goldenrod, the inspiration for the issue’s colors.",
    16: "The launch poster pairs purple type with yellow diagrams from D’Arcy Thompson’s *On Growth and Form*."
  };

  function collectSlides() {
    var raw = Array.isArray(window.DW_SLIDES) ? window.DW_SLIDES : [];
    var byNum = {};
    for (var i = 0; i < raw.length; i++) {
      var item = raw[i];
      if (!item || typeof item !== 'object') continue;
      var num = Number(item.num) || (i + 1);
      var chapterId = String(item.chapterId || 'intro');
      byNum[num] = {
        num: num,
        id: String(item.id || ('slide-' + pad2(num))),
        chapterId: chapterId,
        chapterTitle: String(item.chapterTitle || CHAPTER_TITLES[chapterId] || 'Selected work'),
        title: String(item.title || ''),
        caption: CAPTIONS[num] || '',
        reelMs: Math.max(1500, Number(item.reelMs) || 6000),
        render: typeof item.render === 'function' ? item.render : null
      };
    }
    var nums = Object.keys(byNum).map(Number).sort(function (a, b) { return a - b; });
    var list = [];
    for (var j = 0; j < nums.length; j++) list.push(byNum[nums[j]]);
    return list;
  }

  /* ------------------------------------------------------------------------
     DOM References & Shell State
     ------------------------------------------------------------------------ */
  var rootEl = document.documentElement;
  var appEl = byId('dw-app');
  var stageEl = byId('dw-stage');
  var mainEl = stageEl.parentElement;
  var navEl = byId('dw-nav');

  var homeBtn = byId('dw-home-btn');
  var chooserEl = byId('dw-chooser');
  var projectBtn = byId('dw-project-btn');
  var captionEl = byId('dw-caption');
  var projectLabelEl = byId('dw-project-label');
  var projectChevronEl = byId('dw-project-chevron');
  var projectPopoverEl = byId('dw-project-popover');

  var prevBtn = byId('dw-prev-btn');
  var playBtn = byId('dw-play-btn');
  var nextBtn = byId('dw-next-btn');
  var edgePrev = byId('dw-edge-prev');
  var edgeNext = byId('dw-edge-next');
  var pageNumEl = byId('dw-page-num');
  var configEl = byId('dw-config');
  var settingsBtn = byId('dw-settings-btn');
  var settingsPopoverEl = byId('dw-settings-popover');

  var optThemeBtn = byId('dw-opt-theme');
  var optThemeIcon = byId('dw-opt-theme-icon');
  var optThemeVal = byId('dw-opt-theme-val');

  var optSpeedBtn = byId('dw-opt-speed');
  var optSpeedIcon = byId('dw-opt-speed-icon');
  var optSpeedVal = byId('dw-opt-speed-val');

  var optZenBtn = byId('dw-opt-zen');
  var optZenIcon = byId('dw-opt-zen-icon');
  var optZenLabel = byId('dw-opt-zen-label');

  var progressBarEl = byId('dw-progress-bar');
  var srStatusEl = byId('dw-sr-status');

  var slides = collectSlides();
  var currentIndex = -1;
  var currentNavParams = {};
  var activeHooks = null;
  var activeApi = null;
  var lockedElements = [];
  var overlayActive = false;

  var theme = 'dark';
  var playbackSpeed = 1;
  var zenMode = false;

  var isProjectOpen = false;
  var isSettingsOpen = false;
  var suppressHashChange = false;
  var isMountingSlide = false;
  var isInsideReelTick = false;
  var finishSlideMotion = null;

  var playing = false;
  var reelRafId = null;
  var reelLastTs = 0;
  var reelElapsedMs = 0;

  function announce(msg) {
    if (srStatusEl) srStatusEl.textContent = msg;
  }

  function initStaticIcons() {
    if (projectChevronEl) projectChevronEl.innerHTML = iconHtml('chevron-down', 14);
    if (prevBtn) prevBtn.innerHTML = iconHtml('arrow-left', 16);
    if (nextBtn) nextBtn.innerHTML = iconHtml('arrow-right', 16);
    edgePrev.innerHTML = iconHtml('arrow-left', 26);
    edgeNext.innerHTML = iconHtml('arrow-right', 26);
    if (settingsBtn) settingsBtn.innerHTML = iconHtml('sliders-horizontal', 16);
    if (optSpeedIcon) optSpeedIcon.innerHTML = iconHtml('gauge', 16);
  }

  /* ------------------------------------------------------------------------
     Settings Synchronization (Vertical Menu + Zen Popover Behavior)
     ------------------------------------------------------------------------ */
  function syncSettingsUi() {
    if (appEl) {
      appEl.setAttribute('data-theme', theme);
      appEl.setAttribute('data-zen', zenMode ? 'true' : 'false');
    }
    if (rootEl) {
      rootEl.setAttribute('data-theme', theme);
    }
    if (optThemeIcon) optThemeIcon.innerHTML = iconHtml(theme === 'light' ? 'sun' : 'moon', 16);
    if (optThemeVal) optThemeVal.textContent = theme === 'light' ? 'Light' : 'Dark';

    if (optSpeedVal) optSpeedVal.textContent = playbackSpeed + '×';

    if (optZenIcon) optZenIcon.innerHTML = iconHtml(zenMode ? 'minimize' : 'maximize', 16);
    if (optZenLabel) optZenLabel.textContent = zenMode ? 'Exit Zen mode' : 'Zen mode';
    if (optZenBtn) optZenBtn.setAttribute('aria-pressed', zenMode ? 'true' : 'false');
  }

  function setTheme(nextTheme) {
    var norm = nextTheme === 'light' ? 'light' : 'dark';
    if (theme === norm) {
      syncSettingsUi();
      return;
    }
    theme = norm;
    syncSettingsUi();
    if (activeHooks && typeof activeHooks.onThemeChange === 'function') {
      try { activeHooks.onThemeChange(theme, activeApi); } catch (e) {}
    }
    announce((theme === 'light' ? 'Light' : 'Dark') + ' appearance');
  }

  function toggleTheme() {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }

  function cycleSpeed() {
    var idx = ALLOWED_SPEEDS.indexOf(playbackSpeed);
    var nextIdx = idx === -1 ? 1 : (idx + 1) % ALLOWED_SPEEDS.length;
    playbackSpeed = ALLOWED_SPEEDS[nextIdx];
    syncSettingsUi();
    announce('Playback speed ' + playbackSpeed + '×');
  }

  function setZenMode(nextZen) {
    var target = Boolean(nextZen);
    if (zenMode === target) {
      syncSettingsUi();
      return;
    }
    closeAllPopovers(false);
    zenMode = target;
    syncSettingsUi();
    if (zenMode && navEl && navEl.contains(document.activeElement)) {
      safeFocus(settingsBtn);
    }
    announce(zenMode ? 'Zen mode active. Press Z or Escape to restore navigation.' : 'Navigation visible');
  }

  function toggleZenMode() {
    setZenMode(!zenMode);
  }

  /* ------------------------------------------------------------------------
     Popovers (Settings Button in Zen Mode Opens Settings Popover — Stays in Zen!)
     ------------------------------------------------------------------------ */
  function syncProjectPopoverSelection() {
    if (!projectPopoverEl || currentIndex < 0 || !slides[currentIndex]) return;
    var activeChapter = slides[currentIndex].chapterId;
    var items = projectPopoverEl.querySelectorAll('[data-project-chapter]');
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (item.getAttribute('data-project-chapter') === activeChapter) {
        item.setAttribute('aria-current', 'true');
      } else {
        item.removeAttribute('aria-current');
      }
    }
  }

  function openProjectPopover() {
    if (!projectPopoverEl || !projectBtn) return;
    closeSettingsPopover(false);
    pauseReel();
    if (zenMode) setZenMode(false);
    syncProjectPopoverSelection();
    isProjectOpen = true;
    projectPopoverEl.hidden = false;
    projectBtn.setAttribute('aria-expanded', 'true');
    var first = projectPopoverEl.querySelector('[aria-current="true"]') || projectPopoverEl.querySelector('button');
    if (first) safeFocus(first);
  }

  function closeProjectPopover(restoreFocus) {
    if (!projectPopoverEl || !projectBtn) return;
    if (!isProjectOpen && projectPopoverEl.hidden) return;
    isProjectOpen = false;
    projectPopoverEl.hidden = true;
    projectBtn.setAttribute('aria-expanded', 'false');
    if (restoreFocus) safeFocus(projectBtn);
  }

  function toggleProjectPopover() {
    if (isProjectOpen) closeProjectPopover(true);
    else openProjectPopover();
  }

  function openSettingsPopover() {
    if (!settingsPopoverEl || !settingsBtn) return;
    closeProjectPopover(false);
    pauseReel();
    syncSettingsUi();
    isSettingsOpen = true;
    settingsPopoverEl.hidden = false;
    settingsBtn.setAttribute('aria-expanded', 'true');
    var first = settingsPopoverEl.querySelector('button');
    if (first) safeFocus(first);
  }

  function closeSettingsPopover(restoreFocus) {
    if (!settingsPopoverEl || !settingsBtn) return;
    if (!isSettingsOpen && settingsPopoverEl.hidden) return;
    isSettingsOpen = false;
    settingsPopoverEl.hidden = true;
    settingsBtn.setAttribute('aria-expanded', 'false');
    if (restoreFocus) safeFocus(settingsBtn);
  }

  function toggleSettingsPopover() {
    if (isSettingsOpen) closeSettingsPopover(true);
    else openSettingsPopover();
  }

  function closeAllPopovers(restoreFocus) {
    if (isProjectOpen) closeProjectPopover(restoreFocus);
    if (isSettingsOpen) closeSettingsPopover(restoreFocus);
  }

  /* ------------------------------------------------------------------------
     Slide Resolution & Hash Sync
     ------------------------------------------------------------------------ */
  function findSlideIndexByNum(num) {
    for (var i = 0; i < slides.length; i++) {
      if (slides[i].num === num) return i;
    }
    return -1;
  }

  function findSlideIndexById(id) {
    var lower = String(id || '').toLowerCase();
    for (var i = 0; i < slides.length; i++) {
      if (slides[i].id.toLowerCase() === lower) return i;
    }
    return -1;
  }

  function findFirstChapterSlideIndex(chapterId) {
    for (var i = 0; i < slides.length; i++) {
      if (slides[i].chapterId === chapterId) return i;
    }
    return -1;
  }

  var SLIDE_ALIASES = {
    'tangerine-billboard': 2,
    'tangerine-wordmark': 3,
    'tangerine-bilingual': 4,
    'tangerine-typeface': 5,
    'tangerine-banking': 6,
    'one-project-volumes': 7,
    'one-project-charts': 8,
    'charts': 8,
    'nyc-studio': 9,
    'nyc-image-dashboard': 9,
    'poster': 9,
    'midtown': 10,
    'nyc-midtown-3d': 10,
    'building': 10,
    'collection': 10,
    'orbital-mark': 11,
    'orbital-book': 12,
    'book': 12,
    'orbital-type': 13,
    'orbital-spreads': 14,
    'orbital-bookmark': 15,
    'orbital-poster': 16,
    'closing': 17,
    'contact': 17
  };

  function resolveTarget(numOrId, explicitParams) {
    if (slides.length === 0) return { index: -1, params: {} };
    var derivedParams = {};
    var targetIndex = -1;

    if (typeof numOrId === 'number' && !isNaN(numOrId)) {
      var n = Math.round(numOrId);
      targetIndex = findSlideIndexByNum(n);
      if (targetIndex === -1) targetIndex = Math.max(0, Math.min(slides.length - 1, n - 1));
    } else {
      var raw = String(numOrId == null ? '' : numOrId).trim();
      if (raw.charAt(0) === '#') raw = raw.slice(1).trim();
      var slashIdx = raw.indexOf('/');
      var basePart = slashIdx !== -1 ? raw.slice(0, slashIdx) : raw;
      var subPart = slashIdx !== -1 ? raw.slice(slashIdx + 1) : '';
      try {
        basePart = decodeURIComponent(basePart).trim();
        if (subPart) subPart = decodeURIComponent(subPart).trim();
      } catch (e) {}

      if (subPart) {
        derivedParams.building = subPart;
        derivedParams.report = subPart;
        derivedParams.sub = subPart;
      }

      var baseLower = basePart.toLowerCase();
      if (!baseLower) {
        targetIndex = 0;
      } else {
        targetIndex = findSlideIndexById(baseLower);
        if (targetIndex === -1 && SLIDE_ALIASES[baseLower]) {
          targetIndex = findSlideIndexByNum(SLIDE_ALIASES[baseLower]);
        }
        if (targetIndex === -1 && CHAPTER_ALIASES[baseLower]) {
          targetIndex = findFirstChapterSlideIndex(CHAPTER_ALIASES[baseLower]);
        }
        if (targetIndex === -1) {
          var numMatch = baseLower.match(/^(?:slide-|frame-)?0*(\d{1,2})$/);
          if (numMatch) targetIndex = findSlideIndexByNum(parseInt(numMatch[1], 10));
        }
      }
    }

    if (targetIndex < 0 || targetIndex >= slides.length) targetIndex = 0;
    var merged = cloneParams(derivedParams);
    if (explicitParams && typeof explicitParams === 'object') {
      var eks = Object.keys(explicitParams);
      for (var k = 0; k < eks.length; k++) merged[eks[k]] = explicitParams[eks[k]];
    }
    return { index: targetIndex, params: merged };
  }

  function updateUrlHash(slide, params) {
    if (typeof window === 'undefined' || !window.location) return;
    var nextHash = '#' + slide.id;
    if (params && params.sub) nextHash += '/' + encodeURIComponent(String(params.sub));
    if (window.location.hash === nextHash) return;
    suppressHashChange = true;
    try {
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(null, '', nextHash);
        suppressHashChange = false;
        return;
      }
    } catch (e) {}
    try { window.location.hash = nextHash; } catch (err) {}
    setTimeout(function () { suppressHashChange = false; }, 0);
  }

  /* ------------------------------------------------------------------------
     Reel Playback & Paused Replay Behavior
     At final slide (17), Play button turns into Replay (rotate-ccw).
     Clicking Replay returns to Slide 01 PAUSED with Play ready (no autoplay!).
     ------------------------------------------------------------------------ */
  function isAtFinalSlidePaused() {
    return slides.length > 0 && currentIndex === slides.length - 1 && !playing;
  }

  function syncPlayUi() {
    if (playBtn) {
      var replayState = isAtFinalSlidePaused();
      var label = playing ? 'Pause' : (replayState ? 'Replay' : (reelElapsedMs > 0 ? 'Resume' : 'Play'));
      playBtn.title = label;
      playBtn.setAttribute('aria-label', label);
      playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      playBtn.innerHTML = iconHtml(playing ? 'pause' : (replayState ? 'rotate-ccw' : 'play'), 15);
    }
    if (progressBarEl) {
      if (playing) progressBarEl.classList.add('is-visible');
      else progressBarEl.classList.remove('is-visible');
    }
  }

  function setProgressVisual(progress0to1) {
    if (!progressBarEl) return;
    var clamped = Math.max(0, Math.min(1, Number(progress0to1) || 0));
    progressBarEl.style.transform = 'scaleX(' + clamped.toFixed(4) + ')';
  }

  function notifySlideReelTick(progress0to1, elapsedMs) {
    if (!activeHooks || typeof activeHooks.onReelTick !== 'function') return;
    try {
      isInsideReelTick = true;
      activeHooks.onReelTick(progress0to1, elapsedMs, activeApi);
    } catch (e) {} finally {
      isInsideReelTick = false;
    }
  }

  function reelLoop(ts) {
    if (!playing) return;
    var current = slides[currentIndex];
    if (!current) {
      pauseReel();
      return;
    }
    var now = typeof ts === 'number' ? ts : nowMs();
    if (!reelLastTs) reelLastTs = now;
    var dt = Math.max(0, Math.min(200, now - reelLastTs));
    reelLastTs = now;
    reelElapsedMs += dt * playbackSpeed;

    var duration = current.reelMs;
    var progress = Math.min(1, reelElapsedMs / duration);
    setProgressVisual(progress);
    notifySlideReelTick(progress, Math.min(duration, reelElapsedMs));

    if (reelElapsedMs >= duration) {
      if (currentIndex < slides.length - 1) {
        reelElapsedMs = 0;
        reelLastTs = now;
        setProgressVisual(0);
        mountSlideAtIndex(currentIndex + 1, {}, { preserveReel: true, updateHash: true });
        if (playing) reelRafId = raf(reelLoop);
      } else {
        /* Arrived at final slide 17: stop cleanly and show Replay icon */
        pauseReel();
        reelElapsedMs = 0;
        setProgressVisual(0);
        syncPlayUi();
      }
      return;
    }

    reelRafId = raf(reelLoop);
  }

  function pauseReel() {
    playing = false;
    if (reelRafId !== null) {
      caf(reelRafId);
      reelRafId = null;
    }
    reelLastTs = 0;
    syncPlayUi();
  }

  /* Replay returns to Slide 01 PAUSED with Play ready — zero lingering timer! */
  function resetToFirstSlidePaused() {
    closeAllPopovers(false);
    pauseReel();
    reelElapsedMs = 0;
    setProgressVisual(0);
    mountSlideAtIndex(0, {}, { preserveReel: false, updateHash: true });
    syncPlayUi();
    announce('Returned to slide 1, paused');
  }

  function playReel() {
    if (slides.length === 0) return;
    closeAllPopovers(false);
    if (playing) return;
    if (isAtFinalSlidePaused()) {
      /* On final slide, Replay returns to Slide 01 and stays paused! */
      resetToFirstSlidePaused();
      return;
    }
    playing = true;
    reelLastTs = nowMs();
    syncPlayUi();
    reelRafId = raf(reelLoop);
  }

  function togglePlayOrReplay() {
    if (playing) pauseReel();
    else if (isAtFinalSlidePaused()) resetToFirstSlidePaused();
    else playReel();
  }

  /* ------------------------------------------------------------------------
     Slide API & Mounting
     ------------------------------------------------------------------------ */
  function lockSwipe(el) {
    if (!el || el.nodeType !== 1) return;
    el.setAttribute('data-no-deck-swipe', 'true');
    if (lockedElements.indexOf(el) === -1) lockedElements.push(el);
  }

  function setOverlayActive(bool) {
    overlayActive = Boolean(bool);
    if (appEl) appEl.setAttribute('data-overlay-active', overlayActive ? 'true' : 'false');
  }

  function createSlideApi() {
    return {
      goToSlide: function (numOrId, params) { goToSlide(numOrId, params); },
      pauseReel: pauseReel,
      playReel: playReel,
      replayToStartPaused: resetToFirstSlidePaused,
      isPlaying: function () { return playing; },
      getTheme: function () { return theme; },
      getSpeed: function () { return playbackSpeed; },
      isReducedMotion: prefersReducedMotion,
      lockSwipe: lockSwipe,
      setOverlayActive: setOverlayActive,
      isOverlayActive: function () { return overlayActive; },
      attachCardTilt: window.dwAttachCardTilt,
      icon: iconHtml,
      announce: announce
    };
  }

  function syncNavChrome(slide) {
    var total = slides.length || 17;
    var curNum = currentIndex >= 0 ? (currentIndex + 1) : slide.num;
    if (projectLabelEl) projectLabelEl.textContent = slide.chapterTitle;
    captionEl.replaceChildren();
    slide.caption.split('*').forEach(function (piece, i) {
      if (i % 2) {
        var title = document.createElement('em');
        title.textContent = piece;
        captionEl.appendChild(title);
      } else {
        captionEl.append(piece);
      }
    });
    captionEl.hidden = !slide.caption;
    if (slide.caption) stageEl.setAttribute('aria-describedby', captionEl.id);
    else stageEl.removeAttribute('aria-describedby');
    if (projectBtn) projectBtn.setAttribute('aria-label', slide.chapterTitle + ', choose project');
    edgePrev.disabled = prevBtn.disabled = currentIndex <= 0;
    edgeNext.disabled = nextBtn.disabled = currentIndex >= total - 1;
    if (pageNumEl) {
      pageNumEl.textContent = pad2(curNum) + ' / ' + pad2(total);
      pageNumEl.setAttribute('aria-label', 'Slide ' + curNum + ' of ' + total);
    }
    if (appEl) {
      appEl.setAttribute('data-chapter-id', slide.chapterId);
      appEl.setAttribute('data-slide-id', slide.id);
      appEl.setAttribute('data-slide-num', String(slide.num));
    }
    document.title = (slide.title && slide.title !== slide.chapterTitle
      ? (slide.title + ' · ' + slide.chapterTitle)
      : slide.chapterTitle) + ' — Desmond Wong';
    announce('Slide ' + curNum + ' of ' + total + ': ' + slide.chapterTitle +
      (slide.title && slide.title !== slide.chapterTitle ? ', ' + slide.title : ''));
    syncProjectPopoverSelection();
    syncPlayUi();
  }

  function slideDirection(targetIndex) {
    if (currentIndex < 0 || currentIndex === targetIndex || prefersReducedMotion() || !stageEl.animate) return 0;
    // Every jump moves one screen in slide order.
    return targetIndex > currentIndex ? 1 : -1;
  }

  function parkOutgoingStage() {
    // Keep the actual canvases, scroll positions and height as the caption changes.
    var previous = stageEl;
    stageEl = previous.cloneNode(false);
    previous.removeAttribute('id');
    previous.style.height = previous.getBoundingClientRect().height + 'px';
    previous.classList.add('is-leaving');
    previous.before(stageEl);
    if (previous.contains(document.activeElement)) safeFocus(stageEl);
    previous.inert = true;
    previous.setAttribute('aria-hidden', 'true');
    return previous;
  }

  function slideStages(previous, direction, dispose) {
    var timing = { duration: 420, easing: 'cubic-bezier(0.466, 0.011, 0, 1)', fill: 'both' };
    var center = { transform: 'translateX(0%)' };
    var enter = stageEl.animate([{ transform: 'translateX(' + direction * 100 + '%)' }, center], timing);
    var exit = previous.animate([center, { transform: 'translateX(' + direction * -100 + '%)' }], timing);

    function finish() {
      if (finishSlideMotion !== finish) return;
      finishSlideMotion = null;
      previous.remove();
      enter.cancel();
      exit.cancel();
      if (dispose) dispose();
    }
    finishSlideMotion = finish;
    enter.onfinish = enter.oncancel = finish;
  }

  function mountSlideAtIndex(targetIndex, nextParams, options) {
    if (targetIndex < 0 || targetIndex >= slides.length) return;
    var opts = options || {};
    var normalizedParams = cloneParams(nextParams);

    if (!opts.preserveReel) {
      pauseReel();
      reelElapsedMs = 0;
      setProgressVisual(0);
    }

    if (targetIndex === currentIndex && paramsEqual(currentNavParams, normalizedParams) && !opts.forceRemount) {
      if (opts.updateHash) updateUrlHash(slides[currentIndex], currentNavParams);
      syncPlayUi();
      return;
    }

    if (finishSlideMotion) finishSlideMotion();
    var direction = slideDirection(targetIndex);
    var dispose = activeHooks && activeHooks.onDispose;
    isMountingSlide = true;
    try {
      if (activeHooks && typeof activeHooks.onLeave === 'function') {
        try { activeHooks.onLeave(activeApi); } catch (e) {}
      }
      var previous = direction ? parkOutgoingStage() : null;
      if (!previous) {
        stageEl.replaceChildren();
        stageEl.scrollTop = 0;
        stageEl.scrollLeft = 0;
        if (dispose) dispose();
      }
      activeHooks = null;
      lockedElements = [];
      setOverlayActive(false);
      currentIndex = targetIndex;
      currentNavParams = normalizedParams;

      var slide = slides[currentIndex];
      syncNavChrome(slide);

      activeApi = createSlideApi();
      if (typeof slide.render === 'function' && stageEl) {
        var returned = slide.render(stageEl, activeApi);
        if (returned && typeof returned === 'object') activeHooks = returned;
      }
      if (activeHooks && typeof activeHooks.onEnter === 'function') {
        activeHooks.onEnter(activeApi, cloneParams(currentNavParams));
      }
      if (previous) slideStages(previous, direction, dispose);
      if (opts.updateHash !== false) updateUrlHash(slide, currentNavParams);
      syncPlayUi();
    } finally {
      isMountingSlide = false;
    }
  }

  function goToSlide(numOrId, params) {
    closeAllPopovers(false);
    var resolved = resolveTarget(numOrId, params);
    if (resolved.index === -1) return;
    mountSlideAtIndex(resolved.index, resolved.params, { preserveReel: false, updateHash: true });
  }

  function stepSlide(delta) {
    if (slides.length === 0) return;
    var nextIdx = currentIndex + delta;
    if (nextIdx < 0 || nextIdx >= slides.length) return;
    closeAllPopovers(false);
    mountSlideAtIndex(nextIdx, {}, { preserveReel: false, updateHash: true });
  }

  /* ------------------------------------------------------------------------
     Input & Scroll-Inside-Card Guard Helpers
     A scroll begun anywhere inside a .dw-card or [data-no-deck-scroll] stays
     inside that card — including at top/bottom list boundaries & momentum!
     ------------------------------------------------------------------------ */
  function getElementTarget(target) {
    if (!target) return null;
    return target.nodeType === 1 ? target : (target.parentElement || null);
  }

  function isInsideCardOrScrollLock(target) {
    var el = getElementTarget(target);
    while (el && el !== document.body && el !== rootEl) {
      if (el === navEl || el.classList.contains('dw-card') || el.classList.contains('dw-tilt-card')) return true;
      if (el.hasAttribute && (el.hasAttribute('data-no-deck-scroll') || el.hasAttribute('data-no-deck-swipe'))) {
        return true;
      }
      if ((projectPopoverEl && el === projectPopoverEl) || (settingsPopoverEl && el === settingsPopoverEl)) {
        return true;
      }
      el = el.parentElement;
    }
    return false;
  }

  function isTextEntryElement(target) {
    var el = getElementTarget(target);
    while (el && el !== document.body && el !== rootEl) {
      var tag = (el.tagName || '').toUpperCase();
      if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (tag === 'INPUT') {
        var type = String(el.getAttribute('type') || 'text').toLowerCase();
        if (['range', 'button', 'checkbox', 'radio', 'submit', 'reset', 'color'].indexOf(type) === -1) {
          return true;
        }
      }
      var ce = el.getAttribute && el.getAttribute('contenteditable');
      if (el.isContentEditable || ce === '' || ce === 'true' || ce === 'plaintext-only') return true;
      el = el.parentElement;
    }
    return false;
  }

  function isSwipeLockedTarget(target) {
    var el = getElementTarget(target);
    while (el && el !== document.body && el !== rootEl) {
      if (lockedElements.indexOf(el) !== -1) return true;
      if (el.hasAttribute && el.hasAttribute('data-no-deck-swipe')) return true;
      var tag = (el.tagName || '').toUpperCase();
      if (tag === 'CANVAS' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      var ce = el.getAttribute && el.getAttribute('contenteditable');
      if (el.isContentEditable || ce === '' || ce === 'true' || ce === 'plaintext-only') return true;
      var role = el.getAttribute ? el.getAttribute('role') : '';
      if (role === 'slider' || role === 'dialog') return true;
      el = el.parentElement;
    }
    return false;
  }

  /* ------------------------------------------------------------------------
     Event Listeners
     ------------------------------------------------------------------------ */
  if (homeBtn) {
    homeBtn.addEventListener('click', function () {
      goToSlide(1);
    });
  }

  if (projectBtn) {
    projectBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleProjectPopover();
    });
  }

  if (projectPopoverEl) {
    projectPopoverEl.addEventListener('click', function (e) {
      var el = getElementTarget(e.target);
      while (el && el !== projectPopoverEl) {
        var jump = el.getAttribute && el.getAttribute('data-jump-slide');
        if (jump) {
          closeProjectPopover(true);
          goToSlide(Number(jump));
          return;
        }
        el = el.parentElement;
      }
    });
  }

  if (settingsBtn) {
    settingsBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleSettingsPopover();
    });
  }

  if (optThemeBtn) optThemeBtn.addEventListener('click', toggleTheme);
  if (optSpeedBtn) optSpeedBtn.addEventListener('click', cycleSpeed);
  if (optZenBtn) optZenBtn.addEventListener('click', toggleZenMode);

  [prevBtn, edgePrev].forEach(function (btn) {
    btn.addEventListener('click', function () { stepSlide(-1); });
  });
  [nextBtn, edgeNext].forEach(function (btn) {
    btn.addEventListener('click', function () { stepSlide(1); });
  });
  if (playBtn) playBtn.addEventListener('click', togglePlayOrReplay);

  document.addEventListener('pointerdown', function (e) {
    var el = getElementTarget(e.target);
    if (isProjectOpen && chooserEl && !chooserEl.contains(el)) {
      closeProjectPopover(false);
    }
    if (isSettingsOpen && configEl && !configEl.contains(el)) {
      closeSettingsPopover(false);
    }
  });

  if (mainEl) {
    mainEl.addEventListener('pointerdown', function () {
      if (playing && !isInsideReelTick && !isMountingSlide) pauseReel();
    }, true);
    mainEl.addEventListener('input', function () {
      if (playing && !isInsideReelTick && !isMountingSlide) pauseReel();
    }, true);
  }

  /* Keyboard Shortcuts: Arrows, Space, 1-4 chapters, G, D, S, Z, Home, End, Escape */
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;

    if (e.key === 'Escape') {
      if (isProjectOpen) {
        e.preventDefault();
        closeProjectPopover(true);
        return;
      }
      if (isSettingsOpen) {
        e.preventDefault();
        closeSettingsPopover(true);
        return;
      }
      if (activeHooks && typeof activeHooks.onEscape === 'function') {
        var handled = false;
        try { handled = Boolean(activeHooks.onEscape(activeApi)); } catch (err) {}
        if (handled) {
          e.preventDefault();
          return;
        }
      }
      if (zenMode) {
        e.preventDefault();
        setZenMode(false);
        safeFocus(settingsBtn);
      }
      return;
    }

    if (e.defaultPrevented) return;
    var activeTarget = document.activeElement || e.target;
    if (isTextEntryElement(activeTarget) || isTextEntryElement(e.target)) {
      if (playing && !isInsideReelTick) pauseReel();
      return;
    }

    if ((isProjectOpen || isSettingsOpen) && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      var pop = isProjectOpen ? projectPopoverEl : settingsPopoverEl;
      var items = Array.prototype.slice.call(pop.querySelectorAll('button'));
      if (items.length) {
        var idx = items.indexOf(document.activeElement);
        var next = e.key === 'ArrowDown' ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
        e.preventDefault();
        safeFocus(items[next]);
      }
      return;
    }

    var keyLower = String(e.key || '').toLowerCase();
    if (keyLower === 'd') { e.preventDefault(); if (!e.repeat) toggleTheme(); return; }
    if (keyLower === 's') { e.preventDefault(); if (!e.repeat) cycleSpeed(); return; }
    if (keyLower === 'z') { e.preventDefault(); if (!e.repeat) toggleZenMode(); return; }
    if (keyLower === 'g') { e.preventDefault(); if (!e.repeat) toggleProjectPopover(); return; }

    if (isProjectOpen || isSettingsOpen) return;
    if (activeTarget && activeTarget.closest && activeTarget.closest('input[type="range"], [role="slider"]')) return;

    if (keyLower === '1' || keyLower === '2' || keyLower === '3' || keyLower === '4') {
      e.preventDefault();
      goToSlide([2, 7, 9, 11][Number(keyLower) - 1]);
      return;
    }
    if (e.key === 'Home') { e.preventDefault(); goToSlide(1); return; }
    if (e.key === 'End') { e.preventDefault(); goToSlide(slides.length || 17); return; }

    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'PageDown' || e.key === 'PageUp') {
      if (overlayActive || isSwipeLockedTarget(activeTarget)) return;
      e.preventDefault();
      stepSlide((e.key === 'ArrowLeft' || e.key === 'PageUp') ? -1 : 1);
      return;
    }

    if (e.key === ' ' || e.code === 'Space') {
      if (overlayActive) return;
      if (activeTarget && activeTarget.closest && activeTarget.closest('button, a, canvas, input, select')) return;
      e.preventDefault();
      if (!e.repeat) togglePlayOrReplay();
    }
  });

  /* Wheel / Trackpad Navigation — Strictly Outside UI Cards! */
  var wheelAccum = 0;
  var wheelLastTs = 0;
  var wheelCooldownUntil = 0;
  var cardWheelLockUntil = 0;

  window.addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.metaKey) return;
    var now = nowMs();

    /* Any wheel gesture inside a UI card locks deck wheel-stepping through momentum */
    if (isProjectOpen || isSettingsOpen || overlayActive ||
        (stageEl.scrollHeight > stageEl.clientHeight + 2 && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) ||
        isInsideCardOrScrollLock(e.target)) {
      wheelAccum = 0;
      cardWheelLockUntil = now + 450;
      return;
    }

    if (now < cardWheelLockUntil) {
      cardWheelLockUntil = now + 260;
      wheelAccum = 0;
      return;
    }

    var dx = Number(e.deltaX) || 0;
    var dy = Number(e.deltaY) || 0;
    var dominant = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(dominant) < 4) return;

    if (now - wheelLastTs > 180) {
      wheelAccum = 0;
    }
    wheelLastTs = now;
    if (now < wheelCooldownUntil) return;

    wheelAccum += dominant;
    if (Math.abs(wheelAccum) >= 48) {
      var dir = wheelAccum > 0 ? 1 : -1;
      wheelAccum = 0;
      wheelCooldownUntil = now + 520;
      stepSlide(dir);
    }
  }, { passive: true });

  /* Touch Swipe on Outer Stage */
  var touchStartX = 0;
  var touchStartY = 0;
  var touchStartTs = 0;
  var touchBlocked = false;

  window.addEventListener('touchstart', function (e) {
    if (!e.touches || e.touches.length !== 1 || isProjectOpen || isSettingsOpen || overlayActive ||
        isSwipeLockedTarget(e.target) || isInsideCardOrScrollLock(e.target)) {
      touchBlocked = true;
      return;
    }
    touchBlocked = false;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchStartTs = nowMs();
  }, { passive: true });

  window.addEventListener('touchend', function (e) {
    if (touchBlocked || overlayActive || !e.changedTouches || !e.changedTouches.length) return;
    var dx = touchStartX - e.changedTouches[0].clientX;
    var dy = touchStartY - e.changedTouches[0].clientY;
    if (nowMs() - touchStartTs > 750) return;
    if (Math.abs(dx) < 52 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    stepSlide(dx > 0 ? 1 : -1);
  }, { passive: true });

  window.addEventListener('hashchange', function () {
    if (suppressHashChange) return;
    var rawHash = (window.location && window.location.hash) || '';
    if (!rawHash || rawHash === '#') {
      goToSlide(1);
      return;
    }
    var resolved = resolveTarget(rawHash, null);
    if (resolved.index !== -1) {
      closeAllPopovers(false);
      mountSlideAtIndex(resolved.index, resolved.params, { preserveReel: false, updateHash: false });
    }
  });

  window.registerWorkSlides = function (batch) {
    if (Array.isArray(batch)) {
      window.DW_SLIDES = window.DW_SLIDES || [];
      window.DW_SLIDES.push.apply(window.DW_SLIDES, batch);
    }
    slides = collectSlides();
    if (currentIndex === -1 && slides.length > 0) {
      initInitialSlide();
    } else if (currentIndex >= 0 && slides[currentIndex]) {
      syncNavChrome(slides[currentIndex]);
    }
  };

  function initInitialSlide() {
    if (slides.length === 0) return;
    var initialHash = (window.location && window.location.hash) || '';
    var resolved = (initialHash && initialHash !== '#')
      ? resolveTarget(initialHash, null)
      : { index: 0, params: {} };
    mountSlideAtIndex(resolved.index, resolved.params, {
      preserveReel: true,
      updateHash: Boolean(initialHash && initialHash !== '#')
    });
  }

  window.DW_SHELL = {
    goToSlide: goToSlide,
    stepSlide: stepSlide,
    getSlides: function () { return slides.slice(); },
    getCurrentSlide: function () { return currentIndex >= 0 ? slides[currentIndex] : null; },
    getCurrentIndex: function () { return currentIndex; },
    playReel: playReel,
    pauseReel: pauseReel,
    replayToStartPaused: resetToFirstSlidePaused,
    isPlaying: function () { return playing; },
    getTheme: function () { return theme; },
    setTheme: setTheme,
    toggleTheme: toggleTheme,
    getSpeed: function () { return playbackSpeed; },
    cycleSpeed: cycleSpeed,
    isZen: function () { return zenMode; },
    setZen: setZenMode,
    toggleZen: toggleZenMode
  };

  initStaticIcons();
  preloadFonts();
  syncSettingsUi();
  syncPlayUi();
  initInitialSlide();
})();
