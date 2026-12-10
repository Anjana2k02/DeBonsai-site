import { formatPrice } from '../lib/format';

// Shows the final price, and the crossed-out original price when discounted.
const Price = ({ pricing, size = 'md', qty = 1 }) => {
  const big = { sm: 'text-base', md: 'text-xl', lg: 'text-3xl' }[size];
  const small = { sm: 'text-xs', md: 'text-sm', lg: 'text-lg' }[size];
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className={`${big} font-bold tracking-tight ${pricing.onSale ? 'text-clay' : 'text-forest'}`}>
        {formatPrice(pricing.price * qty)}
      </span>
      {pricing.onSale && (
        <span className={`${small} text-ink/40 line-through`}>{formatPrice(pricing.original * qty)}</span>
      )}
    </span>
  );
};

export default Price;
