import raw from '../../store.config.json';

type Range = { min: number; max: number } | null;
export interface StoreConfig {
  siteUrl: string; wooUrl: string; name: string; legalName: string | null;
  tagline: string | null; description: string | null; logo: string | null;
  locale: string; announcement: string | null;
  contact: { email: string | null; phone: string | null; address: string | null; hours: string | null; formEndpoint: string | null };
  social: { label: string; url: string }[];
  shipping: {
    countries: string[]; shipsFrom: string | null; handlingDays: Range; transitDays: Range;
    flatRate: number | null; freeOver: number | null; currency: string; notes: string[];
  };
  returns: {
    accepted: boolean | null; windowDays: number | null; returnShippingPaidBy: 'customer' | 'store' | null;
    restockingFeePercent: number | null; refundDays: number | null; notes: string[];
  };
  payments: string[]; policiesUpdated: string | null; cart: boolean;
  products: { ownerConfirmedNoIdentifiers: boolean; feedIdPrefix: string };
  copy: {
    heroHeading: string | null; heroBody: string | null; heroCta: string; heroImage: string | null; heroImageAlt: string;
    storyHeading: string | null; storyBody: string | null;
    values: { icon: string; title: string; body: string }[]; about: string[]; faq: { q: string; a: string }[];
  };
  design: {
    preset: string | null; sections: string[]; hero: string; card: string; gallery: string; header: string;
    colors: Record<'bg' | 'surface' | 'ink' | 'muted' | 'line' | 'accent' | 'accentInk', string>;
    fonts: { display: string; body: string };
    displayWeight: number; displayTracking: string; displayCase: string; radius: string;
  };
}

export const store = raw as unknown as StoreConfig;
export const SITE = store.siteUrl.replace(/\/$/, '');
export const WOO = (import.meta.env.PUBLIC_WP_URL || store.wooUrl).replace(/\/$/, '');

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

export const policies = {
  shipping: 'Shipping policy',
  returns: 'Returns and refunds',
  privacy: 'Privacy policy',
  terms: 'Terms of service',
} as const;
