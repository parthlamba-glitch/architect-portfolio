import { useEffect, useRef, useState } from 'react';

const maxCanvasPixels = 8_000_000;
const maxCanvasEdge = 4096;
const resourceRoot = import.meta.env.DEV
  ? `${import.meta.env.BASE_URL}node_modules/pdfjs-dist/`
  : `${import.meta.env.BASE_URL}pdfjs/`;

function PdfCanvas({ page, scale, alt, onReady, onError }) {
  const host = useRef(null);
  const displayed = useRef(null);

  useEffect(() => () => {
    const canvas = displayed.current;
    if (canvas) canvas.width = canvas.height = 0;
    displayed.current = null;
  }, []);

  useEffect(() => {
    if (!scale) return undefined;
    let disposed = false;
    let task;
    let canvas;
    const timer = setTimeout(async () => {
      try {
        const sheet = page.getViewport({ scale: 1 });
        const quality = Math.min(
          scale * (window.devicePixelRatio || 1),
          maxCanvasEdge / Math.max(sheet.width, sheet.height),
          Math.sqrt((maxCanvasPixels - 2 * maxCanvasEdge - 1) / (sheet.width * sheet.height)),
        );
        const viewport = page.getViewport({ scale: quality });
        canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.ceil(viewport.width));
        canvas.height = Math.max(1, Math.ceil(viewport.height));
        canvas.className = 'block h-full w-full';
        canvas.setAttribute('aria-hidden', 'true');
        task = page.render({ canvas, viewport });
        await task.promise;
        if (disposed) return;
        const previous = displayed.current;
        host.current.replaceChildren(canvas);
        displayed.current = canvas;
        if (previous) previous.width = previous.height = 0;
        onReady();
      } catch {
        if (!disposed) onError();
      } finally {
        if (canvas && displayed.current !== canvas) canvas.width = canvas.height = 0;
      }
    }, displayed.current ? 120 : 0);
    return () => {
      disposed = true;
      clearTimeout(timer);
      task?.cancel();
    };
  }, [onError, onReady, page, scale]);

  return <div ref={host} className="h-full w-full" role="img" aria-label={alt} />;
}

export default function PdfDrawing({ src, pageNumber, scale, alt, onSize, onPages, onReady, onError }) {
  const [pdfDocument, setPdfDocument] = useState(null);
  const [activePage, setActivePage] = useState(null);

  useEffect(() => {
    let disposed = false;
    let task;
    async function load() {
      try {
        const [pdfjs, worker] = await Promise.all([
          import('pdfjs-dist/build/pdf.mjs'),
          import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
        ]);
        if (disposed) return;
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        task = pdfjs.getDocument({
          url: src,
          enableXfa: false,
          stopAtErrors: true,
          cMapUrl: `${resourceRoot}cmaps/`,
          standardFontDataUrl: `${resourceRoot}standard_fonts/`,
          iccUrl: `${resourceRoot}iccs/`,
          wasmUrl: `${resourceRoot}wasm/`,
          // Bound internal decoding as well as the visible canvas.
          canvasMaxAreaInBytes: maxCanvasPixels * 4,
        });
        task.onPassword = () => {
          if (!disposed) onError();
        };
        const loaded = await task.promise;
        if (disposed) return;
        setPdfDocument(loaded);
        onPages(loaded.numPages);
      } catch {
        if (!disposed) onError();
      }
    }
    load();
    return () => {
      disposed = true;
      task?.destroy().catch(() => {});
    };
  }, [onError, onPages, src]);

  useEffect(() => {
    if (!pdfDocument) return undefined;
    let disposed = false;
    pdfDocument.getPage(pageNumber).then((page) => {
      if (disposed) return;
      const { width, height } = page.getViewport({ scale: 1 });
      if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
        onError();
        return;
      }
      setActivePage({ number: pageNumber, page });
      onSize({ width, height });
    }).catch(() => {
      if (!disposed) onError();
    });
    return () => { disposed = true; };
  }, [onError, onSize, pageNumber, pdfDocument]);

  return activePage?.number === pageNumber && (
    <PdfCanvas
      key={pageNumber}
      page={activePage.page}
      scale={scale}
      alt={alt}
      onReady={onReady}
      onError={onError}
    />
  );
}
