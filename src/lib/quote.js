import { STORE } from '../config/store';
import { formatPrice } from './format';

export const LAST_QUOTE_KEY = 'debonsai-last-quote';

export const makeQuoteRef = () => {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `Q-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
};

// WhatsApp text listing the requested plants (and the customer's details if known).
export const quoteMessage = (items, { ref, customer } = {}) =>
  [
    `Hi ${STORE.name}, I'd like a quotation for these plants:`,
    ref ? `Request: ${ref}` : '',
    '',
    ...items.map((i) => `• ${i.qty} × ${i.name} (${formatPrice(i.price)} each)`),
    '',
    `Estimated total: ${formatPrice(items.reduce((s, i) => s + i.price * i.qty, 0))}`,
    customer ? '' : null,
    customer ? `Name: ${customer.name}` : null,
    customer ? `Phone: ${customer.phone}` : null,
    customer?.email ? `Email: ${customer.email}` : null,
    customer ? `Location: ${[customer.address, customer.city].filter(Boolean).join(', ')}` : null,
    customer?.contactMethod ? `Preferred contact: ${customer.contactMethod}` : null,
    customer?.message ? `Message: ${customer.message}` : null,
  ]
    .filter((l) => l !== null)
    .filter((l, i, arr) => !(l === '' && (i === 0 || arr[i - 1] === '')))
    .join('\n')
    .trim();
