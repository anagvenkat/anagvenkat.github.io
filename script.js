{
  // Footer year
  document.getElementById('year').textContent = new Date().getFullYear();

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Fade in cards and timeline items as they scroll into view ----------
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

  // ---------- LED dot grid for the third project picture ----------
  const dots = document.querySelector('svg.dots');
  if (dots) {
    let html = '';
    for (let y = 0; y < 6; y++) for (let x = 0; x < 12; x++) {
      const on = (x + y) % 3 === 0 || (y === 2 && x > 2 && x < 9);
      html += `<circle cx="${22 + x * 14}" cy="${25 + y * 14}" r="4" fill="${on ? '#fff' : 'rgba(255,255,255,.3)'}" stroke="none"/>`;
    }
    dots.innerHTML = html;
  }

  // ---------- Drag-to-rotate wireframe model (an icosahedron) ----------
  const canvas = document.getElementById('model');
  const ctx = canvas.getContext('2d');
  const t = (1 + Math.sqrt(5)) / 2;
  const verts = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
  // Connect every pair of vertices that are one edge apart (distance 2)
  const edges = [];
  for (let i = 0; i < verts.length; i++) for (let j = i + 1; j < verts.length; j++) {
    const d = Math.hypot(verts[i][0]-verts[j][0], verts[i][1]-verts[j][1], verts[i][2]-verts[j][2]);
    if (Math.abs(d - 2) < 0.01) edges.push([i, j]);
  }

  let rx = -0.4, ry = 0.6, vx = 0, vy = reduce ? 0 : 0.004, dragging = false, lastX = 0, lastY = 0, size = 0;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    size = canvas.clientWidth;
    canvas.width = size * dpr; canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const sizeObs = new ResizeObserver(resize);
  sizeObs.observe(canvas);

  function project([x, y, z]) {
    let cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    let x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    let y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
    const h = canvas.clientHeight, scale = Math.min(size, h) * 0.2, p = 4 / (4 + z2);
    return [size / 2 + x1 * scale * p, h / 2 + y1 * scale * p, z2];
  }

  function draw() {
    if (!dragging) { ry += vy; rx += vx; vx *= 0.95; if (!reduce) vy += (0.004 - vy) * 0.02; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const pts = verts.map(project);
    edges.forEach(([a, b]) => {
      const depth = (pts[a][2] + pts[b][2]) / 2;           // back edges fade out
      ctx.strokeStyle = `rgba(255,255,255,${0.35 + (-depth + 2) * 0.16})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); ctx.stroke();
    });
    pts.forEach(([x, y, z]) => {
      ctx.fillStyle = z < 0 ? '#ff5a3c' : 'rgba(255,255,255,.7)';
      ctx.beginPath(); ctx.arc(x, y, z < 0 ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    vy = (e.clientX - lastX) * 0.01; vx = (e.clientY - lastY) * 0.01;
    ry += vy; rx += vx; lastX = e.clientX; lastY = e.clientY;
  });
  const stop = () => { dragging = false; };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);

  resize();
  requestAnimationFrame(draw);
}
