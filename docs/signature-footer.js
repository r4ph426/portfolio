(() => {
  const footer = document.querySelector('.signature-footer');
  const page = footer?.closest('.work-index');
  if (!footer || !page) return;
  const intro = footer.querySelector('.signature-intro');
  const contact = footer.querySelector('.signature-contact');
  const mark = footer.querySelector('.signature-mark');
  const utilities = [...footer.querySelectorAll('.signature-utility')];
  const mobile = matchMedia('(max-width: 720px)');
  const number = value => parseFloat(value) || 0;
  let pending = 0;
  const write = (property, value) => footer.style.setProperty(property, String(value));

  function naturalHeight(panel) {
    const css = getComputedStyle(panel);
    const children = [...panel.children];
    return children.reduce((height, child) => height + child.getBoundingClientRect().height, 0)
      + Math.max(0, children.length - 1) * number(css.rowGap)
      + number(css.paddingTop) + number(css.paddingBottom);
  }

  function layout() {
    pending = 0;
    const columns = Number(getComputedStyle(page).getPropertyValue('--inner-columns'));
    const module = page.clientWidth / (columns + 1);
    const inset = number(getComputedStyle(page).getPropertyValue('--panel-inset'));
    if (!module) return;
    // Measure against the page field's origin, not a separately rounded footer.
    write('--signature-start-gap', '0px');
    const top = footer.getBoundingClientRect().top - page.getBoundingClientRect().top;
    const snappedTop = Math.ceil((top - .01) / module) * module;
    write('--signature-start-gap', `${Math.max(0, snappedTop - top)}px`);

    // The reference artwork owns its lettering and spacing. Only its complete
    // containing panel grows to the nearest whole square row.
    const rows = panel => Math.max(1, Math.ceil((naturalHeight(panel) + inset * 2 - .01) / module));
    const introRows = rows(intro);
    const contactRows = rows(contact);
    const markRows = rows(mark);
    // The existing scroll hook hides its return link at the top. Reserve its
    // 44px target even while hidden so every utility remains on the grid.
    const utilityRows = Math.max(Math.ceil((44 + inset * 2) / module), ...utilities.map(rows));
    const contactStart = 2 + introRows;
    const markStart = mobile.matches ? contactStart + contactRows : 2 + Math.max(introRows, contactRows);
    const utilityStart = markStart + markRows;
    write('--signature-intro-rows', introRows);
    write('--signature-contact-rows', contactRows);
    write('--signature-contact-start', contactStart);
    write('--signature-mark-start', markStart);
    write('--signature-mark-rows', markRows);
    write('--signature-utility-start', utilityStart);
    write('--signature-utility-rows', utilityRows);
    write('--signature-person-start', utilityStart + utilityRows);
    write('--signature-agency-start', utilityStart + utilityRows * 2);
    write('--signature-return-start', utilityStart + utilityRows * 3);
    footer.dataset.gridReady = 'true';
  }
  function schedule() { if (!pending) pending = requestAnimationFrame(layout); }
  let previousWidth = 0;
  new ResizeObserver(entries => {
    const width = entries[0].contentRect.width;
    if (width !== previousWidth) { previousWidth = width; schedule(); }
  }).observe(page);
  let previousOffset = -1;
  new ResizeObserver(() => {
    if (footer.offsetTop !== previousOffset) {
      previousOffset = footer.offsetTop;
      schedule();
    }
  }).observe(page);
  new MutationObserver(schedule).observe(page, {subtree: true, childList: true, characterData: true});
  document.fonts.ready.then(schedule);
  document.fonts.addEventListener('loadingdone', schedule);
  page.addEventListener('load', schedule, true);
  window.addEventListener('resize', schedule);
  mobile.addEventListener('change', schedule);
  layout();
})();
