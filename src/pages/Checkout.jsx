import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { STORE } from '../config/store';
import { formatPrice } from '../lib/format';
import supabase from '../lib/supabaseClient';
import ProductImage from '../components/ProductImage';
import QtyStepper from '../components/QtyStepper';
import { FreeDeliveryProgress } from '../components/CartDrawer';
import { BagIcon, CloseIcon, LockIcon, TagIcon, TrashIcon, UserOffIcon } from '../components/Icons';

export const LAST_ORDER_KEY = 'debonsai-last-order';

export const deliveryFor = (subtotal) => {
  if (STORE.freeDeliveryOver && subtotal >= STORE.freeDeliveryOver) return 0;
  return STORE.deliveryFee ?? null;
};

const makeOrderRef = () => {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `DB-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
};

const Field = ({ label, error, optional, children }) => (
  <label className="flex flex-col gap-1.5">
    <span className="text-sm font-medium text-ink/80">
      {label} {optional && <span className="text-ink/40 font-normal">(optional)</span>}
    </span>
    {children}
    {error && <span className="text-xs text-red-600">{error}</span>}
  </label>
);

const inputClass = (err) =>
  `w-full bg-white border rounded-xl px-4 py-3 text-[15px] outline-none transition-colors focus:border-moss focus:ring-2 focus:ring-moss/15 ${
    err ? 'border-red-400' : 'border-sand'
  }`;

const checkCoupon = async (code, subtotal) => {
  if (!supabase) throw new Error('Coupons are not available right now');
  const { data, error } = await supabase.rpc('validate_coupon', { p_code: code, p_subtotal: subtotal });
  if (error) throw new Error(error.code === 'P0001' ? error.message : 'Coupons are not available right now');
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw new Error('This coupon code is not valid');
  return { code: row.coupon_code, description: row.coupon_description, discount: Number(row.discount_amount) || 0 };
};

const CouponBox = ({ subtotal, coupon, setCoupon }) => {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lastSubtotal = useRef(subtotal);

  // Cart changed after applying a coupon: check it again (minimum order, % amount).
  useEffect(() => {
    if (!coupon || lastSubtotal.current === subtotal) return;
    lastSubtotal.current = subtotal;
    checkCoupon(coupon.code, subtotal)
      .then(setCoupon)
      .catch((e) => {
        setCoupon(null);
        setError(e.message);
      });
  }, [subtotal, coupon, setCoupon]);

  const apply = async () => {
    if (!code.trim()) return;
    setBusy(true);
    setError('');
    try {
      lastSubtotal.current = subtotal;
      setCoupon(await checkCoupon(code.trim(), subtotal));
      setCode('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (coupon) {
    return (
      <div className="flex items-center gap-3 bg-mint/70 rounded-2xl px-4 py-3">
        <TagIcon className="w-4 h-4 text-moss" />
        <div className="flex-1 min-w-0 text-sm">
          <p className="font-semibold text-forest">{coupon.code} applied</p>
          {coupon.description && <p className="text-ink/60 truncate">{coupon.description}</p>}
        </div>
        <button type="button" onClick={() => setCoupon(null)} className="p-1 text-ink/45 hover:text-clay" aria-label="Remove coupon">
          <CloseIcon className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(''); }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }}
          placeholder="Coupon code"
          className="flex-1 min-w-0 bg-white border border-sand rounded-full px-4 py-2.5 text-sm uppercase tracking-wide outline-none focus:border-moss"
          aria-label="Coupon code"
        />
        <button type="button" onClick={apply} disabled={busy || !code.trim()} className="px-5 rounded-full bg-forest text-white text-sm font-semibold disabled:opacity-50">
          {busy ? '…' : 'Apply'}
        </button>
      </div>
      {error && <p className="text-xs text-red-600 px-2">{error}</p>}
    </div>
  );
};

const Checkout = () => {
  const { items, subtotal, savings, setQty, removeFromCart, clearCart } = useCart();
  const [coupon, setCoupon] = useState(null);
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', city: '', notes: '', payment: STORE.paymentMethods[0].id });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const delivery = deliveryFor(subtotal);
  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const total = subtotal - discount + (delivery || 0);

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Please enter your full name';
    if (form.phone.replace(/\D/g, '').length < 9) e.phone = 'Please enter a valid phone number';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email';
    if (form.address.trim().length < 5) e.address = 'Please enter your delivery address';
    if (form.city.trim().length < 2) e.city = 'Please enter your city';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) {
      document.querySelector('[data-checkout-form]')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    setSubmitting(true);

    const payment = STORE.paymentMethods.find((m) => m.id === form.payment);
    const order = {
      ref: makeOrderRef(),
      createdAt: new Date().toISOString(),
      customer: {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        notes: form.notes.trim(),
      },
      payment: payment?.label || form.payment,
      items: items.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
      subtotal,
      coupon: coupon?.code || null,
      discount,
      delivery,
      total,
    };

    let saved = false;
    if (supabase) {
      const { error } = await supabase.from('orders').insert({
        order_ref: order.ref,
        customer_name: order.customer.name,
        phone: order.customer.phone,
        email: order.customer.email || null,
        address: order.customer.address,
        city: order.customer.city,
        notes: order.customer.notes || null,
        payment_method: order.payment,
        items: order.items,
        subtotal: order.subtotal,
        delivery_fee: order.delivery,
        total: order.total,
        ...(order.coupon ? { coupon_code: order.coupon, discount: order.discount } : {}),
      });
      saved = !error;
      if (error) {
        console.error('Order save failed:', error.message);
        // The coupon became invalid (expired / used up) between applying and ordering.
        if (error.code === 'P0001') {
          setCoupon(null);
          setSubmitting(false);
          setSubmitError(`${error.message}. The coupon has been removed, please review your total and place the order again.`);
          return;
        }
      }
    }

    // Without a saved order or WhatsApp, the order would be lost: keep the cart and ask the customer to contact us.
    if (!saved && !STORE.whatsapp) {
      setSubmitting(false);
      setSubmitError(`We couldn't place your order online right now. Please call us on ${STORE.phone} or email ${STORE.email}. Your cart has been kept.`);
      return;
    }

    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ ...order, saved }));
    clearCart();
    navigate('/order-confirmed', { replace: true });
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-28 text-center flex flex-col items-center gap-4">
        <div className="w-20 h-20 rounded-full bg-mint flex items-center justify-center text-moss">
          <BagIcon className="w-9 h-9" strokeWidth={1.4} />
        </div>
        <h1 className="font-display text-3xl text-forest">Your cart is empty</h1>
        <p className="text-ink/60">Add a tree to your cart to check out.</p>
        <Link to="/shop" className="mt-2 bg-forest text-white px-7 py-3.5 rounded-full font-medium hover:bg-clay transition-colors">
          Browse the collection
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      <div className="flex flex-col gap-2 mb-8">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-forest tracking-tight">Checkout</h1>
        <p className="text-ink/60 flex items-center gap-2">
          <UserOffIcon className="w-4 h-4" /> Guest checkout: no account or password needed.
        </p>
      </div>

      <form onSubmit={placeOrder} noValidate className="grid lg:grid-cols-[1.35fr_1fr] gap-8 lg:gap-12 items-start">
        <div className="flex flex-col gap-8" data-checkout-form>
          <section className="bg-paper border border-sand rounded-3xl p-6 sm:p-8 flex flex-col gap-5">
            <h2 className="font-display text-2xl font-semibold text-forest flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-forest text-white text-sm font-sans flex items-center justify-center">1</span>
              Your details
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full name" error={errors.name}>
                <input className={inputClass(errors.name)} value={form.name} onChange={set('name')} autoComplete="name" />
              </Field>
              <Field label="Phone number" error={errors.phone}>
                <input className={inputClass(errors.phone)} value={form.phone} onChange={set('phone')} type="tel" autoComplete="tel" placeholder="07X XXX XXXX" />
              </Field>
            </div>
            <Field label="Email" optional error={errors.email}>
              <input className={inputClass(errors.email)} value={form.email} onChange={set('email')} type="email" autoComplete="email" placeholder="For your order confirmation" />
            </Field>
          </section>

          <section className="bg-paper border border-sand rounded-3xl p-6 sm:p-8 flex flex-col gap-5">
            <h2 className="font-display text-2xl font-semibold text-forest flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-forest text-white text-sm font-sans flex items-center justify-center">2</span>
              Delivery address
            </h2>
            <Field label="Street address" error={errors.address}>
              <input className={inputClass(errors.address)} value={form.address} onChange={set('address')} autoComplete="street-address" />
            </Field>
            <Field label="City / Town" error={errors.city}>
              <input className={inputClass(errors.city)} value={form.city} onChange={set('city')} autoComplete="address-level2" />
            </Field>
            <Field label="Order notes" optional>
              <textarea className={`${inputClass()} min-h-24 resize-y`} value={form.notes} onChange={set('notes')} placeholder="Gift message, preferred delivery time, landmarks…" />
            </Field>
          </section>

          <section className="bg-paper border border-sand rounded-3xl p-6 sm:p-8 flex flex-col gap-4">
            <h2 className="font-display text-2xl font-semibold text-forest flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-forest text-white text-sm font-sans flex items-center justify-center">3</span>
              Payment
            </h2>
            {STORE.paymentMethods.map((m) => (
              <label key={m.id} className={`flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-colors ${form.payment === m.id ? 'border-moss bg-mint/40' : 'border-sand bg-white hover:border-sage'}`}>
                <input type="radio" name="payment" value={m.id} checked={form.payment === m.id} onChange={set('payment')} className="mt-1 accent-[#2f5d3f] w-4 h-4" />
                <span>
                  <span className="block font-semibold text-forest">{m.label}</span>
                  <span className="block text-sm text-ink/60">{m.description}</span>
                </span>
              </label>
            ))}
            <p className="text-xs text-ink/50 flex items-center gap-1.5">
              <LockIcon className="w-3.5 h-3.5" /> No card details needed. Nothing is charged online.
            </p>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-[126px] bg-paper border border-sand rounded-3xl p-6 sm:p-8 flex flex-col gap-5">
          <h2 className="font-display text-2xl font-semibold text-forest">Order summary</h2>
          <FreeDeliveryProgress subtotal={subtotal} />
          <div className="flex flex-col gap-4 max-h-[340px] overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3">
                <ProductImage src={item.image} alt={item.name} className="w-16 h-16 rounded-xl flex-shrink-0" />
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div className="flex justify-between gap-2">
                    <p className="font-medium leading-snug line-clamp-2 text-[15px]">{item.name}</p>
                    <button type="button" onClick={() => removeFromCart(item.id)} className="text-ink/35 hover:text-clay p-0.5 h-fit" aria-label={`Remove ${item.name}`}>
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <QtyStepper size="sm" value={item.qty} max={item.maxQty} onChange={(q) => setQty(item.id, q)} />
                    <span className="font-semibold text-forest text-sm">{formatPrice(item.price * item.qty)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <CouponBox subtotal={subtotal} coupon={coupon} setCoupon={setCoupon} />

          <dl className="border-t border-sand pt-4 flex flex-col gap-2.5 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-ink/60">Subtotal</dt>
              <dd className="font-medium">{formatPrice(subtotal)}</dd>
            </div>
            {savings > 0 && (
              <div className="flex justify-between text-sm text-ink/50">
                <dt>Sale savings included</dt>
                <dd>{formatPrice(savings)}</dd>
              </div>
            )}
            {discount > 0 && (
              <div className="flex justify-between text-clay font-medium">
                <dt>Coupon ({coupon.code})</dt>
                <dd>−{formatPrice(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-ink/60">Delivery</dt>
              <dd className="font-medium text-right">
                {delivery === null ? <span className="text-ink/55 text-sm">Confirmed when we call you</span> : delivery === 0 ? <span className="text-moss">Free</span> : formatPrice(delivery)}
              </dd>
            </div>
            <div className="flex justify-between items-baseline border-t border-sand pt-3 mt-1">
              <dt className="font-semibold">Total</dt>
              <dd className="text-2xl font-bold text-forest">{formatPrice(total)}</dd>
            </div>
          </dl>

          {submitError && <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">{submitError}</p>}

          <button type="submit" disabled={submitting} className="w-full bg-clay hover:bg-clay-dark disabled:opacity-60 text-white font-semibold py-4 rounded-full transition-colors flex items-center justify-center gap-2 text-[17px]">
            {submitting ? (
              <>
                <span className="w-5 h-5 rounded-full border-2 border-white/40 border-t-white animate-spin" /> Placing order…
              </>
            ) : (
              <>
                <LockIcon className="w-4 h-4" /> Place order
              </>
            )}
          </button>
          <p className="text-xs text-center text-ink/50">We will contact you to confirm your order before delivery.</p>
        </aside>
      </form>
    </div>
  );
};

export default Checkout;
