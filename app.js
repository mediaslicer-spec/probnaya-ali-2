(() => {
  'use strict';

  /* =========================================================================
   * 1. ЗВЁЗДНОЕ НЕБО + МЕДЛЕННО ПАДАЮЩАЯ ЗВЁЗДНАЯ ПЫЛЬ + РЕДКИЕ ПАДАЮЩИЕ ЗВЁЗДЫ
   * ========================================================================= */
  const starCanvas = document.getElementById('ali-starfield-canvas');
  const starCtx = starCanvas.getContext('2d');
  const dustCanvas = document.getElementById('ali-stardust-overlay');
  const dustCtx = dustCanvas ? dustCanvas.getContext('2d') : null;

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let dustDpr = 1;
  let bgStars = [];
  let bgDust = [];
  let fgDust = [];
  let shootingStars = [];
  let nextMeteorAt = performance.now() + 2800;
  let starLastDraw = 0;

  const DUST_COLORS = [
    [235, 246, 255], // ледяной звёздный белый
    [156, 214, 255], // космический голубой
    [118, 188, 255], // свечение атмосферы
    [199, 214, 255], // лунный светло-синий
    [255, 244, 206], // редкий тёплый блик звезды
  ];

  function createDustParticle(w, h, isForeground) {
    const colorIdx = Math.random() < 0.14 ? 4 : Math.floor(Math.random() * 4);
    const rgb = DUST_COLORS[colorIdx];
    const isGlint = Math.random() < (isForeground ? 0.28 : 0.16);
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: isForeground ? 0.85 + Math.random() * 1.35 : 0.65 + Math.random() * 1.3,
      vy: isForeground ? 14 + Math.random() * 18 : 8 + Math.random() * 14, // медленно сыпется вниз (px/сек)
      vxDrift: (Math.random() - 0.5) * 5.2, // лёгкий боковой дрейф
      swayAmp: isForeground ? 7 + Math.random() * 15 : 4 + Math.random() * 12,
      swayFreq: 0.35 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 1.2 + Math.random() * 2.2,
      twinklePhase: Math.random() * Math.PI * 2,
      baseAlpha: isForeground ? 0.48 + Math.random() * 0.44 : 0.34 + Math.random() * 0.44,
      rgb,
      glint: isGlint,
    };
  }

  function initStarfield() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    starCanvas.width = viewW;
    starCanvas.height = viewH;

    if (dustCanvas && dustCtx) {
      dustDpr = Math.min(window.devicePixelRatio || 1, 2);
      dustCanvas.width = Math.round(viewW * dustDpr);
      dustCanvas.height = Math.round(viewH * dustDpr);
    }

    const area = viewW * viewH;
    const starCount = Math.min(80, Math.max(40, Math.floor(area / 15000)));
    bgStars = Array.from({ length: starCount }, () => ({
      x: Math.random() * viewW,
      y: Math.random() * viewH,
      r: 0.7 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.9 + Math.random() * 1.8,
      hue: Math.random() < 0.2 ? '#ffe885' : Math.random() < 0.48 ? '#bae0ff' : '#ffffff',
      sparkle: Math.random() < 0.14,
    }));

    const bgDustCount = Math.min(68, Math.max(36, Math.floor(area / 18000)));
    bgDust = Array.from({ length: bgDustCount }, () => createDustParticle(viewW, viewH, false));

    // Выраженный, но невесомый слой звёздной пыли, которая мягко сыпется прямо поверх интерфейса и плашек
    const fgDustCount = Math.min(96, Math.max(54, Math.floor(area / 11500)));
    fgDust = Array.from({ length: fgDustCount }, () => createDustParticle(viewW, viewH, true));
  }

  function drawDustLayer(ctx, particles, dt, t, w, h) {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y += p.vy * dt;
      p.x += p.vxDrift * dt;

      if (p.y > h + 16) {
        p.y = -12 - Math.random() * 24;
        p.x = Math.random() * w;
      }
      if (p.x < -20) p.x = w + 16;
      else if (p.x > w + 20) p.x = -16;

      const drawX = p.x + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
      const drawY = p.y;

      // Плавное появление сверху и растворение снизу
      let edgeFade = 1;
      if (drawY < 60) edgeFade = Math.max(0, (drawY + 12) / 72);
      else if (drawY > h - 60) edgeFade = Math.max(0, (h + 16 - drawY) / 76);

      const twinkle = 0.52 + 0.48 * (0.5 + 0.5 * Math.sin(t * p.twinkleSpeed + p.twinklePhase));
      const alpha = p.baseAlpha * twinkle * edgeFade;
      if (alpha <= 0.02) continue;

      const [r, g, b] = p.rgb;

      // Мягкий светящийся ореол пылинки
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.34).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(drawX, drawY, p.r * 3.1, 0, Math.PI * 2);
      ctx.fill();

      // Яркое ядро пылинки или тонкая 4-лучевая микро-искорка
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
      if (p.glint && twinkle > 0.68) {
        const len = p.r * 3.4;
        ctx.beginPath();
        ctx.moveTo(drawX, drawY - len);
        ctx.lineTo(drawX + len * 0.22, drawY - len * 0.22);
        ctx.lineTo(drawX + len, drawY);
        ctx.lineTo(drawX + len * 0.22, drawY + len * 0.22);
        ctx.lineTo(drawX, drawY + len);
        ctx.lineTo(drawX - len * 0.22, drawY + len * 0.22);
        ctx.lineTo(drawX - len, drawY);
        ctx.lineTo(drawX - len * 0.22, drawY - len * 0.22);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(drawX, drawY, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function spawnShootingStar(now, w, h) {
    const fromLeft = Math.random() < 0.55;
    const startX = fromLeft ? w * (0.05 + Math.random() * 0.55) : w * (0.4 + Math.random() * 0.55);
    const startY = h * (0.04 + Math.random() * 0.48);
    const angle = fromLeft
      ? (18 + Math.random() * 16) * (Math.PI / 180)
      : (162 - Math.random() * 16) * (Math.PI / 180);
    const dist = Math.min(w, h) * (0.32 + Math.random() * 0.26);
    const dur = 1250 + Math.random() * 550; // плавно 1.25–1.8 сек

    shootingStars.push({
      x0: startX,
      y0: startY,
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist,
      tailLen: 52 + Math.random() * 44,
      angle,
      t0: now,
      dur,
      warm: Math.random() < 0.45,
    });

    // Редко, чтобы не мешали интерфейсу: следующая через 4.8–8.8 секунд
    nextMeteorAt = now + 4800 + Math.random() * 4000;
  }

  function renderStarfield(now) {
    requestAnimationFrame(renderStarfield);
    if (now - starLastDraw < 22) return;
    const dt = starLastDraw ? Math.min(0.05, (now - starLastDraw) * 0.001) : 0.025;
    starLastDraw = now;

    const w = viewW;
    const h = viewH;
    starCtx.clearRect(0, 0, w, h);
    const t = now * 0.001;

    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      const alpha = 0.26 + 0.74 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      starCtx.globalAlpha = alpha;
      starCtx.fillStyle = s.hue;

      if (s.sparkle) {
        const len = s.r * 3.0;
        starCtx.beginPath();
        starCtx.moveTo(s.x, s.y - len);
        starCtx.lineTo(s.x + len * 0.25, s.y - len * 0.25);
        starCtx.lineTo(s.x + len, s.y);
        starCtx.lineTo(s.x + len * 0.25, s.y + len * 0.25);
        starCtx.lineTo(s.x, s.y + len);
        starCtx.lineTo(s.x - len * 0.25, s.y + len * 0.25);
        starCtx.lineTo(s.x - len, s.y);
        starCtx.lineTo(s.x - len * 0.25, s.y - len * 0.25);
        starCtx.closePath();
        starCtx.fill();
      } else {
        starCtx.beginPath();
        starCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        starCtx.fill();
      }
    }

    starCtx.globalAlpha = 1;

    // Медленно падающая звёздная пыль в космическом пространстве (задний слой)
    drawDustLayer(starCtx, bgDust, dt, t, w, h);

    // Редкие плавные падающие мелкие звёзды (только после завершения заставки)
    const introActive = document.body.classList.contains('is-intro-playing');
    if (!introActive && now >= nextMeteorAt && shootingStars.length < 2) {
      spawnShootingStar(now, w, h);
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const m = shootingStars[i];
      const u = (now - m.t0) / m.dur;
      if (u >= 1) {
        shootingStars.splice(i, 1);
        continue;
      }
      const env = Math.sin(u * Math.PI);
      const easeU = u * (1.2 - 0.2 * u);
      const x = m.x0 + m.dx * easeU;
      const y = m.y0 + m.dy * easeU;
      const tx = x - Math.cos(m.angle) * m.tailLen * (0.55 + 0.45 * env);
      const ty = y - Math.sin(m.angle) * m.tailLen * (0.55 + 0.45 * env);

      const grad = starCtx.createLinearGradient(x, y, tx, ty);
      grad.addColorStop(0, m.warm ? `rgba(255, 246, 196, ${0.82 * env})` : `rgba(220, 240, 255, ${0.82 * env})`);
      grad.addColorStop(0.42, m.warm ? `rgba(255, 214, 92, ${0.34 * env})` : `rgba(128, 196, 255, ${0.34 * env})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      starCtx.globalAlpha = 1;
      starCtx.strokeStyle = grad;
      starCtx.lineWidth = 1.6;
      starCtx.lineCap = 'round';
      starCtx.beginPath();
      starCtx.moveTo(x, y);
      starCtx.lineTo(tx, ty);
      starCtx.stroke();

      starCtx.globalAlpha = 0.88 * env;
      starCtx.fillStyle = m.warm ? '#fff9d6' : '#eff8ff';
      starCtx.beginPath();
      starCtx.arc(x, y, 1.6, 0, Math.PI * 2);
      starCtx.fill();
    }

    starCtx.globalAlpha = 1;

    // Невесомый передний слой медленно падающей звёздной пыли поверх экрана (только после заставки)
    if (dustCanvas && dustCtx) {
      dustCtx.setTransform(dustDpr, 0, 0, dustDpr, 0, 0);
      dustCtx.clearRect(0, 0, w, h);
      if (!introActive) {
        drawDustLayer(dustCtx, fgDust, dt, t, w, h);
      }
    }
  }

  initStarfield();
  requestAnimationFrame(renderStarfield);

  /* =========================================================================
   * 2. ВИДЕО-ЗАСТАВКА ИЗ GOOGLE FLOW (16:9 ДЕСКТОП + 9:16 ТЕЛЕФОН)
   *    - Основной интерфейс и его полупрозрачная плашка УЖЕ стабильно отрисованы
   *      под оверлеем, поэтому при исчезновении видео плашка не меняет прозрачность.
   * ========================================================================= */
  const introOverlay = document.getElementById('ali-intro-overlay');
  const introVideo = document.getElementById('ali-intro-video');
  const tapPlayBtn = document.getElementById('ali-tap-play-btn');
  const skipBtn = document.getElementById('ali-skip-intro');
  const replayBtn = document.getElementById('ali-replay-intro-btn');

  let introFinished = false;
  let currentMode = null;
  let hideTimer = null;

  function getVideoAssetsForViewport() {
    return {
      mode: 'mobile',
      src: './assets/video/intro-mobile.mp4?v=ali2v6',
      poster: './assets/video/intro-poster-mobile.jpg?v=ali2v6',
    };
  }

  function applyVideoSourceIfNeeded() {
    const cfg = getVideoAssetsForViewport();
    if (currentMode === cfg.mode && introVideo.getAttribute('src') === cfg.src) return;
    currentMode = cfg.mode;
    introVideo.poster = cfg.poster;
    introVideo.src = cfg.src;
    introVideo.load();
  }

  function finishIntro(immediate = false) {
    if (introFinished) return;
    introFinished = true;
    tapPlayBtn.hidden = true;
    document.body.classList.remove('is-intro-playing');
    nextMeteorAt = performance.now() + 2200;

    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }

    if (immediate) {
      introVideo.pause();
      introOverlay.classList.add('is-done');
    } else {
      introOverlay.classList.add('is-fading');
      hideTimer = setTimeout(() => {
        if (introFinished) {
          introVideo.pause();
          introOverlay.classList.add('is-done');
        }
      }, 940);
    }
  }

  function playIntro(fromReplay = false) {
    introFinished = false;
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
    document.body.classList.add('is-intro-playing');
    introOverlay.classList.remove('is-done', 'is-fading');
    tapPlayBtn.hidden = true;

    applyVideoSourceIfNeeded();
    introVideo.muted = true;
    introVideo.playsInline = true;
    try {
      introVideo.currentTime = 0;
    } catch (_) {}

    const p = introVideo.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Если браузер телефона в строгом энергосбережении заблокировал автоплей — показываем кнопку старта
        if (!introFinished) tapPlayBtn.hidden = false;
      });
    }

    // Если открыли с ?skip=1 — сразу показываем интерфейс
    if (!fromReplay && new URLSearchParams(window.location.search).get('skip') === '1') {
      finishIntro(true);
    }
  }

  // Начинаем плавный кроссфейд в наш точный космический фон за 0.85 сек до конца 8-секундного видео
  introVideo.addEventListener('timeupdate', () => {
    if (introFinished) return;
    const dur = introVideo.duration;
    if (Number.isFinite(dur) && dur > 1 && introVideo.currentTime >= dur - 0.68) {
      finishIntro(false);
    }
  });

  introVideo.addEventListener('ended', () => finishIntro(false));
  introVideo.addEventListener('error', () => finishIntro(true));

  tapPlayBtn.addEventListener('click', () => {
    tapPlayBtn.hidden = true;
    introVideo.muted = true;
    introVideo.play().catch(() => finishIntro(true));
  });

  skipBtn.addEventListener('click', () => finishIntro(true));
  replayBtn.addEventListener('click', () => playIntro(true));

  /* =========================================================================
   * 3. ИНТЕРАКТИВНЫЙ ГЕРОЙ-ЭКРАН: 4 ГЕРОЯ, ВЫБОР ВОЗРАСТА И УСКОРЕННАЯ 3D-ЗВЁЗДОЧКА
   * ========================================================================= */
  const HEROES = [
    {
      name: 'Робби',
      instrumental: 'с Робби',
      ageLabel: '3–4 года',
      role: 'Первые открытия',
      img: './assets/heroes/robbie.webp',
      palmX: 0.135,
      palmY: 0.62,
      lessonTitle: 'Цвета и звёздный счёт до 5',
      lessonDesc: 'Робби поможет посчитать космические огоньки и подобрать пары по цвету.',
    },
    {
      name: 'Спарк',
      instrumental: 'со Спарком',
      ageLabel: '4–5 лет',
      role: 'Любопытный исследователь',
      img: './assets/heroes/spark.webp',
      palmX: 0.375,
      palmY: 0.63,
      lessonTitle: 'Космические слоги и загадки',
      lessonDesc: 'Спарк покажет, как собирать первые слова и замечать спрятанные детали.',
    },
    {
      name: 'Астра',
      instrumental: 'с Астрой',
      ageLabel: '5–6 лет',
      role: 'Юный мыслитель',
      img: './assets/heroes/astra.webp',
      palmX: 0.625,
      palmY: 0.59,
      lessonTitle: 'Логика созвездий и сложение',
      lessonDesc: 'Астра откроет секреты логических цепочек и весёлых примеров на сложение.',
    },
    {
      name: 'Квант',
      instrumental: 'с Квантом',
      ageLabel: '6–7 лет',
      role: 'Уверенный первоклассник',
      img: './assets/heroes/quant.webp',
      palmX: 0.865,
      palmY: 0.60,
      lessonTitle: 'Миссия «Готов к 1 классу»',
      lessonDesc: 'Квант проведёт 5 увлекательных игр на задачи, чтение и уверенность.',
    },
  ];

  const stageEl = document.getElementById('ali-hero-stage');
  const stageGlow = document.getElementById('ali-stage-glow');
  const starEl = document.getElementById('ali-flying-star');
  const trailLayer = document.getElementById('ali-star-trail-layer');
  const burstEl = document.getElementById('ali-star-burst');
  const heroBtns = Array.from(document.querySelectorAll('.dm-sky-catch-hero'));
  const nameBtns = Array.from(document.querySelectorAll('.dm-genius-name'));
  const agePills = Array.from(document.querySelectorAll('.dm-genius-age-pill'));
  const primaryCta = document.getElementById('ali-primary-cta');
  const bottomCta = document.getElementById('ali-bottom-cta');

  let selectedIdx = null;
  let holderIdx = 1;
  let starLoopStarted = false;
  let starAutoTimer = null;
  let starAnimRaf = 0;

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  const trailDots = Array.from({ length: 6 }, (_, i) => {
    const d = document.createElement('span');
    d.className = 'dm-sky-star-trail-dot';
    const sz = 11 - i * 1.2;
    d.style.width = `${sz}px`;
    d.style.height = `${sz}px`;
    trailLayer.appendChild(d);
    return d;
  });

  const starPos = { x: 0, y: 0 };

  function getPalmCoords(idx) {
    const rect = stageEl.getBoundingClientRect();
    const h = HEROES[idx];
    return {
      x: rect.width * h.palmX,
      y: rect.height * h.palmY,
    };
  }

  function placeStarAt(x, y, rotDeg = 0, scale = 1) {
    starPos.x = x;
    starPos.y = y;
    starEl.style.opacity = '1';
    starEl.style.transform = `translate3d(${x - 23}px, ${y - 23}px, 0) rotate(${rotDeg}deg) scale(${scale})`;
  }

  function triggerBurst(x, y) {
    burstEl.innerHTML = '';
    burstEl.style.left = `${x}px`;
    burstEl.style.top = `${y}px`;
    for (let i = 0; i < 8; i++) {
      const ray = document.createElement('span');
      ray.className = 'dm-sky-star-burst__ray';
      ray.style.setProperty('--ray-angle', `${i * 45}deg`);
      burstEl.appendChild(ray);
    }
  }

  function syncHeroVisualStates() {
    stageGlow.style.left = `${HEROES[holderIdx].palmX * 100}%`;

    heroBtns.forEach((btn, i) => {
      btn.classList.toggle('is-holding', i === holderIdx);
      btn.classList.toggle('is-selected', selectedIdx === i);
      btn.classList.toggle('is-dimmed', selectedIdx !== null && selectedIdx !== i);
    });

    nameBtns.forEach((btn, i) => {
      btn.classList.toggle('is-lit', i === holderIdx || selectedIdx === i);
    });

    agePills.forEach((pill, i) => {
      const active = selectedIdx === i;
      pill.classList.toggle('is-selected', active);
      pill.setAttribute('aria-checked', String(active));
    });

    if (selectedIdx !== null) {
      primaryCta.textContent = `Начать урок ${HEROES[selectedIdx].instrumental} →`;
    } else {
      primaryCta.textContent = 'Начать бесплатный урок →';
    }
  }

  function flyStarTo(targetIdx, withBurst = true) {
    const start = { x: starPos.x, y: starPos.y };
    const end = getPalmCoords(targetIdx);
    const midX = (start.x + end.x) * 0.5;
    const arcHeight = Math.max(46, Math.abs(end.x - start.x) * 0.34);
    const ctrlY = Math.min(start.y, end.y) - arcHeight;

    const duration = 400;
    const t0 = performance.now();
    if (starAnimRaf) cancelAnimationFrame(starAnimRaf);

    function step(now) {
      const u = clamp01((now - t0) / duration);
      const e = easeInOutCubic(u);
      const inv = 1 - e;
      const x = inv * inv * start.x + 2 * inv * e * midX + e * e * end.x;
      const y = inv * inv * start.y + 2 * inv * e * ctrlY + e * e * end.y;
      const rot = e * 360;
      const sc = 1 + Math.sin(u * Math.PI) * 0.24;

      placeStarAt(x, y, rot, sc);

      trailDots.forEach((dot, idx) => {
        const lag = Math.max(0, e - (idx + 1) * 0.065);
        const linv = 1 - lag;
        const tx = linv * linv * start.x + 2 * linv * lag * midX + lag * lag * end.x;
        const ty = linv * linv * start.y + 2 * linv * lag * ctrlY + lag * lag * end.y;
        dot.style.opacity = String((1 - u) * (1 - idx / trailDots.length) * 0.9);
        dot.style.transform = `translate3d(${tx - 5}px, ${ty - 5}px, 0)`;
      });

      if (u < 1) {
        starAnimRaf = requestAnimationFrame(step);
      } else {
        trailDots.forEach((d) => (d.style.opacity = '0'));
        holderIdx = targetIdx;
        syncHeroVisualStates();

        const targetBtn = heroBtns[targetIdx];
        targetBtn.classList.remove('is-catching');
        void targetBtn.offsetWidth;
        targetBtn.classList.add('is-catching');
        if (withBurst) triggerBurst(end.x, end.y);
      }
    }

    starAnimRaf = requestAnimationFrame(step);
  }

  function updateStarImmediatePosition() {
    if (!starLoopStarted) return;
    const pt = getPalmCoords(holderIdx);
    placeStarAt(pt.x, pt.y, 0, 1);
  }

  function selectHero(idx) {
    selectedIdx = idx;
    if (starAutoTimer) {
      clearInterval(starAutoTimer);
      starAutoTimer = null;
    }
    syncHeroVisualStates();
    flyStarTo(idx, true);
  }

  function startMagicStarLoop() {
    if (starLoopStarted) {
      updateStarImmediatePosition();
      return;
    }
    starLoopStarted = true;
    const initPt = getPalmCoords(holderIdx);
    placeStarAt(initPt.x, initPt.y, 0, 1);
    syncHeroVisualStates();

    starAutoTimer = setInterval(() => {
      if (selectedIdx !== null) return;
      const next = (holderIdx + 1) % HEROES.length;
      flyStarTo(next, false);
    }, 1650);
  }

  heroBtns.forEach((btn, idx) => btn.addEventListener('click', () => selectHero(idx)));
  nameBtns.forEach((btn, idx) => btn.addEventListener('click', () => selectHero(idx)));
  agePills.forEach((pill, idx) => pill.addEventListener('click', () => selectHero(idx)));

  /* =========================================================================
   * 4. МОДАЛЬНЫЕ ОКНА (ПРОБНЫЙ УРОК, ПРОГРАММА И ЦЕНЫ, ВОЙТИ)
   * ========================================================================= */
  const modalBackdrop = document.getElementById('ali-modal-backdrop');
  const modalContent = document.getElementById('ali-modal-content');
  const modalClose = document.getElementById('ali-modal-close');

  function openModal(html) {
    modalContent.innerHTML = html;
    modalBackdrop.hidden = false;
  }

  function closeModal() {
    modalBackdrop.hidden = true;
  }

  modalClose.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalBackdrop.hidden) closeModal();
  });

  function openTrialModal(idx) {
    const hero = HEROES[idx ?? holderIdx];
    openModal(`
      <div class="ali-modal__hero-row">
        <img src="${hero.img}" alt="${hero.name}" class="ali-modal__hero-img" />
        <div>
          <h3 id="ali-modal-title" class="ali-modal__title">Урок ${hero.instrumental} · ${hero.ageLabel}</h3>
          <p class="ali-modal__text" style="margin:0;">${hero.lessonTitle}</p>
        </div>
      </div>
      <p class="ali-modal__text">${hero.lessonDesc}</p>
      <ul class="ali-modal__list">
        <li>5 интерактивных заданий с доброй озвучкой</li>
        <li>Космическая награда — волшебная звезда и значок</li>
        <li>Это отдельная демонстрация дизайна «пробная Али 2» — основной сайт работает без изменений</li>
      </ul>
      <button type="button" class="dm-primary-btn dm-genius-cta-btn" id="ali-modal-ok-btn">
        Отлично, вернуться к дизайну
      </button>
    `);
    document.getElementById('ali-modal-ok-btn')?.addEventListener('click', closeModal);
  }

  primaryCta.addEventListener('click', () => openTrialModal(selectedIdx));
  bottomCta.addEventListener('click', () => openTrialModal(selectedIdx));

  document.querySelectorAll('.dm-journey-stop').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-journey-idx') || 0);
      selectHero(idx);
      openTrialModal(idx);
    });
  });

  document.getElementById('ali-open-program-btn').addEventListener('click', () => {
    openModal(`
      <h3 id="ali-modal-title" class="ali-modal__title">Программа и цены</h3>
      <p class="ali-modal__text">
        4 возрастных трека (3–4, 4–5, 5–6 и 6–7 лет), 8 направлений развития, 320 уроков и 1 600 интерактивных заданий.
      </p>
      <div class="ali-modal__price-box">
        <strong>499 ₽ / месяц</strong>
        <span style="font-size:13.5px;color:rgba(255,255,255,0.86);">Первый пробный урок — бесплатно, без привязки карты</span>
      </div>
      <ul class="ali-modal__list">
        <li>Робби (3–4 года): 80 уроков · первые открытия</li>
        <li>Спарк (4–5 лет): 80 уроков · слоги, счёт до 10 и память</li>
        <li>Астра (5–6 лет): 80 уроков · чтение слов и логика</li>
        <li>Квант (6–7 лет): 80 уроков · полная готовность к школе</li>
      </ul>
      <button type="button" class="dm-primary-btn dm-genius-cta-btn" id="ali-modal-start-btn">
        Попробовать бесплатный урок →
      </button>
    `);
    document.getElementById('ali-modal-start-btn')?.addEventListener('click', () => openTrialModal(selectedIdx));
  });

  document.getElementById('ali-open-auth-btn').addEventListener('click', () => {
    openModal(`
      <h3 id="ali-modal-title" class="ali-modal__title">Вход в кабинет родителя</h3>
      <p class="ali-modal__text">
        В демонстрационной версии «пробная Али 2» авторизация изолирована и не влияет на аккаунты основного сайта.
      </p>
      <input type="email" class="ali-modal__input" placeholder="E-mail родителя" />
      <button type="button" class="dm-primary-btn dm-genius-cta-btn" id="ali-modal-auth-ok">
        Продолжить просмотр дизайна
      </button>
    `);
    document.getElementById('ali-modal-auth-ok')?.addEventListener('click', closeModal);
  });

  window.addEventListener('resize', () => {
    initStarfield();
    updateStarImmediatePosition();
  });

  // Запускаем звёздочку и мульт-заставку сразу при открытии
  startMagicStarLoop();
  playIntro(false);
})();
