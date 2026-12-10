import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { breadcrumbJsonLd, categoryPath, itemListJsonLd, shopSeo, slugify } from '../lib/seo';
import { useSeo } from '../lib/useSeo';
import { useStore } from '../context/StoreContext';
import { dateValue, formatPrice } from '../lib/format';
import { isSoldOut } from '../lib/pricing';
import { ProductGrid } from '../components/ProductCard';
import SortMenu from '../components/SortMenu';
import { Eyebrow } from '../components/SectionHeading';
import { CheckIcon, CloseIcon, FilterIcon, SearchIcon } from '../components/Icons';

const sorters = {
  featured: (a, b) => Number(!!b.is_featured) - Number(!!a.is_featured) || dateValue(b.created_at) - dateValue(a.created_at),
  newest: (a, b) => dateValue(b.created_at) - dateValue(a.created_at),
  'price-asc': (a, b) => a.pricing.price - b.pricing.price,
  'price-desc': (a, b) => b.pricing.price - a.pricing.price,
  discount: (a, b) => b.pricing.percentOff - a.pricing.percentOff || a.pricing.price - b.pricing.price,
};
const sortOptions = [
  { value: 'featured', label: 'Featured', hint: 'Our picks first' },
  { value: 'newest', label: 'Newest first', hint: 'Latest arrivals' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'discount', label: 'Biggest discount', hint: 'Best deals first' },
];

// Multi-select filters built from the values entered in Supabase.
const facets = [
  { key: 'size', label: 'Size' },
  { key: 'care', field: 'care_level', label: 'Care level' },
  { key: 'placement', label: 'Placement' },
];
const fieldOf = (f) => f.field || f.key;

const readList = (params, key) => (params.get(key) || '').split(',').filter(Boolean);

const Toggle = ({ checked, onChange, label, count }) => (
  <button type="button" onClick={onChange} className="w-full flex items-center gap-3 py-1.5 text-left text-[15px] text-ink/75 hover:text-forest" aria-pressed={checked}>
    <span className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${checked ? 'bg-forest border-forest text-white' : 'border-sand bg-white'}`}>
      {checked && <CheckIcon className="w-3.5 h-3.5" strokeWidth={3} />}
    </span>
    <span className="flex-1">{label}</span>
    {count !== undefined && <span className="text-xs text-ink/40">{count}</span>}
  </button>
);

const Group = ({ title, children }) => (
  <div className="py-5 border-b border-sand last:border-0">
    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50 mb-3">{title}</h3>
    {children}
  </div>
);

const PriceRange = ({ min, max, bounds, onApply }) => {
  const [lo, setLo] = useState(min);
  const [hi, setHi] = useState(max);
  useEffect(() => setLo(min), [min]);
  useEffect(() => setHi(max), [max]);
  const apply = () => onApply(lo, hi);
  const input = 'w-full bg-white border border-sand rounded-xl px-3 py-2.5 text-sm outline-none focus:border-moss';
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <input type="number" inputMode="numeric" min="0" value={lo} onChange={(e) => setLo(e.target.value)} onBlur={apply} onKeyDown={(e) => e.key === 'Enter' && apply()} placeholder={bounds ? String(bounds[0]) : 'Min'} className={input} aria-label="Minimum price" />
        <span className="text-ink/40">–</span>
        <input type="number" inputMode="numeric" min="0" value={hi} onChange={(e) => setHi(e.target.value)} onBlur={apply} onKeyDown={(e) => e.key === 'Enter' && apply()} placeholder={bounds ? String(bounds[1]) : 'Max'} className={input} aria-label="Maximum price" />
      </div>
      {bounds && <p className="text-xs text-ink/45">Trees from {formatPrice(bounds[0])} to {formatPrice(bounds[1])}</p>}
    </div>
  );
};

const Shop = () => {
  const { plantList, loadingPlants, plantError, categoryList } = useStore();
  const [params, setParams] = useSearchParams();
  const [panelOpen, setPanelOpen] = useState(false);

  const categories = useMemo(() => {
    const names = categoryList.map((c) => c.name);
    plantList.forEach((p) => p.categories?.name && !names.includes(p.categories.name) && names.push(p.categories.name));
    return names;
  }, [categoryList, plantList]);

  const { slug } = useParams();
  const navigate = useNavigate();
  const legacyCategory = params.get('category');
  const slugMatch = slug ? categories.find((n) => slugify(n) === slug) : null;
  const prettySlug = slug ? slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : null;
  const category = slugMatch || prettySlug || 'All';
  const categoryInfo = categoryList.find((c) => c.name === category);

  // Old links like /shop?category=Cascade -> /category/cascade
  useEffect(() => {
    if (!legacyCategory) return;
    const next = new URLSearchParams(params);
    next.delete('category');
    const qs = next.toString();
    navigate(`${categoryPath(legacyCategory)}${qs ? `?${qs}` : ''}`, { replace: true });
  }, [legacyCategory, params, navigate]);

  const goCategory = (name) => {
    const next = new URLSearchParams(params);
    next.delete('category');
    const qs = next.toString();
    navigate(`${name === 'All' ? '/shop' : categoryPath(name)}${qs ? `?${qs}` : ''}`);
  };
  const q = params.get('q') || '';
  const sort = sorters[params.get('sort')] ? params.get('sort') : 'featured';
  const onSale = params.get('sale') === '1';
  const inStock = params.get('stock') === '1';
  const min = params.get('min') || '';
  const max = params.get('max') || '';
  const selected = Object.fromEntries(facets.map((f) => [f.key, readList(params, f.key)]));

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v === '' || v === null || v === undefined ? next.delete(k) : next.set(k, v)));
    setParams(next, { replace: true });
  };
  const toggleList = (key, value) => {
    const list = selected[key];
    update({ [key]: (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]).join(',') });
  };


  const facetValues = useMemo(
    () =>
      Object.fromEntries(
        facets.map((f) => [f.key, [...new Set(plantList.map((p) => p[fieldOf(f)]).filter(Boolean).map(String))].sort()])
      ),
    [plantList]
  );

  const priceBounds = useMemo(() => {
    if (!plantList.length) return null;
    const prices = plantList.map((p) => p.pricing.price);
    return [Math.min(...prices), Math.max(...prices)];
  }, [plantList]);

  const saleCount = plantList.filter((p) => p.pricing.onSale).length;

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const lo = min === '' ? null : Number(min);
    const hi = max === '' ? null : Number(max);
    return plantList
      .filter((p) => category === 'All' || p.categories?.name === category)
      .filter((p) => !onSale || p.pricing.onSale)
      .filter((p) => !inStock || !isSoldOut(p))
      .filter((p) => (lo === null || p.pricing.price >= lo) && (hi === null || p.pricing.price <= hi))
      .filter((p) => facets.every((f) => selected[f.key].length === 0 || selected[f.key].includes(String(p[fieldOf(f)]))))
      .filter(
        (p) =>
          !needle ||
          [p.name, p.description, p.categories?.name, p.size, p.care_level, p.placement].some((v) => String(v || '').toLowerCase().includes(needle))
      )
      .sort(sorters[sort]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plantList, category, q, sort, onSale, inStock, min, max, params]);

  const chips = [
    category !== 'All' && { label: category, clear: () => goCategory('All') },
    onSale && { label: 'On sale', clear: () => update({ sale: '' }) },
    inStock && { label: 'In stock', clear: () => update({ stock: '' }) },
    (min || max) && { label: `${min ? formatPrice(min) : 'Any'} – ${max ? formatPrice(max) : 'Any'}`, clear: () => update({ min: '', max: '' }) },
    ...facets.flatMap((f) => selected[f.key].map((v) => ({ label: v, clear: () => toggleList(f.key, v) }))),
    q && { label: `“${q}”`, clear: () => update({ q: '' }) },
  ].filter(Boolean);

  const reset = () => navigate(`/shop${sort !== 'featured' ? `?sort=${sort}` : ''}`);

  const panel = (
    <div>
      <Group title="Category">
        {['All', ...categories].map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => goCategory(name)}
            className={`w-full flex justify-between items-center px-3 py-2 rounded-xl text-[15px] text-left transition-colors ${category === name ? 'bg-forest text-white font-medium' : 'text-ink/75 hover:bg-sand/50'}`}
          >
            {name === 'All' ? 'All trees' : name}
            <span className={`text-xs ${category === name ? 'text-white/70' : 'text-ink/40'}`}>
              {name === 'All' ? plantList.length : plantList.filter((p) => p.categories?.name === name).length}
            </span>
          </button>
        ))}
      </Group>

      <Group title="Offers & availability">
        <Toggle checked={onSale} onChange={() => update({ sale: onSale ? '' : '1' })} label="On sale" count={saleCount} />
        <Toggle checked={inStock} onChange={() => update({ stock: inStock ? '' : '1' })} label="In stock only" />
      </Group>

      <Group title="Price">
        <PriceRange min={min} max={max} bounds={priceBounds} onApply={(lo, hi) => update({ min: lo, max: hi })} />
      </Group>

      {facets.map(
        (f) =>
          facetValues[f.key].length > 0 && (
            <Group key={f.key} title={f.label}>
              {facetValues[f.key].map((v) => (
                <Toggle
                  key={v}
                  checked={selected[f.key].includes(v)}
                  onChange={() => toggleList(f.key, v)}
                  label={v}
                  count={plantList.filter((p) => String(p[fieldOf(f)]) === v).length}
                />
              ))}
            </Group>
          )
      )}
    </div>
  );

  const title = onSale ? 'Offers & deals' : category === 'All' ? 'Bonsai trees & indoor plants' : category;
  const seo = shopSeo({ category: category !== 'All' ? category : null, onSale: onSale && category === 'All' });
  useSeo({
    ...seo,
    // Unknown category address: don't let Google index an empty page.
    noindex: Boolean(slug && !slugMatch && !loadingPlants),
    jsonLd: [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Shop', path: '/shop' },
        ...(category !== 'All' ? [{ name: category, path: categoryPath(category) }] : []),
      ]),
      ...(results.length ? [itemListJsonLd(results)] : []),
    ],
  });

  return (
    <>
      <section className="bg-forest text-cream">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16 flex flex-col gap-3">
          <Eyebrow light>{onSale ? 'Limited time' : category === 'All' ? 'Shop in Sri Lanka' : 'Shop by category'}</Eyebrow>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white tracking-tight">{title}</h1>
          <p className="text-cream/70 max-w-xl">
            {categoryInfo?.description ||
              (onSale
                ? 'Hand-selected bonsai and plants at special prices, while the offers last.'
                : category === 'All'
                  ? 'Hand-selected bonsai, Pothos, money plants and indoor plants in Sri Lanka. See prices and request a free quotation.'
                  : `Browse our ${category.toLowerCase()} in Sri Lanka, each one hand-selected for health and character.`)}
          </p>
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 grid lg:grid-cols-[260px_1fr] gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-[126px] max-h-[calc(100vh-146px)] overflow-y-auto pr-2">
            <div className="flex items-center justify-between pb-2">
              <h2 className="font-display text-xl font-semibold text-forest">Filters</h2>
              {chips.length > 0 && <button type="button" onClick={reset} className="text-sm text-clay font-medium hover:underline">Clear all</button>}
            </div>
            {panel}
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-col sm:flex-row gap-3">
            <label className="flex-1 flex items-center gap-2 bg-white rounded-full border border-sand px-4 focus-within:border-moss">
              <SearchIcon className="w-4 h-4 text-ink/40" />
              <input value={q} onChange={(e) => update({ q: e.target.value })} placeholder="Search trees…" className="flex-1 bg-transparent py-3 outline-none text-[15px]" aria-label="Search products" />
              {q && (
                <button type="button" onClick={() => update({ q: '' })} aria-label="Clear search" className="text-ink/40 hover:text-ink">
                  <CloseIcon className="w-4 h-4" />
                </button>
              )}
            </label>
            <div className="flex gap-3">
              <button type="button" onClick={() => setPanelOpen(true)} className="lg:hidden flex-1 inline-flex items-center justify-center gap-2 bg-white border border-sand rounded-full px-5 py-3 text-[15px] font-medium">
                <FilterIcon className="w-4 h-4" /> Filters
                {chips.length > 0 && <span className="min-w-5 h-5 px-1 rounded-full bg-clay text-white text-[11px] font-bold flex items-center justify-center">{chips.length}</span>}
              </button>
              <SortMenu
                className="flex-1 sm:flex-none sm:w-[250px]"
                value={sort}
                options={sortOptions}
                onChange={(v) => update({ sort: v === 'featured' ? '' : v })}
              />
            </div>
          </div>

          <div className="py-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink/55 mr-2">{loadingPlants ? 'Loading…' : `${results.length} ${results.length === 1 ? 'tree' : 'trees'}`}</span>
            {chips.map((c) => (
              <button key={c.label} type="button" onClick={c.clear} className="inline-flex items-center gap-1.5 bg-mint text-forest font-medium pl-3 pr-2 py-1.5 rounded-full hover:bg-sand transition-colors">
                {c.label} <CloseIcon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>

          <ProductGrid
            plants={results}
            loading={loadingPlants}
            error={plantError}
            columns="xl:grid-cols-3"
            empty={
              <div className="rounded-3xl border border-dashed border-sand bg-paper py-20 px-6 text-center flex flex-col items-center gap-3">
                <p className="font-display text-2xl text-forest">No trees match these filters</p>
                <p className="text-ink/55">Try removing a filter or browse the whole collection.</p>
                <button type="button" onClick={reset} className="mt-2 bg-forest text-white px-6 py-3 rounded-full font-medium hover:bg-clay transition-colors">
                  Show all trees
                </button>
              </div>
            }
          />
        </div>
      </div>

      {panelOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-forest-deep/50 animate-fade-in" onClick={() => setPanelOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-cream flex flex-col animate-slide-in">
            <div className="flex items-center justify-between px-6 py-5 border-b border-sand">
              <h2 className="font-display text-2xl font-semibold text-forest">Filters</h2>
              <button type="button" onClick={() => setPanelOpen(false)} className="w-10 h-10 -mr-2 rounded-full hover:bg-sand/60 flex items-center justify-center" aria-label="Close filters">
                <CloseIcon />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6">{panel}</div>
            <div className="p-5 border-t border-sand bg-paper flex gap-3">
              <button type="button" onClick={reset} className="flex-1 py-3.5 rounded-full border border-sand font-medium">Clear all</button>
              <button type="button" onClick={() => setPanelOpen(false)} className="flex-[2] py-3.5 rounded-full bg-forest text-white font-semibold">
                Show {results.length} {results.length === 1 ? 'tree' : 'trees'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Shop;
