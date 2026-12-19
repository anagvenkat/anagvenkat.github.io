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
