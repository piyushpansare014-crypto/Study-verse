import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
  fallbackGradient?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackIcon = 'person',
  fallbackLabel,
  fallbackGradient = 'from-primary-container/35 via-secondary-container/40 to-surface-container-high',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full h-full bg-gradient-to-br ${fallbackGradient} flex flex-col items-center justify-center text-primary select-none`}
      >
        <span className="material-symbols-outlined icon-filled text-[22px] opacity-90">
          {fallbackIcon}
        </span>
        {fallbackLabel && (
          <span className="text-[10px] font-semibold mt-1 px-1 text-center truncate max-w-full text-on-surface/80">
            {fallbackLabel}
          </span>
        )}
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
}
