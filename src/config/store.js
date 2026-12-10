// Central store settings. Edit these values to match your business.

export const STORE = {
  name: 'De Bonsai',
  tagline: 'Living art, grown with patience.',
  currencyLabel: 'Rs.',

  // Contact details shown across the site
  phone: '+91 071 610 9447',
  email: 'contact@debonsai.com',

  // WhatsApp number in international format, digits only (e.g. 94711234567).
  // Set VITE_WHATSAPP_NUMBER in .env to enable WhatsApp ordering & enquiry buttons.
  whatsapp: (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, ''),

  // Delivery pricing. Leave as null to show "Confirmed with your order".
  deliveryFee: null, // e.g. 450
  freeDeliveryOver: null, // e.g. 15000 -> shows a free-delivery progress bar in the cart

  paymentMethods: [
    { id: 'cod', label: 'Cash on Delivery', description: 'Pay in cash when your tree arrives.' },
    { id: 'bank', label: 'Bank Transfer', description: 'We will share our bank details when we confirm your order.' },
  ],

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
