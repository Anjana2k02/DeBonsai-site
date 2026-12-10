import { Link } from 'react-router-dom';
import { STORE } from '../config/store';

const Logo = ({ light = false }) => (
  <Link to="/" className="inline-flex items-center gap-2.5 select-none group" aria-label={`${STORE.name} home`}>
    <span
      className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
        light ? 'bg-white/10 text-sage' : 'bg-forest text-cream group-hover:bg-clay'
      }`}
    >
      <svg viewBox="0 0 32 32" className="w-5 h-5" fill="currentColor" aria-hidden="true">
        <ellipse cx="11" cy="10" rx="7" ry="4.5" />
        <ellipse cx="21" cy="8" rx="6" ry="4" />
        <ellipse cx="20" cy="15" rx="5" ry="3.2" />
        <path d="M15 11c0 4-2 6-1 10h3c-1-3 0-5 3-7l-1-1c-2 1-2.6 2-3 3 0-2 .3-3.5 0-5z" />
        <path d="M8 22h16l-1.5 5h-13z" />
      </svg>
    </span>
    <span className={`font-display text-[22px] font-semibold tracking-tight ${light ? 'text-white' : 'text-forest'}`}>
      {STORE.name}
    </span>
  </Link>
);

export default Logo;
