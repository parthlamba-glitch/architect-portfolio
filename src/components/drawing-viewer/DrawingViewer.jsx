import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import DrawingViewport from './DrawingViewport';
import ImageDrawing from './ImageDrawing';
import PdfDrawing from './PdfDrawing';

const controlStyle = 'min-h-11 min-w-11 rounded-sm border border-stone px-3 py-1 text-sm font-heading text-primary hover:border-crimson focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson aria-disabled:opacity-50';

function Control({ children, onClick, unavailable = false, label }) {
  return (
    <button type="button" className={controlStyle} aria-label={label}
      aria-disabled={unavailable || undefined} onClick={unavailable ? undefined : onClick}>
      {children}
    </button>
  );
}

export default function DrawingViewer({ primary, fallback, title, alt, issue, caption, opener, figure, onClose }) {
  const dialog = useRef(null);
  const close = useRef(null);
  const actions = useRef(null);
  const [source, setSource] = useState(primary);
  const [usingFallback, setUsingFallback] = useState(false);
  const [status, setStatus] = useState('loading');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [sheet, setSheet] = useState(null);
  const [zoom, setZoom] = useState({ percent: 100, canIn: false, canOut: false });
  const [announcedZoom, setAnnouncedZoom] = useState(100);
  const [canAnnounce, setCanAnnounce] = useState(false);
  const ready = status === 'ready';

  useLayoutEffect(() => {
    const node = dialog.current;
    const bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    node.showModal();
    close.current.focus();
    return () => {
      node.close();
      document.body.style.overflow = bodyOverflow;
      const target = [opener, figure, figure?.closest('section'), document.getElementById('works')]
        .find((candidate) => candidate?.isConnected);
      target?.focus({ preventScroll: true });
    };
  }, [figure, opener]);

  useEffect(() => {
    // Let the modal's empty live regions enter the accessibility tree first.
    let nextFrame;
    const frame = requestAnimationFrame(() => {
      nextFrame = requestAnimationFrame(() => setCanAnnounce(true));
    });
    return () => {
      cancelAnimationFrame(frame);
      if (nextFrame !== undefined) cancelAnimationFrame(nextFrame);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setAnnouncedZoom(zoom.percent), 200);
    return () => clearTimeout(timer);
  }, [zoom.percent]);

  const onReady = useCallback(() => setStatus('ready'), []);
  const onError = useCallback(() => {
    setSheet(null);
    setPages(0);
    setPage(1);
    if (fallback && source.src !== fallback.src) {
      setSource(fallback);
      setUsingFallback(true);
      setStatus('loading');
    } else {
      setStatus('error');
    }
  }, [fallback, source.src]);

  function changePage(next) {
    if (next < 1 || next > pages || next === page) return;
    setStatus('loading');
    setSheet(null);
    setPage(next);
  }

  function containTab(event) {
    if (event.key !== 'Tab') return;
    const stops = event.currentTarget.querySelectorAll('button:not(:disabled), [tabindex="0"]');
    const first = stops[0];
    const last = stops[stops.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const loadingText = pages > 1 ? `Loading page ${page} of ${pages}…` : 'Loading drawing…';
  const errorText = 'The drawing and its preview could not be loaded.';
  const fallbackText = !usingFallback ? '' : status === 'loading'
    ? 'Higher-resolution drawing unavailable. Loading preview.'
    : 'Showing the approved preview. The higher-resolution drawing is unavailable.';
  const viewStatus = ready
    ? `${pages > 1 ? `Page ${page} of ${pages}. ` : ''}Zoom ${announcedZoom}% of fit.`
    : status === 'loading' ? loadingText : '';
  const announcement = status === 'error' ? '' : [fallbackText, viewStatus].filter(Boolean).join(' ');

  return (
    <dialog
      ref={dialog}
      aria-labelledby="drawing-viewer-title"
      className="m-auto h-[100dvh] w-full max-h-none max-w-none overflow-hidden border-0 bg-paper text-primary backdrop:bg-primary/65 sm:h-[92dvh] sm:w-[94vw]"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={containTab}
    >
      <div className="flex h-full min-h-0 flex-col">
        <header className="shrink-0 border-b border-stone px-3 py-2 sm:px-5 sm:py-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="drawing-viewer-title" className="break-words text-lg font-heading leading-tight sm:text-2xl">{title}</h2>
              {issue && <p className="mt-1 text-xs font-heading uppercase tracking-wider text-crimson">Drawing issue: {issue}</p>}
            </div>
            <button ref={close} type="button" onClick={onClose} className={controlStyle}>Close</button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:gap-2" role="group" aria-label="Drawing controls">
            <Control unavailable={!ready} onClick={() => actions.current?.reset()}>Fit to sheet</Control>
            <Control label="Zoom out" unavailable={!ready || !zoom.canOut} onClick={() => actions.current?.zoomOut()}>−</Control>
            <span className="min-w-10 text-center text-sm tabular-nums" aria-hidden="true">{zoom.percent}%</span>
            <Control label="Zoom in" unavailable={!ready || !zoom.canIn} onClick={() => actions.current?.zoomIn()}>+</Control>
            <Control unavailable={!ready} onClick={() => actions.current?.reset()}>Reset</Control>
            <div className="flex gap-1.5" role="group" aria-label="Pan drawing">
              {[
                ['Pan left', '←', 80, 0], ['Pan right', '→', -80, 0],
                ['Pan up', '↑', 0, 80], ['Pan down', '↓', 0, -80],
              ].map(([label, symbol, x, y]) => (
                <Control key={label} label={label} unavailable={!ready || !zoom.canOut}
                  onClick={() => actions.current?.pan(x, y)}>{symbol}</Control>
              ))}
            </div>
          </div>
          {pages > 1 && (
            <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label="PDF pages">
              <Control unavailable={page === 1} onClick={() => changePage(page - 1)}>Previous page</Control>
              <span className="text-sm">Page {page} of {pages}</span>
              <Control unavailable={page === pages} onClick={() => changePage(page + 1)}>Next page</Control>
            </div>
          )}
          <p id="drawing-viewer-keys" className="sr-only">
            Use plus and minus to zoom, arrow keys to pan, and zero to reset.
          </p>
          <p role="status" aria-atomic="true" className="sr-only">{canAnnounce ? announcement : ''}</p>
          <p role="alert" aria-atomic="true" className="sr-only">{canAnnounce && status === 'error' ? errorText : ''}</p>
          {usingFallback && status !== 'error' && (
            <p className="mt-2 text-sm text-secondary">{fallbackText}</p>
          )}
        </header>
        <div className="relative flex min-h-0 flex-1">
          {status !== 'error' && (
            <DrawingViewport
              actions={actions} sheet={sheet} ready={ready}
              raster={source.kind === 'image'} onZoomChange={setZoom}
            >
              {(scale) => source.kind === 'pdf' ? (
                <PdfDrawing key={source.src} src={source.src} alt={alt} scale={scale}
                  pageNumber={page} onPages={setPages} onSize={setSheet} onReady={onReady} onError={onError} />
              ) : (
                <ImageDrawing key={source.src} src={source.src} alt={alt}
                  onSize={setSheet} onReady={onReady} onError={onError} />
              )}
            </DrawingViewport>
          )}
          {status === 'loading' && (
            <p aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center bg-cream text-sm text-secondary">{loadingText}</p>
          )}
          {status === 'error' && (
            <p className="m-auto max-w-prose p-4 text-center">{errorText}</p>
          )}
        </div>
        {caption && (
          <p tabIndex={0} className="max-h-[15dvh] shrink-0 overflow-auto border-t border-stone px-3 py-2 text-sm text-secondary outline-offset-[-2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson sm:px-5">
            {caption}
          </p>
        )}
      </div>
    </dialog>
  );
}
