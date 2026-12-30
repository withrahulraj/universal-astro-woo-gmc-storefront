export interface Known { name?: string; store?: string; place?: string; options?: string[]; service?: boolean; said?: Set<string> }
export function repeats(sentence: string, known?: Known): string;
export function fresh(html: string, known?: Known): string;
export const sentences: (text: string) => string[];
export const sameKey: (text: string) => string;
export const wordCount: (html: string) => number;
export const TORN: RegExp;
