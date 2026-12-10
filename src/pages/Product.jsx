import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { STORE, whatsappLink } from '../config/store';
import { formatPrice, isNew, priceValue } from '../lib/format';
import ProductImage from '../components/ProductImage';
import QtyStepper from '../components/QtyStepper';
import { ProductGrid } from '../components/ProductCard';
import SectionHeading from '../components/SectionHeading';
import { careEssentials } from '../components/CareTips';
import { BagIcon, BoxIcon, ChevronDownIcon, LeafIcon, ShieldIcon, UserOffIcon, WhatsAppIcon } from '../components/Icons';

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
  const { plantList, loadingPlants, plantError } = useStore();
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);

  const plant = useMemo(() => plantList.find((p) => String(p.id) === String(id)), [plantList, id]);

  useEffect(() => {
    setQty(1);
    setActive(0);
  }, [id]);

  useEffect(() => {
    if (plant) document.title = `${plant.name} | ${STORE.name}`;
    return () => {
      document.title = `${STORE.name} | Bonsai Trees Online`;
    };
  }, [plant]);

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
  const wa = whatsappLink(`Hi ${STORE.name}, I'm interested in "${plant.name}" (${formatPrice(plant.price)}). Is it available?`);

  const buyNow = () => {
    addToCart(plant, qty, { openDrawer: false });
    navigate('/checkout');
  };

  return (
    <>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        <nav className="py-5 text-sm text-ink/50 flex flex-wrap gap-2" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-forest">Home</Link>/
          <Link to="/shop" className="hover:text-forest">Shop</Link>
          {category && (
            <>
              /<Link to={`/shop?category=${encodeURIComponent(category)}`} className="hover:text-forest">{category}</Link>
            </>
          )}
          /<span className="text-ink/80 line-clamp-1">{plant.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          {/* Gallery */}
          <div className="lg:sticky lg:top-[126px] flex flex-col gap-4">
            <ProductImage src={images[active]} alt={plant.name} loading="eager" className="aspect-square rounded-[32px]" />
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
                    <ProductImage src={src} alt="" className="w-20 h-20" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col gap-6 lg:pt-4">
            <div className="flex flex-wrap gap-2">
              {category && <span className="bg-mint text-moss text-xs font-semibold px-3 py-1.5 rounded-full">{category}</span>}
              {isNew(plant.created_at) && <span className="bg-clay text-white text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full">New arrival</span>}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-forest leading-[1.08] tracking-tight">{plant.name}</h1>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-forest">{formatPrice(plant.price)}</span>
              <span className="text-sm text-ink/50">One of a kind tree</span>
            </div>

            {plant.description && <p className="text-ink/70 leading-relaxed text-[16px] whitespace-pre-line">{plant.description}</p>}

            <div className="flex flex-col gap-3 bg-paper border border-sand rounded-3xl p-5">
              <div className="flex flex-wrap items-center gap-3">
                <QtyStepper value={qty} onChange={setQty} />
                <button
                  type="button"
                  onClick={() => addToCart(plant, qty)}
                  className="flex-1 min-w-[180px] h-12 inline-flex items-center justify-center gap-2 bg-forest hover:bg-moss text-white font-semibold rounded-full transition-colors"
                >
                  <BagIcon className="w-5 h-5" /> Add to cart
                </button>
              </div>
              <button type="button" onClick={buyNow} className="h-12 bg-clay hover:bg-clay-dark text-white font-semibold rounded-full transition-colors">
                Buy it now: {formatPrice(priceValue(plant.price) * qty)}
              </button>
              {wa && (
                <a href={wa} target="_blank" rel="noreferrer" className="h-12 inline-flex items-center justify-center gap-2 border border-[#25D366] text-[#128C7E] font-medium rounded-full hover:bg-[#25D366]/10 transition-colors">
                  <WhatsAppIcon className="w-5 h-5" /> Ask about this tree
                </a>
              )}
            </div>

            <ul className="grid sm:grid-cols-3 gap-3 text-sm">
              {[
                { Icon: UserOffIcon, text: 'Guest checkout, no account' },
                { Icon: ShieldIcon, text: 'Pay on delivery available' },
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
              <Accordion title="Delivery & payment">
                After you place your order we contact you to confirm the details and delivery date. Pay with{' '}
                {STORE.paymentMethods.map((m) => m.label.toLowerCase()).join(' or ')}. Nothing is charged online.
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
          <p className="font-bold text-forest">{formatPrice(plant.price)}</p>
        </div>
        <button type="button" onClick={() => addToCart(plant, qty)} className="h-12 px-6 inline-flex items-center gap-2 bg-clay text-white font-semibold rounded-full">
          <BagIcon className="w-5 h-5" /> Add to cart
        </button>
      </div>
      <div className="lg:hidden h-16" />
    </>
  );
};

export default Product;
