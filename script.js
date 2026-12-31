/* ============================================================
   For Vanshu ✦ From Adarsh — candlelit midnight edition
   ============================================================ */

(() => {
  'use strict';

  const scenes = Array.from(document.querySelectorAll('.scene'));
  const progress = document.getElementById('progress');
  const clockText = document.getElementById('clockText');
  const soundToggle = document.getElementById('soundToggle');
  const soundIcon = document.getElementById('soundIcon');
  const gateCountdown = document.getElementById('gateCountdown');
  const gateLabel = document.getElementById('gateLabel');
  const gateBox = document.getElementById('gateBox');
  const openMidnight = document.getElementById('openMidnight');
  const openEarly = document.getElementById('openEarly');
  const starCounter = document.getElementById('starCounter');
  const starsNext = document.getElementById('starsNext');
  const foldedNote = document.getElementById('foldedNote');
  const noteNext = document.getElementById('noteNext');
  const dodgeText = document.getElementById('dodgeText');
  const askAgain = document.getElementById('askAgain');
  const sayYes = document.getElementById('sayYes');
  const wishNote = document.getElementById('wishNote');
  const floaters = document.getElementById('floaters');

  let current = 0;
  let maxVisited = 0;
  let soundOn = true;
  let unlocked = false;
  let audioCtx = null;
  let lastAutoBurst = 0;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Opening · a heart drawn in candlelight ---------- */
  const intro = document.getElementById('intro');
  const introSkip = document.getElementById('introSkip');
  const introSparks = document.getElementById('introSparks');
  let introClosed = false;

  function scatterIntroSparks(count = 14) {
    if (!introSparks || reducedMotion) return;
    const glyphs = ['✦', '🤍', '♥', '✧'];
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'intro__spark';
      el.textContent = glyphs[i % glyphs.length];
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const dist = 70 + Math.random() * 90;
      el.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      el.style.setProperty('--dy', `${Math.sin(angle) * dist - 16}px`);
      el.style.animationDelay = `${Math.random() * 0.35}s`;
      el.style.fontSize = `${10 + Math.random() * 7}px`;
      introSparks.appendChild(el);
    }
  }

  function closeIntro(skipped) {
    if (introClosed || !intro) return;
    introClosed = true;
    intro.classList.add('is-leaving');
    setTimeout(() => { if (intro.parentNode) intro.remove(); }, 1150);

    // Let the first scene play its opening reveal right as the curtain lifts
    const first = scenes[0];
    first.classList.remove('is-active');
    void first.offsetWidth;
    first.classList.add('is-active');
  }

  /* golden threads drifting through the opening */
  const threads = document.getElementById('threads');
  if (threads) {
    Array.from(threads.children).forEach((thread, i) => {
      thread.style.left = `${8 + i * 13.5 + Math.random() * 6}%`;
      thread.style.setProperty('--dur', `${7.5 + Math.random() * 5}s`);
      thread.style.setProperty('--delay', `${Math.random() * 4}s`);
      thread.style.setProperty('--drift', `${(Math.random() - 0.5) * 90}px`);
    });
  }

  if (intro) {
    const introDuration = reducedMotion ? 1000 : 4200;
    setTimeout(() => scatterIntroSparks(12), reducedMotion ? 300 : 1950);
    setTimeout(() => closeIntro(false), introDuration);
    introSkip.addEventListener('click', () => closeIntro(true));
    intro.addEventListener('click', (e) => {
      if (e.target === intro || e.target.classList.contains('intro__stage')) closeIntro(true);
    });
  }


  /* ---------- Soft music-box chimes ---------- */
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

  function ensureAudio() {
    if (!soundOn) return null;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function playTone(freq, delay = 0, duration = 1.4, volume = 0.038) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    overGain.gain.setValueAtTime(0.0001, t);
    overGain.gain.exponentialRampToValueAtTime(volume * 0.14, t + 0.015);
    overGain.gain.exponentialRampToValueAtTime(0.0001, t + duration * 0.55);

    osc.connect(gain).connect(ctx.destination);
    overtone.connect(overGain).connect(ctx.destination);
    osc.start(t); overtone.start(t);
    osc.stop(t + duration + 0.05); overtone.stop(t + duration + 0.05);
  }

  function chime(step = 0) {
    playTone(SCALE[step % SCALE.length], 0, 1.3, 0.036);
    playTone(SCALE[(step + 2) % SCALE.length], 0.11, 1.4, 0.02);
  }

  function finaleChord() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      playTone(f, i * 0.13, 2.6, 0.03);
    });
  }

  soundToggle.addEventListener('click', () => {
    soundOn = !soundOn;
    soundToggle.classList.toggle('is-muted', !soundOn);
    soundIcon.textContent = soundOn ? '♫' : '♪';
    soundToggle.setAttribute('aria-label', soundOn ? 'Mute chimes' : 'Unmute chimes');
    if (soundOn) chime(2);
  });

  /* ---------- Canvas: stars, shooting stars, warm fireworks ---------- */
  const sky = document.getElementById('sky');
  const skyCtx = sky.getContext('2d');
  const fw = document.getElementById('fireworks');
  const fwCtx = fw.getContext('2d');

  let W = 0, H = 0, dpr = 1;
  let stars = [];
  let shooters = [];
  let particles = [];
  let nextShooter = performance.now() + 5000;

  const COLORS = ['#fae3bc', '#e9c48c', '#e7a0a0', '#fff7e8', '#d98c7a'];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    [sky, fw].forEach((c) => {
      c.width = Math.floor(W * dpr);
      c.height = Math.floor(H * dpr);
    });
    skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fwCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = reducedMotion ? 45 : Math.min(150, Math.floor((W * H) / 9500));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.2 + 0.25,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.001 + 0.00035,
      warm: Math.random() > 0.5
    }));
  }
  window.addEventListener('resize', resize);
  resize();

  function addShooter() {
    shooters.push({
      x: Math.random() * W * 0.8 + W * 0.1,
      y: Math.random() * H * 0.3,
      vx: (Math.random() > 0.5 ? 1 : -1) * (4.5 + Math.random() * 2.5),
      vy: 2 + Math.random() * 1.8,
      life: 1
    });
  }

  function burst(x, y, count = 56) {
    if (reducedMotion) return;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const accent = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
      const speed = 1.4 + Math.random() * 3.8;
      particles.push({
        x, y, px: x, py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.0065 + Math.random() * 0.007,
        size: Math.random() * 1.6 + 0.7,
        color: Math.random() > 0.28 ? color : accent
      });
    }
    if (particles.length > 700) particles.splice(0, particles.length - 700);
  }

  function animate(now) {
    skyCtx.clearRect(0, 0, W, H);
    for (const s of stars) {
      const twinkle = reducedMotion ? 0.6 : 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(now * s.speed + s.phase));
      skyCtx.beginPath();
      skyCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      skyCtx.fillStyle = s.warm
        ? `rgba(250, 227, 188, ${twinkle * 0.75})`
        : `rgba(247, 240, 230, ${twinkle * 0.6})`;
      skyCtx.fill();
    }

    if (!reducedMotion && now > nextShooter) {
      addShooter();
      nextShooter = now + 7000 + Math.random() * 10000;
    }
    shooters = shooters.filter((sh) => {
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.life -= 0.017;
      if (sh.life <= 0) return false;
      const tail = 14;
      const grad = skyCtx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * tail, sh.y - sh.vy * tail);
      grad.addColorStop(0, `rgba(250, 227, 188, ${sh.life})`);
      grad.addColorStop(1, 'rgba(250, 227, 188, 0)');
      skyCtx.strokeStyle = grad;
      skyCtx.lineWidth = 1.3;
      skyCtx.beginPath();
      skyCtx.moveTo(sh.x, sh.y);
      skyCtx.lineTo(sh.x - sh.vx * tail, sh.y - sh.vy * tail);
      skyCtx.stroke();
      return true;
    });

    fwCtx.clearRect(0, 0, W, H);
    if (current === 6 && !reducedMotion && now - lastAutoBurst > 2100) {
      lastAutoBurst = now;
      burst(W * (0.22 + Math.random() * 0.56), H * (0.18 + Math.random() * 0.34));
    }
    fwCtx.globalCompositeOperation = 'lighter';
    particles = particles.filter((p) => {
      p.px = p.x; p.py = p.y;
      p.vx *= 0.984;
      p.vy = p.vy * 0.984 + 0.038;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) return false;
      fwCtx.globalAlpha = Math.max(0, p.alpha);
      fwCtx.strokeStyle = p.color;
      fwCtx.lineWidth = p.size;
      fwCtx.lineCap = 'round';
      fwCtx.beginPath();
      fwCtx.moveTo(p.px, p.py);
      fwCtx.lineTo(p.x, p.y);
      fwCtx.stroke();
      return true;
    });
    fwCtx.globalAlpha = 1;
    fwCtx.globalCompositeOperation = 'source-over';

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  /* ---------- Floating sparks ---------- */
  function floatSparks(originEl, amount = 10) {
    if (reducedMotion) return;
    const rect = originEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const glyphs = ['✦', '🤍', '♥'];
    for (let i = 0; i < amount; i++) {
      const el = document.createElement('span');
      el.className = 'floater';
      el.textContent = glyphs[i % glyphs.length];
      el.style.left = `${cx + (Math.random() - 0.5) * 80}px`;
      el.style.top = `${cy + (Math.random() - 0.5) * 34}px`;
      el.style.setProperty('--rot', `${(Math.random() - 0.5) * 80}deg`);
      el.style.animationDelay = `${Math.random() * 0.3}s`;
      floaters.appendChild(el);
      setTimeout(() => el.remove(), 3200);
    }
  }

  /* ---------- Heart-shaped firework ---------- */
  function heartPoint(t) {
    // classic parametric heart, normalised to roughly -1..1
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return { x: x / 16, y: y / 17 };
  }

  function burstHeart(x, y, scale = 1) {
    if (reducedMotion) return;
    const rounds = [
      { spread: 6.4, alpha: .95, size: 1.7, color: '#fae3bc' },
      { spread: 4.2, alpha: .8, size: 1.3, color: '#e7a0a0' },
      { spread: 2.4, alpha: .55, size: 1.0, color: '#e9c48c' }
    ];
    rounds.forEach((round, r) => {
      const count = 54;
      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        const p = heartPoint(t);
        const speed = round.spread * scale;
        particles.push({
          x: x + (Math.random() - 0.5) * 4,
          y: y + 26 * scale + (Math.random() - 0.5) * 4,
          px: x, py: y + 26 * scale,
          vx: p.x * speed * (0.94 + Math.random() * 0.12),
          vy: p.y * speed * (0.94 + Math.random() * 0.12),
          alpha: round.alpha,
          decay: 0.0052 + r * 0.0014 + Math.random() * 0.0022,
          size: round.size + Math.random() * 0.45,
          color: round.color
        });
      }
    });
    if (particles.length > 700) particles.splice(0, particles.length - 700);
  }

  /* ---------- Falling golden sparkles ---------- */
  const confetti = document.getElementById('finaleConfetti');
  const confettiGlyphs = ['✦', '✧', '🤍', '♥', '·'];

  function rainSparkles() {
    if (!confetti || reducedMotion) return;
    confetti.innerHTML = '';
    const total = window.innerWidth < 560 ? 26 : 42;
    for (let i = 0; i < total; i++) {
      const bit = document.createElement('span');
      bit.className = 'confetti__bit';
      const glyph = confettiGlyphs[i % confettiGlyphs.length];
      bit.textContent = glyph;
      bit.style.left = `${Math.random() * 100}%`;
      bit.style.fontSize = glyph === '·' ? '9px' : `${9 + Math.random() * 15}px`;
      bit.style.color = glyph === '🤍' ? '#f7f0e6' : (Math.random() > 0.5 ? '#fae3bc' : '#e7a0a0');
      bit.style.textShadow = '0 0 10px rgba(233, 196, 140, .55)';
      bit.style.setProperty('--dur', `${5.5 + Math.random() * 5}s`);
      bit.style.setProperty('--delay', `${Math.random() * 3.6}s`);
      bit.style.setProperty('--drift', `${(Math.random() - 0.5) * 160}px`);
      bit.style.setProperty('--spin', `${(Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 300)}deg`);
      confetti.appendChild(bit);
    }
    // clean back to empty once the last sparkle has landed
    setTimeout(() => { if (current !== 6) confetti.innerHTML = ''; }, 12000);
  }

  /* ---------- Navigation ---------- */
  const dots = scenes.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'progress__dot';
    dot.setAttribute('aria-label', `Chapter ${i}`);
    dot.addEventListener('click', () => { if (i <= maxVisited) goTo(i); });
    progress.appendChild(dot);
    return dot;
  });

  function updateProgress() {
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-visited', i <= maxVisited);
      dot.classList.toggle('is-current', i === current);
      dot.disabled = i > maxVisited;
    });
  }

  function goTo(index) {
    if (index < 0 || index >= scenes.length) return;
    current = index;
    maxVisited = Math.max(maxVisited, index);
    scenes.forEach((scene, i) => scene.classList.toggle('is-active', i === index));
    updateProgress();

    if (index === 1) {
      // the clock stills for her
      chime(1);
      setTimeout(() => chime(3), 520);
      setTimeout(() => chime(5), 1080);
    } else if (index === 4) {
      // two rings finding each other — a soft, paired chime
      chime(4);
      setTimeout(() => chime(6), 380);
    } else if (index === 6) {
      finaleChord();
      lastAutoBurst = performance.now() - 1900;
      rainSparkles();
      burst(W * 0.28, H * 0.3);
      setTimeout(() => burst(W * 0.72, H * 0.28), 340);
      setTimeout(() => burst(W * 0.5, H * 0.2), 720);
      setTimeout(() => burstHeart(W * 0.5, H * 0.24, Math.min(1.15, W / 560)), 420);
    } else {
      chime(index);
    }
  }

  document.getElementById('breakSeal').addEventListener('click', (e) => {
    floatSparks(e.currentTarget, 8);
    goTo(1);
  });
  document.querySelectorAll('[data-next]').forEach((btn) => {
    btn.addEventListener('click', () => goTo(Number(btn.dataset.next)));
  });

  /* ---------- 02 · Three whispers ---------- */
  const found = new Set();
  document.querySelectorAll('.whisper').forEach((row) => {
    row.addEventListener('click', () => {
      const id = row.dataset.star;
      if (found.has(id)) return;
      found.add(id);
      row.classList.add('is-found');
      chime(found.size + 1);
      floatSparks(row, 3);
      starCounter.textContent = `${found.size} / 3`;
      starCounter.classList.remove('is-bumped');
      void starCounter.offsetWidth;
      starCounter.classList.add('is-bumped');
      if (found.size === 3) {
        starsNext.disabled = false;
        setTimeout(() => chime(5), 260);
        setTimeout(() => chime(4), 620);
      }
    });
  });

  /* ---------- 03 · Folded letter ---------- */
  foldedNote.addEventListener('click', () => {
    if (foldedNote.classList.toggle('is-open')) {
      noteNext.hidden = false;
      chime(3);
      floatSparks(foldedNote, 5);
      foldedNote.setAttribute('aria-label', 'Letter unfolded');
    }
  });

  /* ---------- 04 · The question ---------- */
  const dodges = [
    'again, Adarsh 😌',
    'one more time… ✦',
    'you already know the answer 🤍'
  ];
  let dodgeIndex = 0;
  askAgain.addEventListener('click', () => {
    dodgeText.textContent = dodges[dodgeIndex % dodges.length];
    dodgeText.classList.add('is-visible');
    dodgeIndex++;
    chime(dodgeIndex + 1);
    sayYes.style.transform = 'scale(1.05)';
    setTimeout(() => { sayYes.style.transform = ''; }, 300);
  });
  sayYes.addEventListener('click', (e) => {
    floatSparks(e.currentTarget, 14);
    chime(4);
    setTimeout(() => chime(6), 220);
    const rect = e.currentTarget.getBoundingClientRect();
    burstHeart(rect.left + rect.width / 2, rect.top + rect.height / 2, 0.62);
    setTimeout(() => goTo(5), 620);
  });

  /* ---------- 05 · Midnight gate ---------- */
  function getNewYearTarget(now) {
    const target = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    if (now >= target) target.setFullYear(now.getFullYear() + 1);
    return target;
  }
  const pad = (n) => String(n).padStart(2, '0');

  function updateClock() {
    const now = new Date();
    const diff = getNewYearTarget(now) - now;
    const wasUnlocked = unlocked;
    unlocked = diff <= 0;

    if (unlocked) {
      clockText.textContent = '✦ it’s our year';
      gateCountdown.innerHTML = '2027<span>✦</span>';
      gateLabel.textContent = 'the wish is ready';
      gateBox.classList.add('is-unlocked');
      openMidnight.disabled = false;
      openEarly.hidden = true;
      if (!wasUnlocked) {
        // midnight has turned — let the ripple run and a heart bloom once
        const gp = document.querySelector('.gate-pulse');
        if (gp) {
          gp.classList.add('is-awake');
          gp.querySelectorAll('i').forEach((ring) => {
            ring.style.animationIterationCount = '1';
            ring.style.animationDelay = `${Array.from(gp.children).indexOf(ring) * 0.32}s`;
          });
        }
        burstHeart(W * 0.5, H * 0.3, Math.min(1.1, W / 560));
        if (current === 5) setTimeout(() => goTo(6), 800);
      }
      return;
    }

    const total = Math.floor(diff / 1000);
    const pretty = `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
    clockText.textContent = `${pretty} to 2027`;
    gateCountdown.innerHTML = `${pad(Math.floor(total / 3600))}<span>:</span>${pad(Math.floor((total % 3600) / 60))}<span>:</span>${pad(total % 60)}`;
    gateLabel.textContent = 'until our year begins';
    openMidnight.disabled = true;
    openEarly.hidden = false;
  }
  updateClock();
  setInterval(updateClock, 1000);

  openMidnight.addEventListener('click', () => goTo(6));
  openEarly.addEventListener('click', () => goTo(6));

  /* ---------- 06 · Finale ---------- */
  const wishes = ['on its way to the stars ✦', 'I hope it comes true 🤍', 'I’d wish for you again ✦'];
  let wishIndex = 0;
  document.getElementById('makeWish').addEventListener('click', (e) => {
    wishNote.textContent = wishes[wishIndex % wishes.length];
    wishIndex++;
    addShooter();
    burst(W * 0.5, H * 0.28, 72);
    setTimeout(() => burst(W * 0.3, H * 0.36, 48), 300);
    setTimeout(() => burst(W * 0.7, H * 0.34, 48), 600);
    floatSparks(e.currentTarget, 6);
    chime(5);
  });

  document.getElementById('replay').addEventListener('click', () => {
    found.clear();
    document.querySelectorAll('.whisper').forEach((r) => r.classList.remove('is-found'));
    starCounter.textContent = '0 / 3';
    starsNext.disabled = true;
    foldedNote.classList.remove('is-open');
    foldedNote.setAttribute('aria-label', 'Unfold the letter');
    noteNext.hidden = true;
    dodgeText.textContent = '';
    dodgeText.classList.remove('is-visible');
    dodgeIndex = 0;
    wishNote.textContent = '';
    particles = [];
    if (confetti) confetti.innerHTML = '';
    goTo(0);
  });
})();
