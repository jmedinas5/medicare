/* ═══════════════════════════════════════
   MediCare360 — script.js
   Interactivity & animations
═══════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // ── 1. HAMBURGER MENU ───────────────
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  hamburger?.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
  navLinks?.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => navLinks.classList.remove('open'))
  );


  // ── 2. ANIMATED STAT COUNTERS ───────
  const stats = document.querySelectorAll('.stat');
  const targets = [4, 3, 4, 10];
  let animated = false;

  function animateCounters() {
    if (animated) return;
    animated = true;
    stats.forEach((stat, i) => {
      const target = targets[i];
      const label  = stat.querySelector('span').textContent;
      let current  = 0;
      const step   = Math.ceil(target / 30);
      const timer  = setInterval(() => {
        current += step;
        if (current >= target) { current = target; clearInterval(timer); }
        stat.childNodes[0].textContent = current + ' ';
      }, 40);
    });
  }

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) {
    new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) animateCounters();
    }, { threshold: 0.4 }).observe(heroStats);
  }


  // ── 3. DESIGN THINKING CAROUSEL ─────
  const dtSteps  = document.querySelectorAll('.dt-step');
  const dotsWrap = document.getElementById('dtDots');
  const btnPrev  = document.getElementById('dtPrev');
  const btnNext  = document.getElementById('dtNext');
  let current    = 0;

  function buildDots() {
    dtSteps.forEach((_, i) => {
      const d = document.createElement('div');
      d.className = 'dot' + (i === 0 ? ' active' : '');
      d.addEventListener('click', () => goTo(i));
      dotsWrap?.appendChild(d);
    });
  }

  function goTo(index) {
    dtSteps[current].classList.remove('active');
    dotsWrap?.querySelectorAll('.dot')[current].classList.remove('active');
    current = (index + dtSteps.length) % dtSteps.length;
    dtSteps[current].classList.add('active');
    dotsWrap?.querySelectorAll('.dot')[current].classList.add('active');
  }

  btnNext?.addEventListener('click', () => goTo(current + 1));
  btnPrev?.addEventListener('click', () => goTo(current - 1));
  buildDots();

  // Auto-advance every 6 s
  let dtTimer = setInterval(() => goTo(current + 1), 6000);
  document.querySelector('.dt-timeline')?.addEventListener('mouseenter', () => clearInterval(dtTimer));
  document.querySelector('.dt-timeline')?.addEventListener('mouseleave', () => {
    dtTimer = setInterval(() => goTo(current + 1), 6000);
  });


  // ── 4. INTERVIEW FILTER ─────────────
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards      = document.querySelectorAll('.interview-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !show);
        if (show) card.style.animation = 'fadeIn 0.3s ease';
      });
    });
  });


  // ── 5. PERSONAS TABS ─────────────────
  const personaTabs   = document.querySelectorAll('.persona-tab');
  const personaPanels = document.querySelectorAll('.persona-panel');

  personaTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      personaTabs.forEach(t => t.classList.remove('active'));
      personaPanels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const idx = tab.dataset.persona;
      document.getElementById('persona-' + idx)?.classList.add('active');
    });
  });


  // ── 6. EMOTION CURVE CANVAS ─────────
  const canvas = document.getElementById('emotionChart');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const W   = canvas.width;
    const H   = canvas.height;

    // Emotional values (0=worst, 100=best) per stage
    const points = [
      { x: 0.12, y: 0.5,  label: 'Recepción',  emotion: 'Neutral' },
      { x: 0.38, y: 0.75, label: 'Búsqueda',   emotion: 'Frustración' },
      { x: 0.62, y: 0.65, label: 'Diagnóstico', emotion: 'Ansiedad' },
      { x: 0.88, y: 0.85, label: 'Prescripción',emotion: 'Alta Frustración' },
    ];

    function drawCurve() {
      ctx.clearRect(0, 0, W, H);

      const px = points.map(p => ({ x: p.x * W, y: p.y * H }));

      // Grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = 1;
      [0.25, 0.5, 0.75].forEach(y => {
        ctx.beginPath();
        ctx.moveTo(0, y * H);
        ctx.lineTo(W, y * H);
        ctx.stroke();
      });

      // Gradient fill under curve
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, 'rgba(231,111,0,0.30)');
      grad.addColorStop(1, 'rgba(231,111,0,0)');

      ctx.beginPath();
      ctx.moveTo(px[0].x, px[0].y);
      for (let i = 1; i < px.length; i++) {
        const cp1x = (px[i-1].x + px[i].x) / 2;
        ctx.bezierCurveTo(cp1x, px[i-1].y, cp1x, px[i].y, px[i].x, px[i].y);
      }
      ctx.lineTo(px[px.length-1].x, H);
      ctx.lineTo(px[0].x, H);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Curve line
      ctx.beginPath();
      ctx.moveTo(px[0].x, px[0].y);
      for (let i = 1; i < px.length; i++) {
        const cp1x = (px[i-1].x + px[i].x) / 2;
        ctx.bezierCurveTo(cp1x, px[i-1].y, cp1x, px[i].y, px[i].x, px[i].y);
      }
      ctx.strokeStyle = '#e76f00';
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Points + labels
      points.forEach((p, i) => {
        const x = p.x * W;
        const y = p.y * H;

        // Ring
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#e76f00';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Label above
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.font = '600 11px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.label, x, y - 18);

        // Emotion below
        ctx.fillStyle = '#ffb86c';
        ctx.font = '500 10px DM Sans, sans-serif';
        ctx.fillText(p.emotion, x, y + 24);
      });

      // Y-axis labels
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = '500 10px DM Sans, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Máx frustración', 4, H * 0.9);
      ctx.fillText('Neutro', 4, H * 0.52);
    }

    drawCurve();
  }


  // ── 7. SCAMPER HOVER HIGHLIGHT ──────
  document.querySelectorAll('.scamper-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      document.querySelectorAll('.scamper-card').forEach(c => {
        c.style.opacity = c === card ? '1' : '0.55';
      });
    });
    card.addEventListener('mouseleave', () => {
      document.querySelectorAll('.scamper-card').forEach(c => c.style.opacity = '1');
    });
  });


  // ── 8. SURVEY ───────────────────────
  const surveySubmit = document.getElementById('surveySubmit');
  const surveyResult = document.getElementById('surveyResult');
  const resultLabels = {
    agenda:     'Agendamiento digital de citas',
    voz:        'Comandos de voz para médicos',
    triaje:     'Pre-triaje con Chatbot IA',
    emergencia: 'Modo Emergencia MIAC',
    historial:  'Historial clínico unificado',
  };
  // Simulated vote counts
  const votes = { agenda: 34, voz: 28, triaje: 41, emergencia: 19, historial: 38 };

  surveySubmit?.addEventListener('click', () => {
    const selected = document.querySelector('input[name="feature"]:checked');
    if (!selected) {
      surveySubmit.textContent = '⚠ Selecciona una opción primero';
      setTimeout(() => surveySubmit.textContent = 'Enviar respuesta', 2000);
      return;
    }
    const val = selected.value;
    votes[val]++;
    const total = Object.values(votes).reduce((a, b) => a + b, 0);

    let html = `<h4 style="margin-bottom:1rem;color:var(--text)">📊 Resultados (${total} votos totales)</h4>`;
    const sorted = Object.entries(votes).sort((a, b) => b[1] - a[1]);
    sorted.forEach(([key, count]) => {
      const pct  = Math.round((count / total) * 100);
      const isMe = key === val;
      html += `
        <div style="margin-bottom:.75rem">
          <div style="display:flex;justify-content:space-between;font-size:.88rem;margin-bottom:.3rem">
            <span style="color:var(--text);font-weight:${isMe?'600':'400'}">${resultLabels[key]}${isMe ? ' ← tu voto' : ''}</span>
            <span style="color:var(--teal);font-weight:600">${pct}%</span>
          </div>
          <div style="height:8px;background:#e8e8e8;border-radius:99px;overflow:hidden">
            <div style="height:100%;width:${pct}%;background:${isMe ? 'var(--orange)' : 'var(--teal)'};border-radius:99px;transition:width .8s ease"></div>
          </div>
        </div>`;
    });

    surveyResult.innerHTML = html;
    surveyResult.classList.remove('hidden');
    surveySubmit.textContent = '✓ Voto registrado';
    surveySubmit.disabled = true;
    surveySubmit.style.background = '#888';
    document.querySelector('input[name="feature"]:checked').closest('.survey-opt').style.background = '#e8f7f5';
  });


  // ── 9. SCROLL REVEAL ────────────────
  const revealEls = document.querySelectorAll(
    '.info-card, .dt-step, .interview-card, .persona-card, .journey-step, .scamper-card, .feature-card, .team-card, .pd-block'
  );
  revealEls.forEach(el => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 60);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  revealEls.forEach(el => revealObserver.observe(el));


  // ── 10. ACTIVE NAV HIGHLIGHT ────────
  const sections = document.querySelectorAll('section[id], header[id]');
  const navAs    = document.querySelectorAll('.nav-links a');

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAs.forEach(a => a.classList.remove('active-nav'));
        const link = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        link?.classList.add('active-nav');
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => navObserver.observe(s));

  // Inject active nav style
  const navStyle = document.createElement('style');
  navStyle.textContent = '.nav-links a.active-nav { color: var(--teal-light) !important; }';
  document.head.appendChild(navStyle);

});