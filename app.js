// app.js - ISS 2026 Core Logic and Interactive Animations

document.addEventListener('DOMContentLoaded', () => {

  // =========================================================================
  // WEBSITE UPGRADE HANDLERS (Preloader, Cursor, Theme, Scroll, PWA)
  // =========================================================================

  // 1. Service Worker Registration
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => console.log('Service Worker registered successfully!', reg.scope))
        .catch(err => console.error('Service Worker registration failed:', err));
    });
  }

  // 2. Light / Dark Theme Switching
  const currentTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const mobileThemeToggleBtn = document.getElementById('mobileThemeToggleBtn');

  function toggleTheme() {
    const activeTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  }

  if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);
  if (mobileThemeToggleBtn) mobileThemeToggleBtn.addEventListener('click', toggleTheme);

  // 3. Page Transition Curtain (Entrance)
  const transitionCurtain = document.getElementById('transitionCurtain');
  if (transitionCurtain) {
    gsap.to(transitionCurtain, {
      y: '-100%',
      duration: 0.8,
      ease: 'power3.inOut',
      onComplete: () => {
        gsap.set(transitionCurtain, { y: '100%' }); // reset below screen
      }
    });
  }

  // Page Transition Curtain (Exit Hooks)
  const transitionLinks = document.querySelectorAll('a[href]:not([href^="#"]):not([href=""]):not([target="_blank"])');
  transitionLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const destination = link.getAttribute('href');
      // If it's navigating within origin
      if (destination && !destination.startsWith('http') && transitionCurtain) {
        e.preventDefault();
        gsap.to(transitionCurtain, {
          y: '0%',
          duration: 0.6,
          ease: 'power3.inOut',
          onComplete: () => {
            window.location.href = destination;
          }
        });
      }
    });
  });

  // 4. Preloader Progress Fill & Exit
  const preloader = document.getElementById('preloader');
  const progressFill = document.getElementById('preloaderProgressFill');
  const preloaderPercent = document.getElementById('preloaderPercent');
  
  if (preloader && progressFill && preloaderPercent) {
    let progress = 0;
    const interval = setInterval(() => {
      // Simulate resource loading increment
      progress += Math.floor(Math.random() * 8) + 2;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        
        // Check window load status
        const triggerPreloaderExit = () => {
          gsap.to(preloader, {
            y: '-100%',
            duration: 0.8,
            ease: 'power3.inOut',
            onComplete: () => {
              preloader.style.display = 'none';
              // Trigger entrance GSAP animations on load
              if (window.animateHeroEntrance) {
                window.animateHeroEntrance();
              }
            }
          });
        };

        if (document.readyState === 'complete') {
          triggerPreloaderExit();
        } else {
          window.addEventListener('load', triggerPreloaderExit);
        }
      }
      progressFill.style.width = progress + '%';
      preloaderPercent.textContent = progress + '%';
    }, 40);
  }

  // 5. Custom Follower Cursor
  const cursorDot = document.getElementById('customCursorDot');
  const cursorFollower = document.getElementById('customCursorFollower');
  
  if (cursorDot && cursorFollower) {
    // Mouse coordinates
    let mouseX = 0, mouseY = 0;
    
    // Set position instantly
    const setDotX = gsap.quickSetter(cursorDot, "x", "px");
    const setDotY = gsap.quickSetter(cursorDot, "y", "px");
    const setFollowerX = gsap.quickSetter(cursorFollower, "x", "px");
    const setFollowerY = gsap.quickSetter(cursorFollower, "y", "px");
    
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setDotX(mouseX);
      setDotY(mouseY);
    });

    // Lag smoothing on follower using GSAP ticker
    gsap.ticker.add(() => {
      const dt = 1.0 - Math.pow(0.1, gsap.ticker.deltaRatio() * 0.15); // interpolation speed
      const followerX = gsap.getProperty(cursorFollower, "x") || 0;
      const followerY = gsap.getProperty(cursorFollower, "y") || 0;
      
      const newX = followerX + (mouseX - followerX) * dt;
      const newY = followerY + (mouseY - followerY) * dt;
      
      setFollowerX(newX);
      setFollowerY(newY);
    });

    // Add active styling on hover of interactive elements
    const interactives = document.querySelectorAll('a, button, input, select, textarea, .state-path, .map-hotspot, .glass-card, .category-card');
    interactives.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorFollower.classList.add('hover-active');
      });
      el.addEventListener('mouseleave', () => {
        cursorFollower.classList.remove('hover-active');
      });
    });
  }

  // 6. Scroll Progress Bar
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  if (scrollProgressBar) {
    window.addEventListener('scroll', () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const scrolled = (window.scrollY / totalHeight) * 100;
        scrollProgressBar.style.width = scrolled + '%';
      }
    });
  }

  // 7. Back to Top Button
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    });
    
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // 8. Share QR Code Modal Handlers
  const qrShareBtn = document.getElementById('qrShareBtn');
  const mobileQrShareBtn = document.getElementById('mobileQrShareBtn');
  const qrModal = document.getElementById('qrModal');
  const qrModalCloseBtn = document.getElementById('qrModalCloseBtn');
  const qrModalOverlay = document.getElementById('qrModalOverlay');
  const qrModalImg = document.getElementById('qrModalImg');
  const qrModalUrl = document.getElementById('qrModalUrl');

  function openQrModal() {
    if (qrModal && qrModalImg && qrModalUrl) {
      let currentUrl = window.location.href;
      
      // Replace localhost/127.0.0.1 with local network IP for mobile scanning accessibility
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        const localIP = typeof __LOCAL_IP__ !== 'undefined' ? __LOCAL_IP__ : '10.253.250.169';
        currentUrl = currentUrl.replace(window.location.hostname, localIP);
      }
      
      qrModalUrl.textContent = currentUrl;
      // Set QR API src
      qrModalImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(currentUrl)}`;
      
      // Open modal
      qrModal.style.display = 'flex';
      setTimeout(() => {
        qrModal.classList.add('modal-open');
      }, 10);
    }
  }

  function closeQrModal() {
    if (qrModal) {
      qrModal.classList.remove('modal-open');
      setTimeout(() => {
        qrModal.style.display = 'none';
      }, 300);
    }
  }

  if (qrShareBtn) qrShareBtn.addEventListener('click', openQrModal);
  if (mobileQrShareBtn) mobileQrShareBtn.addEventListener('click', openQrModal);
  if (qrModalCloseBtn) qrModalCloseBtn.addEventListener('click', closeQrModal);
  if (qrModalOverlay) qrModalOverlay.addEventListener('click', closeQrModal);

  // ==========================================
  // 1. Mobile Menu Navigation Toggle
  // ==========================================
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  if (mobileMenuToggle && mobileNav) {
    mobileMenuToggle.addEventListener('click', () => {
      mobileMenuToggle.classList.toggle('open');
      mobileNav.classList.toggle('open');
      document.body.classList.toggle('no-scroll');
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenuToggle.classList.remove('open');
        mobileNav.classList.remove('open');
        document.body.classList.remove('no-scroll');
      });
    });
  }

  // ==========================================
  // 2. Ambient Particles & Leaves Background
  // ==========================================
  const ambientCanvas = document.getElementById('ambientCanvas');
  const ambientCtx = ambientCanvas ? ambientCanvas.getContext('2d') : null;
  let particles = [];
  let animationId = null;

  function resizeAmbientCanvas() {
    if (ambientCanvas) {
      ambientCanvas.width = window.innerWidth;
      ambientCanvas.height = window.innerHeight;
      initParticles();
    }
  }

  class AmbientParticle {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.w = ambientCanvas.width;
      this.h = ambientCanvas.height;
      this.x = Math.random() * this.w;
      this.y = initial ? Math.random() * this.h : this.h + 50;
      this.size = 4 + Math.random() * 14;
      this.speedY = -(0.3 + Math.random() * 0.8);
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.type = Math.random() > 0.45 ? 'leaf' : 'tech';
      this.angle = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.015;
      this.opacity = 0.05 + Math.random() * 0.18;
      this.swaySpeed = 0.005 + Math.random() * 0.01;
      this.swayAmount = 10 + Math.random() * 15;
      this.swayOffset = Math.random() * Math.PI * 2;
    }

    update() {
      this.y += this.speedY;
      this.angle += this.spin;
      
      // Horizontal sway motion
      const sway = Math.sin(this.y * this.swaySpeed + this.swayOffset) * (this.swayAmount * 0.02);
      this.x += this.speedX + sway;

      if (this.y < -50 || this.x < -50 || this.x > this.w + 50) {
        this.reset(false);
      }
    }

    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.globalAlpha = this.opacity;

      if (this.type === 'leaf') {
        // Draw leaf vector shape
        ctx.beginPath();
        // Nature Green Gradient fill
        const grad = ctx.createLinearGradient(0, -this.size, 0, this.size);
        grad.addColorStop(0, '#34d399');
        grad.addColorStop(1, '#047857');
        ctx.fillStyle = grad;
        
        ctx.moveTo(0, -this.size);
        ctx.bezierCurveTo(this.size * 0.6, -this.size * 0.6, this.size * 0.6, this.size * 0.6, 0, this.size);
        ctx.bezierCurveTo(-this.size * 0.6, this.size * 0.6, -this.size * 0.6, -this.size * 0.6, 0, -this.size);
        ctx.fill();

        // Leaf stem line
        ctx.beginPath();
        ctx.strokeStyle = '#064e3b';
        ctx.lineWidth = 0.8;
        ctx.moveTo(0, -this.size);
        ctx.lineTo(0, this.size + this.size * 0.1);
        ctx.stroke();
      } else {
        // Draw circular technology particle
        ctx.beginPath();
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 1;
        ctx.arc(0, 0, this.size * 0.4, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.fillStyle = '#3b82f6';
        ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function initParticles() {
    particles = [];
    const count = Math.min(50, Math.floor((window.innerWidth * window.innerHeight) / 30000));
    for (let i = 0; i < count; i++) {
      particles.push(new AmbientParticle());
    }
  }

  function animateParticles() {
    if (!ambientCtx || !ambientCanvas) return;
    ambientCtx.clearRect(0, 0, ambientCanvas.width, ambientCanvas.height);
    
    particles.forEach(p => {
      p.update();
      p.draw(ambientCtx);
    });

    animationId = requestAnimationFrame(animateParticles);
  }

  if (ambientCanvas && ambientCtx) {
    resizeAmbientCanvas();
    window.addEventListener('resize', resizeAmbientCanvas);
    animateParticles();
  }

  // ==========================================
  // 3. Interactive Canvas-Based 3D Earth Globe
  // ==========================================
  const earthCanvas = document.getElementById('earthCanvas');
  const earthCtx = earthCanvas ? earthCanvas.getContext('2d') : null;
  let earthPoints = [];
  let earthConnections = [];
  let sphereRadius = 85;
  let rotateX = -0.3;
  let rotateY = 0.5;
  let targetRotateX = rotateX;
  let targetRotateY = rotateY;
  let isDraggingEarth = false;
  let lastMouseX = 0;
  let lastMouseY = 0;
  let autoSpinSpeed = 0.003;

  function initEarthGlobe() {
    if (!earthCanvas || !earthCtx) return;
    
    // Fit canvas size to its container client dimensions
    const rect = earthCanvas.parentElement.getBoundingClientRect();
    earthCanvas.width = rect.width;
    earthCanvas.height = rect.height;

    earthPoints = [];
    // Fibonacci sphere grid distribution
    const numPoints = 250;
    for (let i = 0; i < numPoints; i++) {
      const y = 1 - (i / (numPoints - 1)) * 2; // maps from 1 to -1
      const radAtY = Math.sqrt(1 - y * y);
      const theta = 1.618033988749895 * 2 * Math.PI * i; // Golden ratio
      const x = Math.cos(theta) * radAtY;
      const z = Math.sin(theta) * radAtY;

      earthPoints.push({
        x: x * sphereRadius,
        y: y * sphereRadius,
        z: z * sphereRadius,
        // Assign random connectivity potential
        connected: Math.random() > 0.94
      });
    }

    // Set up global connections between random dots (comms arcs)
    earthConnections = [];
    const connectedPoints = earthPoints.filter(p => p.connected);
    for (let j = 0; j < connectedPoints.length; j++) {
      for (let k = j + 1; k < connectedPoints.length; k++) {
        // Create a connection link with 25% probability
        if (Math.random() > 0.75) {
          earthConnections.push({
            p1: connectedPoints[j],
            p2: connectedPoints[k],
            pct: 0,
            speed: 0.01 + Math.random() * 0.02
          });
        }
      }
    }
  }

  function drawEarthGlobe() {
    if (!earthCanvas || !earthCtx) return;

    const width = earthCanvas.width;
    const height = earthCanvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const perspective = 300;

    earthCtx.clearRect(0, 0, width, height);

    // Apply auto spin when not dragging
    if (!isDraggingEarth) {
      targetRotateY += autoSpinSpeed;
    }

    // Dampen/Interpolate rotations for smooth response
    rotateX += (targetRotateX - rotateX) * 0.1;
    rotateY += (targetRotateY - rotateY) * 0.1;

    const cosX = Math.cos(rotateX);
    const sinX = Math.sin(rotateX);
    const cosY = Math.cos(rotateY);
    const sinY = Math.sin(rotateY);

    // 1. Calculate projected coords for all points
    const projected = earthPoints.map(p => {
      // Rotate around Y-axis (Spin)
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;

      // Rotate around X-axis (Tilt)
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;

      // Perspective scale factor
      const scale = perspective / (perspective + z2);
      const px = centerX + x1 * scale;
      const py = centerY + y2 * scale;

      return { x: px, y: py, z: z2, scale: scale, orig: p };
    });

    // 2. Draw Connection Arcs in the front hemisphere
    earthCtx.lineWidth = 1;
    earthConnections.forEach(conn => {
      const idx1 = earthPoints.indexOf(conn.p1);
      const idx2 = earthPoints.indexOf(conn.p2);
      
      const pr1 = projected[idx1];
      const pr2 = projected[idx2];

      // Draw only if both points are reasonably in the front (depth z < 30)
      if (pr1.z < 20 && pr2.z < 20) {
        // Draw the curved transmission arc
        earthCtx.beginPath();
        
        // Midpoint and control point calculation
        const midX = (pr1.x + pr2.x) / 2;
        const midY = (pr1.y + pr2.y) / 2;
        
        // Shift control point outward from center
        const dx = midX - centerX;
        const dy = midY - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        const ctrlX = midX + (dx / dist) * 25;
        const ctrlY = midY + (dy / dist) * 25;

        // Gradient representing connection flow
        const grad = earthCtx.createLinearGradient(pr1.x, pr1.y, pr2.x, pr2.y);
        grad.addColorStop(0, 'rgba(16, 185, 129, 0.4)');
        grad.addColorStop(0.5, 'rgba(6, 182, 212, 0.6)');
        grad.addColorStop(1, 'rgba(59, 130, 246, 0.4)');
        
        earthCtx.strokeStyle = grad;
        earthCtx.moveTo(pr1.x, pr1.y);
        earthCtx.quadraticCurveTo(ctrlX, ctrlY, pr2.x, pr2.y);
        earthCtx.stroke();

        // Draw animated data packet dot traveling along the arc
        conn.pct += conn.speed;
        if (conn.pct > 1) conn.pct = 0;
        
        // Quadratic bezier formula
        const t = conn.pct;
        const packetX = (1 - t) * (1 - t) * pr1.x + 2 * (1 - t) * t * ctrlX + t * t * pr2.x;
        const packetY = (1 - t) * (1 - t) * pr1.y + 2 * (1 - t) * t * ctrlY + t * t * pr2.y;

        earthCtx.beginPath();
        earthCtx.fillStyle = '#22d3ee';
        earthCtx.arc(packetX, packetY, 2.5, 0, Math.PI * 2);
        earthCtx.shadowColor = '#06b6d4';
        earthCtx.shadowBlur = 6;
        earthCtx.fill();
        earthCtx.shadowBlur = 0; // Reset shadow
      }
    });

    // 3. Draw Points (Sort by depth so background points render behind foreground ones)
    const sortedProjected = [...projected].sort((a, b) => b.z - a.z);
    
    sortedProjected.forEach(p => {
      // Map depth z (goes from -radius to +radius) to alpha and size
      const maxZ = sphereRadius;
      const t = (p.z + maxZ) / (2 * maxZ); // 0 at front (closest), 1 at back (furthest)
      
      const opacity = Math.max(0.1, 1 - t * 0.85); // closer points are brighter
      const size = Math.max(0.8, (1.8 - t * 1.2) * p.scale);

      // Nature to Tech Color Interpolation (Latitude gradient based on Y index)
      const latNormalized = (p.orig.y + sphereRadius) / (2 * sphereRadius); // 0 to 1
      let colorRGB = '52, 211, 153'; // Emerald
      if (latNormalized > 0.6) {
        colorRGB = '6, 182, 212'; // Cyan
      } else if (latNormalized < 0.3) {
        colorRGB = '59, 130, 246'; // Blue
      }

      earthCtx.beginPath();
      earthCtx.fillStyle = `rgba(${colorRGB}, ${opacity})`;
      earthCtx.arc(p.x, p.y, size, 0, Math.PI * 2);
      
      // If it's a critical node, add a subtle halo ring
      if (p.orig.connected && p.z < 10) {
        earthCtx.fill();
        earthCtx.beginPath();
        earthCtx.strokeStyle = `rgba(${colorRGB}, ${opacity * 0.4})`;
        earthCtx.lineWidth = 0.8;
        earthCtx.arc(p.x, p.y, size * 2.5, 0, Math.PI * 2);
        earthCtx.stroke();
      } else {
        earthCtx.fill();
      }
    });

    requestAnimationFrame(drawEarthGlobe);
  }

  // Interactivity Drag Controls for Earth
  if (earthCanvas) {
    initEarthGlobe();
    drawEarthGlobe();

    window.addEventListener('resize', initEarthGlobe);

    // Mouse Press/Drag events
    earthCanvas.addEventListener('mousedown', (e) => {
      isDraggingEarth = true;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDraggingEarth) return;
      const dx = e.clientX - lastMouseX;
      const dy = e.clientY - lastMouseY;
      
      targetRotateY += dx * 0.005;
      targetRotateX += dy * 0.005;
      
      // Constraint vertical tilt (X rotation) to avoid full upside down flip
      targetRotateX = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, targetRotateX));

      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
    });

    window.addEventListener('mouseup', () => {
      isDraggingEarth = false;
    });

    // Touch event support for Mobile
    earthCanvas.addEventListener('touchstart', (e) => {
      isDraggingEarth = true;
      lastMouseX = e.touches[0].clientX;
      lastMouseY = e.touches[0].clientY;
    });

    window.addEventListener('touchmove', (e) => {
      if (!isDraggingEarth) return;
      const dx = e.touches[0].clientX - lastMouseX;
      const dy = e.touches[0].clientY - lastMouseY;
      
      targetRotateY += dx * 0.005;
      targetRotateX += dy * 0.005;
      targetRotateX = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, targetRotateX));

      lastMouseX = e.touches[0].clientX;
      lastMouseY = e.touches[0].clientY;
    });

    window.addEventListener('touchend', () => {
      isDraggingEarth = false;
    });
  }

  // ==========================================
  // 4. Parallax Tree Layering & Mouse coordinator
  // ==========================================
  const heroSection = document.getElementById('home');
  const treeLayerBack = document.getElementById('treeLayerBack');
  const treeLayerMiddle = document.getElementById('treeLayerMiddle');
  const treeLayerFront = document.getElementById('treeLayerFront');

  if (heroSection) {
    heroSection.addEventListener('mousemove', (e) => {
      // Screen width ratio coords
      const widthVal = window.innerWidth;
      const heightVal = window.innerHeight;
      const mouseX = (e.clientX / widthVal - 0.5) * 2; // maps -1 to 1
      const mouseY = (e.clientY / heightVal - 0.5) * 2; // maps -1 to 1

      // Shift trees horizontally and vertically based on depth coefficients
      if (treeLayerBack) {
        treeLayerBack.style.transform = `translateX(${mouseX * -8}px) translateY(${mouseY * -3}px)`;
      }
      if (treeLayerMiddle) {
        treeLayerMiddle.style.transform = `translateX(${mouseX * -16}px) translateY(${mouseY * -6}px)`;
      }
      if (treeLayerFront) {
        treeLayerFront.style.transform = `translateX(${mouseX * -28}px) translateY(${mouseY * -10}px)`;
      }
    });

    // Scroll parallax layer shift
    window.addEventListener('scroll', () => {
      const scrollPos = window.scrollY;
      // Shift trees upwards slightly slower than standard scroll speed
      if (treeLayerBack) treeLayerBack.style.bottom = `${-5 - scrollPos * 0.08}px`;
      if (treeLayerMiddle) treeLayerMiddle.style.bottom = `${-5 - scrollPos * 0.16}px`;
      if (treeLayerFront) treeLayerFront.style.bottom = `${-5 - scrollPos * 0.28}px`;
    });
  }

  // ==========================================
  // 5. 3D Tilt Effect on Hero Card
  // ==========================================
  const heroCard3D = document.getElementById('heroCard3D');
  if (heroCard3D) {
    const cardBody = heroCard3D.querySelector('.hero-glass-card');
    
    cardBody.addEventListener('mousemove', (e) => {
      const rect = cardBody.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const mx = (e.clientX - rect.left) / w - 0.5;
      const my = (e.clientY - rect.top) / h - 0.5;

      // Rotate card up to 10 degrees based on cursor offset
      const rx = -my * 10;
      const ry = mx * 10;

      heroCard3D.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    });

    cardBody.addEventListener('mouseleave', () => {
      heroCard3D.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }

  // ==========================================
  // 6. GSAP Scroll Trigger Animations
  // ==========================================
  // Register ScrollTrigger plugin if GSAP is available
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Navbar scroll background fade
    gsap.to('.navbar-header', {
      scrollTrigger: {
        trigger: 'body',
        start: 'top -50px',
        toggleActions: 'play none none reverse',
      },
      background: 'rgba(3, 10, 8, 0.85)',
      boxShadow: '0 8px 30px rgba(0, 0, 0, 0.3)',
      duration: 0.3
    });

    // Reveal Left animations
    gsap.utils.toArray('.reveal-left').forEach(el => {
      gsap.fromTo(el, 
        { opacity: 0, x: -60 },
        { 
          opacity: 1, 
          x: 0,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none'
          }
        }
      );
    });

    // Reveal Right animations
    gsap.utils.toArray('.reveal-right').forEach(el => {
      gsap.fromTo(el, 
        { opacity: 0, x: 60 },
        { 
          opacity: 1, 
          x: 0,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none'
          }
        }
      );
    });

    // Reveal Y elements
    gsap.utils.toArray('.reveal-y').forEach(el => {
      gsap.fromTo(el, 
        { opacity: 0, y: 50 },
        { 
          opacity: 1, 
          y: 0,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none'
          }
        }
      );
    });

    // Hero content entrance (deferred until preloader finishes)
    window.animateHeroEntrance = () => {
      gsap.from('.hero-logo-badge', { opacity: 0, y: -20, duration: 0.8, ease: 'power2.out' });
      gsap.from('.hero-title', { opacity: 0, y: 30, duration: 1, delay: 0.15, ease: 'power3.out' });
      gsap.from('.hero-subtitle', { opacity: 0, y: 20, duration: 1, delay: 0.3, ease: 'power3.out' });
      gsap.from('.hero-actions', { opacity: 0, y: 20, duration: 1, delay: 0.45, ease: 'power3.out' });
      gsap.from('.hero-visual', { opacity: 0, scale: 0.9, duration: 1.2, delay: 0.25, ease: 'power3.out' });
    };

    // Stats counter trigger
    ScrollTrigger.create({
      trigger: '.stats-grid',
      start: 'top 80%',
      onEnter: () => animateCounters()
    });

    // Timeline vertical progress drawing
    gsap.to('#timelineProgress', {
      scrollTrigger: {
        trigger: '.timeline-wrapper',
        start: 'top 60%',
        end: 'bottom 60%',
        scrub: true,
      },
      height: '100%',
      ease: 'none'
    });

    // Timeline node highlights active toggling
    gsap.utils.toArray('.timeline-item').forEach(item => {
      ScrollTrigger.create({
        trigger: item,
        start: 'top 65%',
        end: 'bottom 45%',
        onEnter: () => item.classList.add('node-active'),
        onEnterBack: () => item.classList.add('node-active'),
        onLeave: () => item.classList.remove('node-active'),
        onLeaveBack: () => item.classList.remove('node-active')
      });
    });

    // Staggered reveal for Category Cards
    gsap.fromTo('.category-card',
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.categories-grid',
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      }
    );

    // Staggered reveal for Benefit Cards
    gsap.fromTo('.benefit-card',
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.benefits-grid',
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      }
    );

    // Staggered reveal for Gallery Items
    gsap.fromTo('.gallery-item',
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.05,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.gallery-masonry',
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      }
    );

    // Responsive ScrollTriggers for Participation Guide Timeline Progress
    const mm = gsap.matchMedia();

    // Desktop: Horizontal Progress
    mm.add("(min-width: 769px)", () => {
      gsap.to('#participationProgress', {
        scrollTrigger: {
          trigger: '.participation-timeline-wrapper',
          start: 'top 70%',
          end: 'bottom 70%',
          scrub: true
        },
        width: '100%',
        ease: 'none'
      });
    });

    // Mobile: Vertical Progress
    mm.add("(max-width: 768px)", () => {
      gsap.to('#participationProgress', {
        scrollTrigger: {
          trigger: '.participation-timeline-wrapper',
          start: 'top 60%',
          end: 'bottom 80%',
          scrub: true
        },
        height: '100%',
        ease: 'none'
      });
    });

    // Card active states synchronization
    gsap.utils.toArray('.step-card').forEach(card => {
      ScrollTrigger.create({
        trigger: card,
        start: window.innerWidth > 768 ? 'top 70%' : 'top 65%',
        onEnter: () => card.classList.add('step-active'),
        onEnterBack: () => card.classList.add('step-active'),
        onLeaveBack: () => card.classList.remove('step-active')
      });
    });

  } else {
    // Fallback: Show elements if GSAP is blocked or fails to load
    const elements = document.querySelectorAll('.reveal-left, .reveal-right, .reveal-y, .category-card, .benefit-card, .gallery-item');
    elements.forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });

    // Fallback for timeline drawing and node highlights
    const progress = document.getElementById('timelineProgress');
    if (progress) progress.style.height = '100%';
    document.querySelectorAll('.timeline-item').forEach(item => {
      item.classList.add('node-active');
    });

    // Fallback for participation progress and step active highlights
    const partProgress = document.getElementById('participationProgress');
    if (partProgress) {
      if (window.innerWidth > 768) {
        partProgress.style.width = '100%';
      } else {
        partProgress.style.height = '100%';
      }
    }
    document.querySelectorAll('.step-card').forEach(card => {
      card.classList.add('step-active');
    });

    // Fallback counter trigger via basic IntersectionObserver
    const statsContainer = document.querySelector('.stats-grid');
    if (statsContainer) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounters();
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2 });
      observer.observe(statsContainer);
    }
  }

  // ==========================================
  // 7. Dynamic Stats Counter Function
  // ==========================================
  let countersAnimated = false;
  
  function animateCounters() {
    if (countersAnimated) return;
    countersAnimated = true;

    const statsElements = document.querySelectorAll('.stat-counter');
    statsElements.forEach(stat => {
      const targetValue = parseInt(stat.getAttribute('data-target'));
      const duration = 2000; // milliseconds
      let startTime = null;

      function updateCounter(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function: Cubic Out
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        const currentCount = Math.floor(easedProgress * targetValue);

        stat.textContent = currentCount.toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        }
      }
      requestAnimationFrame(updateCounter);
    });
  }

  // ==========================================
  // 8. Responsive Project Showcase Carousel
  // ==========================================
  const carouselTrack = document.getElementById('carouselTrack');
  const carouselSlides = document.querySelectorAll('.carousel-slide');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const indicatorsContainer = document.getElementById('carouselIndicators');
  
  let currentSlideIndex = 0;
  let itemsPerScreen = 3;
  let totalSlides = carouselSlides.length;

  function calculateCarouselLayout() {
    const w = window.innerWidth;
    if (w < 768) {
      itemsPerScreen = 1;
    } else if (w < 992) {
      itemsPerScreen = 2;
    } else {
      itemsPerScreen = 3;
    }
    
    // Set slide widths dynamically
    const gap = 24; // matches style.css gap
    const viewportWidth = carouselTrack.parentElement.getBoundingClientRect().width;
    const itemWidth = (viewportWidth - (gap * (itemsPerScreen - 1))) / itemsPerScreen;
    
    carouselSlides.forEach(slide => {
      slide.style.flex = `0 0 ${itemWidth}px`;
    });

    createCarouselIndicators();
    moveCarousel(true); // Snap back or maintain index bounds
  }

  function createCarouselIndicators() {
    if (!indicatorsContainer) return;
    indicatorsContainer.innerHTML = '';
    
    const count = totalSlides - itemsPerScreen + 1;
    if (count <= 1) return; // No indicators needed if all fit on screen

    for (let i = 0; i < count; i++) {
      const dot = document.createElement('div');
      dot.className = `indicator-dot ${i === currentSlideIndex ? 'active' : ''}`;
      dot.addEventListener('click', () => {
        currentSlideIndex = i;
        moveCarousel();
      });
      indicatorsContainer.appendChild(dot);
    }
  }

  function moveCarousel(snap = false) {
    if (!carouselTrack) return;

    // Constraint indices
    const maxIndex = totalSlides - itemsPerScreen;
    currentSlideIndex = Math.max(0, Math.min(maxIndex, currentSlideIndex));

    const gap = 24;
    const slideWidth = carouselSlides[0].getBoundingClientRect().width;
    const offset = currentSlideIndex * (slideWidth + gap);

    carouselTrack.style.transition = snap ? 'none' : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
    carouselTrack.style.transform = `translateX(${-offset}px)`;

    // Update active dot indicators
    const dots = document.querySelectorAll('.indicator-dot');
    dots.forEach((dot, idx) => {
      if (idx === currentSlideIndex) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    // Disable button states at bounds
    if (prevBtn && nextBtn) {
      prevBtn.disabled = currentSlideIndex === 0;
      nextBtn.disabled = currentSlideIndex === maxIndex;
      prevBtn.style.opacity = prevBtn.disabled ? '0.4' : '1';
      nextBtn.style.opacity = nextBtn.disabled ? '0.4' : '1';
    }
  }

  if (carouselTrack && carouselSlides.length > 0) {
    calculateCarouselLayout();
    window.addEventListener('resize', calculateCarouselLayout);

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        currentSlideIndex--;
        moveCarousel();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        currentSlideIndex++;
        moveCarousel();
      });
    }
  }

  // ==========================================
  // 9. Contact / Join Form Interactivity
  // ==========================================
  const contactForm = document.getElementById('summitRegisterForm');
  const submitBtn = document.getElementById('submitFormBtn');
  const successAlert = document.getElementById('formSuccessAlert');

  if (contactForm && submitBtn && successAlert) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Show temporary spinner button feedback
      submitBtn.innerHTML = '<span>Submitting Registration...</span> <i class="fa-solid fa-circle-notch fa-spin"></i>';
      submitBtn.disabled = true;

      // Simulate API submission delay (1.5s)
      setTimeout(() => {
        // Hide form and show glass success panel
        contactForm.classList.add('hide-at-start');
        successAlert.classList.remove('hide-at-start');
      }, 1500);
    });
  }

  // ==========================================
  // 10. Smooth Navbar Link Highlight Synchronization
  // ==========================================
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let currentActive = '';
    const scrollPos = window.scrollY + 100; // offset for nav header height

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        currentActive = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      const hrefVal = link.getAttribute('href').substring(1);
      if (hrefVal === currentActive) {
        link.classList.add('active');
      }
    });
  });

  // ==========================================
  // 11. Project Categories Details Modal Logic
  // ==========================================
  const categoryData = {
    environment: {
      title: "Environment & Sustainability",
      icon: "fa-leaf",
      desc: "Promoting local biodiversity preservation, environmental audits, nature preservation, and deployment of real-time sensor nodes to monitor ecosystems.",
      criteria: [
        "Measurable ecological improvement metrics (e.g. canopy density, soil quality).",
        "Integration of hardware sensors (temperature, moisture, humidity).",
        "Clear long-term data collection protocols."
      ],
      examples: ["Soil Metrics Logger Grid", "Biodiversity Mapping Platform", "Automated Watering Network"]
    },
    waste: {
      title: "Waste Management",
      icon: "fa-recycle",
      desc: "Developing solutions for plastic reduction, organic composting, garbage sorting, and automated cleanups using mechanical and computational logic.",
      criteria: [
        "Reduces institutional or communal plastic footprint by a verifiable percentage.",
        "Demonstrates high mechanical durability and safety standards.",
        "Clear blueprint outlining local community integration."
      ],
      examples: ["AI Trash Classification Camera", "Solar-Powered River Cleanup Skimmer", "Classroom Organic Compost Hub"]
    },
    energy: {
      title: "Energy Audit",
      icon: "fa-bolt",
      desc: "Auditing school electricity consumption patterns, designing micro-solar charging setups, and crafting actionable energy-saving playbooks.",
      criteria: [
        "Provides a thorough, calculated audit of target building consumption.",
        "Offers a clear estimation of potential solar/wind offset kilowatts.",
        "Presents high-fidelity CAD blueprints or physical circuit wiring."
      ],
      examples: ["School Board Energy Efficiency Report", "Solar Device Charging Hub", "Smart Light Motion Sensor Switch Grid"]
    },
    tree: {
      title: "Tree Plantation",
      icon: "fa-tree",
      desc: "Deploying seed dispersion mechanisms, monitoring neighborhood forest canopies, and building cloud-tracked forestry databases.",
      criteria: [
        "Verifiable strategy showing planting survival rate tracking.",
        "GPS-tagged coordinates mapping for planted sites.",
        "Active involvement of student volunteers and community boards."
      ],
      examples: ["Drone-Assisted Seed Dropper", "Virtual Forest Growth Tracker", "Soil Water Tracker & Hydration Kits"]
    },
    school: {
      title: "School Development",
      icon: "fa-school",
      desc: "Transforming standard classrooms into sustainability labs by building zero-waste canteens, rooftop gardens, and greywater filtration grids.",
      criteria: [
        "Solves a direct, localized resource drain inside the host school.",
        "Fosters student engagement through open, accessible learning workshops.",
        "Low-maintenance construction designs."
      ],
      examples: ["Rooftop Hydroponic Garden", "Cafeteria Greywater Filter", "Zero-Waste Campus Station Guide"]
    },
    health: {
      title: "Community Health",
      icon: "fa-heart-pulse",
      desc: "Auditing local air pollution levels, designing clean water accessibility devices, and establishing active student health reporting networks.",
      criteria: [
        "Monitors or mitigates a specific health risk factor (e.g. particulates, toxins).",
        "Hardware is tested and calibrated against standard baselines.",
        "Clear communication layout for public safety warnings."
      ],
      examples: ["Particle Air Pollution Tracker Grid", "Water Quality Bio-Sensor Kit", "Urban Noise Metrics Map App"]
    },
    digital: {
      title: "Digital Literacy",
      icon: "fa-laptop-code",
      desc: "Coding software systems, tracking environmental metrics on cloud databases, and programming microcontrollers to monitor local ecosystems.",
      criteria: [
        "Open-source codebase (GitHub link required for final submission).",
        "Clean, interactive UI dashboard showing real-time metrics.",
        "Secure APIs and data compression algorithms."
      ],
      examples: ["Open-Source Eco-Sensor Dashboard", "Citizen Climate Mapping API", "STEM IoT Microcontroller Toolkit"]
    },
    innovation: {
      title: "Innovation (Wildcard)",
      icon: "fa-gears",
      desc: "A wildcard stream merging mechanical robotics, advanced chemistry, computational physics, and unclassified ecological solutions.",
      criteria: [
        "Demonstrates a highly novel, creative approach to environmental problems.",
        "Strong multidisciplinary integration (chemistry, physics, coding).",
        "Tested prototype with verifiable validation metrics."
      ],
      examples: ["Solar-Powered Autonomous Path Sweeper", "Bio-degradable Plastic Formula", "Piezoelectric Energy Harvesting Floor Tiles"]
    }
  };

  const modal = document.getElementById('categoryModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalIcon = document.getElementById('modalIcon');
  const modalDesc = document.getElementById('modalDesc');
  const modalCriteria = document.getElementById('modalCriteria');
  const modalExamples = document.getElementById('modalExamples');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalOverlay = document.getElementById('modalOverlay');

  if (modal && modalTitle && modalIcon && modalDesc && modalCriteria && modalExamples) {
    document.querySelectorAll('.category-btn-read').forEach(button => {
      button.addEventListener('click', () => {
        const categoryKey = button.getAttribute('data-category');
        const data = categoryData[categoryKey];
        if (!data) return;

        // Populate content
        modalTitle.textContent = data.title;
        modalIcon.className = `fa-solid ${data.icon}`;
        modalDesc.textContent = data.desc;

        // Populate criteria list
        modalCriteria.innerHTML = '';
        data.criteria.forEach(point => {
          const li = document.createElement('li');
          li.textContent = point;
          modalCriteria.appendChild(li);
        });

        // Populate examples
        modalExamples.innerHTML = '';
        data.examples.forEach(ex => {
          const span = document.createElement('span');
          span.className = 'ex-badge';
          span.textContent = ex;
          modalExamples.appendChild(span);
        });

        // Open Modal
        modal.classList.add('modal-open');
        document.body.style.overflow = 'hidden'; // lock scroll
      });
    });

    const closeModal = () => {
      modal.classList.remove('modal-open');
      document.body.style.overflow = ''; // unlock scroll
    };

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalOverlay) modalOverlay.addEventListener('click', closeModal);
    
    // Close on Escape key
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('modal-open')) {
        closeModal();
      }
    });
  }

  // ==========================================
  // 12. 3D Parallax Mouse Tilt Interactivity for Benefit Cards
  // ==========================================
  const benefitCards = document.querySelectorAll('.benefit-card');
  benefitCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const w = rect.width;
      const h = rect.height;
      
      // Normalized coordinates (-1 to 1)
      const mx = (x - w/2) / (w/2);
      const my = (y - h/2) / (h/2);
      
      // Rotate up to 10 degrees
      const rx = -my * 10;
      const ry = mx * 10;
      
      card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });

  // ==========================================
  // 13. Interactive Gallery Filters & Fullscreen Lightbox
  // ==========================================
  
  // Filter Logic
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  
  if (filterBtns.length > 0 && galleryItems.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle active state
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const category = btn.getAttribute('data-filter');
        
        // Stagger scale-down anim
        gsap.to(galleryItems, {
          scale: 0.8,
          opacity: 0,
          duration: 0.25,
          stagger: 0.02,
          ease: 'power2.in',
          onComplete: () => {
            const visibleItems = [];
            
            galleryItems.forEach(item => {
              const itemCat = item.getAttribute('data-category');
              if (category === 'all' || itemCat === category) {
                item.style.display = 'block';
                visibleItems.push(item);
              } else {
                item.style.display = 'none';
              }
            });
            
            // Stagger scale-up anim back in
            gsap.to(visibleItems, {
              scale: 1,
              opacity: 1,
              duration: 0.35,
              stagger: 0.04,
              ease: 'power2.out'
            });
            
            // Refresh triggers so page layouts adjust scroll offsets
            setTimeout(() => {
              ScrollTrigger.refresh();
            }, 100);
          }
        });
      });
    });
  }

  // Lightbox Logic
  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxOverlay = document.getElementById('lightboxOverlay');

  if (lightbox && lightboxImg && lightboxTitle && lightboxDesc) {
    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('.gallery-img');
        const title = item.querySelector('h3');
        const desc = item.querySelector('p');
        
        if (img && title && desc) {
          lightboxImg.src = img.src;
          lightboxImg.alt = img.alt;
          lightboxTitle.textContent = title.textContent;
          lightboxDesc.textContent = desc.textContent;
          
          lightbox.classList.add('lightbox-open');
          document.body.style.overflow = 'hidden'; // lock scroll
        }
      });
    });

    const closeLightbox = () => {
      lightbox.classList.remove('lightbox-open');
      document.body.style.overflow = ''; // unlock scroll
    };

    if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
    if (lightboxOverlay) lightboxOverlay.addEventListener('click', closeLightbox);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('lightbox-open')) {
        closeLightbox();
      }
    });
  }

  // -----------------------------------------------------------------------
  // INTERACTIVE INDIA MAP — State Hover Pins + Explorer Sidebar
  // -----------------------------------------------------------------------

  const stateData = {
    dl: {
      name: 'Delhi NCR',
      schools: 38,
      projects: 72,
      focus: 'Urban Sustainability & Air Quality',
      projectTitle: 'AQ Drone Network',
      projectDesc: 'A swarm of micro-drones mapping real-time pollution corridors across Delhi NCR to guide school-based air quality interventions.',
      target: 82
    },
    mh: {
      name: 'Maharashtra',
      schools: 54,
      projects: 98,
      focus: 'Waste Management & Circularity',
      projectTitle: 'BioBlock Builder',
      projectDesc: 'Transforming municipal organic waste into compressed biogas bricks for rural schools, reducing LPG dependency by 60%.',
      target: 76
    },
    ka: {
      name: 'Karnataka',
      schools: 41,
      projects: 67,
      focus: 'Renewable Energy Audits',
      projectTitle: 'Solar Microinverter Kit',
      projectDesc: 'A low-cost DIY solar microinverter enabling schools to measure, visualize, and optimize panel yield on a mobile dashboard.',
      target: 71
    },
    tn: {
      name: 'Tamil Nadu',
      schools: 36,
      projects: 59,
      focus: 'Coastal Ecology & Ocean Health',
      projectTitle: 'SeaSense Buoy Array',
      projectDesc: 'Floating IoT buoys deployed by school students to continuously log salinity, temperature, and microplastic density along coastlines.',
      target: 68
    },
    wb: {
      name: 'West Bengal',
      schools: 29,
      projects: 48,
      focus: 'Mangrove & Wetland Conservation',
      projectTitle: 'Sundarbans Seedling Drone',
      projectDesc: 'Precision drone seeding of mangrove propagules in degraded coastal zones, with satellite monitoring for survival rate tracking.',
      target: 65
    },
    gj: {
      name: 'Gujarat',
      schools: 33,
      projects: 55,
      focus: 'Solar Innovation & Energy Literacy',
      projectTitle: 'SolarCycle Campus',
      projectDesc: 'A campus-wide solar cycle charging station, student-built and maintained, powering school laptops and science lab equipment.',
      target: 73
    },
    rj: {
      name: 'Rajasthan',
      schools: 27,
      projects: 44,
      focus: 'Water Conservation & Rainwater Harvesting',
      projectTitle: 'Baoli Revival Kit',
      projectDesc: 'Reviving ancient stepwell (baoli) structures near school campuses to replenish groundwater and demonstrate traditional water wisdom.',
      target: 61
    },
    kl: {
      name: 'Kerala',
      schools: 31,
      projects: 52,
      focus: 'Biodiversity & Tree Plantation',
      projectTitle: 'Western Ghats Bio-Map',
      projectDesc: 'A crowd-sourced biodiversity mapping platform where student groups log endemic species sightings along forest transects.',
      target: 79
    }
  };

  const mapTooltip     = document.getElementById('mapTooltip');
  const tooltipState   = document.getElementById('tooltipState');
  const tooltipSchools = document.getElementById('tooltipSchools');
  const tooltipProjs   = document.getElementById('tooltipProjects');

  const explorerDefault    = document.getElementById('explorerDefaultPrompt');
  const explorerActive     = document.getElementById('explorerActiveContent');
  const explorerStateName  = document.getElementById('explorerStateName');
  const explorerSchoolsVal = document.getElementById('explorerSchoolsVal');
  const explorerProjsVal   = document.getElementById('explorerProjectsVal');
  const explorerFocusBadge = document.getElementById('explorerFocusBadge');
  const explorerProjTitle  = document.getElementById('explorerProjectTitle');
  const explorerProjDesc   = document.getElementById('explorerProjectDesc');
  const explorerProgress   = document.getElementById('explorerProgressBarFill');
  const explorerTargetPct  = document.getElementById('explorerTargetPct');

  const mapHotspots = document.querySelectorAll('.map-hotspot');

  let tooltipX = 0, tooltipY = 0;

  const showExplorerCard = (key) => {
    const d = stateData[key];
    if (!d) return;

    // Update sidebar content
    explorerStateName.textContent  = d.name;
    explorerSchoolsVal.textContent = d.schools;
    explorerProjsVal.textContent   = d.projects;
    explorerFocusBadge.textContent = d.focus;
    explorerProjTitle.textContent  = d.projectTitle;
    explorerProjDesc.textContent   = d.projectDesc;
    explorerTargetPct.textContent  = d.target + '%';

    // Animate transition
    explorerDefault.style.opacity   = '0';
    explorerDefault.style.transform = 'translateY(-8px)';

    setTimeout(() => {
      explorerDefault.style.display  = 'none';
      explorerActive.classList.remove('hide-at-start');
      explorerActive.style.opacity   = '0';
      explorerActive.style.transform = 'translateY(12px)';

      // Next tick to allow display switch
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          explorerActive.style.transition  = 'opacity 0.35s ease, transform 0.35s ease';
          explorerActive.style.opacity     = '1';
          explorerActive.style.transform   = 'translateY(0)';
          explorerProgress.style.width     = d.target + '%';
        });
      });
    }, 200);
  };

  const resetExplorerCard = () => {
    explorerActive.style.opacity   = '0';
    explorerActive.style.transform = 'translateY(8px)';

    setTimeout(() => {
      explorerActive.classList.add('hide-at-start');
      explorerDefault.style.display   = '';
      explorerDefault.style.opacity   = '1';
      explorerDefault.style.transform = 'translateY(0)';
      explorerStateName.textContent   = 'National Footprint';
      explorerProgress.style.width    = '0%';
    }, 250);
  };

  // Track mouse position for tooltip (with offset to avoid cursor flicker)
  document.addEventListener('mousemove', (e) => {
    tooltipX = e.clientX;
    tooltipY = e.clientY;
    if (mapTooltip.classList.contains('visible')) {
      mapTooltip.style.left = (tooltipX + 15) + 'px';
      mapTooltip.style.top  = (tooltipY + 15) + 'px';
    }
  });

  // Select both state paths and hotspots for hover sync
  const interactiveMapElements = document.querySelectorAll('.state-path.state-participating, .map-hotspot');

  interactiveMapElements.forEach(elem => {
    const key = elem.getAttribute('data-state');
    const d   = stateData[key];
    if (!d) return;

    elem.addEventListener('mouseenter', () => {
      // Highlight both state path and hotspot pin
      document.querySelectorAll(`[data-state="${key}"]`).forEach(el => {
        el.classList.add('active');
      });

      // Update and show tooltip
      tooltipState.textContent   = d.name;
      tooltipSchools.textContent = d.schools;
      tooltipProjs.textContent   = d.projects;
      mapTooltip.style.left = (tooltipX + 15) + 'px';
      mapTooltip.style.top  = (tooltipY + 15) + 'px';
      mapTooltip.classList.add('visible');

      // Update sidebar
      showExplorerCard(key);
    });

    elem.addEventListener('mouseleave', () => {
      // Remove highlight from both path and pin
      document.querySelectorAll(`[data-state="${key}"]`).forEach(el => {
        el.classList.remove('active');
      });
      mapTooltip.classList.remove('visible');
    });
  });

  // GSAP ScrollTrigger entrance animations for map section
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    // Fade in the map visual container
    gsap.from('.map-visual-container', {
      opacity: 0,
      x: -60,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#map-section',
        start: 'top 75%',
        toggleActions: 'play none none none'
      }
    });

    // Fade in the explorer sidebar
    gsap.from('.explorer-sidebar', {
      opacity: 0,
      x: 60,
      duration: 0.9,
      ease: 'power3.out',
      delay: 0.15,
      scrollTrigger: {
        trigger: '#map-section',
        start: 'top 75%',
        toggleActions: 'play none none none'
      }
    });

    // Stagger in the hotspot pins
    gsap.from('.map-hotspot', {
      opacity: 0,
      scale: 0,
      stagger: 0.1,
      duration: 0.5,
      ease: 'back.out(1.7)',
      scrollTrigger: {
        trigger: '#map-section',
        start: 'top 70%',
        toggleActions: 'play none none none'
      }
    });
  }

  // Footer Newsletter Form Handler
  const footerNewsletterForm = document.getElementById('footerNewsletterForm');
  const newsletterStatus = document.getElementById('newsletterStatus');
  if (footerNewsletterForm && newsletterStatus) {
    footerNewsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = footerNewsletterForm.querySelector('input');
      const button = footerNewsletterForm.querySelector('button');
      if (input && button) {
        button.disabled = true;
        button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
        setTimeout(() => {
          input.value = '';
          button.disabled = false;
          button.innerHTML = '<i class="fa-solid fa-check"></i>';
          newsletterStatus.textContent = 'Subscribed successfully!';
          newsletterStatus.className = 'newsletter-status success';
          setTimeout(() => {
            button.innerHTML = '<i class="fa-solid fa-paper-plane"></i>';
          }, 3000);
        }, 1200);
      }
    });
  }

});
