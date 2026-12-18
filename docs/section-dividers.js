(() => {
  const section = document.querySelector('.work-browser');
  if (!section) return;

  const links = [...section.querySelectorAll('.work-entries a')];
  const preview = section.querySelector('.work-preview');
  const position = preview.querySelector('.work-position');
  const discipline = preview.querySelector('.work-discipline');
  const artwork = new Map([...preview.querySelectorAll('[data-project]')]
    .map(node => [node.dataset.project, node]));
  let current = null;

  for (const link of links) {
    const thumb = artwork.get(link.id).cloneNode(true);
    thumb.hidden = false;
    thumb.removeAttribute('data-project');
    thumb.classList.add('work-thumb');
    thumb.setAttribute('aria-hidden', 'true');
    link.querySelector('.work-number').after(thumb);
  }

  function clearPreview() {
    if (!current) return;
    current.removeAttribute('aria-current');
    artwork.get(current.id).hidden = true;
    current = null;
    preview.hidden = true;
    preview.removeAttribute('href');
  }

  function select(link, interactive = false) {
    if (link === current && preview.hasAttribute('href') === interactive) return;
    clearPreview();
    current = link;
    link.setAttribute('aria-current', 'true');
    artwork.get(link.id).hidden = false;
    preview.hidden = false;
    if (interactive) preview.href = link.href;
    preview.setAttribute('aria-label', 'View project: ' + link.querySelector('.work-name').textContent);
    position.textContent = link.querySelector('.work-number').textContent + ' / ' + links.length;
    discipline.textContent = link.dataset.discipline;
  }

  for (const link of links) {
    link.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') select(link);
    });
    link.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch' && current === link) clearPreview();
    });
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) select(link);
    });
    link.addEventListener('blur', () => {
      if (current === link && !preview.hasAttribute('href')) clearPreview();
    });
    link.addEventListener('click', event => {
      const touch = event.pointerType === 'touch' ||
        (!event.pointerType && event.detail && matchMedia('(hover: none)').matches);
      if (touch) {
        event.preventDefault();
        select(link, true);
      }
    });
  }

  document.addEventListener('pointerdown', event => {
    if (!event.target.closest('.work-entries a, .work-preview')) clearPreview();
  });
  section.addEventListener('keydown', event => {
    if (event.key === 'Escape') clearPreview();
  });
  window.addEventListener('pagehide', clearPreview);

  // Existing case studies link back to the original project fragments.
  function restoreProject() {
    const link = links.find(item => '#' + item.id === location.hash);
    if (!link) return;
    // Fragment navigation focuses the return link without a user hover.
    if (current === link && !link.matches(':hover')) clearPreview();
    section.scrollIntoView({block: 'start'});
    link.scrollIntoView({block: 'nearest'});
  }
  window.addEventListener('hashchange', restoreProject);
  window.addEventListener('load', restoreProject);

  // Align only the work section, measuring its start from the page grid.
  const grid = section.closest('#work-grid');
  if (grid && section.matches('.contact-sheet')) {
    const nativeHeight = CSS.supports('height', 'calc-size(auto, round(up, size, 1px))');
    function alignWork() {
      section.style.marginTop = '';
      if (!nativeHeight) section.style.height = '';
      const columns = Number(getComputedStyle(grid).getPropertyValue('--inner-columns'));
      const field = grid.getBoundingClientRect();
      const unit = field.width / (columns + 1);
      if (!unit) return;
      const box = section.getBoundingClientRect();
      const top = box.top - field.top;
      const snap = size => Math.ceil((size - .01) / unit) * unit;
      section.style.marginTop = Math.max(0, snap(top) - top) + 'px';
      if (!nativeHeight) section.style.height = snap(box.height) + 'px';
    }
    alignWork();
    window.addEventListener('resize', alignWork);
    document.fonts.ready.then(alignWork);
    new ResizeObserver(alignWork).observe(grid.querySelector('.work-intro'));
  }

  // Warm the other covers just before the list enters the viewport.
  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    for (const image of preview.querySelectorAll('img')) image.loading = 'eager';
  }, {rootMargin: '600px'});
  observer.observe(section);
})();
