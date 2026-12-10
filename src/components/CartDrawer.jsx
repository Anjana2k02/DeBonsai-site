import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { whatsappLink } from '../config/store';
import { quoteMessage } from '../lib/quote';
import { productPath } from '../lib/paths';
import { formatPrice } from '../lib/format';
import ProductImage from './ProductImage';
import QtyStepper from './QtyStepper';
import { BagIcon, CloseIcon, TrashIcon, WhatsAppIcon } from './Icons';

const CartDrawer = () => {
  const { items, count, subtotal, savings, setQty, removeFromCart, drawerOpen, closeDrawer } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => e.key === 'Escape' && closeDrawer();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [drawerOpen, closeDrawer]);

  if (!drawerOpen) return null;

  const goQuote = () => {
    closeDrawer();
    navigate('/request-quote');
  };
  const wa = whatsappLink(quoteMessage(items));

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="absolute inset-0 bg-forest-deep/50 backdrop-blur-[2px] animate-fade-in" onClick={closeDrawer} />
      <aside className="absolute right-0 top-0 bottom-0 w-full max-w-[440px] bg-cream flex flex-col shadow-2xl animate-slide-in">
        <div className="flex items-center justify-between px-6 py-5 border-b border-sand">
          <h2 className="font-display text-2xl font-semibold text-forest">
            Your cart <span className="text-ink/40 text-lg font-normal">({count})</span>
          </h2>
          <button type="button" onClick={closeDrawer} className="w-10 h-10 -mr-2 rounded-full hover:bg-sand/60 flex items-center justify-center" aria-label="Close cart">
            <CloseIcon />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8 gap-4">
            <div className="w-20 h-20 rounded-full bg-mint flex items-center justify-center text-moss">
              <BagIcon className="w-9 h-9" strokeWidth={1.4} />
            </div>
            <p className="font-display text-xl text-forest">Your cart is empty</p>
            <p className="text-sm text-ink/55">Find a tree that speaks to you. Every bonsai is one of a kind.</p>
            <Link to="/shop" onClick={closeDrawer} className="mt-2 bg-forest text-white px-7 py-3 rounded-full font-medium hover:bg-clay transition-colors">
              Browse the collection
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <Link to={productPath(item)} onClick={closeDrawer} className="flex-shrink-0">
                    <ProductImage src={item.image} alt={item.name} className="w-22 h-26 rounded-2xl" />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex justify-between gap-2">
                      <div className="min-w-0">
                        <Link to={productPath(item)} onClick={closeDrawer} className="font-display font-semibold leading-snug line-clamp-2 hover:text-moss">
                          {item.name}
                        </Link>
                        {item.category && <p className="text-xs text-ink/50 mt-0.5">{item.category}</p>}
                      </div>
                      <button type="button" onClick={() => removeFromCart(item.id)} className="text-ink/35 hover:text-clay h-fit p-1" aria-label={`Remove ${item.name}`}>
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="mt-auto pt-2 flex items-center justify-between">
                      <QtyStepper size="sm" value={item.qty} max={item.maxQty} onChange={(q) => setQty(item.id, q)} />
                      <span className="text-right leading-tight">
                        <span className="block font-semibold text-forest">{formatPrice(item.price * item.qty)}</span>
                        {item.originalPrice > item.price && (
                          <span className="block text-xs text-ink/40 line-through">{formatPrice(item.originalPrice * item.qty)}</span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-sand px-6 py-5 bg-paper flex flex-col gap-3">
              <div className="flex justify-between items-baseline">
                <span className="text-ink/60">Estimated total</span>
                <span className="text-2xl font-bold text-forest">{formatPrice(subtotal)}</span>
              </div>
              {savings > 0 && (
                <p className="text-sm font-semibold text-clay flex justify-between">
                  <span>You&apos;re saving</span>
                  <span>{formatPrice(savings)}</span>
                </p>
              )}
              <p className="text-xs text-ink/50">No payment online. Send us your list and we&apos;ll reply with a quotation.</p>
              <button type="button" onClick={goQuote} className="w-full bg-clay hover:bg-clay-dark text-white font-semibold py-4 rounded-full transition-colors">
                Request a quotation
              </button>
              {wa && (
                <a href={wa} target="_blank" rel="noreferrer" className="w-full inline-flex items-center justify-center gap-2 border border-[#25D366] text-[#128C7E] font-medium py-3 rounded-full hover:bg-[#25D366]/10 transition-colors">
                  <WhatsAppIcon className="w-5 h-5" /> Send list on WhatsApp
                </a>
              )}
              <button type="button" onClick={closeDrawer} className="w-full text-sm font-medium text-forest py-2 hover:underline">
                Continue shopping
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
