(() => {
  const page = document.querySelector('.work-index.has-section-dividers');
  const dividers = [...document.querySelectorAll('.section-divider')];
  if (!page || !dividers.length) return;
  const mobile = matchMedia('(max-width: 720px)');
  const number = value => parseFloat(value) || 0;
  let pending = 0;
  let previousWidth = 0;
  const write = (node, name, value) => node.style.setProperty(`--divider-${name}`, String(value));

  function layout() {
    pending = 0;
    const columns = Number(getComputedStyle(page).getPropertyValue('--inner-columns'));
    const module = page.clientWidth / (columns + 1);
    if (!module) return;
    const wide = columns === 15;

    for (const divider of dividers) {
      // Place the component itself on the work index's vertical grid origin.
      write(divider, 'start-gap', '0px');
      const top = divider.getBoundingClientRect().top - page.getBoundingClientRect().top;
      const snappedTop = Math.ceil((top - .01) / module) * module;
      write(divider, 'start-gap', `${Math.max(0, snappedTop - top)}px`);

      const sizes = {};
      for (const panel of divider.querySelectorAll('[data-divider-panel]')) {
        const name = panel.dataset.dividerPanel;
        const css = getComputedStyle(panel);
        if (css.display === 'none') continue;
        const content = panel.querySelector('.section-divider-measure');
        const rect = content.getBoundingClientRect();
        // Include padding and panel borders before rounding, so ink never reaches a rule.
        const width = Math.max(rect.width, content.scrollWidth)
          + number(css.paddingLeft) + number(css.paddingRight)
          + number(css.borderLeftWidth) + number(css.borderRightWidth);
        const height = Math.max(rect.height, content.scrollHeight)
          + number(css.paddingTop) + number(css.paddingBottom)
          + number(css.borderTopWidth) + number(css.borderBottomWidth);
        const cols = Math.min(columns, Math.max(1, Math.ceil((width - .01) / module)));
        const rows = Math.max(1, Math.ceil((height - .01) / module));
        sizes[name] = {cols, rows};
        write(divider, `${name}-columns`, cols);
        write(divider, `${name}-rows`, rows);
      }

      const headerRows = Math.max(sizes.chapter.rows, sizes.brand?.rows || 0);
      const headingStart = Math.max(wide ? 3 : 2, headerRows + 1);
      const indexStart = Math.max(wide ? 7 : mobile.matches ? 1 : 4, headingStart + sizes.heading.rows);
      const indexEnd = indexStart + sizes.index.rows - 1;
      const rowCount = Math.max(mobile.matches ? 10 : wide ? 8 : 5,
        indexEnd + (mobile.matches ? sizes.meta.rows : 0), sizes.meta.rows);
      write(divider, 'heading-start', headingStart);
      write(divider, 'index-start', indexStart);
      write(divider, 'meta-start', rowCount - sizes.meta.rows + 1);
      write(divider, 'row-count', rowCount);
      divider.dataset.gridReady = 'true';
    }
  }
  function schedule() { if (!pending) pending = requestAnimationFrame(layout); }

  // Width, font changes and upstream content all affect the next adjacent rule.
  new ResizeObserver(entries => {
    const width = entries[0].contentRect.width;
    if (width !== previousWidth) { previousWidth = width; schedule(); }
  }).observe(page);
  const contentObserver = new ResizeObserver(schedule);
  dividers.forEach(divider => divider.querySelectorAll('.section-divider-measure').forEach(node => contentObserver.observe(node)));
  const offsets = new WeakMap();
  new ResizeObserver(() => {
    let changed = false;
    for (const divider of dividers) {
      if (offsets.get(divider) !== divider.offsetTop) { offsets.set(divider, divider.offsetTop); changed = true; }
    }
    if (changed) schedule();
  }).observe(page);
  mobile.addEventListener('change', schedule);
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  document.fonts.ready.then(schedule);
  document.fonts.addEventListener('loadingdone', schedule);
  schedule();
})();
