import { Link } from 'react-router-dom';
import { LeafIcon } from '../components/Icons';
import { pageTitle } from '../lib/seo';
import { useSeo } from '../lib/useSeo';

const NotFound = () => {
  useSeo({ title: pageTitle('Page Not Found'), noindex: true });
  return (
  <div className="max-w-xl mx-auto px-6 py-28 text-center flex flex-col items-center gap-4">
    <LeafIcon className="w-14 h-14 text-sage" strokeWidth={1.2} />
    <h1 className="font-display text-4xl text-forest">Page not found</h1>
    <p className="text-ink/60">The page you are looking for has wandered off the path.</p>
    <Link to="/shop" className="mt-2 bg-forest text-white px-7 py-3.5 rounded-full font-medium hover:bg-clay transition-colors">
      Browse the collection
    </Link>
  </div>
  );
};

export default NotFound;
