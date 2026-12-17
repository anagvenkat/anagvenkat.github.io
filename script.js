{
  document.getElementById('year').textContent = new Date().getFullYear();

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
}
