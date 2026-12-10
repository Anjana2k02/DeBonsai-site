import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { firstImage, isNew } from '../lib/format';
import { isLowStock, isSoldOut, stockOf } from '../lib/pricing';
import Price from './Price';
import { productPath } from '../lib/paths';
import ProductImage from './ProductImage';
import { BagIcon } from './Icons';

const ProductCard = ({ plant }) => {
  const { addToCart } = useCart();
  const category = plant.categories?.name;
  const { pricing } = plant;
  const soldOut = isSoldOut(plant);

  return (
    <article className="group relative flex flex-col bg-paper rounded-3xl overflow-hidden border border-sand transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-20px_rgba(29,53,39,0.35)]">
      <Link to={productPath(plant)} className="relative block" aria-label={plant.name}>
        <ProductImage
          src={firstImage(plant)}
          alt={category ? `${plant.name} (${category})` : plant.name}
          className="aspect-[4/5]"
          imgClassName={`transition-transform duration-700 ease-out group-hover:scale-[1.06] ${soldOut ? 'grayscale-[60%] opacity-70' : ''}`}
        />
        {soldOut && (
          <span className="absolute inset-x-0 bottom-0 bg-forest-deep/80 text-white text-center text-sm font-semibold py-2 tracking-wide">
            Sold out
          </span>
        )}
      </Link>

      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
        {pricing.onSale && !soldOut && (
          <span className="bg-clay text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            -{pricing.percentOff}%
          </span>
        )}
        {isNew(plant.created_at) && !pricing.onSale && (
          <span className="bg-forest text-white text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full">
            New
          </span>
        )}
        {category && (
          <span className="bg-white/90 backdrop-blur text-forest text-[11px] font-semibold px-2.5 py-1 rounded-full">
            {category}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1 p-4 sm:p-5 flex-1">
        <Link to={productPath(plant)} className="hover:text-moss transition-colors">
          <h3 className="font-display text-lg font-semibold leading-snug line-clamp-1">{plant.name}</h3>
        </Link>
        {plant.description && (
          <p className="text-[13px] text-ink/55 line-clamp-2 leading-relaxed">{plant.description}</p>
        )}

        {isLowStock(plant) && (
          <p className="text-xs font-semibold text-clay mt-1">Only {stockOf(plant)} left</p>
        )}

        <div className="mt-auto pt-4 flex items-end justify-between gap-2">
          <Price pricing={pricing} />
          <button
            type="button"
            onClick={() => addToCart(plant)}
            disabled={soldOut}
            className="flex-shrink-0 inline-flex items-center justify-center gap-1.5 bg-forest text-white text-sm font-medium w-10 h-10 sm:w-auto sm:h-auto sm:pl-3 sm:pr-4 sm:py-2.5 rounded-full transition-all hover:bg-clay active:scale-95 disabled:bg-ink/20 disabled:hover:bg-ink/20 disabled:active:scale-100"
            aria-label={soldOut ? `${plant.name} is sold out` : `Add ${plant.name} to cart`}
          >
            <BagIcon className="w-4 h-4" />
            <span className="hidden sm:inline">{soldOut ? 'Sold' : 'Add'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export const ProductCardSkeleton = () => (
  <div className="rounded-3xl overflow-hidden border border-sand bg-paper animate-pulse">
    <div className="aspect-[4/5] bg-sand" />
    <div className="p-5 flex flex-col gap-3">
      <div className="h-4 w-2/3 bg-sand rounded" />
      <div className="h-3 w-full bg-sand/70 rounded" />
      <div className="h-6 w-1/3 bg-sand rounded mt-3" />
    </div>
  </div>
);

export const ProductGrid = ({ plants, loading, error, skeletons = 8, empty, columns = 'xl:grid-cols-4' }) => {
  if (loading) {
    return (
      <div className={`grid grid-cols-2 lg:grid-cols-3 ${columns} gap-4 sm:gap-6`}>
        {Array.from({ length: skeletons }, (_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    );
  }
  if (error) {
    return (
      <div className="rounded-3xl border border-sand bg-paper py-16 px-6 text-center text-ink/60">
        <p className="font-medium text-ink">We couldn&apos;t load the collection right now.</p>
        <p className="text-sm mt-1">Please refresh the page in a moment.</p>
      </div>
    );
  }
  if (plants.length === 0) return empty || null;

  return (
    <div className={`grid grid-cols-2 lg:grid-cols-3 ${columns} gap-4 sm:gap-6`}>
      {plants.map((plant) => <ProductCard key={plant.id} plant={plant} />)}
    </div>
  );
};

export default ProductCard;
