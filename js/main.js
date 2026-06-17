document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // --- THEME & RTL STATE MANAGEMENT ---
  const body = document.body;
  const html = document.documentElement;
  
  // Theme Toggle Elements
  const themeToggleBtns = document.querySelectorAll('.theme-toggle');
  
  // RTL Toggle Elements
  const rtlToggleBtns = document.querySelectorAll('.rtl-toggle');

  // Load Saved Preferences
  const savedTheme = localStorage.getItem('theme') || 'dark'; // Default to dark
  const savedRTL = localStorage.getItem('rtl') === 'true'; // Default to false (LTR)

  // Apply Theme
  applyTheme(savedTheme);
  
  // Apply RTL
  applyRTL(savedRTL);

  function applyTheme(theme) {
    if (theme === 'light') {
      body.classList.remove('dark-theme');
      body.classList.add('light-theme');
      // Update icons
      updateThemeIcons('sun');
    } else {
      body.classList.remove('light-theme');
      body.classList.add('dark-theme');
      updateThemeIcons('moon');
    }
    localStorage.setItem('theme', theme);
  }

  function updateThemeIcons(activeIcon) {
    themeToggleBtns.forEach(btn => {
      if (activeIcon === 'sun') {
        btn.innerHTML = '<i data-lucide="sun"></i>';
      } else {
        btn.innerHTML = '<i data-lucide="moon"></i>';
      }
    });
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }

  function applyRTL(isRTL) {
    if (isRTL) {
      html.setAttribute('dir', 'rtl');
      updateRTLIcons(true);
    } else {
      html.removeAttribute('dir');
      updateRTLIcons(false);
    }
    localStorage.setItem('rtl', isRTL);
  }

  function updateRTLIcons(isRTL) {
    rtlToggleBtns.forEach(btn => {
      btn.innerHTML = '<i data-lucide="arrow-left-right"></i>';
    });
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }

  // Bind Listeners
  themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const currentTheme = body.classList.contains('light-theme') ? 'dark' : 'light';
      applyTheme(currentTheme);
    });
  });

  rtlToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const currentRTL = html.getAttribute('dir') === 'rtl';
      applyRTL(!currentRTL);
    });
  });

  // --- STICKY NAV SCROLL EFFECT ---
  const header = document.querySelector('header.sticky-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // --- ACTIVE NAV LINK INDICATOR ---
  const currentPath = window.location.pathname;
  const pageName = currentPath.substring(currentPath.lastIndexOf('/') + 1);
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    const linkHref = link.getAttribute('href');
    if (linkHref === pageName || (pageName === '' && linkHref === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // --- AOS ANIMATION LIBRARY ---
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      mirror: false
    });
  }

  // --- GSAP PRE-LOADER & REVEALS ---
  if (typeof gsap !== 'undefined') {
    // Reveal hero text elements sequentially
    gsap.from('.hero-title, .hero-lead, .hero-ctas-wrapper, .hero-glass-cards .glass-card', {
      opacity: 0,
      y: 30,
      duration: 1,
      stagger: 0.15,
      ease: 'power4.out',
      delay: 0.2
    });

    // Magnetic buttons micro-animations
    const magneticBtns = document.querySelectorAll('.btn-premium');
    magneticBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        gsap.to(btn, {
          x: x * 0.3,
          y: y * 0.3,
          duration: 0.3,
          ease: 'power2.out'
        });
      });
      
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.5,
          ease: 'elastic.out(1, 0.3)'
        });
      });
    });
  }

  // --- SWIPER CAROUSEL INITIALIZATION ---
  if (typeof Swiper !== 'undefined') {
    // Testimonial slider
    if (document.querySelector('.testimonials-slider')) {
      new Swiper('.testimonials-slider', {
        slidesPerView: 1,
        spaceBetween: 30,
        loop: true,
        autoplay: {
          delay: 5000,
          disableOnInteraction: false,
        },
        pagination: {
          el: '.swiper-pagination',
          clickable: true,
        },
        breakpoints: {
          768: {
            slidesPerView: 2,
          },
          1024: {
            slidesPerView: 2,
            spaceBetween: 40,
          }
        }
      });
    }

    // Showcase/Alternative Gallery slider for Home 2
    if (document.querySelector('.premium-showcase-slider')) {
      new Swiper('.premium-showcase-slider', {
        effect: 'coverflow',
        grabCursor: true,
        centeredSlides: true,
        slidesPerView: 'auto',
        loop: true,
        coverflowEffect: {
          rotate: 30,
          stretch: 0,
          depth: 100,
          modifier: 1,
          slideShadows: true,
        },
        pagination: {
          el: '.swiper-pagination',
          clickable: true,
        },
      });
    }
  }

  // --- COUNTDOWN TIMERS ---
  const countdownElement = document.getElementById('competition-countdown');
  if (countdownElement) {
    // Set target date 30 days from now dynamically
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 30);
    
    function updateCountdown() {
      const now = new Date().getTime();
      const difference = targetDate.getTime() - now;
      
      if (difference <= 0) {
        countdownElement.innerHTML = '<h4>Event has begun!</h4>';
        clearInterval(timerInterval);
        return;
      }
      
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);
      
      const daysVal = document.getElementById('cd-days');
      const hoursVal = document.getElementById('cd-hours');
      const minutesVal = document.getElementById('cd-minutes');
      const secondsVal = document.getElementById('cd-seconds');

      if (daysVal) daysVal.innerText = String(days).padStart(2, '0');
      if (hoursVal) hoursVal.innerText = String(hours).padStart(2, '0');
      if (minutesVal) minutesVal.innerText = String(minutes).padStart(2, '0');
      if (secondsVal) secondsVal.innerText = String(seconds).padStart(2, '0');
    }
    
    const timerInterval = setInterval(updateCountdown, 1000);
    updateCountdown();
  }

  // --- MEMBERSHIP TOGGLE SWITCH ---
  const billingToggle = document.getElementById('billing-toggle');
  if (billingToggle) {
    const starterPrice = document.getElementById('starter-price');
    const performancePrice = document.getElementById('performance-price');
    const elitePrice = document.getElementById('elite-price');
    const billingPeriod = document.querySelectorAll('.billing-period');

    billingToggle.addEventListener('change', () => {
      const isAnnual = billingToggle.checked;
      if (isAnnual) {
        starterPrice.innerText = '$39';
        performancePrice.innerText = '$79';
        elitePrice.innerText = '$149';
        billingPeriod.forEach(span => span.innerText = '/mo (billed annually)');
      } else {
        starterPrice.innerText = '$49';
        performancePrice.innerText = '$99';
        elitePrice.innerText = '$189';
        billingPeriod.forEach(span => span.innerText = '/month');
      }
    });
  }

  // --- PREMIUM CONVERSION FORMS ---
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Basic Validation Check
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      
      // Mock Success Response Modal/Toast
      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.innerHTML;
      btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Processing...';
      btn.disabled = true;

      setTimeout(() => {
        btn.innerHTML = '<i data-lucide="check" class="me-2"></i>Inquiry Sent!';
        if (typeof lucide !== 'undefined') lucide.createIcons();
        
        // Show clean feedback alert
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-success mt-3 glass-card';
        alertDiv.style.borderColor = '#28a745';
        alertDiv.style.color = '#28a745';
        alertDiv.innerHTML = '<strong>Success!</strong> Your inquiry has been received. Our team will contact you within 24 hours.';
        
        form.appendChild(alertDiv);
        form.reset();

        setTimeout(() => {
          alertDiv.remove();
          btn.innerHTML = originalText;
          btn.disabled = false;
          if (typeof lucide !== 'undefined') lucide.createIcons();
        }, 5000);
      }, 1500);
    });
  });

  // --- BACK TO TOP BUTTON LOGIC ---
  const backToTopBtn = document.createElement('button');
  backToTopBtn.className = 'back-to-top';
  backToTopBtn.setAttribute('aria-label', 'Back to Top');
  backToTopBtn.innerHTML = '<i data-lucide="arrow-up"></i>';
  document.body.appendChild(backToTopBtn);

  // Initialize dynamic Lucide icon
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Scroll visibility handler
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  });

  // Click smooth scroll handler
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
});

