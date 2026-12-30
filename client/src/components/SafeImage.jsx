import { useEffect, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function SafeImage({
  src,
  alt = '',
  className = '',
  imgClassName = '',
  eager = false,
  fallbackLabel = 'Image unavailable',
  ...rest
}) {
  const [status, setStatus] = useState('loading');
  const imgRef = useRef(null);

  // A cached image can finish loading before React attaches onLoad. Check the
  // element after mount and after any src change so it never stays hidden.
  useEffect(() => {
    const image = imgRef.current;
    if (!image) return;
    if (image.complete) {
      setStatus(image.naturalWidth > 0 ? 'loaded' : 'error');
    } else {
      setStatus('loading');
    }
  }, [src]);

  if (!src || status === 'error') {
    return (
      <div
        className={`flex min-h-[120px] items-center justify-center bg-green-100 text-center text-green-800 ${className}`}
        role="img"
        aria-label={fallbackLabel}
      >
        <span className="flex flex-col items-center gap-2 px-4 text-[11px] font-semibold uppercase tracking-[0.14em]">
          <ImageOff size={22} strokeWidth={1.5} aria-hidden="true" />
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-green-100 ${className}`}>
      {status === 'loading' && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-green-100 via-cream-200 to-green-50" aria-hidden="true" />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
        className={`${imgClassName} ${status === 'loaded' ? 'opacity-100' : 'opacity-0'} transition-opacity duration-500`}
        {...rest}
      />
    </div>
  );
}
