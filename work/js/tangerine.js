/* ==========================================================================
   Chapter 01 — Tangerine (Slides 02–06)
   ========================================================================== */
(function () {
  'use strict';

  var LOGO_HTML = '<img class="dw-tg-logo" src="assets/tangerine/tangerine-logotype.svg" alt="Tangerine" width="1644" height="348">';
  var ARROW_WHITE_HTML = '<img class="dw-tg-arrow" src="assets/tangerine/tangerine-arrow-white.svg" alt="" width="146" height="132">';

  var TANGERINE_STATE = {
    lead: 0,
    headline: 'Fuel your future, tax free.',
    cut: 0,
    glyph: null,
    screen: 0,
    french: false,
    transfer: false,
    yaw: -8,
    pitch: 5
  };

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function segHtml(label, choices) {
    return (
      '<div class="dw-seg" role="group" aria-label="' + label + '">' +
      choices.map(function (c) {
        return '<button type="button" aria-pressed="false">' + c + '</button>';
      }).join('') +
      '</div>'
    );
  }

  function pressSeg(buttons, activeIdx) {
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', i === activeIdx ? 'true' : 'false');
    }
  }

  /* ------------------------------------------------------------------------
     Slide 02 — Billboard
     ------------------------------------------------------------------------ */

  var slide02 = {
    num: 2,
    id: 'tangerine',
    chapterId: 'tangerine',
    chapterTitle: 'Tangerine',
    title: 'Billboard',
    reelMs: 5000,
    render: function (stageEl, api) {
      var wrap = document.createElement('div');
      wrap.className = 'dw-tg-stage';
      wrap.innerHTML =
        '<div class="dw-card dw-tg-plate dw-tg-billboard">' +
          '<img src="assets/tangerine/ooh-billboard.webp" alt="Tangerine out-of-home billboard: Fuel your future, tax free." width="2880" height="1620">' +
        '</div>';
      stageEl.appendChild(wrap);
      api.attachCardTilt(wrap.querySelector('.dw-card'));
      return {};
    }
  };

  /* ------------------------------------------------------------------------
     Slide 03 — Wordmark
     ------------------------------------------------------------------------ */

  var slide03 = {
    num: 3,
    id: 'wordmark',
    chapterId: 'tangerine',
    chapterTitle: 'Tangerine',
    title: 'Wordmark',
    reelMs: 4500,
    render: function (stageEl, api) {
      var wrap = document.createElement('div');
      wrap.className = 'dw-tg-stage';
      wrap.innerHTML =
        '<div class="dw-card dw-tg-plate dw-tg-wordmark">' +
          LOGO_HTML +
        '</div>';
      stageEl.appendChild(wrap);
      api.attachCardTilt(wrap.querySelector('.dw-card'));
      return {};
    }
  };

  /* ------------------------------------------------------------------------
     Slide 04 — Bilingual identity
     ------------------------------------------------------------------------ */
  var slide04 = {
    num: 4,
    id: 'bilingual',
    chapterId: 'tangerine',
    chapterTitle: 'Tangerine',
    title: 'Bilingual identity',
    reelMs: 6500,
    render: function (stageEl, api) {
      var wrap = document.createElement('div');
      wrap.className = 'dw-tg-stage';
      wrap.innerHTML =
        '<div class="dw-card dw-tg-plate dw-tg-bilingual">' +
          '<div class="dw-tg-orange-panel">' +
            ARROW_WHITE_HTML +
            '<div class="dw-tg-greeting"></div>' +
          '</div>' +
          '<div class="dw-tg-products"></div>' +
          segHtml('Language order', [
            '<span>English first</span><span title="English first">EN</span>',
            '<span>French first</span><span title="French first">FR</span>'
          ]) +
        '</div>';
      stageEl.appendChild(wrap);

      var card = wrap.querySelector('.dw-card');
      api.attachCardTilt(card);

      var pairs = [
        ['Savings', 'Épargne'],
        ['Chequing', 'Compte-chèques'],
        ['Investing', 'Investissements'],
        ['Credit Cards', 'Cartes de crédit']
      ];
      var buttons = card.querySelectorAll('.dw-seg button');
      var greeting = card.querySelector('.dw-tg-greeting');
      var products = card.querySelector('.dw-tg-products');
      var userTouched = false;
      var currentLead = -1;

      function applyLead(idx) {
        if (idx === currentLead) return;
        currentLead = idx;
        pressSeg(buttons, idx);
        greeting.lang = idx ? 'fr' : 'en';
        greeting.innerHTML = idx
          ? 'Bienvenue<br>Services bancaires<br>d’avant-garde'
          : 'Welcome<br>to Forward<br>Banking';
        products.innerHTML = pairs.map(function (row) {
          return (
            '<div>' +
              '<strong lang="' + (idx ? 'fr' : 'en') + '">' + row[idx] + '</strong>' +
              '<span lang="' + (idx ? 'en' : 'fr') + '">' + row[1 - idx] + '</span>' +
            '</div>'
          );
        }).join('');
      }

      for (var i = 0; i < buttons.length; i++) {
        (function (idx) {
          buttons[idx].addEventListener('click', function () {
            userTouched = true;
            api.pauseReel();
            TANGERINE_STATE.lead = idx;
            applyLead(idx);
          });
        })(i);
      }

      applyLead(TANGERINE_STATE.lead || 0);

      return {
        onReelTick: function (progress) {
          if (userTouched) return;
          applyLead(progress >= 0.5 ? 1 : 0);
        }
      };
    }
  };

  /* ------------------------------------------------------------------------
     Slide 05 — Fontdue-Style Typeface & Glyph Inspector
     ------------------------------------------------------------------------ */
  var CHARACTERS = Array.from(
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789' +
    'ÀÁÂÆÇÈÉÊËÌÍÎÏÑÒÓÔÙÚÛŒŸàáâæçèéêëìíîïñòóôùúûÿıœﬀﬁﬃ' +
    '.,:;!?…·•-–—_()[]{}\'"‘’“”«»‹›/\\|@#&*†‡¶§©®™$¢£¥€%°+=×÷±≈≠<>≤≥^~◊♢' +
    '¨¯´¸\x60ˆˇ˚˜'
  );
  var CUT_NAMES = ['Regular', 'Italic', 'Bold', 'Bold Italic', 'Headline'];

  var slide05 = {
    num: 5,
    id: 'typeface',
    chapterId: 'tangerine',
    chapterTitle: 'Tangerine',
    title: 'Type specimen',
    reelMs: 8500,
    render: function (stageEl, api) {
      var wrap = document.createElement('div');
      wrap.className = 'dw-tg-stage';
      wrap.innerHTML =
        '<div class="dw-card dw-tg-specimen" data-no-deck-swipe data-no-deck-scroll>' +
          '<div class="dw-tg-type dw-tg-headline-input" contenteditable="true" role="textbox" aria-label="Editable headline" spellcheck="false" data-no-tilt></div>' +
          segHtml('Typeface style', CUT_NAMES) +
          '<div class="dw-tg-browser">' +
            '<div class="dw-tg-large"><canvas class="dw-tg-type" role="img"></canvas></div>' +
            '<div class="dw-tg-cells" role="listbox" aria-label="Glyphs" data-no-tilt data-no-deck-scroll></div>' +
          '</div>' +
        '</div>';
      stageEl.appendChild(wrap);

      var panel = wrap.querySelector('.dw-tg-specimen');
      api.attachCardTilt(panel, { maxDeg: 3.5 });
      api.lockSwipe(panel);

      var buttons = panel.querySelectorAll('.dw-seg button');
      var headline = panel.querySelector('.dw-tg-headline-input');
      var grid = panel.querySelector('.dw-tg-cells');
      var canvas = panel.querySelector('canvas');
      var ctx = canvas.getContext('2d');

      var activeCut = -1;
      var activeGlyph = null;
      var glyphPinned = false;
      var drawRaf = 0;
      var destroyed = false;
      var userTouched = false;

      headline.textContent = TANGERINE_STATE.headline;
      headline.addEventListener('input', function () {
        userTouched = true;
        api.pauseReel();
        TANGERINE_STATE.headline = headline.innerText || headline.textContent || '';
      });
      headline.addEventListener('paste', function (e) {
        e.preventDefault();
        var text = (e.clipboardData || window.clipboardData).getData('text/plain');
        document.execCommand('insertText', false, text);
      });
      headline.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') headline.blur();
        e.stopPropagation();
      });

      function drawLargeGlyph() {
        if (destroyed || activeGlyph == null || !ctx) return;
        var css = window.getComputedStyle(canvas);
        var ratio = Math.min(3, window.devicePixelRatio || 1);
        var w = canvas.width = Math.max(1, Math.round((canvas.clientWidth || 260) * ratio));
        var h = canvas.height = Math.max(1, Math.round((canvas.clientHeight || 260) * ratio));
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.font = css.fontStyle + ' ' + css.fontWeight + ' 400px ' + css.fontFamily;
        ctx.fillStyle = css.color;
        var ch = CHARACTERS[activeGlyph];
        var m = ctx.measureText(ch);
        var inkW = Math.max(1, (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || m.width || 200));
        var inkH = Math.max(1, (m.actualBoundingBoxAscent || 260) + (m.actualBoundingBoxDescent || 60));
        var k = Math.min((w * 0.80) / inkW, (h * 0.82) / inkH, h / 350);
        ctx.translate(w / 2, h / 2);
        ctx.scale(k, k);
        ctx.fillText(ch, (m.actualBoundingBoxLeft || 0) - inkW / 2, (m.actualBoundingBoxAscent || 260) - inkH / 2);
      }

      function scheduleDraw() {
        cancelAnimationFrame(drawRaf);
        drawRaf = requestAnimationFrame(drawLargeGlyph);
      }

      var cells = CHARACTERS.map(function (ch, idx) {
        var el = document.createElement('div');
        el.setAttribute('role', 'option');
        el.setAttribute('aria-selected', 'false');
        el.className = 'dw-tg-type';
        el.textContent = ch;
        el.tabIndex = -1;
        grid.appendChild(el);
        el.addEventListener('pointermove', function (e) {
          if (!glyphPinned && e.pointerType === 'mouse' && !e.buttons && activeGlyph !== idx) {
            selectGlyph(idx, true, false);
          }
        });
        el.addEventListener('click', function () {
          glyphPinned = !glyphPinned || idx !== activeGlyph;
          selectGlyph(idx, true, false);
        });
        el.addEventListener('focus', function () {
          if (!glyphPinned) selectGlyph(idx, true, false);
        });
        return el;
      });

      function selectGlyph(idx, fromUser, reveal) {
        if (idx < 0 || idx >= cells.length) return;
        if (fromUser) {
          userTouched = true;
          api.pauseReel();
          TANGERINE_STATE.glyph = idx;
        }
        cells[idx].setAttribute('aria-selected', String(glyphPinned));
        if (idx === activeGlyph) return;
        if (activeGlyph != null && cells[activeGlyph]) {
          cells[activeGlyph].setAttribute('aria-selected', 'false');
          cells[activeGlyph].tabIndex = -1;
        }
        activeGlyph = idx;
        cells[idx].tabIndex = 0;
        if (reveal && cells[idx].scrollIntoView) {
          cells[idx].scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
        canvas.setAttribute('aria-label', 'Glyph ' + CHARACTERS[idx]);
        scheduleDraw();
      }

      grid.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          if (!e.repeat) e.target.click();
          return;
        }
        var cols = window.getComputedStyle(grid).gridTemplateColumns.split(' ').length || 17;
        var moveMap = {
          ArrowLeft: -1,
          ArrowRight: 1,
          ArrowUp: -cols,
          ArrowDown: cols,
          Home: -activeGlyph,
          End: cells.length - 1 - activeGlyph
        };
        if (!(e.key in moveMap)) return;
        e.preventDefault();
        e.stopPropagation();
        var nextIdx = clamp(activeGlyph + moveMap[e.key], 0, cells.length - 1);
        selectGlyph(nextIdx, true, true);
        cells[nextIdx].focus({ preventScroll: true });
      });

      function selectCut(idx) {
        if (activeCut === idx) return;
        activeCut = idx;
        panel.dataset.cut = String(idx);
        pressSeg(buttons, idx);
        if (document.fonts && document.fonts.load) {
          var css = window.getComputedStyle(canvas);
          document.fonts.load(css.fontStyle + ' ' + css.fontWeight + ' 400px ' + css.fontFamily, 'É')
            .then(scheduleDraw, scheduleDraw);
        }
        scheduleDraw();
      }

      for (var b = 0; b < buttons.length; b++) {
        (function (idx) {
          buttons[idx].addEventListener('click', function () {
            userTouched = true;
            api.pauseReel();
            TANGERINE_STATE.cut = idx;
            selectCut(idx);
          });
        })(b);
      }

      selectCut(TANGERINE_STATE.cut || 0);
      selectGlyph(TANGERINE_STATE.glyph != null ? TANGERINE_STATE.glyph : CHARACTERS.indexOf('g'), false, true);

      var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleDraw) : null;
      if (ro) ro.observe(canvas);

      return {
        onReelTick: function (progress) {
          if (userTouched) return;
          selectCut(Math.min(4, Math.floor(progress * 5)));
          var seq = 'gRÆfÉÇa3&S';
          var ch = seq[Math.min(seq.length - 1, Math.floor(progress * seq.length))];
          selectGlyph(CHARACTERS.indexOf(ch), false, false);
        },
        onThemeChange: scheduleDraw,
        onLeave: function () {
          destroyed = true;
          if (ro) ro.disconnect();
          cancelAnimationFrame(drawRaf);
        }
      };
    }
  };

  /* ------------------------------------------------------------------------
     Slide 06 — Mobile Banking & Smooth 3D Credit Card
     - Accounts: Undo transfer uses Lucide `undo-2`
     - Rates: Deposit slider animates smoothly upward on every screen entry
     - Credit card: Rotates very slowly counterclockwise (left edge toward viewer)
     ------------------------------------------------------------------------ */
  function buildPaymentCardHtml() {
    return (
      '<div class="dw-tg-orbit" data-no-deck-swipe data-no-tilt tabindex="0" role="group">' +
        '<div class="dw-tg-object" aria-hidden="true">' +
          '<div class="dw-tg-edge"></div>' +
          '<div class="dw-tg-edge"></div>' +
          '<div class="dw-tg-edge"></div>' +
          '<div class="dw-tg-edge"></div>' +
          '<div class="dw-tg-plastic dw-tg-front">' +
            '<svg viewBox="0 0 640 404" class="dw-tg-decoration">' +
              '<path d="M-30 124H368C446 124 486 188 442 254L308 456M670 296H146C92 296 68 342 114 370L210 426" fill="none" stroke="white" stroke-opacity=".48" stroke-width="1.5"/>' +
              '<g transform="translate(46 152)">' +
                '<defs><linearGradient id="dw-tg-chip" x1="0" y1="0" x2="1" y2="1">' +
                  '<stop stop-color="#fff9e5"/><stop offset=".39" stop-color="#d6bc90"/><stop offset=".59" stop-color="#f4e6c9"/><stop offset="1" stop-color="#b99a69"/>' +
                '</linearGradient></defs>' +
                '<rect width="76" height="58" rx="8" fill="url(#dw-tg-chip)"/>' +
                '<path d="M24 0V20L18 29L24 38V58M52 0V20L58 29L52 38V58M0 20H24M52 20H76M0 38H24M52 38H76M0 29H18M58 29H76" fill="none" stroke="#714c24" stroke-opacity=".52" stroke-width="1.2"/>' +
                '<path d="M94 22Q99 29 94 36M100 18Q108 29 100 40M107 14Q118 29 107 44M114 10Q128 29 114 48" stroke-width="3" stroke="white" fill="none" stroke-linecap="round"/>' +
              '</g>' +
            '</svg>' +
            LOGO_HTML +
            '<div class="dw-tg-product">Money-Back<small>WORLD</small></div>' +
          '</div>' +
          '<div class="dw-tg-plastic dw-tg-back"><div></div>' + LOGO_HTML + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  var slide06 = {
    num: 6,
    id: 'applications',
    chapterId: 'tangerine',
    chapterTitle: 'Tangerine',
    title: 'Digital banking',
    reelMs: 11000,
    render: function (stageEl, api) {
      var wrap = document.createElement('div');
      wrap.className = 'dw-tg-stage';
      wrap.innerHTML =
        '<div class="dw-card dw-tg-mobile" data-no-deck-swipe data-no-deck-scroll>' +
          '<div class="dw-tg-apphead">' + LOGO_HTML + segHtml('Language', ['English', 'Français']) + '</div>' +
          '<div class="dw-tg-screen" data-no-tilt></div>' +
          segHtml('Application', ['Accounts', 'Rates', 'Credit card']) +
        '</div>';
      stageEl.appendChild(wrap);

      var shell = wrap.querySelector('.dw-tg-mobile');
      api.attachCardTilt(shell, { maxDeg: 3.5 });
      api.lockSwipe(shell);
      var app = shell.querySelector('.dw-tg-screen');
      var segs = shell.querySelectorAll('.dw-seg');
      var langSeg = segs[0];
      var tabSeg = segs[1];

      var activePage = -1;
      var isFrench = TANGERINE_STATE.french;
      var unmounted = false;
      var startDeposit = 19500;
      var endDeposit = 26000;
      var deposit = endDeposit;
      var ratesElapsed = 0;
      var ratesRunning = false;
      var reelPage = -1;

      var ratesAnimRaf = 0;
      var cardAnimRaf = 0;

      function stopScreenAnimations() {
        cancelAnimationFrame(ratesAnimRaf);
        cancelAnimationFrame(cardAnimRaf);
        ratesAnimRaf = 0;
        cardAnimRaf = 0;
      }

      function txt(en, fr) { return isFrench ? fr : en; }

      function money(val) {
        var num = Math.abs(val).toLocaleString(txt('en-CA', 'fr-CA'), {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }).replace(/\u202f/g, '\u00a0');
        return (val < 0 ? '−' : '') + txt('$' + num, num + '\u00a0$');
      }

      function rowHtml(name, value) {
        return '<div class="dw-tg-entry"><span>' + name + '</span><span>' + value + '</span></div>';
      }

      /* Screen 0 — Accounts (Undo transfer switches to Lucide undo-2) */
      function mountAccounts() {
        var delta = TANGERINE_STATE.transfer ? 250 : 0;
        var iconName = TANGERINE_STATE.transfer ? 'undo-2' : 'arrow-up-right';
        app.innerHTML =
          '<div class="dw-tg-account">' +
            '<div>' + txt('Tax-Free Savings Account', 'Compte d’épargne libre d’impôt') + '</div>' +
            '<strong>' + money(24850 + delta) + '</strong>' +
            rowHtml(txt('Daily Chequing', 'Compte-chèques'), money(3412.80 - delta)) +
          '</div>' +
          '<button type="button" class="dw-tg-move">' +
            api.icon(iconName, 17) +
            '<span>' + (TANGERINE_STATE.transfer
              ? txt('Undo transfer', 'Annuler le virement')
              : txt('Move $250 to savings', 'Virer 250 $ à l’épargne')) + '</span>' +
          '</button>' +
          '<div class="dw-tg-section">' +
            '<h3>' + txt('Recent activity', 'Activité récente') + '</h3>' +
            rowHtml(txt('Payroll deposit', 'Dépôt de paie'), '+' + money(2640)) +
            (TANGERINE_STATE.transfer
              ? rowHtml(txt('Savings transfer', 'Virement à l’épargne'), money(-250))
              : rowHtml(txt('Automatic savings', 'Épargne automatique'), money(-400))) +
            rowHtml(txt('Cash back', 'Remise en argent'), '+' + money(48.60)) +
          '</div>';

        var moveBtn = app.querySelector('.dw-tg-move');
        moveBtn.addEventListener('click', function () {
          api.pauseReel();
          TANGERINE_STATE.transfer = !TANGERINE_STATE.transfer;
          mountAccounts();
          var refreshed = app.querySelector('.dw-tg-move');
          if (refreshed) refreshed.focus({ preventScroll: true });
          api.announce(app.querySelector('strong').textContent);
        });
      }

      /* Screen 1 — Every arrival starts the same demonstration. A language
         change preserves the current value and any animation in progress. */
      function mountRates(entering) {
        if (entering) {
          ratesElapsed = 0;
          ratesRunning = !api.isReducedMotion();
          deposit = ratesRunning ? startDeposit : endDeposit;
        }

        function calcInterest(bal, rate) { return money(bal * rate / 100); }

        app.innerHTML =
          '<div class="dw-tg-rates">' +
            '<div>' + txt('Example savings rates', 'Exemples de taux d’épargne') + '</div>' +
            '<strong>' + txt('4.75%', '4,75 %') + '</strong>' +
          '</div>' +
          '<div class="dw-tg-deposit">' +
            '<label for="dw-tg-amount">' + txt('Deposit', 'Dépôt') +
              '<output for="dw-tg-amount" aria-live="off"></output>' +
            '</label>' +
            '<input id="dw-tg-amount" data-no-tilt type="range" min="500" max="50000" step="500" value="' + deposit + '">' +
          '</div>' +
          '<div class="dw-tg-section">' +
            '<h3>' + txt('Simple interest in one year', 'Intérêt simple sur un an') + '</h3>' +
            rowHtml(txt('At 4.75%', 'À 4,75 %'), '') +
            rowHtml(txt('At 1.15%', 'À 1,15 %'), '') +
          '</div>';

        var slider = app.querySelector('input[type="range"]');
        var output = app.querySelector('output');
        var valueSpans = app.querySelectorAll('.dw-tg-entry span:last-child');

        function applyBalanceVisual(bal) {
          slider.value = Math.round(bal);
          deposit = slider.valueAsNumber;
          var formatted = money(deposit);
          output.value = formatted;
          slider.setAttribute('aria-valuetext', formatted);
          valueSpans[0].textContent = calcInterest(deposit, 4.75);
          valueSpans[1].textContent = calcInterest(deposit, 1.15);
        }

        function takeDepositControl() {
          cancelAnimationFrame(ratesAnimRaf);
          ratesAnimRaf = 0;
          ratesRunning = false;
          slider.step = '500';
          api.pauseReel();
          applyBalanceVisual(slider.valueAsNumber);
        }

        slider.addEventListener('pointerdown', takeDepositControl);
        slider.addEventListener('input', takeDepositControl);
        slider.addEventListener('keydown', function (e) {
          if (/^(Arrow|Home|End|Page)/.test(e.key)) takeDepositControl();
        });
        // Use fine steps for smooth motion. Manual adjustments stay in $500 increments.
        slider.step = ratesRunning ? '1' : '500';
        applyBalanceVisual(deposit);
        if (ratesRunning) {
          var lastTime = performance.now();
          var tickRates = function (now) {
            if (unmounted || activePage !== 1 || !ratesRunning) return;
            ratesElapsed += Math.max(0, now - lastTime) * (api.isPlaying() ? api.getSpeed() : 1);
            lastTime = now;
            var u = api.isReducedMotion() ? 1 : clamp((ratesElapsed - 200) / 2100, 0, 1);
            if (u < 1) {
              var next = Math.round(startDeposit + (endDeposit - startDeposit) * u * u * (3 - 2 * u));
              if (next !== deposit) applyBalanceVisual(next);
              ratesAnimRaf = requestAnimationFrame(tickRates);
            } else {
              ratesAnimRaf = 0;
              ratesRunning = false;
              slider.step = '500';
              applyBalanceVisual(endDeposit);
            }
          };
          ratesAnimRaf = requestAnimationFrame(tickRates);
        }
      }

      /* Screen 2 — Credit Card (Slow Counterclockwise Turntable Auto-Rotation!)
         Positive +yaw in CSS rotateY(+yaw) brings the left (-X) edge closer (+Z)
         to the viewer, matching a counterclockwise microwave-platter turntable. */
      function mountCreditCard(entering) {
        app.innerHTML =
          buildPaymentCardHtml() +
          '<div class="dw-tg-section">' +
            '<h3>' + txt('Transit and parking', 'Transport et stationnement') + '</h3>' +
            rowHtml(txt('Transit pass', 'Titre de transport'), money(120)) +
            rowHtml(txt('Parking', 'Stationnement'), money(18)) +
            rowHtml(txt('2% cash back', 'Remise de 2 %'), '+' + money(2.76)) +
          '</div>';

        var area = app.querySelector('.dw-tg-orbit');
        var cardObj = area.querySelector('.dw-tg-object');
        area.setAttribute('aria-label', txt(
          'Credit card. Drag or use arrow keys to rotate. Enter flips the card.',
          'Carte de crédit. Faites glisser ou utilisez les flèches pour pivoter.'
        ));

        var yaw = entering ? -8 : TANGERINE_STATE.yaw;
        var pitch = entering ? 5 : TANGERINE_STATE.pitch;
        var drag = null;
        var lastTs = 0;
        var CCW_DEG_PER_SEC = 12;

        function orient(y, p) {
          yaw = y;
          pitch = clamp(p, -70, 70);
          TANGERINE_STATE.yaw = yaw;
          TANGERINE_STATE.pitch = pitch;
          cardObj.style.transform = 'rotateX(' + pitch.toFixed(2) + 'deg) rotateY(' + yaw.toFixed(2) + 'deg)';
          var sx = Math.sin(yaw * Math.PI / 180);
          var sz = Math.sin(pitch * Math.PI / 180);
          cardObj.style.setProperty('--glint', (45 - sx * 92 + sz * 48).toFixed(1) + '%');
        }

        orient(yaw, pitch);

        area.addEventListener('pointerdown', function (e) {
          if (!e.isPrimary || (e.button != null && e.button !== 0)) return;
          api.pauseReel();
          drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: yaw, pitch: pitch };
          if (area.setPointerCapture) {
            try { area.setPointerCapture(e.pointerId); } catch (err) {}
          }
        });

        area.addEventListener('pointermove', function (e) {
          if (!drag || drag.id !== e.pointerId) return;
          var scale = 280 / Math.max(180, area.clientWidth || 300);
          orient(drag.yaw + (e.clientX - drag.x) * scale, drag.pitch - (e.clientY - drag.y) * scale);
        });

        function endDrag(e) {
          if (drag && (!e || drag.id === e.pointerId)) {
            drag = null;
            lastTs = 0;
          }
        }

        area.addEventListener('pointerup', endDrag);
        area.addEventListener('pointercancel', endDrag);
        area.addEventListener('lostpointercapture', endDrag);

        area.addEventListener('keydown', function (e) {
          if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'Enter', ' '].indexOf(e.key) === -1) return;
          e.preventDefault();
          e.stopPropagation();
          api.pauseReel();
          if (e.key === 'Home') orient(-8, 5);
          else if (e.key === 'Enter' || e.key === ' ') orient(yaw + 180, pitch);
          else {
            orient(
              yaw + (e.key === 'ArrowLeft' ? -15 : (e.key === 'ArrowRight' ? 15 : 0)),
              pitch + (e.key === 'ArrowUp' ? 10 : (e.key === 'ArrowDown' ? -10 : 0))
            );
          }
        });

        if (!api.isReducedMotion()) {
          var spinLoop = function (now) {
            if (unmounted || activePage !== 2 || api.isReducedMotion()) return;
            if (!drag) {
              var dt = lastTs ? clamp((now - lastTs) / 1000, 0, 0.1) : 0.016;
              orient(yaw + CCW_DEG_PER_SEC * dt * (api.isPlaying() ? api.getSpeed() : 1), pitch);
            }
            lastTs = now;
            cardAnimRaf = requestAnimationFrame(spinLoop);
          };
          cardAnimRaf = requestAnimationFrame(spinLoop);
        }
      }

      function renderScreen(pageIdx, fr) {
        var pageChanged = pageIdx !== activePage;
        if (!pageChanged && isFrench === fr) return;
        stopScreenAnimations();
        activePage = pageIdx;
        isFrench = fr;
        TANGERINE_STATE.screen = pageIdx;
        TANGERINE_STATE.french = fr;

        app.lang = tabSeg.lang = fr ? 'fr' : 'en';
        pressSeg(langSeg.querySelectorAll('button'), fr ? 1 : 0);
        var tabBtns = tabSeg.querySelectorAll('button');
        pressSeg(tabBtns, pageIdx);
        var tabLabels = txt(['Accounts', 'Rates', 'Credit card'], ['Comptes', 'Taux', 'Carte de crédit']);
        for (var i = 0; i < tabBtns.length; i++) tabBtns[i].textContent = tabLabels[i];

        if (pageIdx === 0) mountAccounts();
        else if (pageIdx === 1) mountRates(pageChanged);
        else mountCreditCard(pageChanged);

        app.scrollTop = 0;
        if (!api.isReducedMotion() && app.animate) {
          try { app.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 140 }); } catch (e) {}
        }
      }

      var langBtns = langSeg.querySelectorAll('button');
      for (var l = 0; l < langBtns.length; l++) {
        (function (isFr) {
          langBtns[isFr ? 1 : 0].addEventListener('click', function () {
            api.pauseReel();
            renderScreen(activePage, isFr);
          });
        })(Boolean(l));
      }

      var tabBtnsInit = tabSeg.querySelectorAll('button');
      for (var t = 0; t < tabBtnsInit.length; t++) {
        (function (pIdx) {
          tabBtnsInit[pIdx].addEventListener('click', function () {
            api.pauseReel();
            renderScreen(pIdx, isFrench);
          });
        })(t);
      }

      /* Swipe horizontal navigation across the 3 app screens */
      var swipeStart = null;
      app.addEventListener('pointerdown', function (e) {
        if (e.isPrimary && !e.button && !e.target.closest('.dw-tg-orbit, input, label, button')) {
          api.pauseReel();
          swipeStart = { id: e.pointerId, x: e.clientX, y: e.clientY };
          app.setPointerCapture(e.pointerId);
        }
      });
      app.addEventListener('pointerup', function (e) {
        if (!swipeStart || swipeStart.id !== e.pointerId) return;
        var dx = e.clientX - swipeStart.x;
        var dy = e.clientY - swipeStart.y;
        swipeStart = null;
        if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          var nextP = clamp(activePage - Math.sign(dx), 0, 2);
          renderScreen(nextP, isFrench);
        }
      });
      app.addEventListener('lostpointercapture', function (e) {
        if (swipeStart && swipeStart.id === e.pointerId) swipeStart = null;
      });

      if (api.isPlaying()) renderScreen(0, false);
      else renderScreen(TANGERINE_STATE.screen, TANGERINE_STATE.french);

      return {
        onReelTick: function (progress) {
          var targetP = progress < 0.32 ? 0 : (progress < 0.66 ? 1 : 2);
          if (reelPage === targetP) return;
          reelPage = targetP;
          renderScreen(targetP, targetP === 1);
        },
        onLeave: function () {
          unmounted = true;
          stopScreenAnimations();
        }
      };
    }
  };

  var batch = [slide02, slide03, slide04, slide05, slide06];
  if (typeof window.registerWorkSlides === 'function') {
    window.registerWorkSlides(batch);
  } else {
    window.DW_SLIDES = window.DW_SLIDES || [];
    window.DW_SLIDES.push.apply(window.DW_SLIDES, batch);
  }
})();
