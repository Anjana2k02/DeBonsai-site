import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { STORE, whatsappLink } from '../config/store';
import { firstImage } from '../lib/format';
import { isSoldOut, offerHref, offerLabel, timeLeft } from '../lib/pricing';
import Price from '../components/Price';
import { categoryPath, productPath } from '../lib/paths';
import { faqJsonLd, homeSeo, itemListJsonLd } from '../lib/seo';
import { useSeo } from '../lib/useSeo';
import { homeFaqs } from '../data/content';
import { ProductGrid } from '../components/ProductCard';
import ProductImage from '../components/ProductImage';
import SectionHeading, { Eyebrow } from '../components/SectionHeading';
import { CareEssentials } from '../components/CareTips';
import {
  ArrowRightIcon, BagIcon, ClockIcon, TagIcon, BoxIcon, ChatIcon, ChevronDownIcon, GiftIcon, LeafIcon, ShieldIcon, TruckIcon, UserOffIcon, WhatsAppIcon,
} from '../components/Icons';

const Container = ({ children, className = '' }) => (
  <div className={`max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 ${className}`}>{children}</div>
);

const Hero = ({ featured }) => {
  const { addToCart } = useCart();
  return (
    <section className="relative min-h-[calc(100vh-106px)] flex items-center overflow-hidden bg-forest-deep">
      <img src="/landing.avif" alt="" className="absolute inset-0 w-full h-full object-cover opacity-80" />
      <div className="absolute inset-0 bg-gradient-to-r from-forest-deep/95 via-forest-deep/65 to-forest-deep/10" />

      <Container className="relative w-full py-16 grid lg:grid-cols-[1.2fr_1fr] gap-12 items-center">
        <div className="flex flex-col items-start gap-7 animate-fade-up">
          <h1 className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.2em] text-sage">
            <span className="w-6 h-px bg-sage" />
            Bonsai trees &amp; indoor plants in Sri Lanka
          </h1>
          <p className="font-display text-[44px] sm:text-6xl lg:text-[76px] font-semibold text-white leading-[1.02] tracking-tight">
            Living art,
            <br />
            <span className="italic text-sage">grown with patience.</span>
          </p>
          <p className="text-cream/80 text-lg leading-relaxed max-w-[520px]">
            Hand-selected bonsai trees, Pothos, money plants and easy-care indoor plants for Sri Lankan homes and offices. Choose your favourites and get a free quotation.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/shop" className="group inline-flex items-center gap-2 bg-clay hover:bg-clay-dark text-white font-semibold px-8 py-4 rounded-full shadow-lg shadow-black/20 transition-all hover:-translate-y-0.5">
              Shop the collection
              <ArrowRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/care-guide" className="inline-flex items-center gap-2 border border-white/30 text-white font-medium px-8 py-4 rounded-full hover:bg-white/10 transition-colors">
              Bonsai care guide
            </Link>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-cream/75 pt-2">
            {['Free quotations', 'No payment online', 'Careful packaging'].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-sage" /> {t}
              </li>
            ))}
          </ul>
        </div>

        {featured && (
          <div className="hidden lg:block justify-self-end w-full max-w-[380px] animate-fade-up [animation-delay:200ms]">
            <div className="bg-cream/95 backdrop-blur rounded-[28px] p-4 shadow-2xl shadow-black/30 rotate-[1.5deg] hover:rotate-0 transition-transform duration-500">
              <Link to={productPath(featured)}>
                <ProductImage src={firstImage(featured)} alt={featured.name} className="aspect-square rounded-[20px]" loading="eager" />
              </Link>
              <div className="px-2 pt-4 pb-1 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-clay">
                    {featured.pricing.onSale ? `Save ${featured.pricing.percentOff}%` : featured.is_featured ? 'Featured tree' : 'Just arrived'}
                  </p>
                  <Link to={productPath(featured)} className="font-display text-xl font-semibold text-forest line-clamp-1 hover:text-moss">
                    {featured.name}
                  </Link>
                  <Price pricing={featured.pricing} />
                </div>
                <button type="button" onClick={() => addToCart(featured)} disabled={isSoldOut(featured)} className="disabled:opacity-40 w-12 h-12 flex-shrink-0 rounded-full bg-forest hover:bg-clay text-white flex items-center justify-center transition-colors" aria-label={`Add ${featured.name} to cart`}>
                  <BagIcon />
                </button>
              </div>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
};

const perks = [
  { Icon: LeafIcon, title: 'Hand-selected trees', text: 'Each bonsai chosen for character & health' },
  { Icon: BoxIcon, title: 'Careful packaging', text: 'Packed to arrive safe and thriving' },
  { Icon: ShieldIcon, title: 'Free quotations', text: 'Request prices, no commitment' },
  { Icon: ChatIcon, title: 'Free care advice', text: 'Ask us anything, anytime after purchase' },
];

const TrustStrip = () => (
  <section className="bg-paper border-b border-sand">
    <Container className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-8">
      {perks.map(({ Icon, title, text }) => (
        <div key={title} className="flex items-start gap-3.5">
          <div className="w-11 h-11 flex-shrink-0 rounded-full bg-mint text-moss flex items-center justify-center">
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-forest text-[15px]">{title}</p>
            <p className="text-[13px] text-ink/55 leading-snug">{text}</p>
          </div>
        </div>
      ))}
    </Container>
  </section>
);

const Categories = ({ plantList, categoryList }) => {
  const tiles = categoryList
    .map((cat) => {
      const inCat = plantList.filter((p) => p.categories?.name === cat.name);
      return { name: cat.name, count: inCat.length, image: cat.image_url || inCat.map(firstImage).find(Boolean) };
    })
    .filter((t) => t.count > 0);

  if (tiles.length < 2) return null;

  return (
    <Container className="pt-24">
      <SectionHeading
        eyebrow="Shop by style"
        title="Find your perfect tree"
        text="From dignified upright forms to dramatic cascades, every style tells a different story."
      />
      <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x sm:grid sm:grid-cols-3 lg:grid-cols-4 sm:overflow-visible">
        {tiles.slice(0, 8).map((t) => (
          <Link key={t.name} to={categoryPath(t.name)} className="group relative snap-start flex-shrink-0 w-[62%] sm:w-auto aspect-[4/5] rounded-3xl overflow-hidden">
            <div className="absolute inset-0">
              <ProductImage src={t.image} alt={t.name} className="w-full h-full" imgClassName="transition-transform duration-700 group-hover:scale-110" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/85 via-forest-deep/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between">
              <div>
                <h3 className="font-display text-2xl font-semibold text-white">{t.name}</h3>
                <p className="text-cream/75 text-sm">{t.count} {t.count === 1 ? 'tree' : 'trees'}</p>
              </div>
              <span className="w-10 h-10 rounded-full bg-white/15 backdrop-blur text-white flex items-center justify-center group-hover:bg-clay transition-colors">
                <ArrowRightIcon className="w-4 h-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </Container>
  );
};

const steps = [
  { Icon: LeafIcon, title: 'Choose your plants', text: 'Browse the collection and add your favourites to the cart.' },
  { Icon: UserOffIcon, title: 'Request a quotation', text: 'Send us your list with your name and phone. No account needed.' },
  { Icon: ChatIcon, title: 'We contact you', text: 'We reply by WhatsApp, phone or email with prices and availability.' },
  { Icon: TruckIcon, title: 'Delivered with care', text: 'Once you are happy, we arrange careful delivery or pickup.' },
];

const HowToOrder = () => (
  <section id="how-to-order" className="bg-forest text-cream mt-24 py-20 relative overflow-hidden">
    <LeafIcon className="absolute -right-16 -top-16 w-80 h-80 text-white/[0.03]" strokeWidth={0.8} />
    <Container>
      <div className="flex flex-col items-center text-center gap-3 mb-12 max-w-2xl mx-auto">
        <Eyebrow light>How it works</Eyebrow>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold text-white leading-tight">Get a quotation in four easy steps</h2>
        <p className="text-cream/65">No sign-up and no online payment. Just tell us what you like and we&apos;ll get in touch.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {steps.map(({ Icon, title, text }, i) => (
          <div key={title} className="relative rounded-3xl bg-white/[0.04] border border-white/10 p-7 flex flex-col gap-4">
            <span className="absolute top-6 right-7 font-display text-5xl text-white/10">{i + 1}</span>
            <div className="w-12 h-12 rounded-2xl bg-sage/20 text-sage flex items-center justify-center">
              <Icon className="w-6 h-6" />
            </div>
            <h3 className="font-display text-xl font-semibold text-white">{title}</h3>
            <p className="text-sm text-cream/65 leading-relaxed">{text}</p>
          </div>
        ))}
      </div>
      <div className="flex justify-center mt-12">
        <Link to="/shop" className="inline-flex items-center gap-2 bg-clay hover:bg-clay-dark text-white font-semibold px-8 py-4 rounded-full transition-colors">
          Start choosing <ArrowRightIcon className="w-4 h-4" />
        </Link>
      </div>
    </Container>
  </section>
);

const GiftBanner = () => {
  const wa = whatsappLink(`Hi ${STORE.name}, I'm looking for a bonsai as a gift. Can you help me choose?`);
  return (
    <Container className="pt-24">
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-clay to-[#8c4a28] text-white p-8 sm:p-14 grid md:grid-cols-[1.4fr_1fr] gap-8 items-center">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-white/10" />
        <div className="absolute right-24 -top-16 w-40 h-40 rounded-full bg-white/5" />
        <div className="relative flex flex-col gap-4">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
            <GiftIcon className="w-4 h-4" /> The perfect gift
          </span>
          <h2 className="font-display text-3xl sm:text-[42px] font-semibold leading-[1.1]">A gift that grows for decades</h2>
          <p className="text-white/80 max-w-lg">
            Birthdays, housewarmings, anniversaries or a thank-you: a bonsai is a living symbol of patience, harmony and good fortune.
          </p>
        </div>
        <div className="relative flex flex-col sm:flex-row md:flex-col gap-3 md:items-end">
          <Link to="/shop" className="inline-flex justify-center items-center gap-2 bg-white text-clay-dark font-semibold px-8 py-4 rounded-full hover:bg-cream transition-colors">
            Shop gift trees <ArrowRightIcon className="w-4 h-4" />
          </Link>
          {wa && (
            <a href={wa} target="_blank" rel="noreferrer" className="inline-flex justify-center items-center gap-2 border border-white/40 text-white font-medium px-8 py-4 rounded-full hover:bg-white/10 transition-colors">
              <WhatsAppIcon className="w-4 h-4" /> Help me choose
            </a>
          )}
        </div>
      </div>
    </Container>
  );
};


// Keyword-rich introduction for search engines and new visitors.
const PlantGuide = () => {
  const cards = [
    {
      title: 'Bonsai trees',
      text: 'Living sculptures shaped over years. Choose from formal upright, informal, cascade and mini bonsai, each one hand-selected for a healthy root system and beautiful form.',
      to: '/shop',
      cta: 'Shop bonsai',
    },
    {
      title: 'Pothos & money plants',
      text: 'The Pothos (Epipremnum aureum), known in Sri Lanka as the money plant, is one of the easiest indoor plants to grow: it trails or climbs and tolerates lower light.',
      to: '/shop?q=pothos',
      cta: 'Find Pothos',
    },
    {
      title: 'Indoor plants',
      text: 'Bring calm, colour and cleaner-feeling air into your living room, bedroom or office with low-maintenance houseplants suited to the Sri Lankan climate.',
      to: '/shop?placement=Indoor',
      cta: 'Shop indoor plants',
    },
  ];
  return (
    <Container className="pt-24">
      <section aria-labelledby="plant-guide" className="rounded-[32px] bg-paper border border-sand p-6 sm:p-10 lg:p-14">
        <div className="max-w-3xl flex flex-col gap-4">
          <Eyebrow>Plants for every space</Eyebrow>
          <h2 id="plant-guide" className="font-display text-3xl sm:text-4xl font-semibold text-forest leading-tight">
            Bonsai, Pothos &amp; indoor plants in Sri Lanka
          </h2>
          <p className="text-ink/65 leading-relaxed">
            De Bonsai brings the ancient art of bonsai and the simple joy of houseplants to homes and offices across Sri Lanka.
            Whether you are looking for a statement bonsai tree, a lucky money plant for your desk or a low-light indoor plant
            for your apartment, every plant is chosen by hand and comes with friendly care advice.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5 mt-10">
          {cards.map((c) => (
            <div key={c.title} className="bg-white rounded-3xl border border-sand p-6 flex flex-col gap-3">
              <h3 className="font-display text-xl font-semibold text-forest">{c.title}</h3>
              <p className="text-[15px] text-ink/65 leading-relaxed flex-1">{c.text}</p>
              <Link to={c.to} className="inline-flex items-center gap-2 font-semibold text-clay hover:gap-3 transition-all w-fit">
                {c.cta} <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </Container>
  );
};

const FAQ = () => {
  const [open, setOpen] = useState(0);
  return (
    <Container className="pt-24">
      <div id="faq" className="grid lg:grid-cols-[1fr_1.4fr] gap-10 lg:gap-16">
        <div>
          <SectionHeading eyebrow="Questions" title="Frequently asked questions" text="Everything you need to know before bringing a bonsai home." />
          <a href="#contact" className="inline-flex items-center gap-2 font-semibold text-clay hover:gap-3 transition-all">
            Still have a question? Contact us <ArrowRightIcon className="w-4 h-4" />
          </a>
        </div>
        <div className="flex flex-col divide-y divide-sand border-y border-sand">
          {homeFaqs.map((f, i) => (
            <div key={f.q}>
              <button
                type="button"
                onClick={() => setOpen(open === i ? -1 : i)}
                className="w-full flex items-center justify-between gap-6 py-5 text-left"
                aria-expanded={open === i}
              >
                <span className="font-display text-lg font-semibold text-forest">{f.q}</span>
                <ChevronDownIcon className={`w-5 h-5 flex-shrink-0 text-clay transition-transform duration-300 ${open === i ? 'rotate-180' : ''}`} />
              </button>
              <div className={`grid transition-all duration-300 ${open === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <p className="overflow-hidden text-ink/65 leading-relaxed pr-10">
                  <span className="block pb-5">{f.a}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
};

const OfferCard = ({ offer, categoryList, large }) => {
  const left = timeLeft(offer.ends_at);
  return (
    <Link
      to={offerHref(offer, categoryList)}
      className={`group relative overflow-hidden rounded-[28px] text-white flex flex-col justify-end ${large ? 'min-h-[320px] sm:min-h-[380px] p-8 sm:p-10' : 'min-h-[220px] p-7'} bg-gradient-to-br from-moss to-forest-deep`}
    >
      {offer.banner_image && (
        <>
          <img src={offer.banner_image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest-deep/40 to-transparent" />
        </>
      )}
      {!offer.banner_image && <TagIcon className="absolute -right-6 -top-6 w-48 h-48 text-white/[0.06]" strokeWidth={1} />}
      <div className="relative flex flex-col items-start gap-3">
        <span className="bg-clay text-white font-bold text-sm px-3.5 py-1.5 rounded-full shadow">{offerLabel(offer)}</span>
        <h3 className={`font-display font-semibold leading-tight ${large ? 'text-3xl sm:text-[40px]' : 'text-2xl'}`}>{offer.title}</h3>
        {offer.description && <p className="text-white/80 max-w-md">{offer.description}</p>}
        <div className="flex flex-wrap items-center gap-4 pt-1">
          <span className="inline-flex items-center gap-2 font-semibold group-hover:gap-3 transition-all">
            Shop the offer <ArrowRightIcon className="w-4 h-4" />
          </span>
          {left && (
            <span className="inline-flex items-center gap-1.5 text-sm text-white/80 bg-white/10 backdrop-blur px-3 py-1 rounded-full">
              <ClockIcon className="w-4 h-4" /> Ends in {left}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

const Offers = ({ offers, categoryList }) => {
  const shown = offers.filter((o) => o.show_banner !== false).slice(0, 3);
  if (shown.length === 0) return null;
  const [first, ...rest] = shown;
  return (
    <Container className="pt-16">
      <div className={`grid gap-5 ${rest.length ? 'lg:grid-cols-[1.5fr_1fr]' : ''}`}>
        <OfferCard offer={first} categoryList={categoryList} large />
        {rest.length > 0 && (
          <div className="grid gap-5">
            {rest.map((o) => <OfferCard key={o.id} offer={o} categoryList={categoryList} />)}
          </div>
        )}
      </div>
    </Container>
  );
};

const Home = () => {
  const { plantList, loadingPlants, plantError, categoryList, offerList } = useStore();
  useSeo({ ...homeSeo(), image: '/og-image.jpg', jsonLd: [faqJsonLd(homeFaqs), ...(plantList.length ? [itemListJsonLd(plantList)] : [])] });
  const newest = useMemo(() => plantList.slice(0, 8), [plantList]);
  const deals = useMemo(
    () => plantList.filter((p) => p.pricing.onSale && !isSoldOut(p)).sort((a, b) => b.pricing.percentOff - a.pricing.percentOff).slice(0, 4),
    [plantList]
  );
  const featured = useMemo(
    () => plantList.find((p) => p.is_featured && !isSoldOut(p)) || plantList.find((p) => !isSoldOut(p)) || plantList[0],
    [plantList]
  );

  return (
    <>
      <Hero featured={featured} />
      <TrustStrip />
      <Offers offers={offerList} categoryList={categoryList} />

      {deals.length > 0 && (
        <Container className="pt-24">
          <SectionHeading
            eyebrow="Deals"
            title="On sale now"
            text="Special prices on hand-selected trees, while they last."
            action={
              <Link to="/shop?sale=1" className="inline-flex items-center gap-2 font-semibold text-clay border-b-2 border-clay pb-0.5 hover:text-clay-dark transition-colors w-fit">
                View all offers <ArrowRightIcon className="w-4 h-4" />
              </Link>
            }
          />
          <ProductGrid plants={deals} />
        </Container>
      )}

      <Categories plantList={plantList} categoryList={categoryList} />

      <Container className="pt-24">
        <SectionHeading
          eyebrow="New arrivals"
          title="Fresh from the nursery"
          text="Each bonsai is individually cultivated and selected for its character, balance, and living beauty."
          action={
            <Link to="/shop" className="inline-flex items-center gap-2 font-semibold text-forest border-b-2 border-clay pb-0.5 hover:text-clay transition-colors w-fit">
              View all trees <ArrowRightIcon className="w-4 h-4" />
            </Link>
          }
        />
        <ProductGrid plants={newest} loading={loadingPlants} error={plantError} />
      </Container>

      <HowToOrder />
      <GiftBanner />

      <Container className="pt-24">
        <CareEssentials />
        <div className="mt-8 flex justify-center">
          <Link to="/care-guide" className="inline-flex items-center gap-2 font-semibold text-forest border border-forest/20 px-7 py-3.5 rounded-full hover:bg-forest hover:text-white transition-colors">
            Read the full care guide <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>
      </Container>

      <PlantGuide />
      <FAQ />
    </>
  );
};

export default Home;
