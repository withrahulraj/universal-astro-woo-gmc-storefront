// Browser cart. Stores ids and quantities only: names and prices are always re-read from WooCommerce.
const KEY = 'cart-v1';
export type Cart = Record<string, number>;
let memory: Cart = {};
export const readCart = (): Cart => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch { return memory; }
};
export const writeCart = (c: Cart) => {
  memory = c;
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* private mode: this page only */ }
  dispatchEvent(new CustomEvent('cart:change'));
};
export const setQty = (id: string | number, qty: number) => {
  const c = readCart();
  if (qty > 0) c[id] = Math.min(99, Math.floor(qty)); else delete c[id];
  writeCart(c);
};
export const addToCart = (id: string | number, qty: number) => setQty(id, (readCart()[id] ?? 0) + qty);
export const cartCount = () => Object.values(readCart()).reduce((a, b) => a + b, 0);
