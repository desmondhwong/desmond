/* ==========================================================================
   Chapter 04 — Orbital Studies (Slides 11–16)
   11 Mark | 12 Issue 0 Book | 13 Authentic Serif | 14 Spreads | 15 Bookmark | 16 Poster
   Classic browser script (file:// and http:// compatible)
   ========================================================================== */
(function () {
  'use strict';

  var RAD = Math.PI / 180;

  var ORBITAL_STATE = {
    weight: null,
    italic: false,
    sample: null,
    userEditedType: false
  };

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  /* ------------------------------------------------------------------------
     Slide 11 — Orbital Studies Circular Lens Mark (Directly on Ground, No Card)
     Pure #FFFFFF in Dark Mode, Pure #000000 in Light Mode
     ------------------------------------------------------------------------ */
  var LENS_SVG_HTML =
    '<svg class="dw-orb-mark" viewBox="0 0 252 252" width="252" height="252" role="img" aria-label="Orbital Studies mark">' +
      '<path fill="currentColor" d="M126,0C56.41,0,0,56.41,0,126s56.41,126,126,126,126-56.41,126-126S195.59,0,126,0ZM125.79,246.64c-32.57,0-58.98-26.41-58.98-58.98s26.41-58.98,58.98-58.98,58.98,26.41,58.98,58.98-26.41,58.98-58.98,58.98ZM125.79,123.32c-32.57,0-58.98-26.41-58.98-58.98S93.22,5.36,125.79,5.36s58.98,26.41,58.98,58.98-26.41,58.98-58.98,58.98Z"/>' +
    '</svg>';

  var slide11 = {
    num: 11,
    id: 'orbital-studies',
    chapterId: 'orbital-studies',
    chapterTitle: 'Orbital Studies',
    title: 'Mark',
    reelMs: 5000,
    render: function (stageEl) {
      var wrap = document.createElement('div');
      wrap.className = 'dw-orb-stage';
      wrap.innerHTML = LENS_SVG_HTML;
      stageEl.appendChild(wrap);

      /* Preload Slide 12 book cover textures in background */
      var preloadList = [
        'assets/orbital/cover-front.png',
        'assets/orbital/cover-spine.png',
        'assets/orbital/cover-back.png'
      ];
      for (var i = 0; i < preloadList.length; i++) {
        var im = new Image();
        im.src = preloadList[i];
      }
      return {};
    }
  };

  /* ------------------------------------------------------------------------
     Shared 6-Plane CSS-3D Volume Controller (Slide 12 Book & Slide 15 Bookmark)
     - Book: Upright spine; rotates slowly counterclockwise (Front -> Spine -> Back -> Pages -> Front).
     - Bookmark: Starts on Robin Wall Kimmerer purple & yellow quotation; rotates slowly around
       long horizontal axis (rotateX) to reveal reverse Orbital Studies mark & colophon upright.
     - Dragging takes immediate control; releasing ramps smooth auto-rotation from that exact angle.
     ------------------------------------------------------------------------ */
  function mountOrbitalVolume(stageEl, api, isBook) {
    var wrap = document.createElement('div');
    wrap.className = 'dw-orb-stage';

    var kind = isBook ? 'book' : 'bookmark';
    var labelTitle = isBook ? 'Issue Zero book' : 'Robin Wall Kimmerer bookmark';
    var srDesc = isBook
      ? 'Ochre cover of Orbital Studies Issue Zero, Ways of Seeing the Living World. A fine-lined botanical cellular illustration fills the front; contributors are listed on the back.'
      : 'Lavender bookmark bearing Robin Wall Kimmerer’s quotation on purple and yellow. The reverse carries the Orbital Studies circular lens mark and colophon.';
    var faces = isBook
      ? ['front', 'back', 'spine', 'pages', 'head', 'foot']
      : ['quote', 'colophon', 'left', 'right', 'head', 'foot'];

    var descId = 'dw-orb-desc-' + kind;
    var helpId = 'dw-orb-help-' + kind;

    wrap.innerHTML =
      '<div class="dw-orb-orbit dw-orb-' + kind + '-view" role="slider" tabindex="0" ' +
        'aria-label="' + labelTitle + ' rotation" aria-valuemin="0" aria-valuemax="359" ' +
        'aria-orientation="' + (isBook ? 'horizontal' : 'vertical') + '" ' +
        'aria-describedby="' + descId + ' ' + helpId + '" data-no-deck-swipe>' +
        '<div class="dw-orb-solid dw-orb-' + kind + '-solid" aria-hidden="true">' +
          faces.map(function (f) {
            return '<div class="dw-orb-face dw-orb-' + f + '"></div>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<span id="' + descId + '" class="dw-sr-only">' + srDesc + '</span>' +
      '<span id="' + helpId + '" class="dw-orb-help dw-card-ui" data-controls>' +
        'Drag or use arrow keys to rotate · Space to ' + (api.isReducedMotion() ? 'flip' : 'pause or resume') +
      '</span>';

    stageEl.appendChild(wrap);

    var orbit = wrap.querySelector('.dw-orb-orbit');
    var solid = wrap.querySelector('.dw-orb-solid');
    api.lockSwipe(orbit);

    var faceEls = solid.children;
    var frontFace = faceEls[0];
    var backFace = faceEls[1];
    var leftFace = faceEls[2];
    var rightFace = faceEls[3];

    /* Initial angles:
       - Book: slight 3/4 view (turn = 14deg, tilt = -8deg) showing front cover + upright spine.
       - Bookmark: upright quote face (turn = -4deg, tilt = -3deg). */
    var turn = isBook ? 14 : -4;
    var tilt = isBook ? -8 : -3;

    var drag = null;
    var stopped = false;
    var unmounted = false;
    var animRaf = 0;
    var lastTs = 0;
    var releasedAt = -500;
    var shownAngle = -1;

    /* Decode textures cleanly before revealing to avoid mid-turn flash */
    var texPaths = isBook
      ? ['assets/orbital/cover-front.png', 'assets/orbital/cover-back.png', 'assets/orbital/cover-spine.png']
      : ['assets/orbital/bookmark-front.webp', 'assets/orbital/bookmark-back.webp'];

    if (typeof Promise !== 'undefined') {
      var decodes = [];
      for (var t = 0; t < texPaths.length; t++) {
        var img = new Image();
        img.src = texPaths[t];
        if (typeof img.decode === 'function') {
          decodes.push(img.decode().catch(function () {}));
        }
      }
      if (decodes.length) {
        solid.style.visibility = 'hidden';
        Promise.all(decodes).then(function () {
          if (!unmounted) solid.style.removeProperty('visibility');
        });
      }
    }

    function setFaceShade(el, lightCos) {
      if (!el) return;
      var sh = clamp(0.23 * (1 - lightCos), 0, 0.48);
      el.style.setProperty('--shade', sh.toFixed(3));
    }

    function paint() {
      var normAngle = ((Math.round(turn) % 360) + 360) % 360;
      if (shownAngle !== normAngle) {
        shownAngle = normAngle;
        orbit.setAttribute('aria-valuenow', String(normAngle));
        orbit.setAttribute('aria-valuetext', normAngle + ' degrees');
      }

      if (isBook) {
        /* Keep spine upright: apply gentle X camera pitch around horizontal, then Y turntable yaw */
        solid.style.transform = 'rotateX(' + tilt.toFixed(2) + 'deg) rotateY(' + turn.toFixed(2) + 'deg)';
      } else {
        /* Flip around long horizontal axis (rotateX(turn)) with subtle Y perspective yaw */
        solid.style.transform = 'rotateY(' + tilt.toFixed(2) + 'deg) rotateX(' + turn.toFixed(2) + 'deg)';
      }

      /* Directional studio light above left shoulder */
      var a = (turn + (isBook ? 22 : -24)) * RAD;
      var lit = Math.cos(a);
      var side = Math.sin(a);
      setFaceShade(frontFace, lit);
      setFaceShade(backFace, -lit);
      if (isBook) {
        setFaceShade(leftFace, side);
        setFaceShade(rightFace, -side);
      }

      var sil = 0.15 + 0.85 * Math.abs(Math.cos(turn * RAD));
      orbit.style.setProperty('--silhouette', sil.toFixed(3));
    }

    /* Stateless, phase-locked angular velocity:
       Lingers gently on broad front/back faces (0deg & 180deg -> 0.72x) and glides
       smoothly past thin edges (90deg & 270deg -> 1.28x), even after arbitrary user drag! */
    function tickLoop(now) {
      if (unmounted) return;
      if (!drag && !stopped && !api.isReducedMotion() && !document.hidden) {
        var dt = lastTs ? clamp((now - lastTs) / 1000, 0, 0.1) : 0.016;
        var periodSec = api.isPlaying() ? (isBook ? 14.5 : 13.0) : (isBook ? 25.0 : 22.0);
        var baseDegPerSec = 360 / periodSec;
        var ramp = clamp((now - releasedAt) / 360, 0, 1);
        var lingerMod = 1 - 0.28 * Math.cos(2 * turn * RAD);
        turn += baseDegPerSec * lingerMod * ramp * dt;
        paint();
      }
      lastTs = now;
      animRaf = requestAnimationFrame(tickLoop);
    }

    orbit.addEventListener('pointerdown', function (e) {
      if (drag || !e.isPrimary || (e.button != null && e.button !== 0)) return;
      api.pauseReel();
      e.preventDefault();
      if (orbit.setPointerCapture) {
        try { orbit.setPointerCapture(e.pointerId); } catch (err) {}
      }
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        turn: turn,
        tilt: tilt
      };
      orbit.classList.add('is-grabbing');
    });

    orbit.addEventListener('pointermove', function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      var dx = e.clientX - drag.x;
      var dy = e.clientY - drag.y;
      var w = Math.max(120, orbit.clientWidth || 320);
      var h = Math.max(80, orbit.clientHeight || 320);
      if (isBook) {
        turn = drag.turn + (220 * dx) / w;
        tilt = clamp(drag.tilt - (115 * dy) / h, -36, 36);
      } else {
        turn = drag.turn - (190 * dy) / h;
        tilt = clamp(drag.tilt + (80 * dx) / w, -28, 28);
      }
      paint();
    });

    function endDrag(e) {
      if (!drag || (e && e.pointerId != null && drag.id !== e.pointerId)) return;
      drag = null;
      releasedAt = performance.now();
      lastTs = releasedAt;
      orbit.classList.remove('is-grabbing');
    }

    orbit.addEventListener('pointerup', endDrag);
    orbit.addEventListener('pointercancel', endDrag);
    orbit.addEventListener('lostpointercapture', endDrag);

    orbit.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 2 : 15;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        turn += step;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        turn -= step;
      } else if (e.key === 'Home') {
        turn = isBook ? 14 : -4;
        tilt = isBook ? -8 : -3;
      } else if (e.key === 'End') {
        turn = 180;
      } else if (e.key === ' ') {
        if (api.isReducedMotion()) {
          turn += 180;
        } else {
          stopped = !stopped;
          api.announce(stopped ? 'Rotation paused' : 'Rotation resumed');
        }
      } else {
        return;
      }
      api.pauseReel();
      e.preventDefault();
      e.stopPropagation();
      releasedAt = performance.now();
      paint();
    });

    paint();
    animRaf = requestAnimationFrame(tickLoop);

    return {
      onLeave: function () {
        unmounted = true;
        cancelAnimationFrame(animRaf);
      }
    };
  }

  /* ------------------------------------------------------------------------
     Slide 12 — Issue Zero 3D Softcover Book
     ------------------------------------------------------------------------ */
  var slide12 = {
    num: 12,
    id: 'issue-zero',
    chapterId: 'orbital-studies',
    chapterTitle: 'Orbital Studies',
    title: 'Issue 0',
    reelMs: 12000,
    render: function (stageEl, api) {
      return mountOrbitalVolume(stageEl, api, true);
    }
  };

  /* ------------------------------------------------------------------------
     Slide 13 — Authentic Serif Live Variable Type Specimen (wght 10..160)
     Pixel-proofed across both Roman & Italic variable cuts (excludes № and *)
     ------------------------------------------------------------------------ */
  var UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var LOWER = 'abcdefghijklmnopqrstuvwxyz';
  var DIGITS = '0123456789';
  var PUNCT = '.,:;!?¡¿…‘’“”()[]{}&$@/-–—';
  var ACCENTS = 'ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜÝŸàáâãäåçèéêëìíñòóôõöøùúûüýÿ';
  var ALLOWED_SET = new Set(Array.from(UPPER + LOWER + DIGITS + PUNCT + ACCENTS + ' \n'));

  var EPIGRAPH =
    'You walk along a forest path, the leaf litter compressing underfoot, when a flash of white catches your eye. ' +
    'You crouch down to look: rising up through the brown debris is a cluster of five pale translucent flowers, their necks bent towards the earth. ' +
    'The ghost pipe flower, its lack of colouring revealing its parasitic nature — rather than receiving its energy from the sun, ' +
    'it insinuates itself into the fungal web running through the soil and extracts the nutrients which the fungi have received from the photosynthesizing trees whose roots they join.';

  function splitLineHtml(str) {
    return '<div>' + str.slice(0, 13) + '<wbr>' + str.slice(13) + '</div>';
  }

  function cleanSpecimenInput(raw) {
    var normalized = String(raw || '')
      .replace(/\r\n?/g, '\n')
      .replace(/[\t\u00a0]/g, ' ')
      .replace(/'/g, '’')
      .replace(/(^|[\s(\[{—–-])"/g, '$1“')
      .replace(/"/g, '”');
    var chars = Array.from(normalized);
    var out = [];
    for (var i = 0; i < chars.length; i++) {
      if (ALLOWED_SET.has(chars[i])) out.push(chars[i]);
    }
    return {
      text: out.join(''),
      dropped: out.length < chars.length
    };
  }

  var slide13 = {
    num: 13,
    id: 'serif',
    chapterId: 'orbital-studies',
    chapterTitle: 'Orbital Studies',
    title: 'Authentic Serif',
    reelMs: 11500,
    render: function (stageEl, api) {
      var wrap = document.createElement('div');
      wrap.className = 'dw-orb-stage';
      wrap.innerHTML =
        '<div class="dw-card dw-orb-type" data-no-deck-scroll>' +
          '<div class="dw-orb-tools dw-card-ui" data-controls data-no-tilt>' +
            '<span class="dw-orb-type-name">Authentic Serif</span>' +
            '<label class="dw-orb-weight" data-no-deck-swipe>' +
              '<span>Weight</span>' +
              '<input type="range" min="10" max="160" step="1" aria-label="Weight">' +
              '<output></output>' +
            '</label>' +
            '<div class="dw-seg" role="group" aria-label="Style">' +
              '<button type="button" aria-pressed="true">Roman</button>' +
              '<button type="button" aria-pressed="false">Italic</button>' +
            '</div>' +
          '</div>' +
          '<div class="dw-orb-specimen">' +
            '<div class="dw-orb-alphabet">' +
              splitLineHtml(UPPER) +
              splitLineHtml(LOWER) +
              '<div class="dw-orb-signs">' +
                '<span>' + DIGITS + '</span>' +
                '<span>' + PUNCT + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="dw-orb-epigraph" role="textbox" aria-label="Editable Orbital Studies epigraph" ' +
              'aria-multiline="true" contenteditable="true" spellcheck="false" autocapitalize="off" ' +
              'data-no-tilt data-no-deck-swipe data-no-deck-scroll></div>' +
          '</div>' +
          '<div class="dw-orb-feedback dw-card-ui" data-controls data-no-tilt>' +
            '<span role="status" data-orb-status></span>' +
            '<button type="button" data-orb-reset hidden>Restore epigraph</button>' +
          '</div>' +
        '</div>';

      stageEl.appendChild(wrap);

      var card = wrap.querySelector('.dw-orb-type');
      api.attachCardTilt(card, { maxDeg: 3.5 });

      var specimenEl = card.querySelector('.dw-orb-specimen');
      var epigraphEl = card.querySelector('.dw-orb-epigraph');
      var sliderEl = card.querySelector('input[type="range"]');
      var readoutEl = card.querySelector('output');
      var styleBtns = card.querySelectorAll('.dw-seg button');
      var statusEl = card.querySelector('[data-orb-status]');
      var resetBtn = card.querySelector('[data-orb-reset]');

      api.lockSwipe(sliderEl);
      api.lockSwipe(epigraphEl);

      var curWeight = -1;
      var curItalic = null;
      var warnTimer = 0;

      function applyVariation(w, isItalic) {
        var rounded = clamp(Math.round(Number(w) || 40), 10, 160);
        if (rounded !== curWeight) {
          curWeight = rounded;
          sliderEl.value = String(rounded);
          readoutEl.value = String(rounded);
          readoutEl.textContent = String(rounded);
          specimenEl.style.fontVariationSettings = '"wght" ' + rounded;
          specimenEl.style.fontWeight = String(rounded);
        }
        var slant = Boolean(isItalic);
        if (slant !== curItalic) {
          curItalic = slant;
          specimenEl.style.fontStyle = slant ? 'italic' : 'normal';
          styleBtns[0].setAttribute('aria-pressed', slant ? 'false' : 'true');
          styleBtns[1].setAttribute('aria-pressed', slant ? 'true' : 'false');
        }
      }

      function userSelectVariation(w, isItalic) {
        ORBITAL_STATE.userEditedType = true;
        ORBITAL_STATE.weight = clamp(Math.round(Number(w) || 40), 10, 160);
        ORBITAL_STATE.italic = Boolean(isItalic);
        api.pauseReel();
        applyVariation(ORBITAL_STATE.weight, ORBITAL_STATE.italic);
      }

      sliderEl.addEventListener('pointerdown', function () {
        ORBITAL_STATE.userEditedType = true;
        api.pauseReel();
      });

      sliderEl.addEventListener('input', function () {
        userSelectVariation(Number(sliderEl.value), curItalic);
      });

      styleBtns[0].addEventListener('click', function () {
        userSelectVariation(curWeight, false);
      });
      styleBtns[1].addEventListener('click', function () {
        userSelectVariation(curWeight, true);
      });

      function showFilteredNotice() {
        statusEl.textContent = 'Limited to proofed variable characters.';
        clearTimeout(warnTimer);
        warnTimer = setTimeout(function () {
          statusEl.textContent = '';
        }, 3200);
      }

      function syncSampleState() {
        var val = (epigraphEl.innerText || epigraphEl.textContent || '').replace(/\r\n?/g, '\n');
        ORBITAL_STATE.sample = val;
        resetBtn.hidden = val === EPIGRAPH;
      }

      function insertSanitizedText(rawStr) {
        var res = cleanSpecimenInput(rawStr);
        if (res.dropped) showFilteredNotice();
        if (!res.text) return;
        var sel = window.getSelection ? window.getSelection() : null;
        if (!sel || !sel.rangeCount || !epigraphEl.contains(sel.getRangeAt(0).commonAncestorContainer)) {
          epigraphEl.focus({ preventScroll: true });
          if (sel) sel.collapse(epigraphEl, epigraphEl.childNodes.length);
        }
        if (sel && sel.rangeCount) {
          var range = sel.getRangeAt(0);
          range.deleteContents();
          var node = document.createTextNode(res.text);
          range.insertNode(node);
          sel.collapse(node, node.length);
        } else {
          epigraphEl.textContent += res.text;
        }
        syncSampleState();
      }

      epigraphEl.addEventListener('beforeinput', function (e) {
        ORBITAL_STATE.userEditedType = true;
        api.pauseReel();
        if (e.isComposing || !e.data || !e.cancelable) return;
        var check = cleanSpecimenInput(e.data);
        if (check.text === e.data && !check.dropped) return;
        e.preventDefault();
        insertSanitizedText(e.data);
      });

      epigraphEl.addEventListener('input', function (e) {
        if (e && e.isComposing) return;
        ORBITAL_STATE.userEditedType = true;
        api.pauseReel();
        var raw = epigraphEl.innerText || epigraphEl.textContent || '';
        var res = cleanSpecimenInput(raw);
        if (raw.replace(/\r\n?/g, '\n') !== res.text) {
          if (res.dropped) showFilteredNotice();
          epigraphEl.textContent = res.text;
          var sel = window.getSelection ? window.getSelection() : null;
          if (sel) {
            try { sel.collapse(epigraphEl, epigraphEl.childNodes.length); } catch (err) {}
          }
        }
        syncSampleState();
      });

      epigraphEl.addEventListener('compositionend', function () {
        var raw = epigraphEl.innerText || epigraphEl.textContent || '';
        var res = cleanSpecimenInput(raw);
        if (raw.replace(/\r\n?/g, '\n') !== res.text) {
          if (res.dropped) showFilteredNotice();
          epigraphEl.textContent = res.text;
        }
        syncSampleState();
      });

      epigraphEl.addEventListener('paste', function (e) {
        e.preventDefault();
        ORBITAL_STATE.userEditedType = true;
        api.pauseReel();
        var text = (e.clipboardData || window.clipboardData).getData('text/plain');
        insertSanitizedText(text);
      });

      epigraphEl.addEventListener('drop', function (e) {
        e.preventDefault();
        ORBITAL_STATE.userEditedType = true;
        api.pauseReel();
        var text = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
        insertSanitizedText(text);
      });

      epigraphEl.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') epigraphEl.blur();
        e.stopPropagation();
      });

      epigraphEl.textContent = ORBITAL_STATE.sample != null ? ORBITAL_STATE.sample : EPIGRAPH;
      resetBtn.hidden = epigraphEl.textContent === EPIGRAPH;

      resetBtn.addEventListener('click', function () {
        ORBITAL_STATE.userEditedType = true;
        api.pauseReel();
        epigraphEl.textContent = EPIGRAPH;
        epigraphEl.scrollTop = 0;
        statusEl.textContent = '';
        syncSampleState();
        epigraphEl.focus({ preventScroll: true });
      });

      applyVariation(
        ORBITAL_STATE.weight != null ? ORBITAL_STATE.weight : 40,
        ORBITAL_STATE.italic
      );

      function smoothCos(u) {
        return 0.5 * (1 - Math.cos(Math.PI * clamp(u, 0, 1)));
      }

      return {
        onReelTick: function (progress) {
          if (ORBITAL_STATE.userEditedType || api.isReducedMotion()) return;
          /* Sweep smoothly 40 -> 155 (Roman), switch to Italic preserving 155 -> 15 -> 45 */
          var w = 40 +
            115 * smoothCos((progress - 0.06) / 0.36) -
            140 * smoothCos((progress - 0.52) / 0.34) +
            30 * smoothCos((progress - 0.88) / 0.12);
          applyVariation(w, progress >= 0.48);
        },
        onLeave: function () {
          clearTimeout(warnTimer);
        }
      };
    }
  };

  /* ------------------------------------------------------------------------
     Slide 14 — Issue Zero Selected Spreads (Pure #000000 Card in Both Themes)
     ------------------------------------------------------------------------ */
  var slide14 = {
    num: 14,
    id: 'spreads',
    chapterId: 'orbital-studies',
    chapterTitle: 'Orbital Studies',
    title: 'Selected spreads',
    reelMs: 7000,
    render: function (stageEl, api) {
      var wrap = document.createElement('div');
      wrap.className = 'dw-orb-stage';
      wrap.innerHTML =
        '<div class="dw-card dw-orb-spreads">' +
          '<img src="assets/orbital/selected-spreads.webp" width="2600" height="1270" ' +
            'alt="Six selected spreads from Orbital Studies Issue Zero arranged in two rows, showing editorial typography, botanical illustrations, and landscapes.">' +
        '</div>';
      stageEl.appendChild(wrap);
      api.attachCardTilt(wrap.querySelector('.dw-card'), { maxDeg: 4.0 });

      /* Preload Slide 15 bookmark textures */
      var b1 = new Image(); b1.src = 'assets/orbital/bookmark-front.webp';
      var b2 = new Image(); b2.src = 'assets/orbital/bookmark-back.webp';
      return {};
    }
  };

  /* ------------------------------------------------------------------------
     Slide 15 — Two-Sided 3D Printed Bookmark (Horizontal-Axis Flip)
     ------------------------------------------------------------------------ */
  var slide15 = {
    num: 15,
    id: 'bookmark',
    chapterId: 'orbital-studies',
    chapterTitle: 'Orbital Studies',
    title: 'Bookmark',
    reelMs: 11000,
    render: function (stageEl, api) {
      return mountOrbitalVolume(stageEl, api, false);
    }
  };

  /* ------------------------------------------------------------------------
     Slide 16 — Issue Zero Launch Party Poster (Single-Sided Card + Subtle Tilt)
     ------------------------------------------------------------------------ */
  var slide16 = {
    num: 16,
    id: 'launch',
    chapterId: 'orbital-studies',
    chapterTitle: 'Orbital Studies',
    title: 'Issue 0 launch party',
    reelMs: 6500,
    render: function (stageEl, api) {
      var wrap = document.createElement('div');
      wrap.className = 'dw-orb-stage';
      wrap.innerHTML =
        '<div class="dw-card dw-orb-poster">' +
          '<img src="assets/orbital/launch-poster.webp" width="1176" height="1816" ' +
            'alt="Orbital Studies Issue Zero Launch Party poster in lavender lettering and yellow scientific illustrations.">' +
        '</div>';
      stageEl.appendChild(wrap);
      api.attachCardTilt(wrap.querySelector('.dw-card'), { maxDeg: 5.0 });
      return {};
    }
  };

  var batch = [slide11, slide12, slide13, slide14, slide15, slide16];
  if (typeof window.registerWorkSlides === 'function') {
    window.registerWorkSlides(batch);
  } else {
    window.DW_SLIDES = window.DW_SLIDES || [];
    window.DW_SLIDES.push.apply(window.DW_SLIDES, batch);
  }
})();
