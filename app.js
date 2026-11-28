(function () {
  'use strict';

  const cfg = window.PRESENTATION_CONFIG || {};
  const scenes = Array.from(document.querySelectorAll('.scene'));
  const totalScenes = scenes.length;
  let currentScene = 1;
  let activeGoal = 1;
  let revealAllMode = false;
  let laserActive = false;
  let blackoutActive = false;

  const GOALS_STORY = {
    1: {
      num: '01',
      kicker: 'الهدف الأول',
      title: 'بيئة عمل تقنية موحدة',
      summary:
        'منصة مركزية سهلة الاستخدام تجمع الأرشيف والخطط والاجتماعات والعضوية لربط الفروع والمركزي بسلاسة.',
      threads: [
        'أرشيف مركزي موثّق يضع قرارات وملفات كل اللجان في متناول الإدارة والفروع.',
        'متابعة حيّة للخطط والاجتماعات والعضوية بدلاً من تشتت البيانات بين الأدوات.',
        'بناء مؤسسي يمتد أثره على غرار تجربة الموقع الرسمي للاتحاد.',
      ],
    },
    2: {
      num: '02',
      kicker: 'الهدف الثاني',
      title: 'ربط اتحادات الجامعات',
      summary: 'فتح قنوات تواصل مستمرة لحل المشكلات ونقل الخبرات.',
      threads: [
        'جسر تواصل مباشر ودائم بين كل اتحاد جامعة والمكتب التنفيذي.',
        'تبادل التجارب الناجحة والملفات الخدمية بين المدن التركية لتسريع الإنجاز.',
        'استجابة أسرع لأي تحدٍ طلابي طارئ على أرض الواقع.',
      ],
    },
    3: {
      num: '03',
      kicker: 'الهدف الثالث',
      title: 'تنظيم العمل الإداري',
      summary: 'تحديد جدول اجتماعات واضح ومتابعة المهام بمواعيد محددة.',
      threads: [
        'اجتماعات دورية بجدول أعمال واضح مسبقاً ومخرجات محددة.',
        'توزيع المهام بوضوح مع مواعيد تسليم ومتابعة دقيقة تمنع التراكم.',
        'الانتقال من العمل الموسمي إلى إيقاع إداري منضبط طوال العام.',
      ],
    },
    4: {
      num: '04',
      kicker: 'الهدف الرابع',
      title: 'التنسيق بين اللجان',
      summary: 'توحيد الجهود ومنع تضارب الفعاليات والمبادرات الطلابية.',
      threads: [
        'تقويم موحد للفعاليات والمبادرات يمنع التكرار والتعارض في المواعيد.',
        'تكامل الأدوار بين اللجان الخدمية والإعلامية والثقافية لتعظيم الأثر.',
        'استثمار وقت وطاقة المتطوعين في مبادرات نوعية مترابطة.',
      ],
    },
    5: {
      num: '05',
      kicker: 'الهدف الخامس',
      title: 'التوثيق والشفافية',
      summary: 'أرشفة كل القرارات والملفات لتسهيل المتابعة وتسليم الراية.',
      threads: [
        'توثيق كل قرار وتقرير وفعالية لحظياً لصناعة ذاكرة مؤسسية حقيقية.',
        'وضوح ومساءلة تدعم ثقة الطلاب في عمل المكتب التنفيذي.',
        'ملف تسليم راية جاهز ومنظم يجعل كل إدارة جديدة تبدأ من القمة.',
      ],
    },
  };

  /* =========================================================
     1. HYDRATE ASSETS & REAL LINKS
     ========================================================= */
  function initAssetsAndLinks() {
    const assets = cfg.assets || {};
    const links = cfg.links || {};

    const portraitImg = document.getElementById('portrait-img');
    if (portraitImg && assets.portraitPath) {
      portraitImg.src = assets.portraitPath;
    }

    const logoImg = document.getElementById('union-logo-img');
    if (logoImg && assets.unionLogoPath) {
      logoImg.onload = function () {
        logoImg.hidden = false;
      };
      logoImg.onerror = function () {
        logoImg.hidden = true;
      };
      logoImg.src = assets.unionLogoPath;
    }

    const siteLink = document.getElementById('official-site-link');
    const esunhubLink = document.getElementById('esunhub-link');
    const igLink = document.getElementById('instagram-work-link');

    if (siteLink && links.officialWebsiteUrl) siteLink.href = links.officialWebsiteUrl;
    if (esunhubLink && links.officialWebsiteUrl) esunhubLink.href = links.officialWebsiteUrl;
    if (igLink && links.lastYearInstagramUrl) igLink.href = links.lastYearInstagramUrl;
  }

  /* =========================================================
     2. STORYTELLING NAVIGATION & PROGRESSIVE REVEAL
     ========================================================= */
  function isMobileLayout() {
    return window.innerWidth <= 900;
  }

  function getSceneEl(num) {
    return document.querySelector(`.scene[data-scene="${num}"]`);
  }

  function getFragments(sceneEl) {
    return Array.from(sceneEl.querySelectorAll('.fragment'));
  }

  function getStepNumbers(sceneEl) {
    const nums = new Set();
    getFragments(sceneEl).forEach((el) => {
      nums.add(parseInt(el.dataset.step || '1', 10));
    });
    return Array.from(nums).sort((a, b) => a - b);
  }

  function revealStep(sceneEl, stepNum) {
    getFragments(sceneEl).forEach((el) => {
      el.classList.remove('is-current');
      const s = parseInt(el.dataset.step || '1', 10);
      if (s === stepNum) {
        const wasVisible = el.classList.contains('is-visible');
        el.classList.add('is-visible', 'is-current');
        if (!wasVisible && el.classList.contains('metric-pillar')) {
          animateMetric(el);
        }
      }
    });
  }

  function revealAllInScene(sceneEl) {
    getFragments(sceneEl).forEach((el) => {
      const wasVisible = el.classList.contains('is-visible');
      el.classList.add('is-visible');
      el.classList.remove('is-current');
      if (!wasVisible && el.classList.contains('metric-pillar')) {
        animateMetric(el);
      }
    });
  }

  function resetSceneFragments(sceneEl) {
    getFragments(sceneEl).forEach((el) => {
      el.classList.remove('is-visible', 'is-current');
    });
  }

  function getNextHiddenStep(sceneEl) {
    if (revealAllMode) return null;
    const steps = getStepNumbers(sceneEl);
    for (const s of steps) {
      const group = getFragments(sceneEl).filter((el) => parseInt(el.dataset.step || '1', 10) === s);
      if (group.some((el) => !el.classList.contains('is-visible'))) {
        return s;
      }
    }
    return null;
  }

  function animateMetric(pillar) {
    const valEl = pillar.querySelector('.metric-num[data-count]');
    if (!valEl || valEl.dataset.animated === '1') return;
    valEl.dataset.animated = '1';

    const target = parseInt(valEl.dataset.count, 10) || 0;
    const prefix = valEl.dataset.prefix || '';
    const instant =
      new URLSearchParams(window.location.search).get('instant') === '1' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (instant) {
      valEl.textContent = prefix + target;
      return;
    }

    const duration = 850;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      valEl.textContent = prefix + Math.round(target * eased);
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        valEl.textContent = prefix + target;
      }
    }
    requestAnimationFrame(frame);
  }

  function updateChrome() {
    const counter = document.getElementById('chapter-counter');
    if (counter) {
      counter.textContent = `${String(currentScene).padStart(2, '0')} / ${String(totalScenes).padStart(2, '0')}`;
    }

    const fill = document.getElementById('story-progress-fill');
    if (fill) {
      fill.style.width = `${(currentScene / totalScenes) * 100}%`;
    }

    const prevEdge = document.getElementById('edge-prev');
    const nextEdge = document.getElementById('edge-next');
    if (prevEdge) prevEdge.disabled = currentScene === 1;
    if (nextEdge) {
      const activeEl = getSceneEl(currentScene);
      const hasMoreSteps = activeEl && getNextHiddenStep(activeEl) !== null;
      const hasMoreGoals = currentScene === 6 && activeGoal < 5;
      nextEdge.disabled = currentScene === totalScenes && !hasMoreSteps && !hasMoreGoals;
    }

    updatePresenterHud();
    if (window.updateAmbientScene) {
      window.updateAmbientScene(currentScene);
    }
  }

  function goToScene(num, options) {
    const opts = Object.assign({ showAll: false, scrollIntoView: true }, options || {});
    const target = Math.max(1, Math.min(totalScenes, num));
    const prevNum = currentScene;
    currentScene = target;

    if (isMobileLayout()) {
      const el = getSceneEl(target);
      if (el && opts.scrollIntoView) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      updateChrome();
      return;
    }

    scenes.forEach((sc) => {
      const scNum = parseInt(sc.dataset.scene, 10);
      sc.classList.toggle('is-active', scNum === target);
    });

    const targetEl = getSceneEl(target);
    if (targetEl) {
      if (revealAllMode || opts.showAll || target < prevNum) {
        revealAllInScene(targetEl);
      } else {
        resetSceneFragments(targetEl);
        const steps = getStepNumbers(targetEl);
        if (steps.length > 0) {
          revealStep(targetEl, steps[0]);
        }
      }
    }

    if (target === 6 && target > prevNum) {
      selectGoal(1);
    }

    updateChrome();
  }

  function nextStep() {
    if (isMobileLayout()) {
      goToScene(currentScene + 1);
      return;
    }
    const activeEl = getSceneEl(currentScene);
    if (!activeEl) return;

    const nextFrag = getNextHiddenStep(activeEl);
    if (nextFrag !== null) {
      revealStep(activeEl, nextFrag);
      updateChrome();
      return;
    }

    // Inside Chapter 6, stepping advances seamlessly through the 5 goals
    if (currentScene === 6 && !revealAllMode && activeGoal < 5) {
      selectGoal(activeGoal + 1);
      updateChrome();
      return;
    }

    if (currentScene < totalScenes) {
      goToScene(currentScene + 1);
    }
  }

  function prevStep() {
    if (isMobileLayout()) {
      goToScene(currentScene - 1);
      return;
    }
    if (currentScene === 6 && activeGoal > 1 && !revealAllMode) {
      selectGoal(activeGoal - 1);
      updateChrome();
      return;
    }
    if (currentScene > 1) {
      goToScene(currentScene - 1, { showAll: true });
    }
  }

  /* =========================================================
     3. CHAPTER 6 INTERACTIVE STORYTELLING ROADMAP
     ========================================================= */
  function selectGoal(goalNum) {
    const g = GOALS_STORY[goalNum] || GOALS_STORY[1];
    activeGoal = goalNum;

    document.querySelectorAll('.rail-item').forEach((btn) => {
      const match = parseInt(btn.dataset.goal, 10) === goalNum;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });

    const stage = document.getElementById('roadmap-spotlight');
    if (!stage) return;

    stage.innerHTML = `
      <div class="spotlight-anim">
        <div class="spotlight-watermark num-latin" aria-hidden="true">${g.num}</div>
        <div class="spotlight-kicker">${g.kicker}</div>
        <h3 class="spotlight-title">${g.title}</h3>
        <p class="spotlight-summary">${g.summary}</p>
        <div class="spotlight-threads">
          ${g.threads.map((t) => `<div class="thread-point">${t}</div>`).join('')}
        </div>
      </div>
    `;
  }

  function initRoadmapRail() {
    document.querySelectorAll('.rail-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectGoal(parseInt(btn.dataset.goal, 10));
        updateChrome();
      });
    });
    selectGoal(1);
  }

  /* =========================================================
     4. MOBILE SCROLL OBSERVER
     ========================================================= */
  function initMobileObserver() {
    const fragObserver = new IntersectionObserver(
      (entries) => {
        if (!isMobileLayout()) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (entry.target.classList.contains('metric-pillar')) {
              animateMetric(entry.target);
            }
          }
        });
      },
      { threshold: 0.2 }
    );
    document.querySelectorAll('.fragment').forEach((el) => fragObserver.observe(el));

    const sceneObserver = new IntersectionObserver(
      (entries) => {
        if (!isMobileLayout()) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            currentScene = parseInt(entry.target.dataset.scene, 10) || 1;
            updateChrome();
          }
        });
      },
      { threshold: 0.45 }
    );
    scenes.forEach((sc) => sceneObserver.observe(sc));
  }

  /* =========================================================
     5. SILENT PRESENTER HUD, OVERVIEW & LASER
     ========================================================= */
  let timerSeconds = 0;
  let timerRunning = false;
  let timerInterval = null;

  function buildOverviewGrid() {
    const grid = document.getElementById('overview-grid');
    if (!grid) return;
    scenes.forEach((sc) => {
      const num = parseInt(sc.dataset.scene, 10);
      const title = sc.dataset.title || `فصل ${num}`;
      const card = document.createElement('button');
      card.className = 'overview-card';
      card.dataset.scene = String(num);
      card.innerHTML = `<span class="num-latin">0${num}</span><strong>${title}</strong>`;
      card.addEventListener('click', () => {
        document.getElementById('overview-overlay').hidden = true;
        goToScene(num, { showAll: true });
      });
      grid.appendChild(card);
    });
  }

  function toggleOverview() {
    const ov = document.getElementById('overview-overlay');
    if (!ov) return;
    const willShow = ov.hidden;
    if (willShow) {
      ov.querySelectorAll('.overview-card').forEach((c) => {
        c.classList.toggle('is-current', parseInt(c.dataset.scene, 10) === currentScene);
      });
    }
    ov.hidden = !willShow;
  }

  function formatTimer(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function startTimer() {
    if (timerRunning) return;
    timerRunning = true;
    const toggleBtn = document.getElementById('hud-timer-toggle');
    if (toggleBtn) toggleBtn.textContent = 'إيقاف';
    timerInterval = setInterval(() => {
      timerSeconds++;
      const el = document.getElementById('hud-timer');
      if (el) el.textContent = formatTimer(timerSeconds);
    }, 1000);
  }

  function toggleTimer() {
    const toggleBtn = document.getElementById('hud-timer-toggle');
    if (timerRunning) {
      clearInterval(timerInterval);
      timerRunning = false;
      if (toggleBtn) toggleBtn.textContent = 'استئناف';
    } else {
      startTimer();
    }
  }

  function resetTimer() {
    timerSeconds = 0;
    const el = document.getElementById('hud-timer');
    if (el) el.textContent = '00:00';
  }

  function updatePresenterHud() {
    const hud = document.getElementById('presenter-hud');
    const body = document.getElementById('hud-body');
    if (!hud || hud.hidden || !body) return;
    const notes = (cfg.speakerNotes && cfg.speakerNotes[currentScene]) || {
      title: `الفصل ${currentScene}`,
      cue: '',
      points: [],
    };
    body.innerHTML = `
      <h4>${notes.title}</h4>
      ${notes.cue ? `<div class="hud-cue">${notes.cue}</div>` : ''}
      <ul>${notes.points.map((p) => `<li>${p}</li>`).join('')}</ul>
    `;
  }

  function togglePresenterHud() {
    const hud = document.getElementById('presenter-hud');
    if (!hud) return;
    hud.hidden = !hud.hidden;
    if (!hud.hidden) {
      updatePresenterHud();
      if (!timerRunning && timerSeconds === 0) startTimer();
    }
  }

  function toggleRevealAll() {
    revealAllMode = !revealAllMode;
    document.body.classList.toggle('reveal-all', revealAllMode);
    if (revealAllMode) {
      const activeEl = getSceneEl(currentScene);
      if (activeEl) revealAllInScene(activeEl);
    }
    updateChrome();
  }

  /* =========================================================
     6. AMBIENT CONSTELLATION CANVAS & POINTER LASER
     ========================================================= */
  function initAmbientCanvas() {
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const laserDot = document.getElementById('laser-dot');

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let pointerX = width * 0.5;
    let pointerY = height * 0.45;
    let sceneMood = 1;

    window.updateAmbientScene = function (sceneNum) {
      sceneMood = sceneNum;
    };

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    document.addEventListener('pointermove', (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (laserActive && laserDot) {
        laserDot.style.transform = `translate(${e.clientX - 7}px, ${e.clientY - 7}px)`;
      }
    });

    const nodeCount = Math.min(34, Math.max(18, Math.floor((width * height) / 48000)));
    const nodes = Array.from({ length: nodeCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: i % 6 === 0 ? 2.4 : 1.4,
      gold: i % 3 === 0,
    }));

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const linkDist = Math.min(175, Math.max(115, width * 0.12));

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reducedMotion) {
          n.x += n.vx;
          n.y += n.vy;

          const dx = pointerX - n.x;
          const dy = pointerY - n.y;
          const distP = Math.hypot(dx, dy);
          if (distP < 200 && distP > 1) {
            n.x += (dx / distP) * 0.14;
            n.y += (dy / distP) * 0.14;
          }

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < linkDist) {
            const alpha = (1 - d / linkDist) * (sceneMood === 6 ? 0.18 : 0.12);
            ctx.strokeStyle = `rgba(226, 168, 60, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.fillStyle = n.gold ? 'rgba(247, 207, 121, 0.58)' : 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) requestAnimationFrame(draw);
    }
    draw();
  }

  /* =========================================================
     7. EVENTS & KEYBOARD / CLICKER BINDINGS (IME-SAFE)
     ========================================================= */
  function bindEvents() {
    document.getElementById('edge-next').addEventListener('click', nextStep);
    document.getElementById('edge-prev').addEventListener('click', prevStep);

    document.getElementById('btn-close-overview').addEventListener('click', () => {
      document.getElementById('overview-overlay').hidden = true;
    });
    document.getElementById('hud-close').addEventListener('click', togglePresenterHud);
    document.getElementById('hud-timer-toggle').addEventListener('click', toggleTimer);
    document.getElementById('hud-timer-reset').addEventListener('click', resetTimer);

    // Touch swipe support on stage
    let touchStartX = null;
    document.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
      },
      { passive: true }
    );
    document.addEventListener(
      'touchend',
      (e) => {
        if (touchStartX === null || isMobileLayout()) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 55) {
          if (dx > 0) nextStep();
          else prevStep();
        }
      },
      { passive: true }
    );

    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.code === 'Escape') {
        const ov = document.getElementById('overview-overlay');
        if (!ov.hidden) {
          ov.hidden = true;
          return;
        }
        if (blackoutActive) {
          blackoutActive = false;
          document.body.classList.remove('is-blackout');
          return;
        }
        return toggleOverview();
      }

      if (e.code === 'KeyB') {
        e.preventDefault();
        blackoutActive = !blackoutActive;
        document.body.classList.toggle('is-blackout', blackoutActive);
        return;
      }
      if (blackoutActive) return;

      if (!document.getElementById('overview-overlay').hidden) return;

      switch (e.code) {
        case 'ArrowRight':
        case 'Space':
        case 'PageDown':
        case 'ArrowDown':
          if (e.code === 'Space' && ['BUTTON', 'A'].includes(e.target.tagName)) return;
          e.preventDefault();
          nextStep();
          break;
        case 'ArrowLeft':
        case 'PageUp':
        case 'ArrowUp':
        case 'Backspace':
          e.preventDefault();
          prevStep();
          break;
        case 'Home':
          e.preventDefault();
          goToScene(1);
          break;
        case 'End':
          e.preventDefault();
          goToScene(totalScenes, { showAll: true });
          break;
        case 'KeyP':
          e.preventDefault();
          togglePresenterHud();
          break;
        case 'KeyG':
          e.preventDefault();
          toggleOverview();
          break;
        case 'KeyL':
          e.preventDefault();
          laserActive = !laserActive;
          document.body.classList.toggle('is-laser', laserActive);
          break;
        case 'KeyF':
          e.preventDefault();
          if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
          else document.exitFullscreen().catch(() => {});
          break;
        case 'KeyA':
          e.preventDefault();
          toggleRevealAll();
          break;
        default:
          if (/^Digit[1-6]$/.test(e.code)) {
            goToScene(parseInt(e.code.replace('Digit', ''), 10));
          }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initAssetsAndLinks();
    initRoadmapRail();
    buildOverviewGrid();
    initMobileObserver();
    initAmbientCanvas();
    bindEvents();

    const params = new URLSearchParams(window.location.search);
    const showAll = params.get('all') === '1';
    if (showAll) {
      revealAllMode = true;
      document.body.classList.add('reveal-all');
    }
    const goalParam = parseInt(params.get('goal') || '0', 10);
    if (goalParam >= 1 && goalParam <= 5) {
      selectGoal(goalParam);
    }

    const hashMatch = (window.location.hash || '').match(/scene-(\d+)/);
    const sceneParam = parseInt(params.get('scene') || (hashMatch ? hashMatch[1] : '1'), 10);
    const initialScene = Number.isFinite(sceneParam) && sceneParam >= 1 && sceneParam <= totalScenes ? sceneParam : 1;

    document.body.classList.add('no-transitions');
    goToScene(initialScene, { showAll });
    if (goalParam >= 1 && goalParam <= 5 && initialScene === 6) {
      selectGoal(goalParam);
      updateChrome();
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.body.classList.remove('no-transitions');
      });
    });
  });
})();
