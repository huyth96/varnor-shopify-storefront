(() => {
  let lastFocused = null;
  const drawers = () => Array.from(document.querySelectorAll('[data-drawer]'));
  const backdrop = document.querySelector('[data-drawer-backdrop]');

  const syncBackdrop = () => {
    const open = drawers().some((drawer) => drawer.classList.contains('is-open'));
    backdrop.hidden = !open;
    document.body.classList.toggle('drawer-open', open);
  };

  const closeDrawer = (drawer, restoreFocus = true) => {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.querySelectorAll(`[data-drawer-open="${drawer.id}"]`).forEach((button) => button.setAttribute('aria-expanded', 'false'));
    syncBackdrop();
    if (restoreFocus && lastFocused?.isConnected) lastFocused.focus();
  };

  const openDrawer = (drawer) => {
    if (!drawer) return;
    drawers().forEach((item) => item !== drawer && closeDrawer(item, false));
    lastFocused = document.activeElement;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.querySelectorAll(`[data-drawer-open="${drawer.id}"]`).forEach((button) => button.setAttribute('aria-expanded', 'true'));
    syncBackdrop();
    requestAnimationFrame(() => drawer.querySelector('button, a, input')?.focus());
  };

  const toast = (message) => {
    const region = document.querySelector('[data-toast-region]');
    const item = document.createElement('div');
    item.className = 'toast';
    item.textContent = message;
    region.append(item);
    window.setTimeout(() => item.remove(), 3200);
  };

  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-drawer-open]');
    if (opener) {
      event.preventDefault();
      openDrawer(document.getElementById(opener.dataset.drawerOpen));
      return;
    }
    const closer = event.target.closest('[data-drawer-close]');
    if (closer) closeDrawer(closer.closest('[data-drawer]'));
    const previewAction = event.target.closest('[data-preview-toast]');
    if (previewAction) toast(previewAction.dataset.previewToast);
  });

  backdrop.addEventListener('click', () => drawers().forEach((drawer) => closeDrawer(drawer)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') drawers().forEach((drawer) => closeDrawer(drawer));
  });

  document.querySelector('[data-preview-search]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = event.currentTarget.querySelector('input').value.trim();
    toast(value ? `Search preview: “${value}”` : 'Enter a product name to preview search');
  });

  document.querySelector('[data-preview-newsletter]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    toast('Newsletter form is ready for Shopify customer data');
    event.currentTarget.reset();
  });
})();
