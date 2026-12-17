import { store } from './store.js';

export function getLoyaltyTier(spent) {
  if (spent >= 100000) return { name: 'Platinum House', pct: 10, next: null };
  if (spent >= 50000) return { name: 'Gold House', pct: 7, next: 100000 };
  if (spent >= 20000) return { name: 'Silver House', pct: 5, next: 50000 };
  return { name: 'Bronze House', pct: 3, next: 20000 };
}

export function renderServicesTab(tab, helpers) {
  const container = document.getElementById('services-content');
  if (!container) return;

  if (tab === 'quiz') {
    container.innerHTML = `
      <p style="font-size:13px;color:var(--ink-muted);margin-top:0;">Ответьте на 3 вопроса — подберём 3 точных букета из коллекции Pandora за 15 секунд.</p>
      <div class="form-group">
        <label class="form-label">1. Кому дарим?</label>
        <select class="select-input" id="quiz-who">
          <option value="loved">Любимому человеку / девушке</option>
          <option value="mom">Маме / близким</option>
          <option value="colleague">Коллеге / партнёру / в интерьер</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">2. Предпочитаемый стиль</label>
        <select class="select-input" id="quiz-style">
          <option value="romantic">Нежный романтический</option>
          <option value="classic">Классика и тихий люкс</option>
          <option value="grand">Масштабный вау-эффект (100+ см / 101 роза)</option>
          <option value="minimal">Минимализм / стабилизированные</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">3. Ориентир бюджета</label>
        <select class="select-input" id="quiz-budget">
          <option value="6000">До 6 000 сом</option>
          <option value="12000" selected>6 000 – 12 000 сом</option>
          <option value="40000">12 000+ сом</option>
        </select>
      </div>
      <button type="button" class="btn-primary" id="quiz-run-btn" style="width:100%;">Подобрать 3 букета</button>
      <div id="quiz-results" style="margin-top:20px;display:flex;flex-direction:column;gap:12px;"></div>
    `;

    document.getElementById('quiz-run-btn').addEventListener('click', () => {
      const style = document.getElementById('quiz-style').value;
      const maxBudget = Number(document.getElementById('quiz-budget').value);
      const products = store.state.products;
      let matched = products.filter((p) => p.style === style && p.price <= maxBudget);
      if (matched.length < 3) {
        const rest = products.filter((p) => !matched.includes(p) && p.price <= maxBudget + 3000);
        matched = [...matched, ...rest];
      }
      matched = matched.slice(0, 3);
      const resEl = document.getElementById('quiz-results');
      resEl.innerHTML = matched.map((p) => `
        <div style="display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:center;border:1px solid var(--line);padding:10px;background:var(--surface);">
          <img src="${p.image}" alt="${p.title}" style="width:64px;height:80px;object-fit:cover;" />
          <div>
            <div class="serif" style="font-size:18px;">${p.title}</div>
            <div style="font-size:12px;color:var(--ink-muted);">${helpers.formatPrice(p.price)} (демо) · + шоколад</div>
          </div>
          <button type="button" class="add-cart-btn quiz-add-btn" data-id="${p.id}">В корзину</button>
        </div>
      `).join('');

      resEl.querySelectorAll('.quiz-add-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          helpers.addProductToCart(btn.dataset.id, 'M');
          helpers.showToast('Букет из подборки добавлен в корзину');
        });
      });
    });
    return;
  }

  if (tab === 'tracker') {
    const orders = store.state.orders;
    const defaultId = orders[0]?.id || 'PF-2048';
    container.innerHTML = `
      <p style="font-size:13px;color:var(--ink-muted);margin-top:0;">Введите номер заказа (например, <strong>${defaultId}</strong>), чтобы увидеть статус и одобрить фото готового букета от флориста перед выездом курьера.</p>
      <div style="display:flex;gap:8px;margin-bottom:16px;">
        <input type="text" id="tracker-order-input" class="text-input" value="${defaultId}" style="flex:1;" placeholder="Номер заказа PF-..." />
        <button type="button" class="btn-primary" id="tracker-find-btn">Найти</button>
      </div>
      <div id="tracker-result"></div>
    `;

    const renderOrderCard = (orderId) => {
      const target = document.getElementById('tracker-result');
      const order = store.state.orders.find((o) => o.id.toLowerCase() === orderId.trim().toLowerCase());
      if (!order) {
        target.innerHTML = `<p style="color:var(--danger);font-size:13px;">Заказ ${orderId} не найден.</p>`;
        return;
      }

      const approvalBlock = order.photoDataUrl ? `
        <div style="margin-top:14px;border:1px solid var(--line);padding:12px;background:var(--surface);">
          <div style="font-size:12px;color:var(--ink-muted);margin-bottom:8px;">Фотоотчёт от флориста перед выездом:</div>
          <img src="${order.photoDataUrl}" alt="Фото букета ${order.id}" style="width:100%;max-height:260px;object-fit:cover;margin-bottom:10px;" />
          ${order.photoApproval === 'approved'
            ? `<div style="font-size:13px;color:var(--success);font-weight:500;">✓ Фото одобрено клиентом. Передано курьеру.</div>`
            : order.photoApproval === 'revision'
            ? `<div style="font-size:13px;color:var(--gold);">Пожелание отправлено флористу: «${order.clientComment}»</div>`
            : `
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn-primary" id="approve-photo-btn" style="flex:1;padding:10px 14px;">Одобрить и отправить</button>
                <button type="button" class="btn-secondary" id="revise-photo-btn" style="flex:1;padding:10px 14px;">Есть пожелание</button>
              </div>
              <div id="revise-box" class="hidden" style="margin-top:10px;">
                <textarea id="revise-comment" class="textarea-input" rows="2" placeholder="Например: добавить чуть больше эвкалипта или светлее ленту" style="width:100%;"></textarea>
                <button type="button" class="btn-secondary" id="send-revise-btn" style="margin-top:8px;width:100%;">Отправить пожелание флористу</button>
              </div>
            `}
        </div>
      ` : `<p style="font-size:13px;color:var(--ink-muted);margin-top:12px;">Флорист собирает композицию. Фотоотчёт появится здесь сразу после загрузки в админ-панели.</p>`;

      target.innerHTML = `
        <div style="border:1px solid var(--line);padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong class="serif" style="font-size:22px;">Заказ ${order.id}</strong>
            <span class="status-pill">${order.status}</span>
          </div>
          <div style="font-size:13px;color:var(--ink-muted);">${order.itemsSummary}</div>
          <div style="font-size:12px;color:var(--ink-light);margin-top:6px;">Слот: ${order.slot} · Получатель: ${order.recipientName}</div>
          ${approvalBlock}
        </div>
      `;

      const approveBtn = document.getElementById('approve-photo-btn');
      if (approveBtn) {
        approveBtn.addEventListener('click', () => {
          order.photoApproval = 'approved';
          order.status = 'Одобрен, передан курьеру';
          store.save();
          renderOrderCard(order.id);
          helpers.showToast('Фото одобрено! Курьер выезжает с букетом и шоколадом.');
        });
      }

      const reviseBtn = document.getElementById('revise-photo-btn');
      if (reviseBtn) {
        reviseBtn.addEventListener('click', () => {
          document.getElementById('revise-box').classList.remove('hidden');
        });
      }

      const sendReviseBtn = document.getElementById('send-revise-btn');
      if (sendReviseBtn) {
        sendReviseBtn.addEventListener('click', () => {
          const text = document.getElementById('revise-comment').value.trim();
          if (!text) return;
          order.photoApproval = 'revision';
          order.clientComment = text;
          order.status = 'Корректировка по фото';
          store.save();
          renderOrderCard(order.id);
          helpers.showToast('Пожелание передано флористу');
        });
      }
    };

    renderOrderCard(defaultId);
    document.getElementById('tracker-find-btn').addEventListener('click', () => {
      renderOrderCard(document.getElementById('tracker-order-input').value);
    });
    return;
  }

  if (tab === 'club') {
    const { loyalty } = store.state;
    const tier = getLoyaltyTier(loyalty.totalSpent);
    container.innerHTML = `
      <div style="background:var(--surface);border:1px solid var(--line);padding:18px;margin-bottom:18px;">
        <div class="section-eyebrow">Статус карты Pandora Club</div>
        <div class="serif" style="font-size:28px;">${tier.name} · Кэшбэк ${tier.pct}%</div>
        <div style="font-size:13px;color:var(--ink-muted);margin-top:6px;">Доступно к списанию: <strong>${loyalty.points} сом</strong></div>
        <div style="font-size:12px;color:var(--ink-light);margin-top:4px;">Накопленная сумма покупок: ${helpers.formatPrice(loyalty.totalSpent)}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line);"><span>Bronze House (старт)</span><strong>3%</strong></div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line);"><span>Silver House (от 20 000 сом)</span><strong>5%</strong></div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line);"><span>Gold House (от 50 000 сом)</span><strong>7%</strong></div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line);"><span>Platinum House (от 100 000 сом)</span><strong>10%</strong></div>
      </div>
      <button type="button" class="btn-primary" id="club-apply-btn" style="width:100%;">
        ${loyalty.usePoints ? 'Бонусы применены в корзине ✓' : 'Списать баллы в текущей корзине'}
      </button>
    `;

    document.getElementById('club-apply-btn').addEventListener('click', () => {
      store.state.loyalty.usePoints = !store.state.loyalty.usePoints;
      store.save();
      renderServicesTab('club', helpers);
      helpers.showToast(store.state.loyalty.usePoints ? 'Баллы Pandora Club применены' : 'Списание баллов отменено');
    });
    return;
  }

  if (tab === 'gifts') {
    const reminders = store.state.reminders;
    container.innerHTML = `
      <div style="border:1px solid var(--line);padding:16px;background:var(--surface);margin-bottom:20px;">
        <div class="section-eyebrow">Подарочный сертификат</div>
        <h3 class="serif" style="font-size:24px;margin:0 0 6px;">Электронный сертификат Pandora</h3>
        <p style="font-size:13px;color:var(--ink-muted);margin:0 0 12px;">Номинал на выбор — получатель сможет выбрать букет или стабилизированную композицию с шоколадом.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="choice-pill cert-add-btn" data-price="3000">3 000 сом</button>
          <button type="button" class="choice-pill cert-add-btn" data-price="5000">5 000 сом</button>
          <button type="button" class="choice-pill cert-add-btn" data-price="10000">10 000 сом</button>
        </div>
      </div>

      <h3 class="serif" style="font-size:22px;margin:0 0 10px;">Календарь важных дат</h3>
      <p style="font-size:12px;color:var(--ink-muted);margin:0 0 12px;">Сохраните даты — напомним заранее и предложим готовый букет.</p>
      <div style="display:flex;gap:8px;margin-bottom:12px;">
        <input type="text" id="rem-title" class="text-input" placeholder="Повод (напр. Годовщина)" style="flex:1;" />
        <input type="date" id="rem-date" class="text-input" />
      </div>
      <button type="button" class="btn-secondary" id="rem-save-btn" style="width:100%;margin-bottom:14px;">Добавить дату</button>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${reminders.map((r) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border:1px solid var(--line);font-size:13px;">
            <span><strong>${r.title}</strong> · ${r.date}</span>
            <button type="button" class="rem-del-btn" data-id="${r.id}" style="color:var(--ink-muted);">✕</button>
          </div>
        `).join('')}
      </div>
    `;

    container.querySelectorAll('.cert-add-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const price = Number(btn.dataset.price);
        helpers.addCustomToCart({
          id: `cert-${price}`,
          title: `Подарочный сертификат ${price.toLocaleString('ru-RU')} сом`,
          price,
          size: 'Digital',
          image: './assets/images/chocolate-gift-v2.jpg'
        });
        helpers.showToast('Сертификат добавлен в корзину');
      });
    });

    document.getElementById('rem-save-btn').addEventListener('click', () => {
      const title = document.getElementById('rem-title').value.trim();
      const date = document.getElementById('rem-date').value;
      if (!title || !date) return;
      store.state.reminders.push({ id: `rem-${Date.now()}`, title, date });
      store.save();
      renderServicesTab('gifts', helpers);
      helpers.showToast('Дата сохранена в вашем календаре');
    });

    container.querySelectorAll('.rem-del-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.state.reminders = store.state.reminders.filter((r) => r.id !== btn.dataset.id);
        store.save();
        renderServicesTab('gifts', helpers);
      });
    });
    return;
  }

  if (tab === 'b2b') {
    container.innerHTML = `
      <p style="font-size:13px;color:var(--ink-muted);margin-top:0;">Оформление торжеств, свадеб, бутиков, отелей и корпоративные поздравления в Бишкеке. Заявка сразу поступает в админ-панель Pandora.</p>
      <form id="b2b-form">
        <div class="form-group">
          <label class="form-label">Имя / компания *</label>
          <input type="text" id="b2b-name" class="text-input" required placeholder="Например, Отель / Асель" />
        </div>
        <div class="form-group">
          <label class="form-label">Телефон / WhatsApp *</label>
          <input type="tel" id="b2b-phone" class="text-input" required placeholder="+996 ..." />
        </div>
        <div class="form-group">
          <label class="form-label">Формат</label>
          <select id="b2b-type" class="select-input">
            <option>Праздничное оформление мероприятия</option>
            <option>Корпоративные букеты для сотрудников/клиентов</option>
            <option>Регулярная флористика для офиса / ресторана</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Ориентир бюджета</label>
          <input type="text" id="b2b-budget" class="text-input" placeholder="Например, от 30 000 сом" />
        </div>
        <div class="form-group">
          <label class="form-label">Комментарий</label>
          <textarea id="b2b-comment" class="textarea-input" rows="3" placeholder="Дата, площадка, пожелания по палитре"></textarea>
        </div>
        <button type="submit" class="btn-primary" style="width:100%;">Отправить заявку</button>
      </form>
    `;

    document.getElementById('b2b-form').addEventListener('submit', (e) => {
      e.preventDefault();
      store.state.inquiries.unshift({
        id: `B2B-${Math.floor(100 + Math.random() * 900)}`,
        createdAt: new Date().toISOString().slice(0, 10),
        name: document.getElementById('b2b-name').value.trim(),
        phone: document.getElementById('b2b-phone').value.trim(),
        type: document.getElementById('b2b-type').value,
        budget: document.getElementById('b2b-budget').value.trim() || 'По согласованию',
        comment: document.getElementById('b2b-comment').value.trim()
      });
      store.save();
      e.target.reset();
      helpers.showToast('Заявка отправлена и сохранена в админ-панели');
    });
    return;
  }

  // info: Care + FAQ + Language
  container.innerHTML = `
    <div style="margin-bottom:20px;">
      <div class="form-label" style="margin-bottom:8px;">Язык интерфейса</div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="choice-pill lang-btn ${store.state.lang === 'ru' ? 'active' : ''}" data-lang="ru">RU</button>
        <button type="button" class="choice-pill lang-btn ${store.state.lang === 'kg' ? 'active' : ''}" data-lang="kg">KG</button>
        <button type="button" class="choice-pill lang-btn ${store.state.lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
      </div>
    </div>

    <div style="border-top:1px solid var(--line);padding-top:16px;margin-bottom:16px;">
      <h3 class="serif" style="font-size:22px;margin:0 0 8px;">Памятка по уходу</h3>
      <p style="font-size:13px;color:var(--ink-muted);margin:0 0 8px;"><strong>Живые цветы (стойкость 9+ дней):</strong> подрежьте стебли под углом 45°, используйте прохладную отстоянную воду, меняйте воду каждые 1–2 дня и держите вдали от прямого солнца и батарей.</p>
      <p style="font-size:13px;color:var(--ink-muted);margin:0;"><strong>Стабилизированные и сухоцветы:</strong> не требуют воды и опрыскивания. Берегите от повышенной влажности и прямых лучей — композиция сохранит форму годами.</p>
    </div>

    <div style="border-top:1px solid var(--line);padding-top:16px;">
      <h3 class="serif" style="font-size:22px;margin:0 0 10px;">Частые вопросы (FAQ)</h3>
      <details style="margin-bottom:10px;font-size:13px;">
        <summary style="cursor:pointer;font-weight:500;">Вы действительно кладёте шоколад к каждому букету?</summary>
        <p style="color:var(--ink-muted);margin:6px 0 0;">Да, фирменный шоколад в подарок — визитная карточка Pandora flowers к каждому заказу.</p>
      </details>
      <details style="margin-bottom:10px;font-size:13px;">
        <summary style="cursor:pointer;font-weight:500;">Присылаете ли вы фото до доставки?</summary>
        <p style="color:var(--ink-muted);margin:6px 0 0;">Да, при предзаказе отправляем фотоотчёт вечером и перед выездом курьера. Вы можете одобрить букет прямо в «Трекере заказа».</p>
      </details>
      <details style="font-size:13px;">
        <summary style="cursor:pointer;font-weight:500;">Есть ли анонимная доставка?</summary>
        <p style="color:var(--ink-muted);margin:6px 0 0;">Да, при оформлении в корзине отметьте «Сюрприз: не раскрывать отправителя и не звонить заранее».</p>
      </details>
    </div>
  `;

  container.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.state.lang = btn.dataset.lang;
      store.save();
      helpers.applyLanguage();
      renderServicesTab('info', helpers);
      helpers.showToast(`Язык переключён: ${btn.dataset.lang.toUpperCase()}`);
    });
  });
}
