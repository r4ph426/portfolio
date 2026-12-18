(() => {
  const header = document.querySelector('.signature-header');
  const nav = header.querySelector('nav');
  const brand = nav.querySelector('.nav-brand');
  const about = nav.querySelector('[href="#profile"]');
  const work = nav.querySelector('[href="#work-divider"]');
  const profile = document.getElementById('profile');
  const portrait = document.querySelector('.about-portrait');
  const projects = document.querySelector('.work-browser');
  const register = document.querySelector('.contact-sheet .work-register');
  const footer = document.querySelector('.signature-footer');
  const footerIntro = footer?.querySelector('.signature-intro');
  const art = document.querySelectorAll(
    '.signature-footer, .about-portrait, .wechselspiel-menu, .case-study figure img, .work-art .cover-signal'
  );
  const ribbon = document.querySelector('#track');

  // Clip a decorative white copy inside each link. The real anchors retain
  // their labels, focus, hover and click targets across the colour boundary.
  const layers = Array.from(nav.querySelectorAll('a'), link => {
    const white = document.createElement('span');
    white.className = 'nav-white';
    white.setAttribute('aria-hidden', 'true');
    white.hidden = true;
    white.append(...Array.from(link.children, child => child.cloneNode(true)));
    link.prepend(white);
    return {link, white};
  });

  function updateContrast() {
    const row = nav.getBoundingClientRect();
    const fields = Array.from(art, item => item.getBoundingClientRect())
      .filter(rect => rect.width && rect.bottom > row.top && rect.top < row.bottom);
    // On touch screens the ribbon itself can scroll under the header.
    const curve = ribbon?.getBoundingClientRect();
    const inverse = curve && curve.top < row.bottom + 50 && curve.bottom > row.top - 50 &&
      ribbon.style.visibility !== 'hidden' && ribbon.getScreenCTM()?.inverse();
    const boxes = fields.length || inverse ? layers.map(({link}) => link.getBoundingClientRect()) : [];
    layers.forEach(({white}, i) => {
      const box = boxes[i];
      let path = '';
      for (const rect of fields) {
        if (rect.left >= box.right || rect.right <= box.left) continue;
        const x = rect.left - box.left;
        const y = rect.top - box.top;
        path += `M${x} ${y}h${rect.width}v${rect.height}h-${rect.width}Z`;
      }
      // The white menu sheets cut holes out of their enclosing blue field.
      // Even-odd clipping leaves the original dark lettering on those sheets.
      const onRibbon = inverse && [.2, .5, .8].some(t => ribbon.isPointInStroke(
        new DOMPoint(box.left + t * box.width, box.top + box.height / 2).matrixTransform(inverse)
      ));
      white.hidden = !path && !onRibbon;
      white.style.clipPath = path ? `path(evenodd, "${path}")` : '';
    });
  }

  let chapter;
  function update() {
    if (projects) {
      const rowHeight = header.offsetHeight;
      const threshold = Math.max(100, innerHeight * .3);
      // The About anchor leaves a grid row above the text. In a short
      // viewport that landing position can be below the scroll threshold.
      const aboutVisible = portrait.getBoundingClientRect().top <= threshold ||
        profile.getBoundingClientRect().top <= parseFloat(getComputedStyle(profile).scrollMarginTop) + 1;
      const footerTop = footer.getBoundingClientRect().top;
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
      const next = footerTop <= threshold || atEnd ? null
        : projects.getBoundingClientRect().top <= threshold ? work
        : aboutVisible ? about : brand;
      if (chapter !== next) {
        chapter?.removeAttribute('aria-current');
        chapter = next;
        chapter?.setAttribute('aria-current', 'location');
      }

      // Project names pass beneath the nav. Keep the underlying grid visible.
      const {top, bottom} = register.getBoundingClientRect();
      if (top < rowHeight && bottom > 0) register.style.setProperty('--nav-overlap', (rowHeight - top) + 'px');
      else register.style.removeProperty('--nav-overlap');

      // Let the header scroll away before it covers the footer's first line.
      if (footerTop < rowHeight) {
        header.style.setProperty('--intro-top', footerIntro.getBoundingClientRect().top + 'px');
      } else {
        header.style.removeProperty('--intro-top');
      }
    }
    updateContrast();
  }

  update();
  addEventListener('scroll', update, {passive: true});
  addEventListener('resize', update);
  addEventListener('pageshow', update);
  document.fonts.ready.then(update);

  // The ribbon can still be scrolling when a navigation link is activated.
  // Once its hashchange handler has stopped the animation, land on the final panel.
  if (projects) {
    nav.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link?.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      requestAnimationFrame(() => {
        if (location.hash === link.hash) document.querySelector(link.hash)?.scrollIntoView();
      });
    });
  }
})();
