(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('[data-header]');
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('[data-navigation]');
  const yearEl = document.querySelector('[data-current-year]');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const updateHeader = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const closeMenu = ({ returnFocus = false } = {}) => {
    if (!menuButton || !navigation) return;
    const wasOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
    if (returnFocus && wasOpen) menuButton.focus();
  };

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      navigation.classList.toggle('is-open', !isOpen);
    });

    navigation.addEventListener('click', event => {
      if (event.target.closest('a, button')) closeMenu();
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu({ returnFocus: true });
    });

    window.matchMedia('(min-width: 48rem)').addEventListener('change', event => {
      if (event.matches) closeMenu();
    });
  }

  // Smooth scrolling
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const selector = link.getAttribute('href');
      if (!selector || selector === '#') return;
      const target = document.querySelector(selector);
      if (!target) return;
      event.preventDefault();
      closeMenu();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      history.pushState(null, '', selector);
    });
  });

  // Active nav highlight
  const navLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];
  const sections = [...document.querySelectorAll('main > section[id]')];
  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.removeAttribute('aria-current'));
        document.querySelector(`.primary-nav a[href="#${entry.target.id}"]`)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-25% 0px -65% 0px' });

    sections.forEach(section => observer.observe(section));
  }

  // Copy boilerplate text
  const copyFeedback = document.querySelector('#copy-feedback');
  document.querySelectorAll('[data-copy-text]').forEach(button => {
    button.addEventListener('click', () => {
      const targetId = button.dataset.copyText;
      const source = targetId ? document.getElementById(targetId) : null;
      const text = source?.textContent?.trim() || '';
      if (!text || !copyFeedback) return;

      if (!navigator.clipboard) {
        copyFeedback.textContent = 'Clipboard unavailable. Please select the text directly.';
        return;
      }

      navigator.clipboard.writeText(text).then(() => {
        copyFeedback.textContent = 'Approved press copy copied to clipboard.';
      }).catch(() => {
        copyFeedback.textContent = 'Could not copy automatically. Please select the text manually.';
      });
    });
  });

  // Copy swatch hex
  const swatchFeedback = document.querySelector('#swatch-feedback');
  document.querySelectorAll('[data-copy-hex]').forEach(button => {
    button.addEventListener('click', () => {
      const hex = button.dataset.copyHex || '';
      if (!hex || !swatchFeedback) return;

      if (!navigator.clipboard) {
        swatchFeedback.textContent = `Hex value: ${hex}`;
        return;
      }

      navigator.clipboard.writeText(hex).then(() => {
        swatchFeedback.textContent = `Copied color ${hex} to clipboard.`;
      }).catch(() => {
        swatchFeedback.textContent = `Copy manually: ${hex}`;
      });
    });
  });

  // Copy press email with mailto fallback
  const emailBtn = document.querySelector('[data-copy-email]');
  const emailFeedback = document.querySelector('#email-feedback');
  if (emailBtn && emailFeedback) {
    emailBtn.addEventListener('click', () => {
      const email = emailBtn.dataset.copyEmail || '';
      if (!navigator.clipboard || !email) {
        window.location.href = `mailto:${email}`;
        return;
      }
      navigator.clipboard.writeText(email).then(() => {
        emailFeedback.textContent = `Copied press email: ${email}`;
      }).catch(() => {
        window.location.href = `mailto:${email}`;
      });
    });
  }

  document.querySelectorAll('[data-print]').forEach(button => {
    button.addEventListener('click', () => window.print());
  });
})();
