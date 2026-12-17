import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_PROMOS,
  DELIVERY_SLOTS,
  INITIAL_INQUIRIES
} from './data.js';

const STORAGE_KEY = 'pandora_flowers_state_v2';

const defaultState = {
  lang: 'ru',
  products: INITIAL_PRODUCTS,
  orders: INITIAL_ORDERS,
  promos: INITIAL_PROMOS,
  slots: DELIVERY_SLOTS,
  inquiries: INITIAL_INQUIRIES,
  cart: [],
  favorites: [],
  loyalty: {
    points: 450,
    totalSpent: 32000, // 5% tier demo
    usePoints: false
  },
  appliedPromo: null,
  reminders: [
    { id: 'rem-1', title: 'День рождения мамы', date: '2026-12-28' }
  ]
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed
    };
  } catch {
    return structuredClone(defaultState);
  }
}

export const store = {
  state: loadState(),
  listeners: new Set(),

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore quota errors in demo mode
    }
    this.listeners.forEach((fn) => fn(this.state));
  },

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },

  resetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    this.state = structuredClone(defaultState);
    this.save();
  }
};
