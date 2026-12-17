import { store } from './store.js';
import { BRAND_INFO, UPSELL_ITEMS } from './data.js';
import { getLoyaltyTier } from './services.js';

export function computeCartTotals() {
  const { cart, appliedPromo, loyalty } = store.state;
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const has101 = cart.some((item) => item.title.includes('101'));
  const freeDelivery = has101 || subtotal >= BRAND_INFO.freeDeliveryThreshold;
  const deliveryFee = cart.length === 0 ? 0 : freeDelivery ? 0 : 350;

  let discount = 0;
  if (appliedPromo) {
    const promo = store.state.promos.find((p) => p.code === appliedPromo && p.active);
    if (promo) discount += Math.round(subtotal * (promo.discountPct / 100));
  }

  let pointsUsed = 0;
  if (loyalty.usePoints && subtotal > 0) {
    pointsUsed = Math.min(loyalty.points, Math.round(subtotal * 0.25));
  }

  const total = Math.max(0, subtotal - discount - pointsUsed + deliveryFee);
  return { subtotal, deliveryFee, freeDelivery, discount, pointsUsed, total };
}

export function renderCartDrawer(helpers) {
  const body = document.getElementById('cart-drawer-body');
  const footer = document.getElementById('cart-drawer-footer');
  if (!body || !footer) return;

  const { cart, slots, appliedPromo, loyalty } = store.state;
  const totals = computeCartTotals();
  const threshold = BRAND_INFO.freeDeliveryThreshold;
  const progressPct = Math.min(100, Math.round((totals.subtotal / threshold) * 100));
  const remaining = Math.max(0, threshold - totals.subtotal);

  if (cart.length === 0) {
    body.innerHTML = `
      <div style="text-align:center;padding:48px 16px;">
        <div class="serif" style="font-size:26px;margin-bottom:8px;">Корзина пока пуста</div>
        <p style="font-size:13px;color:var(--ink-muted);margin-bottom:20px;">Выберите букет из коллекции или соберите свой в «Ателье букета». К каждому заказу дарим фирменный шоколад.</p>
        <button type="button" class="btn-primary" id="cart-go-catalog">Смотреть коллекцию</button>
      </div>
    `;
    footer.innerHTML = '';
    document.getElementById('cart-go-catalog').addEventListener('click', () => {
      helpers.closeAllDrawers();
      document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
    });
    return;
  }

  body.innerHTML = `
    <div class="free-ship-bar">
      ${totals.freeDelivery
        ? `<strong>✓ Бесплатная доставка по Бишкеку активирована</strong>`
        : `До бесплатной доставки осталось <strong>${helpers.formatPrice(remaining)}</strong>`}
      <div class="progress-track"><div class="progress-fill" style="width:${totals.freeDelivery ? 100 : progressPct}%"></div></div>
    </div>

    <div style="font-size:12px;color:var(--gold);margin-bottom:10px;">
      ✓ Фирменный шоколад Pandora будет добавлен к заказу бесплатно
    </div>

    <div id="cart-items-list">
      ${cart.map((item, idx) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.title}" />
          <div>
            <div class="serif" style="font-size:19px;line-height:1.2;">${item.title}</div>
            <div style="font-size:12px;color:var(--ink-muted);margin:3px 0 8px;">Размер: ${item.size}</div>
            <div class="qty-box">
              <button type="button" class="cart-qty-dec" data-idx="${idx}">−</button>
              <span>${item.qty}</span>
              <button type="button" class="cart-qty-inc" data-idx="${idx}">+</button>
            </div>
          </div>
          <div style="text-align:right;display:flex;flex-direction:column;justify-content:space-between;">
            <strong style="font-size:14px;">${helpers.formatPrice(item.price * item.qty)}</strong>
            <button type="button" class="cart-remove-btn" data-idx="${idx}" style="font-size:11px;color:var(--ink-light);">Удалить</button>
          </div>
        </div>
      `).join('')}
    </div>

    <div style="margin-top:18px;">
      <div class="form-label">Дополнить в 1 клик</div>
      <div class="upsell-grid">
        ${UPSELL_ITEMS.map((u) => `
          <div class="upsell-card">
            <div style="font-weight:500;">${u.title}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;">
              <span>${helpers.formatPrice(u.price)}</span>
              <button type="button" class="add-cart-btn upsell-add-btn" data-id="${u.id}" style="padding:4px 8px;font-size:11px;">+ Добавить</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--line);">
      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <input type="text" id="promo-code-input" class="text-input" placeholder="Промокод (напр. PANDORA10)" value="${appliedPromo || ''}" style="flex:1;" />
        <button type="button" class="btn-secondary" id="apply-promo-btn" style="padding:9px 14px;">Применить</button>
      </div>
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
        <input type="checkbox" id="cart-use-points" ${loyalty.usePoints ? 'checked' : ''} />
        Списать баллы Pandora Club (доступно ${loyalty.points} сом)
      </label>
    </div>

    <form id="checkout-form" style="margin-top:22px;padding-top:18px;border-top:1px solid var(--line);">
      <h3 class="serif" style="font-size:22px;margin:0 0 12px;">Оформление доставки</h3>
      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">Ваше имя (Покупатель) *</label>
          <input type="text" id="co-buyer-name" class="text-input" required placeholder="Айгерим" />
        </div>
        <div class="form-group">
          <label class="form-label">Ваш телефон *</label>
          <input type="tel" id="co-buyer-phone" class="text-input" required placeholder="+996 ..." />
        </div>
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">Имя получателя *</label>
          <input type="text" id="co-rec-name" class="text-input" required placeholder="Мадина" />
        </div>
        <div class="form-group">
          <label class="form-label">Телефон получателя</label>
          <input type="tel" id="co-rec-phone" class="text-input" placeholder="+996 ..." />
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Адрес в Бишкеке или самовывоз *</label>
        <input type="text" id="co-address" class="text-input" required placeholder="Улица, дом, кв / или БЦ Sphera" />
      </div>

      <div class="form-group">
        <label class="form-label">Слот доставки (09:00 – 24:00)</label>
        <select id="co-slot" class="select-input">
          ${slots.map((s) => {
            const left = Math.max(0, s.limit - s.booked);
            return `<option value="${s.label}" ${left === 0 ? 'disabled' : ''}>${s.label} (${left > 0 ? `свободно ${left}` : 'заполнено'})</option>`;
          }).join('')}
        </select>
      </div>

      <label style="display:flex;align-items:flex-start;gap:8px;font-size:13px;margin-bottom:14px;cursor:pointer;">
        <input type="checkbox" id="co-surprise" style="margin-top:3px;" />
        <span>Сюрприз: не раскрывать отправителя и не звонить заранее</span>
      </label>

      <div class="form-group">
        <label class="form-label">Способ оплаты</label>
        <select id="co-payment" class="select-input">
          <option value="MBANK">MBANK (мгновенно по QR / номеру)</option>
          <option value="Optima Bank">Optima Bank</option>
          <option value="Элсом">Элсом</option>
          <option value="QR-макет (любой банк КР)">QR-макет (любой банк КР)</option>
          <option value="Visa / Mastercard / Apple Pay">Карта Visa / Mastercard / Apple Pay</option>
          <option value="Наличные курьеру">Наличные курьеру</option>
        </select>
      </div>
    </form>
  `;

  footer.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:4px;font-size:13px;margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;"><span>Букеты:</span><span>${helpers.formatPrice(totals.subtotal)}</span></div>
      ${totals.discount > 0 ? `<div style="display:flex;justify-content:space-between;color:var(--success);"><span>Скидка по промокоду:</span><span>−${helpers.formatPrice(totals.discount)}</span></div>` : ''}
      ${totals.pointsUsed > 0 ? `<div style="display:flex;justify-content:space-between;color:var(--success);"><span>Списано баллов:</span><span>−${helpers.formatPrice(totals.pointsUsed)}</span></div>` : ''}
      <div style="display:flex;justify-content:space-between;"><span>Доставка:</span><span>${totals.deliveryFee === 0 ? 'Бесплатно' : helpers.formatPrice(totals.deliveryFee)}</span></div>
      <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:500;padding-top:6px;border-top:1px solid var(--line);">
        <span>Итого (демо):</span><span>${helpers.formatPrice(totals.total)}</span>
      </div>
    </div>
    <button type="submit" form="checkout-form" class="btn-primary" style="width:100%;">Оформить и забронировать слот</button>
  `;

  body.querySelectorAll('.cart-qty-inc').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      store.state.cart[idx].qty += 1;
      store.save();
      renderCartDrawer(helpers);
    });
  });

  body.querySelectorAll('.cart-qty-dec').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      if (store.state.cart[idx].qty > 1) {
        store.state.cart[idx].qty -= 1;
      } else {
        store.state.cart.splice(idx, 1);
      }
      store.save();
      renderCartDrawer(helpers);
    });
  });

  body.querySelectorAll('.cart-remove-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.state.cart.splice(Number(btn.dataset.idx), 1);
      store.save();
      renderCartDrawer(helpers);
    });
  });

  body.querySelectorAll('.upsell-add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = UPSELL_ITEMS.find((u) => u.id === btn.dataset.id);
      if (!item) return;
      helpers.addCustomToCart({ ...item, size: 'Дополнение' });
      renderCartDrawer(helpers);
    });
  });

  document.getElementById('apply-promo-btn').addEventListener('click', () => {
    const code = document.getElementById('promo-code-input').value.trim().toUpperCase();
    const found = store.state.promos.find((p) => p.code === code && p.active);
    if (!found) {
      helpers.showToast('Промокод не найден или неактивен');
      return;
    }
    store.state.appliedPromo = found.code;
    store.save();
    renderCartDrawer(helpers);
    helpers.showToast(`Промокод ${found.code} (−${found.discountPct}%) применён`);
  });

  document.getElementById('cart-use-points').addEventListener('change', (e) => {
    store.state.loyalty.usePoints = e.target.checked;
    store.save();
    renderCartDrawer(helpers);
  });

  document.getElementById('checkout-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const orderId = `PF-${Math.floor(2050 + Math.random() * 900)}`;
    const slotLabel = document.getElementById('co-slot').value;
    const payment = document.getElementById('co-payment').value;
    const summary = store.state.cart.map((i) => `${i.title} (${i.size}) ×${i.qty}`).join(', ') + ' + фирменный шоколад';

    const newOrder = {
      id: orderId,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      buyerName: document.getElementById('co-buyer-name').value.trim(),
      buyerPhone: document.getElementById('co-buyer-phone').value.trim(),
      recipientName: document.getElementById('co-rec-name').value.trim(),
      recipientPhone: document.getElementById('co-rec-phone').value.trim() || '—',
      address: document.getElementById('co-address').value.trim(),
      slot: slotLabel,
      surprise: document.getElementById('co-surprise').checked,
      payment,
      total: totals.total,
      status: 'Новый заказ · Сборка',
      photoDataUrl: '',
      photoApproval: 'waiting',
      clientComment: '',
      itemsSummary: summary
    };

    const slotObj = store.state.slots.find((s) => s.label === slotLabel);
    if (slotObj) slotObj.booked += 1;

    const tier = getLoyaltyTier(store.state.loyalty.totalSpent);
    const earned = Math.round(totals.total * (tier.pct / 100));
    store.state.loyalty.points = Math.max(0, store.state.loyalty.points - totals.pointsUsed + earned);
    store.state.loyalty.totalSpent += totals.total;
    store.state.loyalty.usePoints = false;
    store.state.appliedPromo = null;
    store.state.orders.unshift(newOrder);
    store.state.cart = [];
    store.save();

    helpers.closeAllDrawers();
    helpers.openPaymentReservationModal(newOrder, earned);
  });
}
