(function() {
  'use strict';

  window.__app = window.__app || {};

  if (window.__app._initialized) return;
  window.__app._initialized = true;

  var debounce = function(func, wait) {
    var timeout;
    return function() {
      var context = this, args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(function() {
        func.apply(context, args);
      }, wait);
    };
  };

  var throttle = function(func, limit) {
    var inThrottle;
    return function() {
      var args = arguments, context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(function() { inThrottle = false; }, limit);
      }
    };
  };

  function initBurgerMenu() {
    if (window.__app._burgerInit) return;
    window.__app._burgerInit = true;

    var toggle = document.querySelector('.c-nav__toggle, .navbar-toggler');
    var nav = document.querySelector('.c-nav, .navbar-collapse');
    var body = document.body;

    if (!toggle || !nav) return;

    var isOpen = false;

    function closeMenu() {
      if (!isOpen) return;
      isOpen = false;
      nav.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('u-no-scroll');
    }

    function openMenu() {
      if (isOpen) return;
      isOpen = true;
      nav.classList.add('show');
      toggle.setAttribute('aria-expanded', 'true');
      body.classList.add('u-no-scroll');
    }

    function toggleMenu() {
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    }

    toggle.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      toggleMenu();
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && isOpen) {
        closeMenu();
      }
    });

    document.addEventListener('click', function(e) {
      if (isOpen && nav && !nav.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    var navLinks = nav.querySelectorAll('.nav-link, .c-nav__link');
    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function() {
        closeMenu();
      });
    }

    var handleResize = debounce(function() {
      if (window.innerWidth >= 1024) {
        closeMenu();
      }
    }, 200);

    window.addEventListener('resize', handleResize, { passive: true });
  }

  function initAnchors() {
    if (window.__app._anchorsInit) return;
    window.__app._anchorsInit = true;

    var isHomepage = location.pathname === '/' || location.pathname.endsWith('/index.html');

    if (!isHomepage) {
      var internalLinks = document.querySelectorAll('a[href^="#"]');
      for (var i = 0; i < internalLinks.length; i++) {
        var href = internalLinks[i].getAttribute('href');
        if (href && href !== '#' && href !== '#!' && href.length > 1) {
          internalLinks[i].setAttribute('href', '/' + href);
        }
      }
    }

    function getHeaderHeight() {
      var header = document.querySelector('.l-header');
      if (header) {
        return header.offsetHeight;
      }
      return 80;
    }

    function smoothScrollTo(target) {
      var offset = getHeaderHeight();
      var elementPosition = target.getBoundingClientRect().top + window.pageYOffset;
      var offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }

    document.addEventListener('click', function(e) {
      var link = e.target.closest('a[href^="#"]');
      if (!link) return;

      var href = link.getAttribute('href');
      if (!href || href === '#' || href === '#!') return;

      var targetId = href.substring(1);
      var target = document.getElementById(targetId);

      if (target) {
        e.preventDefault();
        smoothScrollTo(target);
        history.pushState(null, null, href);
      }
    });
  }

  function initScrollSpy() {
    if (window.__app._scrollSpyInit) return;
    window.__app._scrollSpyInit = true;

    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.nav-link[href^="#"], .c-nav__link[href^="#"]');

    if (sections.length === 0 || navLinks.length === 0) return;

    function getHeaderHeight() {
      var header = document.querySelector('.l-header');
      return header ? header.offsetHeight : 80;
    }

    var updateActiveLink = throttle(function() {
      var scrollPos = window.pageYOffset || document.documentElement.scrollTop;
      var headerHeight = getHeaderHeight();
      var current = '';

      for (var i = 0; i < sections.length; i++) {
        var section = sections[i];
        var sectionTop = section.offsetTop - headerHeight - 100;
        var sectionHeight = section.offsetHeight;

        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
          current = section.getAttribute('id');
          break;
        }
      }

      for (var j = 0; j < navLinks.length; j++) {
        var link = navLinks[j];
        var href = link.getAttribute('href');
        if (!href) continue;

        var targetId = href.substring(1);
        
        if (targetId === current) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
        } else {
          link.classList.remove('active');
          link.removeAttribute('aria-current');
        }
      }
    }, 100);

    window.addEventListener('scroll', updateActiveLink, { passive: true });
    updateActiveLink();
  }

  function initActiveMenu() {
    if (window.__app._activeMenuInit) return;
    window.__app._activeMenuInit = true;

    var currentPath = location.pathname;
    var navLinks = document.querySelectorAll('.nav-link, .c-nav__link');

    for (var i = 0; i < navLinks.length; i++) {
      var link = navLinks[i];
      var linkPath = link.getAttribute('href');

      if (!linkPath || linkPath.startsWith('#')) continue;

      var isMatch = false;

      if (linkPath === '/' || linkPath === '/index.html') {
        if (currentPath === '/' || currentPath.endsWith('/index.html')) {
          isMatch = true;
        }
      } else if (currentPath === linkPath || currentPath.endsWith(linkPath)) {
        isMatch = true;
      }

      if (isMatch) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('active');
      }
    }
  }

  function initImages() {
    if (window.__app._imagesInit) return;
    window.__app._imagesInit = true;

    var images = document.querySelectorAll('img');

    for (var i = 0; i < images.length; i++) {
      var img = images[i];

      if (!img.hasAttribute('loading')) {
        var isLogo = img.classList.contains('c-logo__img') || img.closest('.c-logo');
        var isCritical = img.hasAttribute('data-critical');
        if (!isLogo && !isCritical) {
          img.setAttribute('loading', 'lazy');
        }
      }

      if (!img.classList.contains('img-fluid')) {
        img.classList.add('img-fluid');
      }
    }
  }

  function initForms() {
    if (window.__app._formsInit) return;
    window.__app._formsInit = true;

    var notificationContainer = document.createElement('div');
    notificationContainer.id = 'notification-container';
    document.body.appendChild(notificationContainer);

    window.__app.notify = function(message, type) {
      type = type || 'info';
      var alertClass = 'alert-' + type;
      var alert = document.createElement('div');
      alert.className = 'alert ' + alertClass + ' alert-dismissible fade show';
      alert.setAttribute('role', 'alert');
      alert.innerHTML = message + '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>';
      notificationContainer.appendChild(alert);

      var closeBtn = alert.querySelector('.btn-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', function() {
          alert.classList.remove('show');
          setTimeout(function() {
            if (alert.parentNode) {
              alert.parentNode.removeChild(alert);
            }
          }, 150);
        });
      }

      setTimeout(function() {
        alert.classList.remove('show');
        setTimeout(function() {
          if (alert.parentNode) {
            alert.parentNode.removeChild(alert);
          }
        }, 150);
      }, 5000);
    };

    function validateField(field) {
      var value = field.value.trim();
      var type = field.type;
      var id = field.id;
      var name = field.name;
      var isRequired = field.hasAttribute('required');
      var errorMsg = '';

      if (isRequired && !value) {
        errorMsg = 'Dit veld is verplicht';
        return { valid: false, message: errorMsg };
      }

      if (!value && !isRequired) {
        return { valid: true, message: '' };
      }

      if (type === 'email' || id === 'email' || id === 'contactEmail' || name === 'email') {
        var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value)) {
          errorMsg = 'Voer een geldig e-mailadres in';
          return { valid: false, message: errorMsg };
        }
      }

      if (type === 'tel' || id === 'phone' || id === 'contactPhone' || name === 'phone') {
        var phonePattern = /^[\+\-\d\s\(\)]{10,20}$/;
        if (!phonePattern.test(value)) {
          errorMsg = 'Voer een geldig telefoonnummer in (10-20 tekens)';
          return { valid: false, message: errorMsg };
        }
      }

      if (id === 'firstName' || id === 'lastName' || id === 'contactName' || name === 'firstName' || name === 'lastName' || name === 'name') {
        var namePattern = /^[a-zA-ZÀ-ÿ\s\-']{2,50}$/;
        if (!namePattern.test(value)) {
          errorMsg = 'Voer een geldige naam in (2-50 tekens, alleen letters)';
          return { valid: false, message: errorMsg };
        }
      }

      if (field.tagName === 'TEXTAREA' || id === 'message' || id === 'contactMessage' || name === 'message' || name === 'motivation') {
        if (value.length < 10) {
          errorMsg = 'Bericht moet minimaal 10 tekens bevatten';
          return { valid: false, message: errorMsg };
        }
      }

      if (type === 'checkbox' && isRequired) {
        if (!field.checked) {
          errorMsg = 'U moet akkoord gaan met de voorwaarden';
          return { valid: false, message: errorMsg };
        }
      }

      if (type === 'url' && value) {
        var urlPattern = /^https?:\/\/.+$/;
        if (!urlPattern.test(value)) {
          errorMsg = 'Voer een geldige URL in (moet beginnen met http:// of https://)';
          return { valid: false, message: errorMsg };
        }
      }

      return { valid: true, message: '' };
    }

    function showFieldError(field, message) {
      field.classList.add('is-invalid');
      var parent = field.closest('.mb-3, .form-group, .c-form__fieldset');
      if (!parent) parent = field.parentElement;

      var existingError = parent.querySelector('.invalid-feedback, .c-form__error');
      if (existingError) {
        existingError.textContent = message;
      } else {
        var errorDiv = document.createElement('div');
        errorDiv.className = 'invalid-feedback c-form__error';
        errorDiv.textContent = message;
        field.parentNode.insertBefore(errorDiv, field.nextSibling);
      }
    }

    function clearFieldError(field) {
      field.classList.remove('is-invalid');
      var parent = field.closest('.mb-3, .form-group, .c-form__fieldset');
      if (!parent) parent = field.parentElement;

      var existingError = parent.querySelector('.invalid-feedback, .c-form__error');
      if (existingError) {
        existingError.textContent = '';
      }
    }

    var forms = document.querySelectorAll('.c-form, form');

    for (var i = 0; i < forms.length; i++) {
      var form = forms[i];

      var inputs = form.querySelectorAll('input, textarea, select');
      for (var j = 0; j < inputs.length; j++) {
        inputs[j].addEventListener('blur', function() {
          var result = validateField(this);
          if (!result.valid) {
            showFieldError(this, result.message);
          } else {
            clearFieldError(this);
          }
        });

        inputs[j].addEventListener('input', function() {
          if (this.classList.contains('is-invalid')) {
            var result = validateField(this);
            if (result.valid) {
              clearFieldError(this);
            }
          }
        });
      }

      form.addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();

        var currentForm = this;
        var allFields = currentForm.querySelectorAll('input, textarea, select');
        var isValid = true;

        for (var k = 0; k < allFields.length; k++) {
          var field = allFields[k];
          var result = validateField(field);

          if (!result.valid) {
            showFieldError(field, result.message);
            isValid = false;
          } else {
            clearFieldError(field);
          }
        }

        if (!isValid) {
          window.__app.notify('Controleer de ingevoerde gegevens', 'danger');
          return;
        }

        var submitBtn = currentForm.querySelector('[type="submit"]');
        var originalText = submitBtn ? submitBtn.textContent : '';

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Verzenden...';
        }

        setTimeout(function() {
          window.location.href = 'thank_you.html';
        }, 800);
      });
    }
  }

  function initScrollToTop() {
    if (window.__app._scrollToTopInit) return;
    window.__app._scrollToTopInit = true;

    var btn = document.createElement('button');
    btn.className = 'scroll-to-top';
    btn.setAttribute('aria-label', 'Scroll naar boven');
    btn.innerHTML = '↑';
    document.body.appendChild(btn);

    var isVisible = false;

    var toggleVisibility = throttle(function() {
      var scrollY = window.pageYOffset || document.documentElement.scrollTop;

      if (scrollY > 300 && !isVisible) {
        btn.classList.add('visible');
        isVisible = true;
      } else if (scrollY <= 300 && isVisible) {
        btn.classList.remove('visible');
        isVisible = false;
      }
    }, 100);

    window.addEventListener('scroll', toggleVisibility, { passive: true });

    btn.addEventListener('click', function() {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  function initHeaderScroll() {
    if (window.__app._headerScrollInit) return;
    window.__app._headerScrollInit = true;

    var header = document.querySelector('.l-header');
    if (!header) return;

    var lastScroll = 0;

    var handleScroll = throttle(function() {
      var currentScroll = window.pageYOffset || document.documentElement.scrollTop;

      if (currentScroll > 50) {
        header.classList.add('l-header--scrolled');
      } else {
        header.classList.remove('l-header--scrolled');
      }

      lastScroll = currentScroll;
    }, 100);

    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  function initCountUp() {
    if (window.__app._countUpInit) return;
    window.__app._countUpInit = true;

    var counters = document.querySelectorAll('[data-count]');
    if (counters.length === 0) return;

    function animateCount(element) {
      var target = parseInt(element.getAttribute('data-count'), 10);
      var duration = 2000;
      var start = 0;
      var startTime = null;

      function step(timestamp) {
        if (!startTime) startTime = timestamp;
        var progress = timestamp - startTime;
        var percentage = Math.min(progress / duration, 1);
        var current = Math.floor(percentage * target);

        element.textContent = current;

        if (percentage < 1) {
          requestAnimationFrame(step);
        } else {
          element.textContent = target;
        }
      }

      requestAnimationFrame(step);
    }

    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    for (var i = 0; i < counters.length; i++) {
      observer.observe(counters[i]);
    }
  }

  function initModals() {
    if (window.__app._modalsInit) return;
    window.__app._modalsInit = true;

    var privacyLinks = document.querySelectorAll('a[href*="privacy"]');

    for (var i = 0; i < privacyLinks.length; i++) {
      var link = privacyLinks[i];
      var href = link.getAttribute('href');
      
      if (href && (href.indexOf('privacy') !== -1 || href.indexOf('cookie') !== -1 || href.indexOf('terms') !== -1)) {
        link.addEventListener('click', function(e) {
          var linkHref = this.getAttribute('href');
          if (linkHref && linkHref.startsWith('#')) {
            return;
          }
        });
      }
    }
  }

  window.__app.init = function() {
    initBurgerMenu();
    initAnchors();
    initScrollSpy();
    initActiveMenu();
    initImages();
    initForms();
    initScrollToTop();
    initHeaderScroll();
    initCountUp();
    initModals();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.__app.init);
  } else {
    window.__app.init();
  }

})();
