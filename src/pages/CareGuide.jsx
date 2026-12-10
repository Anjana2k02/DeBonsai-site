import { Link } from 'react-router-dom';
import { CareEssentials, Heritage, Philosophies } from '../components/CareTips';
import { Eyebrow } from '../components/SectionHeading';
import { ArrowRightIcon, ChatIcon, SunIcon } from '../components/Icons';

const quickTips = [
  { Icon: SunIcon, title: 'Light', text: 'Most bonsai love bright, indirect light. Place indoor trees near a bright window and rotate them weekly for even growth.' },
  { Icon: ChatIcon, title: 'Ask us anytime', text: 'Not sure what your tree needs? Send us a photo and we will help. Care advice is free for every customer.' },
];

const CareGuide = () => (
  <>
    <section className="bg-forest text-cream">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
        <div className="flex flex-col gap-4 max-w-3xl">
        <Eyebrow light>Care guide</Eyebrow>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white tracking-tight leading-[1.05]">
          Bonsai care, made simple
        </h1>
        <p className="text-cream/70 text-lg leading-relaxed">
          Bonsai trees are living art pieces that grow more beautiful with time. Here is everything you need to keep yours healthy and vibrant for years to come.
        </p>
        </div>
      </div>
    </section>

    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 flex flex-col gap-24">
      <CareEssentials heading={false} />

      <div className="grid md:grid-cols-2 gap-6 -mt-16">
        {quickTips.map(({ Icon, title, text }) => (
          <div key={title} className="flex gap-4 items-start bg-mint/60 rounded-3xl p-6">
            <span className="w-11 h-11 flex-shrink-0 rounded-full bg-white text-moss flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-semibold text-forest">{title}</h3>
              <p className="text-sm text-ink/65 leading-relaxed">{text}</p>
            </div>
          </div>
        ))}
      </div>

      <Heritage />
      <Philosophies />

      <div className="rounded-[32px] bg-forest text-white p-10 sm:p-14 flex flex-col md:flex-row gap-6 md:items-center justify-between">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold">Ready to start your bonsai journey?</h2>
          <p className="text-cream/70 mt-2">Every tree comes with care guidance and friendly support.</p>
        </div>
        <Link to="/shop" className="inline-flex items-center gap-2 bg-clay hover:bg-clay-dark font-semibold px-8 py-4 rounded-full transition-colors w-fit">
          Shop the collection <ArrowRightIcon className="w-4 h-4" />
        </Link>
      </div>
    </div>
  </>
);

export default CareGuide;
