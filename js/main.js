/* ==========================================================================
   ERICA Y. DABALOS — CONVERGED 3-AGENT STUDIO ENGINE (js/main.js)
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isFinePointer = window.matchMedia('(pointer: fine)').matches;

  var toastEl = document.getElementById('toast');
  var liveEl = document.getElementById('liveStatus');
  var toastTimer = null;

  function announce(msg) {
    if (liveEl) liveEl.textContent = msg;
  }

  function showToast(msg) {
    announce(msg);
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  /* Focus trap helper for accessible modals */
  function trapFocus(container, e) {
    if (e.key !== 'Tab') return;
    var focusable = container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])');
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ---------- 1. Preloader Compatibility ---------- */
  function initPreloader() {
    var preloader = document.getElementById('preloader');
    var bar = document.getElementById('preloaderBar');
    var count = document.getElementById('preloaderCount');
    if (bar) bar.style.transform = 'scaleX(1)';
    if (count) count.textContent = '100%';
    if (preloader) preloader.classList.add('is-done');
  }

  /* ---------- 2. Mobile Navigation Drawer ---------- */
  function initMobileMenu() {
    var menuBtn = document.getElementById('menuBtn');
    var mobileMenu = document.getElementById('mobileMenu');
    if (!menuBtn || !mobileMenu) return;

    function setOpen(open) {
      menuBtn.classList.toggle('is-open', open);
      mobileMenu.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.classList.toggle('is-locked', open);
      if (open) {
        var firstLink = mobileMenu.querySelector('a');
        if (firstLink) firstLink.focus();
      } else {
        menuBtn.focus();
      }
    }

    menuBtn.addEventListener('click', function () {
      setOpen(!mobileMenu.classList.contains('is-open'));
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });

    document.addEventListener('keydown', function (e) {
      if (!mobileMenu.classList.contains('is-open')) return;
      if (e.key === 'Escape') setOpen(false);
      else trapFocus(mobileMenu, e);
    });
  }

  /* ---------- 3. Calm Role Cycling ---------- */
  function initTypewriter() {
    var el = document.getElementById('typed');
    if (!el || prefersReducedMotion) return;

    var roles = [
      'Quality Assurance',
      'UI/UX Architecture',
      'Full-Stack Development',
      'Systems Documentation'
    ];
    var roleIndex = 0;

    setInterval(function () {
      roleIndex = (roleIndex + 1) % roles.length;
      el.textContent = roles[roleIndex];
    }, 3400);
  }

  /* ---------- 4. 4-World Theme Switcher + Circular Ink-Wash Transition ---------- */
  var auraModes = [
    { key: 'ember', label: 'Ember', theme: 'dark', logo: 'assets/logo-ember.svg' },
    { key: 'parchment', label: 'Parchment', theme: 'light', logo: 'assets/logo-parchment.svg' },
    { key: 'matcha', label: 'Matcha', theme: 'dark', logo: 'assets/logo-matcha.svg' },
    { key: 'cobalt', label: 'Cobalt', theme: 'light', logo: 'assets/logo-cobalt.svg' }
  ];
  var auraIndex = 0;

  (function syncInitialAccent() {
    var savedKey = document.documentElement.getAttribute('data-accent') || 'ember';
    for (var i = 0; i < auraModes.length; i++) {
      if (auraModes[i].key === savedKey) {
        auraIndex = i;
        break;
      }
    }
  })();

  function setPortraitAura(idx, silentInit, originEvent) {
    var stage = document.getElementById('portrait');
    var paletteLabel = document.getElementById('paletteActiveName');
    var dockLabel = document.getElementById('dockThemeLabel');

    auraIndex = ((idx % auraModes.length) + auraModes.length) % auraModes.length;
    var mode = auraModes[auraIndex];

    if (originEvent && typeof originEvent.clientX === 'number') {
      document.documentElement.style.setProperty('--tx', originEvent.clientX + 'px');
      document.documentElement.style.setProperty('--ty', originEvent.clientY + 'px');
    } else {
      document.documentElement.style.setProperty('--tx', '50%');
      document.documentElement.style.setProperty('--ty', '92%');
    }

    function applyTheme() {
      document.documentElement.setAttribute('data-accent', mode.key);
      document.documentElement.setAttribute('data-theme', mode.theme);
      if (stage) stage.setAttribute('data-aura', mode.key);
      if (paletteLabel) paletteLabel.textContent = mode.label;
      if (dockLabel) dockLabel.textContent = mode.label;

      document.querySelectorAll('.aura-dot[data-set-aura]').forEach(function (dot) {
        var dotIdx = parseInt(dot.getAttribute('data-set-aura') || '0', 10);
        var active = dotIdx === auraIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      var favicon = document.getElementById('siteFavicon');
      if (favicon) favicon.href = mode.logo;
      var logoImg = document.getElementById('siteLogoImg');
      if (logoImg) logoImg.src = mode.logo;
    }

    if (!silentInit && !prefersReducedMotion && typeof document.startViewTransition === 'function') {
      document.startViewTransition(applyTheme);
    } else {
      applyTheme();
    }

    if (!silentInit) {
      showToast('Theme: ' + mode.label + ' (' + mode.theme + ')');
      try {
        localStorage.setItem('ed-accent', mode.key);
      } catch (err) {
        /* ignore storage errors */
      }
    }
  }

  function cyclePortraitAura(ev) {
    setPortraitAura(auraIndex + 1, false, ev);
  }

  /* ---------- 5. Global Discipline Lens Toggle (UI/UX | QA | Dev) ---------- */
  function setLens(lensKey, silent) {
    var valid = ['uiux', 'qa', 'dev'];
    var key = valid.indexOf(lensKey) !== -1 ? lensKey : 'uiux';
    document.documentElement.setAttribute('data-lens', key);

    document.querySelectorAll('.lens-btn[data-set-lens]').forEach(function (btn) {
      var active = btn.getAttribute('data-set-lens') === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });

    if (!silent) {
      var labels = { uiux: 'UI/UX Showcase', qa: 'QA Inspector Mode', dev: 'Dev Architecture Mode' };
      showToast('Lens: ' + labels[key]);
    }
  }

  function initPortraitAndLens() {
    var frame = document.getElementById('portraitFrame');
    setPortraitAura(auraIndex, true);
    setLens('uiux', true);

    if (frame) {
      frame.addEventListener('click', function (e) { cyclePortraitAura(e); });
    }

    document.querySelectorAll('.aura-dot[data-set-aura]').forEach(function (dot) {
      dot.addEventListener('click', function (e) {
        e.stopPropagation();
        var idx = parseInt(dot.getAttribute('data-set-aura') || '0', 10);
        setPortraitAura(idx, false, e);
      });
    });

    document.querySelectorAll('.lens-btn[data-set-lens]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setLens(btn.getAttribute('data-set-lens'), false);
      });
    });

    // Semantic Expertise Accordions
    document.querySelectorAll('.service-trigger').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        var panelId = btn.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        if (btn.parentElement) btn.parentElement.classList.toggle('is-expanded', !expanded);
        if (panel) panel.hidden = expanded;
      });
    });
  }

  /* ---------- 6. Interactive About Perspective Tabs ---------- */
  function initAboutTabs() {
    var tabs = document.querySelectorAll('[data-about-tab]');
    var panels = document.querySelectorAll('[data-about-panel]');
    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-about-tab');
        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panels.forEach(function (panel) {
          var match = panel.getAttribute('data-about-panel') === target;
          panel.hidden = !match;
          panel.classList.toggle('is-active', match);
        });
      });
    });
  }

  /* ---------- 7. Live Micro-Widgets, Inline QA Runner & Case-Study Modal ---------- */
  var qaSuites = {
    elementopia: [
      { name: 'Periodic tile state & atomic mass readout', ms: '12ms' },
      { name: 'Grade 9 quiz score persistence (Supabase)', ms: '24ms' },
      { name: 'WCAG AA contrast & keyboard focus audit', ms: '8ms' },
      { name: 'SRS requirement traceability matrix check', ms: '16ms' }
    ],
    trackademia: [
      { name: 'Pomodoro timer boundary & pause state', ms: '9ms' },
      { name: 'React Web <-> Kotlin Android REST sync', ms: '31ms' },
      { name: 'JWT expiration & invalid form recovery', ms: '18ms' }
    ],
    teknotes: [
      { name: 'PDF/PPT/DOC upload MIME validation', ms: '14ms' },
      { name: 'Bookmark toggle persistence & filter', ms: '11ms' },
      { name: 'Protected React Router session guards', ms: '15ms' }
    ],
    academeet: [
      { name: 'Concurrent advising slot conflict lock', ms: '19ms' },
      { name: 'Live queue #02 position update sync', ms: '13ms' },
      { name: 'Dual student/faculty role permissions', ms: '16ms' }
    ]
  };

  var caseStudies = {
    elementopia: {
      role: 'Capstone, UI/UX Designer and Lead Documentation',
      title: 'Elementopia: Gamified Chemistry Platform',
      live: 'https://elementopia-frontend.vercel.app/',
      repo: 'https://github.com/igoirshiy/Elementopia-Main',
      overview: '<p>An interactive, gamified Grade 9 chemistry learning platform designed to turn abstract periodic-table and bonding concepts into engaging visual quests.</p><ul><li>Honored with the <strong>Best Presenter Award at ICDTE 2026 in Okayama, Japan</strong>.</li><li>Crafted student-friendly UI layouts, progression dashboards, and interactive element cards in Figma and React.</li><li>Led complete system requirements organization and research manuscript preparation.</li></ul>',
      qa: '<p>Quality and UX validation focused on classroom usability and cross-browser responsiveness:</p><ul><li>Authored structured functional test scenarios covering student authentication, quiz scoring, and gamified progress persistence.</li><li>Verified UI contrast, clear feedback states, and intuitive navigation for Grade 9 learners.</li><li>Maintained requirement traceability between SRS specifications and Spring Boot / React endpoints.</li></ul>',
      arch: '<p>Decoupled full-stack cloud architecture:</p><ul><li><strong>Frontend:</strong> React SPA deployed on Vercel with modular gamified UI components.</li><li><strong>Backend:</strong> Java and Spring Boot RESTful services managing game state and student records.</li><li><strong>Database:</strong> Supabase and PostgreSQL relational schema with strict data integrity constraints.</li></ul>'
    },
    trackademia: {
      role: 'Solo Developer, Web, REST API and Native Android',
      title: 'Trackademia: Cross-Platform Study Suite',
      live: 'https://build-seven-neon.vercel.app',
      repo: 'https://github.com/ericadabalos/IT342-Dabalos-Trackademia',
      overview: '<p>A solo-engineered academic productivity ecosystem synchronizing tasks, study timers, and activity logs across Web and Android.</p><ul><li>Built both a responsive React web dashboard and a native Kotlin Android client.</li><li>Implemented priority task queues, a Pomodoro focus timer, and historical study analytics.</li></ul>',
      qa: '<p>End-to-end multi-client verification across browser and Android emulator targets:</p><ul><li>Validated data consistency and state synchronization between the React web client and Kotlin Android app.</li><li>Tested timer boundary states, invalid form inputs, token expiration, and API error recovery.</li></ul>',
      arch: '<p>Unified REST backend serving two native/web frontends:</p><ul><li><strong>Web and Mobile:</strong> React SPA plus Native Kotlin Android (Android Studio).</li><li><strong>API and Storage:</strong> Spring Boot (Java, Maven) backed by PostgreSQL.</li></ul>'
    },
    teknotes: {
      role: 'Team Project, Digital Learning Platform',
      title: 'TekNotes: Peer Course Note Repository',
      live: 'https://teknotes-web.vercel.app',
      repo: 'https://github.com/Melessa-mooh/TekNotes',
      overview: '<p>Centralized academic resource hub enabling university students to share, search, and bookmark verified course notes and study decks.</p><ul><li>Supports multi-format academic uploads (PDF, PPT, DOC), keyword filtering, bookmarks, and study groups.</li><li>Engineered protected authentication flows and dashboard views with React Router.</li></ul>',
      qa: '<p>Focused on file-handling reliability and authenticated session flows:</p><ul><li>Verified upload file-type validation, search query edge cases, and bookmark toggle persistence.</li><li>Checked role and session route protection across authenticated and guest states.</li></ul>',
      arch: '<p>Relational web application stack:</p><ul><li><strong>Frontend:</strong> React and React Router dashboard architecture.</li><li><strong>Backend and DB:</strong> Java Spring Boot REST API and MySQL relational database.</li></ul>'
    },
    academeet: {
      role: 'Academic Project, Campus Consultation Tracker',
      title: 'Academeet: Faculty Availability and Virtual Queue',
      live: 'https://academeet-web.vercel.app',
      repo: 'https://github.com/lVIN15/CSIT327-G3-ACADEMEET',
      overview: '<p>Web-based faculty availability and advising queue tracker built for CIT-University students and professors.</p><ul><li>Eliminates hallway guesswork by surfacing real-time professor schedules and status indicators.</li><li>Organizes consultation booking requests and virtual queue ordering.</li></ul>',
      qa: '<p>Workflow verification across dual student and faculty roles:</p><ul><li>Tested concurrent booking conflicts, schedule slot boundaries, and live queue status transitions.</li><li>Refined UI clarity so students can confirm professor availability at a glance.</li></ul>',
      arch: '<p>Server-driven Python web stack:</p><ul><li><strong>Framework:</strong> Django (Python) with responsive HTML5 and CSS3 templates.</li><li><strong>Cloud Data:</strong> Supabase and PostgreSQL persistence.</li></ul>'
    }
  };

  function initProjectWidgetsAndModal() {
    var elemReadout = document.getElementById('elemReadout');
    var elemBigSym = document.getElementById('elemBigSym');
    var elemSub = document.getElementById('elemSub');
    var elemTiles = document.querySelectorAll('.mock-tile[data-elem]');
    elemTiles.forEach(function (tile) {
      tile.addEventListener('click', function () {
        elemTiles.forEach(function (t) { t.classList.remove('mock-tile--active'); });
        tile.classList.add('mock-tile--active');
        if (elemReadout) elemReadout.textContent = tile.getAttribute('data-elem') || 'Elementopia';
        if (elemBigSym) elemBigSym.textContent = tile.getAttribute('data-sym') || 'He';
        if (elemSub) elemSub.textContent = tile.getAttribute('data-sub') || '';
      });
    });

    var timerBtn = document.getElementById('mockTimerBtn');
    if (timerBtn) {
      var seconds = 25 * 60;
      var intervalId = null;
      timerBtn.addEventListener('click', function () {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
          timerBtn.classList.remove('is-running');
        } else {
          timerBtn.classList.add('is-running');
          intervalId = setInterval(function () {
            seconds = seconds > 0 ? seconds - 1 : 25 * 60;
            var m = String(Math.floor(seconds / 60)).padStart(2, '0');
            var s = String(seconds % 60).padStart(2, '0');
            timerBtn.textContent = m + ':' + s;
          }, 1000);
        }
      });
    }

    document.querySelectorAll('[data-bookmark-toggle]').forEach(function (docBtn) {
      docBtn.addEventListener('click', function () {
        var active = docBtn.classList.toggle('is-bookmarked');
        docBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    });

    var queueBtn = document.getElementById('mockQueueBtn');
    if (queueBtn) {
      var joined = false;
      queueBtn.addEventListener('click', function () {
        joined = !joined;
        queueBtn.classList.toggle('is-joined', joined);
        queueBtn.textContent = joined ? 'Slot #02 reserved' : 'Join Queue #02';
      });
    }

    // 1-Click Inline QA Suite Runner
    document.querySelectorAll('[data-run-qa]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-run-qa');
        var drawer = document.getElementById('qa-' + key);
        var tests = qaSuites[key];
        if (!drawer || !tests) return;

        var list = drawer.querySelector('[data-qa-list]');
        var summary = drawer.querySelector('[data-qa-summary]');
        drawer.hidden = false;
        if (list) list.innerHTML = '';
        if (summary) summary.textContent = 'Running...';

        tests.forEach(function (test, i) {
          var delay = prefersReducedMotion ? 0 : i * 160;
          setTimeout(function () {
            if (!list) return;
            var li = document.createElement('li');
            li.innerHTML = '<span><span class="qa-pass-tag">PASS</span> ' + test.name + '</span><span>' + test.ms + '</span>';
            list.appendChild(li);
            if (i === tests.length - 1 && summary) {
              summary.textContent = tests.length + '/' + tests.length + ' passed';
              announce(key + ' QA suite: ' + tests.length + ' of ' + tests.length + ' assertions passed.');
            }
          }, delay);
        });
      });
    });

    // Focus-trapped Case Study Modal
    var modal = document.getElementById('caseModal');
    var roleEl = document.getElementById('caseRole');
    var titleEl = document.getElementById('caseTitle');
    var bodyEl = document.getElementById('caseBody');
    var liveEl = document.getElementById('caseLiveLink');
    var repoEl = document.getElementById('caseRepoLink');
    var closeBtn = document.getElementById('caseClose');
    var tabs = document.querySelectorAll('[data-case-tab]');
    if (!modal || !bodyEl) return;

    var currentProjectKey = 'elementopia';
    var currentTabKey = 'overview';
    var lastCaseTrigger = null;

    function renderCaseTab() {
      var data = caseStudies[currentProjectKey];
      if (!data) return;
      if (roleEl) roleEl.textContent = data.role;
      if (titleEl) titleEl.textContent = data.title;
      if (liveEl) liveEl.href = data.live;
      if (repoEl) repoEl.href = data.repo;
      bodyEl.innerHTML = data[currentTabKey] || data.overview;
      tabs.forEach(function (t) {
        var active = t.getAttribute('data-case-tab') === currentTabKey;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function openCase(key, trigger) {
      if (!caseStudies[key]) return;
      lastCaseTrigger = trigger || document.activeElement;
      currentProjectKey = key;
      currentTabKey = 'overview';
      renderCaseTab();
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      if (closeBtn) closeBtn.focus();
    }

    function closeCase() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (lastCaseTrigger && typeof lastCaseTrigger.focus === 'function') lastCaseTrigger.focus();
    }

    document.querySelectorAll('[data-open-case]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openCase(btn.getAttribute('data-open-case') || 'elementopia', btn);
      });
    });

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        currentTabKey = tab.getAttribute('data-case-tab') || 'overview';
        renderCaseTab();
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeCase);
    modal.querySelectorAll('[data-case-close]').forEach(function (el) { el.addEventListener('click', closeCase); });
    document.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeCase();
      else trapFocus(modal, e);
    });
  }

  /* ---------- 8. Interactive Skill Workbench ---------- */
  function initSkillExplorer() {
    var chips = document.querySelectorAll('#skills .chip.is-interactive');
    var catEl = document.getElementById('skillInspectCat');
    var nameEl = document.getElementById('skillInspectName');
    var descEl = document.getElementById('skillInspectDesc');
    var projWrap = document.getElementById('skillInspectProjects');
    if (!chips.length || !nameEl) return;

    function selectChip(chip) {
      chips.forEach(function (c) {
        c.classList.remove('is-selected');
        c.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('is-selected');
      chip.setAttribute('aria-pressed', 'true');

      if (catEl) catEl.textContent = chip.getAttribute('data-cat') || 'Skill workbench';
      nameEl.textContent = chip.getAttribute('data-skill') || chip.textContent;
      if (descEl) descEl.textContent = chip.getAttribute('data-desc') || '';

      var meterFill = document.getElementById('skillMeterFill');
      if (meterFill) {
        var usedCount = (chip.getAttribute('data-used') || '').split(',').filter(Boolean).length;
        var ratio = Math.min(1, Math.max(0.68, 0.62 + usedCount * 0.1));
        meterFill.style.transform = 'scaleX(' + ratio.toFixed(2) + ')';
      }

      if (projWrap) {
        var used = (chip.getAttribute('data-used') || '').split(',').filter(Boolean);
        projWrap.innerHTML = '';
        used.forEach(function (item) {
          var pill = document.createElement('a');
          pill.href = '#projects';
          pill.className = 'inspector-pill';
          pill.textContent = item.trim();
          projWrap.appendChild(pill);
        });
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        selectChip(chip);
        announce('Inspecting skill: ' + (chip.getAttribute('data-skill') || chip.textContent));
      });
      chip.addEventListener('mouseenter', function () {
        if (isFinePointer) selectChip(chip);
      });
    });
  }

  /* ---------- 9. Contact Composer ---------- */
  function initContactComposer() {
    var topicBtns = document.querySelectorAll('.topic-chip[data-topic]');
    var preview = document.getElementById('composerPreview');
    var subjectEl = document.getElementById('composerSubject');
    var sendBtn = document.getElementById('composerSendBtn');
    if (!topicBtns.length || !preview || !sendBtn) return;

    var templates = {
      qa: {
        subject: 'QA Internship Opportunity - Erica Dabalos',
        body: 'Hi Erica, we reviewed your portfolio and would love to discuss a Quality Assurance Internship opportunity with our team.'
      },
      uiux: {
        subject: 'UI/UX and Product Design Inquiry - Erica Dabalos',
        body: 'Hi Erica, your Elementopia UI/UX work caught our attention and we would love to connect regarding a design role.'
      },
      collab: {
        subject: 'Project and Engineering Collaboration - Erica Dabalos',
        body: 'Hi Erica, we were impressed by your full-stack projects and ICDTE 2026 recognition and would love to collaborate.'
      }
    };

    topicBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-topic') || 'qa';
        var tpl = templates[key] || templates.qa;
        topicBtns.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        if (subjectEl) subjectEl.textContent = tpl.subject;
        preview.textContent = tpl.body;
        sendBtn.href = 'mailto:dabaloserica02@gmail.com?subject=' +
          encodeURIComponent(tpl.subject) + '&body=' + encodeURIComponent(tpl.body);
        announce('Updated email draft for ' + btn.textContent);
      });
    });

    // Interactive Journey Milestone Switcher
    var jNodes = document.querySelectorAll('.journey-node');
    var jTag = document.getElementById('jTag');
    var jDate = document.getElementById('jDate');
    var jLoc = document.getElementById('jLoc');
    var jTitle = document.getElementById('jTitle');
    var jText = document.getElementById('jText');
    if (jNodes.length && jTitle) {
      function selectJourney(node) {
        jNodes.forEach(function (n) {
          var active = n === node;
          n.classList.toggle('is-active', active);
          n.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (jTag) jTag.textContent = node.getAttribute('data-j-tag') || '';
        if (jDate) jDate.textContent = node.getAttribute('data-j-date') || '';
        if (jLoc) jLoc.textContent = node.getAttribute('data-j-loc') || '';
        jTitle.textContent = node.getAttribute('data-j-title') || '';
        if (jText) jText.textContent = node.getAttribute('data-j-text') || '';
      }
      jNodes.forEach(function (node) {
        node.addEventListener('click', function () { selectJourney(node); });
        node.addEventListener('mouseenter', function () { if (isFinePointer) selectJourney(node); });
      });
    }
  }

  /* ---------- 10. Command Palette (Ctrl + K) ---------- */
  function initCommandPalette() {
    var modal = document.getElementById('cmdModal');
    var trigger = document.getElementById('cmdTrigger');
    var input = document.getElementById('cmdInput');
    var items = document.querySelectorAll('#cmdList .cmd-item');
    if (!modal) return;
    var lastCmdTrigger = null;

    function openCmd() {
      lastCmdTrigger = document.activeElement;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      if (input) {
        input.value = '';
        filterItems('');
        setTimeout(function () { input.focus(); }, 30);
      }
    }

    function closeCmd() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (lastCmdTrigger && typeof lastCmdTrigger.focus === 'function') lastCmdTrigger.focus();
    }

    function filterItems(q) {
      var query = q.trim().toLowerCase();
      items.forEach(function (item) {
        item.hidden = !(!query || (item.textContent || '').toLowerCase().indexOf(query) !== -1);
      });
    }

    if (trigger) trigger.addEventListener('click', openCmd);
    if (input) input.addEventListener('input', function () { filterItems(input.value); });
    modal.querySelectorAll('[data-cmd-close]').forEach(function (el) { el.addEventListener('click', closeCmd); });

    items.forEach(function (item) {
      item.addEventListener('click', function () {
        var nav = item.getAttribute('data-cmd-nav');
        var action = item.getAttribute('data-cmd-action');
        var lens = item.getAttribute('data-cmd-lens');
        var url = item.getAttribute('data-cmd-url');
        closeCmd();

        if (nav) {
          var target = document.querySelector(nav);
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        } else if (action === 'aura') {
          cyclePortraitAura();
        } else if (lens) {
          setLens(lens, false);
        } else if (action === 'copy-email') {
          copyText('dabaloserica02@gmail.com');
        } else if (url) {
          window.open(url, '_blank', 'noopener');
        }
      });
    });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (modal.classList.contains('is-open')) closeCmd();
        else openCmd();
      } else if (modal.classList.contains('is-open')) {
        if (e.key === 'Escape') closeCmd();
        else trapFocus(modal, e);
      }
    });
  }

  /* ---------- 11. Scroll Progress & Active Chapter Spy ---------- */
  function initScrollEffects() {
    var progressBar = document.getElementById('scrollProgress');
    var backToTop = document.getElementById('backToTop');
    var navLinks = document.querySelectorAll('.nav-link');
    var sections = document.querySelectorAll('main section[id]');

    function onScroll() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      if (progressBar) progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';

      var currentId = '';
      sections.forEach(function (sec) {
        if (scrollTop >= sec.offsetTop - 180) currentId = sec.id;
      });
      navLinks.forEach(function (link) {
        var match = link.getAttribute('href') === '#' + currentId;
        link.classList.toggle('is-active', match);
        if (match) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ---------- 12. Tabbed Project Spotlight + Credential Master-Detail Exhibit ---------- */
  function initProjectsAndCredentials() {
    var projectTabs = Array.prototype.slice.call(document.querySelectorAll('#projectTabs .proj-tab'));
    var projectCards = Array.prototype.slice.call(document.querySelectorAll('#projectsGrid .project-card'));

    function selectProject(key) {
      projectTabs.forEach(function (tab) {
        var active = tab.getAttribute('data-proj-select') === key;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      projectCards.forEach(function (card) {
        var match = card.getAttribute('data-project-id') === key;
        card.hidden = !match;
        card.classList.toggle('is-active-proj', match);
      });
    }

    projectTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        selectProject(tab.getAttribute('data-proj-select') || 'elementopia');
      });
    });

    // Credentials: Custom Interactive Master-Detail Exhibit + Search + Filters + Lightbox
    var certStage = document.getElementById('certGrid');
    var certBar = document.querySelector('[data-filter-group="certs"]');
    var certSearch = document.getElementById('certSearch');
    var certEmpty = document.getElementById('certEmpty');
    var certResetBtn = document.getElementById('certResetBtn');
    var certCount = document.getElementById('certCount');
    var exhibitViewer = document.getElementById('certExhibitViewer');
    var exhibitImg = document.getElementById('exhibitImg');
    var exhibitTitle = document.getElementById('exhibitTitle');
    var exhibitDate = document.getElementById('exhibitDate');
    var exhibitIssuer = document.getElementById('exhibitIssuer');
    var exhibitFrame = document.getElementById('exhibitFrame');
    var exhibitFullscreenBtn = document.getElementById('exhibitFullscreenBtn');
    var fanPrev = document.getElementById('certFanPrev');
    var fanNext = document.getElementById('certFanNext');
    var allCards = Array.prototype.slice.call(document.querySelectorAll('#certGrid .cert-card'));

    var activeCertCategory = 'all';
    var selectedCard = allCards[0] || null;

    function getVisibleCards() {
      return allCards.filter(function (c) { return !c.classList.contains('is-hidden'); });
    }

    function selectExhibitCard(card) {
      if (!card) return;
      selectedCard = card;
      allCards.forEach(function (c) { c.classList.toggle('is-selected', c === card); });
      if (exhibitImg) {
        exhibitImg.src = card.getAttribute('data-img') || '';
        exhibitImg.alt = card.getAttribute('data-title') || 'Certificate';
      }
      if (exhibitTitle) exhibitTitle.textContent = card.getAttribute('data-title') || '';
      if (exhibitDate) exhibitDate.textContent = card.getAttribute('data-date') || '';
      if (exhibitIssuer) exhibitIssuer.textContent = card.getAttribute('data-issuer') || '';
    }

    function stepExhibit(delta) {
      var vis = getVisibleCards();
      if (!vis.length) return;
      var idx = vis.indexOf(selectedCard);
      if (idx === -1) idx = 0;
      var nextIdx = (idx + delta + vis.length) % vis.length;
      selectExhibitCard(vis[nextIdx]);
    }

    function applyCertFilters() {
      var query = certSearch ? certSearch.value.trim().toLowerCase() : '';
      var visibleCount = 0;

      allCards.forEach(function (card) {
        var cats = (card.getAttribute('data-category') || '').split(/\s+/);
        var hay = [
          card.getAttribute('data-title') || '',
          card.getAttribute('data-issuer') || '',
          card.getAttribute('data-date') || '',
          card.textContent || ''
        ].join(' ').toLowerCase();

        var matchCat = activeCertCategory === 'all' || cats.indexOf(activeCertCategory) !== -1;
        var matchQuery = !query || hay.indexOf(query) !== -1;
        var show = matchCat && matchQuery;

        card.classList.toggle('is-hidden', !show);
        if (show) visibleCount++;
      });

      if (certCount) certCount.textContent = 'Showing ' + visibleCount + ' of ' + allCards.length;
      if (certEmpty) certEmpty.hidden = visibleCount > 0;
      if (exhibitViewer) exhibitViewer.hidden = visibleCount === 0;
      if (certStage) certStage.hidden = visibleCount === 0;
      var resumeCta = document.getElementById('certResumeCta');
      if (resumeCta) resumeCta.hidden = visibleCount !== allCards.length;
      var vis = getVisibleCards();
      if (vis.length && vis.indexOf(selectedCard) === -1) {
        selectExhibitCard(vis[0]);
      }
      announce('Showing ' + visibleCount + ' of ' + allCards.length + ' credentials');
    }

    if (fanPrev) fanPrev.addEventListener('click', function () { stepExhibit(-1); });
    if (fanNext) fanNext.addEventListener('click', function () { stepExhibit(1); });

    if (certBar) {
      certBar.querySelectorAll('.filter-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          certBar.querySelectorAll('.filter-btn').forEach(function (b) {
            b.classList.remove('is-active');
            b.setAttribute('aria-selected', 'false');
          });
          btn.classList.add('is-active');
          btn.setAttribute('aria-selected', 'true');
          activeCertCategory = btn.getAttribute('data-filter') || 'all';
          applyCertFilters();
        });
      });
    }

    if (certSearch) certSearch.addEventListener('input', applyCertFilters);

    if (certResetBtn) {
      certResetBtn.addEventListener('click', function () {
        if (certSearch) certSearch.value = '';
        activeCertCategory = 'all';
        if (certBar) {
          certBar.querySelectorAll('.filter-btn').forEach(function (b) {
            var isAll = b.getAttribute('data-filter') === 'all';
            b.classList.toggle('is-active', isAll);
            b.setAttribute('aria-selected', isAll ? 'true' : 'false');
          });
        }
        applyCertFilters();
      });
    }

    if (selectedCard) selectExhibitCard(selectedCard);

    // Focus-Trapped Lightbox
    var lightbox = document.getElementById('lightbox');
    var lbImg = document.getElementById('lbImg');
    var lbTitle = document.getElementById('lbTitle');
    var lbMeta = document.getElementById('lbMeta');
    var lbCounter = document.getElementById('lbCounter');
    var lbPrev = document.getElementById('lbPrev');
    var lbNext = document.getElementById('lbNext');
    var lbClose = document.getElementById('lbClose');
    if (!lightbox || !allCards.length) return;

    var activeList = [];
    var currentIndex = 0;
    var lastFocused = null;

    function renderSlide() {
      var card = activeList[currentIndex];
      if (!card) return;
      if (lbImg) {
        lbImg.src = card.getAttribute('data-img') || '';
        lbImg.alt = card.getAttribute('data-title') || 'Certificate';
      }
      if (lbTitle) lbTitle.textContent = card.getAttribute('data-title') || 'Certificate';
      if (lbMeta) lbMeta.textContent = [card.getAttribute('data-issuer'), card.getAttribute('data-date')].filter(Boolean).join(', ');
      if (lbCounter) lbCounter.textContent = (currentIndex + 1) + ' / ' + activeList.length;
    }

    function openAt(card) {
      lastFocused = document.activeElement;
      activeList = getVisibleCards();
      if (!activeList.length) activeList = allCards;
      currentIndex = Math.max(0, activeList.indexOf(card));
      renderSlide();
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      if (lbClose) lbClose.focus();
    }

    function closeLb() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    function step(delta) {
      if (!activeList.length) return;
      currentIndex = (currentIndex + delta + activeList.length) % activeList.length;
      renderSlide();
    }

    if (exhibitFrame) exhibitFrame.addEventListener('click', function () { if (selectedCard) openAt(selectedCard); });
    if (exhibitFullscreenBtn) exhibitFullscreenBtn.addEventListener('click', function () { if (selectedCard) openAt(selectedCard); });

    allCards.forEach(function (card) {
      card.addEventListener('click', function () {
        if (card === selectedCard) openAt(card);
        else selectExhibitCard(card);
      });
      card.addEventListener('mouseenter', function () {
        if (isFinePointer) selectExhibitCard(card);
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectExhibitCard(card);
          openAt(card);
        }
      });
    });

    if (lbClose) lbClose.addEventListener('click', closeLb);
    if (lbPrev) lbPrev.addEventListener('click', function () { step(-1); });
    if (lbNext) lbNext.addEventListener('click', function () { step(1); });
    lightbox.querySelectorAll('[data-lb-close]').forEach(function (el) { el.addEventListener('click', closeLb); });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
      else trapFocus(lightbox, e);
    });
  }

  /* ---------- 13. Clipboard Copy & Footer Year ---------- */
  function copyText(text) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Copied ' + text + ' to clipboard');
      }).catch(function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Copied ' + text + ' to clipboard');
    } catch (err) {
      showToast('Email: ' + text);
    }
    document.body.removeChild(ta);
  }

  function initUtilities() {
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () { copyText(btn.getAttribute('data-copy') || ''); });
    });
  }

  /* ---------- 14. Tactile Pointer Interactions, Keyboard Shortcut & Reveals ---------- */
  function initTactileInteractions() {
    if (isFinePointer && !prefersReducedMotion) {
      document.querySelectorAll('[data-spotlight]').forEach(function (card) {
        card.addEventListener('mousemove', function (e) {
          var rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', (e.clientX - rect.left).toFixed(1) + 'px');
          card.style.setProperty('--my', (e.clientY - rect.top).toFixed(1) + 'px');
        }, { passive: true });
      });

      document.querySelectorAll('[data-tilt]').forEach(function (card) {
        var frameEl = card.querySelector('.portrait-frame');
        var lastRipple = 0;

        function spawnLightRipple(e) {
          if (!frameEl) return;
          var now = performance.now();
          if (now - lastRipple < 320) return;
          lastRipple = now;
          var rect = frameEl.getBoundingClientRect();
          var ripple = document.createElement('span');
          ripple.className = 'portrait-ripple';
          ripple.style.left = (e.clientX - rect.left).toFixed(1) + 'px';
          ripple.style.top = (e.clientY - rect.top).toFixed(1) + 'px';
          frameEl.appendChild(ripple);
          setTimeout(function () {
            if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
          }, 900);
        }

        if (frameEl) {
          frameEl.addEventListener('mouseenter', spawnLightRipple, { passive: true });
          frameEl.addEventListener('mousemove', function (e) {
            if (performance.now() - lastRipple > 650) spawnLightRipple(e);
          }, { passive: true });
        }

        card.addEventListener('mousemove', function (e) {
          var rect = card.getBoundingClientRect();
          var nx = (e.clientX - rect.left) / rect.width - 0.5;
          var ny = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = 'perspective(950px) rotateX(' + (-ny * 6).toFixed(2) + 'deg) rotateY(' + (nx * 6).toFixed(2) + 'deg)';
          card.style.setProperty('--px', ((nx + 0.5) * 100).toFixed(1) + '%');
          card.style.setProperty('--py', ((ny + 0.5) * 100).toFixed(1) + '%');
          card.style.setProperty('--bgx', (-nx * 14).toFixed(1) + 'px');
          card.style.setProperty('--bgy', (-ny * 14).toFixed(1) + 'px');
          card.style.setProperty('--fgx', (nx * 8).toFixed(1) + 'px');
          card.style.setProperty('--fgy', (ny * 8).toFixed(1) + 'px');
        }, { passive: true });
        card.addEventListener('mouseleave', function () {
          card.style.transform = '';
          card.style.setProperty('--bgx', '0px');
          card.style.setProperty('--bgy', '0px');
          card.style.setProperty('--fgx', '0px');
          card.style.setProperty('--fgy', '0px');
        });
      });

      document.querySelectorAll('[data-magnetic]').forEach(function (el) {
        el.addEventListener('mousemove', function (e) {
          var rect = el.getBoundingClientRect();
          var dx = (e.clientX - (rect.left + rect.width / 2)) * 0.1;
          var dy = (e.clientY - (rect.top + rect.height / 2)) * 0.1;
          el.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
        }, { passive: true });
        el.addEventListener('mouseleave', function () { el.style.transform = ''; });
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key.toLowerCase() === 't') cyclePortraitAura();
    });

    var revealEls = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      revealEls.forEach(function (el) { el.classList.add('is-revealed'); });
    } else {
      var revObs = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
      revealEls.forEach(function (el) { revObs.observe(el); });
    }

    var counters = document.querySelectorAll('[data-count]');
    if (!prefersReducedMotion && counters.length) {
      counters.forEach(function (el) {
        var target = parseInt(el.getAttribute('data-count') || '0', 10);
        var suffix = el.getAttribute('data-suffix') || '';
        var start = performance.now();
        function tick(now) {
          var t = Math.min(1, (now - start) / 800);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(eased * target) + suffix;
          if (t < 1) requestAnimationFrame(tick);
          else el.textContent = target + suffix;
        }
        requestAnimationFrame(tick);
      });
    }
  }

  /* ---------- Bootstrap ---------- */
  initPreloader();
  initMobileMenu();
  initTypewriter();
  initPortraitAndLens();
  initAboutTabs();
  initProjectWidgetsAndModal();
  initSkillExplorer();
  initContactComposer();
  initCommandPalette();
  initScrollEffects();
  initProjectsAndCredentials();
  initUtilities();
  initTactileInteractions();
})();
