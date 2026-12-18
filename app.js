document.addEventListener('DOMContentLoaded', () => {
  // Set current year in footer
  const yearEl = document.getElementById('yearNow');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Subtle liquid-water specular sheen + gentle 3D glass tilt
  document.querySelectorAll('.glass-card').forEach((card) => {
    const canTilt =
      !prefersReducedMotion &&
      (card.classList.contains('project-card') ||
        card.classList.contains('info-glass-card') ||
        card.classList.contains('serve-card'));
    if (canTilt) card.classList.add('tilt-card');

    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);

      if (canTilt && window.innerWidth > 900) {
        const rx = (0.5 - py) * 4.5;
        const ry = (px - 0.5) * 4.5;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      }
    });

    if (canTilt) {
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    }
  });

  // Interactive Crystal Tech-Constellation & Prism Light Screen Saver
  const canvas = document.getElementById('waterCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const mouse = { x: w * 0.5, y: h * 0.4, active: false };
    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });
    window.addEventListener('pointermove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    });

    const nodeColors = [
      'rgba(29, 111, 232, 0.42)',
      'rgba(56, 189, 248, 0.44)',
      'rgba(223, 90, 12, 0.36)',
      'rgba(15, 31, 61, 0.28)',
    ];
    const nodes = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      size: 2.2 + (i % 3) * 1.4,
      angle: Math.random() * Math.PI,
      color: nodeColors[i % nodeColors.length],
    }));

    const pulses = [];
    document.addEventListener('pointerdown', (e) => {
      pulses.push({
        x: e.clientX,
        y: e.clientY,
        size: 12,
        alpha: 0.38,
        hue: pulses.length % 2 === 0 ? '29, 111, 232' : '223, 90, 12',
      });
    });

    function animateConstellation() {
      ctx.clearRect(0, 0, w, h);

      // Update nodes & draw delicate crystal-glass mesh lines
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        a.angle += 0.008;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 155) {
            const alpha = (1 - dist / 155) * 0.16;
            ctx.strokeStyle = i % 3 === 0 ? `rgba(223, 90, 12, ${alpha.toFixed(3)})` : `rgba(29, 111, 232, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        if (mouse.active) {
          const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          if (md < 180) {
            const alpha = (1 - md / 180) * 0.22;
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }

        // Draw subtle rotating diamond crystal node (no circular bubbles)
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.angle);
        ctx.fillStyle = a.color;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.rect(-a.size, -a.size, a.size * 2, a.size * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Click diamond crystal refraction pulses
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.size += 3.2;
        p.alpha *= 0.945;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = `rgba(${p.hue}, ${p.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
        if (p.alpha < 0.02) pulses.splice(i, 1);
      }

      requestAnimationFrame(animateConstellation);
    }
    requestAnimationFrame(animateConstellation);
  }

  // =========================================================================
  // 1. Scroll Reveal & Progress
  // =========================================================================
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          } else {
            entry.target.classList.remove('visible');
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));

    // Premium slow entrance for each major section
    const sectionEls = document.querySelectorAll('section.section-pad');
    sectionEls.forEach((sec) => sec.classList.add('section-cinematic'));
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          } else {
            entry.target.classList.remove('in-view');
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px -40px 0px' }
    );
    sectionEls.forEach((sec) => sectionObserver.observe(sec));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  const backTopBtn = document.getElementById('backTopBtn');
  const scrollProgress = document.getElementById('scrollProgress');
  window.addEventListener('scroll', () => {
    if (backTopBtn) {
      backTopBtn.classList.toggle('visible', window.scrollY > 360);
    }
    if (scrollProgress) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min((window.scrollY / maxScroll) * 100, 100) : 0;
      scrollProgress.style.width = `${pct.toFixed(1)}%`;
    }
  });

  // =========================================================================
  // 2. Project Category Filtering & Spotlight Auto-Reel
  // =========================================================================
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  const SPOTLIGHT_ORDER = ['erp-aviation', 'b2b-ecommerce', 'retail-saas', 'inventory-erp', 'quiz-events-platform'];
  const SPOTLIGHT_META = {
    'erp-aviation': {
      num: '01 / 04 · AVIATION · MANAGEMENT SUITE',
      title: 'Aviation Management Suite',
      desc: 'A modern aviation operations platform built for underserved and emerging sectors—unifying flight ops, maintenance, stores, and quality compliance for Rotary and Fixed Wing fleets.',
      tags: ['Emerging Sectors', 'Flight Operations', 'Maintenance', 'Quality Compliance'],
      stack: ['Python', 'React', 'MongoDB', 'AWS'],
      image: 'assets/project-aviation-erp.jpg?v=2',
    },
    'b2b-ecommerce': {
      num: '02 / 04 · B2B · E-COMMERCE',
      title: 'B2B E-Commerce Platform',
      desc: 'A commerce platform purpose-built for B2B businesses—with account-based pricing, bulk ordering, approval workflows, and reliable cloud integrations.',
      tags: ['B2B Commerce', 'Account Pricing', 'Bulk Ordering'],
      stack: ['React', 'Python', 'JSON', 'AWS'],
      image: 'assets/project-b2b-ecommerce.jpg',
    },
    'retail-saas': {
      num: '03 / 04 · RETAIL · MULTI-TENANT SAAS',
      title: 'SaaS Platform for Retail Outlets',
      desc: 'A subscription-based software platform serving retail outlets with unified inventory, billing, and real-time multi-store insights.',
      tags: ['Subscription SaaS', 'Retail Outlets', 'Live Analytics'],
      stack: ['React', 'MongoDB', 'Python', 'AWS'],
      image: 'assets/project-retail-saas.jpg',
    },
    'inventory-erp': {
      num: '04 / 05 · ENTERPRISE · ERP',
      title: 'Inventory Management ERP',
      desc: 'Complete international-level ERP solution managing inventory, procurement, stores, warehouses, cost centers, and business centers end-to-end.',
      tags: ['Procurement & Stores', 'Multi-Warehouse', 'Cost & Business Centers'],
      stack: ['Python', 'React', 'PostgreSQL', 'AWS'],
      image: 'assets/tech-ecosystem.jpg',
    },
    'quiz-events-platform': {
      num: '05 / 05 · CLOUD PLATFORM · EVENTS',
      title: 'Quiz, Survey & Events Platform',
      desc: 'High-concurrency cloud platform for conducting large-scale online quizzes, surveys, and live interactive events with real-time analytics.',
      tags: ['Large-Scale Hosting', 'Quizzes & Surveys', 'Live Event Ops'],
      stack: ['React', 'Python', 'MongoDB', 'AWS'],
      image: 'assets/cloud-transformation.jpg',
    },
  };

  let activeSpotKey = 'erp-aviation';
  let reelPlaying = !prefersReducedMotion;
  let reelElapsed = 0;
  const REEL_DURATION = 6000;
  let lastTick = performance.now();

  const spotlightMedia = document.getElementById('spotlightMedia');
  const spotlightCounter = document.getElementById('spotlightCounter');
  const spotlightTitle = document.getElementById('spotlightTitle');
  const spotlightDesc = document.getElementById('spotlightDesc');
  const spotlightTags = document.getElementById('spotlightTags');
  const spotlightStack = document.getElementById('spotlightStack');
  const spotlightCaseBtn = document.getElementById('spotlightCaseBtn');
  const spotlightProgressFill = document.getElementById('spotlightProgressFill');
  const toggleReelPlayBtn = document.getElementById('toggleReelPlay');
  const reelPlayIcon = document.getElementById('reelPlayIcon');
  const reelPlayLabel = document.getElementById('reelPlayLabel');
  const prevSpotBtn = document.getElementById('prevSpotBtn');
  const nextSpotBtn = document.getElementById('nextSpotBtn');

  function getVisibleSpotKeys() {
    const visible = [];
    projectCards.forEach((c) => {
      if (!c.classList.contains('is-hidden')) visible.push(c.dataset.project);
    });
    return visible.length ? visible : SPOTLIGHT_ORDER;
  }

  function setSpotlight(key) {
    const meta = SPOTLIGHT_META[key];
    if (!meta || !spotlightMedia) return;
    activeSpotKey = key;
    reelElapsed = 0;

    spotlightMedia.style.opacity = '0.25';
    setTimeout(() => {
      const imgClass = meta.imageClass ? ` class="${meta.imageClass}"` : '';
      spotlightMedia.innerHTML = `<img src="${meta.image}" alt="${meta.title}"${imgClass} />`;
      spotlightMedia.style.opacity = '1';
    }, 150);

    if (spotlightCounter) spotlightCounter.textContent = `PROJECT ${meta.num}`;
    if (spotlightTitle) spotlightTitle.textContent = meta.title;
    if (spotlightDesc) spotlightDesc.textContent = meta.desc;
    if (spotlightTags) spotlightTags.innerHTML = meta.tags.map((t) => `<span>${t}</span>`).join('');
    if (spotlightStack) spotlightStack.innerHTML = meta.stack.map((s) => `<span>${s}</span>`).join('');
    if (spotlightCaseBtn) spotlightCaseBtn.dataset.openProject = key;

    projectCards.forEach((card) => {
      card.classList.toggle('active-spot', card.dataset.project === key);
    });
  }

  function stepSpotlight(dir) {
    const keys = getVisibleSpotKeys();
    const idx = keys.indexOf(activeSpotKey);
    const nextIdx = (idx + dir + keys.length) % keys.length;
    setSpotlight(keys[nextIdx]);
  }

  if (prevSpotBtn) prevSpotBtn.addEventListener('click', () => stepSpotlight(-1));
  if (nextSpotBtn) nextSpotBtn.addEventListener('click', () => stepSpotlight(1));

  if (toggleReelPlayBtn) {
    toggleReelPlayBtn.addEventListener('click', () => {
      reelPlaying = !reelPlaying;
      if (reelPlayIcon) reelPlayIcon.textContent = reelPlaying ? '❚❚' : '▶';
      if (reelPlayLabel) reelPlayLabel.textContent = reelPlaying ? 'Auto-Reel Playing' : 'Auto-Reel Paused';
    });
  }

  projectCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-project]')) return;
      setSpotlight(card.dataset.project);
    });
  });

  function tickSpotlight(now) {
    const dt = now - lastTick;
    lastTick = now;
    if (reelPlaying && spotlightProgressFill) {
      reelElapsed += dt;
      if (reelElapsed >= REEL_DURATION) {
        stepSpotlight(1);
      }
      spotlightProgressFill.style.width = `${Math.min((reelElapsed / REEL_DURATION) * 100, 100).toFixed(1)}%`;
    }
    requestAnimationFrame(tickSpotlight);
  }
  if (spotlightMedia && !prefersReducedMotion) requestAnimationFrame(tickSpotlight);

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      projectCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
        if (match) {
          card.classList.add('visible');
        }
      });

      const visibleKeys = getVisibleSpotKeys();
      if (!visibleKeys.includes(activeSpotKey) && visibleKeys.length) {
        setSpotlight(visibleKeys[0]);
      }
    });
  });

  // =========================================================================
  // 3. Project Details Modal Data & Interaction
  // =========================================================================
  const PROJECT_DATA = {
    'erp-aviation': {
      image: 'assets/project-aviation-erp.jpg?v=2',
      category: 'Aviation · Management Suite',
      title: 'Aviation Management Suite',
      summary:
        'A comprehensive aviation operations platform designed for underserved and emerging sectors—unifying Flight Operations, Maintenance, Stores, and Quality Management for Rotary and Fixed Wing fleets.',
      features: [
        'Digital flight logs, crew scheduling & mission dispatch workflows',
        'Airworthiness & scheduled Maintenance Management tracking',
        'Aviation Stores & spare parts inventory traceability',
        'Regulatory Quality Management audits & paperless compliance records',
      ],
      outcome:
        'Brought modern digital operations to emerging aviation markets, improved audit readiness, and unified multi-department visibility.',
      stack: ['Python', 'React', 'MongoDB', 'JSON APIs', 'AWS'],
    },
    'b2b-ecommerce': {
      image: 'assets/project-b2b-ecommerce.jpg',
      category: 'B2B · E-Commerce',
      title: 'B2B E-Commerce Platform',
      summary:
        'Commerce platform engineered specifically for B2B businesses—supporting account-based catalogs, negotiated pricing, bulk orders, and buyer approval workflows.',
      features: [
        'Account-based storefronts with role and buyer hierarchy support',
        'Negotiated pricing, quote requests & bulk order workflows',
        'Approval chains for purchasing teams and finance stakeholders',
        'Cloud APIs for ERP, inventory, and fulfillment partners',
      ],
      outcome:
        'Enabled B2B sellers to digitize wholesale commerce with reliable order throughput and streamlined buyer experiences.',
      stack: ['React', 'Python', 'JSON', 'AWS Cloud'],
    },
    'retail-saas': {
      image: 'assets/project-retail-saas.jpg',
      category: 'Retail · Subscription SaaS',
      title: 'SaaS Platform for Retail Outlets',
      summary:
        'A subscription-based multi-tenant SaaS platform empowering retail outlets to digitize billing, stock control, and multi-store insights without heavy on-premise IT overhead.',
      features: [
        'Multi-tenant onboarding with subscription tier management',
        'Real-time outlet inventory, POS sync & sales dashboards',
        'Role-based access control for store owners and staff',
        'Automated cloud backups and continuous feature delivery',
      ],
      outcome:
        'Enabled retail outlets to adopt modern cloud software at predictable subscription cost while scaling effortlessly across store locations.',
      stack: ['React', 'Python', 'MongoDB', 'AWS'],
    },
    'inventory-erp': {
      image: 'assets/tech-ecosystem.jpg',
      category: 'Enterprise · International ERP',
      title: 'Inventory Management ERP',
      summary:
        'Complete international-level ERP solution managing inventory, procurement, stores, multi-location warehouses, cost centers, and business centers in one unified system.',
      features: [
        'End-to-end procurement workflows, vendor management & purchase approvals',
        'Multi-warehouse & store inventory tracking with stock transfers and reorder alerts',
        'Cost center and business center accounting with departmental budget controls',
        'International multi-currency, tax compliance & audit-ready reporting',
      ],
      outcome:
        'Unified global inventory and procurement operations, eliminated stock discrepancies across warehouses, and gave leadership real-time visibility into cost and business centers.',
      stack: ['Python', 'React', 'PostgreSQL', 'AWS'],
    },
    'quiz-events-platform': {
      image: 'assets/cloud-transformation.jpg',
      category: 'Cloud Platform · Large-Scale Events',
      title: 'Quiz, Survey & Events Platform',
      summary:
        'High-concurrency cloud-hosted platform built to run large-scale online quizzes, surveys, and interactive events for thousands of simultaneous participants.',
      features: [
        'Timed quizzes, dynamic question banks, leaderboards & anti-cheating controls',
        'Customizable multi-branch surveys with automated response aggregation',
        'Live event registration, participant management & real-time engagement tools',
        'Auto-scaling AWS cloud infrastructure engineered for peak traffic spikes',
      ],
      outcome:
        'Delivered seamless, zero-downtime execution for large-scale events and assessments with instant scoring and real-time analytics.',
      stack: ['React', 'Python', 'MongoDB', 'AWS'],
    },
  };

  const projectModal = document.getElementById('projectModal');
  const closeProjectModal = document.getElementById('closeProjectModal');
  const modalInquireBtn = document.getElementById('modalInquireBtn');

  function openProjectModal(key) {
    const data = PROJECT_DATA[key];
    if (!data || !projectModal) return;

    const modalImg = document.getElementById('modalHeroImg');
    if (modalImg) {
      if (data.image) {
        modalImg.src = data.image;
        modalImg.alt = data.title;
        modalImg.hidden = false;
      } else {
        modalImg.hidden = true;
      }
    }

    document.getElementById('modalCategory').textContent = data.category;
    document.getElementById('modalTitle').textContent = data.title;
    document.getElementById('modalSummary').textContent = data.summary;
    document.getElementById('modalOutcome').textContent = data.outcome;

    const featList = document.getElementById('modalFeatures');
    featList.innerHTML = data.features.map((f) => `<li>${f}</li>`).join('');

    const stackWrap = document.getElementById('modalStack');
    stackWrap.innerHTML = data.stack.map((s) => `<span>${s}</span>`).join('');

    projectModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function hideProjectModal() {
    if (!projectModal) return;
    projectModal.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.openProject));
  });

  if (closeProjectModal) closeProjectModal.addEventListener('click', hideProjectModal);
  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) hideProjectModal();
    });
  }
  if (modalInquireBtn) {
    modalInquireBtn.addEventListener('click', () => {
      const title = document.getElementById('modalTitle')?.textContent || 'Project Inquiry';
      const messageInput = document.getElementById('contactMessage');
      if (messageInput && !messageInput.value.trim()) {
        messageInput.value = `Inquiry regarding: ${title}`;
      }
      hideProjectModal();
    });
  }

  // =========================================================================
  // 4. Company Overview Interactive Animated Motion Reel Modal
  // =========================================================================
  const overviewModal = document.getElementById('overviewModal');
  const openVideoModalBtn = document.getElementById('openVideoModal');
  const closeOverviewModalBtn = document.getElementById('closeOverviewModal');
  const overviewContactBtn = document.getElementById('overviewContactBtn');
  const reelCanvas = document.getElementById('reelCanvas');
  const reelSceneBtns = document.querySelectorAll('.reel-scene-btn');
  const reelModalPlayBtn = document.getElementById('reelModalPlayBtn');

  const REEL_SCENES = [
    {
      tag: 'CHAPTER 01 · FOUNDED 2010 · BANGALORE',
      title: 'TECHNOLOGY FOR BETTER BUSINESS',
      sub: 'Single partner for Startups, SMEs & Enterprises — software, cloud, hardware & consulting.',
      chips: ['Simple · Reliable · Valuable', 'TTT Values', 'Shared Success'],
    },
    {
      tag: 'CHAPTER 02 · RECENT PROJECTS',
      title: 'CUSTOM SOFTWARE & PLATFORMS',
      sub: 'Aviation Management Suite · B2B E-Commerce · Retail SaaS · Medicine Distribution',
      chips: ['Python & React', 'MongoDB & JSON', 'AI Agents & AWS'],
    },
    {
      tag: 'CHAPTER 03 · AWS PARTNER SERVICES',
      title: 'MOVE FASTER IN THE CLOUD',
      sub: 'Migration · Well-Architected Reviews · Cost Optimization · Backup & DR',
      chips: ['Lower Costs', 'High Availability', 'Scale on Demand'],
    },
    {
      tag: 'CHAPTER 04 · INTEGRATION & CONSULTING',
      title: 'OEM PARTNER & ADVISORY',
      sub: 'System Integration · Business Consulting · Shared Success',
      chips: ['+91 80 4173 9027', 'sales@OctaUnitech.com', 'Oxford Towers, Bangalore'],
    },
  ];

  let reelSceneIdx = 0;
  let reelModalPlaying = true;
  let reelSceneTimer = 0;
  let reelRafId = null;

  function syncMotionPreview(sceneIdx) {
    document.querySelectorAll('.motion-preview-frame').forEach((frame) => {
      frame.classList.toggle('is-active', Number(frame.dataset.reelImg) === sceneIdx);
    });
  }

  function updateSceneButtons() {
    reelSceneBtns.forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.scene) === reelSceneIdx);
    });
    syncMotionPreview(reelSceneIdx);
  }

  reelSceneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      reelSceneIdx = Number(btn.dataset.scene);
      reelSceneTimer = 0;
      updateSceneButtons();
    });
  });

  if (reelModalPlayBtn) {
    reelModalPlayBtn.addEventListener('click', () => {
      reelModalPlaying = !reelModalPlaying;
      reelModalPlayBtn.textContent = reelModalPlaying ? '❚❚ Pause Reel' : '▶ Play Reel';
    });
  }

  function startBrandReel() {
    if (!reelCanvas || reelRafId) return;
    const ctx = reelCanvas.getContext('2d');
    let last = performance.now();

    function drawReel(now) {
      if (overviewModal && overviewModal.hidden) {
        reelRafId = null;
        return;
      }
      const dt = now - last;
      last = now;
      if (reelModalPlaying) {
        reelSceneTimer += dt;
        if (reelSceneTimer > 4800) {
          reelSceneTimer = 0;
          reelSceneIdx = (reelSceneIdx + 1) % REEL_SCENES.length;
          updateSceneButtons();
        }
      }

      const W = reelCanvas.width;
      const H = reelCanvas.height;
      const t = now * 0.0012;
      ctx.clearRect(0, 0, W, H);

      // Luminous White/Blue/Orange Background Gradient
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(0.55, '#ebf6ff');
      bg.addColorStop(1, '#fff4ea');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Flowing Animated Liquid Waves
      for (let wIdx = 0; wIdx < 2; wIdx++) {
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 24) {
          const y =
            H * (0.64 + wIdx * 0.12) +
            Math.sin(x * 0.012 + t * (1.2 + wIdx * 0.4)) * 18 +
            Math.cos(x * 0.007 - t) * 10;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fillStyle = wIdx === 0 ? 'rgba(29, 111, 232, 0.10)' : 'rgba(223, 90, 12, 0.09)';
        ctx.fill();
      }

      // Floating Crystal Glass Prisms
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 135 + t * 24) % (W + 80)) - 40;
        const cy = 70 + Math.sin(t + i * 1.4) * 35 + (i % 2) * 80;
        const s = 26 + (i % 3) * 16;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.25 + i * 0.6);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.72)' : 'rgba(219, 241, 255, 0.52)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-s / 2, -s / 2, s, s, 8);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Frosted Center Glass Card
      const cardX = 56;
      const cardY = 40;
      const cardW = W - 112;
      const cardH = H - 86;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 22);
      ctx.fill();
      ctx.stroke();

      const scene = REEL_SCENES[reelSceneIdx];
      const enterProgress = Math.min(reelSceneTimer / 450, 1);
      const slideY = (1 - enterProgress) * 10;
      ctx.save();
      ctx.globalAlpha = enterProgress;

      ctx.fillStyle = '#df5a0c';
      ctx.font = '700 12px "Poppins", sans-serif';
      ctx.fillText(scene.tag, cardX + 34, cardY + 46 + slideY);

      ctx.fillStyle = '#0f1f3d';
      ctx.font = '800 28px "Poppins", sans-serif';
      ctx.fillText(scene.title, cardX + 34, cardY + 88 + slideY);

      ctx.fillStyle = '#334155';
      ctx.font = '500 14px "Open Sans", sans-serif';
      ctx.fillText(scene.sub, cardX + 34, cardY + 122 + slideY);

      // Animated Feature Pills
      let px = cardX + 34;
      const py = cardY + 150 + slideY;
      ctx.font = '700 12px "Open Sans", sans-serif';
      scene.chips.forEach((chip, cIdx) => {
        const tw = ctx.measureText(chip).width + 26;
        ctx.fillStyle = cIdx === 0 ? 'rgba(29, 111, 232, 0.12)' : 'rgba(255, 255, 255, 0.92)';
        ctx.strokeStyle = cIdx === 0 ? 'rgba(29, 111, 232, 0.35)' : 'rgba(223, 90, 12, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(px, py, tw, 30, 15);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = cIdx === 0 ? '#0f1f3d' : '#df5a0c';
        ctx.fillText(chip, px + 13, py + 19);
        px += tw + 10;
      });

      ctx.restore();

      // Scene Progress Bar at Bottom of Canvas
      ctx.fillStyle = 'rgba(29, 111, 232, 0.15)';
      ctx.fillRect(0, H - 5, W, 5);
      ctx.fillStyle = '#df5a0c';
      ctx.fillRect(0, H - 5, W * Math.min(reelSceneTimer / 4800, 1), 5);

      reelRafId = requestAnimationFrame(drawReel);
    }
    reelRafId = requestAnimationFrame(drawReel);
  }

  function hideOverviewModal() {
    if (!overviewModal) return;
    overviewModal.hidden = true;
    document.body.style.overflow = '';
  }

  if (openVideoModalBtn && overviewModal) {
    openVideoModalBtn.addEventListener('click', () => {
      overviewModal.hidden = false;
      document.body.style.overflow = 'hidden';
      reelSceneTimer = 0;
      startBrandReel();
    });
  }
  if (closeOverviewModalBtn) closeOverviewModalBtn.addEventListener('click', hideOverviewModal);
  if (overviewContactBtn) overviewContactBtn.addEventListener('click', hideOverviewModal);
  if (overviewModal) {
    overviewModal.addEventListener('click', (e) => {
      if (e.target === overviewModal) hideOverviewModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      hideProjectModal();
      hideOverviewModal();
    }
  });

  // =========================================================================
  // 5. Services Tabs + Hero Deep-Links + Kinetic Hardware Diamonds
  // =========================================================================
  const serviceTabs = document.querySelectorAll('.service-tab');
  const servicePanels = document.querySelectorAll('.service-panel');
  const servicesSection = document.getElementById('services');

  function activateServiceTab(target) {
    if (!target) return;
    serviceTabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === target));
    servicePanels.forEach((p) => {
      const on = p.id === `panel-${target}`;
      p.classList.toggle('active', on);
      if (on) {
        p.style.opacity = '0';
        p.style.transform = 'translateY(10px)';
        requestAnimationFrame(() => {
          p.style.opacity = '1';
          p.style.transform = 'translateY(0)';
        });
      }
    });
  }

  serviceTabs.forEach((tab) => {
    tab.addEventListener('click', () => activateServiceTab(tab.dataset.tab));
  });

  document.querySelectorAll('[data-service-tab]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = link.dataset.serviceTab;
      if (!target) return;
      e.preventDefault();
      activateServiceTab(target);
      if (servicesSection) {
        servicesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  const HARDWARE_META = {
    endpoint: {
      eyebrow: 'Solution 01',
      title: 'Endpoint & Workspace Solutions',
      copy: 'Desktops, laptops, workstations, and peripherals sized for productivity—from starter kits for startups to fleet rollouts for enterprises.',
      points: [
        'Laptops, desktops & workstations',
        'Printers, peripherals & accessories',
        'Installation, configuration & support',
      ],
      flow: [
        { label: 'Architecture & Sizing', tip: 'User & workload map' },
        { label: 'OEM Configure-to-Order', tip: 'Spec & quote lock' },
        { label: 'Image & Hardening', tip: 'Secure baseline' },
        { label: 'On-Site Deployment', tip: 'Rollout & handoff' },
        { label: 'Lifecycle Refresh', tip: 'Warranty & replace' },
      ],
    },
    server: {
      eyebrow: 'Solution 02',
      title: 'Server & Storage',
      copy: 'Reliable servers and storage systems that keep applications available and data protected as your workloads grow.',
      points: [
        'Rack & tower servers',
        'Storage arrays and expansion',
        'OEM warranty & lifecycle planning',
      ],
      flow: [
        { label: 'Workload Assessment', tip: 'Capacity & RTO' },
        { label: 'CTO Server Build', tip: 'OEM configure' },
        { label: 'RAID & Staging', tip: 'Burn-in ready' },
        { label: 'Rack & Validate', tip: 'Go-live checks' },
        { label: '24/7 Monitoring', tip: 'Health alerts' },
      ],
    },
    network: {
      eyebrow: 'Solution 03',
      title: 'Networking & Communication',
      copy: 'Switches, routers, Wi-Fi, and connectivity designed for secure, high-performance business networks.',
      points: [
        'Switches, routers & Wi-Fi',
        'Secure LAN/WAN design',
        'Deployment and tuning support',
      ],
      flow: [
        { label: 'Topology Design', tip: 'LAN/WAN plan' },
        { label: 'OEM Selection', tip: 'Switch & Wi-Fi' },
        { label: 'Config Staging', tip: 'Template ready' },
        { label: 'Commissioning', tip: 'Cutover day' },
        { label: 'Perf Tuning', tip: 'SLA polish' },
      ],
    },
    cyber: {
      eyebrow: 'Solution 04',
      title: 'Cybersecurity',
      copy: 'Firewalls and security controls that protect endpoints, networks, and critical business systems.',
      points: [
        'Next-gen firewalls',
        'Access and perimeter controls',
        'Security hardening guidance',
      ],
      flow: [
        { label: 'Threat Review', tip: 'Gap analysis' },
        { label: 'Control Design', tip: 'Policy map' },
        { label: 'Hardening', tip: 'Rules & access' },
        { label: 'Secure Deploy', tip: 'Live protect' },
        { label: 'Monitoring', tip: 'Alert cadence' },
      ],
    },
    unified: {
      eyebrow: 'Solution 05',
      title: 'Unified Communication',
      copy: 'Enterprise voice, video conferencing, and collaboration systems that keep distributed teams connected seamlessly.',
      points: [
        'IP telephony & VoIP systems',
        'Meeting room video conferencing',
        'Cloud & hybrid collaboration tools',
      ],
      flow: [
        { label: 'Comm Audit', tip: 'Voice & video' },
        { label: 'Room Design', tip: 'AV & acoustics' },
        { label: 'PBX / Cloud', tip: 'SIP & routing' },
        { label: 'Deploy & Test', tip: 'Call quality' },
        { label: 'Managed Care', tip: 'Ongoing SLA' },
      ],
    },
    backup: {
      eyebrow: 'Solution 06',
      title: 'Data Management & Backup',
      copy: 'Backup and data management approaches that protect continuity and shorten recovery windows.',
      points: [
        'Backup appliances & software',
        'Retention and recovery planning',
        'Business continuity alignment',
      ],
      flow: [
        { label: 'RPO/RTO Plan', tip: 'Recovery goals' },
        { label: 'Platform Pick', tip: 'Appliance/cloud' },
        { label: 'Policy Setup', tip: 'Retention rules' },
        { label: 'Failover Test', tip: 'Restore proof' },
        { label: 'Refresh Cycle', tip: 'Media & license' },
      ],
    },
    surveillance: {
      eyebrow: 'Solution 07',
      title: 'Surveillance',
      copy: 'Security and surveillance equipment that strengthens physical visibility across offices and facilities.',
      points: [
        'Cameras and recording systems',
        'Site coverage planning',
        'Install and after-sales support',
      ],
      flow: [
        { label: 'Coverage Map', tip: 'Blind-spot fix' },
        { label: 'Camera & NVR', tip: 'Spec locked' },
        { label: 'Pre-Staging', tip: 'Cable & power' },
        { label: 'Commission', tip: 'View verified' },
        { label: 'Remote Oversight', tip: 'Support plan' },
      ],
    },
  };

  function renderHardwareFlow(flow) {
    const nodes = document.getElementById('hwFlowNodes');
    if (!nodes) return;
    nodes.innerHTML = (flow || [])
      .map((step, i) => {
        const label = typeof step === 'string' ? step : step.label;
        const tip = typeof step === 'string' ? '' : step.tip || '';
        return `
        <div class="hw-flow-node">
          <span class="hw-flow-dot">${String(i + 1).padStart(2, '0')}</span>
          <span class="hw-flow-label">${label}</span>
          ${tip ? `<span class="hw-flow-tip">${tip}</span>` : ''}
        </div>`;
      })
      .join('');
  }

  function setHardwareDetail(key) {
    const meta = HARDWARE_META[key];
    if (!meta) return;
    const eyebrow = document.getElementById('hwDetailEyebrow');
    const title = document.getElementById('hwDetailTitle');
    const copy = document.getElementById('hwDetailCopy');
    const points = document.getElementById('hwDetailPoints');
    const detail = document.getElementById('hardwareDetail');
    if (eyebrow) eyebrow.textContent = meta.eyebrow;
    if (title) title.textContent = meta.title;
    if (copy) copy.textContent = meta.copy;
    if (points) points.innerHTML = meta.points.map((p) => `<li>${p}</li>`).join('');
    renderHardwareFlow(meta.flow);
    if (detail) {
      detail.style.animation = 'none';
      void detail.offsetWidth;
      detail.style.animation = '';
    }
    document.querySelectorAll('#hardwareDiamonds .hw-pill-card').forEach((tile) => {
      const on = tile.dataset.hw === key;
      tile.classList.toggle('active', on);
      tile.setAttribute('aria-selected', String(on));
    });
  }

  document.querySelectorAll('#hardwareDiamonds .hw-pill-card').forEach((tile) => {
    tile.addEventListener('click', () => setHardwareDetail(tile.dataset.hw));
  });

  // Service & Integration Image Lightbox (full uncropped view)
  const lightbox = document.createElement('div');
  lightbox.className = 'image-lightbox-overlay';
  lightbox.innerHTML = '<button type="button" class="image-lightbox-close" aria-label="Close image">×</button><img src="" alt="" />';
  document.body.appendChild(lightbox);
  const lightboxImg = lightbox.querySelector('img');
  const lightboxClose = lightbox.querySelector('.image-lightbox-close');

  document.querySelectorAll('.panel-visual-box img').forEach((img) => {
    img.addEventListener('click', () => {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
    });
  });

  lightboxClose.addEventListener('click', () => lightbox.classList.remove('open'));
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.classList.remove('open');
  });

  // Seed initial hardware flow
  setHardwareDetail('endpoint');

  // Hero visual showcase light tracking / parallax
  const heroVisual = document.getElementById('heroVisualShowcase');
  if (heroVisual && !prefersReducedMotion) {
    heroVisual.addEventListener('pointermove', (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      heroVisual.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      heroVisual.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      const tiltX = (0.5 - py) * 4;
      const tiltY = (px - 0.5) * 5;
      heroVisual.style.transform = `perspective(900px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
    });
    heroVisual.addEventListener('pointerleave', () => {
      heroVisual.style.transform = '';
    });
  }

  // Cloud pillar interactive notes
  const CLOUD_PILLAR_NOTES = {
    cost: 'Right-size infrastructure, retire waste, and keep billing transparent with AWS licensing assistance.',
    availability: 'Design for resilience with multi-AZ patterns, backup/DR, and Well-Architected reviews.',
    scale: 'Grow freely with elastic architectures—start lean for startups, scale for enterprises.',
  };
  document.querySelectorAll('.cloud-pillar').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cloud-pillar').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      const note = document.getElementById('cloudPillarNote');
      if (note) note.textContent = CLOUD_PILLAR_NOTES[btn.dataset.pillar] || '';
    });
  });

  // Packaging matrix
  const PACK_META = {
    msi: {
      title: 'Windows Installer (MSI)',
      copy: 'Enterprise-grade Windows Installer packages with silent deployment, versioning, and rollback-ready release hygiene.',
    },
    msix: {
      title: 'MSIX',
      copy: 'Modern packaging with clean installs, identity-aware updates, and improved reliability across managed endpoints.',
    },
    appv: {
      title: 'Microsoft App-V',
      copy: 'Virtualize desktop applications for conflict-free delivery and centralized application streaming.',
    },
    thinapp: {
      title: 'ThinApp',
      copy: 'Agentless application virtualization for portable, isolated desktop app delivery.',
    },
    intune: {
      title: 'Intune Compatible',
      copy: 'Packages and policies ready for modern endpoint management and cloud-first device fleets.',
    },
    osimage: {
      title: 'OS Image Builds',
      copy: 'Golden images with baseline security, drivers, and productivity tooling for consistent rollouts.',
    },
    container: {
      title: 'Container Images',
      copy: 'Portable containerized workloads for consistent runtime across cloud and on-prem environments.',
    },
  };
  document.querySelectorAll('.pack-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.pack-chip').forEach((c) => c.classList.toggle('active', c === chip));
      const meta = PACK_META[chip.dataset.pack];
      if (!meta) return;
      const title = document.getElementById('packDetailTitle');
      const copy = document.getElementById('packDetailCopy');
      if (title) title.textContent = meta.title;
      if (copy) copy.textContent = meta.copy;
    });
  });

  // Lifecycle ribbon sequence highlight
  const lifecycleSteps = document.querySelectorAll('.lifecycle-step');
  let lifecycleTimer = null;
  function setLifecycleStep(idx) {
    lifecycleSteps.forEach((step, i) => step.classList.toggle('active', i === idx));
  }
  lifecycleSteps.forEach((step) => {
    step.addEventListener('click', () => {
      setLifecycleStep(Number(step.dataset.step));
      if (lifecycleTimer) clearInterval(lifecycleTimer);
    });
  });
  if (lifecycleSteps.length && !prefersReducedMotion) {
    let lifecycleIdx = 0;
    lifecycleTimer = setInterval(() => {
      lifecycleIdx = (lifecycleIdx + 1) % lifecycleSteps.length;
      setLifecycleStep(lifecycleIdx);
    }, 2200);
  }

  // Magnetic buttons
  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    if (prefersReducedMotion) return;
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${(x * 0.12).toFixed(1)}px, ${(y * 0.18).toFixed(1)}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });

  // Scroll-linked ambient depth (prisms / waves) with smooth cinematic inertia
  if (!prefersReducedMotion) {
    const parallaxTargets = [
      ...document.querySelectorAll('.glass-prism'),
      ...document.querySelectorAll('.orb'),
      document.querySelector('.water-waves-svg'),
    ].filter(Boolean);

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId = null;

    const updateParallax = () => {
      currentY += (targetY - currentY) * 0.045;
      const y = currentY;
      parallaxTargets.forEach((el, i) => {
        const depth = (i % 4) * 0.016 + 0.022;
        const shift = y * depth;
        const rotate = (i % 2 === 0 ? 1 : -1) * (y * 0.012);
        if (el.classList.contains('water-waves-svg')) {
          el.style.transform = `translateY(${(shift * 0.4).toFixed(2)}px)`;
        } else if (el.classList.contains('orb')) {
          el.style.transform = `translate(${(shift * 0.3).toFixed(2)}px, ${(shift * 0.45).toFixed(2)}px)`;
        } else {
          el.style.transform = `translateY(${(-shift).toFixed(2)}px) rotate(${(18 + rotate).toFixed(2)}deg)`;
        }
      });

      // Continuous subtle pop-up, 3D tilt & glide on visible boxes while scrolling
      const vh = window.innerHeight;
      const halfVh = vh * 0.5;
      document.querySelectorAll('.glass-card.reveal.visible, .section-header.reveal.visible, .sub-header.reveal.visible').forEach((box) => {
        const rect = box.getBoundingClientRect();
        if (rect.bottom < -60 || rect.top > vh + 60) return;
        const center = rect.top + rect.height * 0.5;
        const norm = Math.max(-1, Math.min(1, (center - halfVh) / halfVh));
        const lift = (norm * 14).toFixed(2);
        const scale = (1.016 - Math.abs(norm) * 0.022).toFixed(4);
        const tilt = (-norm * 2.2).toFixed(2);
        box.style.setProperty('--scroll-lift', `${lift}px`);
        box.style.setProperty('--scroll-scale', scale);
        box.style.setProperty('--scroll-tilt', `${tilt}deg`);
      });

      if (Math.abs(targetY - currentY) > 0.3) {
        rafId = requestAnimationFrame(updateParallax);
      } else {
        rafId = null;
      }
    };

    window.addEventListener('scroll', () => {
      targetY = window.scrollY;
      if (!rafId) {
        rafId = requestAnimationFrame(updateParallax);
      }
    }, { passive: true });
  }

  // =========================================================================
  // 6. Let's Connect Contact Form Submission
  // =========================================================================
  const form = document.getElementById('heroContactForm');
  const feedback = document.getElementById('formFeedback');

  if (form && feedback) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameEl = document.getElementById('contactName');
      const emailEl = document.getElementById('contactEmail');
      const phoneEl = document.getElementById('contactPhone');
      const serviceEl = document.getElementById('contactService');
      const messageEl = document.getElementById('contactMessage');

      const name = nameEl ? nameEl.value.trim() : '';
      const email = emailEl ? emailEl.value.trim() : '';
      const phone = phoneEl ? phoneEl.value.trim() : '';
      const service = serviceEl ? serviceEl.value : 'General Inquiry';
      const message = messageEl ? messageEl.value.trim() : '';

      const missing = [];
      if (!name) missing.push({ label: 'Your Name', el: nameEl });
      if (!email) missing.push({ label: 'Your Email', el: emailEl });
      if (!message) missing.push({ label: 'Message', el: messageEl });

      if (missing.length > 0) {
        feedback.hidden = false;
        feedback.className = 'form-feedback error';
        feedback.textContent = `Please fill in: ${missing.map((m) => m.label).join(', ')}.`;
        if (missing[0].el) missing[0].el.focus();
        return;
      }

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) {
        feedback.hidden = false;
        feedback.className = 'form-feedback error';
        feedback.textContent = 'Please enter a valid work email address.';
        if (emailEl) emailEl.focus();
        return;
      }

      const subject = `OctaUnitech inquiry · ${service}`;
      const mailtoBody = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nPhone/Company: ${phone || 'N/A'}\nService Interest: ${service}\n\n${message}`
      );
      const mailtoHref = `mailto:sales@OctaUnitech.com?subject=${encodeURIComponent(subject)}&body=${mailtoBody}`;

      feedback.hidden = false;
      feedback.className = 'form-feedback success';
      feedback.innerHTML = `
        Thank you, <strong>${escapeHtml(name)}</strong>! Your message is ready to send.
        <a href="${mailtoHref}" style="text-decoration: underline; font-weight: 700; margin-left: 4px;">Open Email Client →</a>
      `;

      window.location.href = mailtoHref;
      form.reset();
    });
  }

  function escapeHtml(str) {
    return str
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }
});


// =========================================================
// HERO COMPANY WORKS VIDEO SHOWREEL & FULL-BOX LIGHTBOX
// =========================================================
(function () {
  const slides = document.querySelectorAll('#heroReelSlides .hero-reel-slide');
  const titleEl = document.getElementById('heroReelTitle');
  const subEl = document.getElementById('heroReelSub');
  const barEl = document.getElementById('heroReelProgressBar');

  if (slides.length > 0 && titleEl && subEl && barEl) {
    let idx = 0;
    const showSlide = (nextIdx) => {
      slides.forEach((s, i) => s.classList.toggle('active', i === nextIdx));
      const active = slides[nextIdx];
      titleEl.textContent = active.dataset.title || '';
      subEl.textContent = active.dataset.sub || '';
      barEl.style.transition = 'none';
      barEl.style.width = '0%';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          barEl.style.transition = 'width 4s linear';
          barEl.style.width = '100%';
        });
      });
    };
    showSlide(0);
    setInterval(() => {
      idx = (idx + 1) % slides.length;
      showSlide(idx);
    }, 4000);
  }

  // Make the entire .panel-visual-box clickable for full uncropped image view
  document.querySelectorAll('.panel-visual-box').forEach((box) => {
    box.addEventListener('click', () => {
      const img = box.querySelector('img');
      if (img) img.click();
    });
  });
})();


// =========================================================
// KEYBOARD LEFT / RIGHT ARROW NAVIGATION FOR TABS & HARDWARE
// =========================================================
(function () {
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    const dir = e.key === 'ArrowRight' ? 1 : -1;

    // If focus is inside Hardware Solutions, cycle hardware items
    if (e.target && e.target.closest && e.target.closest('#hardwareDiamonds')) {
      const hwTabs = Array.from(document.querySelectorAll('#hardwareDiamonds .hw-pill-card'));
      const activeIdx = hwTabs.findIndex((t) => t.classList.contains('active'));
      if (hwTabs.length > 0) {
        const nextIdx = (activeIdx + dir + hwTabs.length) % hwTabs.length;
        hwTabs[nextIdx].click();
        hwTabs[nextIdx].focus();
        e.preventDefault();
      }
      return;
    }

    // Otherwise cycle Our Services tabs
    const serviceTabs = Array.from(document.querySelectorAll('.service-tabs .service-tab'));
    const activeIdx = serviceTabs.findIndex((t) => t.classList.contains('active'));
    if (serviceTabs.length > 0) {
      const nextIdx = (activeIdx + dir + serviceTabs.length) % serviceTabs.length;
      serviceTabs[nextIdx].click();
    }
  });
})();


// =========================================================
// ENTER KEY SUPPORT FOR SELECTED SERVICE / HARDWARE / PROJECT CARDS
// =========================================================
(function () {
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'a') return;

    const target = e.target && e.target.closest ? e.target.closest('.service-tab, .hw-pill-card, .project-card') : null;
    if (target) {
      e.preventDefault();
      if (target.classList.contains('project-card')) {
        const btn = target.querySelector('.btn-project-detail');
        if (btn) btn.click();
      } else {
        target.click();
      }
    }
  });
})();


// =========================================================
// UNIVERSAL LEFT / RIGHT ARROW + ENTER NAVIGATION FOR ALL BOXES
// =========================================================
(function () {
  const boxSelector = '.dock-service-card, .info-glass-card, .serve-card, .why-bento-card, .project-card, .service-tab, .lifecycle-step, .hw-pill-card';
  const allBoxes = Array.from(document.querySelectorAll(boxSelector));
  allBoxes.forEach((el) => {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
  });

  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const current = e.target && e.target.closest ? e.target.closest(boxSelector) : null;
      if (current) {
        const idx = allBoxes.indexOf(current);
        if (idx !== -1) {
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const next = allBoxes[(idx + dir + allBoxes.length) % allBoxes.length];
          allBoxes.forEach((b) => b.classList.remove('kb-selected-box'));
          next.classList.add('kb-selected-box');
          next.focus();
          next.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          e.preventDefault();
        }
      }
    } else if (e.key === 'Enter') {
      const current = e.target && e.target.closest ? e.target.closest(boxSelector) : null;
      if (current) {
        e.preventDefault();
        const detailBtn = current.querySelector('.btn-project-detail, a');
        if (detailBtn) detailBtn.click();
        else current.click();
      }
    }
  });
})();


// =========================================================
// AUTO-START ARROW NAVIGATION FROM ANYWHERE ON PAGE
// =========================================================
(function () {
  const boxSelector = '.dock-service-card, .info-glass-card, .serve-card, .why-bento-card, .project-card, .service-tab, .lifecycle-step, .hw-pill-card';
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.target && e.target.closest && e.target.closest(boxSelector)) return;

    const allBoxes = Array.from(document.querySelectorAll(boxSelector));
    if (allBoxes.length === 0) return;
    const active = document.querySelector('.kb-selected-box');
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    const idx = active ? allBoxes.indexOf(active) : -1;
    const next = allBoxes[(idx + dir + allBoxes.length) % allBoxes.length];
    allBoxes.forEach((b) => b.classList.remove('kb-selected-box'));
    next.classList.add('kb-selected-box');
    next.focus();
    next.scrollIntoView({ behavior: 'smooth', block: 'center' });
    e.preventDefault();
  });
})();


// =========================================================
// SECTION-SCOPED LEFT / RIGHT ARROW NAVIGATION
// =========================================================
(function () {
  const sectionGroups = [
    '.services-architectural-dock .dock-service-card',
    '.vision-creative-grid .info-glass-card',
    '.serve-grid .serve-card',
    '.why-bento-grid .why-bento-card',
    '.projects-grid .project-card',
    '.service-tabs .service-tab',
    '.lifecycle-ribbon .lifecycle-step',
    '#hardwareDiamonds .hw-pill-card'
  ];

  const getActiveGroup = (target) => {
    for (const sel of sectionGroups) {
      const items = Array.from(document.querySelectorAll(sel));
      if (items.length === 0) continue;
      if (target && target.closest && items.some((el) => el === target.closest(sel))) {
        return items;
      }
    }
    // Fallback: pick the group closest to the center of the viewport
    const midY = window.innerHeight / 2;
    let bestGroup = null;
    let bestDist = Infinity;
    for (const sel of sectionGroups) {
      const items = Array.from(document.querySelectorAll(sel));
      if (items.length === 0) continue;
      const rect = items[0].getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
      const dist = Math.abs((rect.top + rect.bottom) / 2 - midY);
      if (dist < bestDist) {
        bestDist = dist;
        bestGroup = items;
      }
    }
    return bestGroup;
  };

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    const group = getActiveGroup(e.target);
    if (!group || group.length === 0) return;

    const active = group.find((el) => el.classList.contains('kb-selected-box')) || document.activeElement;
    const idx = group.indexOf(active);
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    const next = group[(idx + dir + group.length) % group.length];

    document.querySelectorAll('.kb-selected-box').forEach((b) => b.classList.remove('kb-selected-box'));
    next.classList.add('kb-selected-box');
    next.focus();
    e.preventDefault();
  }, true);
})();


// =========================================================
// CLEAR SELECTION ON UP/DOWN ARROW OR MOUSE SCROLL
// =========================================================
(function () {
  const clearSelection = () => {
    document.querySelectorAll('.kb-selected-box').forEach((b) => b.classList.remove('kb-selected-box'));
    if (document.activeElement && document.activeElement.blur && document.activeElement !== document.body) {
      const tag = document.activeElement.tagName.toLowerCase();
      if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
        document.activeElement.blur();
      }
    }
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      clearSelection();
    }
  });

  window.addEventListener('wheel', clearSelection, { passive: true });

  // Sync L-shaped hero card cutout with compact contact form size + 14px gap
  const brandCard = document.querySelector('.connect-brand-card');
  const connectFormWrap = document.getElementById('connect-form');
  if (brandCard && connectFormWrap && typeof ResizeObserver !== 'undefined') {
    const syncHeroCutout = () => {
      const gap = 14;
      brandCard.style.setProperty('--cut-w', `${connectFormWrap.offsetWidth + gap}px`);
      brandCard.style.setProperty('--cut-h', `${connectFormWrap.offsetHeight + gap}px`);
    };
    const ro = new ResizeObserver(syncHeroCutout);
    ro.observe(connectFormWrap);
    window.addEventListener('resize', syncHeroCutout, { passive: true });
    syncHeroCutout();
  }
})();


// =========================================================
// HERO GLASSY TECHNOLOGY WORLD VIDEO CANVAS
// =========================================================
(function initHeroTechVideoCanvas() {
  const canvas = document.getElementById('heroTechVideoCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, t = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = canvas.width = Math.max(300, Math.floor(rect.width * (window.devicePixelRatio || 1)));
    h = canvas.height = Math.max(160, Math.floor(rect.height * (window.devicePixelRatio || 1)));
  }
  resize();
  window.addEventListener('resize', resize);

  const nodes = Array.from({ length: 28 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.0012,
    vy: (Math.random() - 0.5) * 0.0012,
    r: 2 + (i % 3) * 1.4,
    orange: i % 4 === 0
  }));

  function draw() {
    t += 0.015;
    // Deep glassy tech gradient background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#071630');
    grad.addColorStop(0.5, '#0c2752');
    grad.addColorStop(1, '#081b3a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle orbital tech rings
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, w * (0.22 + i * 0.12), h * (0.34 + i * 0.14), t * (i % 2 === 0 ? 0.25 : -0.2), 0, Math.PI * 2);
      ctx.strokeStyle = i === 1 ? 'rgba(223, 90, 12, 0.22)' : 'rgba(56, 189, 248, 0.20)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();

    // Update & draw network nodes + connections
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0.02 || n.x > 0.98) n.vx *= -1;
      if (n.y < 0.05 || n.y > 0.95) n.vy *= -1;

      const px = n.x * w;
      const py = n.y * h;

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dx = (n.x - m.x) * w;
        const dy = (n.y - m.y) * h;
        const dist = Math.hypot(dx, dy);
        if (dist < w * 0.22) {
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(m.x * w, m.y * h);
          ctx.strokeStyle = `rgba(56, 189, 248, ${0.28 * (1 - dist / (w * 0.22))})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(px, py, n.r, 0, Math.PI * 2);
      ctx.fillStyle = n.orange ? '#F59E0B' : '#38BDF8';
      ctx.shadowColor = n.orange ? '#DF5A0C' : '#38BDF8';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    requestAnimationFrame(draw);
  }
  draw();
})();
