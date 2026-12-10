import { useEffect, useId, useRef, useState } from 'react';
import { CheckIcon, ChevronDownIcon, SortIcon } from './Icons';

// Styled replacement for a native <select>: button + popover list.
// options: [{ value, label, hint? }]
const SortMenu = ({ value, options, onChange, label = 'Sort by', className = '' }) => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const buttonRef = useRef(null);
  const listId = useId();

  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
  const selected = options[selectedIndex];

  useEffect(() => {
    if (!open) return;
    setActive(selectedIndex);
    listRef.current?.focus();
    const onDown = (e) => !rootRef.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [open, selectedIndex]);

  const choose = (i) => {
    onChange(options[i].value);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onListKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % options.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + options.length) % options.length); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape' || e.key === 'Tab') { setOpen(false); if (e.key === 'Escape') buttonRef.current?.focus(); }
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen(true); }
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        className={`w-full h-full min-h-12 inline-flex items-center gap-2.5 bg-white border rounded-full pl-4 pr-3.5 py-3 text-[15px] text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-moss/25 ${
          open ? 'border-moss shadow-[0_0_0_3px_rgba(47,93,63,0.12)]' : 'border-sand hover:border-sage'
        }`}
      >
        <SortIcon className="w-4 h-4 text-ink/45 flex-shrink-0" />
        <span className="flex-1 min-w-0 truncate">
          <span className="text-ink/50 hidden sm:inline">{label}: </span>
          <span className="font-semibold text-forest">{selected?.label}</span>
        </span>
        <ChevronDownIcon className={`w-4 h-4 text-ink/50 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${listId}-${active}`}
          onKeyDown={onListKey}
          className="absolute right-0 z-30 mt-2 w-full min-w-[240px] origin-top-right rounded-2xl bg-white border border-sand p-1.5 shadow-[0_20px_50px_-15px_rgba(29,53,39,0.35)] outline-none animate-pop"
        >
          {options.map((o, i) => {
            const isSelected = i === selectedIndex;
            return (
              <li
                key={o.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(i)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer text-[15px] transition-colors ${
                  i === active ? 'bg-cream' : ''
                } ${isSelected ? 'text-forest font-semibold' : 'text-ink/75'}`}
              >
                <span className="flex-1">
                  {o.label}
                  {o.hint && <span className="block text-xs font-normal text-ink/45">{o.hint}</span>}
                </span>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${isSelected ? 'bg-forest text-white' : ''}`}>
                  {isSelected && <CheckIcon className="w-3 h-3" strokeWidth={3} />}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default SortMenu;
