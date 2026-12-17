export const BRAND_INFO = {
  name: 'Pandora flowers',
  tagline: 'Дом премиальных цветов в Бишкеке',
  instagram: '@pandora__flowers',
  instagramUrl: 'https://instagram.com/pandora__flowers',
  gramtierUrl: 'https://gramtier.com/profiles/pandora__flowers',
  followers: '90 338',
  posts: '1 980',
  email: 'pandoraflowers312@gmail.com',
  phoneMain: '+996 772 07 00 67',
  phoneWhatsapp: '+996 704 55 00 00',
  whatsappLink: 'https://wa.me/996704550000',
  oldDomain: 'http://pandora-flowers.kg',
  hours: 'Ежедневно, 09:00 – 24:00',
  freeDeliveryThreshold: 10000,
  branches: [
    {
      id: 'sphera',
      badge: 'Флагман · 4.9 ★ (338 оценок, 156 отзывов)',
      title: 'БЦ Sphera · ул. Токтогула, 112/1',
      details: 'Цокольный этаж, Первомайский р-н, 720040 · ориентир Орозбекова / Токтогула (80 м). Бесплатная парковка на 22 места, пандус.',
      hours: 'Ежедневно 09:00 – 24:00',
      gisUrl: 'https://2gis.kg/bishkek/firm/70000001033531208',
      yandexUrl: 'https://yandex.ru/maps/org/pandora_flowers/174030887177/'
    },
    {
      id: 'yunusalieva',
      badge: 'Филиал · 4.7 ★ (192 оценки, 88 отзывов)',
      title: 'ул. Юнусалиева, 40а/2',
      details: '7-й микрорайон, Октябрьский р-н, 720028. Удобный заезд и быстрая выдача предзаказов.',
      hours: 'Ежедневно 09:00 – 24:00',
      gisUrl: 'https://2gis.kg/bishkek/firm/70000001044560083',
      yandexUrl: 'https://yandex.ru/maps/org/pandora_flowers/174030887177/'
    }
  ]
};

export const HERO_SLIDES = [
  {
    id: '01',
    title: 'Дом премиальных цветов в Бишкеке',
    subtitle: 'Авторские букеты от 2 500 сом, метровые розы и редкие стабилизированные композиции. К каждому букету дарим фирменный шоколад и отправляем фотоотчёт до выезда курьера.',
    image: './assets/images/hero-bouquet-1-v2.jpg',
    bouquetOfDay: {
      productId: 'p-1',
      label: 'Букет дня · Авторский микс',
      title: 'Sphera Ivory',
      meta: 'Садовые розы Дэвид Остин, ранункулюс, олива · + шоколад',
      price: 5800
    }
  },
  {
    id: '02',
    title: 'Метровые розы Эквадора 60–100+ см',
    subtitle: 'Отборный высокий стебель, бархатный бутон и стойкость до 9+ дней. Бесплатная доставка на гранд-букеты из 101 розы по Бишкеку.',
    image: './assets/images/hero-roses-100cm-v2.jpg',
    bouquetOfDay: {
      productId: 'p-5',
      label: 'Букет дня · Метровые розы',
      title: 'Burgundy & Blush 100 см',
      meta: '25 эквадорских роз 100 см в льняной упаковке · + шоколад',
      price: 11200
    }
  },
  {
    id: '03',
    title: 'Стабилизированные цветы и сухоцветы',
    subtitle: 'Редкая для Бишкека коллекция интерьерных композиций, которые сохраняют свежесть годами без воды и особого ухода.',
    image: './assets/images/hero-stabilized-v2.jpg',
    bouquetOfDay: {
      productId: 'p-13',
      label: 'Букет дня · Стабилизированные',
      title: 'Lunaria & Preserved Rose',
      meta: 'Стабилизированные розы, лунария, гортензия в керамике · + шоколад',
      price: 6900
    }
  }
];

export const CATEGORIES = [
  { id: 'all', label: 'Все' },
  { id: 'author', label: 'Авторские и микс' },
  { id: 'roses', label: 'Розы' },
  { id: '101', label: '101 роза' },
  { id: 'boxes', label: 'Корзины и коробки' },
  { id: 'stabilized', label: 'Стабилизированные и сухоцветы' },
  { id: 'balloons', label: 'Шары и игрушки' },
  { id: 'decor', label: 'Декор и праздники' }
];

export const ROSE_HEIGHTS = ['all', '60', '70', '80', '90', '100+'];

export const INITIAL_PRODUCTS = [
  {
    id: 'p-1',
    title: 'Sphera Ivory',
    category: 'author',
    price: 5800,
    roseHeight: null,
    style: 'classic',
    image: './assets/images/hero-bouquet-1-v2.jpg',
    description: 'Садовые розы Дэвид Остин, сливочный ранункулюс, ветви оливы и эвкалипт.',
    tags: ['хит', 'стойкость 9+ дней']
  },
  {
    id: 'p-2',
    title: 'Blush Peony & Scabiosa',
    category: 'author',
    price: 6400,
    roseHeight: null,
    style: 'romantic',
    image: './assets/images/author-mix-v2.jpg',
    description: 'Асимметричный авторский микс с пионами, кремовой розой и скабиозой.',
    tags: ['авторский']
  },
  {
    id: 'p-3',
    title: 'Morning Alabaster',
    category: 'author',
    price: 3900,
    roseHeight: null,
    style: 'minimal',
    image: './assets/images/hero-bouquet-1-v2.jpg',
    description: 'Воздушная композиция в молочной гамме для лёгкого комплимента.',
    tags: ['от 2 500 ориентир']
  },
  {
    id: 'p-4',
    title: 'Silk Petit Mix',
    category: 'author',
    price: 2700,
    roseHeight: null,
    style: 'minimal',
    image: './assets/images/author-mix-v2.jpg',
    description: 'Компактный авторский букет с фирменным шоколадом в подарок.',
    tags: ['комплимент']
  },
  {
    id: 'p-5',
    title: 'Burgundy & Blush 100 см',
    category: 'roses',
    price: 11200,
    roseHeight: '100+',
    style: 'grand',
    image: './assets/images/hero-roses-100cm-v2.jpg',
    description: '25 метровых эквадорских роз высотой 100+ см в матовом льне.',
    tags: ['метровые']
  },
  {
    id: 'p-6',
    title: 'Velvet Noir 90 см',
    category: 'roses',
    price: 9400,
    roseHeight: '90',
    style: 'grand',
    image: './assets/images/hero-roses-100cm-v2.jpg',
    description: '21 бордовая роза сорта Explorer высотой 90 см с тёмно-зелёной лентой.',
    tags: ['90 см']
  },
  {
    id: 'p-7',
    title: 'Champagne Grace 80 см',
    category: 'roses',
    price: 7600,
    roseHeight: '80',
    style: 'classic',
    image: './assets/images/roses-101-v2.jpg',
    description: '19 кремовых роз Эквадора высотой 80 см, стойкость до 9 дней.',
    tags: ['80 см']
  },
  {
    id: 'p-8',
    title: 'Powder Rose 70 см',
    category: 'roses',
    price: 5900,
    roseHeight: '70',
    style: 'romantic',
    image: './assets/images/author-mix-v2.jpg',
    description: '15 пудровых роз высотой 70 см в спокойной матовой упаковке.',
    tags: ['70 см']
  },
  {
    id: 'p-9',
    title: 'Ivory Classic 60 см',
    category: 'roses',
    price: 4200,
    roseHeight: '60',
    style: 'minimal',
    image: './assets/images/hero-bouquet-1-v2.jpg',
    description: '15 белых роз высотой 60 см — чистая геометрия и свежий срез.',
    tags: ['60 см']
  },
  {
    id: 'p-10',
    title: '101 Роза Champagne Cloud',
    category: '101',
    price: 24500,
    roseHeight: '70',
    style: 'grand',
    image: './assets/images/roses-101-v2.jpg',
    description: 'Гранд-букет из 101 кремовой розы. Бесплатная доставка по Бишкеку.',
    tags: ['бесплатная доставка']
  },
  {
    id: 'p-11',
    title: '101 Метровая Роза Grand',
    category: '101',
    price: 34900,
    roseHeight: '100+',
    style: 'grand',
    image: './assets/images/hero-roses-100cm-v2.jpg',
    description: '101 эквадорская роза 100+ см — впечатляющий масштаб и бесплатная доставка.',
    tags: ['100+ см', 'бесплатная доставка']
  },
  {
    id: 'p-12',
    title: 'Hatbox Pastel Garden',
    category: 'boxes',
    price: 6800,
    roseHeight: null,
    style: 'romantic',
    image: './assets/images/hatbox-v2.jpg',
    description: 'Шляпная коробка с персиковыми розами, гортензией и эвкалиптом на флористической губке.',
    tags: ['коробка']
  },
  {
    id: 'p-13',
    title: 'Willow Basket Lisianthus',
    category: 'boxes',
    price: 8900,
    roseHeight: null,
    style: 'classic',
    image: './assets/images/basket-woven-v2.jpg',
    description: 'Плетёная корзина с эустомой, кустовой розой и ветвями оливы.',
    tags: ['корзина']
  },
  {
    id: 'p-14',
    title: 'Lunaria & Preserved Rose',
    category: 'stabilized',
    price: 6900,
    roseHeight: null,
    style: 'minimal',
    image: './assets/images/hero-stabilized-v2.jpg',
    description: 'Стабилизированные розы, лунария и гортензия в керамической вазе — стоят годами.',
    tags: ['редкая ниша']
  },
  {
    id: 'p-15',
    title: 'Eternity Dried Sculpt',
    category: 'stabilized',
    price: 5200,
    roseHeight: null,
    style: 'minimal',
    image: './assets/images/hero-stabilized-v2.jpg',
    description: 'Интерьерный букет из сухоцветов и стабилизированного эвкалипта без ухода.',
    tags: ['без воды']
  },
  {
    id: 'p-16',
    title: 'Pearl Balloons & Teddy Set',
    category: 'balloons',
    price: 4800,
    roseHeight: null,
    style: 'romantic',
    image: './assets/images/balloons-plush-v2.jpg',
    description: 'Сет из жемчужных гелиевых шаров, льняного мишки и мини-букета белых роз.',
    tags: ['шары + игрушка']
  },
  {
    id: 'p-17',
    title: 'Champagne Helium Cloud (12 шт)',
    category: 'balloons',
    price: 2900,
    roseHeight: null,
    style: 'minimal',
    image: './assets/images/balloons-plush-v2.jpg',
    description: '12 латексных шаров премиального жемчужного оттенка с обработкой для долгого полёта.',
    tags: ['шары']
  },
  {
    id: 'p-18',
    title: 'Table Centerpiece Orchid',
    category: 'decor',
    price: 12500,
    roseHeight: null,
    style: 'classic',
    image: './assets/images/event-decor-v2.jpg',
    description: 'Настольная композиция с орхидеями, каллами и свечами для ужина или мероприятия.',
    tags: ['оформление']
  },
  {
    id: 'p-19',
    title: 'Event Floral Duo',
    category: 'decor',
    price: 18400,
    roseHeight: null,
    style: 'grand',
    image: './assets/images/event-decor-v2.jpg',
    description: 'Парные композиции в каменных кашпо для президиума, открытия бутика или приёма.',
    tags: ['B2B / ивент']
  },
  {
    id: 'p-20',
    title: 'Chocolate & Roses Box',
    category: 'boxes',
    price: 5400,
    roseHeight: null,
    style: 'classic',
    image: './assets/images/chocolate-gift-v2.jpg',
    description: 'Подарочный дуэт со свежими кремовыми розами и расширенной коробкой шоколада.',
    tags: ['подарок']
  }
];

export const ATELIER_SHADES = [
  { id: 'ivory', name: 'Айвори', hex: '#F4EFE4' },
  { id: 'champagne', name: 'Шампань', hex: '#E8D8C3' },
  { id: 'blush', name: 'Пудровый', hex: '#E7C6C2' },
  { id: 'peach', name: 'Персик', hex: '#ECC3A8' },
  { id: 'dusty', name: 'Пыльная роза', hex: '#C79698' },
  { id: 'coral', name: 'Коралл', hex: '#D97B6C' },
  { id: 'crimson', name: 'Кармин', hex: '#9E2A35' },
  { id: 'burgundy', name: 'Бургунди', hex: '#5D1A23' },
  { id: 'lavender', name: 'Лаванда', hex: '#C8BED3' },
  { id: 'plum', name: 'Слива', hex: '#6A4458' },
  { id: 'lemon', name: 'Сливочный лимон', hex: '#EDE0A6' },
  { id: 'caramel', name: 'Карамель', hex: '#B98D68' },
  { id: 'cappuccino', name: 'Капучино', hex: '#A98A78' },
  { id: 'white', name: 'Белоснежный', hex: '#FFFFFF' }
];

export const ATELIER_LENGTHS = [
  { id: '50', label: '50 см', pricePerStem: 210 },
  { id: '60', label: '60 см', pricePerStem: 250 },
  { id: '70', label: '70 см', pricePerStem: 290 },
  { id: '80', label: '80 см', pricePerStem: 340 },
  { id: '90', label: '90 см', pricePerStem: 410 },
  { id: '100+', label: '100+ см', pricePerStem: 480 }
];

export const ATELIER_WRAPS = [
  { id: 'linen', label: 'Матовый лён шампань', price: 450 },
  { id: 'parchment', label: 'Дизайнерская калька', price: 350 },
  { id: 'velvet-box', label: 'Шляпная коробка', price: 1400 },
  { id: 'ribbon-only', label: 'Минимал под ленту', price: 0 }
];

export const ATELIER_RIBBONS = [
  { id: 'forest', label: 'Тёмно-зелёный шёлк Pandora', price: 0 },
  { id: 'champagne', label: 'Атлас шампань', price: 0 },
  { id: 'graphite', label: 'Графитовый репс', price: 150 }
];

export const UPSELL_ITEMS = [
  { id: 'u-bear', title: 'Льняной мишка Pandora', price: 1200, image: './assets/images/balloons-plush-v2.jpg' },
  { id: 'u-balloons', title: 'Сет из 5 жемчужных шаров', price: 1400, image: './assets/images/balloons-plush-v2.jpg' },
  { id: 'u-card', title: 'Открытка с каллиграфией', price: 250, image: './assets/images/chocolate-gift-v2.jpg' },
  { id: 'u-stabilized', title: 'Стабилизированный мини-комплимент', price: 1600, image: './assets/images/hero-stabilized-v2.jpg' }
];

export const DELIVERY_SLOTS = [
  { id: 'express', label: 'Экспресс за 2 часа', limit: 6, booked: 2 },
  { id: '09-12', label: '09:00 – 12:00', limit: 10, booked: 4 },
  { id: '12-15', label: '12:00 – 15:00', limit: 12, booked: 6 },
  { id: '15-18', label: '15:00 – 18:00', limit: 12, booked: 8 },
  { id: '18-21', label: '18:00 – 21:00', limit: 14, booked: 9 },
  { id: '21-24', label: '21:00 – 24:00', limit: 8, booked: 3 }
];

export const INITIAL_ORDERS = [
  {
    id: 'PF-2048',
    createdAt: '2026-12-17 11:20',
    buyerName: 'Айгерим Т.',
    buyerPhone: '+996 555 12 34 56',
    recipientName: 'Мадина К.',
    recipientPhone: '+996 700 88 99 00',
    address: 'ул. Боконбаева, 142, кв. 18',
    slot: '15:00 – 18:00',
    surprise: true,
    payment: 'MBANK',
    total: 6400,
    status: 'Ожидает одобрения фото',
    photoDataUrl: './assets/images/author-mix-v2.jpg',
    photoApproval: 'pending',
    clientComment: '',
    itemsSummary: 'Blush Peony & Scabiosa (M) + фирменный шоколад'
  },
  {
    id: 'PF-2047',
    createdAt: '2026-12-17 09:45',
    buyerName: 'Тимур А.',
    buyerPhone: '+996 770 44 11 22',
    recipientName: 'Алина С.',
    recipientPhone: '+996 772 90 10 20',
    address: 'БЦ Sphera, самовывоз',
    slot: '12:00 – 15:00',
    surprise: false,
    payment: 'Optima Bank',
    total: 24500,
    status: 'Одобрен, передан курьеру',
    photoDataUrl: './assets/images/roses-101-v2.jpg',
    photoApproval: 'approved',
    clientComment: '',
    itemsSummary: '101 Роза Champagne Cloud + фирменный шоколад'
  },
  {
    id: 'PF-2046',
    createdAt: '2026-12-16 19:10',
    buyerName: 'Данияр М.',
    buyerPhone: '+996 500 22 33 44',
    recipientName: 'Салтанат М.',
    recipientPhone: '+996 500 22 33 45',
    address: '7-й м-н, д. 24',
    slot: '18:00 – 21:00',
    surprise: false,
    payment: 'Элсом',
    total: 6900,
    status: 'Доставлен',
    photoDataUrl: './assets/images/hero-stabilized-v2.jpg',
    photoApproval: 'approved',
    clientComment: '',
    itemsSummary: 'Lunaria & Preserved Rose + фирменный шоколад'
  }
];

export const INITIAL_PROMOS = [
  { code: 'PANDORA10', discountPct: 10, active: true, note: 'Приветственная скидка 10%' },
  { code: 'SPHERA', discountPct: 7, active: true, note: 'Для гостей БЦ Sphera' }
];

export const INITIAL_INQUIRIES = [
  {
    id: 'B2B-101',
    createdAt: '2026-12-16',
    name: 'Асель / Отель Orion',
    phone: '+996 550 77 88 99',
    type: 'Еженедельный флористический декор',
    budget: '45 000 сом / мес',
    comment: 'Нужны 3 композиции на ресепшн и в лобби каждый понедельник.'
  }
];

export const I18N = {
  ru: {
    navCollection: 'Коллекция',
    navAtelier: 'Ателье',
    navAbout: 'О доме',
    navDelivery: 'Доставка',
    btnServices: 'Сервисы',
    btnFavorites: 'Избранное',
    btnCart: 'Корзина',
    ctaWatch: 'Смотреть коллекцию',
    ctaBuild: 'Собрать букет'
  },
  kg: {
    navCollection: 'Коллекция',
    navAtelier: 'Ателье',
    navAbout: 'Үй жөнүндө',
    navDelivery: 'Жеткирүү',
    btnServices: 'Кызматтар',
    btnFavorites: 'Тандалгандар',
    btnCart: 'Себет',
    ctaWatch: 'Коллекцияны көрүү',
    ctaBuild: 'Гүлдесте чогултуу'
  },
  en: {
    navCollection: 'Collection',
    navAtelier: 'Atelier',
    navAbout: 'About',
    navDelivery: 'Delivery',
    btnServices: 'Services',
    btnFavorites: 'Saved',
    btnCart: 'Bag',
    ctaWatch: 'View Collection',
    ctaBuild: 'Custom Bouquet'
  }
};
