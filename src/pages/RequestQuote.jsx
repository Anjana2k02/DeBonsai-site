import { useState } from 'react';
import { pageTitle } from '../lib/seo';
import { useSeo } from '../lib/useSeo';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { STORE, whatsappLink } from '../config/store';
import { formatPrice } from '../lib/format';
import { LAST_QUOTE_KEY, makeQuoteRef, quoteMessage } from '../lib/quote';
import supabase from '../lib/supabaseClient';
import ProductImage from '../components/ProductImage';
import QtyStepper from '../components/QtyStepper';
import { BagIcon, ChatIcon, MailIcon, PhoneIcon, TrashIcon, WhatsAppIcon } from '../components/Icons';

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

const methodIcons = { WhatsApp: WhatsAppIcon, 'Phone call': PhoneIcon, Email: MailIcon };

const RequestQuote = () => {
  useSeo({ title: pageTitle('Request a Quotation'), path: '/request-quote', noindex: true });
  const { items, subtotal, setQty, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', phone: '', email: '', city: '', address: '', message: '', contactMethod: STORE.contactMethods[0],
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };
  const bind = (key) => ({ value: form[key], onChange: (e) => set(key, e.target.value) });

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Please enter your name';
    if (form.phone.replace(/\D/g, '').length < 9) e.phone = 'Please enter a valid phone number';
    if (form.contactMethod === 'Email' && !form.email.trim()) e.email = 'Please enter your email so we can reply';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Please enter a valid email';
    if (form.city.trim().length < 2) e.city = 'Please enter your city or town';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) {
      document.querySelector('[data-quote-form]')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    setSubmitting(true);

    const customer = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
    const request = {
      ref: makeQuoteRef(),
      createdAt: new Date().toISOString(),
      customer,
      items: items.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
      estimatedTotal: subtotal,
    };

    let saved = false;
    if (supabase) {
      const { error } = await supabase.from('quote_requests').insert({
        request_ref: request.ref,
        customer_name: customer.name,
        phone: customer.phone,
        email: customer.email || null,
        city: customer.city,
        address: customer.address || null,
        preferred_contact: customer.contactMethod,
        message: customer.message || null,
        items: request.items,
        estimated_total: request.estimatedTotal,
      });
      saved = !error;
      if (error) console.error('Quote request save failed:', error.message);
    }

    // Not saved and no WhatsApp to fall back on: keep the cart and point to phone/email.
    if (!saved && !STORE.whatsapp) {
      setSubmitting(false);
      setSubmitError(`We couldn't send your request right now. Please call us on ${STORE.phone} or email ${STORE.email}. Your cart has been kept.`);
      return;
    }

    sessionStorage.setItem(LAST_QUOTE_KEY, JSON.stringify({ ...request, saved }));
    clearCart();
    navigate('/quote-sent', { replace: true });
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-28 text-center flex flex-col items-center gap-4">
        <div className="w-20 h-20 rounded-full bg-mint flex items-center justify-center text-moss">
          <BagIcon className="w-9 h-9" strokeWidth={1.4} />
        </div>
        <h1 className="font-display text-3xl text-forest">Your cart is empty</h1>
        <p className="text-ink/60">Add the plants you like to your cart, then request a quotation.</p>
        <Link to="/shop" className="mt-2 bg-forest text-white px-7 py-3.5 rounded-full font-medium hover:bg-clay transition-colors">
          Browse the collection
        </Link>
      </div>
    );
  }

  const wa = whatsappLink(quoteMessage(items));

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      <div className="flex flex-col gap-2 mb-8 max-w-2xl">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-forest tracking-tight">Request a quotation</h1>
        <p className="text-ink/60 leading-relaxed">
          Send us the plants you&apos;re interested in. We&apos;ll contact you{STORE.replyTime ? ` ${STORE.replyTime}` : ''} with
          availability, final price and delivery options. No payment is taken on this website.
        </p>
      </div>

      <form onSubmit={submit} noValidate className="grid lg:grid-cols-[1.35fr_1fr] gap-8 lg:gap-12 items-start">
        <div className="flex flex-col gap-8" data-quote-form>
          <section className="bg-paper border border-sand rounded-3xl p-6 sm:p-8 flex flex-col gap-5">
            <h2 className="font-display text-2xl font-semibold text-forest flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-forest text-white text-sm font-sans flex items-center justify-center">1</span>
              Your details
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full name" error={errors.name}>
                <input className={inputClass(errors.name)} {...bind('name')} autoComplete="name" />
              </Field>
              <Field label="Phone / WhatsApp" error={errors.phone}>
                <input className={inputClass(errors.phone)} {...bind('phone')} type="tel" autoComplete="tel" placeholder="07X XXX XXXX" />
              </Field>
            </div>
            <Field label="Email" optional={form.contactMethod !== 'Email'} error={errors.email}>
              <input className={inputClass(errors.email)} {...bind('email')} type="email" autoComplete="email" />
            </Field>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="City / Town" error={errors.city}>
                <input className={inputClass(errors.city)} {...bind('city')} autoComplete="address-level2" placeholder="For delivery options" />
              </Field>
              <Field label="Address" optional>
                <input className={inputClass()} {...bind('address')} autoComplete="street-address" />
              </Field>
            </div>
          </section>

          <section className="bg-paper border border-sand rounded-3xl p-6 sm:p-8 flex flex-col gap-5">
            <h2 className="font-display text-2xl font-semibold text-forest flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-forest text-white text-sm font-sans flex items-center justify-center">2</span>
              How should we reply?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Preferred contact method">
              {STORE.contactMethods.map((m) => {
                const Icon = methodIcons[m] || ChatIcon;
                const active = form.contactMethod === m;
                return (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => set('contactMethod', m)}
                    className={`flex items-center gap-3 p-4 rounded-2xl border-2 text-left font-medium transition-colors ${
                      active ? 'border-moss bg-mint/50 text-forest' : 'border-sand bg-white text-ink/70 hover:border-sage'
                    }`}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {m}
                  </button>
                );
              })}
            </div>
            <Field label="Message" optional>
              <textarea
                className={`${inputClass()} min-h-28 resize-y`}
                {...bind('message')}
                placeholder="Questions, preferred sizes, gift wrapping, when you need the plants…"
              />
            </Field>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-[126px] bg-paper border border-sand rounded-3xl p-6 sm:p-8 flex flex-col gap-5">
          <h2 className="font-display text-2xl font-semibold text-forest">Plants in your request</h2>
          <div className="flex flex-col gap-4 max-h-[360px] overflow-y-auto pr-1">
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

          <div className="border-t border-sand pt-4 flex justify-between items-baseline">
            <span className="text-ink/70">Estimated total</span>
            <span className="text-2xl font-bold text-forest">{formatPrice(subtotal)}</span>
          </div>
          <p className="text-xs text-ink/50 -mt-2">Based on listed prices. Your final quotation, including delivery, will be confirmed by us.</p>

          {submitError && <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">{submitError}</p>}

          <button type="submit" disabled={submitting} className="w-full bg-clay hover:bg-clay-dark disabled:opacity-60 text-white font-semibold py-4 rounded-full transition-colors flex items-center justify-center gap-2 text-[17px]">
            {submitting ? (
              <>
                <span className="w-5 h-5 rounded-full border-2 border-white/40 border-t-white animate-spin" /> Sending…
              </>
            ) : (
              'Send quotation request'
            )}
          </button>
          {wa && (
            <a href={wa} target="_blank" rel="noreferrer" className="w-full inline-flex items-center justify-center gap-2 border border-[#25D366] text-[#128C7E] font-medium py-3.5 rounded-full hover:bg-[#25D366]/10 transition-colors">
              <WhatsAppIcon className="w-5 h-5" /> Or send this list on WhatsApp
            </a>
          )}
          <p className="text-xs text-center text-ink/50">No payment needed. We&apos;ll contact you before anything is arranged.</p>
        </aside>
      </form>
    </div>
  );
};

export default RequestQuote;
