import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { dateValue, priceValue } from '../lib/format';
import { ProductGrid } from '../components/ProductCard';
import { Eyebrow } from '../components/SectionHeading';
import { CloseIcon, SearchIcon } from '../components/Icons';

const sorters = {
  newest: (a, b) => dateValue(b.created_at) - dateValue(a.created_at),
  oldest: (a, b) => dateValue(a.created_at) - dateValue(b.created_at),
  'price-asc': (a, b) => priceValue(a.price) - priceValue(b.price),
  'price-desc': (a, b) => priceValue(b.price) - priceValue(a.price),
};

const Shop = () => {
  const { plantList, loadingPlants, plantError, categoryList } = useStore();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'All';
  const q = params.get('q') || '';
  const sort = sorters[params.get('sort')] ? params.get('sort') : 'newest';

  const update = (key, value, defaultValue) => {
    const next = new URLSearchParams(params);
    if (!value || value === defaultValue) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const categories = useMemo(() => {
    const names = categoryList.map((c) => c.name);
    plantList.forEach((p) => p.categories?.name && !names.includes(p.categories.name) && names.push(p.categories.name));
    return names;
  }, [categoryList, plantList]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return plantList
      .filter((p) => category === 'All' || p.categories?.name === category)
      .filter(
        (p) =>
          !needle ||
          [p.name, p.description, p.categories?.name].some((f) => String(f || '').toLowerCase().includes(needle))
      )
      .sort(sorters[sort]);
  }, [plantList, category, q, sort]);

  const reset = () => setParams({}, { replace: true });
  const filtered = category !== 'All' || q;

  return (
    <>
      <section className="bg-forest text-cream">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16 flex flex-col gap-3">
          <Eyebrow light>The collection</Eyebrow>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white tracking-tight">
            {category === 'All' ? 'Shop all bonsai' : `${category} bonsai`}
          </h1>
          <p className="text-cream/70 max-w-xl">
            Every tree is one of a kind, hand-selected for its character, balance and living beauty.
          </p>
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="sticky top-[106px] z-20 -mx-4 px-4 sm:mx-0 sm:px-0 bg-cream/95 backdrop-blur py-5 flex flex-col gap-4 border-b border-sand">
          <div className="flex flex-col sm:flex-row gap-3">
            <label className="flex-1 flex items-center gap-2 bg-white rounded-full border border-sand px-4 focus-within:border-moss">
              <SearchIcon className="w-4 h-4 text-ink/40" />
              <input
                value={q}
                onChange={(e) => update('q', e.target.value)}
                placeholder="Search trees…"
                className="flex-1 bg-transparent py-3 outline-none text-[15px]"
                aria-label="Search products"
              />
              {q && (
                <button type="button" onClick={() => update('q', '')} aria-label="Clear search" className="text-ink/40 hover:text-ink">
                  <CloseIcon className="w-4 h-4" />
                </button>
              )}
            </label>
            <select
              value={sort}
              onChange={(e) => update('sort', e.target.value, 'newest')}
              className="bg-white border border-sand rounded-full px-5 py-3 text-[15px] outline-none focus:border-moss cursor-pointer"
              aria-label="Sort products"
            >
              <option value="newest">Newest first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>

          {categories.length > 0 && (
            <div className="flex gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap pb-1">
              {['All', ...categories].map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => update('category', name, 'All')}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                    category === name ? 'bg-forest text-white border-forest' : 'bg-white border-sand text-ink/70 hover:border-moss hover:text-forest'
                  }`}
                >
                  {name === 'All' ? 'All trees' : name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="py-6 flex items-center justify-between text-sm text-ink/55">
          <span>{loadingPlants ? 'Loading…' : `${results.length} ${results.length === 1 ? 'tree' : 'trees'}`}</span>
          {filtered && (
            <button type="button" onClick={reset} className="font-medium text-clay hover:underline">
              Clear filters
            </button>
          )}
        </div>

        <ProductGrid
          plants={results}
          loading={loadingPlants}
          error={plantError}
          empty={
            <div className="rounded-3xl border border-dashed border-sand bg-paper py-20 px-6 text-center flex flex-col items-center gap-3">
              <p className="font-display text-2xl text-forest">No trees match your search</p>
              <p className="text-ink/55">Try a different word or browse all categories.</p>
              <button type="button" onClick={reset} className="mt-2 bg-forest text-white px-6 py-3 rounded-full font-medium hover:bg-clay transition-colors">
                Show all trees
              </button>
            </div>
          }
        />
      </div>
    </>
  );
};

export default Shop;
