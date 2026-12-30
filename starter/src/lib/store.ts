import raw from '../../store.config.json';
import defaults from './config-defaults.json';

type Range = { min: number; max: number } | null;
export interface StoreConfig {
  platform: 'woocommerce' | 'shopify'; target: 'astro' | 'shopify' | 'wordpress';
  siteUrl: string; wooUrl: string; name: string; legalName: string | null;
  tagline: string | null; description: string | null; logo: string | null;
  locale: string; announcement: string | null;
  contact: { email: string | null; phone: string | null; address: string | null; hours: string | null; formEndpoint: string | null; replyTime: string | null };
  social: { label: string; url: string }[];
  shipping: {
    countries: string[]; shipsFrom: string | null; handlingDays: Range; transitDays: Range;
    flatRate: number | null; freeOver: number | null; currency: string; notes: string[]; cutoff: string | null; taxNote: string | null;
  };
  returns: {
    accepted: boolean | null; windowDays: number | null; returnShippingPaidBy: 'customer' | 'store' | null;
    restockingFeePercent: number | null; refundDays: number | null; notes: string[];
    exchanges: boolean | null; nonReturnable: string[] | null; cancelHours: number | null; address: string | null;
  };
  tracking: { carriers: string[]; statusUrl: string | null };
  payments: string[]; policiesUpdated: string | null; cart: boolean;
  products: { ownerConfirmedNoIdentifiers: boolean; feedIdPrefix: string; vendorIsBrand: boolean; fixes: Record<string, { description?: string; alt?: string[] }>; hidePhotos: string[]; keptPhotos: string[]; provenClaims: string[] };
  /** Set by `npm run lock`: visitors see "opening soon", only the private link shows the store. */
  locked: string | null;
  /** What a search for the name, address and phone found. See docs/identity.md */
  business: { searchedOn: string | null; found: string[]; sameTrade: boolean | null; pending: Record<string, unknown> | null; listing: { phone: string | null; email: string | null; page: string | null }; proof: { kind: string; seen: string; on: string; from?: string } | null };
  copy: {
    heroHeading: string | null; heroBody: string | null; heroCta: string; heroImage: string | null; heroImageAlt: string; heroProducts?: string[]; featuredProducts?: string[];
    storyHeading: string | null; storyBody: string | null;
    categoryNames: Record<string, string>; spotlight: { slug: string; heading: string; body: string } | null;
    lookbook: { slug: string; caption: string; photo?: number }[]; colorsHeading: string | null; colors: { name: string; hex: string; href: string; slug?: string }[];
    info: { heading: string; body: string; points?: string[]; slug?: string; image?: string; alt?: string; link?: { label: string; href: string } }[];
    values: { icon: string; title: string; body: string }[]; about: string[]; faq: { q: string; a: string }[]; categoryIntros: Record<string, string>;
    /** Measurements from the maker or the owner, never estimated. source says where they come from. */
    sizeCharts: { title: string; match: string[]; columns: string[]; rows: string[][]; note?: string; source: string }[]; sizeIntro: string | null; measure: string[];
    guides: { slug: string; title: string; summary: string; sections: { heading: string; body: string }[]; link?: { label: string; href: string } }[];
  };
  design: {
    preset: string | null; sections: string[]; hero: string; card: string; header: string; menu: string;
    product: { gallery: string; buy: string; details: string; side: string; facts: string; story: string; highlights: boolean; related: boolean };
    photos: string; featured: string; categories: string; footer: string;
    colors: Record<'bg' | 'surface' | 'ink' | 'muted' | 'line' | 'accent' | 'accentInk', string>;
    fonts: { display: string; body: string };
    displayWeight: number; displayTracking: string; displayCase: string; radius: string;
  };
}

// Fields that a config written for an older version does not have yet come from config-defaults.json.
type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => !!v && typeof v === 'object' && !Array.isArray(v);
const merge = (base: Json, over: Json): Json => ({ ...base, ...Object.fromEntries(Object.entries(over).map(([k, v]) => [k, isObject(base[k]) && isObject(v) ? merge(base[k] as Json, v) : v])) });
export const store = merge(defaults, raw) as unknown as StoreConfig;
export const SITE = store.siteUrl.replace(/\/$/, '');
export const SHOPIFY = store.platform === 'shopify';
/** Origin of the WooCommerce or Shopify store that holds the products and the checkout. */
export const WOO = (import.meta.env.PUBLIC_WP_URL || (store.wooUrl.replace('://www.', '://') === store.siteUrl.replace('://www.', '://') ? store.siteUrl : store.wooUrl)).replace(/\/$/, '');

/** The storefront and WordPress share one address. See docs/deploy.md, "One domain". */
const bare = (u: string) => u.replace(/\/$/, '').replace(/^(https?:\/\/)www\./, '$1');
export const ONE_DOMAIN = !SHOPIFY && bare(SITE) === bare(store.wooUrl);

/** Short menu label for a category whose WooCommerce name is long. */
export const categoryName = (c: { slug: string; name: string }) => store.copy.categoryNames[c.slug] ?? c.name;

/** Better product text that the agent wrote from facts of this store: products.fixes. See docs/copywriting.md */
export const fixOf = (slug: string) => store.products.fixes[slug];
/** Photos that do not belong to the product (products.hidePhotos) stay out of the pages, the product data and the feed. */
export const showPhoto = (i: { src: string }) => !store.products.hidePhotos.some((x) => x && i.src.includes(x));

export const days = (r: Range) =>
  !r ? null : r.min === r.max ? `${r.min} business ${r.min === 1 ? 'day' : 'days'}` : `${r.min}–${r.max} business days`;
export const money = (n: number, currency = store.shipping.currency) =>
  new Intl.NumberFormat(store.locale, { style: 'currency', currency }).format(n);
export const countryName = (code: string) =>
  new Intl.DisplayNames([store.locale], { type: 'region' }).of(code) ?? code;

export const shippingLine = () => {
  const s = store.shipping;
  if (s.freeOver === 0 || (s.flatRate === 0 && s.freeOver === null)) return 'Free shipping on every order';
  if (s.flatRate !== null && s.freeOver !== null) return `${money(s.flatRate)} shipping, free over ${money(s.freeOver)}`;
  if (s.flatRate !== null) return `${money(s.flatRate)} flat-rate shipping`;
  return null;
};
export const returnsLine = () => {
  const r = store.returns;
  if (r.accepted === false) return 'All sales are final';
  return r.accepted && r.windowDays ? `${r.windowDays}-day returns` : null;
};

/** Where "Buy now" sends the form, and the start of the cart's checkout link. */
const PAY = ONE_DOMAIN ? '' : WOO;
export const BUY_ACTION = SHOPIFY ? '/buy' : `${PAY}/checkout/`;
export const CART_LINK = SHOPIFY ? `${WOO}/cart/` : `${PAY}/checkout-link/?products=`;

/** Adds true store facts to a description that is too short for Google. */
export const seoText = (text: string | null | undefined, extra: (string | null | undefined)[] = []) => {
  let out = (text ?? '').trim();
  for (const x of [...extra, shippingLine(), returnsLine(), store.description]) if (out.length < 90 && x) out = `${out}${out && !/[.!?]$/.test(out) ? '.' : ''} ${x}`.trim();
  return /[.!?…]$/.test(out) ? out : `${out}.`;
};

/** The trust strip: only facts from the store's own settings, never slogans. */
export const trustFacts = () => {
  const s = store.shipping, r = store.returns, c = store.contact;
  return [
    shippingLine() && { icon: 'truck', title: shippingLine()!, body: s.transitDays ? `Delivery in ${days(s.transitDays)} after handling` : '', href: '/policies/shipping' },
    returnsLine() && { icon: 'returns', title: returnsLine()!, body: r.returnShippingPaidBy === 'store' ? 'We pay for return shipping' : r.refundDays ? `Refund within ${r.refundDays} business days of the return` : 'See how returns work', href: '/policies/returns' },
    store.payments.length > 0 && { icon: 'lock', title: 'Encrypted checkout', body: `${store.payments.slice(0, 3).join(', ')}${store.payments.length > 3 ? ' and more' : ''}`, href: '/policies/payment' },
    (c.phone || c.email) && { icon: 'headset', title: 'Questions? Ask us', body: (c.hours && c.hours.length <= 60 ? c.hours : null) ?? c.phone ?? c.email!, href: '/contact' },
  ].filter((x) => !!x);
};

export const policies = {
  shipping: 'Shipping policy',
  returns: 'Returns and refunds',
  payment: 'Payment policy',
  privacy: 'Privacy policy',
  terms: 'Terms of service',
} as const;
