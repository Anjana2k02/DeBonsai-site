// Website & SEO settings. Shared by the website and the build step that
// generates the HTML pages Google reads (scripts/prerender.mjs).

export const SITE = {
  // Your live address. Change this when you connect your own domain (e.g. https://debonsai.lk).
  url: 'https://de-bonsai-site.vercel.app',

  name: 'De Bonsai',
  alternateNames: ['DeBonsai', 'De Bonsai Sri Lanka'],
  country: 'Sri Lanka',
  countryCode: 'LK',
  currency: 'LKR',
  locale: 'en_LK',

  title: 'De Bonsai | Bonsai Trees & Indoor Plants in Sri Lanka',
  titleSuffix: ' | De Bonsai',
  description:
    'Bonsai trees and indoor plants in Sri Lanka. Shop hand-selected bonsai, Pothos, money plants and easy-care houseplants, see prices and request a free quotation from De Bonsai.',
  ogImage: '/og-image.jpg',

  // Contact details shown on the site and given to Google.
  phone: '+91 071 610 9447',
  email: 'contact@debonsai.com',

  // Your shop / nursery location. Filling these in helps you appear in
  // local searches and on Google Maps. Leave empty to leave them out.
  address: {
    street: '',
    city: '',
    region: '', // e.g. Western Province
    postalCode: '',
  },
  geo: { latitude: null, longitude: null },
  openingHours: [], // e.g. ['Mo-Sa 08:30-18:00']

  // Social profiles (also used by Google to connect your brand).
  social: {
    facebook: '',
    instagram: '',
    tiktok: '',
  },
};
