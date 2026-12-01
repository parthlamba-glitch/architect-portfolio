import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import ImagePlaceholder from './ImagePlaceholder';

function Lightbox({ images, initialIndex = 0, onClose, projectTitle }) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [imageStatus, setImageStatus] = useState('loading');
  const shouldReduceMotion = useReducedMotion();
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const openerRef = useRef(null);
  const touchStartX = useRef(null);

  const activeImage = images[activeIndex];
  const hasMultipleImages = images.length > 1;

  useEffect(() => {
    openerRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      openerRef.current?.focus();
    };
  }, []);

  useEffect(() => {
    if (!activeImage) {
      return;
    }

    setImageStatus('loading');
    if (!hasMultipleImages) return;
    const nextImage = images[(activeIndex + 1) % images.length];
    const previousImage = images[(activeIndex - 1 + images.length) % images.length];
    [nextImage, previousImage].forEach((image) => {
      if (image?.image) {
        const preloadedImage = new Image();
        preloadedImage.src = image.image;
      }
    });
  }, [activeIndex, activeImage, images, hasMultipleImages]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (hasMultipleImages && event.key === 'ArrowRight') {
        event.preventDefault();
        setActiveIndex((index) => (index + 1) % images.length);
        return;
      }

      if (hasMultipleImages && event.key === 'ArrowLeft') {
        event.preventDefault();
        setActiveIndex((index) => (index - 1 + images.length) % images.length);
        return;
      }

      if (event.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll(
          'button:not([disabled]), [tabindex="0"]',
        );
        if (!focusable?.length) {
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [hasMultipleImages, images.length, onClose]);

  if (!activeImage) {
    return null;
  }

  const showPrevious = () =>
    setActiveIndex((index) => (index - 1 + images.length) % images.length);
  const showNext = () => setActiveIndex((index) => (index + 1) % images.length);

  return (
    <AnimatePresence>
    <m.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${projectTitle || 'Project'} image gallery`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary/90 p-4 sm:p-8"
      initial={shouldReduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.3 }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      onTouchStart={(event) => {
        if (!hasMultipleImages) return;
        const touch = event.touches?.[0] || event.changedTouches?.[0];
        touchStartX.current = touch?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        if (touchStartX.current === null) {
          return;
        }
        const touch = event.changedTouches?.[0] || event.touches?.[0];
        const distance = (touch?.clientX ?? touchStartX.current) - touchStartX.current;
        if (Math.abs(distance) > 50) {
          distance < 0 ? showNext() : showPrevious();
        }
        touchStartX.current = null;
      }}
    >
      <m.div
        className="relative flex max-h-full w-full max-w-6xl flex-col items-center gap-4"
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.35 }}
      >
        <div className={`flex w-full items-center text-cream ${hasMultipleImages ? 'justify-between' : 'justify-end'}`}>
          {hasMultipleImages && <p className="text-sm font-heading">
            {activeIndex + 1} / {images.length}
          </p>}
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close image gallery"
            className="px-2 py-1 text-2xl leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="flex min-h-0 w-full items-center justify-center gap-3 sm:gap-6">
          {hasMultipleImages && <button
            type="button"
            aria-label="Previous image"
            className="shrink-0 px-2 py-4 text-3xl text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream sm:text-4xl"
            onClick={showPrevious}
          >
            ‹
          </button>}
          <figure className="min-w-0">
            <p role="status" className="sr-only">
              {imageStatus === 'loading' ? 'Loading image…' : imageStatus === 'error' ? 'Image unavailable.' : ''}
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={`${activeIndex}-${activeImage.image}`}
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 1.02 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
              >
                {imageStatus !== 'error' ? (
                  <img
                    src={activeImage.image}
                    alt={activeImage.alt ?? `${projectTitle || 'Project'} — ${activeImage.caption || 'Gallery image'}`}
                    className={`max-h-[70vh] w-full object-contain ${
                      imageStatus === 'loading' ? 'opacity-0' : 'opacity-100'
                    }`}
                    onLoad={() => setImageStatus('loaded')}
                    onError={() => setImageStatus('error')}
                    onClick={(event) => event.stopPropagation()}
                  />
                ) : (
                  <div
                    role="img"
                    aria-label={`${projectTitle || 'Project'} image unavailable`}
                    className="flex aspect-[4/3] min-h-48 w-[min(70vw,48rem)] items-center justify-center"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <ImagePlaceholder
                      label={`${projectTitle || 'Project'} image unavailable`}
                      number={activeIndex + 1}
                    />
                  </div>
                )}
              </m.div>
            </AnimatePresence>
            {activeImage.caption && (
              <figcaption className="mt-4 text-center text-sm font-light text-cream">
                {activeImage.caption}
              </figcaption>
            )}
          </figure>
          {hasMultipleImages && <button
            type="button"
            aria-label="Next image"
            className="shrink-0 px-2 py-4 text-3xl text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream sm:text-4xl"
            onClick={showNext}
          >
            ›
          </button>}
        </div>
      </m.div>
    </m.div>
    </AnimatePresence>
  );
}

export default Lightbox;
