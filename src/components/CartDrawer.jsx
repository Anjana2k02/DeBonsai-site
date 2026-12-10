import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { STORE } from '../config/store';
import { formatPrice } from '../lib/format';
import ProductImage from './ProductImage';
import QtyStepper from './QtyStepper';
import { BagIcon, CloseIcon, LockIcon, TrashIcon, TruckIcon } from './Icons';

export const FreeDeliveryProgress = ({ subtotal }) => {
  const target = STORE.freeDeliveryOver;
  if (!target) return null;
  const remaining = Math.max(target - subtotal, 0);
  const pct = Math.min((subtotal / target) * 100, 100);
  return (
    <div className="rounded-2xl bg-mint/70 p-4">
      <p className="text-sm text-forest flex items-center gap-2">
        <TruckIcon className="w-4 h-4" />
        {remaining > 0 ? (
          <span>
            Add <strong>{formatPrice(remaining)}</strong> more for <strong>free delivery</strong>
          </span>
        ) : (
          <span><strong>You&apos;ve unlocked free delivery!</strong></span>
        )}
      </p>
      <div className="mt-2.5 h-1.5 rounded-full bg-white overflow-hidden">
        <div className="h-full bg-moss rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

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

  const goCheckout = () => {
    closeDrawer();
    navigate('/checkout');
  };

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
              <FreeDeliveryProgress subtotal={subtotal} />
              {items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <Link to={`/product/${item.id}`} onClick={closeDrawer} className="flex-shrink-0">
                    <ProductImage src={item.image} alt={item.name} className="w-22 h-26 rounded-2xl" />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex justify-between gap-2">
                      <div className="min-w-0">
                        <Link to={`/product/${item.id}`} onClick={closeDrawer} className="font-display font-semibold leading-snug line-clamp-2 hover:text-moss">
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
                <span className="text-ink/60">Subtotal</span>
                <span className="text-2xl font-bold text-forest">{formatPrice(subtotal)}</span>
              </div>
              {savings > 0 && (
                <p className="text-sm font-semibold text-clay flex justify-between">
                  <span>You&apos;re saving</span>
                  <span>{formatPrice(savings)}</span>
                </p>
              )}
              <p className="text-xs text-ink/50">Delivery and coupon codes at checkout. No account needed.</p>
              <button type="button" onClick={goCheckout} className="w-full bg-clay hover:bg-clay-dark text-white font-semibold py-4 rounded-full transition-colors flex items-center justify-center gap-2">
                <LockIcon className="w-4 h-4" />
                Checkout securely
              </button>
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
