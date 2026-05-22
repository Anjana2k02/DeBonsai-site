import React from 'react';

const Header = () => {
  return (
    <div
      className="h-screen min-h-[600px] bg-cover bg-center relative flex items-center overflow-hidden"
      style={{ backgroundImage: "url('/landing.avif')" }}
    >
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/45 to-black/10" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-start gap-7 px-[8vw] animate-hero-fade">
        <h2 className="text-[30px] sm:text-[44px] lg:text-[62px] font-extrabold text-white leading-[1.1] tracking-tight">
          Unveil the Art of Bonsai
        </h2>
        <p className="text-white/90 text-base sm:text-lg leading-relaxed max-w-[480px]">
          Bring the beauty, tranquility, and structured elegance of ancient living sculptures directly into your modern living space.
        </p>
        <button
          onClick={() => document.getElementById('display')?.scrollIntoView({ behavior: 'smooth' })}
          className="bg-white text-gray-900 font-semibold px-9 py-4 rounded-full shadow-lg cursor-pointer transition-all duration-300 hover:bg-green-600 hover:text-white hover:-translate-y-0.5 hover:shadow-green-600/30 active:translate-y-0"
        >
          Explore Collection
        </button>
      </div>
    </div>
  );
};

export default Header;

