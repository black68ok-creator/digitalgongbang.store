/* Digital Gongbang: only progressive, dependency-free interactions. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const body = document.body;
  const burger = $('.burger');
  const mobileNav = $('#mnav');
  let previousFocus = null;

  function closeMenu(restoreFocus = false) {
    if (!burger || !mobileNav) return;
    mobileNav.hidden = true;
    body.classList.remove('nav-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.textContent = '메뉴';
    if (restoreFocus && previousFocus) previousFocus.focus();
  }
  if (burger && mobileNav) {
    burger.addEventListener('click', () => {
      if (!mobileNav.hidden) return closeMenu(true);
      previousFocus = document.activeElement;
      mobileNav.hidden = false;
      burger.setAttribute('aria-expanded', 'true');
      burger.textContent = '닫기';
      body.classList.add('nav-open');
      mobileNav.querySelector('a')?.focus();
    });
    $$('a', mobileNav).forEach(a => a.addEventListener('click', () => closeMenu()));
    document.addEventListener('keydown', e => {
      if (mobileNav.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
    });
    matchMedia('(min-width: 961px)').addEventListener('change', e => {
      if (e.matches) closeMenu();
    });
    body.classList.add('nav-ready');
  }

  const progress = $('.progress');
  function updateProgress() {
    const root = document.documentElement;
    const max = root.scrollHeight - root.clientHeight;
    if (progress) progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, max > 0 ? scrollY / max : 0)) + ')';
  }
  let queued = false;
  addEventListener('scroll', () => {
    if (!queued) { queued = true; requestAnimationFrame(() => { updateProgress(); queued = false; }); }
  }, { passive: true });
  addEventListener('resize', updateProgress, { passive: true });

  const search = $('#project-search');
  const cards = $$('#project-list .work');
  const filters = $$('[data-filter]');
  const count = $('#project-count');
  const empty = $('#empty-result');
  let active = 'all';
  if (search && cards.length && filters.length) {
    function render() {
      const query = search.value.normalize('NFKC').trim().toLocaleLowerCase('ko');
      let shown = 0;
      cards.forEach(card => {
        const matchCategory = active === 'all' || card.dataset.category === active;
        const matchText = !query || card.textContent.normalize('NFKC').toLocaleLowerCase('ko').includes(query);
        card.hidden = !(matchCategory && matchText);
        if (!card.hidden) shown++;
      });
      filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === active)));
      count.textContent = shown + '개 프로젝트';
      empty.hidden = shown !== 0;
      updateProgress();
    }
    filters.forEach(btn => btn.addEventListener('click', () => { active = btn.dataset.filter; render(); }));
    search.addEventListener('input', render);
    $('#project-tools').hidden = false;
    render();
  }

  let timer;
  const toast = $('.toast');
  $$('[data-copy]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const value = button.dataset.copy;
      let copied = false;
      try {
        await navigator.clipboard.writeText(value);
        copied = true;
      } catch {
        // On insecure/local origins and denied clipboard permissions, expose the email.
      }
      if (!toast) return;
      toast.textContent = copied ? '메일 주소를 복사했습니다.' : '메일 주소: ' + value;
      toast.classList.add('on');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('on'), 5000);
    });
  });

  const clock = $('[data-clock]');
  if (clock) {
    const format = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour:'2-digit', minute:'2-digit', hour12:false });
    const update = () => { clock.textContent = format.format(new Date()); };
    update();
    setInterval(update, 30000);
  }
  updateProgress();
})();
