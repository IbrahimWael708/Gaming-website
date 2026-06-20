/* =========================================================
   LUGX GAMING — script.js
   Mobile nav · Sign-in modal · Form validation · Scroll reveal
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('is-open');
      navLinks.classList.toggle('is-open');
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('is-open');
        navLinks.classList.remove('is-open');
      });
    });
  }

  /* ---------- Sign-in modal ---------- */
  const signInBtn   = document.getElementById('signInBtn');
  const signInModal = document.getElementById('signInModal');
  const modalClose  = document.getElementById('modalClose');
  const loginForm   = document.getElementById('loginForm');

  const openModal  = () => signInModal && signInModal.classList.add('is-open');
  const closeModal = () => signInModal && signInModal.classList.remove('is-open');

  if (signInBtn) signInBtn.addEventListener('click', openModal);
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (signInModal) {
    signInModal.addEventListener('click', (e) => {
      if (e.target === signInModal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      closeModal();
      loginForm.reset();
    });
  }

  /* ---------- Site-wide game search (used by hero search + header search icon) ---------- */
  function findGameCard(query) {
    const needle = query.toLowerCase();
    let matchCard = null;
    document.querySelectorAll('.card').forEach(card => {
      if (matchCard) return;
      const title = card.querySelector('.card-title')?.textContent.trim().toLowerCase() || '';
      const genre = card.querySelector('.card-genre')?.textContent.trim().toLowerCase() || '';
      if (title.includes(needle) || genre.includes(needle)) matchCard = card;
    });
    return matchCard;
  }

  function wireSearchForm(formEl, inputEl, messageEl, onMatchFound) {
    if (!formEl || !inputEl) return;

    const showMessage = (type, text) => {
      if (!messageEl) return;
      messageEl.textContent = (type === 'error' ? '✕ ' : '⚠ ') + text;
      messageEl.classList.remove('is-error', 'is-warning');
      messageEl.classList.add(type === 'error' ? 'is-error' : 'is-warning');
      messageEl.classList.add('is-visible');
    };
    const hideMessage = () => { if (messageEl) messageEl.classList.remove('is-visible'); };

    // Hide any stale message as soon as the person edits the query again
    inputEl.addEventListener('input', hideMessage);

    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = inputEl.value.trim();

      document.querySelectorAll('.card.search-hit').forEach(el => el.classList.remove('search-hit'));

      if (!query) {
        showMessage('warning', 'Please type a game name first!');
        return;
      }

      const match = findGameCard(query);
      if (match) {
        hideMessage();
        if (onMatchFound) onMatchFound();
        match.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // restart animation even if the same card was just highlighted
        match.classList.remove('search-hit');
        void match.offsetWidth;
        match.classList.add('search-hit');
        setTimeout(() => match.classList.remove('search-hit'), 1600);
      } else {
        showMessage('error', `"${query}" not found. Try another game!`);
      }
    });
  }

  /* Hero search bar */
  wireSearchForm(
    document.getElementById('searchForm'),
    document.getElementById('searchInput'),
    document.getElementById('searchMessage')
  );

  /* Header search icon → popover */
  const searchToggle      = document.getElementById('searchToggle');
  const headerSearchPanel = document.getElementById('headerSearchPanel');
  const headerSearchInput = document.getElementById('headerSearchInput');

  const openHeaderSearch = () => {
    if (!headerSearchPanel) return;
    headerSearchPanel.classList.add('is-open');
    searchToggle.setAttribute('aria-expanded', 'true');
    setTimeout(() => headerSearchInput && headerSearchInput.focus(), 60);
  };
  const closeHeaderSearch = () => {
    if (!headerSearchPanel) return;
    headerSearchPanel.classList.remove('is-open');
    searchToggle.setAttribute('aria-expanded', 'false');
  };

  if (searchToggle && headerSearchPanel) {
    searchToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      headerSearchPanel.classList.contains('is-open') ? closeHeaderSearch() : openHeaderSearch();
    });
    headerSearchPanel.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('click', closeHeaderSearch);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeHeaderSearch();
    });

    wireSearchForm(
      document.getElementById('headerSearchForm'),
      headerSearchInput,
      document.getElementById('headerSearchMessage'),
      closeHeaderSearch
    );
  }

  /* ---------- Contact form validation ---------- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const successBox = document.getElementById('formSuccess');

    const validators = {
      name: (v) => v.trim().length >= 2,
      age: (v) => v !== '' && Number(v) >= 1 && Number(v) <= 120,
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      message: (v) => v.trim().length >= 5
    };

    const setFieldState = (id, valid) => {
      const wrap = document.getElementById(id + 'Field');
      if (!wrap) return;
      wrap.classList.toggle('has-error', !valid);
    };

    Object.keys(validators).forEach((id) => {
      const input = document.getElementById(id);
      if (!input) return;
      input.addEventListener('input', () => {
        setFieldState(id, validators[id](input.value));
      });
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      successBox.classList.remove('is-visible');

      let allValid = true;
      Object.keys(validators).forEach((id) => {
        const input = document.getElementById(id);
        if (!input) return;
        const valid = validators[id](input.value);
        setFieldState(id, valid);
        if (!valid) allValid = false;
      });

      if (allValid) {
        successBox.classList.add('is-visible');
        contactForm.reset();
        successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

});
