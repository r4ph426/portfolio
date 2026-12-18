(() => {
  const section = document.querySelector('.work-browser');
  if (!section) return;

  const links = [...section.querySelectorAll('.work-entries a')];
  const preview = section.querySelector('.work-preview');
  const position = preview.querySelector('.work-position');
  const discipline = preview.querySelector('.work-discipline');
  const artwork = new Map([...preview.querySelectorAll('[data-project]')]
    .map(node => [node.dataset.project, node]));
  let current = links[0];

  function select(link) {
    if (link === current) return;
    current.removeAttribute('aria-current');
    artwork.get(current.id).hidden = true;
    current = link;
    link.setAttribute('aria-current', 'true');
    artwork.get(link.id).hidden = false;
    preview.href = link.href;
    preview.setAttribute('aria-label', 'View project: ' + link.children[1].textContent);
    position.textContent = link.querySelector('.work-number').textContent + ' / ' + links.length;
    discipline.textContent = link.dataset.discipline;
  }

  for (const link of links) {
    // Movement avoids changing a restored selection under a stationary cursor.
    link.addEventListener('pointermove', event => {
      if (event.pointerType !== 'touch') select(link);
    });
    link.addEventListener('focus', () => select(link));
    link.addEventListener('click', event => {
      const touch = event.pointerType === 'touch' ||
        (!event.pointerType && event.detail && matchMedia('(hover: none)').matches);
      if (touch) {
        event.preventDefault();
        select(link);
      }
    });
  }

  // Existing case studies link back to the original project fragments.
  function restoreProject() {
    const link = links.find(item => '#' + item.id === location.hash);
    if (!link) return;
    select(link);
    section.scrollIntoView({block: 'start'});
    link.scrollIntoView({block: 'nearest'});
  }
  window.addEventListener('hashchange', restoreProject);
  window.addEventListener('load', restoreProject);
  const initial = links.find(item => '#' + item.id === location.hash);
  if (initial) select(initial);

  // Warm the other covers just before the list enters the viewport.
  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    for (const image of preview.querySelectorAll('img')) image.loading = 'eager';
  }, {rootMargin: '600px'});
  observer.observe(section);
})();
