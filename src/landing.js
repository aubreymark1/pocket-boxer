// Pocket Boxer — Cyberpunk Dynamic Hero & Interactive FX Engine
(function () {
  const body = document.body;
  const landing = document.getElementById('cyber-landing');
  const artStage = document.getElementById('cb-art-stage');
  const artImg = document.getElementById('cb-art-img');
  const fxCanvas = document.getElementById('cb-fx-canvas');
  const waveCanvas = document.getElementById('cb-wave-canvas');
  const simPunchBtn = document.getElementById('cb-sim-punch');
  const gForceVal = document.getElementById('cb-hud-gforce');
  const comboVal = document.getElementById('cb-hud-combo');
  const ratingVal = document.getElementById('cb-hud-rating');
  const backToLandingBtn = document.getElementById('btn-back-to-landing');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!landing) return;

  // Enter / Exit Cyberpunk Landing Mode
  function enterGame(modeBtnId) {
    body.classList.remove('landing-mode');
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (modeBtnId) {
      const targetBtn = document.getElementById(modeBtnId);
      if (targetBtn) {
        setTimeout(() => targetBtn.click(), 60);
      }
    }
  }

  function returnToLanding() {
    body.classList.add('landing-mode');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  document.querySelectorAll('[data-enter-game]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const modeBtnId = btn.getAttribute('data-mode-target');
      enterGame(modeBtnId || null);
    });
  });

  if (backToLandingBtn) {
    backToLandingBtn.addEventListener('click', returnToLanding);
  }

  // =========================================================================
  // 1. Dynamic Canvas FX over Generated Cyberpunk Glove Artwork
  //    (Kinetic Sparks + Holographic Shockwave Rings + Punch Burst)
  // =========================================================================
  let comboCount = 0;
  let currentG = 1.0;
  let waveSpike = 0;
  const rings = [];
  const sparks = [];

  if (fxCanvas && fxCanvas.getContext) {
    const ctx = fxCanvas.getContext('2d');
    let cw = 0;
    let ch = 0;

    function resizeFx() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = landing.querySelector('.cb-hero').clientWidth;
      ch = landing.querySelector('.cb-hero').clientHeight;
      fxCanvas.width = cw * dpr;
      fxCanvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnSparks(count, burst = false) {
      // Origin aligned with the generated glove impact point (~63% X, 48% Y)
      const ox = cw * 0.62;
      const oy = ch * 0.48;
      for (let i = 0; i < count; i++) {
        const angle = burst
          ? Math.random() * Math.PI * 2
          : Math.PI + (Math.random() - 0.5) * 1.4;
        const speed = burst ? 2.5 + Math.random() * 8.5 : 0.8 + Math.random() * 2.2;
        sparks.push({
          x: ox + (Math.random() - 0.5) * 36,
          y: oy + (Math.random() - 0.5) * 36,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: burst ? 0.022 + Math.random() * 0.02 : 0.01 + Math.random() * 0.014,
          size: burst ? 1.8 + Math.random() * 2.4 : 1 + Math.random() * 1.6,
          color: Math.random() > 0.45 ? '#17f1ff' : (Math.random() > 0.35 ? '#ff2aa6' : '#d7ff2f'),
        });
      }
    }

    function spawnRing(color, maxR, speed = 6.5) {
      rings.push({
        x: cw * 0.62,
        y: ch * 0.48,
        r: 24,
        maxR,
        speed,
        color,
        alpha: 0.9,
      });
    }

    // Ambient periodic shockwave ring
    setInterval(() => {
      if (!body.classList.contains('landing-mode') || reducedMotion) return;
      spawnRing(Math.random() > 0.5 ? '#17f1ff' : '#ff2aa6', Math.min(cw, ch) * 0.42, 3.2);
      spawnSparks(6, false);
    }, 1800);

    function triggerPunchImpact() {
      comboCount += 1;
      const peakG = (11.2 + Math.random() * 7.6).toFixed(1);
      currentG = Number(peakG);
      waveSpike = 1.0;

      const ratings = ['HEAVY HIT', 'CYBER KO', 'HYPER JAB', 'OVERDRIVE'];
      const rating = ratings[comboCount % ratings.length];

      if (gForceVal) gForceVal.textContent = `${peakG}G`;
      if (comboVal) comboVal.textContent = `x${comboCount}`;
      if (ratingVal) ratingVal.textContent = rating;

      // Recoil animation on generated image
      if (artStage) {
        artStage.classList.remove('punch-impact');
        void artStage.offsetWidth;
        artStage.classList.add('punch-impact');
        setTimeout(() => artStage.classList.remove('punch-impact'), 460);
      }

      spawnRing('#17f1ff', Math.min(cw, ch) * 0.62, 10.5);
      spawnRing('#ff2aa6', Math.min(cw, ch) * 0.48, 8.2);
      spawnSparks(42, true);
    }

    if (simPunchBtn) {
      simPunchBtn.addEventListener('click', triggerPunchImpact);
    }

    window.addEventListener('keydown', (e) => {
      if (body.classList.contains('landing-mode') && e.code === 'Space') {
        e.preventDefault();
        triggerPunchImpact();
      }
    });

    function drawFx() {
      if (body.classList.contains('landing-mode')) {
        ctx.clearRect(0, 0, cw, ch);

        // Rings
        for (let i = rings.length - 1; i >= 0; i--) {
          const rg = rings[i];
          rg.r += rg.speed;
          rg.alpha = Math.max(0, 1 - rg.r / rg.maxR);
          if (rg.alpha <= 0.01) {
            rings.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
          ctx.strokeStyle = rg.color;
          ctx.globalAlpha = rg.alpha * 0.72;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // Sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vx *= 0.97;
          sp.vy *= 0.97;
          sp.life -= sp.decay;
          if (sp.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.moveTo(sp.x, sp.y);
          ctx.lineTo(sp.x - sp.vx * 2.2, sp.y - sp.vy * 2.2);
          ctx.strokeStyle = sp.color;
          ctx.globalAlpha = sp.life;
          ctx.lineWidth = sp.size;
          ctx.lineCap = 'round';
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      if (!reducedMotion) requestAnimationFrame(drawFx);
    }

    resizeFx();
    window.addEventListener('resize', resizeFx);
    spawnSparks(18, false);
    drawFx();

    // Mouse parallax on generated artwork
    const heroEl = landing.querySelector('.cb-hero');
    if (heroEl && artImg && !reducedMotion) {
      heroEl.addEventListener('mousemove', (e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        artImg.style.transform = `scale(1.05) translate3d(${(-nx * 14).toFixed(1)}px, ${(-ny * 10).toFixed(1)}px, 0)`;
      });
      heroEl.addEventListener('mouseleave', () => {
        artImg.style.transform = '';
      });
    }
  }

  // =========================================================================
  // 2. Live 3-Axis Accelerometer Telemetry Waveform in HUD
  // =========================================================================
  if (waveCanvas && waveCanvas.getContext) {
    const wctx = waveCanvas.getContext('2d');
    let phase = 0;
    function drawWave() {
      if (body.classList.contains('landing-mode')) {
        const w = waveCanvas.width;
        const h = waveCanvas.height;
        wctx.clearRect(0, 0, w, h);
        phase += 0.14;
        waveSpike *= 0.93;
        if (currentG > 1.05) currentG = Math.max(1.0, currentG - 0.18);

        const amp = 6 + waveSpike * 20;
        const lines = [
          { color: '#17f1ff', freq: 0.06, offset: 0 },
          { color: '#ff2aa6', freq: 0.085, offset: 1.8 },
          { color: '#d7ff2f', freq: 0.045, offset: 3.4 },
        ];

        for (const ln of lines) {
          wctx.beginPath();
          for (let x = 0; x <= w; x += 4) {
            const env = Math.sin((x / w) * Math.PI);
            const y = h / 2 + Math.sin(x * ln.freq + phase + ln.offset) * amp * env;
            if (x === 0) wctx.moveTo(x, y);
            else wctx.lineTo(x, y);
          }
          wctx.strokeStyle = ln.color;
          wctx.lineWidth = 1.5;
          wctx.stroke();
        }
      }
      if (!reducedMotion) requestAnimationFrame(drawWave);
    }
    drawWave();
  }

  // =========================================================================
  // 3. Tagline Word Reveal & 3D Tilt Mode Cards
  // =========================================================================
  const tagWords = Array.from(document.querySelectorAll('.cb-tag-word'));
  const tagWrap = document.getElementById('cb-tagline-wrap');
  if (tagWrap && tagWords.length) {
    function updateTag() {
      if (reducedMotion) {
        tagWords.forEach((w) => w.classList.add('revealed'));
        return;
      }
      const rect = tagWrap.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (vh * 0.45)));
      const count = Math.ceil(p * tagWords.length);
      tagWords.forEach((w, i) => w.classList.toggle('revealed', i < count));
    }
    window.addEventListener('scroll', () => requestAnimationFrame(updateTag), { passive: true });
    updateTag();
  }

  document.querySelectorAll('.cb-mode-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      if (reducedMotion) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.transform = `rotateX(${((0.5 - py) * 10).toFixed(2)}deg) rotateY(${((px - 0.5) * 10).toFixed(2)}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();
