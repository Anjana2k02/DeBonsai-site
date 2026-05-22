import React from 'react';
import { assets } from '../../assets/assets';

const Footer = () => {
  return (
    <footer className="bg-[#111827] text-gray-400 flex flex-col items-center px-[8vw] pt-20 pb-10 mt-20" id='footer'>
      <div className="w-full grid grid-cols-1 md:grid-cols-[2.5fr_1fr_1fr] gap-16 pb-12">

        {/* Left - Brand */}
        <div className="flex flex-col items-start gap-4">
          <img
            src={assets.logo}
            alt="De Bonsai"
            className="h-9 object-contain opacity-90"
            style={{ filter: 'brightness(0) invert(1)' }}
          />
          <p className="text-sm leading-relaxed text-gray-500 max-w-xs">
            Handcrafted bonsai trees for the modern home. Each tree is carefully selected and cultivated to bring nature's quiet elegance into your space.
          </p>
          <div className="flex gap-2.5 mt-1">
            {[
              { icon: assets.facebook_icon, label: 'Facebook' },
              { icon: assets.twitter_icon, label: 'Twitter' },
              { icon: assets.linkedin_icon, label: 'LinkedIn' },
            ].map(({ icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="w-9 h-9 rounded-lg bg-white/[0.06] flex items-center justify-center transition-colors hover:bg-green-600/20"
              >
                <img
                  src={icon}
                  alt={label}
                  className="w-[18px] h-[18px] opacity-60"
                  style={{ filter: 'brightness(0) invert(1)' }}
                />
              </a>
            ))}
          </div>
        </div>

        {/* Center - Company */}
        <div className="flex flex-col items-start gap-4">
          <h2 className="text-gray-100 text-[13px] font-bold uppercase tracking-[1.5px]">Company</h2>
          <ul className="flex flex-col gap-3 list-none p-0">
            {[
              { label: 'Home', href: '/' },
              { label: 'Collection', href: '#explore-menu' },
              { label: 'Care Guide', href: '#instructions' },
              { label: 'Contact', href: '#footer' },
            ].map(({ label, href }) => (
              <li key={label}>
                <a href={href} className="text-sm text-gray-500 hover:text-green-300 transition-colors">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Right - Contact */}
        <div className="flex flex-col items-start gap-4">
          <h2 className="text-gray-100 text-[13px] font-bold uppercase tracking-[1.5px]">Get In Touch</h2>
          <ul className="flex flex-col gap-3 list-none p-0">
            <li className="text-sm text-gray-500">+91 071 610 9447</li>
            <li className="text-sm text-gray-500">contact@debonsai.com</li>
          </ul>
        </div>

      </div>

      <hr className="w-full h-px bg-white/[0.08] border-none" />
      <p className="w-full text-center text-[13px] text-gray-600 pt-6">
        &copy; {new Date().getFullYear()} De Bonsai. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
