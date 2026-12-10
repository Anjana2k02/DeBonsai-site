// Runs after `vite build`. Creates an HTML file for every public page with its own
// title, description, canonical URL, structured data and readable content, plus
// sitemap.xml and robots.txt. Search engines read these files directly; visitors get
// the normal React app on top. Products come live from Supabase at build time, so
// redeploy (or use a Vercel deploy hook) after adding new plants.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';
import { SITE } from '../src/config/site.js';
import { careEssentials, careFaqs, homeFaqs, pothosTips } from '../src/data/content.js';
import { firstImage } from '../src/lib/format.js';
import { computePricing, isOfferRunning, isSoldOut } from '../src/lib/pricing.js';
import {
  absoluteUrl, breadcrumbJsonLd, careGuideSeo, categoryPath, faqJsonLd, homeSeo, itemListJsonLd,
  productJsonLd, productPath, productSeo, shopSeo, siteJsonLd, slugify,
} from '../src/lib/seo.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const env = loadEnv('production', root, '');

const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rs = (n) => `Rs. ${Number(n || 0).toLocaleString('en-IN')}`;
const jsonLdTag = (data, id) =>
  `<script type="application/ld+json"${id ? ` id="${id}"` : ''}>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

// ---------- Data ----------
const fetchTable = async (query) => {
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${query}`, {
    headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: `Bearer ${env.SUPABASE_ANON_KEY}` },
  });
  if (!res.ok) throw new Error(`${query.split('?')[0]}: HTTP ${res.status}`);
  return res.json();
};

let plants = [];
let categories = [];
if (env.SUPABASE_URL && env.SUPABASE_ANON_KEY) {
  try {
    const [p, c, o] = await Promise.all([
      fetchTable('plants?select=*,categories(*)&order=created_at.desc'),
      fetchTable('categories?select=*&order=name.asc'),
      fetchTable('offers?select=*').catch(() => []),
    ]);
    const offers = o.filter((x) => isOfferRunning(x));
    plants = p.filter((x) => x.is_active !== false).map((x) => ({ ...x, pricing: computePricing(x, offers) }));
    categories = c;
  } catch (e) {
    console.warn(`[prerender] Could not load products from Supabase (${e.message}). Building static pages only.`);
  }
} else {
  console.warn('[prerender] SUPABASE_URL / SUPABASE_ANON_KEY not set. Building static pages only.');
}

const categoryNames = [...new Set([...categories.map((c) => c.name), ...plants.map((p) => p.categories?.name)].filter(Boolean))];
const usedCategories = categoryNames.filter((n) => plants.some((p) => p.categories?.name === n));

// ---------- HTML ----------
const template = await readFile(path.join(dist, 'index.html'), 'utf8');

const headFor = ({ title, description, path: pagePath, image, noindex, jsonLd = [], preload }) => {
  const url = pagePath ? absoluteUrl(pagePath) : null;
  const img = absoluteUrl(image || SITE.ogImage);
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />`,
    url && `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    url && `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    !image && `<meta property="og:image:width" content="1200" />`,
    !image && `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(img)}" />`,
    env.SUPABASE_URL && `<link rel="preconnect" href="${esc(env.SUPABASE_URL)}" crossorigin />`,
    preload && `<link rel="preload" as="image" href="${esc(preload)}" fetchpriority="high" />`,
    jsonLdTag(siteJsonLd(), 'site-jsonld'),
    jsonLd.length ? jsonLdTag(jsonLd, 'page-jsonld') : '',
  ]
    .filter(Boolean)
    .join('\n    ');
};

// Simple readable page shown until the app loads (and what crawlers read first).
const shell = (inner) => `<style>#seo-page h1{font-family:Fraunces,Georgia,serif;font-size:40px;line-height:1.1;margin:14px 0;color:#1d3527}#seo-page h2{font-family:Fraunces,Georgia,serif;font-size:26px;margin:32px 0 10px;color:#1d3527}#seo-page h3{font-size:18px;font-weight:600;margin:18px 0 4px}#seo-page p{margin:8px 0}#seo-page a{color:#1d3527}#seo-page ul{padding-left:20px;margin:8px 0}#seo-page img{max-width:480px}</style>
<div id="seo-page" style="max-width:1100px;margin:0 auto;padding:32px 20px;font-family:Outfit,system-ui,sans-serif;color:#1c1b18;line-height:1.6">
<header style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:28px">
<a href="/" style="font-family:Fraunces,Georgia,serif;font-size:24px;font-weight:600;color:#1d3527;text-decoration:none">${esc(SITE.name)}</a>
<nav style="display:flex;gap:18px;flex-wrap:wrap"><a href="/">Home</a><a href="/shop">Shop</a>${usedCategories
  .map((n) => `<a href="${categoryPath(n)}">${esc(n)}</a>`)
  .join('')}<a href="/care-guide">Care guide</a></nav>
</header>
<main>${inner}</main>
<footer style="margin-top:40px;font-size:14px;color:#555">${esc(SITE.name)}: bonsai trees &amp; indoor plants in ${esc(SITE.country)}. Phone ${esc(SITE.phone)} · ${esc(SITE.email)}</footer>
</div>`;

const productList = (list) =>
  list.length
    ? `<ul style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px;list-style:none;padding:0">${list
        .map((p) => {
          const img = firstImage(p);
          return `<li><a href="${productPath(p)}" style="color:#1d3527">${
            img ? `<img src="${esc(img)}" alt="${esc(p.name)}" width="200" height="250" loading="lazy" style="width:100%;height:auto;aspect-ratio:4/5;object-fit:cover;border-radius:16px" />` : ''
          }<strong style="display:block">${esc(p.name)}</strong></a>${p.categories?.name ? `<span>${esc(p.categories.name)}</span> · ` : ''}<span>${rs(
            p.pricing.price
          )}</span>${isSoldOut(p) ? ' · Sold out' : ''}</li>`;
        })
        .join('')}</ul>`
    : '<p>Browse our collection of bonsai trees and indoor plants.</p>';

const faqHtml = (faqs) => faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('');

const pages = [];
const add = (file, seo, body) => pages.push({ file, seo, body });

// Home
add('index.html', { ...homeSeo(), image: null, preload: '/landing.avif', jsonLd: [faqJsonLd(homeFaqs), ...(plants.length ? [itemListJsonLd(plants)] : [])] }, shell(`
<h1>Bonsai trees &amp; indoor plants in Sri Lanka</h1>
<p>${esc(SITE.description)}</p>
<p><a href="/shop">Shop all plants</a> · <a href="/care-guide">Bonsai &amp; indoor plant care guide</a></p>
<h2>New arrivals</h2>${productList(plants.slice(0, 12))}
<h2>Bonsai, Pothos &amp; indoor plants in Sri Lanka</h2>
<p>De Bonsai brings the ancient art of bonsai and the simple joy of houseplants to homes and offices across Sri Lanka. Whether you are looking for a statement bonsai tree, a lucky money plant (Pothos) for your desk or a low-light indoor plant for your apartment, every plant is chosen by hand and comes with friendly care advice.</p>
<h2>Frequently asked questions</h2>${faqHtml(homeFaqs)}`));

// Shop
const shop = shopSeo();
add('shop.html', { ...shop, jsonLd: [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }]), ...(plants.length ? [itemListJsonLd(plants)] : [])] }, shell(`
<h1>Bonsai trees &amp; indoor plants</h1>
<p>Hand-selected bonsai, Pothos, money plants and indoor plants in Sri Lanka. See prices and request a free quotation.</p>
${productList(plants)}`));

// Categories
for (const name of usedCategories) {
  const list = plants.filter((p) => p.categories?.name === name);
  const info = categories.find((c) => c.name === name);
  const seo = shopSeo({ category: name });
  add(`category/${slugify(name)}.html`, {
    ...seo,
    ...(info?.description && { description: info.description.slice(0, 158) }),
    image: info?.image_url || firstImage(list[0]),
    jsonLd: [
      breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name, path: categoryPath(name) }]),
      itemListJsonLd(list),
    ],
  }, shell(`
<h1>${esc(name)}</h1>
<p>${esc(info?.description || `Browse our ${name.toLowerCase()} in Sri Lanka, each one hand-selected for health and character.`)}</p>
${productList(list)}`));
}

// Products
for (const p of plants) {
  const seo = productSeo(p);
  const cat = p.categories?.name;
  const images = (Array.isArray(p.images) ? p.images : []).filter(Boolean);
  const details = [['Category', cat], ['Size', p.size], ['Care level', p.care_level], ['Placement', p.placement], ['Age', p.age_years && `${p.age_years} years`]].filter(([, v]) => v);
  add(`product/${productPath(p).replace('/product/', '')}.html`, {
    ...seo,
    preload: images[0],
    jsonLd: [
      productJsonLd(p),
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Shop', path: '/shop' },
        ...(cat ? [{ name: cat, path: categoryPath(cat) }] : []),
        { name: p.name, path: productPath(p) },
      ]),
    ],
  }, shell(`
<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/shop">Shop</a>${cat ? ` / <a href="${categoryPath(cat)}">${esc(cat)}</a>` : ''}</nav>
<h1>${esc(p.name)}</h1>
${images.map((src, i) => `<img src="${esc(src)}" alt="${esc(i ? `${p.name} photo ${i + 1}` : p.name)}" width="480" height="480" style="max-width:100%;height:auto;border-radius:20px" />`).join('')}
<p><strong>${rs(p.pricing.price)}</strong>${p.pricing.onSale ? ` <s>${rs(p.pricing.original)}</s>` : ''}${isSoldOut(p) ? ' · Sold out' : ''}</p>
${p.description ? `<p>${esc(p.description)}</p>` : ''}
${details.length ? `<ul>${details.map(([k, v]) => `<li>${esc(k)}: ${esc(v)}</li>`).join('')}</ul>` : ''}
<p><a href="/request-quote">Request a free quotation</a></p>`));
}

// Care guide
add('care-guide.html', { ...careGuideSeo(), jsonLd: [faqJsonLd(careFaqs)] }, shell(`
<h1>Bonsai &amp; indoor plant care guide</h1>
${careEssentials.map((c) => `<h2>${esc(c.title)}</h2><ul>${c.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`).join('')}
<h2>Pothos &amp; money plant care</h2>
${pothosTips.map((t) => `<h3>${esc(t.title)}</h3><p>${esc(t.text)}</p>`).join('')}
${faqHtml(careFaqs)}`));

// Generic app shell for every other address (new products, quote pages, 404).
add('shell.html', { title: SITE.title, description: SITE.description }, '');

for (const { file, seo, body } of pages) {
  const html = template
    .replace(/<!-- seo:start[\s\S]*?<!-- seo:end -->/, headFor(seo))
    .replace('<!--app-->', body);
  const out = path.join(dist, file);
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, html);
}

// ---------- sitemap.xml & robots.txt ----------
const today = new Date().toISOString().slice(0, 10);
const urls = [
  { loc: '/', priority: '1.0', changefreq: 'daily' },
  { loc: '/shop', priority: '0.9', changefreq: 'daily' },
  ...usedCategories.map((n) => ({ loc: categoryPath(n), priority: '0.8', changefreq: 'weekly' })),
  ...plants.map((p) => ({
    loc: productPath(p),
    priority: '0.7',
    changefreq: 'weekly',
    lastmod: String(p.updated_at || p.created_at || '').slice(0, 10) || today,
    images: (Array.isArray(p.images) ? p.images : []).filter(Boolean),
    name: p.name,
  })),
  { loc: '/care-guide', priority: '0.6', changefreq: 'monthly' },
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map(
    (u) => `  <url>
    <loc>${esc(absoluteUrl(u.loc))}</loc>
    <lastmod>${u.lastmod || today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${(u.images || [])
      .map((src) => `\n    <image:image><image:loc>${esc(src)}</image:loc></image:image>`)
      .join('')}
  </url>`
  )
  .join('\n')}
</urlset>
`;
await writeFile(path.join(dist, 'sitemap.xml'), sitemap);
await writeFile(
  path.join(dist, 'robots.txt'),
  `User-agent: *
Allow: /
Disallow: /request-quote
Disallow: /quote-sent

Sitemap: ${absoluteUrl('/sitemap.xml')}
`
);

console.log(`[prerender] ${pages.length} pages, ${urls.length} sitemap URLs (${plants.length} products, ${usedCategories.length} categories).`);
