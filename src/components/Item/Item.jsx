import React from 'react';

const Item = ({ id, name, price, description, image }) => {
  return (
    <div className="group relative bg-[#faf6f0] rounded-[22px] overflow-hidden border border-[#e5ddd0] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_24px_60px_rgba(0,0,0,0.10)] flex flex-col cursor-pointer">

      {/* Image - portrait ratio, better for plants */}
      <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#e8e0d5] flex-shrink-0">
        {image ? (
          <>
            <img
              src={image}
              alt={name}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07]"
            />
            {/* Hover overlay — gradient + pill slides up */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="absolute bottom-4 left-0 right-0 flex justify-center translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out">
              <span className="bg-white/95 backdrop-blur-sm text-gray-900 text-[12.5px] font-semibold px-5 py-2 rounded-full shadow-lg tracking-wide">
                View Details →
              </span>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#e4f0e4] to-[#c8dfc9] text-6xl select-none">
            🌿
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-2">
        <h3 className="text-[15px] font-bold text-gray-900 leading-snug line-clamp-1 tracking-tight">
          {name}
        </h3>
        {description && (
          <p className="text-[12px] text-gray-400 line-clamp-2 leading-relaxed">
            {description}
          </p>
        )}

        {/* Price row */}
        <div className="pt-3 mt-1 border-t border-[#ece4d8]">
          <span className="text-[9.5px] text-gray-400 uppercase tracking-widest font-semibold block mb-0.5">Price</span>
          <span className="text-[20px] font-extrabold text-green-700 tracking-tight">
            Rs. {Number(price).toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Item;
