(() => {
  const SELECTORS = {
    drawer: '[data-drawer]',
    backdrop: '[data-drawer-backdrop]',
    cartDrawer: '[data-cart-drawer]',
    cartCount: '[data-cart-count]'
  };

  let lastFocusedElement = null;

  const debounce = (fn, wait = 250) => {
    let timeout;
    return (...args) => {
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => fn(...args), wait);
    };
  };

  const formatMoney = (cents) => {
    try {
      return new Intl.NumberFormat(document.documentElement.lang || 'en-US', {
        style: 'currency',
        currency: window.themeCurrency || 'USD',
        maximumFractionDigits: 2
      }).format(Number(cents) / 100);
    } catch (_error) {
      return `$${(Number(cents) / 100).toFixed(2)}`;
    }
  };

  const getFocusable = (container) => Array.from(container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )).filter((element) => !element.hidden && element.offsetParent !== null);

  const updateBackdrop = () => {
    const backdrop = document.querySelector(SELECTORS.backdrop);
    if (!backdrop) return;
    const hasOpenDrawer = Boolean(document.querySelector(`${SELECTORS.drawer}.is-open`));
    backdrop.hidden = !hasOpenDrawer;
    document.body.classList.toggle('drawer-open', hasOpenDrawer);
  };

  const closeDrawer = (drawer, restoreFocus = true) => {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.querySelectorAll(`[data-drawer-open="${drawer.id}"]`).forEach((button) => button.setAttribute('aria-expanded', 'false'));
    updateBackdrop();
    if (restoreFocus && lastFocusedElement?.isConnected) lastFocusedElement.focus();
  };

  const openDrawer = (drawer) => {
    if (!drawer) return;
    document.querySelectorAll(`${SELECTORS.drawer}.is-open`).forEach((open) => {
      if (open !== drawer) closeDrawer(open, false);
    });
    lastFocusedElement = document.activeElement;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.querySelectorAll(`[data-drawer-open="${drawer.id}"]`).forEach((button) => button.setAttribute('aria-expanded', 'true'));
    updateBackdrop();
    window.requestAnimationFrame(() => getFocusable(drawer)[0]?.focus());
  };

  document.addEventListener('click', (event) => {
    const openButton = event.target.closest('[data-drawer-open]');
    if (openButton) {
      event.preventDefault();
      openDrawer(document.getElementById(openButton.dataset.drawerOpen));
      return;
    }

    const closeButton = event.target.closest('[data-drawer-close]');
    if (closeButton) {
      closeDrawer(closeButton.closest(SELECTORS.drawer));
      return;
    }

    if (event.target.closest(SELECTORS.backdrop)) {
      document.querySelectorAll(`${SELECTORS.drawer}.is-open`).forEach((drawer) => closeDrawer(drawer));
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      document.querySelectorAll(`${SELECTORS.drawer}.is-open`).forEach((drawer) => closeDrawer(drawer));
      closeFilterPanel();
    }

    if (event.key !== 'Tab') return;
    const drawer = document.querySelector(`${SELECTORS.drawer}.is-open`);
    if (!drawer) return;
    const focusable = getFocusable(drawer);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  class QuantityInput extends HTMLElement {
    connectedCallback() {
      if (this.dataset.ready) return;
      this.dataset.ready = 'true';
      this.input = this.querySelector('input');
      this.querySelectorAll('button').forEach((button) => {
        button.addEventListener('click', () => {
          const previous = this.input.value;
          button.name === 'plus' ? this.input.stepUp() : this.input.stepDown();
          if (previous !== this.input.value) this.input.dispatchEvent(new Event('change', { bubbles: true }));
        });
      });
    }
  }
  customElements.define('quantity-input', QuantityInput);

  class PredictiveSearch extends HTMLElement {
    connectedCallback() {
      if (this.dataset.ready) return;
      this.dataset.ready = 'true';
      this.input = this.querySelector('[data-predictive-input]');
      this.results = this.querySelector('[data-predictive-results]');
      this.clearButton = this.querySelector('[data-search-clear]');
      this.abortController = null;
      this.input?.addEventListener('input', debounce(() => this.onChange(), 250));
      this.input?.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowDown') return;
        const firstResult = this.results?.querySelector('a[href]');
        if (!firstResult) return;
        event.preventDefault();
        firstResult.focus();
      });
      this.results?.addEventListener('keydown', (event) => this.onResultsKeydown(event));
      this.clearButton?.addEventListener('click', () => this.clear());
    }

    async onChange() {
      const term = this.input.value.trim();
      this.clearButton.hidden = !term;
      if (!term) return this.close();
      this.abortController?.abort();
      this.abortController = new AbortController();
      this.setAttribute('aria-busy', 'true');
      try {
        const endpoint = `${window.themeRoutes.searchSuggest}?q=${encodeURIComponent(term)}&resources[type]=product,query&resources[limit]=6&section_id=predictive-search`;
        const response = await fetch(endpoint, { signal: this.abortController.signal });
        if (!response.ok) throw new Error(`Search request failed: ${response.status}`);
        const text = await response.text();
        const parsed = new DOMParser().parseFromString(text, 'text/html');
        const section = parsed.querySelector('#shopify-section-predictive-search');
        this.results.innerHTML = section?.innerHTML || '';
        this.input.setAttribute('aria-expanded', 'true');
        this.results.hidden = false;
      } catch (error) {
        if (error.name !== 'AbortError') this.close();
      } finally {
        this.removeAttribute('aria-busy');
      }
    }

    clear() {
      this.input.value = '';
      this.input.focus();
      this.close();
    }

    onResultsKeydown(event) {
      const links = Array.from(this.results.querySelectorAll('a[href]'));
      const currentIndex = links.indexOf(document.activeElement);
      if (event.key === 'Escape') {
        event.preventDefault();
        this.input.focus();
        this.close();
        return;
      }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) || !links.length) return;
      event.preventDefault();
      let nextIndex = currentIndex;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = links.length - 1;
      if (event.key === 'ArrowDown') nextIndex = currentIndex < links.length - 1 ? currentIndex + 1 : 0;
      if (event.key === 'ArrowUp') nextIndex = currentIndex > 0 ? currentIndex - 1 : links.length - 1;
      links[nextIndex]?.focus();
    }

    close() {
      this.results.innerHTML = '';
      this.results.hidden = true;
      this.input?.setAttribute('aria-expanded', 'false');
      if (this.clearButton) this.clearButton.hidden = true;
    }
  }
  customElements.define('predictive-search', PredictiveSearch);

  const showToast = (message, type = 'success') => {
    const region = document.querySelector('[data-toast-region]');
    if (!region) return;
    const toast = document.createElement('div');
    toast.className = `toast${type === 'error' ? ' toast--error' : ''}`;
    toast.textContent = message;
    region.append(toast);
    window.setTimeout(() => toast.remove(), 4200);
  };

  const updateCartCount = (count) => {
    document.querySelectorAll(SELECTORS.cartCount).forEach((element) => { element.textContent = count; });
  };

  document.addEventListener('click', (event) => {
    const swatch = event.target.closest('[data-card-variant]');
    if (!swatch) return;
    const card = swatch.closest('[data-product-card]');
    if (!card) return;

    card.querySelectorAll('[data-card-variant]').forEach((button) => button.setAttribute('aria-pressed', String(button === swatch)));
    const colorLabel = card.querySelector('[data-card-color-label]');
    if (colorLabel) colorLabel.textContent = swatch.dataset.colorName || '';

    const variantId = swatch.dataset.variantId;
    if (!variantId) return;

    const variantInput = card.querySelector('[data-card-variant-input]');
    if (variantInput) variantInput.value = variantId;

    const available = swatch.dataset.variantAvailable === 'true';
    const quickAdd = card.querySelector('[data-card-quick-add]');
    const quickAddText = card.querySelector('[data-card-quick-add-text]');
    if (quickAdd) {
      quickAdd.disabled = !available;
      quickAdd.setAttribute('aria-disabled', String(!available));
    }
    if (quickAddText) quickAddText.textContent = available ? 'Quick add' : window.themeStrings.soldOut;
    card.classList.toggle('product-card--unavailable', !available);

    if (swatch.dataset.variantPrice) {
      const currentPrice = card.querySelector('[data-card-price] .price__current');
      if (currentPrice) currentPrice.textContent = formatMoney(swatch.dataset.variantPrice);
      const comparePrice = card.querySelector('[data-card-price] .price__compare');
      if (comparePrice) {
        comparePrice.textContent = swatch.dataset.variantComparePrice ? formatMoney(swatch.dataset.variantComparePrice) : '';
        comparePrice.hidden = !swatch.dataset.variantComparePrice;
      }
    }

    if (swatch.dataset.variantUrl) {
      card.querySelectorAll('[data-card-link]').forEach((link) => { link.href = swatch.dataset.variantUrl; });
    }

    if (swatch.dataset.imageSrc) {
      const image = card.querySelector('.product-card__image');
      if (image) {
        image.src = swatch.dataset.imageSrc;
        image.removeAttribute('srcset');
      }
    }

    card.dispatchEvent(new CustomEvent('card:variant-change', {
      bubbles: true,
      detail: { id: variantId, color: swatch.dataset.colorName, available }
    }));
  });

  const getCart = async () => {
    const response = await fetch(window.themeRoutes.cart, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`Cart request failed: ${response.status}`);
    return response.json();
  };

  const refreshCartDrawer = async ({ open = false } = {}) => {
    const [cart, sectionResponse] = await Promise.all([
      getCart(),
      fetch(`${window.location.pathname}?section_id=cart-drawer`)
    ]);
    updateCartCount(cart.item_count);
    if (!sectionResponse.ok) throw new Error(`Cart section request failed: ${sectionResponse.status}`);
    const sectionText = await sectionResponse.text();
    const parsed = new DOMParser().parseFromString(sectionText, 'text/html');
    const freshDrawer = parsed.querySelector('[data-cart-drawer]');
    const currentDrawer = document.querySelector(SELECTORS.cartDrawer);
    if (freshDrawer && currentDrawer) currentDrawer.replaceWith(freshDrawer);
    if (open) openDrawer(document.querySelector(SELECTORS.cartDrawer));
    return cart;
  };

  document.addEventListener('submit', async (event) => {
    const form = event.target.closest('[data-ajax-cart-form]');
    if (!form) return;
    event.preventDefault();
    const submitButton = form.querySelector('[type="submit"]');
    submitButton?.classList.add('is-loading');
    submitButton?.setAttribute('aria-disabled', 'true');
    try {
      const response = await fetch(window.themeRoutes.cartAdd, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form)
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.description || payload.message || window.themeStrings.error);
      await refreshCartDrawer({ open: true });
      const feedback = form.querySelector('[data-product-feedback]');
      if (feedback) {
        feedback.textContent = `${payload.product_title || 'Item'} added to your bag.`;
        feedback.classList.remove('is-error');
      }
      showToast(`${payload.product_title || 'Item'} added to your bag.`);
    } catch (error) {
      const feedback = form.querySelector('[data-product-feedback]');
      if (feedback) {
        feedback.textContent = error.message;
        feedback.classList.add('is-error');
      }
      showToast(error.message || window.themeStrings.error, 'error');
    } finally {
      submitButton?.classList.remove('is-loading');
      submitButton?.removeAttribute('aria-disabled');
    }
  });

  const changeCartLine = async (key, quantity) => {
    const drawer = document.querySelector(SELECTORS.cartDrawer);
    drawer?.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(window.themeRoutes.cartChange, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ id: key, quantity: Number(quantity) })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.description || payload.message || window.themeStrings.error);
      await refreshCartDrawer({ open: true });
    } catch (error) {
      showToast(error.message || window.themeStrings.error, 'error');
      drawer?.removeAttribute('aria-busy');
    }
  };

  document.addEventListener('change', (event) => {
    const cartInput = event.target.closest(`${SELECTORS.cartDrawer} [data-line-key]`);
    if (cartInput?.matches('input')) changeCartLine(cartInput.dataset.lineKey, cartInput.value);
  });

  document.addEventListener('click', (event) => {
    const remove = event.target.closest('[data-cart-remove]');
    if (remove) changeCartLine(remove.dataset.lineKey, 0);
  });

  const activateGalleryMedia = (section, mediaId) => {
    if (!mediaId) return;
    const media = section.querySelector(`[data-media-id="${mediaId}"]`);
    if (!media) return;
    section.querySelectorAll('[data-media-id]').forEach((item) => {
      const active = item === media;
      item.hidden = !active;
      item.classList.toggle('is-active', active);
    });
    section.querySelectorAll('[data-media-target]').forEach((thumb, index) => {
      const active = thumb.dataset.mediaTarget === String(mediaId);
      thumb.classList.toggle('is-active', active);
      thumb.setAttribute('aria-pressed', String(active));
      if (active) {
        const counter = section.querySelector('[data-gallery-index]');
        if (counter) counter.textContent = index + 1;
      }
    });
  };

  document.addEventListener('click', (event) => {
    const thumb = event.target.closest('[data-media-target]');
    if (thumb) activateGalleryMedia(thumb.closest('[data-product-section]'), thumb.dataset.mediaTarget);
  });

  document.addEventListener('click', (event) => {
    const zoomButton = event.target.closest('[data-gallery-zoom]');
    if (zoomButton) {
      const section = zoomButton.closest('[data-product-section]');
      const activeImage = section?.querySelector('.product-gallery__media:not([hidden]) img');
      const dialog = section?.querySelector('[data-product-zoom]');
      const zoomImage = dialog?.querySelector('[data-product-zoom-image]');
      if (!activeImage || !dialog || !zoomImage) return;
      zoomImage.src = activeImage.currentSrc || activeImage.src;
      zoomImage.alt = activeImage.alt || '';
      const caption = dialog.querySelector('[data-product-zoom-caption]');
      if (caption) caption.textContent = activeImage.alt || '';
      dialog.showModal();
      return;
    }

    const closeButton = event.target.closest('[data-product-zoom-close]');
    if (closeButton) closeButton.closest('dialog')?.close();
    if (event.target.matches?.('[data-product-zoom]')) event.target.close();
  });

  document.querySelectorAll('[data-product-section]').forEach((section) => {
    const dataNode = section.querySelector('[data-product-variants]');
    if (!dataNode) return;
    let variants = [];
    try { variants = JSON.parse(dataNode.textContent); } catch (_error) { return; }
    const radios = section.querySelectorAll('[data-option-value]');
    const select = section.querySelector('[data-variant-select]');
    const button = section.querySelector('[data-add-to-cart]');
    const buttonText = section.querySelector('[data-add-to-cart-text]');

    const updateVariant = () => {
      const values = Array.from(section.querySelectorAll('.variant-fieldset')).map((fieldset) => fieldset.querySelector('[data-option-value]:checked')?.value);
      const variant = variants.find((item) => item.options.every((option, index) => option === values[index]));
      section.querySelectorAll('[data-selected-option]').forEach((element, index) => { element.textContent = values[index] || ''; });
      if (!variant) {
        if (button) {
          button.disabled = true;
          button.setAttribute('aria-disabled', 'true');
        }
        if (buttonText) buttonText.textContent = window.themeStrings.unavailable;
        const mobileButton = section.querySelector('[data-mobile-add-to-cart]');
        if (mobileButton) mobileButton.disabled = true;
        return;
      }
      select.value = variant.id;
      const price = section.querySelector('[data-product-price]');
      if (price) price.textContent = formatMoney(variant.price);
      const compare = section.querySelector('[data-product-compare-price]');
      if (compare) compare.textContent = variant.compare_at_price ? formatMoney(variant.compare_at_price) : '';
      const sku = section.querySelector('[data-product-sku]');
      if (sku) sku.textContent = variant.sku || '';
      const availability = section.querySelector('[data-availability]');
      const availabilityText = section.querySelector('[data-availability-text]');
      availability?.classList.toggle('availability--unavailable', !variant.available);
      if (availabilityText) availabilityText.textContent = variant.available ? 'In stock — dispatches in 1–2 business days' : 'Currently unavailable';
      if (button) {
        button.disabled = !variant.available;
        button.setAttribute('aria-disabled', String(!variant.available));
      }
      if (buttonText) buttonText.textContent = variant.available ? window.themeStrings.addToCart : window.themeStrings.soldOut;
      const mobilePrice = section.querySelector('[data-mobile-product-price]');
      if (mobilePrice) mobilePrice.textContent = formatMoney(variant.price);
      const mobileButton = section.querySelector('[data-mobile-add-to-cart]');
      const mobileButtonText = section.querySelector('[data-mobile-add-to-cart-text]');
      if (mobileButton) mobileButton.disabled = !variant.available;
      if (mobileButtonText) mobileButtonText.textContent = variant.available ? 'Add to bag' : window.themeStrings.soldOut;
      if (variant.featured_media?.id) activateGalleryMedia(section, variant.featured_media.id);
      const url = new URL(window.location.href);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url);
      section.dispatchEvent(new CustomEvent('product:variant-change', { bubbles: true, detail: { variant } }));
    };
    radios.forEach((radio) => radio.addEventListener('change', updateVariant));
    updateVariant();
  });

  const filterPanel = () => document.querySelector('[data-filter-panel]');
  const closeFilterPanel = () => {
    const panel = filterPanel();
    const backdrop = document.querySelector('[data-filter-close].collection-tools__backdrop');
    panel?.classList.remove('is-open');
    document.querySelector('[data-filter-toggle]')?.setAttribute('aria-expanded', 'false');
    if (backdrop) backdrop.hidden = true;
    document.body.classList.remove('drawer-open');
  };
  document.addEventListener('click', (event) => {
    if (event.target.closest('[data-filter-toggle]')) {
      const panel = filterPanel();
      const open = !panel?.classList.contains('is-open');
      panel?.classList.toggle('is-open', open);
      event.target.closest('[data-filter-toggle]').setAttribute('aria-expanded', String(open));
      const backdrop = document.querySelector('[data-filter-close].collection-tools__backdrop');
      if (backdrop) backdrop.hidden = !open;
      document.body.classList.toggle('drawer-open', open);
    }
    if (event.target.closest('[data-filter-close]')) closeFilterPanel();
  });
  document.querySelectorAll('[data-sort-select]').forEach((select) => select.addEventListener('change', () => select.form?.submit()));
  document.querySelectorAll('[data-filter-panel] input[type="checkbox"]').forEach((input) => input.addEventListener('change', () => {
    const form = input.closest('form');
    form?.classList.add('is-updating');
    form?.requestSubmit();
  }));
  document.querySelectorAll('.price-filter input').forEach((input) => input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const form = input.closest('form');
    form?.classList.add('is-updating');
    form?.requestSubmit();
  }));

  document.querySelectorAll('product-recommendations').forEach((element) => {
    const observer = new IntersectionObserver(async (entries) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      try {
        const response = await fetch(element.dataset.url);
        if (!response.ok) return;
        const text = await response.text();
        const parsed = new DOMParser().parseFromString(text, 'text/html');
        const fresh = parsed.querySelector('product-recommendations');
        if (fresh?.innerHTML.trim()) element.innerHTML = fresh.innerHTML;
      } catch (_error) {
        // Recommendations are supplementary; leave the section empty on failure.
      }
    }, { rootMargin: '0px 0px 300px 0px' });
    observer.observe(element);
  });
})();
