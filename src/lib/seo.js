// SEO helpers shared by the website and scripts/prerender.mjs.
// Keep this file free of browser-only code.
import { SITE } from '../config/site.js';
import { firstImage, priceValue } from './format.js';
import { isSoldOut } from './pricing.js';
import { categoryPath, productPath } from './paths.js';

export { slugify, productPath, categoryPath, findByParam } from './paths.js';

export const absoluteUrl = (path = '/') => (/^https?:\/\//.test(path) ? path : `${SITE.url.replace(/\/$/, '')}${path}`);

const clean = (text) => String(text || '').replace(/\s+/g, ' ').trim();
const sentence = (text) => {
  const t = clean(text);
  return t && !/[.!?]$/.test(t) ? `${t}.` : t;
};

export const truncate = (text, max = 158) => {
  const t = clean(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 80 ? cut.lastIndexOf(' ') : cut.length)}…`;
};

const rs = (n) => `Rs. ${priceValue(n).toLocaleString('en-IN')}`;

export const pageTitle = (title) => (title ? `${title}${SITE.titleSuffix}` : SITE.title);

// ---------- Page metadata ----------

export const homeSeo = () => ({ title: SITE.title, description: SITE.description, path: '/' });

export const shopSeo = ({ category, onSale } = {}) => {
  if (category) {
    return {
      title: pageTitle(`${category} for Sale in Sri Lanka`),
      description: truncate(
        `Shop ${category.toLowerCase()} in Sri Lanka at De Bonsai. Hand-selected plants with prices, photos and care tips. Add your favourites to the cart and request a free quotation.`
      ),
      path: categoryPath(category),
    };
  }
  if (onSale) {
    return {
      title: pageTitle('Bonsai & Plant Offers in Sri Lanka'),
      description: 'Current offers and discounts on bonsai trees and indoor plants at De Bonsai, Sri Lanka. Limited-time prices, request a free quotation.',
      path: '/shop',
    };
  }
  return {
    title: pageTitle('Buy Bonsai Trees & Indoor Plants in Sri Lanka'),
    description:
      'Browse all bonsai trees, Pothos, money plants and indoor plants for sale in Sri Lanka. Filter by price, size and care level, then request a free quotation.',
    path: '/shop',
  };
};

export const productSeo = (plant) => {
  const category = plant.categories?.name;
  const price = plant.pricing?.price ?? priceValue(plant.price);
  return {
    title: pageTitle(`${plant.name} Price in Sri Lanka`),
    description: truncate(
      `${plant.name}${category ? ` (${category})` : ''} for ${rs(price)} at De Bonsai, Sri Lanka. ${sentence(plant.description)} Request a free quotation today.`
    ),
    path: productPath(plant),
    image: firstImage(plant) || SITE.ogImage,
  };
};

export const careGuideSeo = () => ({
  title: pageTitle('Bonsai & Indoor Plant Care Guide'),
  description:
    'How to care for bonsai trees and indoor plants like Pothos (money plant): watering, light, soil, repotting and pruning tips from De Bonsai, Sri Lanka.',
  path: '/care-guide',
});

// ---------- Structured data (JSON-LD) ----------

const orgId = () => absoluteUrl('/#organization');

export const siteJsonLd = () => {
  const { address, geo, openingHours, social } = SITE;
  const sameAs = Object.values(social).filter(Boolean);
  const hasAddress = Object.values(address).some(Boolean);
  const store = {
    '@type': 'Store',
    '@id': orgId(),
    name: SITE.name,
    alternateName: SITE.alternateNames,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/icon-512.png'),
    image: absoluteUrl(SITE.ogImage),
    description: SITE.description,
    telephone: SITE.phone || undefined,
    email: SITE.email || undefined,
    currenciesAccepted: SITE.currency,
    areaServed: { '@type': 'Country', name: SITE.country },
    address: {
      '@type': 'PostalAddress',
      addressCountry: SITE.countryCode,
      ...(hasAddress && {
        streetAddress: address.street || undefined,
        addressLocality: address.city || undefined,
        addressRegion: address.region || undefined,
        postalCode: address.postalCode || undefined,
      }),
    },
    ...(geo.latitude && geo.longitude && { geo: { '@type': 'GeoCoordinates', latitude: geo.latitude, longitude: geo.longitude } }),
    ...(openingHours.length && { openingHours }),
    ...(sameAs.length && { sameAs }),
  };
  const website = {
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    name: SITE.name,
    alternateName: SITE.alternateNames,
    url: absoluteUrl('/'),
    inLanguage: 'en',
    publisher: { '@id': orgId() },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${absoluteUrl('/shop')}?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
  return { '@context': 'https://schema.org', '@graph': [website, store] };
};

export const breadcrumbJsonLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
});

export const productJsonLd = (plant) => {
  const images = (Array.isArray(plant.images) ? plant.images : []).filter(Boolean);
  const price = plant.pricing?.price ?? priceValue(plant.price);
  const offer = plant.pricing?.offer;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: plant.name,
    description: clean(plant.description) || `${plant.name} from De Bonsai, Sri Lanka.`,
    sku: String(plant.id),
    url: absoluteUrl(productPath(plant)),
    ...(images.length && { image: images }),
    ...(plant.categories?.name && { category: plant.categories.name }),
    brand: { '@type': 'Brand', name: SITE.name },
    offers: {
      '@type': 'Offer',
      url: absoluteUrl(productPath(plant)),
      priceCurrency: SITE.currency,
      price: String(price),
      ...(offer?.ends_at && { priceValidUntil: String(offer.ends_at).slice(0, 10) }),
      availability: isSoldOut(plant) ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': orgId() },
      areaServed: SITE.countryCode,
    },
  };
};

export const itemListJsonLd = (plants) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  itemListElement: plants.slice(0, 50).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(productPath(p)), name: p.name })),
});

export const faqJsonLd = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
