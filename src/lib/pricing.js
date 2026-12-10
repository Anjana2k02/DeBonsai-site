import { dateValue, priceValue } from './format.js';
import { categoryPath } from './paths.js';

const num = (v) => (v === null || v === undefined || v === '' ? null : priceValue(v));

export const isOfferRunning = (offer, now = Date.now()) =>
  offer.is_active !== false &&
  (!offer.starts_at || dateValue(offer.starts_at) <= now) &&
  (!offer.ends_at || dateValue(offer.ends_at) > now);

const categoryIdOf = (plant) => plant.category_id ?? plant.categories?.id;

export const offerAppliesTo = (offer, plant) => {
  if (offer.plant_id != null) return String(offer.plant_id) === String(plant.id);
  if (offer.category_id != null) return String(offer.category_id) === String(categoryIdOf(plant));
  return true; // store-wide
};

export const offerLabel = (offer) =>
  offer.discount_type === 'fixed'
    ? `Rs. ${priceValue(offer.discount_value).toLocaleString('en-IN')} OFF`
    : `${priceValue(offer.discount_value)}% OFF`;

// Best price for a plant from its own sale_price and any running offer (offers do not stack).
export const computePricing = (plant, offers = []) => {
  const original = priceValue(plant.price);
  let price = original;
  let offer = null;

  const sale = num(plant.sale_price);
  if (sale !== null && sale > 0 && sale < price) price = sale;

  for (const o of offers) {
    if (!isOfferRunning(o) || !offerAppliesTo(o, plant)) continue;
    const value = priceValue(o.discount_value);
    const discounted = Math.max(0, Math.round(o.discount_type === 'fixed' ? original - value : original * (1 - value / 100)));
    if (discounted < price) {
      price = discounted;
      offer = o;
    }
  }

  return {
    price,
    original,
    onSale: price < original,
    percentOff: original > 0 ? Math.round((1 - price / original) * 100) : 0,
    offer,
  };
};

// Stock: empty = unlimited, 0 = sold out.
export const stockOf = (plant) => {
  const s = plant.stock;
  if (s === null || s === undefined || s === '') return null;
  const n = Number(s);
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : null;
};
export const maxQtyFor = (plant) => Math.min(stockOf(plant) ?? 99, 99);
export const isSoldOut = (plant) => stockOf(plant) === 0;
export const isLowStock = (plant) => {
  const s = stockOf(plant);
  return s !== null && s > 0 && s <= 3;
};

// Where an offer banner should take the customer.
export const offerHref = (offer, categories = []) => {
  if (offer.plant_id != null) return `/product/${offer.plant_id}`; // the product page adds the name to the URL
  if (offer.category_id != null) {
    const cat = categories.find((c) => String(c.id) === String(offer.category_id));
    if (cat) return `${categoryPath(cat.name)}?sale=1`;
  }
  return '/shop?sale=1';
};

export const timeLeft = (endsAt) => {
  const ms = dateValue(endsAt) - Date.now();
  if (!endsAt || ms <= 0) return null;
  const days = Math.floor(ms / 864e5);
  const hours = Math.floor((ms % 864e5) / 36e5);
  if (days > 0) return `${days} day${days > 1 ? 's' : ''}${hours ? ` ${hours}h` : ''}`;
  const mins = Math.floor((ms % 36e5) / 6e4);
  return `${hours}h ${mins}m`;
};
