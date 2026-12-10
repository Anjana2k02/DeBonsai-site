export const Eyebrow = ({ children, light = false }) => (
  <span
    className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] ${
      light ? 'text-sage' : 'text-clay'
    }`}
  >
    <span className={`w-6 h-px ${light ? 'bg-sage' : 'bg-clay'}`} />
    {children}
  </span>
);

const SectionHeading = ({ eyebrow, title, text, center = false, action }) => (
  <div className={`flex flex-col gap-4 mb-10 ${center ? 'items-center text-center mx-auto max-w-2xl' : 'md:flex-row md:items-end md:justify-between'}`}>
    <div className={`flex flex-col gap-3 ${center ? 'items-center' : 'max-w-2xl'}`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold text-forest leading-[1.1] tracking-tight">{title}</h2>
      {text && <p className="text-ink/60 leading-relaxed">{text}</p>}
    </div>
    {action}
  </div>
);

export default SectionHeading;
