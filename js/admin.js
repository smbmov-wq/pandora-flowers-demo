import { store } from './store.js';
import { CATEGORIES } from './data.js';

let revenueChartInstance = null;
let editingProductId = null;

export function renderAdminTab(activeTab, helpers) {
  const container = document.getElementById('admin-tab-content');
  if (!container) return;

  if (activeTab === 'overview') {
    const orders = store.state.orders;
    const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
    const avgCheck = orders.length ? Math.round(totalRevenue / orders.length) : 0;
    const pendingPhotos = orders.filter((o) => !o.photoDataUrl || o.photoApproval === 'pending').length;

    container.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Выручка (демо-период)</div>
          <div class="kpi-value">${helpers.formatPrice(totalRevenue)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Заказов в системе</div>
          <div class="kpi-value">${orders.length}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Средний чек</div>
          <div class="kpi-value">${helpers.formatPrice(avgCheck)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Ожидают фото / одобрения</div>
          <div class="kpi-value">${pendingPhotos}</div>
        </div>
      </div>

      <div class="admin-panel-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h2 class="serif" style="font-size:24px;margin:0;">Динамика выручки за неделю (сом, демо)</h2>
          <span style="font-size:12px;color:var(--ink-muted);">Онлайн-витрина vs ручная переписка</span>
        </div>
        <div style="height:280px;position:relative;">
          <canvas id="admin-revenue-chart"></canvas>
        </div>
      </div>
    `;

    const ctx = document.getElementById('admin-revenue-chart');
    if (ctx && typeof window.Chart !== 'undefined') {
      if (revenueChartInstance) revenueChartInstance.destroy();
      revenueChartInstance = new window.Chart(ctx, {
        type: 'bar',
        data: {
          labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
          datasets: [{
            label: 'Выручка (сом)',
            data: [38500, 44200, 51800, 49000, 68400, 82900, totalRevenue],
            backgroundColor: '#1E2A24',
            borderRadius: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { beginAtZero: true }
          }
        }
      });
    }
    return;
  }

  if (activeTab === 'orders') {
    const orders = store.state.orders;
    container.innerHTML = `
      <div class="admin-panel-card">
        <h2 class="serif" style="font-size:24px;margin:0 0 14px;">Заказы и загрузка фото готового букета</h2>
        <p style="font-size:13px;color:var(--ink-muted);margin:0 0 16px;">Загрузите реальное фото собранного букета — оно мгновенно отобразится в клиентском «Трекере заказа» для одобрения перед выездом курьера.</p>
        <table class="admin-table">
          <thead>
            <tr>
              <th>Заказ</th>
              <th>Клиент / Получатель</th>
              <th>Состав и слот</th>
              <th>Сумма</th>
              <th>Статус</th>
              <th>Фотоотчёт</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map((o) => `
              <tr>
                <td><strong>${o.id}</strong><br><span style="font-size:11px;color:var(--ink-light);">${o.createdAt}</span></td>
                <td>
                  <div>${o.buyerName} (${o.buyerPhone})</div>
                  <div style="font-size:12px;color:var(--ink-muted);">→ ${o.recipientName} · ${o.address}</div>
                  ${o.surprise ? `<span class="status-pill" style="margin-top:4px;">Сюрприз</span>` : ''}
                </td>
                <td>
                  <div style="max-width:240px;">${o.itemsSummary}</div>
                  <div style="font-size:11px;color:var(--ink-muted);">${o.slot} · ${o.payment}</div>
                  ${o.clientComment ? `<div style="font-size:11px;color:var(--danger);margin-top:4px;">Пожелание: ${o.clientComment}</div>` : ''}
                </td>
                <td><strong>${helpers.formatPrice(o.total)}</strong></td>
                <td>
                  <select class="select-input admin-order-status" data-id="${o.id}" style="padding:6px 8px;font-size:12px;">
                    ${[
                      'Новый заказ · Сборка',
                      'Ожидает одобрения фото',
                      'Корректировка по фото',
                      'Одобрен, передан курьеру',
                      'Доставлен'
                    ].map((st) => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                  </select>
                </td>
                <td>
                  <div style="display:flex;align-items:center;gap:10px;">
                    ${o.photoDataUrl ? `<img src="${o.photoDataUrl}" alt="Фото ${o.id}" style="width:48px;height:48px;object-fit:cover;border:1px solid var(--line);" />` : '<span style="font-size:11px;color:var(--ink-light);">Нет фото</span>'}
                    <label class="btn-secondary" style="padding:6px 10px;font-size:11px;cursor:pointer;">
                      Загрузить фото
                      <input type="file" accept="image/*" class="admin-photo-upload hidden" data-id="${o.id}" />
                    </label>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    container.querySelectorAll('.admin-order-status').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const order = store.state.orders.find((o) => o.id === sel.dataset.id);
        if (!order) return;
        order.status = e.target.value;
        store.save();
        helpers.showToast(`Статус ${order.id} обновлён`);
      });
    });

    container.querySelectorAll('.admin-photo-upload').forEach((input) => {
      input.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const order = store.state.orders.find((o) => o.id === input.dataset.id);
          if (!order) return;
          order.photoDataUrl = String(reader.result);
          order.photoApproval = 'pending';
          order.status = 'Ожидает одобрения фото';
          store.save();
          renderAdminTab('orders', helpers);
          helpers.showToast(`Фото для ${order.id} загружено и доступно в трекере`);
        };
        reader.readAsDataURL(file);
      });
    });
    return;
  }

  if (activeTab === 'products') {
    const editing = editingProductId
      ? store.state.products.find((p) => p.id === editingProductId)
      : null;

    container.innerHTML = `
      <div class="admin-panel-card">
        <h2 class="serif" style="font-size:24px;margin:0 0 14px;">${editing ? `Редактирование: ${editing.title}` : 'Добавить новую позицию в каталог'}</h2>
        <form id="admin-product-form" style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;">
          <div class="form-group">
            <label class="form-label">Название *</label>
            <input type="text" id="ap-title" class="text-input" required value="${editing ? editing.title : ''}" placeholder="Например, Rose Velvet 80 см" />
          </div>
          <div class="form-group">
            <label class="form-label">Категория</label>
            <select id="ap-category" class="select-input">
              ${CATEGORIES.filter((c) => c.id !== 'all').map((c) => `<option value="${c.id}" ${editing?.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Цена (сом, демо) *</label>
            <input type="number" id="ap-price" class="text-input" required min="500" value="${editing ? editing.price : 4500}" />
          </div>
          <div class="form-group">
            <label class="form-label">Высота роз (если применимо)</label>
            <select id="ap-height" class="select-input">
              <option value="">Не применимо</option>
              ${['60', '70', '80', '90', '100+'].map((h) => `<option value="${h}" ${editing?.roseHeight === h ? 'selected' : ''}>${h} см</option>`).join('')}
            </select>
          </div>
          <div class="form-group" style="grid-column:span 2;">
            <label class="form-label">Описание</label>
            <input type="text" id="ap-desc" class="text-input" value="${editing ? editing.description : ''}" placeholder="Состав букета и детали" />
          </div>
          <div style="grid-column:span 3;display:flex;gap:10px;">
            <button type="submit" class="btn-primary">${editing ? 'Сохранить изменения' : 'Добавить в каталог'}</button>
            ${editing ? `<button type="button" class="btn-secondary" id="ap-cancel-edit">Отмена</button>` : ''}
          </div>
        </form>
      </div>

      <div class="admin-panel-card">
        <h2 class="serif" style="font-size:24px;margin:0 0 14px;">Текущий каталог (${store.state.products.length})</h2>
        <table class="admin-table">
          <thead>
            <tr>
              <th>Фото</th>
              <th>Название</th>
              <th>Категория</th>
              <th>Высота</th>
              <th>Цена (демо)</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            ${store.state.products.map((p) => `
              <tr>
                <td><img src="${p.image}" alt="${p.title}" style="width:44px;height:54px;object-fit:cover;" /></td>
                <td><strong>${p.title}</strong></td>
                <td>${CATEGORIES.find((c) => c.id === p.category)?.label || p.category}</td>
                <td>${p.roseHeight ? `${p.roseHeight} см` : '—'}</td>
                <td>${helpers.formatPrice(p.price)}</td>
                <td>
                  <div style="display:flex;gap:8px;">
                    <button type="button" class="btn-secondary ap-edit-btn" data-id="${p.id}" style="padding:5px 10px;font-size:11px;">Редактировать</button>
                    <button type="button" class="btn-secondary ap-del-btn" data-id="${p.id}" style="padding:5px 10px;font-size:11px;color:var(--danger);border-color:var(--danger);">Удалить</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById('admin-product-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('ap-title').value.trim();
      const category = document.getElementById('ap-category').value;
      const price = Number(document.getElementById('ap-price').value);
      const roseHeight = document.getElementById('ap-height').value || null;
      const description = document.getElementById('ap-desc').value.trim() || 'Авторская композиция Pandora flowers.';

      if (editingProductId) {
        const prod = store.state.products.find((p) => p.id === editingProductId);
        if (prod) {
          prod.title = title;
          prod.category = category;
          prod.price = price;
          prod.roseHeight = roseHeight;
          prod.description = description;
        }
        editingProductId = null;
        helpers.showToast('Товар обновлён и сразу виден на витрине');
      } else {
        store.state.products.unshift({
          id: `p-${Date.now()}`,
          title,
          category,
          price,
          roseHeight,
          style: 'classic',
          image: './assets/images/author-mix-v2.jpg',
          description,
          tags: ['новинка']
        });
        helpers.showToast('Новый товар добавлен в каталог');
      }
      store.save();
      renderAdminTab('products', helpers);
    });

    document.getElementById('ap-cancel-edit')?.addEventListener('click', () => {
      editingProductId = null;
      renderAdminTab('products', helpers);
    });

    container.querySelectorAll('.ap-edit-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingProductId = btn.dataset.id;
        renderAdminTab('products', helpers);
      });
    });

    container.querySelectorAll('.ap-del-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.state.products = store.state.products.filter((p) => p.id !== btn.dataset.id);
        store.save();
        renderAdminTab('products', helpers);
        helpers.showToast('Позиция удалена из каталога');
      });
    });
    return;
  }

  if (activeTab === 'promos') {
    container.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;">
        <div class="admin-panel-card">
          <h2 class="serif" style="font-size:24px;margin:0 0 14px;">Промокоды</h2>
          <form id="admin-promo-form" style="display:flex;gap:8px;margin-bottom:16px;">
            <input type="text" id="np-code" class="text-input" placeholder="КОД (напр. VIP15)" required style="flex:1;" />
            <input type="number" id="np-pct" class="text-input" placeholder="%" min="1" max="50" required style="width:80px;" />
            <button type="submit" class="btn-primary" style="padding:9px 14px;">+</button>
          </form>
          ${store.state.promos.map((pr, idx) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);font-size:13px;">
              <div><strong>${pr.code}</strong> · −${pr.discountPct}%</div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn-secondary promo-toggle-btn" data-idx="${idx}" style="padding:4px 8px;font-size:11px;">${pr.active ? 'Активен' : 'Выкл'}</button>
                <button type="button" class="btn-secondary promo-del-btn" data-idx="${idx}" style="padding:4px 8px;font-size:11px;">✕</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="admin-panel-card">
          <h2 class="serif" style="font-size:24px;margin:0 0 14px;">Лимиты слотов доставки</h2>
          ${store.state.slots.map((s, idx) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);font-size:13px;">
              <span>${s.label} <small style="color:var(--ink-muted);">(занято ${s.booked})</small></span>
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="font-size:12px;color:var(--ink-muted);">Лимит:</span>
                <input type="number" class="text-input slot-limit-input" data-idx="${idx}" value="${s.limit}" min="0" max="50" style="width:70px;padding:5px 8px;" />
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('admin-promo-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('np-code').value.trim().toUpperCase();
      const discountPct = Number(document.getElementById('np-pct').value);
      store.state.promos.push({ code, discountPct, active: true, note: 'Создан в админке' });
      store.save();
      renderAdminTab('promos', helpers);
      helpers.showToast(`Промокод ${code} добавлен`);
    });

    container.querySelectorAll('.promo-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pr = store.state.promos[Number(btn.dataset.idx)];
        pr.active = !pr.active;
        store.save();
        renderAdminTab('promos', helpers);
      });
    });

    container.querySelectorAll('.promo-del-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.state.promos.splice(Number(btn.dataset.idx), 1);
        store.save();
        renderAdminTab('promos', helpers);
      });
    });

    container.querySelectorAll('.slot-limit-input').forEach((inp) => {
      inp.addEventListener('change', () => {
        store.state.slots[Number(inp.dataset.idx)].limit = Number(inp.value);
        store.save();
        helpers.showToast('Лимит слота обновлён');
      });
    });
    return;
  }

  // inquiries
  container.innerHTML = `
    <div class="admin-panel-card">
      <h2 class="serif" style="font-size:24px;margin:0 0 14px;">Заявки на праздничное оформление и B2B (${store.state.inquiries.length})</h2>
      <table class="admin-table">
        <thead>
          <tr>
            <th>ID / Дата</th>
            <th>Контакт</th>
            <th>Формат</th>
            <th>Бюджет</th>
            <th>Комментарий</th>
          </tr>
        </thead>
        <tbody>
          ${store.state.inquiries.map((inq) => `
            <tr>
              <td><strong>${inq.id}</strong><br><span style="font-size:11px;color:var(--ink-light);">${inq.createdAt}</span></td>
              <td>${inq.name}<br><span style="font-size:12px;color:var(--ink-muted);">${inq.phone}</span></td>
              <td>${inq.type}</td>
              <td>${inq.budget}</td>
              <td style="max-width:280px;">${inq.comment || '—'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}
