/* ==========================================================================
   Desmond Wong Portfolio — Typographic Bookend Slides (01 Intro & 17 Closing)
   Display Scale & Two-Tone Hierarchy + 3rd-Person Copy + Contact Row
   ========================================================================== */
(function () {
  'use strict';

  function icon(name, size) {
    return typeof window.dwIcon === 'function' ? window.dwIcon(name, size) : '';
  }

  /* Slide 01 — Opening Introduction */
  var slide01 = {
    num: 1,
    id: 'intro',
    chapterId: 'intro',
    chapterTitle: 'Selected work',
    title: 'Selected work',
    reelMs: 5500,
    render: function (stageEl) {
      stageEl.innerHTML =
        '<section class="dw-bookend dw-bookend--intro" aria-label="Introduction">' +
          '<h1 class="dw-bookend-heading">' +
            'Desmond Wong <span class="dw-bookend-rest">designs visual identity systems, custom typefaces, and publications. He&nbsp;also builds design tools and workflows for creative teams.</span>' +
          '</h1>' +
        '</section>';
      return {};
    }
  };

  /* Slide 17 — Closing Capabilities, Contact & Quick Jumps */
  var slide17 = {
    num: 17,
    id: 'contact',
    chapterId: 'closing',
    chapterTitle: 'Contact',
    title: 'Contact',
    reelMs: 6500,
    render: function (stageEl, api) {
      var resumeHref = (typeof window.DW_RESUME_HREF === 'string' && window.DW_RESUME_HREF.trim())
        ? window.DW_RESUME_HREF.trim()
        : 'assets/desmondwong-resume.pdf';

      var resumeControlHtml =
        '<a class="dw-contact-item" href="' + resumeHref + '" download="desmondwong-resume.pdf" data-resume-link="ready">' +
          '<span>Résumé</span>' + icon('download', 17) +
        '</a>';

      stageEl.innerHTML =
        '<section class="dw-bookend dw-bookend--outro" aria-label="Capabilities and contact">' +
          '<h1 class="dw-bookend-heading">' +
            'Desmond Wong <span class="dw-bookend-rest">works with agencies and in-house creative teams on visual identity, art direction, and information design. He&nbsp;develops custom typefaces, design tools, and AI-assisted workflows for prototyping and image production.</span>' +
          '</h1>' +
          '<div class="dw-contact-links">' +
            '<a class="dw-contact-item" href="mailto:desmond@authentic.website">' +
              '<span>desmond@authentic.website</span>' +
              icon('mail', 17) +
            '</a>' +
            resumeControlHtml +
            '<a class="dw-contact-item" href="https://www.linkedin.com/in/desmondhwong/" target="_blank" rel="noopener noreferrer">' +
              '<span>LinkedIn</span>' +
              icon('arrow-up-right', 17) +
            '</a>' +
          '</div>' +
          '<footer class="dw-outro-footer" data-controls aria-label="Replay and project navigation">' +
            '<button type="button" data-outro-replay>Replay</button>' +
            '<button type="button" data-outro-jump="2">Tangerine</button>' +
            '<button type="button" data-outro-jump="7">One Project</button>' +
            '<button type="button" data-outro-jump="9">Design workflows</button>' +
            '<button type="button" data-outro-jump="11">Orbital Studies</button>' +
          '</footer>' +
        '</section>';

      var root = stageEl.querySelector('.dw-bookend--outro');

      if (root) {
        root.addEventListener('click', function (e) {
          var replayBtn = e.target.closest && e.target.closest('[data-outro-replay]');
          if (replayBtn) {
            e.preventDefault();
            if (api && typeof api.replayToStartPaused === 'function') {
              api.replayToStartPaused();
            }
            return;
          }
          var jumpBtn = e.target.closest && e.target.closest('[data-outro-jump]');
          if (jumpBtn) {
            e.preventDefault();
            var target = Number(jumpBtn.getAttribute('data-outro-jump'));
            if (api && typeof api.goToSlide === 'function') {
              api.goToSlide(target);
            }
          }
        });
      }

      return {};
    }
  };

  if (typeof window.registerWorkSlides === 'function') {
    window.registerWorkSlides([slide01, slide17]);
  } else {
    window.DW_SLIDES = window.DW_SLIDES || [];
    window.DW_SLIDES.push(slide01, slide17);
  }
})();
