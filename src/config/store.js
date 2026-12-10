// Central store settings. Edit these values to match your business.

export const STORE = {
  name: 'De Bonsai',
  tagline: 'Living art, grown with patience.',
  currencyLabel: 'Rs.',

  // Contact details shown across the site
  phone: '+91 071 610 9447',
  email: 'contact@debonsai.com',

  // WhatsApp number in international format, digits only (e.g. 94711234567).
  // Set VITE_WHATSAPP_NUMBER in .env to enable the WhatsApp buttons.
  whatsapp: (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, ''),

  // How long it usually takes you to reply to a quotation request (shown to customers).
  replyTime: '', // e.g. 'within 24 hours'. Leave empty to hide.

  // Ways a customer can ask to be contacted about their quotation.
  contactMethods: ['WhatsApp', 'Phone call', 'Email'],

  // Social profile URLs. Empty links are hidden.
  social: {
    facebook: '',
    instagram: '',
  },
};

export const whatsappLink = (message) =>
  STORE.whatsapp
    ? `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(message)}`
    : null;
