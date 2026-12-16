/* ==========================================================================
   Chapter 02 — One Project (Slides 07–08)
   Slide 07: 3 Covers -> 3x3 Single-Page Grid -> Reader (Show/Hide layout + panels-top-left)
   Slide 08: One Project Color Palette System + 5 Verified Multi-Report Live Charts
   ========================================================================== */
(function () {
  'use strict';

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  /* ------------------------------------------------------------------------
     Slide 07 — Report Reader (3 Ordered Covers x 9 Single Portrait Pages)
     ------------------------------------------------------------------------ */
  var REPORTS = [
    {
      id: 'participatory',
      title: 'Who Decides Where Money Goes?',
      coverSrc: 'assets/oneproject/participatory-cover.png',
      pages: [
        'Table of contents', 'Participatory funding outcomes', 'Economic democracy statement',
        'Introduction and pull quote', 'Key models and benefits', 'People Powered case study',
        'Lived experience statement', 'Seed Commons case study', 'Literature review summary'
      ]
    },
    {
      id: 'solidarity',
      title: 'Solidarity, Not Charity',
      coverSrc: 'assets/oneproject/solidarity-cover.png',
      pages: [
        'Table of contents', 'Transformative grantmaking introduction', 'Community expertise statement',
        'Six key learnings', 'The Chorus Foundation', 'Move power as well as money',
        'General Service Foundation', 'Use an integrated capital approach', 'The Kataly Foundation'
      ]
    },
    {
      id: 'horizon',
      title: 'Ceding Power, Seeding Effective Grantmaking',
      coverSrc: 'assets/oneproject/horizon-cover.png',
      pages: [
        'Table of contents', 'Introduction and baseline sidebar', 'Participatory ecosystem overview',
        'Horizon Fund five-stage process', 'Field-determined goals', 'Looking to the Horizon',
        'Participation and decision rubric', 'Funded areas and results', 'Ecosystem confluence statement'
      ]
    }
  ];

  function buildGuidesSvg() {
    var cols = '';
    for (var i = 0; i < 8; i++) {
      cols += '<rect x="' + (43.5 + i * 67.5).toFixed(1) + '" y="43.5" width="52.5" height="705"/>';
    }
    return (
      '<svg viewBox="0 0 612 792" id="dw-report-layout" class="dw-op-guides" aria-hidden="true" hidden>' +
        '<defs><pattern id="dw-op-base" patternUnits="userSpaceOnUse" y="43.5" width="612" height="5">' +
          '<path d="M0 .3H612" stroke="#006b9b" stroke-width=".6" opacity=".48"/>' +
        '</pattern></defs>' +
        '<g fill="#0089c1" fill-opacity=".09" stroke="#006b9b" stroke-width=".6">' + cols + '</g>' +
        '<path d="M43.5 43.5h525v705h-525Z" fill="url(#dw-op-base)"/>' +
      '</svg>'
    );
  }

  var slide07 = {
    num: 7,
    id: 'one-project',
    chapterId: 'one-project',
    chapterTitle: 'One Project',
    title: 'Research reports',
    reelMs: 8500,
    render: function (stageEl, api) {
      function pageSrc(bookIdx, pageIdx1to9) {
        var num = pageIdx1to9 < 10 ? ('0' + pageIdx1to9) : String(pageIdx1to9);
        return 'assets/oneproject/' + REPORTS[bookIdx].id + '-p' + num + '.png';
      }

      var host = document.createElement('div');
      host.style.height = '100%';
      host.innerHTML =
        '<div class="dw-op-covers-stage">' +
          '<div class="dw-op-covers" role="group" aria-label="One Project reports">' +
            REPORTS.map(function (rep, idx) {
              return (
                '<button type="button" class="dw-op-paper dw-op-cover-btn" data-cover-idx="' + idx + '" aria-label="Open ' + rep.title + '">' +
                  '<img src="' + rep.coverSrc + '" width="1224" height="1584" alt="' + rep.title + '">' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>' +
        '<section class="dw-op-gallery" data-no-deck-swipe data-no-deck-scroll hidden>' +
          '<div class="dw-op-tools dw-card-ui" data-controls>' +
            '<button type="button" class="dw-op-back-covers">' + api.icon('arrow-left', 15) + '<span>Back to covers</span></button>' +
            '<button type="button" class="dw-op-back-grid">' + api.icon('grid-3x3', 15) + '<span>Back to grid</span></button>' +
            '<button type="button" class="dw-op-layout-toggle" aria-controls="dw-report-layout" aria-pressed="false">' + api.icon('panels-top-left', 15) + '<span data-layout-label>Show layout</span></button>' +
          '</div>' +
          '<div class="dw-op-samples"></div>' +
          '<div class="dw-op-reader" tabindex="-1" hidden>' +
            '<div class="dw-op-page"><img width="1700" height="2200" alt="">' + buildGuidesSvg() + '</div>' +
            '<button type="button" class="dw-op-step dw-op-prev dw-card-ui" data-controls aria-label="Previous page">' + api.icon('chevron-left', 26) + '</button>' +
            '<button type="button" class="dw-op-step dw-op-next dw-card-ui" data-controls aria-label="Next page">' + api.icon('chevron-right', 26) + '</button>' +
          '</div>' +
        '</section>';

      stageEl.appendChild(host);

      var coversStage = host.querySelector('.dw-op-covers-stage');
      var coversRow = host.querySelector('.dw-op-covers');
      var gallery = host.querySelector('.dw-op-gallery');
      var samplesGrid = host.querySelector('.dw-op-samples');
      var reader = host.querySelector('.dw-op-reader');
      var pageImg = host.querySelector('.dw-op-page img');
      var guidesEl = host.querySelector('.dw-op-guides');

      var btnBackCovers = host.querySelector('.dw-op-back-covers');
      var btnBackGrid = host.querySelector('.dw-op-back-grid');
      var btnLayout = host.querySelector('.dw-op-layout-toggle');
      var layoutLabelEl = host.querySelector('[data-layout-label]');
      var btnPrev = host.querySelector('.dw-op-prev');
      var btnNext = host.querySelector('.dw-op-next');

      var activeBook = 0;
      var activePage = 0;
      var viewState = 'covers'; /* 'covers' | 'grid' | 'page' */
      var layoutShown = false;
      var guided = true;

      function attachPaperTilt(paper) {
        api.attachCardTilt(paper, { maxDeg: 3.5 });
      }
      coversRow.querySelectorAll('button').forEach(attachPaperTilt);
      attachPaperTilt(pageImg.parentElement);

      function setLayoutOverlay(visible) {
        layoutShown = Boolean(visible);
        // SVG elements do not reflect the HTML hidden property.
        guidesEl.toggleAttribute('hidden', !layoutShown);
        btnLayout.setAttribute('aria-pressed', layoutShown ? 'true' : 'false');
        layoutLabelEl.textContent = layoutShown ? 'Hide layout' : 'Show layout';
      }

      function setView(nextView, focusEl) {
        viewState = nextView;
        coversStage.hidden = nextView !== 'covers';
        gallery.hidden = nextView === 'covers';
        samplesGrid.hidden = nextView !== 'grid';
        reader.hidden = nextView !== 'page';
        btnBackGrid.hidden = nextView !== 'page';
        btnLayout.hidden = nextView !== 'page';
        api.setOverlayActive(nextView !== 'covers');
        stageEl.scrollTop = 0;
        if (!guided && focusEl && typeof focusEl.focus === 'function') {
          try { focusEl.focus({ preventScroll: true }); } catch (e) {}
        }
      }

      function openBookGrid(bookIdx) {
        activeBook = bookIdx;
        var rep = REPORTS[bookIdx];
        gallery.setAttribute('aria-label', rep.title);
        samplesGrid.innerHTML = rep.pages.map(function (pTitle, j) {
          return (
            '<button type="button" class="dw-op-paper dw-op-thumb-btn" data-sample-idx="' + j + '" aria-label="Open ' + pTitle + '">' +
              '<img src="' + pageSrc(bookIdx, j + 1) + '" width="850" height="1100" alt="' + pTitle + '">' +
            '</button>'
          );
        }).join('');
        samplesGrid.querySelectorAll('button').forEach(attachPaperTilt);
        setLayoutOverlay(false);
        setView('grid', btnBackCovers);
      }

      function openSinglePage(pageIdx) {
        var rep = REPORTS[activeBook];
        if (pageIdx < 0 || pageIdx >= rep.pages.length) return;
        activePage = pageIdx;
        pageImg.src = pageSrc(activeBook, pageIdx + 1);
        pageImg.alt = rep.title + ' — ' + rep.pages[pageIdx];
        btnPrev.disabled = pageIdx === 0;
        btnNext.disabled = pageIdx === rep.pages.length - 1;
        setView('page', reader);
        if (!guided) api.announce(rep.pages[pageIdx]);
      }

      function stepUpLevel() {
        if (viewState === 'page') {
          setView('grid', samplesGrid.children[activePage]);
        } else {
          setView('covers', coversRow.children[activeBook]);
        }
      }

      host.addEventListener('click', function (e) {
        var coverBtn = e.target.closest('[data-cover-idx]');
        if (coverBtn) {
          guided = false;
          api.pauseReel();
          openBookGrid(Number(coverBtn.getAttribute('data-cover-idx')));
          return;
        }
        var sampleBtn = e.target.closest('[data-sample-idx]');
        if (sampleBtn) {
          guided = false;
          api.pauseReel();
          openSinglePage(Number(sampleBtn.getAttribute('data-sample-idx')));
          return;
        }
        if (e.target.closest('.dw-op-back-covers')) {
          guided = false;
          api.pauseReel();
          setView('covers', coversRow.children[activeBook]);
          return;
        }
        if (e.target.closest('.dw-op-back-grid')) {
          guided = false;
          api.pauseReel();
          stepUpLevel();
          return;
        }
        if (e.target.closest('.dw-op-layout-toggle')) {
          guided = false;
          api.pauseReel();
          setLayoutOverlay(!layoutShown);
          return;
        }
        if (e.target.closest('.dw-op-prev')) {
          guided = false;
          api.pauseReel();
          openSinglePage(activePage - 1);
          return;
        }
        if (e.target.closest('.dw-op-next')) {
          guided = false;
          api.pauseReel();
          openSinglePage(activePage + 1);
        }
      });

      function onReaderKeys(e) {
        if (viewState === 'covers' || e.ctrlKey || e.altKey || e.metaKey) return;
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        e.stopPropagation();
        guided = false;
        api.pauseReel();
        var step = e.key === 'ArrowRight' ? 1 : -1;
        if (viewState === 'page') {
          openSinglePage(activePage + step);
        } else {
          var kids = Array.prototype.slice.call(samplesGrid.children);
          var cur = kids.indexOf(document.activeElement);
          var next = kids[cur === -1 ? 0 : cur + step];
          if (next) next.focus();
        }
      }

      document.addEventListener('keydown', onReaderKeys, true);

      return {
        onReelTick: function (progress) {
          if (!guided) return;
          if (progress >= 0.36 && viewState === 'covers') openBookGrid(1);
          // Printed page 12 of Solidarity, Not Charity is the sixth selected page.
          if (progress >= 0.72 && viewState === 'grid') openSinglePage(5);
        },
        onEscape: function () {
          if (viewState === 'covers') return false;
          guided = false;
          api.pauseReel();
          stepUpLevel();
          return true;
        },
        onLeave: function () {
          document.removeEventListener('keydown', onReaderKeys, true);
        }
      };
    }
  };

  /* ------------------------------------------------------------------------
     Slide 08 — One Project Color Palette System + 5 Multi-Report Live Charts
     ------------------------------------------------------------------------ */
  /* 6 Rich Multi-Tone Sense System Palettes */
  var PALETTES = [
    { name: 'Orange & Teal',   a: '#DB862A', b: '#387582', c: '#E8B961', d: '#31606E', tint: '#FDF8ED' },
    { name: 'Teal & Ochre',    a: '#387582', b: '#DB862A', c: '#4D96A3', d: '#F0D497', tint: '#EFF7F9' },
    { name: 'Cobalt & Amber',  a: '#4444CC', b: '#F2B705', c: '#7D84E1', d: '#387582', tint: '#EEF1FC' },
    { name: 'Amber & Deep Teal', a: '#F2B705', b: '#31606E', c: '#DB862A', d: '#81BCC8', tint: '#FEFCE8' },
    { name: 'Plum & Cobalt',   a: '#A1649F', b: '#4444CC', c: '#C598C3', d: '#387582', tint: '#FAF7FA' },
    { name: 'Horizon Red',     a: '#86312A', b: '#387582', c: '#DB862A', d: '#E2766D', tint: '#FCF3F2' }
  ];

  function fgOn(hex) {
    return ['#DB862A', '#E8B961', '#F0D497', '#F2B705', '#81BCC8', '#C598C3'].indexOf(hex) !== -1
      ? '#142426'
      : '#FFFFFF';
  }

  var CHART_SPECS = [
    {
      tab: 'Participation',
      report: 'Ceding Power, Seeding Effective Grantmaking · Horizon Fund',
      heading: 'Grantee participation against governance targets',
      excerpt: 'Grantees set funding goals, shaped the decision rubric, nominated committee members, and voted on final grant awards across the 29 invited organizations.',
      aria: 'Of 29 grantee organizations, 76% joined goal setting and nominations above the 70% goal, and 69% voted above the 51% threshold.'
    },
    {
      tab: 'Grant pool',
      report: 'Ceding Power, Seeding Effective Grantmaking · Horizon Fund',
      heading: 'Participatory pilot fund composition',
      excerpt: 'One Project seeded the pilot with $250,000. A partnership with the Libra Foundation added $150,000, bringing the democratically governed grant pool to $400,000.',
      aria: 'One Project contributed $250,000 (62.5%) and Libra Foundation contributed $150,000 (37.5%) to form the $400,000 total pool.'
    },
    {
      tab: 'Public services',
      report: 'Who Decides Where Money Goes? · Participatory Funding',
      heading: 'Water and sewage access under participatory budgeting',
      excerpt: 'In Porto Alegre, water and sewage access rose from 75% to 98% in nine years. A separate study found that Brazilian municipalities using participatory budgeting collected 34% more local taxes.',
      aria: 'Water and sewage access in Porto Alegre rose from 75% at baseline to 98% after nine years of participatory budgeting.'
    },
    {
      tab: 'Requests',
      report: 'Ceding Power, Seeding Effective Grantmaking · Horizon Fund',
      heading: 'Submitted funding requests and available funds',
      excerpt: 'Twenty-two proposals requested more than $1.65 million against $400,000 in the pilot pool. The peer committee reached consensus on funding for 11 organizations.',
      aria: '22 proposals requested more than $1.65 million compared with $400,000 available, with 11 organizations funded.'
    },
    {
      tab: 'Equity gap',
      report: 'Solidarity, Not Charity · Transformative Grantmaking',
      heading: 'Designated grantmaking vs. community population share',
      excerpt: 'Across 25 of the largest U.S. community foundations, only 1% of grantmaking was designated for Black communities, even though Black residents made up 15% of those 25 cities’ combined population.',
      aria: 'Across 25 large U.S. community foundations, 1% of grantmaking was designated for Black communities. Black residents made up 15% of the cities’ combined population.'
    }
  ];

  var OP_STATE = { palette: 0, chart: 0 };

  var slide08 = {
    num: 8,
    id: 'charts',
    chapterId: 'one-project',
    chapterTitle: 'One Project',
    title: 'Color system & charts',
    reelMs: 11500,
    render: function (stageEl, api) {
      var wrap = document.createElement('div');
      wrap.className = 'dw-op-exhibits';

      var cells100 = '';
      for (var c = 0; c < 100; c++) {
        cells100 += '<span class="dw-op-waffle-cell" data-cell-idx="' + c + '" style="--cell:' + c + '"></span>';
      }

      wrap.innerHTML =
        '<div class="dw-op-pair">' +
          /* Left Floating Card: One Project color palette system */
          '<aside class="dw-card dw-op-palette" data-controls aria-label="One Project color palette system">' +
            '<div class="dw-op-palette-head">' +
              '<h2>One Project color palette system</h2>' +
              '<p class="dw-op-palette-desc">Choose a color pairing from the identity guidelines to recolor all five charts.</p>' +
            '</div>' +
            '<div class="dw-op-scheme-list">' +
              PALETTES.map(function (p, idx) {
                return (
                  '<button type="button" class="dw-op-scheme-btn" data-palette-idx="' + idx + '" aria-label="' + p.name + '" aria-pressed="false">' +
                    '<span class="dw-op-scheme-top">' +
                      '<span>' + p.name + '</span>' +
                      '<span class="dw-scheme-check">' + api.icon('check', 14) + '</span>' +
                    '</span>' +
                    '<span class="dw-op-swatches" aria-hidden="true">' +
                      '<span style="background:' + p.a + '"></span>' +
                      '<span style="background:' + p.b + '"></span>' +
                      '<span style="background:' + p.c + '"></span>' +
                      '<span style="background:' + p.d + '"></span>' +
                      '<span style="background:' + p.tint + '"></span>' +
                    '</span>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
          '</aside>' +

          /* Right Floating Card: Locked-Height 5-Chart Report Exhibit (100% Roboto/Roboto Serif inside, SF Pro tabs) */
          '<section class="dw-card dw-op-exhibit">' +
            '<div class="dw-op-chart-stack">' +

              /* CHART 0: Participation Horizontal Bullet Bars + Plain Black Target Lines */
              '<article class="dw-op-graphic" data-chart-pane="0">' +
                '<header class="dw-op-report-head">' +
                  '<span class="dw-op-report-kicker">' + CHART_SPECS[0].report + '</span>' +
                  '<h2>' + CHART_SPECS[0].heading + '</h2>' +
                  '<p class="dw-op-report-excerpt">' + CHART_SPECS[0].excerpt + '</p>' +
                '</header>' +
                '<div class="dw-op-plot" role="img" aria-label="' + CHART_SPECS[0].aria + '">' +
                  '<div class="dw-op-bullets">' +
                    '<div class="dw-op-bullet-row">' +
                      '<div class="dw-op-bullet-meta">' +
                        '<span>Goal setting &amp; nominations</span>' +
                        '<span class="dw-op-bullet-sub"><span data-c0-count1>22</span> of 29 grantee organizations</span>' +
                      '</div>' +
                      '<div class="dw-op-bullet-track">' +
                        '<div class="dw-op-bullet-fill" data-c0-bar1 style="width:76%">' +
                          '<strong class="dw-op-big-num" data-c0-num1>76%</strong>' +
                        '</div>' +
                        '<div class="dw-op-target-line" data-c0-line1 style="left:70%"><span data-c0-tag1>70% goal</span></div>' +
                      '</div>' +
                    '</div>' +
                    '<div class="dw-op-bullet-row">' +
                      '<div class="dw-op-bullet-meta">' +
                        '<span>Proposal voting</span>' +
                        '<span class="dw-op-bullet-sub"><span data-c0-count2>20</span> of 29 grantee organizations</span>' +
                      '</div>' +
                      '<div class="dw-op-bullet-track">' +
                        '<div class="dw-op-bullet-fill is-secondary" data-c0-bar2 style="width:69%">' +
                          '<strong class="dw-op-big-num" data-c0-num2>69%</strong>' +
                        '</div>' +
                        '<div class="dw-op-target-line" data-c0-line2 style="left:51%"><span data-c0-tag2>51% threshold</span></div>' +
                      '</div>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
              '</article>' +

              /* CHART 1: SVG Pie / Donut Chart ($250K One Project 62.5% + $150K Libra Foundation 37.5%) */
              '<article class="dw-op-graphic" data-chart-pane="1" aria-hidden="true">' +
                '<header class="dw-op-report-head">' +
                  '<span class="dw-op-report-kicker">' + CHART_SPECS[1].report + '</span>' +
                  '<h2>' + CHART_SPECS[1].heading + '</h2>' +
                  '<p class="dw-op-report-excerpt">' + CHART_SPECS[1].excerpt + '</p>' +
                '</header>' +
                '<div class="dw-op-plot" role="img" aria-label="' + CHART_SPECS[1].aria + '">' +
                  '<div class="dw-op-pie-layout">' +
                    '<svg class="dw-op-pie-svg" viewBox="0 0 200 200" aria-hidden="true">' +
                      '<circle cx="100" cy="100" r="84" fill="var(--op-tint)" />' +
                      '<path data-c1-slice-a fill="var(--op-a)" />' +
                      '<path data-c1-slice-b fill="var(--op-b)" />' +
                      '<circle cx="100" cy="100" r="44" fill="#FFFFFF" />' +
                      '<circle cx="100" cy="100" r="39" fill="none" stroke="var(--op-c)" stroke-width="2.5" />' +
                      '<text x="100" y="97" text-anchor="middle" fill="#142426" font-family="Roboto, sans-serif" font-weight="700" font-size="19" data-c1-center>$400K</text>' +
                      '<text x="100" y="114" text-anchor="middle" fill="#5C686A" font-family="Roboto, sans-serif" font-size="10.5">Total pool</text>' +
                    '</svg>' +
                    '<div class="dw-op-pie-legend">' +
                      '<div class="dw-op-pie-total">Participatory grant pool<strong data-c1-total>$400,000</strong></div>' +
                      '<div class="dw-op-legend-item">' +
                        '<span class="dw-op-legend-dot" style="background:var(--op-a)"></span>' +
                        '<span>One Project initial seed (<span data-c1-pct-a>62.5%</span>)</span>' +
                        '<span class="dw-op-legend-val" data-c1-val-a>$250,000</span>' +
                      '</div>' +
                      '<div class="dw-op-legend-item">' +
                        '<span class="dw-op-legend-dot" style="background:var(--op-b)"></span>' +
                        '<span>Libra Foundation partnership (<span data-c1-pct-b>37.5%</span>)</span>' +
                        '<span class="dw-op-legend-val" data-c1-val-b>$150,000</span>' +
                      '</div>' +
                      '<div class="dw-op-legend-item">' +
                        '<span class="dw-op-legend-dot" style="background:var(--op-c)"></span>' +
                        '<span>Consensus peer awards</span>' +
                        '<span class="dw-op-legend-val"><span data-c1-funded>11</span> organizations funded</span>' +
                      '</div>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
              '</article>' +

              /* CHART 2: Vertical Bars + Two-Point Ascending Trend Line (Porto Alegre 75% -> 98% over 9 years) */
              '<article class="dw-op-graphic" data-chart-pane="2" aria-hidden="true">' +
                '<header class="dw-op-report-head">' +
                  '<span class="dw-op-report-kicker">' + CHART_SPECS[2].report + '</span>' +
                  '<h2>' + CHART_SPECS[2].heading + '</h2>' +
                  '<p class="dw-op-report-excerpt">' + CHART_SPECS[2].excerpt + '</p>' +
                '</header>' +
                '<div class="dw-op-plot" role="img" aria-label="' + CHART_SPECS[2].aria + '">' +
                  '<div class="dw-op-linechart-wrap">' +
                    '<svg class="dw-op-linechart-svg" viewBox="0 0 600 220" aria-hidden="true">' +
                      /* Neutral black baseline & 100% reference line */
                      '<line x1="56" y1="26" x2="554" y2="26" stroke="#E4E8E8" stroke-width="1" />' +
                      '<text x="46" y="30" text-anchor="end" fill="#5C686A" font-size="11">100%</text>' +
                      '<line x1="56" y1="106" x2="554" y2="106" stroke="#EDF0F0" stroke-width="1" />' +
                      '<text x="46" y="110" text-anchor="end" fill="#5C686A" font-size="11">50%</text>' +
                      '<line x1="56" y1="186" x2="554" y2="186" stroke="#142426" stroke-width="1.5" />' +
                      '<text x="46" y="190" text-anchor="end" fill="#142426" font-size="11">0%</text>' +
                      /* Unmarked intervening span tint band */
                      '<rect x="155" y="26" width="290" height="160" fill="var(--op-tint)" opacity="0.65" />' +
                      /* Endpoint vertical bars (Baseline 75% & Year 9 98%) */
                      '<rect data-c2-bar0 x="108" y="66" width="94" height="120" rx="2" fill="var(--op-c)" />' +
                      '<rect data-c2-bar1 x="398" y="29.2" width="94" height="156.8" rx="2" fill="var(--op-b)" opacity="0.24" />' +
                      '<rect data-c2-bar1-inner x="398" y="29.2" width="94" height="156.8" rx="2" fill="var(--op-a)" />' +
                      /* Ascending trend line & dynamic endpoint callouts */
                      '<line data-c2-line x1="155" y1="66" x2="445" y2="29.2" stroke="#142426" stroke-width="2.5" />' +
                      '<circle data-c2-dot0 cx="155" cy="66" r="5" fill="#FFFFFF" stroke="#142426" stroke-width="2.5" />' +
                      '<circle data-c2-dot1 cx="445" cy="29.2" r="5.5" fill="var(--op-a)" stroke="#142426" stroke-width="2.5" />' +
                      '<text data-c2-lbl0 x="155" y="54" text-anchor="middle" fill="#142426" font-weight="700" font-size="18">75%</text>' +
                      '<text data-c2-lbl1 x="445" y="18" text-anchor="middle" fill="#142426" font-weight="700" font-size="19">98%</text>' +
                      '<text x="155" y="210" text-anchor="middle" fill="#142426" font-weight="500" font-size="14">Baseline coverage</text>' +
                      '<text x="445" y="210" text-anchor="middle" fill="#142426" font-weight="500" font-size="14">After 9 years</text>' +
                      '<text x="300" y="139" text-anchor="middle" fill="#142426" font-weight="700" font-size="22" data-c2-delta>+23</text>' +
                      '<text x="300" y="159" text-anchor="middle" fill="#465456" font-size="14">percentage points</text>' +
                    '</svg>' +
                  '</div>' +
                '</div>' +
              '</article>' +

              /* CHART 3: Vertical Comparison Columns (More than $1.65M Requested vs $400K Available, 11 Organizations Funded) */
              '<article class="dw-op-graphic" data-chart-pane="3" aria-hidden="true">' +
                '<header class="dw-op-report-head">' +
                  '<span class="dw-op-report-kicker">' + CHART_SPECS[3].report + '</span>' +
                  '<h2>' + CHART_SPECS[3].heading + '</h2>' +
                  '<p class="dw-op-report-excerpt">' + CHART_SPECS[3].excerpt + '</p>' +
                '</header>' +
                '<div class="dw-op-plot" role="img" aria-label="' + CHART_SPECS[3].aria + '">' +
                  '<div class="dw-op-cols-wrap">' +
                    '<div class="dw-op-col-item">' +
                      '<div class="dw-op-col-bar-stage">' +
                        '<div class="dw-op-col-fill" data-c3-req-bar style="height:100%">' +
                          '<span style="font-size:12px;opacity:.9">More than</span>' +
                          '<strong class="dw-op-big-num" data-c3-req-num>$1.65M</strong>' +
                        '</div>' +
                      '</div>' +
                      '<div class="dw-op-col-caption">' +
                        '<strong>Requested</strong>' +
                        '<small><span data-c3-proposals>22</span> proposals submitted</small>' +
                      '</div>' +
                    '</div>' +
                    '<div class="dw-op-col-item">' +
                      '<div class="dw-op-col-bar-stage">' +
                        '<div class="dw-op-col-stack" data-c3-avail-bar style="height:24.24%">' +
                          '<div style="flex:3;background:var(--op-c)"></div>' +
                          '<div style="flex:5;background:var(--op-b)"></div>' +
                        '</div>' +
                        '<strong class="dw-op-big-num" data-c3-avail-num style="position:absolute;bottom:48px;left:14px;color:#142426">$400K</strong>' +
                      '</div>' +
                      '<div class="dw-op-col-caption">' +
                        '<strong>Available pool</strong>' +
                        '<small><span data-c3-funded>11</span> organizations funded</small>' +
                      '</div>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
              '</article>' +

              /* CHART 4: Paired 100-Cell Unit Grids (1% Grantmaking vs 15% City Population, Separate Denominators) */
              '<article class="dw-op-graphic" data-chart-pane="4" aria-hidden="true">' +
                '<header class="dw-op-report-head">' +
                  '<span class="dw-op-report-kicker">' + CHART_SPECS[4].report + '</span>' +
                  '<h2>' + CHART_SPECS[4].heading + '</h2>' +
                  '<p class="dw-op-report-excerpt">' + CHART_SPECS[4].excerpt + '</p>' +
                '</header>' +
                '<div class="dw-op-plot" role="img" aria-label="' + CHART_SPECS[4].aria + '">' +
                  '<div class="dw-op-waffle-pair">' +
                    '<div class="dw-op-waffle-card">' +
                      '<div class="dw-op-waffle-stat">' +
                        '<strong class="dw-op-big-num" data-c4-num-a>1%</strong>' +
                        '<span style="font-size:13.5px;font-weight:500">Designated grantmaking</span>' +
                      '</div>' +
                      '<div class="dw-op-waffle-grid" data-c4-grid-a>' + cells100 + '</div>' +
                      '<div class="dw-op-waffle-denom">Of all grant dollars from 25 large U.S. community foundations</div>' +
                    '</div>' +
                    '<div class="dw-op-waffle-card">' +
                      '<div class="dw-op-waffle-stat">' +
                        '<strong class="dw-op-big-num" data-c4-num-b>15%</strong>' +
                        '<span style="font-size:13.5px;font-weight:500">Black resident share</span>' +
                      '</div>' +
                      '<div class="dw-op-waffle-grid" data-c4-grid-b>' + cells100 + '</div>' +
                      '<div class="dw-op-waffle-denom">Of the combined population of those 25 U.S. cities</div>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
              '</article>' +

            '</div>' +

            /* Strictly SF Pro Chart Switcher Controls */
            '<div class="dw-op-tabs-bar dw-card-ui" data-controls>' +
              '<div class="dw-op-tabs" role="group" aria-label="Select chart">' +
                CHART_SPECS.map(function (c, i) {
                  return '<button type="button" data-chart-idx="' + i + '" aria-pressed="false">' + c.tab + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</section>' +
        '</div>';

      stageEl.appendChild(wrap);

      var paletteCard = wrap.querySelector('.dw-op-palette');
      var exhibitCard = wrap.querySelector('.dw-op-exhibit');
      api.attachCardTilt(paletteCard, { maxDeg: 3.5 });
      api.attachCardTilt(exhibitCard, { maxDeg: 3.5 });

      var schemeBtns = wrap.querySelectorAll('[data-palette-idx]');
      var tabBtns = wrap.querySelectorAll('[data-chart-idx]');
      var panes = wrap.querySelectorAll('[data-chart-pane]');

      var animRaf = 0;
      var unmounted = false;
      var demoStep = 0;
      if (api.isPlaying()) OP_STATE.chart = 0;

      /* Polar-to-SVG sector path helper for Pie/Donut animation */
      function describeArcSector(cx, cy, r, startDeg, endDeg) {
        var span = clamp(endDeg - startDeg, 0, 359.99);
        if (span <= 0.05) return '';
        var sRad = (startDeg - 90) * Math.PI / 180;
        var eRad = (startDeg + span - 90) * Math.PI / 180;
        var x1 = cx + r * Math.cos(sRad);
        var y1 = cy + r * Math.sin(sRad);
        var x2 = cx + r * Math.cos(eRad);
        var y2 = cy + r * Math.sin(eRad);
        var largeArc = span > 180 ? 1 : 0;
        return [
          'M', cx, cy,
          'L', x1.toFixed(2), y1.toFixed(2),
          'A', r, r, 0, largeArc, 1, x2.toFixed(2), y2.toFixed(2),
          'Z'
        ].join(' ');
      }

      function applyPaletteVars() {
        var p = PALETTES[OP_STATE.palette] || PALETTES[0];
        exhibitCard.style.setProperty('--op-a', p.a);
        exhibitCard.style.setProperty('--op-b', p.b);
        exhibitCard.style.setProperty('--op-c', p.c);
        exhibitCard.style.setProperty('--op-d', p.d);
        exhibitCard.style.setProperty('--op-tint', p.tint);
        exhibitCard.style.setProperty('--op-fg-a', fgOn(p.a));
        exhibitCard.style.setProperty('--op-fg-b', fgOn(p.b));

        for (var i = 0; i < schemeBtns.length; i++) {
          schemeBtns[i].setAttribute('aria-pressed', i === OP_STATE.palette ? 'true' : 'false');
        }
      }

      // The same eased position drives the geometry, markers and tabular figures.
      function renderChartFrame(chartIdx, t) {
        var k = t * t * (3 - 2 * t);
        panes[chartIdx].style.setProperty('--op-growth', k);

        if (chartIdx === 0) {
          var nominationsPct = 76 * k, nominationsGoal = 70 * k;
          var votingPct = 69 * k, votingThreshold = 51 * k;
          wrap.querySelector('[data-c0-bar1]').style.width = nominationsPct.toFixed(2) + '%';
          wrap.querySelector('[data-c0-num1]').textContent = Math.round(nominationsPct) + '%';
          wrap.querySelector('[data-c0-count1]').textContent = Math.round(22 * k);
          wrap.querySelector('[data-c0-line1]').style.left = nominationsGoal.toFixed(2) + '%';
          wrap.querySelector('[data-c0-tag1]').textContent = Math.round(nominationsGoal) + '% goal';

          wrap.querySelector('[data-c0-bar2]').style.width = votingPct.toFixed(2) + '%';
          wrap.querySelector('[data-c0-num2]').textContent = Math.round(votingPct) + '%';
          wrap.querySelector('[data-c0-count2]').textContent = Math.round(20 * k);
          wrap.querySelector('[data-c0-line2]').style.left = votingThreshold.toFixed(2) + '%';
          wrap.querySelector('[data-c0-tag2]').textContent = Math.round(votingThreshold) + '% threshold';
        } else if (chartIdx === 1) {
          var sweepTotal = 360 * k;
          var degA = 225 * k; /* 62.5% of 360 = 225 deg */
          wrap.querySelector('[data-c1-slice-a]').setAttribute('d', describeArcSector(100, 100, 84, 0, degA));
          wrap.querySelector('[data-c1-slice-b]').setAttribute('d', describeArcSector(100, 100, 84, degA, sweepTotal));
          var poolVal = Math.round(400 * k);
          var seed = Math.round(poolVal * .625);
          wrap.querySelector('[data-c1-center]').textContent = '$' + poolVal + 'K';
          wrap.querySelector('[data-c1-total]').textContent = '$' + (poolVal * 1000).toLocaleString('en-US');
          wrap.querySelector('[data-c1-val-a]').textContent = '$' + (seed * 1000).toLocaleString('en-US');
          wrap.querySelector('[data-c1-val-b]').textContent = '$' + ((poolVal - seed) * 1000).toLocaleString('en-US');
          wrap.querySelector('[data-c1-pct-a]').textContent = (62.5 * k).toFixed(1) + '%';
          wrap.querySelector('[data-c1-pct-b]').textContent = (37.5 * k).toFixed(1) + '%';
          wrap.querySelector('[data-c1-funded]').textContent = Math.round(11 * k);
        } else if (chartIdx === 2) {
          /* Baseline 186px = 0%, 26px = 100% (1.6px per %) */
          var p0 = 75 * k;
          var p1 = 98 * k;
          var h0 = p0 * 1.6;
          var h1 = p1 * 1.6;
          var y0 = 186 - h0;
          var y1 = 186 - h1;

          var bar0 = wrap.querySelector('[data-c2-bar0]');
          var bar1 = wrap.querySelector('[data-c2-bar1]');
          var bar1In = wrap.querySelector('[data-c2-bar1-inner]');
          bar0.setAttribute('y', y0.toFixed(1));
          bar0.setAttribute('height', h0.toFixed(1));
          bar1.setAttribute('y', y1.toFixed(1));
          bar1.setAttribute('height', h1.toFixed(1));
          bar1In.setAttribute('y', y1.toFixed(1));
          bar1In.setAttribute('height', h1.toFixed(1));

          var line = wrap.querySelector('[data-c2-line]');
          line.setAttribute('y1', y0.toFixed(1));
          line.setAttribute('y2', y1.toFixed(1));

          var d0 = wrap.querySelector('[data-c2-dot0]');
          var d1 = wrap.querySelector('[data-c2-dot1]');
          d0.setAttribute('cy', y0.toFixed(1));
          d1.setAttribute('cy', y1.toFixed(1));

          var l0 = wrap.querySelector('[data-c2-lbl0]');
          var l1 = wrap.querySelector('[data-c2-lbl1]');
          l0.setAttribute('y', (y0 - 11).toFixed(1));
          l0.textContent = Math.round(p0) + '%';
          l1.setAttribute('y', (y1 - 11).toFixed(1));
          l1.textContent = Math.round(p1) + '%';
          wrap.querySelector('[data-c2-delta]').textContent = '+' + Math.round(23 * k);
        } else if (chartIdx === 3) {
          var reqPct = 100 * k;
          var availPct = (400 / 1650) * 100 * k;
          wrap.querySelector('[data-c3-req-bar]').style.height = reqPct.toFixed(2) + '%';
          wrap.querySelector('[data-c3-req-num]').textContent = '$' + (1.65 * k).toFixed(2) + 'M';
          wrap.querySelector('[data-c3-avail-bar]').style.height = availPct.toFixed(2) + '%';
          var availNumEl = wrap.querySelector('[data-c3-avail-num]');
          availNumEl.textContent = '$' + Math.round(400 * k) + 'K';
          availNumEl.style.bottom = 'calc(' + availPct + '% + 8px)';
          wrap.querySelector('[data-c3-proposals]').textContent = Math.round(22 * k);
          wrap.querySelector('[data-c3-funded]').textContent = Math.round(11 * k);
        } else if (chartIdx === 4) {
          wrap.querySelector('[data-c4-num-a]').textContent = Math.round(k) + '%';
          wrap.querySelector('[data-c4-num-b]').textContent = Math.round(15 * k) + '%';
        }
      }

      function animateActiveChart() {
        cancelAnimationFrame(animRaf);
        var idx = OP_STATE.chart;
        if (api.isReducedMotion()) {
          renderChartFrame(idx, 1);
          return;
        }
        var t0 = performance.now();
        var dur = api.isPlaying() ? 1100 / Math.max(1, api.getSpeed()) : 1100;
        var step = function (now) {
          if (unmounted) return;
          var u = api.isReducedMotion() ? 1 : clamp((now - t0) / dur, 0, 1);
          renderChartFrame(idx, u);
          if (u < 1) {
            animRaf = requestAnimationFrame(step);
          } else {
            animRaf = 0;
          }
        };
        renderChartFrame(idx, 0);
        animRaf = requestAnimationFrame(step);
      }

      function syncActiveChart() {
        // Vary the amount of the selected tint between report graphics.
        exhibitCard.style.setProperty('--op-wash', [48, 88, 60, 96, 68][OP_STATE.chart] + '%');
        for (var i = 0; i < panes.length; i++) {
          var isCur = i === OP_STATE.chart;
          panes[i].setAttribute('aria-hidden', isCur ? 'false' : 'true');
          tabBtns[i].setAttribute('aria-pressed', isCur ? 'true' : 'false');
        }
        animateActiveChart();
      }

      wrap.addEventListener('click', function (e) {
        var palBtn = e.target.closest('[data-palette-idx]');
        if (palBtn) {
          api.pauseReel();
          var nextP = Number(palBtn.getAttribute('data-palette-idx'));
          if (OP_STATE.palette !== nextP) {
            OP_STATE.palette = nextP;
            applyPaletteVars();
          }
          return;
        }
        var cBtn = e.target.closest('[data-chart-idx]');
        if (cBtn) {
          api.pauseReel();
          var nextC = Number(cBtn.getAttribute('data-chart-idx'));
          if (OP_STATE.chart !== nextC) {
            OP_STATE.chart = nextC;
            syncActiveChart();
            api.announce(CHART_SPECS[nextC].heading + '. ' + CHART_SPECS[nextC].aria);
          }
        }
      });

      applyPaletteVars();
      syncActiveChart();

      return {
        onReelTick: function (progress) {
          var step = Math.min(CHART_SPECS.length - 1, Math.floor(progress * CHART_SPECS.length));
          if (step > demoStep) {
            OP_STATE.chart = (OP_STATE.chart + step - demoStep) % CHART_SPECS.length;
            demoStep = step;
            syncActiveChart();
          }
        },
        onLeave: function () {
          unmounted = true;
          cancelAnimationFrame(animRaf);
        }
      };
    }
  };

  var batch = [slide07, slide08];
  if (typeof window.registerWorkSlides === 'function') {
    window.registerWorkSlides(batch);
  } else {
    window.DW_SLIDES = window.DW_SLIDES || [];
    window.DW_SLIDES.push.apply(window.DW_SLIDES, batch);
  }
})();
