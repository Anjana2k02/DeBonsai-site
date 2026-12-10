import { MinusIcon, PlusIcon } from './Icons';

const QtyStepper = ({ value, onChange, min = 1, max = 99, size = 'md' }) => {
  const btn = size === 'sm' ? 'w-8 h-8' : 'w-11 h-11';
  return (
    <div className="inline-flex items-center rounded-full border border-sand bg-white">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        className={`${btn} flex items-center justify-center rounded-full text-ink/70 hover:bg-cream disabled:opacity-35`}
        aria-label="Decrease quantity"
      >
        <MinusIcon className="w-4 h-4" />
      </button>
      <span className={`${size === 'sm' ? 'w-6 text-sm' : 'w-8'} text-center font-semibold tabular-nums`} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        className={`${btn} flex items-center justify-center rounded-full text-ink/70 hover:bg-cream disabled:opacity-35`}
        aria-label="Increase quantity"
      >
        <PlusIcon className="w-4 h-4" />
      </button>
    </div>
  );
};

export default QtyStepper;
