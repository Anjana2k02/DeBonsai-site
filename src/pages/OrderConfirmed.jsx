import { Link, Navigate } from 'react-router-dom';
import { STORE, whatsappLink } from '../config/store';
import { formatPrice } from '../lib/format';
import { LAST_ORDER_KEY } from './Checkout';
import { CheckIcon, WhatsAppIcon } from '../components/Icons';

const readOrder = () => {
  try {
    return JSON.parse(sessionStorage.getItem(LAST_ORDER_KEY) || 'null');
  } catch {
    return null;
  }
};

const orderMessage = (o) =>
  [
    `Hi ${STORE.name}, I'd like to place this order:`,
    `Order: ${o.ref}`,
    '',
    ...o.items.map((i) => `• ${i.qty} × ${i.name}: ${formatPrice(i.price * i.qty)}`),
    '',
    o.discount ? `Coupon ${o.coupon}: -${formatPrice(o.discount)}` : '',
    `Total: ${formatPrice(o.total)}${o.delivery === null ? ' (+ delivery)' : ''}`,
    `Payment: ${o.payment}`,
    '',
    `Name: ${o.customer.name}`,
    `Phone: ${o.customer.phone}`,
    `Address: ${o.customer.address}, ${o.customer.city}`,
    o.customer.notes ? `Notes: ${o.customer.notes}` : '',
  ]
    .filter((l, i, arr) => !(l === '' && arr[i - 1] === ''))
    .join('\n');

const OrderConfirmed = () => {
  const order = readOrder();
  if (!order) return <Navigate to="/" replace />;

  const wa = whatsappLink(orderMessage(order));
  const needsWhatsApp = !order.saved;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
      <div className="text-center flex flex-col items-center gap-4">
        <div className="w-20 h-20 rounded-full bg-moss text-white flex items-center justify-center animate-fade-up">
          <CheckIcon className="w-10 h-10" strokeWidth={2.5} />
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-forest tracking-tight">
          {needsWhatsApp ? 'Almost done!' : `Thank you, ${order.customer.name.split(' ')[0]}!`}
        </h1>
        <p className="text-ink/65 max-w-md">
          {needsWhatsApp
            ? 'Tap the button below to send your order to us on WhatsApp. We will confirm it right away.'
            : `Your order has been received. We will call you on ${order.customer.phone} to confirm the details and delivery date.`}
        </p>
        <p className="text-sm bg-mint text-forest font-semibold px-4 py-2 rounded-full">Order reference: {order.ref}</p>
      </div>

      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          className={`mt-8 w-full inline-flex items-center justify-center gap-2 font-semibold py-4 rounded-full transition ${
            needsWhatsApp ? 'bg-[#25D366] text-white hover:brightness-95 text-lg' : 'border border-[#25D366] text-[#128C7E] hover:bg-[#25D366]/10'
          }`}
        >
          <WhatsAppIcon className="w-5 h-5" /> {needsWhatsApp ? 'Send order on WhatsApp' : 'Message us about this order'}
        </a>
      )}

      <div className="mt-8 bg-paper border border-sand rounded-3xl p-6 sm:p-8 flex flex-col gap-4">
        <h2 className="font-display text-xl font-semibold text-forest">Order details</h2>
        <ul className="flex flex-col gap-2 text-[15px]">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4">
              <span className="text-ink/75">{i.qty} × {i.name}</span>
              <span className="font-medium">{formatPrice(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        {order.discount > 0 && (
          <div className="flex justify-between text-[15px] text-clay font-medium">
            <span>Coupon ({order.coupon})</span>
            <span>−{formatPrice(order.discount)}</span>
          </div>
        )}
        <div className="border-t border-sand pt-3 flex justify-between items-baseline">
          <span className="font-semibold">Total</span>
          <span className="text-xl font-bold text-forest">
            {formatPrice(order.total)}
            {order.delivery === null && <span className="text-sm font-normal text-ink/50"> + delivery</span>}
          </span>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 text-sm border-t border-sand pt-4">
          <div>
            <p className="text-ink/50 mb-1">Deliver to</p>
            <p className="text-ink/80">{order.customer.name}<br />{order.customer.address}<br />{order.customer.city}</p>
          </div>
          <div>
            <p className="text-ink/50 mb-1">Payment</p>
            <p className="text-ink/80">{order.payment}</p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid sm:grid-cols-2 gap-3">
        <Link to="/care-guide" className="text-center border border-forest/20 text-forest font-semibold py-3.5 rounded-full hover:bg-forest hover:text-white transition-colors">
          Read the care guide
        </Link>
        <Link to="/shop" className="text-center bg-forest text-white font-semibold py-3.5 rounded-full hover:bg-clay transition-colors">
          Continue shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderConfirmed;
