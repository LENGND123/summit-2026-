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
              if (window.animateContactEntrance) {
                window.animateContactEntrance();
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
    const interactives = document.querySelectorAll('a, button, input, select, textarea, .glass-card, .cta-glass-card, .f-contact-item');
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

  // -----------------------------------------------------------------------
  // 1. Floating Leaves Canvas Animation
  // -----------------------------------------------------------------------
  const canvas = document.getElementById('contactLeafCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let particles = [];
  let animationId = null;

  function resizeCanvas() {
    if (canvas) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    }
  }

  class LeafParticle {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.w = canvas.width;
      this.h = canvas.height;
      this.x = Math.random() * this.w;
      this.y = initial ? Math.random() * this.h : this.h + 50;
      this.size = 6 + Math.random() * 16;
      this.speedY = -(0.2 + Math.random() * 0.7);
      this.speedX = (Math.random() - 0.5) * 0.25;
      this.angle = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.012;
      this.opacity = 0.08 + Math.random() * 0.22;
      this.swaySpeed = 0.003 + Math.random() * 0.008;
      this.swayAmount = 12 + Math.random() * 18;
      this.swayOffset = Math.random() * Math.PI * 2;
      
      // Random leaf colors (various shades of premium mint and forest greens)
      const colors = ['#34d399', '#059669', '#10b981', '#047857', '#065f46', '#a7f3d0'];
      this.color = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
      this.y += this.speedY;
      this.angle += this.spin;
      
      const sway = Math.sin(this.y * this.swaySpeed + this.swayOffset) * (this.swayAmount * 0.02);
      this.x += this.speedX + sway;

      if (this.y < -50 || this.x < -50 || this.x > this.w + 50) {
        this.reset(false);
      }
    }

    draw(context) {
      context.save();
      context.translate(this.x, this.y);
      context.rotate(this.angle);
      context.globalAlpha = this.opacity;

      context.beginPath();
      // Nature gradient fill specifically for this leaf
      const grad = context.createLinearGradient(0, -this.size, 0, this.size);
      grad.addColorStop(0, this.color);
      grad.addColorStop(1, '#022c22');
      context.fillStyle = grad;
      
      context.moveTo(0, -this.size);
      context.bezierCurveTo(this.size * 0.6, -this.size * 0.6, this.size * 0.6, this.size * 0.6, 0, this.size);
      context.bezierCurveTo(-this.size * 0.6, this.size * 0.6, -this.size * 0.6, -this.size * 0.6, 0, -this.size);
      context.fill();

      // Stem
      context.beginPath();
      context.strokeStyle = 'rgba(2, 44, 34, 0.4)';
      context.lineWidth = 0.8;
      context.moveTo(0, -this.size);
      context.lineTo(0, this.size + this.size * 0.15);
      context.stroke();
      
      context.restore();
    }
  }

  function initParticles() {
    particles = [];
    const count = Math.min(45, Math.floor((window.innerWidth * window.innerHeight) / 35000));
    for (let i = 0; i < count; i++) {
      particles.push(new LeafParticle());
    }
  }

  function animateParticles() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(p => {
      p.update();
      p.draw(ctx);
    });

    animationId = requestAnimationFrame(animateParticles);
  }

  if (canvas && ctx) {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    animateParticles();
  }

  // -----------------------------------------------------------------------
  // 2. Interactive Form Focus Logic
  // -----------------------------------------------------------------------
  const formInputs = document.querySelectorAll('.form-group-float input, .form-group-float textarea, .form-group-float select');
  
  formInputs.forEach(input => {
    // Run initially to make sure autofilled fields float their labels
    if (input.value !== '') {
      input.classList.add('has-value');
    }
    
    input.addEventListener('blur', () => {
      if (input.value !== '') {
        input.classList.add('has-value');
      } else {
        input.classList.remove('has-value');
      }
    });
  });

  // -----------------------------------------------------------------------
  // 3. Form Submission & Validation Handler
  // -----------------------------------------------------------------------
  const contactForm = document.getElementById('premiumContactForm');
  const successAlert = document.getElementById('formSuccessAlert');
  const submitBtn = document.getElementById('submitFormBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Simple submit animation transition
      if (submitBtn) {
        submitBtn.disabled = true;
        const origText = submitBtn.innerHTML;
        submitBtn.innerHTML = `<span>Sending...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;
        
        setTimeout(() => {
          // Hide form with transition
          contactForm.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
          contactForm.style.opacity = '0';
          contactForm.style.transform = 'translateY(-10px)';

          setTimeout(() => {
            contactForm.classList.add('hide-at-start');
            successAlert.classList.remove('hide-at-start');
            successAlert.style.opacity = '0';
            successAlert.style.transform = 'translateY(15px)';
            
            requestAnimationFrame(() => {
              successAlert.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
              successAlert.style.opacity = '1';
              successAlert.style.transform = 'translateY(0)';
            });
          }, 400);

        }, 1500); // Simulate API latency
      }
    });
  }

  // -----------------------------------------------------------------------
  // 4. GSAP Scroll Trigger Entrance Animations (deferred until preloader finishes)
  // -----------------------------------------------------------------------
  window.animateContactEntrance = () => {
    if (typeof gsap !== 'undefined') {
      // Header animation
      gsap.from('.contact-hero-header .tag', {
        opacity: 0,
        y: -20,
        duration: 0.6,
        ease: 'power3.out'
      });
      
      gsap.from('.contact-hero-header h1', {
        opacity: 0,
        y: 20,
        duration: 0.7,
        delay: 0.1,
        ease: 'power3.out'
      });

      gsap.from('.contact-hero-header p', {
        opacity: 0,
        y: 15,
        duration: 0.7,
        delay: 0.2,
        ease: 'power3.out'
      });

      // Grid panels
      gsap.from('.contact-info-panel', {
        opacity: 0,
        x: -50,
        duration: 0.8,
        delay: 0.3,
        ease: 'power3.out'
      });

      gsap.from('.contact-form-panel', {
        opacity: 0,
        x: 50,
        duration: 0.8,
        delay: 0.3,
        ease: 'power3.out'
      });

      // Map container
      gsap.from('.map-container', {
        opacity: 0,
        y: 40,
        duration: 0.8,
        delay: 0.5,
        ease: 'power3.out'
      });

      // CTA card
      gsap.from('.cta-glass-card', {
        opacity: 0,
        scale: 0.95,
        duration: 0.9,
        delay: 0.6,
        ease: 'back.out(1.2)'
      });
    }
  };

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
