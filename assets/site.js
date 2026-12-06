(() => {
  const WA = 'https://wa.me/966597093033';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* رابط واتساب برسالة جاهزة */
  const wa = document.getElementById('wa');
  const setWa = type => {
    if (!wa) return;
    const msg = ['السلام عليكم،', type ? 'أرغب في عرض سعر لـ: ' + type : 'أرغب في عرض سعر لمشروع.', '', 'المرجع: WEB-HOME'];
    wa.href = WA + '?text=' + encodeURIComponent(msg.join('\n'));
  };
  setWa('');
  document.querySelectorAll('[data-wa]').forEach(a => a.addEventListener('click', () => setWa(a.dataset.wa)));

  /* شريط التنقل */
  const nav = document.querySelector('.nav');
  const fan = document.querySelector('.fan');
  const hero = document.querySelector('.hero');
  const pars = [...document.querySelectorAll('[data-par]')];

  let ticking = false;
  const frame = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    if (nav) nav.classList.toggle('scrolled', y > 8);
    if (reduce) return;
    if (fan && hero) {
      const s = Math.min(1, Math.max(0, y / (hero.offsetHeight * 0.7)));
      fan.style.setProperty('--s', s.toFixed(3));
    }
    for (const el of pars) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      const d = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.par);
      el.style.translate = '0 ' + d.toFixed(1) + 'px';
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();

  /* مروحة الجوالات في الواجهة */
  if (fan) requestAnimationFrame(() => fan.classList.add('in'));

  /* العدّ التصاعدي للأسعار */
  const fmt = n => n.toLocaleString('en-US');
  const countUp = el => {
    const end = +el.dataset.count;
    if (reduce) { el.textContent = fmt(end); return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(end * e / 50) * 50);
      if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(end);
    };
    requestAnimationFrame(step);
  };

  /* الظهور عند التمرير */
  const targets = document.querySelectorAll('.reveal, .steps li');
  if (!('IntersectionObserver' in window)) { targets.forEach(t => t.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  targets.forEach(t => io.observe(t));
})();
