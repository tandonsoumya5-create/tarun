import React, { useState } from 'react';
import { Shield } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br from-[#E8F2F5] via-slate-100 to-[#176B87]/15 flex flex-col items-center justify-center p-6 text-center text-[#102B46] ${className}`}
      >
        <Shield className="w-8 h-8 text-[#176B87] mb-2" />
        <span className="text-xs font-medium text-slate-600 max-w-[20ch]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
