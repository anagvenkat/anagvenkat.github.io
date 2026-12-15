{
  document.getElementById('year').textContent = new Date().getFullYear();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ---------- Fade sections in as they scroll into view ----------
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); } });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  // ---------- Highlight the nav link for the section on screen ----------
  const links = [...document.querySelectorAll('.nav nav a')];
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section').forEach(s => navObs.observe(s));

  // ---------- Scroll progress bar + experience timeline fill ----------
  const bar = document.getElementById('progress');
  const tl = document.getElementById('tl');
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    const r = tl.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height));
    tl.style.setProperty('--fill', f.toFixed(3));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Cursor spotlight on project cards ----------
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', (e.clientX - r.left) + 'px');
      card.style.setProperty('--y', (e.clientY - r.top) + 'px');
    });
  });

  // ---------- Copy email button ----------
  const copy = document.getElementById('copy');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('anagvenkat33@gmail.com'); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Select it above'; }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 1800);
  });

  // ---------- Typing: whoami prompt, terminal scan, rotating role ----------
  async function typeInto(el, text, speed) {
    el.textContent = '';
    for (const ch of text) { el.textContent += ch; await sleep(speed); }
  }
  const lines = [...document.querySelectorAll('#term .line')];
  const roles = ['backend services', 'security tools', 'clinical IT systems', 'network monitors', 'full-stack web apps'];
  const roleEl = document.getElementById('role');

  async function intro() {
    lines.forEach(l => l.classList.add('hide'));
    await typeInto(document.getElementById('who'), 'whoami', 90);
    await sleep(250);
    // first line types out like a command, the rest print like output
    const first = lines[0], cmd = first.lastChild, full = cmd.textContent;
    first.classList.remove('hide');
    await typeInto(cmd, full, 45);
    for (const l of lines.slice(1)) { await sleep(l.classList.contains('dim') ? 380 : 170); l.classList.remove('hide'); }
  }
  async function rotateRoles() {
    let i = 0;
    while (true) {
      await sleep(2200);
      const cur = roleEl.textContent;
      for (let n = cur.length; n >= 0; n--) { roleEl.textContent = cur.slice(0, n); await sleep(30); }
      i = (i + 1) % roles.length;
      await typeInto(roleEl, roles[i], 55);
    }
  }
  if (!reduce) { intro(); rotateRoles(); }

  // ---------- Animated network graph behind the hero ----------
  const canvas = document.getElementById('net');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, nodes = [], packets = [], running = true;
  const mouse = { x: -999, y: -999 };
  const LINK = 140;

  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(90, Math.round(W * H / 15000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: Math.random() < .12 ? 3 : 1.6
    }));
    packets = [];
    if (reduce) frame();
  }
  const sizeObs = new ResizeObserver(build);
  sizeObs.observe(canvas);

  canvas.parentElement.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  canvas.parentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });

  function frame() {
    ctx.clearRect(0, 0, W, H);
    if (!reduce) for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    }
    // links between nearby nodes
    const edges = [];
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LINK) {
        edges.push([a, b]);
        ctx.strokeStyle = `rgba(110,231,168,${(1 - d / LINK) * .22})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    // the cursor acts as a node too
    for (const n of nodes) {
      const d = Math.hypot(n.x - mouse.x, n.y - mouse.y);
      if (d < LINK * 1.4) {
        ctx.strokeStyle = `rgba(255,122,77,${(1 - d / (LINK * 1.4)) * .55})`;
        ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    // nodes
    for (const n of nodes) {
      ctx.fillStyle = n.r > 2 ? 'rgba(110,231,168,.9)' : 'rgba(200,235,215,.55)';
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
    }
    // packets travelling along links
    if (!reduce) {
      if (edges.length && packets.length < 14 && Math.random() < .08) {
        const [a, b] = edges[Math.floor(Math.random() * edges.length)];
        packets.push({ a, b, t: 0, hot: Math.random() < .3 });
      }
      packets = packets.filter(p => (p.t += .018) < 1);
      for (const p of packets) {
        const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = p.hot ? '#ff7a4d' : '#6ee7a8';
        ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
  }
  function loop() { if (running) frame(); requestAnimationFrame(loop); }

  // pause the animation while the hero is off screen
  const heroObs = new IntersectionObserver(([e]) => { running = e.isIntersecting; });
  heroObs.observe(canvas);

  build();
  if (!reduce) requestAnimationFrame(loop);
}

// ---------- Projects explorer: a file list on the left, one project open on the right ----------
{
  document.documentElement.classList.add('js');
  const cards = [...document.querySelectorAll('.panel .card')];
  const tabs = document.querySelector('.tabs');
  const panel = document.querySelector('.panel');
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  tabs.innerHTML = cards.map((c, i) => `
    <button class="tab" role="tab" id="tab-${i}" aria-controls="proj-${i}" aria-selected="false" tabindex="-1">
      <span class="ic">&gt;</span><span class="nm">${esc(c.dataset.slug)}</span><span class="kd">${esc(c.dataset.kind)}</span>
    </button>`).join('');
  tabs.insertAdjacentHTML('afterend', `<p class="count" id="count"></p>`);

  cards.forEach((c, i) => {
    c.id = 'proj-' + i;
    c.setAttribute('role', 'tabpanel');
    c.setAttribute('aria-labelledby', 'tab-' + i);
    c.insertAdjacentHTML('afterbegin', `<div class="winbar"><i></i><i></i><i></i><span>~/projects/${esc(c.dataset.slug)}README.md</span></div>`);
  });
  panel.insertAdjacentHTML('beforeend', `<div class="pager"><button type="button" id="prev">← Previous</button><button type="button" id="next">Next →</button></div>`);

  const btns = [...tabs.querySelectorAll('.tab')];
  let cur = 0;
  function show(i, focus) {
    cur = (i + cards.length) % cards.length;
    cards.forEach((c, j) => { c.hidden = j !== cur; c.classList.toggle('show', j === cur); });
    btns.forEach((b, j) => { b.setAttribute('aria-selected', j === cur); b.tabIndex = j === cur ? 0 : -1; });
    document.getElementById('count').textContent = `${cur + 1} of ${cards.length} projects`;
    if (focus) btns[cur].focus();
    if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: btns[cur].offsetLeft - tabs.offsetLeft - 8 });
  }
  btns.forEach((b, i) => b.addEventListener('click', () => show(i)));
  tabs.addEventListener('keydown', e => {
    const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (k) { e.preventDefault(); show(cur + k, true); }
  });
  const jump = d => { show(cur + d); if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: 'start' }); };
  document.getElementById('prev').addEventListener('click', () => jump(-1));
  document.getElementById('next').addEventListener('click', () => jump(1));
  show(0);
}
