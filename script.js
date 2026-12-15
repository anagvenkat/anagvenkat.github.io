{
  document.getElementById('year').textContent = new Date().getFullYear();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Fade sections in as they scroll into view ----------
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  // ---------- Highlight the nav link for the section on screen ----------
  const links = [...document.querySelectorAll('.nav nav a')];
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section').forEach(s => navObs.observe(s));

  // ---------- Sliding highlight behind the active nav link ----------
  const glide = document.querySelector('.nav-glide');
  const moveGlide = () => {
    const on = links.find(a => a.classList.contains('on'));
    if (!on) { glide.style.opacity = 0; return; }
    glide.style.opacity = 1;
    glide.style.width = on.offsetWidth + 'px';
    glide.style.transform = `translateX(${on.offsetLeft}px)`;
  };
  new MutationObserver(moveGlide).observe(document.querySelector('.nav nav'), { attributes: true, subtree: true, attributeFilter: ['class'] });
  addEventListener('resize', moveGlide);

  // ---------- Shrink the nav and fill the progress line on scroll ----------
  const nav = document.querySelector('.nav');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    nav.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
    nav.classList.toggle('scrolled', scrollY > 60);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Copy email button ----------
  const copy = document.getElementById('copy');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('anagvenkat33@gmail.com'); copy.textContent = 'Copied!'; }
    catch { copy.textContent = 'Copy failed'; }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 1800);
  });

  // ---------- Draggable stickers in the hero (desktop only) ----------
  const wide = matchMedia('(min-width: 861px)');
  document.querySelectorAll('.stk').forEach(st => {
    let sx, sy, ox, oy;
    st.addEventListener('pointerdown', e => {
      if (!wide.matches) return;
      st.setPointerCapture(e.pointerId); st.classList.add('drag');
      sx = e.clientX; sy = e.clientY; ox = st.offsetLeft; oy = st.offsetTop;
    });
    st.addEventListener('pointermove', e => {
      if (!st.classList.contains('drag')) return;
      st.style.left = ox + e.clientX - sx + 'px'; st.style.top = oy + e.clientY - sy + 'px';
    });
    const drop = () => st.classList.remove('drag');
    st.addEventListener('pointerup', drop); st.addEventListener('pointercancel', drop);
  });

  // ---------- Spotlight that follows the cursor on skill tiles ----------
  document.querySelectorAll('.tile').forEach(t => t.addEventListener('pointermove', e => {
    const r = t.getBoundingClientRect();
    t.style.setProperty('--mx', e.clientX - r.left + 'px'); t.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  // ---------- Gentle 3D tilt on project art ----------
  if (!reduce) document.querySelectorAll('.art').forEach(a => {
    a.addEventListener('pointermove', e => {
      const r = a.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      a.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) scale(.98)`;
    });
    a.addEventListener('pointerleave', () => { a.style.transform = ''; });
  });

  // ---------- Soft network of dots behind the hero ----------
  const canvas = document.getElementById('net');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, nodes = [], running = true;
  const mouse = { x: -999, y: -999 };
  const LINK = 150;

  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(70, Math.round(W * H / 18000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3
    }));
    if (reduce) frame();
  }
  const sizeObs = new ResizeObserver(build);
  sizeObs.observe(canvas);

  const hero = canvas.parentElement;
  hero.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });

  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) {
      if (!reduce) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      }
      // gently push dots away from the cursor
      const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 120 && d > 0) { n.x += dx / d * 1.2; n.y += dy / d * 1.2; }
    }
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LINK) {
        ctx.strokeStyle = `rgba(255,255,255,${(1 - d / LINK) * .18})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(201,242,123,.75)';
    for (const n of nodes) { ctx.beginPath(); ctx.arc(n.x, n.y, 1.8, 0, Math.PI * 2); ctx.fill(); }
  }
  function loop() { if (running) frame(); requestAnimationFrame(loop); }
  const heroObs = new IntersectionObserver(([e]) => { running = e.isIntersecting; });
  heroObs.observe(canvas);

  build();
  if (!reduce) requestAnimationFrame(loop);
}
