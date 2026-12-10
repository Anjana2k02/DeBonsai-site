// Clean, readable URLs for products and categories.

export const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

export const productPath = (plant) => {
  const slug = slugify(plant.name);
  return `/product/${plant.id}${slug ? `-${slug}` : ''}`;
};

export const categoryPath = (name) => `/category/${slugify(name)}`;

// Finds a plant from a URL part like "12-chinese-elm" (or just "12").
export const findByParam = (list, param) => {
  const p = String(param || '');
  return list.find((x) => String(x.id) === p || p.startsWith(`${x.id}-`));
};
