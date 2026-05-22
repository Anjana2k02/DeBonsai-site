import React from 'react';

const AccentTag = ({ children }) => (
  <span className="inline-block bg-green-700/[0.1] text-green-700 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
    {children}
  </span>
);

const Instructions = () => {
  return (
    <div className="py-16 flex flex-col gap-20" id='instructions'>

      {/* 1. CARE ESSENTIALS */}
      <div>
        <div className="flex flex-col items-start gap-3 max-w-[700px] mb-10">
          <AccentTag>Care Guide</AccentTag>
          <h2 className="text-[34px] font-extrabold text-gray-900 tracking-tight leading-snug">Keep Your Bonsai Thriving</h2>
          <p className="text-base text-gray-500 leading-relaxed">
            Bonsai trees are living art pieces that grow more beautiful with time. Follow these essential guidelines to keep your tree healthy and vibrant.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-4.3-7-11-7-11S5 10.7 5 15a7 7 0 0 0 7 7z"/></svg>,
              title: 'Watering Guide',
              items: ['Water deeply only when the soil feels slightly dry to the touch, not on a set calendar schedule.', 'Pour water thoroughly until it starts running out of the bottom drainage holes of the pot.', 'Never let the roots sit in standing water to prevent root rot and disease.']
            },
            {
              icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/></svg>,
              title: 'Repotting & Soil',
              items: ['Repot younger deciduous trees every 2-3 years, and mature evergreens every 4-5 years.', 'Perform repotting in early spring when the tree is just emerging from winter dormancy.', 'Use a specialized well-draining Bonsai soil mix consisting of Akadama, pumice, and lava rock.']
            },
            {
              icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="9.8" y1="8.5" x2="19" y2="17.7"/><line x1="9.8" y1="15.5" x2="19" y2="6.3"/></svg>,
              title: 'Trimming & Shaping',
              items: ['Prune back new shoots in spring and summer to maintain the tree\'s beautiful miniature form.', 'Pinch back new growth buds regularly to encourage dense, fine foliage pad development.', 'Use sharp shears to make clean, fast cuts that heal rapidly without leaving permanent scars.']
            }
          ].map((card, i) => (
            <div key={i} className="bg-[#faf6f0] p-8 rounded-2xl border border-[#e5ddd0] shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md hover:border-green-700/20">
              <div className="bg-green-700/[0.1] text-green-700 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                {card.icon}
              </div>
              <h3 className="text-[20px] font-bold text-gray-900">{card.title}</h3>
              <ul className="flex flex-col gap-3 list-none p-0">
                {card.items.map((item, j) => (
                  <li key={j} className="text-[14.5px] text-gray-600 leading-relaxed pl-5 relative before:content-['•'] before:absolute before:left-1 before:text-green-700 before:font-bold before:text-lg before:top-[-2px]">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* 2. HISTORY & STORY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center bg-[#faf6f0] p-10 rounded-[28px] border border-[#e5ddd0] shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
        <div className="relative rounded-2xl overflow-hidden h-[300px] lg:h-[480px]">
          <img src="https://images.unsplash.com/photo-1613143577531-10c0e5a953e5?w=800" alt="Bonsai history" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent p-8 flex flex-col justify-end items-start gap-3">
            <span className="bg-green-700 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">Est. 800 AD</span>
            <h4 className="text-white text-[22px] font-bold">The Heritage of Bonsai</h4>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <AccentTag>The Legend</AccentTag>
          <h2 className="text-[34px] font-extrabold text-gray-900 tracking-tight leading-snug">A Heritage of Patience</h2>
          <p className="text-base text-gray-600 leading-relaxed">
            The practice of cultivating miniature trees originated in China over 2,000 years ago, known as <em>Penjing</em>. These early designs represented entire natural landscapes in shallow ceramic bowls.
          </p>
          <div className="flex flex-col gap-6 mt-2">
            {[
              { num: '01', title: 'Japanese Refinement', text: 'Around 800 AD, Zen Buddhist monks brought the art to Japan, refining it to focus purely on the individual tree\'s form, balance, and spiritual essence.' },
              { num: '02', title: 'Nobility & Zen', text: 'For centuries, owning and styling Bonsai was a privilege reserved for Japanese nobility, priests, and samurai as a meditation on patience.' },
              { num: '03', title: 'Global Spread', text: 'By the mid-20th century, the art form transcended boundaries, inspiring millions globally with its philosophy of harmony and quiet contemplation.' },
            ].map((step) => (
              <div key={step.num} className="flex gap-5 items-start">
                <div className="min-w-[40px] h-10 rounded-full bg-green-700/[0.1] text-green-700 font-extrabold text-lg flex items-center justify-center flex-shrink-0">
                  {step.num}
                </div>
                <div className="flex flex-col gap-1">
                  <h5 className="text-base font-bold text-gray-900">{step.title}</h5>
                  <p className="text-[14px] text-gray-500 leading-relaxed">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. DESIGN PHILOSOPHIES */}
      <div>
        <div className="flex flex-col items-center text-center gap-3 max-w-[700px] mx-auto mb-12">
          <AccentTag>The Art Form</AccentTag>
          <h2 className="text-[34px] font-extrabold text-gray-900 tracking-tight leading-snug">Design Philosophies</h2>
          <p className="text-base text-gray-500 leading-relaxed">
            Unleash your creativity by mastering the traditional design elements that elevate a simple plant into a living sculpture.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { title: '1. Classical Styles', text: 'From the dignified Formal Upright to the wind-swept Slanting and dramatic cascading styles, choose a layout that tells the story of the tree\'s natural habitat.' },
            { title: '2. Harmonious Pots', text: 'The pot is the frame of your masterpiece. Selecting the perfect ceramic tray—balancing color, shape, depth, and texture—complements the tree\'s design.' },
            { title: '3. Miniature Landscapes', text: 'Integrate aged rocks, lush moss, and secondary accent plants to recreate the rugged depth of a mountain cliffside or a peaceful forest meadow.' },
            { title: '4. Deadwood Techniques', text: 'Employing advanced styling like Jin (dead branches) and Shari (exposed trunk wood) adds a dramatic sense of age and natural survival.' },
          ].map((card, i) => (
            <div key={i} className="bg-[#faf6f0] p-7 rounded-2xl border border-[#e5ddd0] shadow-[0_4px_15px_rgba(0,0,0,0.02)] flex flex-col gap-3 transition-all duration-300 hover:border-green-700/20 hover:-translate-y-1 hover:shadow-md">
              <h4 className="text-base font-bold text-gray-900">{card.title}</h4>
              <p className="text-[13.5px] text-gray-500 leading-relaxed">{card.text}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Instructions;
