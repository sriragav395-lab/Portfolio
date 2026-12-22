/**
 * Interactive Particle & Neural Constellation Background
 * Reacts subtly to pointer movement and skill card hover states.
 */
(function () {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let particles = [];
  let rafId = null;

  const mouse = { x: -9999, y: -9999, active: false };
  let boostEnergy = 0; // Subtle reaction when hovering skill cards

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initParticles();
  }

  function initParticles() {
    const count = Math.min(Math.floor((width * height) / 22000), 68);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      radius: Math.random() * 1.8 + 0.8,
      hue: Math.random() > 0.3 ? '0, 229, 255' : '37, 99, 235',
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    if (boostEnergy > 0) {
      boostEnergy = Math.max(0, boostEnergy - 0.02);
    }

    const linkDist = 135 + boostEnergy * 25;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (!prefersReducedMotion) {
        const speedMul = 1 + boostEnergy * 0.9;
        p.x += p.vx * speedMul;
        p.y += p.vy * speedMul;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        if (mouse.active) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 160 && dist > 1) {
            p.x -= (dx / dist) * 0.45;
            p.y -= (dy / dist) * 0.45;
          }
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + boostEnergy * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue}, ${0.48 + boostEnergy * 0.25})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist < linkDist) {
          const alpha = (1 - dist / linkDist) * (0.16 + boostEnergy * 0.1);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(0, 229, 255, ${alpha})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }
    }

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(draw);
    }
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  }, { passive: true });
  window.addEventListener('mouseleave', () => {
    mouse.active = false;
  });

  // Expose subtle energy boost for skill cards
  window.__boostParticles = () => {
    boostEnergy = 1;
  };

  resize();
  draw();

  window.addEventListener('beforeunload', () => {
    if (rafId) cancelAnimationFrame(rafId);
  });
})();
