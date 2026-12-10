import SectionHeading, { Eyebrow } from './SectionHeading';
import { DropletIcon, PotIcon, ScissorsIcon } from './Icons';

export const careEssentials = [
  {
    Icon: DropletIcon,
    title: 'Watering Guide',
    items: [
      'Water deeply only when the soil feels slightly dry to the touch, not on a set calendar schedule.',
      'Pour water thoroughly until it starts running out of the bottom drainage holes of the pot.',
      'Never let the roots sit in standing water to prevent root rot and disease.',
    ],
  },
  {
    Icon: PotIcon,
    title: 'Repotting & Soil',
    items: [
      'Repot younger deciduous trees every 2-3 years, and mature evergreens every 4-5 years.',
      'Perform repotting in early spring when the tree is just emerging from winter dormancy.',
      'Use a specialized well-draining Bonsai soil mix consisting of Akadama, pumice, and lava rock.',
    ],
  },
  {
    Icon: ScissorsIcon,
    title: 'Trimming & Shaping',
    items: [
      "Prune back new shoots in spring and summer to maintain the tree's beautiful miniature form.",
      'Pinch back new growth buds regularly to encourage dense, fine foliage pad development.',
      'Use sharp shears to make clean, fast cuts that heal rapidly without leaving permanent scars.',
    ],
  },
];

const history = [
  { num: '01', title: 'Japanese Refinement', text: "Around 800 AD, Zen Buddhist monks brought the art to Japan, refining it to focus purely on the individual tree's form, balance, and spiritual essence." },
  { num: '02', title: 'Nobility & Zen', text: 'For centuries, owning and styling Bonsai was a privilege reserved for Japanese nobility, priests, and samurai as a meditation on patience.' },
  { num: '03', title: 'Global Spread', text: 'By the mid-20th century, the art form transcended boundaries, inspiring millions globally with its philosophy of harmony and quiet contemplation.' },
];

const philosophies = [
  { title: 'Classical Styles', text: "From the dignified Formal Upright to the wind-swept Slanting and dramatic cascading styles, choose a layout that tells the story of the tree's natural habitat." },
  { title: 'Harmonious Pots', text: "The pot is the frame of your masterpiece. Selecting the perfect ceramic tray (balancing color, shape, depth, and texture) complements the tree's design." },
  { title: 'Miniature Landscapes', text: 'Integrate aged rocks, lush moss, and secondary accent plants to recreate the rugged depth of a mountain cliffside or a peaceful forest meadow.' },
  { title: 'Deadwood Techniques', text: 'Employing advanced styling like Jin (dead branches) and Shari (exposed trunk wood) adds a dramatic sense of age and natural survival.' },
];

export const CareEssentials = ({ heading = true }) => (
  <div>
    {heading && (
      <SectionHeading
        eyebrow="Care Guide"
        title="Keep your bonsai thriving"
        text="Bonsai trees are living art pieces that grow more beautiful with time. Follow these essential guidelines to keep your tree healthy and vibrant."
      />
    )}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {careEssentials.map(({ Icon, title, items }) => (
        <div key={title} className="bg-paper p-8 rounded-3xl border border-sand flex flex-col gap-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(29,53,39,0.3)]">
          <div className="bg-mint text-moss w-13 h-13 rounded-2xl flex items-center justify-center">
            <Icon className="w-6 h-6" strokeWidth={2} />
          </div>
          <h3 className="font-display text-xl font-semibold text-forest">{title}</h3>
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li key={item} className="text-[14.5px] text-ink/65 leading-relaxed pl-5 relative before:content-[''] before:absolute before:left-0 before:top-[9px] before:w-1.5 before:h-1.5 before:rounded-full before:bg-clay">
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </div>
);

export const Heritage = () => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center bg-paper p-6 sm:p-10 rounded-[32px] border border-sand">
    <div className="relative rounded-3xl overflow-hidden h-[300px] lg:h-[500px]">
      <img src="https://images.unsplash.com/photo-1613143577531-10c0e5a953e5?w=900&q=80" alt="An old bonsai tree" loading="lazy" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent p-8 flex flex-col justify-end items-start gap-3">
        <span className="bg-clay text-white px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide">Est. 800 AD</span>
        <h4 className="font-display text-white text-2xl font-semibold">The Heritage of Bonsai</h4>
      </div>
    </div>
    <div className="flex flex-col gap-5">
      <Eyebrow>The Legend</Eyebrow>
      <h2 className="font-display text-3xl sm:text-4xl font-semibold text-forest tracking-tight leading-tight">A heritage of patience</h2>
      <p className="text-ink/65 leading-relaxed">
        The practice of cultivating miniature trees originated in China over 2,000 years ago, known as <em>Penjing</em>. These early designs represented entire natural landscapes in shallow ceramic bowls.
      </p>
      <div className="flex flex-col gap-6 mt-2">
        {history.map((step) => (
          <div key={step.num} className="flex gap-5 items-start">
            <div className="min-w-11 h-11 rounded-full bg-mint text-moss font-display font-semibold flex items-center justify-center">{step.num}</div>
            <div className="flex flex-col gap-1">
              <h5 className="font-semibold text-forest">{step.title}</h5>
              <p className="text-sm text-ink/60 leading-relaxed">{step.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const Philosophies = () => (
  <div>
    <SectionHeading
      center
      eyebrow="The Art Form"
      title="Design philosophies"
      text="Unleash your creativity by mastering the traditional design elements that elevate a simple plant into a living sculpture."
    />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {philosophies.map((card, i) => (
        <div key={card.title} className="bg-paper p-7 rounded-3xl border border-sand flex flex-col gap-3 transition-all duration-300 hover:border-moss/30 hover:-translate-y-1">
          <span className="font-display text-3xl text-clay/80">0{i + 1}</span>
          <h4 className="font-display text-lg font-semibold text-forest">{card.title}</h4>
          <p className="text-sm text-ink/60 leading-relaxed">{card.text}</p>
        </div>
      ))}
    </div>
  </div>
);
