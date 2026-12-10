import { useState } from 'react';
import { LeafIcon } from './Icons';

const ProductImage = ({ src, alt, className = '', imgClassName = '', loading = 'lazy' }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          loading={loading}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-mint to-sage/50 text-moss/60">
          <LeafIcon className="w-1/4 h-1/4 max-w-16" strokeWidth={1.2} />
        </div>
      )}
    </div>
  );
};

export default ProductImage;
