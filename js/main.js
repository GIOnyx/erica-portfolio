/* ==========================================================================
   ERICA Y. DABALOS — INTERACTIVE PORTFOLIO ENGINE (js/main.js)
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* Clipboard Toast Helper (used strictly for Copy Email) */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  /* ---------- 1. Preloader ---------- */
  function initPreloader() {
    var preloader = document.getElementById('preloader');
    var bar = document.getElementById('preloaderBar');
    var count = document.getElementById('preloaderCount');
    if (!preloader) return;

    var progress = 0;
    var finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      if (bar) bar.style.width = '100%';
      if (count) count.textContent = '100%';
      setTimeout(function () {
        preloader.classList.add('is-done');
      }, 160);
    }

    if (prefersReducedMotion) {
      finish();
      return;
    }

    var timer = setInterval(function () {
      progress += Math.floor(Math.random() * 20) + 10;
      if (progress >= 100) {
        progress = 100;
        clearInterval(timer);
        finish();
      } else {
        if (bar) bar.style.width = progress + '%';
        if (count) count.textContent = progress + '%';
      }
    }, 50);

    setTimeout(function () {
      clearInterval(timer);
      finish();
    }, 1300);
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
    }

    menuBtn.addEventListener('click', function () {
      setOpen(!mobileMenu.classList.contains('is-open'));
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  /* ---------- 4. Interactive Hero Constellation Canvas (Mouse + Click Burst) ---------- */
  function initHeroCanvas() {
    var canvas = document.getElementById('heroCanvas');
    var hero = document.getElementById('hero');
    if (!canvas || !hero || prefersReducedMotion) return;

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var width = 0;
    var height = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var particles = [];
    var isHeroVisible = true;
    var pointer = { x: -9999, y: -9999 };

    function resize() {
      width = hero.clientWidth;
      height = hero.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = width < 768 ? 28 : 58;
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          r: Math.random() * 1.9 + 1,
          gold: i % 3 === 0
        });
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    hero.addEventListener('mousemove', function (e) {
      var rect = hero.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    }, { passive: true });

    hero.addEventListener('mouseleave', function () {
      pointer.x = -9999;
      pointer.y = -9999;
    });

    hero.addEventListener('click', function (e) {
      if (e.target.closest('a, button, [role="button"]')) return;
      var rect = hero.getBoundingClientRect();
      var cx = e.clientX - rect.left;
      var cy = e.clientY - rect.top;
      for (var k = 0; k < 5; k++) {
        particles.push({
          x: cx,
          y: cy,
          vx: (Math.random() - 0.5) * 1.6,
          vy: (Math.random() - 0.5) * 1.6,
          r: Math.random() * 2 + 1.2,
          gold: k % 2 === 0
        });
      }
      if (particles.length > 85) {
        particles.splice(0, 5);
      }
    });

    if ('IntersectionObserver' in window) {
      var heroObserver = new IntersectionObserver(function (entries) {
        isHeroVisible = entries[0].isIntersecting;
      }, { threshold: 0.05 });
      heroObserver.observe(hero);
    }

    function draw() {
      if (isHeroVisible) {
        ctx.clearRect(0, 0, width, height);
        var mode = auraModes[auraIndex] || auraModes[0];
        var primaryRgb = mode.heroDark1;
        var accentRgb = mode.heroDark2;
        var blueDot = 'rgba(' + primaryRgb + ', 0.66)';
        var goldDot = 'rgba(' + accentRgb + ', 0.8)';
        var maxDist = 138;

        for (var i = 0; i < particles.length; i++) {
          var p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;

          var dxP = pointer.x - p.x;
          var dyP = pointer.y - p.y;
          var distP = Math.sqrt(dxP * dxP + dyP * dyP);
          if (distP < 170 && distP > 0) {
            var alphaP = (1 - distP / 170) * 0.42;
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(' + (p.gold ? accentRgb : primaryRgb) + ', ' + alphaP.toFixed(3) + ')';
            ctx.lineWidth = 1.1;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.fillStyle = p.gold ? goldDot : blueDot;
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          for (var j = i + 1; j < particles.length; j++) {
            var q = particles[j];
            var dx = p.x - q.x;
            var dy = p.y - q.y;
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < maxDist) {
              var alpha = (1 - dist / maxDist) * 0.23;
              ctx.beginPath();
              ctx.strokeStyle = 'rgba(' + primaryRgb + ', ' + alpha.toFixed(3) + ')';
              ctx.lineWidth = 0.85;
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  /* ---------- 5. Typewriter Role Cycling ---------- */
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
    var charIndex = roles[0].length;
    var deleting = true;

    function tick() {
      var current = roles[roleIndex];
      if (deleting) {
        charIndex--;
        el.textContent = current.slice(0, charIndex);
        if (charIndex <= 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(tick, 260);
          return;
        }
        setTimeout(tick, 38);
      } else {
        charIndex++;
        el.textContent = current.slice(0, charIndex);
        if (charIndex >= current.length) {
          deleting = true;
          setTimeout(tick, 2100);
          return;
        }
        setTimeout(tick, 68);
      }
    }

    setTimeout(tick, 2000);
  }

  /* ---------- 6. Interactive Portrait & Site-Wide Palette Switcher ---------- */
  var auraModes = [
    {
      key: 'gold',
      rgb: '246, 199, 96',
      heroDark1: '104, 142, 255',
      heroDark2: '246, 199, 96'
    },
    {
      key: 'royal',
      rgb: '110, 148, 255',
      heroDark1: '94, 132, 255',
      heroDark2: '175, 202, 255'
    },
    {
      key: 'cobalt',
      rgb: '56, 189, 248',
      heroDark1: '56, 189, 248',
      heroDark2: '129, 140, 248'
    },
    {
      key: 'emerald',
      rgb: '52, 211, 153',
      heroDark1: '52, 211, 153',
      heroDark2: '94, 234, 212'
    }
  ];
  var auraIndex = 0;
  var spawnPortraitShockwave = null;

  (function syncInitialAccent() {
    var savedKey = document.documentElement.getAttribute('data-accent') || 'gold';
    for (var i = 0; i < auraModes.length; i++) {
      if (auraModes[i].key === savedKey) {
        auraIndex = i;
        break;
      }
    }
  })();

  function setPortraitAura(idx, silentInit) {
    var stage = document.getElementById('portrait');
    var frame = document.getElementById('portraitFrame');

    auraIndex = ((idx % auraModes.length) + auraModes.length) % auraModes.length;
    var mode = auraModes[auraIndex];

    // Apply chosen color palette across the ENTIRE website UI
    document.documentElement.setAttribute('data-accent', mode.key);
    if (stage) {
      stage.setAttribute('data-aura', mode.key);
      stage.querySelectorAll('.aura-dot[data-set-aura]').forEach(function (dot) {
        var dotIdx = parseInt(dot.getAttribute('data-set-aura') || '0', 10);
        dot.classList.toggle('is-active', dotIdx === auraIndex);
      });
    }

    if (!silentInit) {
      try {
        localStorage.setItem('ed-accent', mode.key);
      } catch (err) {
        /* ignore storage errors */
      }
      if (frame) {
        frame.classList.remove('is-pulsing');
        void frame.offsetWidth;
        frame.classList.add('is-pulsing');
      }
      if (typeof spawnPortraitShockwave === 'function') {
        spawnPortraitShockwave();
      }
    }
  }

  function cyclePortraitAura() {
    setPortraitAura(auraIndex + 1, false);
  }

  function initPortraitInteraction() {
    var stage = document.getElementById('portrait');
    var frame = document.getElementById('portraitFrame');
    var pCanvas = document.getElementById('portraitCanvas');
    if (!stage || !frame) return;

    var auraDots = stage.querySelectorAll('.aura-dot[data-set-aura]');
    setPortraitAura(auraIndex, true);
    var isHovered = false;
    var localPointer = { x: 160, y: 150 };

    if (isFinePointer && !prefersReducedMotion) {
      stage.addEventListener('mouseenter', function () {
        isHovered = true;
      });

      stage.addEventListener('mousemove', function (e) {
        isHovered = true;
        var stageRect = stage.getBoundingClientRect();
        var nx = (e.clientX - stageRect.left) / stageRect.width - 0.5;
        var ny = (e.clientY - stageRect.top) / stageRect.height - 0.5;

        var rotY = nx * 16;
        var rotX = -ny * 16;
        frame.style.transform = 'rotateX(' + rotX.toFixed(2) + 'deg) rotateY(' + rotY.toFixed(2) + 'deg)';

        var frameRect = frame.getBoundingClientRect();
        var lx = e.clientX - frameRect.left;
        var ly = e.clientY - frameRect.top;
        localPointer.x = lx;
        localPointer.y = ly;

        var px = (lx / frameRect.width) * 100;
        var py = (ly / frameRect.height) * 100;
        frame.style.setProperty('--px', Math.max(0, Math.min(100, px)).toFixed(1) + '%');
        frame.style.setProperty('--py', Math.max(0, Math.min(100, py)).toFixed(1) + '%');
      });

      stage.addEventListener('mouseleave', function () {
        isHovered = false;
        frame.style.transform = 'rotateX(0deg) rotateY(0deg)';
        frame.style.setProperty('--px', '50%');
        frame.style.setProperty('--py', '36%');
      });
    }

    // Click portrait frame or press Enter/Space to silently change lighting color
    frame.addEventListener('click', cyclePortraitAura);
    frame.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        cyclePortraitAura();
      }
    });

    // Click any visual aura swatch dot to switch directly to that color (no popup toast)
    auraDots.forEach(function (dot) {
      dot.addEventListener('click', function (e) {
        e.stopPropagation();
        var idx = parseInt(dot.getAttribute('data-set-aura') || '0', 10);
        setPortraitAura(idx);
      });
    });

    // Interactive Stardust & Shockwave Canvas directly behind Erica's cutout silhouette
    if (pCanvas && !prefersReducedMotion) {
      var pCtx = pCanvas.getContext('2d');
      if (pCtx) {
        var pw = 302;
        var ph = 400;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var motes = [];
        var waves = [];

        function resizePCanvas() {
          pw = pCanvas.clientWidth || 302;
          ph = pCanvas.clientHeight || 400;
          pCanvas.width = pw * dpr;
          pCanvas.height = ph * dpr;
          pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        resizePCanvas();
        window.addEventListener('resize', resizePCanvas, { passive: true });

        for (var i = 0; i < 28; i++) {
          motes.push({
            x: Math.random() * pw,
            y: Math.random() * ph,
            vx: (Math.random() - 0.5) * 0.4,
            vy: -Math.random() * 0.55 - 0.2,
            r: Math.random() * 2.2 + 0.8,
            a: Math.random() * 0.6 + 0.25
          });
        }

        spawnPortraitShockwave = function () {
          waves.push({
            x: localPointer.x || pw / 2,
            y: localPointer.y || ph * 0.38,
            r: 12,
            alpha: 0.9
          });
        };

        function drawPortraitAura() {
          pCtx.clearRect(0, 0, pw, ph);
          var rgb = auraModes[auraIndex].rgb;
          var speedMult = isHovered ? 2.4 : 0.85;

          for (var i = 0; i < motes.length; i++) {
            var m = motes[i];
            m.x += m.vx * speedMult;
            m.y += m.vy * speedMult;

            if (isHovered) {
              var dx = localPointer.x - m.x;
              var dy = localPointer.y - m.y;
              var dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < 120 && dist > 1) {
                m.x += (dx / dist) * 0.85;
                m.y += (dy / dist) * 0.85;
              }
            }

            if (m.y < -6) {
              m.y = ph + 6;
              m.x = Math.random() * pw;
            }
            if (m.x < -6) m.x = pw + 6;
            if (m.x > pw + 6) m.x = -6;

            var alpha = isHovered ? Math.min(1, m.a * 1.45) : m.a * 0.55;
            pCtx.beginPath();
            pCtx.fillStyle = 'rgba(' + rgb + ', ' + alpha.toFixed(3) + ')';
            pCtx.arc(m.x, m.y, isHovered ? m.r * 1.25 : m.r, 0, Math.PI * 2);
            pCtx.fill();
          }

          for (var w = waves.length - 1; w >= 0; w--) {
            var wave = waves[w];
            wave.r += 5.5;
            wave.alpha -= 0.028;
            if (wave.alpha <= 0) {
              waves.splice(w, 1);
            } else {
              pCtx.beginPath();
              pCtx.strokeStyle = 'rgba(' + rgb + ', ' + wave.alpha.toFixed(3) + ')';
              pCtx.lineWidth = 2.2;
              pCtx.arc(wave.x, wave.y, wave.r, 0, Math.PI * 2);
              pCtx.stroke();
            }
          }

          requestAnimationFrame(drawPortraitAura);
        }

        requestAnimationFrame(drawPortraitAura);
      }
    }
  }

  /* ---------- 7. Spotlights, 3D Card Tilt, Magnetic Pull & Click Ripples ---------- */
  function initSpotlightsTiltAndRipples() {
    if (isFinePointer) {
      document.querySelectorAll('[data-spotlight]').forEach(function (card) {
        card.addEventListener('mousemove', function (e) {
          var rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
          card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
        }, { passive: true });
      });

      if (!prefersReducedMotion) {
        document.querySelectorAll('[data-tilt]').forEach(function (card) {
          card.addEventListener('mousemove', function (e) {
            var rect = card.getBoundingClientRect();
            var nx = (e.clientX - rect.left) / rect.width - 0.5;
            var ny = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = 'perspective(900px) rotateX(' + (-ny * 6).toFixed(2) + 'deg) rotateY(' + (nx * 6).toFixed(2) + 'deg) translateY(-4px)';
          });
          card.addEventListener('mouseleave', function () {
            card.style.transform = '';
          });
        });

        document.querySelectorAll('.magnetic').forEach(function (btn) {
          btn.addEventListener('mousemove', function (e) {
            var rect = btn.getBoundingClientRect();
            var dx = (e.clientX - (rect.left + rect.width / 2)) * 0.2;
            var dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
            btn.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)';
          });
          btn.addEventListener('mouseleave', function () {
            btn.style.transform = '';
          });
        });
      }
    }

    document.querySelectorAll('.btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        if (prefersReducedMotion) return;
        var rect = btn.getBoundingClientRect();
        var size = Math.max(rect.width, rect.height);
        var wave = document.createElement('span');
        wave.className = 'ripple-wave';
        wave.style.width = size + 'px';
        wave.style.height = size + 'px';
        wave.style.left = (e.clientX - rect.left - size / 2) + 'px';
        wave.style.top = (e.clientY - rect.top - size / 2) + 'px';
        btn.appendChild(wave);
        setTimeout(function () {
          if (wave.parentNode) wave.parentNode.removeChild(wave);
        }, 620);
      });
    });

    document.querySelectorAll('.service-card').forEach(function (card) {
      card.addEventListener('click', function () {
        card.classList.toggle('is-expanded');
      });
    });
  }

  /* ---------- 8. Interactive About Perspective Tabs ---------- */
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

  /* ---------- 9. Live Mini-Widgets inside Project Mockups & Case-Study Modal ---------- */
  var caseStudies = {
    elementopia: {
      role: 'Capstone · UI/UX Designer & Lead Documentation',
      title: 'Elementopia — Gamified Chemistry Platform',
      live: 'https://elementopia-frontend.vercel.app/',
      repo: 'https://github.com/igoirshiy/Elementopia-Main',
      overview: '<p>An interactive, gamified Grade 9 chemistry learning platform designed to turn abstract periodic-table and bonding concepts into engaging visual quests.</p><ul><li>Honored with the <strong>Best Presenter Award at ICDTE 2026 in Okayama, Japan</strong>.</li><li>Crafted student-friendly UI layouts, progression dashboards, and interactive element cards in Figma &amp; React.</li><li>Led complete system requirements organization and research manuscript preparation.</li></ul>',
      qa: '<p>Quality &amp; UX validation focused on classroom usability and cross-browser responsiveness:</p><ul><li>Authored structured functional test scenarios covering student authentication, quiz scoring, and gamified progress persistence.</li><li>Verified UI contrast, clear feedback states, and intuitive navigation for Grade 9 learners.</li><li>Maintained requirement traceability between SRS specifications and Spring Boot / React endpoints.</li></ul>',
      arch: '<p>Decoupled full-stack cloud architecture:</p><ul><li><strong>Frontend:</strong> React SPA deployed on Vercel with modular gamified UI components.</li><li><strong>Backend:</strong> Java &amp; Spring Boot RESTful services managing game state and student records.</li><li><strong>Database:</strong> Supabase &amp; PostgreSQL relational schema with strict data integrity constraints.</li></ul>'
    },
    trackademia: {
      role: 'Solo Developer · Web, REST API & Native Android',
      title: 'Trackademia — Cross-Platform Study Suite',
      live: 'https://build-seven-neon.vercel.app',
      repo: 'https://github.com/ericadabalos/IT342-Dabalos-Trackademia',
      overview: '<p>A solo-engineered academic productivity ecosystem synchronizing tasks, study timers, and activity logs across Web and Android.</p><ul><li>Built both a responsive React web dashboard and a native Kotlin Android client.</li><li>Implemented priority task queues, a Pomodoro focus timer, and historical study analytics.</li></ul>',
      qa: '<p>End-to-end multi-client verification across browser and Android emulator targets:</p><ul><li>Validated data consistency and state synchronization between the React web client and Kotlin Android app.</li><li>Tested timer boundary states, invalid form inputs, token expiration, and API error recovery.</li></ul>',
      arch: '<p>Unified REST backend serving two native/web frontends:</p><ul><li><strong>Web &amp; Mobile:</strong> React SPA + Native Kotlin Android (Android Studio).</li><li><strong>API &amp; Storage:</strong> Spring Boot (Java, Maven) backed by PostgreSQL.</li></ul>'
    },
    teknotes: {
      role: 'Team Project · Digital Learning Platform',
      title: 'TekNotes — Peer Course Note Repository',
      live: 'https://teknotes-web.vercel.app',
      repo: 'https://github.com/Melessa-mooh/TekNotes',
      overview: '<p>Centralized academic resource hub enabling university students to share, search, and bookmark verified course notes and study decks.</p><ul><li>Supports multi-format academic uploads (PDF, PPT, DOC), keyword filtering, bookmarks, and study groups.</li><li>Engineered protected authentication flows and dashboard views with React Router.</li></ul>',
      qa: '<p>Focused on file-handling reliability and authenticated session flows:</p><ul><li>Verified upload file-type validation, search query edge cases, and bookmark toggle persistence.</li><li>Checked role/session route protection across authenticated and guest states.</li></ul>',
      arch: '<p>Relational web application stack:</p><ul><li><strong>Frontend:</strong> React + React Router dashboard architecture.</li><li><strong>Backend &amp; DB:</strong> Java Spring Boot REST API + MySQL relational database.</li></ul>'
    },
    academeet: {
      role: 'Academic Project · Campus Consultation Tracker',
      title: 'Academeet — Faculty Availability & Virtual Queue',
      live: 'https://academeet-web.vercel.app',
      repo: 'https://github.com/lVIN15/CSIT327-G3-ACADEMEET',
      overview: '<p>Web-based faculty availability and advising queue tracker built for CIT–University students and professors.</p><ul><li>Eliminates hallway guesswork by surfacing real-time professor schedules and status indicators.</li><li>Streamlines consultation booking requests and virtual queue ordering.</li></ul>',
      qa: '<p>Workflow verification across dual student and faculty roles:</p><ul><li>Tested concurrent booking conflicts, schedule slot boundaries, and live queue status transitions.</li><li>Refined UI clarity so students can confirm professor availability at a glance.</li></ul>',
      arch: '<p>Server-driven Python web stack:</p><ul><li><strong>Framework:</strong> Django (Python) with responsive HTML5 &amp; CSS3 templates.</li><li><strong>Cloud Data:</strong> Supabase &amp; PostgreSQL persistence.</li></ul>'
    }
  };

  function initProjectWidgetsAndModal() {
    var elemReadout = document.getElementById('elemReadout');
    var elemTiles = document.querySelectorAll('.mock-tile[data-elem]');
    elemTiles.forEach(function (tile) {
      tile.addEventListener('click', function () {
        elemTiles.forEach(function (t) { t.classList.remove('mock-tile--active'); });
        tile.classList.add('mock-tile--active');
        if (elemReadout) {
          elemReadout.textContent = tile.getAttribute('data-elem') || 'ELEMENTOPIA';
        }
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
        var label = (docBtn.textContent || '').replace(/^[★☆]\s*/, '');
        docBtn.textContent = (active ? '★ ' : '☆ ') + label;
      });
    });

    var queueBtn = document.getElementById('mockQueueBtn');
    if (queueBtn) {
      var joined = false;
      queueBtn.addEventListener('click', function () {
        joined = !joined;
        queueBtn.textContent = joined
          ? '✓ Joined Queue #02 · Slot Reserved!'
          : '● Prof. Available · Click to Join Queue #02';
      });
    }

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

    function renderCaseTab() {
      var data = caseStudies[currentProjectKey];
      if (!data) return;
      if (roleEl) roleEl.textContent = data.role;
      if (titleEl) titleEl.textContent = data.title;
      if (liveEl) liveEl.href = data.live;
      if (repoEl) repoEl.href = data.repo;
      bodyEl.innerHTML = data[currentTabKey] || data.overview;
      tabs.forEach(function (t) {
        t.classList.toggle('is-active', t.getAttribute('data-case-tab') === currentTabKey);
      });
    }

    function openCase(key) {
      if (!caseStudies[key]) return;
      currentProjectKey = key;
      currentTabKey = 'overview';
      renderCaseTab();
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
    }

    function closeCase() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
    }

    document.querySelectorAll('[data-open-case]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openCase(btn.getAttribute('data-open-case') || 'elementopia');
      });
    });

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        currentTabKey = tab.getAttribute('data-case-tab') || 'overview';
        renderCaseTab();
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeCase);
    modal.querySelectorAll('[data-case-close]').forEach(function (el) {
      el.addEventListener('click', closeCase);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeCase();
      }
    });
  }

  /* ---------- 10. Interactive Skill Explorer ---------- */
  function initSkillExplorer() {
    var chips = document.querySelectorAll('#skills .chip.is-interactive');
    var catEl = document.getElementById('skillInspectCat');
    var nameEl = document.getElementById('skillInspectName');
    var descEl = document.getElementById('skillInspectDesc');
    var projWrap = document.getElementById('skillInspectProjects');
    if (!chips.length || !nameEl) return;

    function selectChip(chip) {
      chips.forEach(function (c) { c.classList.remove('is-selected'); });
      chip.classList.add('is-selected');

      if (catEl) catEl.textContent = chip.getAttribute('data-cat') || 'SKILL EXPLORER';
      nameEl.textContent = chip.getAttribute('data-skill') || chip.textContent;
      if (descEl) descEl.textContent = chip.getAttribute('data-desc') || '';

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
      chip.addEventListener('click', function () { selectChip(chip); });
      chip.addEventListener('mouseenter', function () { selectChip(chip); });
    });
  }

  /* ---------- 11. Interactive Contact Quick-Message Composer ---------- */
  function initContactComposer() {
    var topicBtns = document.querySelectorAll('.topic-chip[data-topic]');
    var preview = document.getElementById('composerPreview');
    var sendBtn = document.getElementById('composerSendBtn');
    if (!topicBtns.length || !preview || !sendBtn) return;

    var templates = {
      qa: {
        subject: 'QA Internship Opportunity — Erica Dabalos',
        body: 'Hi Erica, we reviewed your portfolio and would love to discuss a Quality Assurance Internship opportunity with our team.'
      },
      uiux: {
        subject: 'UI/UX & Product Design Inquiry — Erica Dabalos',
        body: 'Hi Erica, your Elementopia UI/UX work caught our attention and we would love to connect regarding a design role.'
      },
      collab: {
        subject: 'Project & Engineering Collaboration — Erica Dabalos',
        body: 'Hi Erica, we were impressed by your full-stack projects and ICDTE 2026 recognition and would love to collaborate.'
      }
    };

    topicBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-topic') || 'qa';
        var tpl = templates[key] || templates.qa;
        topicBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        preview.textContent = tpl.body;
        sendBtn.href = 'mailto:dabaloserica02@gmail.com?subject=' +
          encodeURIComponent(tpl.subject) + '&body=' + encodeURIComponent(tpl.body);
      });
    });
  }

  /* ---------- 12. Quick-Explore Command Palette (Ctrl + K) ---------- */
  function initCommandPalette() {
    var modal = document.getElementById('cmdModal');
    var trigger = document.getElementById('cmdTrigger');
    var input = document.getElementById('cmdInput');
    var items = document.querySelectorAll('#cmdList .cmd-item');
    if (!modal) return;

    function openCmd() {
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      if (input) {
        input.value = '';
        filterItems('');
        setTimeout(function () { input.focus(); }, 40);
      }
    }

    function closeCmd() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
    }

    function filterItems(q) {
      var query = q.trim().toLowerCase();
      items.forEach(function (item) {
        var match = !query || (item.textContent || '').toLowerCase().indexOf(query) !== -1;
        item.hidden = !match;
      });
    }

    if (trigger) trigger.addEventListener('click', openCmd);
    if (input) {
      input.addEventListener('input', function () {
        filterItems(input.value);
      });
    }

    modal.querySelectorAll('[data-cmd-close]').forEach(function (el) {
      el.addEventListener('click', closeCmd);
    });

    items.forEach(function (item) {
      item.addEventListener('click', function () {
        var nav = item.getAttribute('data-cmd-nav');
        var action = item.getAttribute('data-cmd-action');
        var url = item.getAttribute('data-cmd-url');
        closeCmd();

        if (nav) {
          var target = document.querySelector(nav);
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        } else if (action === 'aura') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          setTimeout(cyclePortraitAura, 350);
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
        if (modal.classList.contains('is-open')) {
          closeCmd();
        } else {
          openCmd();
        }
      } else if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeCmd();
      }
    });
  }

  /* ---------- 13. Scroll Progress, Sticky Header, Active Nav & Timeline ---------- */
  function initScrollEffects() {
    var progressBar = document.getElementById('scrollProgress');
    var header = document.getElementById('header');
    var backToTop = document.getElementById('backToTop');
    var navLinks = document.querySelectorAll('.nav-link');
    var sections = document.querySelectorAll('main section[id]');
    var timeline = document.getElementById('timeline');
    var timelineProgress = document.getElementById('timelineProgress');
    var timelineItems = document.querySelectorAll('.timeline-item');

    function onScroll() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

      if (progressBar) progressBar.style.width = pct.toFixed(2) + '%';
      if (header) header.classList.toggle('is-scrolled', scrollTop > 28);
      if (backToTop) backToTop.classList.toggle('is-visible', scrollTop > 520);

      var currentId = '';
      sections.forEach(function (sec) {
        if (scrollTop >= sec.offsetTop - 160) {
          currentId = sec.id;
        }
      });
      navLinks.forEach(function (link) {
        link.classList.toggle('is-active', link.getAttribute('href') === '#' + currentId);
      });

      if (timeline && timelineProgress) {
        var rect = timeline.getBoundingClientRect();
        var triggerY = window.innerHeight * 0.62;
        var filled = ((triggerY - rect.top) / rect.height) * 100;
        timelineProgress.style.height = Math.min(100, Math.max(0, filled)).toFixed(1) + '%';

        timelineItems.forEach(function (item) {
          item.classList.toggle('is-active', item.getBoundingClientRect().top < triggerY);
        });
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ---------- 14. Scroll Reveal & Number Counters ---------- */
  function initRevealsAndCounters() {
    var revealEls = document.querySelectorAll('[data-reveal]');
    var counterEls = document.querySelectorAll('.stat-value[data-count]');

    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      revealEls.forEach(function (el) { el.classList.add('is-revealed'); });
      counterEls.forEach(function (el) {
        el.textContent = el.getAttribute('data-count') + (el.getAttribute('data-suffix') || '');
      });
      return;
    }

    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
        if (delay > 0) {
          setTimeout(function () { el.classList.add('is-revealed'); }, delay);
        } else {
          el.classList.add('is-revealed');
        }
        obs.unobserve(el);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });

    var counterObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseInt(el.getAttribute('data-count') || '0', 10);
        var suffix = el.getAttribute('data-suffix') || '';
        var duration = 1200;
        var start = performance.now();

        function step(now) {
          var t = Math.min(1, (now - start) / duration);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(eased * target) + suffix;
          if (t < 1) {
            requestAnimationFrame(step);
          } else {
            el.textContent = target + suffix;
          }
        }
        requestAnimationFrame(step);
        obs.unobserve(el);
      });
    }, { threshold: 0.4 });

    counterEls.forEach(function (el) { counterObserver.observe(el); });
  }

  /* ---------- 15. Sliding Pill Filters (Projects & Certificates) ---------- */
  function moveIndicator(bar) {
    var indicator = bar.querySelector('.filter-indicator');
    var active = bar.querySelector('.filter-btn.is-active');
    if (!indicator || !active) return;
    indicator.style.width = active.offsetWidth + 'px';
    indicator.style.height = active.offsetHeight + 'px';
    indicator.style.transform = 'translate(' + (active.offsetLeft - 5) + 'px, ' + (active.offsetTop - 5) + 'px)';
  }

  function initFilters() {
    var filterBars = document.querySelectorAll('.filter-bar');
    var projectBar = document.querySelector('[data-filter-group="projects"]');
    var projectCards = document.querySelectorAll('#projectsGrid .project-card');

    if (projectBar) {
      projectBar.querySelectorAll('.filter-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          projectBar.querySelectorAll('.filter-btn').forEach(function (b) {
            b.classList.remove('is-active');
            b.setAttribute('aria-selected', 'false');
          });
          btn.classList.add('is-active');
          btn.setAttribute('aria-selected', 'true');
          moveIndicator(projectBar);

          var filter = btn.getAttribute('data-filter') || 'all';
          projectCards.forEach(function (card) {
            var tags = (card.getAttribute('data-tags') || '').split(/\s+/);
            var show = filter === 'all' || tags.indexOf(filter) !== -1;
            card.classList.toggle('is-hidden', !show);
          });
        });
      });
    }

    var certBar = document.querySelector('[data-filter-group="certs"]');
    var certSearch = document.getElementById('certSearch');
    var certCards = document.querySelectorAll('#certGrid .cert-card');
    var certEmpty = document.getElementById('certEmpty');
    var activeCertCategory = 'all';

    function applyCertFilters() {
      var query = certSearch ? certSearch.value.trim().toLowerCase() : '';
      var visibleCount = 0;

      certCards.forEach(function (card) {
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

      if (certEmpty) certEmpty.hidden = visibleCount > 0;
    }

    if (certBar) {
      certBar.querySelectorAll('.filter-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          certBar.querySelectorAll('.filter-btn').forEach(function (b) {
            b.classList.remove('is-active');
            b.setAttribute('aria-selected', 'false');
          });
          btn.classList.add('is-active');
          btn.setAttribute('aria-selected', 'true');
          moveIndicator(certBar);

          activeCertCategory = btn.getAttribute('data-filter') || 'all';
          applyCertFilters();
        });
      });
    }

    if (certSearch) certSearch.addEventListener('input', applyCertFilters);

    function refreshAllIndicators() {
      filterBars.forEach(moveIndicator);
    }

    window.addEventListener('resize', refreshAllIndicators, { passive: true });
    window.addEventListener('load', refreshAllIndicators);
    setTimeout(refreshAllIndicators, 60);
  }

  /* ---------- 16. Certificate Lightbox Gallery ---------- */
  function initLightbox() {
    var lightbox = document.getElementById('lightbox');
    var lbImg = document.getElementById('lbImg');
    var lbTitle = document.getElementById('lbTitle');
    var lbMeta = document.getElementById('lbMeta');
    var lbCounter = document.getElementById('lbCounter');
    var lbPrev = document.getElementById('lbPrev');
    var lbNext = document.getElementById('lbNext');
    var lbClose = document.getElementById('lbClose');
    var allCards = Array.prototype.slice.call(document.querySelectorAll('#certGrid .cert-card'));
    if (!lightbox || !allCards.length) return;

    var activeList = [];
    var currentIndex = 0;
    var lastFocused = null;

    function getVisibleCards() {
      var list = allCards.filter(function (c) { return !c.classList.contains('is-hidden'); });
      return list.length ? list : allCards;
    }

    function renderSlide() {
      var card = activeList[currentIndex];
      if (!card) return;
      var src = card.getAttribute('data-img') || '';
      var title = card.getAttribute('data-title') || 'Certificate';
      var issuer = card.getAttribute('data-issuer') || '';
      var date = card.getAttribute('data-date') || '';

      if (lbImg) {
        lbImg.src = src;
        lbImg.alt = title;
      }
      if (lbTitle) lbTitle.textContent = title;
      if (lbMeta) lbMeta.textContent = [issuer, date].filter(Boolean).join(' · ');
      if (lbCounter) lbCounter.textContent = (currentIndex + 1) + ' / ' + activeList.length;
    }

    function openAt(card) {
      lastFocused = document.activeElement;
      activeList = getVisibleCards();
      currentIndex = activeList.indexOf(card);
      if (currentIndex === -1) {
        activeList = allCards;
        currentIndex = allCards.indexOf(card);
      }
      renderSlide();
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      if (lbClose) lbClose.focus();
    }

    function close() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    function step(delta) {
      if (!activeList.length) return;
      currentIndex = (currentIndex + delta + activeList.length) % activeList.length;
      renderSlide();
    }

    allCards.forEach(function (card) {
      card.addEventListener('click', function () { openAt(card); });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openAt(card);
        }
      });
    });

    if (lbClose) lbClose.addEventListener('click', close);
    if (lbPrev) lbPrev.addEventListener('click', function () { step(-1); });
    if (lbNext) lbNext.addEventListener('click', function () { step(1); });

    lightbox.querySelectorAll('[data-lb-close]').forEach(function (el) {
      el.addEventListener('click', close);
    });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }

  /* ---------- 17. Clipboard Copy & Footer Year ---------- */
  function copyText(text) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Copied ' + text + ' to clipboard');
      }).catch(function () {
        fallbackCopy(text);
      });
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
      btn.addEventListener('click', function () {
        copyText(btn.getAttribute('data-copy') || '');
      });
    });
  }

  /* ---------- Bootstrap ---------- */
  initPreloader();
  initMobileMenu();
  initHeroCanvas();
  initTypewriter();
  initPortraitInteraction();
  initSpotlightsTiltAndRipples();
  initAboutTabs();
  initProjectWidgetsAndModal();
  initSkillExplorer();
  initContactComposer();
  initCommandPalette();
  initScrollEffects();
  initRevealsAndCounters();
  initFilters();
  initLightbox();
  initUtilities();
})();
