// Real brand icons for the methods the checkout accepts. Files are in public/payments/ (see LICENSE.txt there).
const files: Record<string, string> = {
  visa: 'visa', mastercard: 'master', amex: 'american_express', 'american express': 'american_express', discover: 'discover', diners: 'diners_club', 'diners club': 'diners_club',
  jcb: 'jcb', maestro: 'maestro', unionpay: 'unionpay', paypal: 'paypal', 'apple pay': 'apple_pay', 'google pay': 'google_pay', 'shop pay': 'shopify_pay', 'amazon pay': 'amazon',
  venmo: 'venmo', klarna: 'klarna', afterpay: 'afterpay', clearpay: 'clearpay', affirm: 'affirm', sezzle: 'sezzle', ideal: 'ideal', bancontact: 'bancontact', interac: 'interac', upi: 'upi',
};
export const paymentIcon = (name: string) => { const f = files[name.trim().toLowerCase()]; return f ? `/payments/${f}.svg` : null; };
