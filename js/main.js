/**
 * Sri Raghavendra C — Portfolio Main Interactions & Animations
 */
(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. PRELOADER
     ======================================================================== */
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.getElementById('preloaderBar');

  function finishPreloader() {
    if (!preloader) return;
    if (preloaderBar) preloaderBar.style.width = '100%';
    setTimeout(() => {
      preloader.classList.add('hidden');
      initHeroEntrance();
    }, prefersReducedMotion ? 50 : 320);
  }

  if (preloaderBar) preloaderBar.style.width = '65%';
  if (document.readyState === 'complete') {
    finishPreloader();
  } else {
    window.addEventListener('load', finishPreloader, { once: true });
    // Safety fallback so preloader never blocks if a third-party font/CDN is slow
    setTimeout(finishPreloader, 1800);
  }

  /* ========================================================================
     2. LUCIDE ICONS & YEAR
     ======================================================================== */
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ========================================================================
     3. NAVBAR SCROLL, ACTIVE INDICATOR & MOBILE DRAWER
     ======================================================================== */
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const navIndicator = document.getElementById('navIndicator');
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-link'));

  function moveNavIndicator(activeLink) {
    if (!navIndicator || !activeLink || window.innerWidth <= 860) return;
    const parent = activeLink.parentElement;
    if (!parent) return;
    const left = activeLink.offsetLeft - 5.6; // account for .nav-links padding
    navIndicator.style.width = `${activeLink.offsetWidth}px`;
    navIndicator.style.transform = `translateX(${Math.max(0, left)}px)`;
  }

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    if (navbar) navbar.classList.toggle('scrolled', scrollTop > 24);

    // Active section detection
    const sections = ['home', 'about', 'skills', 'projects', 'education', 'contact'];
    let currentId = 'home';
    for (const id of sections) {
      const sec = document.getElementById(id);
      if (sec) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.38) {
          currentId = id;
        }
      }
    }

    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === currentId;
      link.classList.toggle('active', isMatch);
      if (isMatch) moveNavIndicator(link);
    });
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', () => {
    const active = document.querySelector('.nav-link.active');
    if (active) moveNavIndicator(active);
  });
  updateScrollUI();

  if (mobileToggle && mobileDrawer) {
    const toggleDrawer = (forceClose = false) => {
      const isOpen = forceClose ? false : !mobileDrawer.classList.contains('open');
      mobileDrawer.classList.toggle('open', isOpen);
      mobileToggle.classList.toggle('open', isOpen);
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
      mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    mobileToggle.addEventListener('click', () => toggleDrawer());
    mobileLinks.forEach((link) => link.addEventListener('click', () => toggleDrawer(true)));
  }

  /* ========================================================================
     4. TYPING EFFECT
     ======================================================================== */
  const typingEl = document.getElementById('typingText');
  const roles = [
    'Aspiring AI/ML Engineer',
    'Python Developer',
    'Data Analytics Enthusiast',
    'Frontend Developer',
    'Exploring SAP ABAP Development',
  ];

  if (typingEl) {
    if (prefersReducedMotion) {
      typingEl.textContent = roles[0];
    } else {
      let roleIdx = 0;
      let charIdx = 0;
      let isDeleting = false;

      function tickTyping() {
        const current = roles[roleIdx];
        if (isDeleting) {
          charIdx--;
          typingEl.textContent = current.slice(0, charIdx);
        } else {
          charIdx++;
          typingEl.textContent = current.slice(0, charIdx);
        }

        let delay = isDeleting ? 38 : 72;
        if (!isDeleting && charIdx === current.length) {
          delay = 1800;
          isDeleting = true;
        } else if (isDeleting && charIdx === 0) {
          isDeleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          delay = 360;
        }
        setTimeout(tickTyping, delay);
      }
      tickTyping();
    }
  }

  /* ========================================================================
     5. CUSTOM CURSOR, MOUSE GLOW & MAGNETIC BUTTONS
     ======================================================================== */
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const mouseGlow = document.getElementById('mouseGlow');

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion) {
    let ringX = 0;
    let ringY = 0;
    let targetX = 0;
    let targetY = 0;

    window.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (cursorDot) {
        cursorDot.style.opacity = '1';
        cursorDot.style.left = `${targetX}px`;
        cursorDot.style.top = `${targetY}px`;
      }
      if (cursorRing) cursorRing.style.opacity = '1';
      if (mouseGlow) {
        mouseGlow.style.left = `${targetX}px`;
        mouseGlow.style.top = `${targetY}px`;
      }
    }, { passive: true });

    function followRing() {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      if (cursorRing) {
        cursorRing.style.left = `${ringX}px`;
        cursorRing.style.top = `${ringY}px`;
      }
      requestAnimationFrame(followRing);
    }
    followRing();

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, button, .filter-btn, .project-card, .skill-category-card')) {
        cursorRing && cursorRing.classList.add('active');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('a, button, .filter-btn, .project-card, .skill-category-card')) {
        cursorRing && cursorRing.classList.remove('active');
      }
    });

    // Magnetic button interactions
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ========================================================================
     6. 3D TILT CARDS & SKILL PARTICLE REACTION
     ======================================================================== */
  function attachTiltListeners() {
    if (prefersReducedMotion || !window.matchMedia('(hover: hover)').matches) return;
    document.querySelectorAll('.tilt-card').forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = 'true';

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }
  attachTiltListeners();

  document.querySelectorAll('.interactive-skill-card').forEach((card) => {
    card.addEventListener('mouseenter', () => {
      if (typeof window.__boostParticles === 'function') window.__boostParticles();
    });
  });

  /* ========================================================================
     7. PROJECTS DATA, RENDERING, FILTERS & MODAL
     ======================================================================== */
  const projectsData = [
    {
      id: 'pc-builder-pro',
      title: 'PC Component Picker (PC Builder Pro)',
      category: 'javascript',
      featured: true,
      badge: 'Featured Web Application',
      tech: ['HTML', 'CSS', 'JavaScript'],
      shortDesc:
        'A web-based application that helps users select compatible PC components such as processors, motherboards, RAM, storage devices, and graphics cards. Includes component compatibility checks and user-friendly interactions to simplify PC building.',
      highlights: [
        'Assists users in building a customized PC configuration based on requirements and budget',
        'Implements component compatibility checks across CPU, motherboard, RAM, storage, and GPU',
        'Clean, interactive user interface simplifying the PC building workflow',
      ],
      githubUrl: 'https://github.com/sriragav395-lab/pc-builder-pro',
      previewHtml: `
        <div class="ui-mockup">
          <div class="mockup-bar">
            <span class="mockup-dot dot-r"></span>
            <span class="mockup-dot dot-y"></span>
            <span class="mockup-dot dot-g"></span>
            <span style="margin-left:6px;">pc-builder-pro — compatibility-engine</span>
          </div>
          <div class="mockup-content" style="display:grid;gap:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-radius:6px;background:rgba(0,229,255,0.08);border:1px solid rgba(0,229,255,0.28);">
              <span style="color:#cbd5e1;">CPU + Motherboard</span>
              <span style="color:#34d399;font-weight:600;">Compatible</span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-radius:6px;background:rgba(37,99,235,0.1);border:1px solid rgba(37,99,235,0.3);">
              <span style="color:#cbd5e1;">RAM + Storage + GPU</span>
              <span style="color:#00e5ff;font-weight:600;">Verified</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding:4px 2px;color:#94a3b8;font-size:0.7rem;">
              <span>Budget Filter: Active</span>
              <span style="color:#c4b5fd;">Ready to Build</span>
            </div>
          </div>
        </div>
      `,
    },
    {
      id: 'rps-game',
      title: 'Rock, Paper, Scissors Game',
      category: 'javascript',
      featured: false,
      badge: 'Frontend JavaScript Project',
      tech: ['HTML', 'CSS', 'JavaScript'],
      shortDesc:
        'A browser-based game where users play against the computer. Uses JavaScript for random computer choices, game logic, and result display.',
      highlights: [
        'Random computer move generation using JavaScript',
        'Conditional comparison logic to determine win, loss, or draw',
        'Dynamic DOM updates displaying choices and match results',
      ],
      githubUrl: null,
      previewHtml: `
        <div class="ui-mockup">
          <div class="mockup-bar">
            <span class="mockup-dot dot-r"></span>
            <span class="mockup-dot dot-y"></span>
            <span class="mockup-dot dot-g"></span>
            <span style="margin-left:6px;">rock-paper-scissors.html</span>
          </div>
          <div class="mockup-content" style="text-align:center;">
            <div style="display:flex;justify-content:center;gap:10px;margin-bottom:10px;">
              <span style="padding:6px 12px;border-radius:8px;background:rgba(0,229,255,0.12);border:1px solid rgba(0,229,255,0.3);color:#00e5ff;">Rock</span>
              <span style="padding:6px 12px;border-radius:8px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);">Paper</span>
              <span style="padding:6px 12px;border-radius:8px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);">Scissors</span>
            </div>
            <div style="padding:6px;border-radius:6px;background:rgba(16,185,129,0.12);color:#6ee7b7;font-size:0.72rem;">
              Player vs Computer &bull; Result Displayed Dynamically
            </div>
          </div>
        </div>
      `,
    },
    {
      id: 'todo-app',
      title: 'To-Do List Application',
      category: 'javascript',
      featured: false,
      badge: 'Frontend JavaScript Project',
      tech: ['HTML', 'CSS', 'JavaScript'],
      shortDesc:
        'A task management application that allows users to add tasks, remove completed tasks, and dynamically update the interface.',
      highlights: [
        'Handles user input to add new tasks dynamically',
        'Supports removing completed tasks with instant UI updates',
        'Clean, easy-to-use interface built with HTML, CSS, and DOM manipulation',
      ],
      githubUrl: null,
      previewHtml: `
        <div class="ui-mockup">
          <div class="mockup-bar">
            <span class="mockup-dot dot-r"></span>
            <span class="mockup-dot dot-y"></span>
            <span class="mockup-dot dot-g"></span>
            <span style="margin-left:6px;">todo-list-app</span>
          </div>
          <div class="mockup-content" style="display:grid;gap:6px;">
            <div style="padding:5px 8px;border-radius:6px;background:rgba(255,255,255,0.05);display:flex;justify-content:space-between;">
              <span>Practice Python &amp; SQL</span>
              <span style="color:#00e5ff;">+ Add</span>
            </div>
            <div style="padding:5px 8px;border-radius:6px;background:rgba(0,229,255,0.08);display:flex;justify-content:space-between;color:#cbd5e1;">
              <span>Review ML Fundamentals</span>
              <span style="color:#f87171;">Remove</span>
            </div>
          </div>
        </div>
      `,
    },
    {
      id: 'youtube-clone',
      title: 'YouTube Clone Design',
      category: 'html-css',
      featured: false,
      badge: 'HTML & CSS UI Recreation',
      tech: ['HTML', 'CSS'],
      shortDesc:
        'A frontend recreation of the YouTube homepage featuring navigation, sidebar, and video thumbnail layouts.',
      highlights: [
        'Top navigation bar and structured sidebar layout',
        'Responsive grid of video thumbnails using CSS layout techniques',
        'Practised page structure, styling, and visual hierarchy',
      ],
      githubUrl: null,
      previewHtml: `
        <div class="ui-mockup">
          <div class="mockup-bar">
            <span class="mockup-dot dot-r"></span>
            <span class="mockup-dot dot-y"></span>
            <span class="mockup-dot dot-g"></span>
            <span style="margin-left:6px;">youtube-ui-layout</span>
          </div>
          <div class="mockup-content" style="display:grid;grid-template-columns:46px 1fr;gap:8px;">
            <div style="background:rgba(255,255,255,0.04);border-radius:6px;padding:6px;display:grid;gap:6px;">
              <div style="height:6px;background:rgba(0,229,255,0.4);border-radius:3px;"></div>
              <div style="height:6px;background:rgba(255,255,255,0.12);border-radius:3px;"></div>
              <div style="height:6px;background:rgba(255,255,255,0.12);border-radius:3px;"></div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
              <div style="height:36px;border-radius:6px;background:rgba(239,68,68,0.18);border:1px solid rgba(239,68,68,0.3);"></div>
              <div style="height:36px;border-radius:6px;background:rgba(37,99,235,0.18);border:1px solid rgba(37,99,235,0.3);"></div>
              <div style="height:36px;border-radius:6px;background:rgba(0,229,255,0.14);border:1px solid rgba(0,229,255,0.28);"></div>
              <div style="height:36px;border-radius:6px;background:rgba(139,92,246,0.16);border:1px solid rgba(139,92,246,0.28);"></div>
            </div>
          </div>
        </div>
      `,
    },
    {
      id: 'spotify-clone',
      title: 'Spotify Clone Design',
      category: 'html-css',
      featured: false,
      badge: 'HTML & CSS UI Recreation',
      tech: ['HTML', 'CSS'],
      shortDesc:
        'A frontend recreation of the Spotify web player featuring navigation, playlist sections, and music player interface styling.',
      highlights: [
        'Navigation sidebar and curated playlist card sections',
        'Bottom music player bar styled with modern CSS',
        'Practised building well-structured, visually consistent web pages',
      ],
      githubUrl: null,
      previewHtml: `
        <div class="ui-mockup">
          <div class="mockup-bar">
            <span class="mockup-dot dot-r"></span>
            <span class="mockup-dot dot-y"></span>
            <span class="mockup-dot dot-g"></span>
            <span style="margin-left:6px;">spotify-player-ui</span>
          </div>
          <div class="mockup-content" style="display:grid;gap:8px;">
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
              <div style="height:34px;border-radius:6px;background:rgba(16,185,129,0.18);border:1px solid rgba(16,185,129,0.35);"></div>
              <div style="height:34px;border-radius:6px;background:rgba(0,229,255,0.12);border:1px solid rgba(0,229,255,0.28);"></div>
              <div style="height:34px;border-radius:6px;background:rgba(139,92,246,0.16);border:1px solid rgba(139,92,246,0.3);"></div>
            </div>
            <div style="height:16px;border-radius:99px;background:rgba(255,255,255,0.06);display:flex;align-items:center;padding:0 8px;">
              <div style="width:55%;height:4px;border-radius:99px;background:#34d399;"></div>
            </div>
          </div>
        </div>
      `,
    },
  ];

  const projectsGrid = document.getElementById('projectsGrid');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));

  function renderProjects(filter = 'all') {
    if (!projectsGrid) return;
    const filtered = projectsData.filter((p) => {
      if (filter === 'all') return true;
      if (filter === 'featured') return p.featured;
      return p.category === filter;
    });

    projectsGrid.innerHTML = filtered
      .map(
        (p) => `
      <article class="project-card glass-card glow-border tilt-card ${p.featured && filter === 'all' ? 'featured-card' : ''}">
        <div class="project-preview">
          ${p.featured ? '<span class="featured-ribbon">Featured Project</span>' : ''}
          <div class="project-preview-inner">${p.previewHtml}</div>
        </div>
        <div class="project-body">
          <div>
            <div class="project-tech-list">
              ${p.tech.map((t) => `<span class="tech-pill">${t}</span>`).join('')}
            </div>
            <h3 class="project-title">${p.title}</h3>
            <p class="project-desc">${p.shortDesc}</p>
          </div>
          <div class="project-actions">
            <button type="button" class="btn btn-primary btn-sm magnetic view-project-btn" data-id="${p.id}">
              <i data-lucide="eye" class="icon-xs"></i>
              <span>View Project</span>
            </button>
            ${
              p.githubUrl
                ? `<a href="${p.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm magnetic">
                    <i data-lucide="github" class="icon-xs"></i>
                    <span>GitHub</span>
                  </a>`
                : ''
            }
          </div>
        </div>
      </article>`
      )
      .join('');

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
    attachTiltListeners();
  }

  renderProjects('all');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      renderProjects(btn.dataset.filter || 'all');
    });
  });

  // Project Modal
  const modalBackdrop = document.getElementById('projectModal');
  const modalClose = document.getElementById('modalClose');
  const modalPreview = document.getElementById('modalPreview');
  const modalBadge = document.getElementById('modalBadge');
  const modalTech = document.getElementById('modalTech');
  const modalTitle = document.getElementById('modalTitle');
  const modalDescription = document.getElementById('modalDescription');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalActions = document.getElementById('modalActions');

  function openProjectModal(projectId) {
    const p = projectsData.find((item) => item.id === projectId);
    if (!p || !modalBackdrop) return;

    modalPreview.innerHTML = p.previewHtml;
    modalBadge.textContent = p.badge;
    modalTech.innerHTML = p.tech.map((t) => `<span class="tech-pill">${t}</span>`).join('');
    modalTitle.textContent = p.title;
    modalDescription.textContent = p.shortDesc;
    modalHighlights.innerHTML = p.highlights
      .map(
        (h) => `
      <div class="modal-highlight-item">
        <i data-lucide="check-circle-2" class="icon-sm"></i>
        <span>${h}</span>
      </div>`
      )
      .join('');

    modalActions.innerHTML = p.githubUrl
      ? `<a href="${p.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
          <i data-lucide="github" class="icon-sm"></i>
          <span>View Repository on GitHub</span>
        </a>`
      : `<span class="tool-badge">Frontend practice project &bull; Repository link not listed on resume</span>`;

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }

    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose && modalClose.focus();
  }

  function closeProjectModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (projectsGrid) {
    projectsGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.view-project-btn');
      if (btn && btn.dataset.id) {
        openProjectModal(btn.dataset.id);
      }
    });
  }

  if (modalClose) modalClose.addEventListener('click', closeProjectModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeProjectModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop && modalBackdrop.classList.contains('open')) {
      closeProjectModal();
    }
  });

  /* ========================================================================
     8. GSAP ENTRANCE & SCROLL ANIMATIONS + GENUINE COUNTERS
     ======================================================================== */
  function animateCounters() {
    document.querySelectorAll('.metric-value[data-count]').forEach((el) => {
      if (el.dataset.counted) return;
      el.dataset.counted = 'true';
      const target = parseFloat(el.dataset.count || '0');
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const suffix = el.dataset.suffix || '';
      if (prefersReducedMotion) {
        el.textContent = `${target.toFixed(decimals)}${suffix}`;
        return;
      }
      const start = performance.now();
      const duration = 1200;
      function step(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${(target * eased).toFixed(decimals)}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  function initHeroEntrance() {
    animateCounters();
    if (prefersReducedMotion || typeof window.gsap === 'undefined') return;

    window.gsap.from('.hero-reveal', {
      y: 26,
      opacity: 0,
      duration: 0.75,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });
  }

  if (!prefersReducedMotion && typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
    window.gsap.registerPlugin(window.ScrollTrigger);
    document.querySelectorAll('.gs-reveal').forEach((el) => {
      window.gsap.from(el, {
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      });
    });
  }

  /* ========================================================================
     9. CONTACT FORM VALIDATION & HONEST SUBMISSION
     ======================================================================== */
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  const copyEmailBtn = document.getElementById('copyEmailBtn');

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('sriragav395@gmail.com');
        if (formFeedback) {
          formFeedback.className = 'form-feedback success';
          formFeedback.textContent = 'Email address copied to clipboard: sriragav395@gmail.com';
        }
      } catch {
        if (formFeedback) {
          formFeedback.className = 'form-feedback error';
          formFeedback.textContent = 'Could not copy automatically. Please use sriragav395@gmail.com directly.';
        }
      }
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('contactName');
      const emailInput = document.getElementById('contactEmail');
      const subjectInput = document.getElementById('contactSubject');
      const messageInput = document.getElementById('contactMessage');

      const nameErr = document.getElementById('nameError');
      const emailErr = document.getElementById('emailError');
      const subjectErr = document.getElementById('subjectError');
      const messageErr = document.getElementById('messageError');

      let valid = true;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      const checkField = (input, errEl, condition, msg) => {
        if (!condition) {
          input.classList.add('invalid');
          errEl.textContent = msg;
          valid = false;
        } else {
          input.classList.remove('invalid');
          errEl.textContent = '';
        }
      };

      checkField(nameInput, nameErr, nameInput.value.trim().length >= 2, 'Please enter your name (at least 2 characters).');
      checkField(emailInput, emailErr, emailRegex.test(emailInput.value.trim()), 'Please enter a valid email address.');
      checkField(subjectInput, subjectErr, subjectInput.value.trim().length >= 3, 'Please enter a subject.');
      checkField(messageInput, messageErr, messageInput.value.trim().length >= 10, 'Please enter a message (at least 10 characters).');

      if (!valid) {
        formFeedback.className = 'form-feedback error';
        formFeedback.textContent = 'Please fix the highlighted fields before sending.';
        return;
      }

      const subject = encodeURIComponent(subjectInput.value.trim());
      const body = encodeURIComponent(
        `Hi Sri Raghavendra,\n\nName: ${nameInput.value.trim()}\nEmail: ${emailInput.value.trim()}\n\n${messageInput.value.trim()}`
      );
      const mailtoUrl = `mailto:sriragav395@gmail.com?subject=${subject}&body=${body}`;

      formFeedback.className = 'form-feedback success';
      formFeedback.textContent =
        'Validation passed! Opening your default email client to send this message to sriragav395@gmail.com (static portfolio — no backend server).';

      window.location.href = mailtoUrl;
    });
  }
})();
