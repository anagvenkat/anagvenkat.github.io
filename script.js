{
  document.getElementById('year').textContent = new Date().getFullYear();

  // Highlight the sidebar icon for the section on screen
  const links = [...document.querySelectorAll('.side a')];
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section').forEach(s => obs.observe(s));
}

// Slowly rotating 3D wireframe shapes, kept in the page margins outside the hero
{
  document.querySelectorAll('.bg3d').forEach(canvas => {
    const hero = canvas.dataset.mode === 'right';
    const ctx = canvas.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cube = { v: [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],
      e: [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]] };
    const octa = { v: [[1.3,0,0],[-1.3,0,0],[0,1.3,0],[0,-1.3,0],[0,0,1.3],[0,0,-1.3]],
      e: [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]] };
    const t = 0.618;
    const ico = { v: [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]], e: [] };
    ico.v.forEach((a, i) => ico.v.forEach((b, j) => {
      if (j > i && Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]) < 1.3) ico.e.push([i, j]);
    }));
    const kinds = [cube, octa, ico];
    let shapes = [], W = 0, H = 0, dpr = 1;

    const build = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      const n = Math.max(9, Math.round(W * H / 105000));
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      shapes = Array.from({ length: n }, (_, i) => ({
        k: kinds[i % 3],
        x: 0, y: (i + rnd()) / n * H,
        s: 26 + rnd() * 46,
        a: rnd() * 6, b: rnd() * 6,
        va: (rnd() - .5) * .014, vb: (rnd() - .5) * .014 + .005,
        drift: (rnd() < .5 ? -1 : 1) * (.18 + rnd() * .25),
        hue: rnd() < .5 ? '13,148,136' : '10,60,70',
        alpha: .14 + rnd() * .12,
        r: rnd()
      }));
      if (hero) {
        // Keep shapes on the white side, left of the panel; spread out and fainter on small screens
        shapes.forEach(sh => {
          sh.x = W > 1000 ? W * (.06 + sh.r * .52) : sh.r * W;
          sh.alpha *= W > 1000 ? .8 : .45;
        });
        return;
      }
      // Margin beside the widest content (Projects); no shapes when it is too narrow
      const gutter = (W - Math.min(1260, W - 176)) / 2;
      if (W <= 1000) shapes = [];
      shapes.forEach((sh, i) => {
        sh.s = Math.min(sh.s, gutter * .36);
        sh.x = i % 2 ? W - gutter / 2 : gutter / 2;
      });
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1.4;
      for (const sh of shapes) {
        const ca = Math.cos(sh.a), sa = Math.sin(sh.a), cb = Math.cos(sh.b), sb = Math.sin(sh.b);
        const pts = sh.k.v.map(([x, y, z]) => {
          let x1 = x * ca - z * sa, z1 = x * sa + z * ca;
          let y1 = y * cb - z1 * sb, z2 = y * sb + z1 * cb;
          const f = 4 / (4 + z2);
          return [sh.x + x1 * sh.s * f, sh.y + y1 * sh.s * f];
        });
        ctx.strokeStyle = `rgba(${sh.hue},${sh.alpha})`;
        ctx.beginPath();
        for (const [i, j] of sh.k.e) { ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); }
        ctx.stroke();
      }
    };

    let on = false, raf = 0;
    const tick = () => {
      for (const sh of shapes) {
        sh.a += sh.va; sh.b += sh.vb;
        sh.y += sh.drift;
        if (sh.y < -80) sh.y = H + 80; if (sh.y > H + 80) sh.y = -80;
      }
      draw();
      if (on) raf = requestAnimationFrame(tick);
    };
    build(); draw();
    new ResizeObserver(() => { build(); draw(); }).observe(canvas);
    if (!still) new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (on) raf = requestAnimationFrame(tick);
    }).observe(canvas);
  });
}
