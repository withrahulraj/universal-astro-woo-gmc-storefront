export interface PolicyPage { key: string; title: string; description: string; intro: string; short: [string, string][]; sections: { id: string; title: string; html: string }[] }
export const LINKS: Record<'astro' | 'shopify' | 'wordpress', Record<string, string>>;
export function buildPages(store: unknown, links?: Record<string, string>): { policies: Record<'shipping' | 'returns' | 'payment' | 'privacy' | 'terms', PolicyPage>; extra: { key: string; title: string; html: string }[]; faqItems: [string, string][] };
export const hourLines: (hours: string | null | undefined) => string[];
