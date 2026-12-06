(() => {
  const WA = 'https://wa.me/966597093033';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const waLink = lines => WA + '?text=' + encodeURIComponent(lines.join('\n'));

  /* الرابط المباشر */
  const wa = document.getElementById('wa');
  if (wa) wa.href = waLink(['السلام عليكم،', 'أرغب في عرض سعر لمشروع.', '', 'المرجع: WEB-HOME']);

  /* نموذج الفكرة: يجمع البيانات ويفتح واتساب برسالة جاهزة */
  const form = document.getElementById('brief');
  if (form) {
    const err = document.getElementById('brief-err');
    const clearBad = el => { el.classList.remove('bad'); el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); };
    const pickType = v => {
      const r = [...form.elements.type].find(x => x.value === v);
      if (r) r.checked = true;
    };
    document.querySelectorAll('[data-wa]').forEach(a => a.addEventListener('click', () => pickType(a.dataset.wa)));

    form.addEventListener('input', e => {
      if (e.target.classList.contains('bad') && e.target.value.trim()) clearBad(e.target);
      if (!form.querySelector('.bad')) err.hidden = true;
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const f = form.elements;
      const name = f.name.value.trim(), idea = f.idea.value.trim();
      const type = (form.querySelector('input[name="type"]:checked') || {}).value || '';
      const budget = f.budget.value;
      const bad = [];
      if (!name) bad.push([f.name, 'اكتب الاسم.']);
      if (idea.length < 10) bad.push([f.idea, 'اكتب وصفًا مختصرًا للفكرة أو المطلوب.']);
      form.querySelectorAll('.bad').forEach(clearBad);
      if (bad.length) {
        bad.forEach(([el]) => { el.classList.add('bad'); el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', 'brief-err'); });
        err.textContent = bad.map(b => b[1]).join(' ');
        err.hidden = false;
        bad[0][0].focus();
        return;
      }
      err.hidden = true;
      const lines = ['السلام عليكم،', '', 'الاسم: ' + name, 'نوع المشروع: ' + type];
      if (budget) lines.push('الميزانية التقريبية: ' + budget);
      lines.push('', 'الفكرة أو المطلوب:', idea, '', 'المرجع: WEB-HOME');
      const url = waLink(lines);
      // window.open مع noopener يرجّع null دائمًا، فنقطع الربط يدويًا
      const w = window.open(url, '_blank');
      if (w) w.opener = null; else location.href = url;
    });
    // يظهر النموذج فقط بعد ربط الإرسال، حتى لا يُرسَل بدون JavaScript فتظهر البيانات في الرابط
    form.hidden = false;
  }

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
  // علامة نجاح التهيئة: لو ما وصلها السكربت، يشيل سكربت الرأس فئة js فيظهر المحتوى
  if (!('IntersectionObserver' in window)) { targets.forEach(t => t.classList.add('in')); window.__site = 1; return; }
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  targets.forEach(t => io.observe(t));
  window.__site = 1;
})();
