import { useEffect, useState } from 'react';
import ImagePlaceholder from './ImagePlaceholder';

function ImageWithLoader({
  src,
  alt,
  aspectRatio = '4 / 3',
  className = '',
  objectFit = 'cover',
  priority = false,
  placeholderLabel = 'Image unavailable',
  unavailableLabel,
  placeholderNumber,
}) {
  const [status, setStatus] = useState(src ? 'loading' : 'error');

  useEffect(() => {
    setStatus(src ? 'loading' : 'error');
  }, [src]);

  const isReady = status === 'loaded';
  const hasFailed = status === 'error';

  return (
    <div
      className={`relative w-full overflow-hidden bg-cream ${className}`}
      style={{ aspectRatio }}
    >
      {!hasFailed && src && (
        <img
          src={src}
          alt={alt || 'Interior design image'}
          loading={priority ? 'eager' : 'lazy'}
          fetchpriority={priority ? 'high' : 'auto'}
          decoding="async"
          className={`h-full w-full motion-safe:transition-opacity motion-safe:duration-300 ${
            isReady ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ objectFit }}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
        />
      )}
      {!isReady && (
        <div
          role={hasFailed ? 'img' : undefined}
          aria-label={hasFailed ? unavailableLabel || alt || 'Image unavailable' : undefined}
          className="absolute inset-0"
        >
          <ImagePlaceholder
            label={hasFailed && unavailableLabel ? unavailableLabel : placeholderLabel}
            number={placeholderNumber}
          />
        </div>
      )}
    </div>
  );
}

export default ImageWithLoader;
