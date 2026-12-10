// Central store settings. Edit these values to match your business.
// Name, contact details and social links live in ./site.js.
import { SITE } from './site.js';

export const STORE = {
  name: SITE.name,
  tagline: 'Living art, grown with patience.',
  currencyLabel: 'Rs.',

  // Contact details shown across the site
  phone: SITE.phone,
  email: SITE.email,

  // WhatsApp number in international format, digits only (e.g. 94711234567).
  // Set WHATSAPP_NUMBER in .env to enable the WhatsApp buttons.
  whatsapp: String((import.meta.env && import.meta.env.WHATSAPP_NUMBER) || '').replace(/\D/g, ''),

  // How long it usually takes you to reply to a quotation request (shown to customers).
  replyTime: '', // e.g. 'within 24 hours'. Leave empty to hide.

  // Ways a customer can ask to be contacted about their quotation.
  contactMethods: ['WhatsApp', 'Phone call', 'Email'],

  social: SITE.social,
};

export const whatsappLink = (message) =>
  STORE.whatsapp
    ? `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(message)}`
    : null;
