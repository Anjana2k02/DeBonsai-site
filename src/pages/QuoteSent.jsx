import { Link, Navigate } from 'react-router-dom';
import { pageTitle } from '../lib/seo';
import { useSeo } from '../lib/useSeo';
import { STORE, whatsappLink } from '../config/store';
import { formatPrice } from '../lib/format';
import { LAST_QUOTE_KEY, quoteMessage } from '../lib/quote';
import { CheckIcon, MailIcon, PhoneIcon, WhatsAppIcon } from '../components/Icons';

const readRequest = () => {
  try {
    return JSON.parse(sessionStorage.getItem(LAST_QUOTE_KEY) || 'null');
  } catch {
    return null;
  }
};

const QuoteSent = () => {
  useSeo({ title: pageTitle('Quotation Request Sent'), path: '/quote-sent', noindex: true });
  const request = readRequest();
  if (!request) return <Navigate to="/" replace />;

  const { customer, items, ref, saved } = request;
  const wa = whatsappLink(quoteMessage(items, { ref, customer }));
  const needsWhatsApp = !saved;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
      <div className="text-center flex flex-col items-center gap-4">
        <div className="w-20 h-20 rounded-full bg-moss text-white flex items-center justify-center animate-fade-up">
          <CheckIcon className="w-10 h-10" strokeWidth={2.5} />
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-forest tracking-tight">
          {needsWhatsApp ? 'One last step' : `Thank you, ${customer.name.split(' ')[0]}!`}
        </h1>
        <p className="text-ink/65 max-w-md">
          {needsWhatsApp
            ? 'Tap the button below to send your request to us on WhatsApp.'
            : `We've received your quotation request and will contact you by ${customer.contactMethod.toLowerCase()}${
                STORE.replyTime ? ` ${STORE.replyTime}` : ' soon'
              } with availability, prices and delivery options.`}
        </p>
        <p className="text-sm bg-mint text-forest font-semibold px-4 py-2 rounded-full">Request reference: {ref}</p>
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
          <WhatsAppIcon className="w-5 h-5" /> {needsWhatsApp ? 'Send request on WhatsApp' : 'Need it sooner? Message us on WhatsApp'}
        </a>
      )}

      <div className="mt-8 bg-paper border border-sand rounded-3xl p-6 sm:p-8 flex flex-col gap-4">
        <h2 className="font-display text-xl font-semibold text-forest">Your request</h2>
        <ul className="flex flex-col gap-2 text-[15px]">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4">
              <span className="text-ink/75">{i.qty} × {i.name}</span>
              <span className="font-medium">{formatPrice(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="border-t border-sand pt-3 flex justify-between items-baseline">
          <span className="font-semibold">Estimated total</span>
          <span className="text-xl font-bold text-forest">{formatPrice(request.estimatedTotal)}</span>
        </div>
        <p className="text-xs text-ink/50">Final price and delivery will be confirmed in your quotation.</p>
      </div>

      <div className="mt-6 rounded-3xl bg-forest text-cream p-6 sm:p-8 flex flex-col gap-3">
        <p className="font-display text-lg text-white">Questions in the meantime?</p>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-8 text-sm">
          <a href={`tel:${STORE.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 hover:text-sage"><PhoneIcon className="w-4 h-4" /> {STORE.phone}</a>
          <a href={`mailto:${STORE.email}`} className="inline-flex items-center gap-2 hover:text-sage"><MailIcon className="w-4 h-4" /> {STORE.email}</a>
        </div>
      </div>

      <div className="mt-8 grid sm:grid-cols-2 gap-3">
        <Link to="/care-guide" className="text-center border border-forest/20 text-forest font-semibold py-3.5 rounded-full hover:bg-forest hover:text-white transition-colors">
          Read the care guide
        </Link>
        <Link to="/shop" className="text-center bg-forest text-white font-semibold py-3.5 rounded-full hover:bg-clay transition-colors">
          Keep browsing
        </Link>
      </div>
    </div>
  );
};

export default QuoteSent;
