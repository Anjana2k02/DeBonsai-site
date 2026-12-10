import { Link } from 'react-router-dom';
import { STORE, whatsappLink } from '../config/store';
import Logo from './Logo';
import { FacebookIcon, InstagramIcon, MailIcon, PhoneIcon, WhatsAppIcon } from './Icons';

const Footer = () => {
  const wa = whatsappLink(`Hi ${STORE.name}, I have a question about your bonsai.`);
  const socials = [
    { href: STORE.social.facebook, label: 'Facebook', Icon: FacebookIcon },
    { href: STORE.social.instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: wa, label: 'WhatsApp', Icon: WhatsAppIcon },
  ].filter((s) => s.href);

  return (
    <footer id="contact" className="bg-forest-deep text-cream/60 mt-24">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-16 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.3fr] gap-12 pb-12 border-b border-white/10">
          <div className="flex flex-col gap-5">
            <Logo light />
            <p className="text-sm leading-relaxed max-w-sm">
              Hand-selected bonsai trees for the modern home. Each tree is carefully chosen and cultivated to bring nature&apos;s quiet elegance into your space.
            </p>
            {socials.length > 0 && (
              <div className="flex gap-2.5">
                {socials.map(({ href, label, Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="w-10 h-10 rounded-full bg-white/5 hover:bg-clay text-cream flex items-center justify-center transition-colors">
                    <Icon className="w-[18px] h-[18px]" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="text-cream text-xs font-semibold uppercase tracking-[0.18em]">Shop</h3>
            <ul className="flex flex-col gap-3 text-sm">
              <li><Link to="/shop" className="hover:text-sage transition-colors">All bonsai</Link></li>
              <li><Link to="/shop?sort=newest" className="hover:text-sage transition-colors">New arrivals</Link></li>
              <li><Link to="/shop?sale=1" className="hover:text-sage transition-colors">Offers & deals</Link></li>
              <li><Link to="/shop?sort=price-asc" className="hover:text-sage transition-colors">Price: low to high</Link></li>
              <li><Link to="/checkout" className="hover:text-sage transition-colors">Checkout</Link></li>
            </ul>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="text-cream text-xs font-semibold uppercase tracking-[0.18em]">Help</h3>
            <ul className="flex flex-col gap-3 text-sm">
              <li><Link to="/care-guide" className="hover:text-sage transition-colors">Care guide</Link></li>
              <li><Link to="/#faq" className="hover:text-sage transition-colors">FAQ</Link></li>
              <li><Link to="/#how-to-order" className="hover:text-sage transition-colors">How to order</Link></li>
            </ul>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="text-cream text-xs font-semibold uppercase tracking-[0.18em]">Get in touch</h3>
            <ul className="flex flex-col gap-3 text-sm">
              <li>
                <a href={`tel:${STORE.phone.replace(/[^\d+]/g, '')}`} className="flex items-center gap-2.5 hover:text-sage transition-colors">
                  <PhoneIcon className="w-4 h-4" /> {STORE.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${STORE.email}`} className="flex items-center gap-2.5 hover:text-sage transition-colors">
                  <MailIcon className="w-4 h-4" /> {STORE.email}
                </a>
              </li>
              {wa && (
                <li>
                  <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 mt-1 bg-[#25D366] text-white font-medium px-4 py-2.5 rounded-full hover:brightness-95">
                    <WhatsAppIcon className="w-4 h-4" /> Chat on WhatsApp
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row gap-4 justify-between items-center text-xs">
          <p>&copy; {new Date().getFullYear()} {STORE.name}. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span className="text-cream/40">We accept</span>
            {STORE.paymentMethods.map((m) => (
              <span key={m.id} className="border border-white/15 rounded-md px-2.5 py-1 text-cream/70">{m.label}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
