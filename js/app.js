import {
  BRAND_INFO,
  HERO_SLIDES,
  CATEGORIES,
  ROSE_HEIGHTS,
  ATELIER_SHADES,
  ATELIER_LENGTHS,
  ATELIER_WRAPS,
  ATELIER_RIBBONS,
  I18N
} from './data.js';
import { store } from './store.js';
import { renderServicesTab } from './services.js';
import { renderCartDrawer } from './cart.js';
import { renderAdminTab } from './admin.js';

const SIZE_MULTIPLIERS = { S: 0.8, M: 1, L: 1.35 };

const uiState = {
  heroSlide: 0,
  category: 'all',
  roseHeight: 'all',
  search: '',
  sort: 'featured',
  selectedSizes: {},
  atelier: {
    stems: 15,
    shadeId: 'ivory',
    lengthId: '70',
    wrapId: 'linen',
    ribbonId: 'forest'
  },
  activeServicesTab: 'quiz',
  activeAdminTab: 'overview',
  paymentTimerId: null
};

const helpers = {
  formatPrice(num) {
    return `${Number(num).toLocaleString('ru-RU')} сом`;
  },
  showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  },
  applyLanguage() {
    const dict = I18N[store.state.lang] || I18N.ru;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) el.textContent = dict[key];
    });
  },
  addProductToCart(productId, size = 'M') {
    const product = store.state.products.find((p) => p.id === productId);
    if (!product) return;
    const mult = SIZE_MULTIPLIERS[size] || 1;
    const finalPrice = Math.round((product.price * mult) / 50) * 50;
    this.addCustomToCart({
      id: `${product.id}-${size}`,
      title: product.title,
      price: finalPrice,
      size,
      image: product.image
    });
  },
  addCustomToCart(item) {
    const existing = store.state.cart.find((c) => c.id === item.id && c.size === item.size);
    if (existing) {
      existing.qty += 1;
    } else {
      store.state.cart.push({ ...item, qty: 1 });
    }
    store.save();
    updateHeaderBadges();
    this.showToast(`«${item.title}» добавлен в корзину`);
  },
  closeAllDrawers() {
    document.getElementById('global-backdrop')?.classList.remove('open');
    document.getElementById('services-drawer')?.classList.remove('open');
    document.getElementById('cart-drawer')?.classList.remove('open');
    document.getElementById('center-modal')?.classList.remove('open');
    if (uiState.paymentTimerId) {
      clearInterval(uiState.paymentTimerId);
      uiState.paymentTimerId = null;
    }
  },
  openPaymentReservationModal(order, earnedPoints) {
    const modal = document.getElementById('center-modal');
    const title = document.getElementById('center-modal-title');
    const body = document.getElementById('center-modal-body');
    const backdrop = document.getElementById('global-backdrop');
    if (!modal || !title || !body || !backdrop) return;

    title.textContent = `Бронь слота · Заказ ${order.id}`;
    let secondsLeft = 15 * 60;

    body.innerHTML = `
      <div style="background:var(--surface);border:1px solid var(--line);padding:16px;margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:13px;color:var(--ink-muted);">Слот доставки: <strong>${order.slot}</strong></span>
          <span id="payment-countdown" style="font-family:var(--serif);font-size:22px;color:var(--accent);">15:00</span>
        </div>
        <div style="font-size:12px;color:var(--ink-light);margin-top:6px;">
          Демо-экран оплаты (${order.payment}). Заказ уже сохранён в админ-панели и трекере.
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:center;margin-bottom:18px;">
        <div style="border:1px solid var(--line);padding:20px;text-align:center;background:#fff;">
          <svg width="110" height="110" viewBox="0 0 110 110" aria-label="Демо QR-код оплаты">
            <rect width="110" height="110" fill="#FAF8F3" />
            <rect x="10" y="10" width="28" height="28" fill="#1E2A24" />
            <rect x="16" y="16" width="16" height="16" fill="#FAF8F3" />
            <rect x="20" y="20" width="8" height="8" fill="#1E2A24" />
            <rect x="72" y="10" width="28" height="28" fill="#1E2A24" />
            <rect x="78" y="16" width="16" height="16" fill="#FAF8F3" />
            <rect x="82" y="20" width="8" height="8" fill="#1E2A24" />
            <rect x="10" y="72" width="28" height="28" fill="#1E2A24" />
            <rect x="16" y="78" width="16" height="16" fill="#FAF8F3" />
            <rect x="20" y="82" width="8" height="8" fill="#1E2A24" />
            <rect x="46" y="46" width="18" height="18" fill="#1E2A24" />
            <rect x="72" y="50" width="12" height="12" fill="#1E2A24" />
            <rect x="50" y="76" width="14" height="14" fill="#1E2A24" />
            <rect x="78" y="78" width="20" height="20" fill="#1E2A24" />
          </svg>
          <div style="font-size:11px;color:var(--ink-muted);margin-top:8px;">QR-макет · ${order.payment}</div>
        </div>
        <div style="font-size:13px;display:flex;flex-direction:column;gap:8px;">
          <div><strong>Сумма к оплате:</strong> ${this.formatPrice(order.total)}</div>
          <div><strong>Начислено баллов:</strong> +${earnedPoints} сом в Pandora Club</div>
          <div><strong>Бонус:</strong> Фирменный шоколад в подарок</div>
          <div><strong>Фотоотчёт:</strong> Появится в «Трекере заказа» по номеру <strong>${order.id}</strong></div>
        </div>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" class="btn-primary" id="go-tracker-after-order" style="flex:1;">Открыть в трекере заказа</button>
        <button type="button" class="btn-secondary" id="close-payment-modal">Закрыть</button>
      </div>
    `;

    backdrop.classList.add('open');
    modal.classList.add('open');

    uiState.paymentTimerId = setInterval(() => {
      secondsLeft = Math.max(0, secondsLeft - 1);
      const m = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
      const s = String(secondsLeft % 60).padStart(2, '0');
      const el = document.getElementById('payment-countdown');
      if (el) el.textContent = `${m}:${s}`;
    }, 1000);

    document.getElementById('go-tracker-after-order').addEventListener('click', () => {
      this.closeAllDrawers();
      openServicesDrawer('tracker');
    });
    document.getElementById('close-payment-modal').addEventListener('click', () => this.closeAllDrawers());
  }
};

function updateHeaderBadges() {
  const cartTotalQty = store.state.cart.reduce((sum, i) => sum + i.qty, 0);
  const cartBadge = document.getElementById('cart-count');
  const favBadge = document.getElementById('fav-count');
  if (cartBadge) cartBadge.textContent = String(cartTotalQty);
  if (favBadge) favBadge.textContent = String(store.state.favorites.length);
}

function renderHeroSlide(idx) {
  uiState.heroSlide = idx;
  const slide = HERO_SLIDES[idx];
  if (!slide) return;

  document.getElementById('hero-title').textContent = slide.title;
  document.getElementById('hero-subtitle').textContent = slide.subtitle;
  document.getElementById('hero-image').src = slide.image;

  document.getElementById('bod-eyebrow').textContent = slide.bouquetOfDay.label;
  document.getElementById('bod-title').textContent = slide.bouquetOfDay.title;
  document.getElementById('bod-meta').textContent = slide.bouquetOfDay.meta;
  document.getElementById('bod-price').innerHTML = `${helpers.formatPrice(slide.bouquetOfDay.price)} <small style="color:var(--ink-light);font-weight:400">(демо)</small>`;

  document.querySelectorAll('.slide-dot-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i === idx);
  });
}

function renderCatalogControls() {
  const tabsEl = document.getElementById('category-tabs');
  if (tabsEl) {
    tabsEl.innerHTML = CATEGORIES.map((c) => `
      <button type="button" class="cat-tab ${uiState.category === c.id ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>
    `).join('');

    tabsEl.querySelectorAll('.cat-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.category = btn.dataset.cat;
        renderCatalogControls();
        renderCatalogGrid();
      });
    });
  }

  const heightEl = document.getElementById('rose-height-filter');
  if (heightEl) {
    heightEl.innerHTML = `<span class="height-label">Высота роз:</span>` + ROSE_HEIGHTS.map((h) => `
      <button type="button" class="height-pill ${uiState.roseHeight === h ? 'active' : ''}" data-h="${h}">
        ${h === 'all' ? 'Все' : `${h} см`}
      </button>
    `).join('');

    heightEl.querySelectorAll('.height-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.roseHeight = btn.dataset.h;
        if (uiState.roseHeight !== 'all' && uiState.category !== 'roses' && uiState.category !== '101') {
          uiState.category = 'all';
        }
        renderCatalogControls();
        renderCatalogGrid();
      });
    });
  }
}

function renderCatalogGrid() {
  const grid = document.getElementById('catalog-grid');
  if (!grid) return;

  let list = [...store.state.products];

  if (uiState.category !== 'all') {
    list = list.filter((p) => p.category === uiState.category);
  }
  if (uiState.roseHeight !== 'all') {
    list = list.filter((p) => p.roseHeight === uiState.roseHeight);
  }
  if (uiState.search.trim()) {
    const q = uiState.search.trim().toLowerCase();
    list = list.filter((p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }
  if (uiState.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  if (uiState.sort === 'price-desc') list.sort((a, b) => b.price - a.price);

  if (list.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1;color:var(--ink-muted);padding:24px 0;">По выбранным параметрам букетов не найдено. Попробуйте сбросить фильтр высоты или категорию.</p>`;
    return;
  }

  grid.innerHTML = list.map((p) => {
    const size = uiState.selectedSizes[p.id] || 'M';
    const mult = SIZE_MULTIPLIERS[size] || 1;
    const price = Math.round((p.price * mult) / 50) * 50;
    const isFav = store.state.favorites.includes(p.id);

    return `
      <article class="product-card">
        <div class="product-media">
          <img src="${p.image}" alt="${p.title}" class="open-product-detail" data-id="${p.id}" loading="lazy" />
          <span class="product-badge-demo">Демо-фото${p.roseHeight ? ` · ${p.roseHeight} см` : ''}</span>
          <button type="button" class="product-wish-btn ${isFav ? 'active' : ''}" data-id="${p.id}" aria-label="В избранное">
            ${isFav ? '♥' : '♡'}
          </button>
        </div>
        <div class="product-choco-note">+ фирменный шоколад в подарок</div>
        <h3 class="product-title open-product-detail" data-id="${p.id}">${p.title}</h3>
        <p class="product-desc">${p.description}</p>
        <div class="product-sizes">
          ${['S', 'M', 'L'].map((s) => `
            <button type="button" class="size-btn ${size === s ? 'active' : ''}" data-id="${p.id}" data-size="${s}">${s}</button>
          `).join('')}
        </div>
        <div class="product-footer">
          <div class="product-price-wrap">
            <span class="product-price">${helpers.formatPrice(price)}</span>
            <span class="product-price-hint">демо-ориентир</span>
          </div>
          <button type="button" class="add-cart-btn grid-add-btn" data-id="${p.id}">В корзину</button>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.selectedSizes[btn.dataset.id] = btn.dataset.size;
      renderCatalogGrid();
    });
  });

  grid.querySelectorAll('.product-wish-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const idx = store.state.favorites.indexOf(id);
      if (idx === -1) store.state.favorites.push(id);
      else store.state.favorites.splice(idx, 1);
      store.save();
      updateHeaderBadges();
      renderCatalogGrid();
    });
  });

  grid.querySelectorAll('.grid-add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const size = uiState.selectedSizes[btn.dataset.id] || 'M';
      helpers.addProductToCart(btn.dataset.id, size);
    });
  });

  grid.querySelectorAll('.open-product-detail').forEach((el) => {
    el.addEventListener('click', () => openProductModal(el.dataset.id));
  });
}

function openProductModal(productId) {
  const p = store.state.products.find((item) => item.id === productId);
  if (!p) return;
  const modal = document.getElementById('center-modal');
  const title = document.getElementById('center-modal-title');
  const body = document.getElementById('center-modal-body');
  const backdrop = document.getElementById('global-backdrop');

  const size = uiState.selectedSizes[p.id] || 'M';
  const price = Math.round((p.price * (SIZE_MULTIPLIERS[size] || 1)) / 50) * 50;

  title.textContent = p.title;
  body.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1.1fr;gap:24px;align-items:start;">
      <div style="position:relative;">
        <img src="${p.image}" alt="${p.title}" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:2px;" />
        <span class="demo-photo-tag">Демо-фото</span>
      </div>
      <div>
        <div style="font-size:12px;color:var(--gold);margin-bottom:8px;">+ Фирменный шоколад Pandora в подарок</div>
        <p style="font-size:14px;color:var(--ink-muted);margin-top:0;">${p.description}</p>
        ${p.roseHeight ? `<p style="font-size:13px;"><strong>Высота стебля:</strong> ${p.roseHeight} см</p>` : ''}
        <p style="font-size:13px;color:var(--ink-muted);">✓ Фотоотчёт готового букета перед выездом курьера<br>✓ Стойкость при базовом уходе — 9+ дней</p>
        <div style="font-family:var(--serif);font-size:30px;margin:16px 0;">${helpers.formatPrice(price)} <small style="font-size:12px;font-family:var(--sans);color:var(--ink-light);">(демо-ориентир, размер ${size})</small></div>
        <button type="button" class="btn-primary" id="modal-add-cart-btn" style="width:100%;">Добавить в корзину</button>
      </div>
    </div>
  `;

  backdrop.classList.add('open');
  modal.classList.add('open');

  document.getElementById('modal-add-cart-btn').addEventListener('click', () => {
    helpers.addProductToCart(p.id, size);
    helpers.closeAllDrawers();
  });
}

function openFavoritesModal() {
  const modal = document.getElementById('center-modal');
  const title = document.getElementById('center-modal-title');
  const body = document.getElementById('center-modal-body');
  const backdrop = document.getElementById('global-backdrop');

  const favProducts = store.state.products.filter((p) => store.state.favorites.includes(p.id));
  title.textContent = `Избранное (${favProducts.length})`;

  if (favProducts.length === 0) {
    body.innerHTML = `<p style="color:var(--ink-muted);">Вы пока не добавили букеты в избранное. Нажмите ♡ на любой карточке в галерее.</p>`;
  } else {
    body.innerHTML = favProducts.map((p) => `
      <div style="display:grid;grid-template-columns:64px 1fr auto;gap:14px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line);">
        <img src="${p.image}" alt="${p.title}" style="width:64px;height:80px;object-fit:cover;" />
        <div>
          <div class="serif" style="font-size:20px;">${p.title}</div>
          <div style="font-size:13px;color:var(--ink-muted);">${helpers.formatPrice(p.price)} (демо)</div>
        </div>
        <button type="button" class="btn-secondary fav-to-cart" data-id="${p.id}" style="padding:8px 14px;font-size:12px;">В корзину</button>
      </div>
    `).join('');

    body.querySelectorAll('.fav-to-cart').forEach((btn) => {
      btn.addEventListener('click', () => helpers.addProductToCart(btn.dataset.id, 'M'));
    });
  }

  backdrop.classList.add('open');
  modal.classList.add('open');
}

/* =========================================================
   HONEST ATELIER (#atelier)
   ========================================================= */
function renderAtelier() {
  const presets = [7, 11, 15, 19, 25, 35, 51, 101];
  const presetsEl = document.getElementById('atelier-stems-presets');
  const shadesEl = document.getElementById('atelier-shades-grid');
  const lengthsEl = document.getElementById('atelier-length-pills');
  const wrapsEl = document.getElementById('atelier-wrap-pills');
  const ribbonsEl = document.getElementById('atelier-ribbon-pills');

  if (!presetsEl) return;

  presetsEl.innerHTML = presets.map((n) => `
    <button type="button" class="choice-pill ${uiState.atelier.stems === n ? 'active' : ''}" data-stems="${n}">${n}</button>
  `).join('');
  presetsEl.querySelectorAll('.choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.atelier.stems = Number(btn.dataset.stems);
      document.getElementById('atelier-custom-stems').value = uiState.atelier.stems;
      renderAtelier();
    });
  });

  shadesEl.innerHTML = ATELIER_SHADES.map((sh) => `
    <button type="button" class="shade-swatch ${uiState.atelier.shadeId === sh.id ? 'active' : ''}" data-shade="${sh.id}">
      <span class="swatch-dot" style="background:${sh.hex};"></span>
      <span class="swatch-name">${sh.name}</span>
    </button>
  `).join('');
  shadesEl.querySelectorAll('.shade-swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.atelier.shadeId = btn.dataset.shade;
      renderAtelier();
    });
  });

  lengthsEl.innerHTML = ATELIER_LENGTHS.map((l) => `
    <button type="button" class="choice-pill ${uiState.atelier.lengthId === l.id ? 'active' : ''}" data-len="${l.id}">${l.label}</button>
  `).join('');
  lengthsEl.querySelectorAll('.choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.atelier.lengthId = btn.dataset.len;
      renderAtelier();
    });
  });

  wrapsEl.innerHTML = ATELIER_WRAPS.map((w) => `
    <button type="button" class="choice-pill ${uiState.atelier.wrapId === w.id ? 'active' : ''}" data-wrap="${w.id}">${w.label}</button>
  `).join('');
  wrapsEl.querySelectorAll('.choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.atelier.wrapId = btn.dataset.wrap;
      renderAtelier();
    });
  });

  ribbonsEl.innerHTML = ATELIER_RIBBONS.map((r) => `
    <button type="button" class="choice-pill ${uiState.atelier.ribbonId === r.id ? 'active' : ''}" data-rib="${r.id}">${r.label}</button>
  `).join('');
  ribbonsEl.querySelectorAll('.choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.atelier.ribbonId = btn.dataset.rib;
      renderAtelier();
    });
  });

  updateAtelierSummary();
}

function updateAtelierSummary() {
  const { stems, shadeId, lengthId, wrapId, ribbonId } = uiState.atelier;
  const shade = ATELIER_SHADES.find((s) => s.id === shadeId) || ATELIER_SHADES[0];
  const length = ATELIER_LENGTHS.find((l) => l.id === lengthId) || ATELIER_LENGTHS[2];
  const wrap = ATELIER_WRAPS.find((w) => w.id === wrapId) || ATELIER_WRAPS[0];
  const ribbon = ATELIER_RIBBONS.find((r) => r.id === ribbonId) || ATELIER_RIBBONS[0];

  const stemsCost = stems * length.pricePerStem;
  const total = stemsCost + wrap.price + ribbon.price;

  const dotsCount = Math.min(stems, 35);
  const canvas = document.getElementById('atelier-visual-canvas');
  if (canvas) {
    canvas.innerHTML = `
      <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:var(--ink-muted);">Палитра и масштаб композиции</div>
      <div class="atelier-palette-dots">
        ${Array.from({ length: dotsCount }).map(() => `<span class="atelier-stem-dot" style="background:${shade.hex};"></span>`).join('')}
      </div>
      <div class="serif" style="font-size:24px;">${stems} роз · ${shade.name} · ${length.label}</div>
      <div style="font-size:12px;color:var(--ink-muted);">${wrap.label} · ${ribbon.label}</div>
    `;
  }

  const formulaEl = document.getElementById('atelier-formula-list');
  if (formulaEl) {
    formulaEl.innerHTML = `
      <div class="formula-row"><span>Розы (${stems} шт × ${helpers.formatPrice(length.pricePerStem)})</span><strong>${helpers.formatPrice(stemsCost)}</strong></div>
      <div class="formula-row"><span>Упаковка (${wrap.label})</span><strong>${wrap.price === 0 ? 'Включено' : helpers.formatPrice(wrap.price)}</strong></div>
      <div class="formula-row"><span>Лента (${ribbon.label})</span><strong>${ribbon.price === 0 ? 'Включено' : helpers.formatPrice(ribbon.price)}</strong></div>
      <div class="formula-row"><span>Фирменный шоколад Pandora</span><strong style="color:var(--gold);">В подарок</strong></div>
    `;
  }

  const totalEl = document.getElementById('atelier-total-price');
  if (totalEl) totalEl.textContent = helpers.formatPrice(total);

  return { stems, shade, length, wrap, ribbon, total };
}

function renderBranches() {
  const grid = document.getElementById('branches-grid');
  if (!grid) return;
  grid.innerHTML = BRAND_INFO.branches.map((b) => `
    <article class="branch-card">
      <div class="branch-rating">${b.badge}</div>
      <h3 class="branch-title">${b.title}</h3>
      <p style="font-size:14px;color:var(--ink-muted);margin:0;">${b.details}</p>
      <div style="font-size:13px;"><strong>Режим работы:</strong> ${b.hours}</div>
      <div class="branch-links">
        <a href="${b.gisUrl}" target="_blank" rel="noopener" class="btn-secondary" style="padding:8px 14px;font-size:12px;">Открыть в 2ГИС</a>
        <a href="${b.yandexUrl}" target="_blank" rel="noopener" class="btn-secondary" style="padding:8px 14px;font-size:12px;">Яндекс Карты</a>
        <a href="${BRAND_INFO.whatsappLink}" target="_blank" rel="noopener" class="btn-secondary" style="padding:8px 14px;font-size:12px;">WhatsApp</a>
      </div>
    </article>
  `).join('');
}

function openServicesDrawer(tab = uiState.activeServicesTab) {
  uiState.activeServicesTab = tab;
  document.querySelectorAll('.srv-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.srv === tab);
  });
  renderServicesTab(tab, helpers);
  document.getElementById('global-backdrop')?.classList.add('open');
  document.getElementById('services-drawer')?.classList.add('open');
}

function openCartDrawer() {
  renderCartDrawer(helpers);
  document.getElementById('global-backdrop')?.classList.add('open');
  document.getElementById('cart-drawer')?.classList.add('open');
}

/* =========================================================
   ROUTING (/ vs /admin)
   ========================================================= */
function isAdminRoute() {
  return window.location.pathname.endsWith('/admin') || new URLSearchParams(window.location.search).get('view') === 'admin';
}

function syncRouteView() {
  const isAdmin = isAdminRoute();
  document.getElementById('storefront-view')?.classList.toggle('hidden', isAdmin);
  document.getElementById('admin-view')?.classList.toggle('hidden', !isAdmin);

  if (isAdmin) {
    renderAdminTab(uiState.activeAdminTab, helpers);
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else {
    renderCatalogControls();
    renderCatalogGrid();
  }
}

function navigateTo(path) {
  const base = window.location.pathname.replace(/\/admin$/, '/');
  const target = path === '/admin' ? `${base}?view=admin` : base;
  window.history.pushState({}, '', target);
  syncRouteView();
}

/* =========================================================
   INIT
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  helpers.applyLanguage();
  updateHeaderBadges();
  renderHeroSlide(0);
  renderCatalogControls();
  renderCatalogGrid();
  renderAtelier();
  renderBranches();

  // Hero dots
  document.querySelectorAll('.slide-dot-btn').forEach((btn) => {
    btn.addEventListener('click', () => renderHeroSlide(Number(btn.dataset.slide)));
  });

  // Bouquet of the Day quick add
  document.getElementById('bod-add-btn')?.addEventListener('click', () => {
    const slide = HERO_SLIDES[uiState.heroSlide];
    helpers.addProductToCart(slide.bouquetOfDay.productId, 'M');
  });

  // Search & Sort
  document.getElementById('catalog-search')?.addEventListener('input', (e) => {
    uiState.search = e.target.value;
    renderCatalogGrid();
  });
  document.getElementById('catalog-sort')?.addEventListener('change', (e) => {
    uiState.sort = e.target.value;
    renderCatalogGrid();
  });

  // Atelier custom stems & add button
  document.getElementById('atelier-custom-stems')?.addEventListener('input', (e) => {
    const val = Math.max(3, Math.min(301, Number(e.target.value) || 3));
    uiState.atelier.stems = val;
    renderAtelier();
  });
  document.getElementById('atelier-add-btn')?.addEventListener('click', () => {
    const summary = updateAtelierSummary();
    helpers.addCustomToCart({
      id: `atelier-${summary.stems}-${summary.shade.id}-${summary.length.id}-${summary.wrap.id}`,
      title: `Ателье: ${summary.stems} роз (${summary.shade.name}, ${summary.length.label})`,
      price: summary.total,
      size: summary.wrap.label,
      image: './assets/images/hero-roses-100cm-v2.jpg'
    });
  });

  // Drawers & Modals
  document.getElementById('open-services-btn')?.addEventListener('click', () => openServicesDrawer());
  document.getElementById('mobile-open-services')?.addEventListener('click', () => {
    document.getElementById('mobile-nav-panel')?.classList.add('hidden');
    openServicesDrawer();
  });
  document.getElementById('close-services-btn')?.addEventListener('click', () => helpers.closeAllDrawers());

  document.getElementById('open-cart-btn')?.addEventListener('click', () => openCartDrawer());
  document.getElementById('close-cart-btn')?.addEventListener('click', () => helpers.closeAllDrawers());

  document.getElementById('open-favorites-btn')?.addEventListener('click', () => openFavoritesModal());
  document.getElementById('close-modal-btn')?.addEventListener('click', () => helpers.closeAllDrawers());
  document.getElementById('global-backdrop')?.addEventListener('click', () => helpers.closeAllDrawers());

  document.querySelectorAll('.srv-tab').forEach((btn) => {
    btn.addEventListener('click', () => openServicesDrawer(btn.dataset.srv));
  });

  // Mobile Menu
  document.getElementById('mobile-menu-toggle')?.addEventListener('click', () => {
    document.getElementById('mobile-nav-panel')?.classList.toggle('hidden');
  });
  document.querySelectorAll('.mobile-nav-item').forEach((a) => {
    a.addEventListener('click', () => {
      document.getElementById('mobile-nav-panel')?.classList.add('hidden');
    });
  });

  // Admin navigation
  const bindAdminLink = (id) => {
    document.getElementById(id)?.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('mobile-nav-panel')?.classList.add('hidden');
      navigateTo('/admin');
    });
  };
  bindAdminLink('toggle-admin-btn');
  bindAdminLink('mobile-open-admin');
  bindAdminLink('footer-admin-link');

  document.getElementById('brand-home-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo('/');
  });
  document.getElementById('admin-back-store-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo('/');
  });

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      if (isAdminRoute()) {
        e.preventDefault();
        navigateTo('/');
        setTimeout(() => {
          document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      }
    });
  });

  document.querySelectorAll('.admin-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.activeAdminTab = btn.dataset.adminTab;
      document.querySelectorAll('.admin-tab').forEach((b) => b.classList.toggle('active', b === btn));
      renderAdminTab(uiState.activeAdminTab, helpers);
    });
  });

  document.getElementById('admin-reset-demo-btn')?.addEventListener('click', () => {
    store.resetDemo();
    updateHeaderBadges();
    renderAdminTab(uiState.activeAdminTab, helpers);
    helpers.showToast('Демо-данные восстановлены');
  });

  window.addEventListener('popstate', () => syncRouteView());
  store.subscribe(() => updateHeaderBadges());

  syncRouteView();
});
