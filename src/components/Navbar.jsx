import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { offerHref, offerLabel } from '../lib/pricing';
import Logo from './Logo';
import { BagIcon, CloseIcon, MenuIcon, SearchIcon, TagIcon } from './Icons';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop' },
  { to: '/care-guide', label: 'Care Guide' },
  { to: '/#faq', label: 'FAQ', hash: true },
  { to: '#contact', label: 'Contact', hash: true },
];

const AnnouncementBar = () => {
  const { offerList, categoryList } = useStore();
  const offer = offerList.find((o) => o.show_banner !== false);
  if (offer) {
    return (
      <Link to={offerHref(offer, categoryList)} className="block bg-clay text-white text-[12.5px] sm:text-[13px] hover:bg-clay-dark transition-colors">
        <div className="max-w-[1400px] mx-auto px-4 py-2 flex items-center justify-center gap-2 text-center">
          <TagIcon className="w-3.5 h-3.5 flex-shrink-0" />
          <span><strong>{offerLabel(offer)}</strong> · {offer.title}</span>
          <span className="hidden sm:inline underline underline-offset-2 font-semibold">Shop now</span>
        </div>
      </Link>
    );
  }
  return (
  <div className="bg-forest-deep text-cream/90 text-[12.5px] sm:text-[13px]">
    <div className="max-w-[1400px] mx-auto px-4 py-2 flex items-center justify-center gap-x-6 gap-y-1 flex-wrap text-center">
      <span>🌿 Add plants to your cart and request a free quotation</span>
      <span className="hidden md:inline text-cream/30">•</span>
      <span className="hidden md:inline">No payment online</span>
      <span className="hidden lg:inline text-cream/30">•</span>
      <span className="hidden lg:inline">Free care advice with every tree</span>
    </div>
  </div>
  );
};

const Navbar = () => {
  const { count, openDrawer } = useCart();
  const { plantList } = useStore();
  const hasDeals = plantList.some((p) => p.pricing.onSale);
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setQuery('');
  };

  const linkClass = ({ isActive }) =>
    `relative text-[15px] font-medium transition-colors py-1 ${
      isActive ? 'text-forest after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-0.5 after:bg-clay after:rounded-full' : 'text-ink/60 hover:text-forest'
    }`;

  const renderLink = (l, mobile = false) =>
    l.hash ? (
      <Link key={l.label} to={l.to.startsWith('#') ? { hash: l.to } : l.to} className={mobile ? 'py-3 text-lg font-medium' : 'text-[15px] font-medium text-ink/60 hover:text-forest transition-colors py-1'} onClick={() => setMobileOpen(false)}>
        {l.label}
      </Link>
    ) : (
      <NavLink key={l.label} to={l.to} end={l.end} className={mobile ? 'py-3 text-lg font-medium' : linkClass}>
        {l.label}
      </NavLink>
    );

  return (
    <header className="sticky top-0 z-40">
      <AnnouncementBar />
      <div className={`transition-all duration-300 ${scrolled ? 'bg-cream/90 backdrop-blur-lg shadow-[0_6px_24px_-12px_rgba(0,0,0,0.18)]' : 'bg-cream'}`}>
        <nav className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 h-[70px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="md:hidden -ml-2 p-2 text-forest"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <MenuIcon className="w-6 h-6" />
            </button>
            <Logo />
          </div>

          <div className="hidden md:flex items-center gap-8">
            {links.map((l) => renderLink(l))}
            {hasDeals && (
              <Link to="/shop?sale=1" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-clay hover:text-clay-dark">
                <TagIcon className="w-4 h-4" /> Offers
              </Link>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="w-11 h-11 rounded-full flex items-center justify-center text-forest hover:bg-sand/60 transition-colors"
              aria-label="Search"
              aria-expanded={searchOpen}
            >
              {searchOpen ? <CloseIcon /> : <SearchIcon />}
            </button>
            <button
              type="button"
              onClick={openDrawer}
              className="relative h-11 pl-3 pr-4 rounded-full flex items-center gap-2 bg-forest text-white hover:bg-moss transition-colors"
              aria-label={`Open cart, ${count} items`}
            >
              <BagIcon />
              <span className="hidden sm:inline text-sm font-medium">Cart</span>
              {count > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-clay text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-cream">
                  {count}
                </span>
              )}
            </button>
          </div>
        </nav>

        {searchOpen && (
          <div className="border-t border-sand animate-fade-in">
            <form onSubmit={submitSearch} className="max-w-[720px] mx-auto px-4 py-4 flex gap-2">
              <div className="flex-1 flex items-center gap-2 bg-white rounded-full border border-sand px-4 focus-within:border-moss">
                <SearchIcon className="w-4 h-4 text-ink/40" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search bonsai by name or style…"
                  className="flex-1 bg-transparent py-3 outline-none text-[15px]"
                  aria-label="Search products"
                />
              </div>
              <button className="bg-clay hover:bg-clay-dark text-white font-medium px-6 rounded-full transition-colors">Search</button>
            </form>
          </div>
        )}
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40 animate-fade-in" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-[80%] max-w-xs bg-cream p-6 flex flex-col animate-fade-in">
            <div className="flex items-center justify-between mb-8">
              <Logo />
              <button type="button" onClick={() => setMobileOpen(false)} className="p-2 -mr-2" aria-label="Close menu">
                <CloseIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="flex flex-col divide-y divide-sand">
              {links.map((l) => renderLink(l, true))}
              {hasDeals && (
                <Link to="/shop?sale=1" className="py-3 text-lg font-semibold text-clay flex items-center gap-2">
                  <TagIcon className="w-5 h-5" /> Offers
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
