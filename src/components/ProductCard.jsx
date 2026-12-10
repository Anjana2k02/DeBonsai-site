import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { firstImage, formatPrice, isNew } from '../lib/format';
import ProductImage from './ProductImage';
import { BagIcon } from './Icons';

const ProductCard = ({ plant }) => {
  const { addToCart } = useCart();
  const category = plant.categories?.name;

  return (
    <article className="group relative flex flex-col bg-paper rounded-3xl overflow-hidden border border-sand transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-20px_rgba(29,53,39,0.35)]">
      <Link to={`/product/${plant.id}`} className="block" aria-label={plant.name}>
        <ProductImage
          src={firstImage(plant)}
          alt={plant.name}
          className="aspect-[4/5]"
          imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
      </Link>

      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
        {isNew(plant.created_at) && (
          <span className="bg-clay text-white text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full">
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
        <Link to={`/product/${plant.id}`} className="hover:text-moss transition-colors">
          <h3 className="font-display text-lg font-semibold leading-snug line-clamp-1">{plant.name}</h3>
        </Link>
        {plant.description && (
          <p className="text-[13px] text-ink/55 line-clamp-2 leading-relaxed">{plant.description}</p>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between gap-3">
          <span className="text-xl font-bold text-forest tracking-tight">{formatPrice(plant.price)}</span>
          <button
            type="button"
            onClick={() => addToCart(plant)}
            className="inline-flex items-center gap-1.5 bg-forest text-white text-sm font-medium pl-3 pr-4 py-2.5 rounded-full transition-all hover:bg-clay active:scale-95"
            aria-label={`Add ${plant.name} to cart`}
          >
            <BagIcon className="w-4 h-4" />
            Add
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

export const ProductGrid = ({ plants, loading, error, skeletons = 8, empty }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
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
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
      {plants.map((plant) => <ProductCard key={plant.id} plant={plant} />)}
    </div>
  );
};

export default ProductCard;
