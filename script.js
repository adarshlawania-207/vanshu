/* ============================================================
   A little world for Vanshu — made by Adarsh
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
  const openMidnight = document.getElementById('openMidnight');
  const openEarly = document.getElementById('openEarly');
  const midnightBox = document.querySelector('.midnight');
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

  function playTone(freq, delay = 0, duration = 1.1, volume = 0.045) {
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
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    overGain.gain.setValueAtTime(0.0001, t);
    overGain.gain.exponentialRampToValueAtTime(volume * 0.18, t + 0.01);
    overGain.gain.exponentialRampToValueAtTime(0.0001, t + duration * 0.6);

    osc.connect(gain).connect(ctx.destination);
    overtone.connect(overGain).connect(ctx.destination);
    osc.start(t); overtone.start(t);
    osc.stop(t + duration + 0.05); overtone.stop(t + duration + 0.05);
  }

  function chime(step = 0) {
    playTone(SCALE[step % SCALE.length], 0, 1.1, 0.045);
    playTone(SCALE[(step + 2) % SCALE.length], 0.09, 1.2, 0.025);
  }

  function finaleChord() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      playTone(f, i * 0.11, 2.2, 0.035);
    });
  }

  soundToggle.addEventListener('click', () => {
    soundOn = !soundOn;
    soundToggle.classList.toggle('is-muted', !soundOn);
    soundIcon.textContent = soundOn ? '♫' : '♪';
    soundToggle.setAttribute('aria-label', soundOn ? 'Mute chimes' : 'Unmute chimes');
    if (soundOn) chime(2);
  });

  /* ---------- Canvas: starfield + fireworks + shooting stars ---------- */
  const sky = document.getElementById('sky');
  const skyCtx = sky.getContext('2d');
  const fw = document.getElementById('fireworks');
  const fwCtx = fw.getContext('2d');

  let W = 0, H = 0, dpr = 1;
  let stars = [];
  let shooters = [];
  let particles = [];
  let nextShooter = performance.now() + 4000;

  const COLORS = ['#f3d29b', '#fff1d4', '#f0a8bd', '#ffd9e3', '#e8c7ff'];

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

    const count = reducedMotion ? 45 : Math.min(180, Math.floor((W * H) / 8000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.35 + 0.25,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.0012 + 0.0004,
      warm: Math.random() > 0.65
    }));
  }
  window.addEventListener('resize', resize);
  resize();

  function addShooter() {
    shooters.push({
      x: Math.random() * W * 0.8 + W * 0.1,
      y: Math.random() * H * 0.35,
      vx: (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 3),
      vy: 2.5 + Math.random() * 2,
      life: 1
    });
  }

  function burst(x, y, count = 68) {
    if (reducedMotion) return;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const accent = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
      const speed = 1.6 + Math.random() * 4.4;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.008 + Math.random() * 0.009,
        size: Math.random() * 2 + 0.8,
        color: Math.random() > 0.3 ? color : accent
      });
    }
    if (particles.length > 900) particles.splice(0, particles.length - 900);
  }

  function animate(now) {
    // Sky
    skyCtx.clearRect(0, 0, W, H);
    for (const s of stars) {
      const twinkle = reducedMotion ? 0.65 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * s.speed + s.phase));
      skyCtx.beginPath();
      skyCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      skyCtx.fillStyle = s.warm
        ? `rgba(243, 210, 155, ${twinkle * 0.75})`
        : `rgba(248, 242, 232, ${twinkle * 0.65})`;
      skyCtx.fill();
    }

    if (!reducedMotion && now > nextShooter) {
      addShooter();
      nextShooter = now + 6000 + Math.random() * 9000;
    }
    shooters = shooters.filter((sh) => {
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.life -= 0.018;
      if (sh.life <= 0) return false;
      const tail = 12;
      const grad = skyCtx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * tail, sh.y - sh.vy * tail);
      grad.addColorStop(0, `rgba(255, 244, 222, ${sh.life})`);
      grad.addColorStop(1, 'rgba(255, 244, 222, 0)');
      skyCtx.strokeStyle = grad;
      skyCtx.lineWidth = 1.6;
      skyCtx.beginPath();
      skyCtx.moveTo(sh.x, sh.y);
      skyCtx.lineTo(sh.x - sh.vx * tail, sh.y - sh.vy * tail);
      skyCtx.stroke();
      return true;
    });

    // Fireworks
    fwCtx.clearRect(0, 0, W, H);
    if (current === 6 && !reducedMotion && now - lastAutoBurst > 1500) {
      lastAutoBurst = now;
      burst(W * (0.18 + Math.random() * 0.64), H * (0.18 + Math.random() * 0.38));
    }
    particles = particles.filter((p) => {
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 0.045;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) return false;
      fwCtx.globalAlpha = Math.max(0, p.alpha);
      fwCtx.fillStyle = p.color;
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fwCtx.fill();
      fwCtx.globalAlpha = 1;
      return true;
    });

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  /* ---------- Floating hearts ---------- */
  function floatHearts(originEl, amount = 12) {
    if (reducedMotion) return;
    const rect = originEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const glyphs = ['♥', '✦', '🤍'];
    for (let i = 0; i < amount; i++) {
      const el = document.createElement('span');
      el.className = 'floater';
      el.textContent = glyphs[i % glyphs.length];
      el.style.left = `${cx + (Math.random() - 0.5) * 90}px`;
      el.style.top = `${cy + (Math.random() - 0.5) * 40}px`;
      el.style.setProperty('--rot', `${(Math.random() - 0.5) * 90}deg`);
      el.style.animationDelay = `${Math.random() * 0.35}s`;
      floaters.appendChild(el);
      setTimeout(() => el.remove(), 3000);
    }
  }

  /* ---------- Scene navigation ---------- */
  const dots = scenes.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'progress__dot';
    dot.setAttribute('aria-label', `Chapter ${i}`);
    dot.addEventListener('click', () => {
      if (i <= maxVisited) goTo(i);
    });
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

    if (index === 6) {
      finaleChord();
      lastAutoBurst = performance.now() - 1400;
      burst(W * 0.25, H * 0.32);
      setTimeout(() => burst(W * 0.75, H * 0.3), 280);
      setTimeout(() => burst(W * 0.5, H * 0.22), 600);
    } else {
      chime(index);
    }
  }

  document.getElementById('breakSeal').addEventListener('click', (e) => {
    floatHearts(e.currentTarget, 8);
    goTo(1);
  });

  document.querySelectorAll('[data-next]').forEach((btn) => {
    btn.addEventListener('click', () => goTo(Number(btn.dataset.next)));
  });

  /* ---------- 02 · Three secrets ---------- */
  const found = new Set();
  document.querySelectorAll('.star-card').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.dataset.star;
      if (!found.has(id)) {
        found.add(id);
        card.classList.add('is-found');
        chime(found.size + 1);
        floatHearts(card, 4);
        starCounter.textContent = `${found.size} of 3 secrets found`;
        if (found.size === 3) {
          starsNext.disabled = false;
          setTimeout(() => chime(5), 260);
        }
      }
    });
  });

  /* ---------- 03 · Folded note ---------- */
  foldedNote.addEventListener('click', () => {
    const open = foldedNote.classList.toggle('is-open');
    if (open) {
      noteNext.hidden = false;
      chime(3);
      floatHearts(foldedNote, 6);
      foldedNote.setAttribute('aria-label', 'Note unfolded');
    }
  });

  /* ---------- 04 · The question ---------- */
  const dodges = [
    'Nice try, Adarsh. Ask me properly 😌',
    'Hmm… one more time, and I might consider it 🤍',
    'Okay, okay… you know I’m going to say yes, right? ✦',
    'Last chance to ask me nicely 😄'
  ];
  let dodgeIndex = 0;
  askAgain.addEventListener('click', () => {
    dodgeText.textContent = dodges[dodgeIndex % dodges.length];
    dodgeText.classList.add('is-visible');
    dodgeIndex++;
    chime(dodgeIndex + 1);
    sayYes.style.transform = 'scale(1.06)';
    setTimeout(() => { sayYes.style.transform = ''; }, 300);
  });
  sayYes.addEventListener('click', (e) => {
    floatHearts(e.currentTarget, 18);
    chime(4);
    setTimeout(() => goTo(5), 420);
  });

  /* ---------- 05 · Midnight countdown ---------- */
  function getNewYearTarget(now) {
    const target = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    if (now >= target) target.setFullYear(now.getFullYear() + 1);
    return target;
  }

  const pad = (n) => String(n).padStart(2, '0');

  function updateClock() {
    const now = new Date();
    const target = getNewYearTarget(now);
    const diff = target - now;
    const wasUnlocked = unlocked;
    unlocked = diff <= 0;

    if (unlocked) {
      clockText.textContent = '✦ it’s our new year';
      gateCountdown.innerHTML = '2027<span>✦</span>';
      gateLabel.textContent = 'the wish is ready for you';
      midnightBox.classList.add('is-unlocked');
      openMidnight.disabled = false;
      openEarly.hidden = true;

      // The last secret opens on its own the moment midnight strikes.
      if (!wasUnlocked && current === 5) {
        setTimeout(() => goTo(6), 500);
      }
      return;
    }

    const total = Math.floor(diff / 1000);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    const pretty = `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    clockText.textContent = `${pretty} to 2027`;
    gateCountdown.innerHTML = `${pad(hrs)}<span>:</span>${pad(mins)}<span>:</span>${pad(secs)}`;
    gateLabel.textContent = 'until our new year begins';
    openMidnight.disabled = true;
    openEarly.hidden = false;
  }
  updateClock();
  setInterval(updateClock, 1000);

  openMidnight.addEventListener('click', () => goTo(6));
  openEarly.addEventListener('click', () => goTo(6));

  /* ---------- 06 · Finale ---------- */
  const wishes = [
    'Your wish is on its way to the stars ✦',
    'I hope it comes true, Vanshu 🤍',
    'For what it’s worth… I’d wish for you again. ✦'
  ];
  let wishIndex = 0;
  document.getElementById('makeWish').addEventListener('click', (e) => {
    wishNote.textContent = wishes[wishIndex % wishes.length];
    wishIndex++;
    addShooter();
    burst(W * 0.5, H * 0.3, 90);
    setTimeout(() => burst(W * 0.3, H * 0.38, 55), 260);
    setTimeout(() => burst(W * 0.7, H * 0.36, 55), 520);
    floatHearts(e.currentTarget, 8);
    chime(5);
  });

  document.getElementById('replay').addEventListener('click', () => {
    found.clear();
    document.querySelectorAll('.star-card').forEach((c) => c.classList.remove('is-found'));
    starCounter.textContent = '0 of 3 secrets found';
    starsNext.disabled = true;
    foldedNote.classList.remove('is-open');
    foldedNote.setAttribute('aria-label', 'Unfold the note');
    noteNext.hidden = true;
    dodgeText.textContent = '';
    dodgeText.classList.remove('is-visible');
    dodgeIndex = 0;
    wishNote.textContent = '';
    particles = [];
    goTo(0);
  });
})();
