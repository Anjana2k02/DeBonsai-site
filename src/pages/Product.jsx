import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { STORE, whatsappLink } from '../config/store';
import { formatPrice, isNew } from '../lib/format';
import { isLowStock, isSoldOut, maxQtyFor, offerLabel, stockOf, timeLeft } from '../lib/pricing';
import Price from '../components/Price';
import { breadcrumbJsonLd, categoryPath, findByParam, pageTitle, productJsonLd, productPath, productSeo } from '../lib/seo';
import { useSeo } from '../lib/useSeo';
import ProductImage from '../components/ProductImage';
import QtyStepper from '../components/QtyStepper';
import { ProductGrid } from '../components/ProductCard';
import SectionHeading from '../components/SectionHeading';
import { careEssentials } from '../components/CareTips';
import { BagIcon, BoxIcon, ClockIcon, TagIcon, ChevronDownIcon, LeafIcon, ShieldIcon, UserOffIcon, WhatsAppIcon } from '../components/Icons';

const Accordion = ({ title, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-sand">
      <button type="button" onClick={() => setOpen(!open)} className="w-full flex justify-between items-center py-4 text-left font-semibold text-forest" aria-expanded={open}>
        {title}
        <ChevronDownIcon className={`w-5 h-5 text-clay transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="pb-5 text-[15px] text-ink/65 leading-relaxed animate-fade-in">{children}</div>}
    </div>
  );
};

const Product = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { plantList, loadingPlants, plantError } = useStore();
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);

  const plant = useMemo(() => findByParam(plantList, id), [plantList, id]);

  // Always show the readable URL, e.g. /product/12 -> /product/12-chinese-elm
  useEffect(() => {
    if (!plant) return;
    const path = productPath(plant);
    if (location.pathname !== path) navigate(`${path}${location.search}`, { replace: true });
  }, [plant, location.pathname, location.search, navigate]);

  const seoCategory = plant?.categories?.name;
  useSeo(
    plant
      ? {
          ...productSeo(plant),
          jsonLd: [
            productJsonLd(plant),
            breadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Shop', path: '/shop' },
              ...(seoCategory ? [{ name: seoCategory, path: categoryPath(seoCategory) }] : []),
              { name: plant.name, path: productPath(plant) },
            ]),
          ],
        }
      : loadingPlants
        ? {}
        : { title: pageTitle('Plant not found'), path: location.pathname, noindex: true }
  );

  useEffect(() => {
    setQty(1);
    setActive(0);
  }, [id]);

  const related = useMemo(() => {
    if (!plant) return [];
    const others = plantList.filter((p) => p.id !== plant.id);
    const same = others.filter((p) => p.categories?.name && p.categories.name === plant.categories?.name);
    return [...same, ...others.filter((p) => !same.includes(p))].slice(0, 4);
  }, [plantList, plant]);

  if (loadingPlants) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-10 grid lg:grid-cols-2 gap-12 animate-pulse">
        <div className="aspect-square rounded-[32px] bg-sand" />
        <div className="flex flex-col gap-4 pt-6">
          <div className="h-4 w-24 bg-sand rounded" />
          <div className="h-10 w-3/4 bg-sand rounded" />
          <div className="h-8 w-40 bg-sand rounded" />
          <div className="h-24 w-full bg-sand/70 rounded mt-4" />
        </div>
      </div>
    );
  }

  if (!plant) {
    return (
      <div className="max-w-xl mx-auto px-6 py-28 text-center flex flex-col items-center gap-4">
        <LeafIcon className="w-14 h-14 text-sage" strokeWidth={1.2} />
        <h1 className="font-display text-3xl text-forest">{plantError ? 'We couldn’t load this tree' : 'This tree has found a home'}</h1>
        <p className="text-ink/60">{plantError ? 'Please refresh the page in a moment.' : 'It may have been sold. Explore the rest of our collection.'}</p>
        <Link to="/shop" className="mt-2 bg-forest text-white px-7 py-3.5 rounded-full font-medium hover:bg-clay transition-colors">
          Browse the collection
        </Link>
      </div>
    );
  }

  const images = Array.isArray(plant.images) && plant.images.length ? plant.images : [null];
  const category = plant.categories?.name;
  const { pricing } = plant;
  const soldOut = isSoldOut(plant);
  const maxQty = maxQtyFor(plant);
  const offerLeft = pricing.offer && timeLeft(pricing.offer.ends_at);
  const details = [
    ['Size', plant.size],
    ['Care level', plant.care_level],
    ['Placement', plant.placement],
    ['Age', plant.age_years ? `${plant.age_years} years` : null],
  ].filter(([, v]) => v);
  const wa = whatsappLink(
    soldOut
      ? `Hi ${STORE.name}, "${plant.name}" is sold out. Do you have a similar tree available?`
      : `Hi ${STORE.name}, I'm interested in "${plant.name}" (${formatPrice(pricing.price)}). Is it available?`
  );

  const requestQuote = () => {
    addToCart(plant, qty, { openDrawer: false });
    navigate('/request-quote');
  };

  return (
    <>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        <nav className="py-5 text-sm text-ink/50 flex flex-wrap gap-2" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-forest">Home</Link>/
          <Link to="/shop" className="hover:text-forest">Shop</Link>
          {category && (
            <>
              /<Link to={categoryPath(category)} className="hover:text-forest">{category}</Link>
            </>
          )}
          /<span className="text-ink/80 line-clamp-1">{plant.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          {/* Gallery */}
          <div className="lg:sticky lg:top-[126px] flex flex-col gap-4">
            <ProductImage src={images[active]} alt={category ? `${plant.name} (${category})` : plant.name} loading="eager" className="aspect-square rounded-[32px]" />
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((src, i) => (
                  <button
                    key={src || i}
                    type="button"
                    onClick={() => setActive(i)}
                    className={`flex-shrink-0 rounded-2xl overflow-hidden ring-2 ring-offset-2 ring-offset-cream transition ${active === i ? 'ring-clay' : 'ring-transparent opacity-70 hover:opacity-100'}`}
                    aria-label={`Show image ${i + 1}`}
                  >
                    <ProductImage src={src} alt={`${plant.name} photo ${i + 1}`} className="w-20 h-20" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col gap-6 lg:pt-4">
            <div className="flex flex-wrap gap-2">
              {category && <span className="bg-mint text-moss text-xs font-semibold px-3 py-1.5 rounded-full">{category}</span>}
              {pricing.onSale && <span className="bg-clay text-white text-xs font-bold px-3 py-1.5 rounded-full">Save {pricing.percentOff}%</span>}
              {isNew(plant.created_at) && <span className="bg-clay text-white text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full">New arrival</span>}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-forest leading-[1.08] tracking-tight">{plant.name}</h1>

            <div className="flex flex-col gap-2">
              <Price pricing={pricing} size="lg" />
              {pricing.onSale && (
                <p className="text-sm font-medium text-clay">You save {formatPrice(pricing.original - pricing.price)}</p>
              )}
            </div>

            {pricing.offer && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-clay/10 text-clay-dark rounded-2xl px-4 py-3 text-sm">
                <TagIcon className="w-4 h-4" />
                <span><strong>{offerLabel(pricing.offer)}</strong> · {pricing.offer.title}</span>
                {offerLeft && <span className="inline-flex items-center gap-1 text-clay-dark/80"><ClockIcon className="w-4 h-4" /> Ends in {offerLeft}</span>}
              </div>
            )}

            {soldOut ? (
              <p className="text-sm font-semibold text-ink/60">This tree is sold out.</p>
            ) : isLowStock(plant) ? (
              <p className="text-sm font-semibold text-clay">Hurry, only {stockOf(plant)} left in stock</p>
            ) : stockOf(plant) !== null ? (
              <p className="text-sm font-medium text-moss">In stock, ready to ship</p>
            ) : null}

            {plant.description && <p className="text-ink/70 leading-relaxed text-[16px] whitespace-pre-line">{plant.description}</p>}

            {details.length > 0 && (
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {details.map(([k, v]) => (
                  <div key={k} className="bg-paper border border-sand rounded-2xl px-4 py-3">
                    <dt className="text-xs text-ink/50">{k}</dt>
                    <dd className="font-semibold text-forest">{v}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="flex flex-col gap-3 bg-paper border border-sand rounded-3xl p-5">
              {!soldOut && (
                <>
                  <div className="flex flex-wrap items-center gap-3">
                    <QtyStepper value={qty} onChange={setQty} max={maxQty} />
                    <button
                      type="button"
                      onClick={() => addToCart(plant, qty)}
                      className="flex-1 min-w-[180px] h-12 inline-flex items-center justify-center gap-2 bg-forest hover:bg-moss text-white font-semibold rounded-full transition-colors"
                    >
                      <BagIcon className="w-5 h-5" /> Add to cart
                    </button>
                  </div>
                  <button type="button" onClick={requestQuote} className="h-12 bg-clay hover:bg-clay-dark text-white font-semibold rounded-full transition-colors">
                    Request a quotation
                  </button>
                </>
              )}
              {soldOut && (
                <Link to={category ? `${categoryPath(category)}?stock=1` : '/shop?stock=1'} className="h-12 inline-flex items-center justify-center bg-forest hover:bg-moss text-white font-semibold rounded-full transition-colors">
                  See similar trees in stock
                </Link>
              )}
              {wa && (
                <a href={wa} target="_blank" rel="noreferrer" className="h-12 inline-flex items-center justify-center gap-2 border border-[#25D366] text-[#128C7E] font-medium rounded-full hover:bg-[#25D366]/10 transition-colors">
                  <WhatsAppIcon className="w-5 h-5" /> Ask about this tree
                </a>
              )}
            </div>

            <ul className="grid sm:grid-cols-3 gap-3 text-sm">
              {[
                { Icon: UserOffIcon, text: 'Free quotation, no account' },
                { Icon: ShieldIcon, text: 'No payment online' },
                { Icon: BoxIcon, text: 'Carefully packed for travel' },
              ].map(({ Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5 text-ink/70">
                  <span className="w-9 h-9 flex-shrink-0 rounded-full bg-mint text-moss flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>

            <div className="border-t border-sand mt-2">
              {careEssentials.map((c, i) => (
                <Accordion key={c.title} title={c.title} defaultOpen={i === 0}>
                  <ul className="flex flex-col gap-2 list-disc pl-5 marker:text-clay">
                    {c.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </Accordion>
              ))}
              <Accordion title="Pricing & delivery">
                Add this tree to your cart and request a quotation. We contact you with the final price, availability and
                delivery options for your area. Nothing is paid on this website.
              </Accordion>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="pt-24">
            <SectionHeading eyebrow="You may also love" title="More trees to explore" />
            <ProductGrid plants={related} />
          </div>
        )}
      </div>

      {/* Mobile sticky buy bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-cream/95 backdrop-blur border-t border-sand px-4 py-3 flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-ink/55 line-clamp-1">{plant.name}</p>
          <Price pricing={pricing} size="sm" />
        </div>
        <button type="button" onClick={() => addToCart(plant, qty)} disabled={soldOut} className="disabled:bg-ink/25 h-12 px-6 inline-flex items-center gap-2 bg-clay text-white font-semibold rounded-full">
          <BagIcon className="w-5 h-5" /> {soldOut ? 'Sold out' : 'Add to cart'}
        </button>
      </div>
      <div className="lg:hidden h-16" />
    </>
  );
};

export default Product;
