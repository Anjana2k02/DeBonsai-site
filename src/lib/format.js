import { STORE } from '../config/store.js';

export const priceValue = (price) => {
  const n = Number(String(price ?? '').replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

export const formatPrice = (price) =>
  `${STORE.currencyLabel} ${priceValue(price).toLocaleString('en-IN')}`;

export const dateValue = (createdAt) => {
  const t = new Date(createdAt).getTime();
  return Number.isFinite(t) ? t : 0;
};

const DAY = 24 * 60 * 60 * 1000;
export const isNew = (createdAt, days = 30) => {
  const t = dateValue(createdAt);
  return t > 0 && Date.now() - t < days * DAY;
};

export const firstImage = (plant) =>
  Array.isArray(plant?.images) && plant.images.length > 0 ? plant.images[0] : null;
