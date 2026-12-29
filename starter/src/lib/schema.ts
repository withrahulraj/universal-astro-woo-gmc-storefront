import { SITE, store } from './store';
import { plain, type Variant, type WooProduct } from './woocommerce';

const s = store.shipping;
const r = store.returns;
const url = (p: string) => new URL(p, SITE + '/').href;

const returnPolicy = () => {
  if (r.accepted === null || !s.countries.length) return undefined;
  const base = { '@type': 'MerchantReturnPolicy', applicableCountry: s.countries, merchantReturnLink: url('/policies/returns') };
  if (!r.accepted) return { ...base, returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted' };
  if (!r.windowDays) return undefined;
  return {
    ...base, returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: r.windowDays,
    returnMethod: 'https://schema.org/ReturnByMail',
    ...(r.returnShippingPaidBy === 'store' && { returnFees: 'https://schema.org/FreeReturn' }),
    ...(r.returnShippingPaidBy === 'customer' && { returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility' }),
  };
};
const shipping = (price: number, currency: string) => {
  if (s.flatRate === null || !s.countries.length || !s.handlingDays || !s.transitDays || s.currency !== currency) return undefined;
  const rate = s.freeOver !== null && price >= s.freeOver ? 0 : s.flatRate;
  const range = (d: { min: number; max: number }) => ({ '@type': 'QuantitativeValue', minValue: d.min, maxValue: d.max, unitCode: 'DAY' });
  return {
    '@type': 'OfferShippingDetails',
    shippingRate: { '@type': 'MonetaryAmount', value: rate, currency },
    shippingDestination: s.countries.map((c) => ({ '@type': 'DefinedRegion', addressCountry: c })),
    deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: range(s.handlingDays), transitTime: range(s.transitDays) },
  };
};

export const organization = () => ({
  '@context': 'https://schema.org', '@type': 'OnlineStore', name: store.name, url: SITE,
  legalName: store.legalName ?? undefined, logo: store.logo ? url(store.logo) : undefined,
  email: store.contact.email ?? undefined, telephone: store.contact.phone ?? undefined, address: store.contact.address ?? undefined,
  sameAs: store.social.length ? store.social.map((x) => x.url) : undefined, hasMerchantReturnPolicy: returnPolicy(),
});

/** Describes exactly the variant shown on the page. Brand and GTIN appear only when WooCommerce holds real ones. */
export const productSchema = (p: WooProduct, v: Variant) => ({
  '@context': 'https://schema.org', '@type': 'Product',
  name: v.label ? `${p.name}, ${v.label}` : p.name,
  description: plain(p.description || p.short_description).slice(0, 5000) || undefined,
  image: [...new Set([v.image, ...p.images.map((i) => i.src)].filter(Boolean))],
  sku: v.sku || String(v.id), gtin: v.gtin || undefined,
  brand: p.brands?.[0] ? { '@type': 'Brand', name: p.brands[0].name } : undefined,
  aggregateRating: p.review_count > 0 ? { '@type': 'AggregateRating', ratingValue: p.average_rating, reviewCount: p.review_count } : undefined,
  offers: {
    '@type': 'Offer', url: url(`/products/${p.slug}${v.label ? `?variant=${v.id}` : ''}`), price: v.priceRaw, priceCurrency: v.currency,
    availability: `https://schema.org/${v.inStock ? 'InStock' : 'OutOfStock'}`, itemCondition: 'https://schema.org/NewCondition',
    seller: { '@type': 'Organization', name: store.name },
    shippingDetails: shipping(Number(v.priceRaw), v.currency), hasMerchantReturnPolicy: returnPolicy(),
  },
});
export const breadcrumbs = (items: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(path) })),
});
