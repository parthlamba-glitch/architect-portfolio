import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { constrain, fitScale, initialView, pointerGeometry, zoomAt } from './geometry';

const emptyViewport = { width: 0, height: 0 };
const zoomStep = 1.25;

export default function DrawingViewport({ sheet, ready, raster, actions, onZoomChange, children }) {
  const surface = useRef(null);
  const viewRef = useRef(initialView);
  const pointers = useRef(new Map());
  const gesture = useRef(null);
  const previousFit = useRef(0);
  const [viewport, setViewport] = useState(emptyViewport);
  const [view, setView] = useState(initialView);
  const [dragging, setDragging] = useState(false);
  const fit = fitScale(viewport, sheet);
  const maxZoom = fit && raster ? Math.max(1, Math.min(8, 2 / fit)) : 8;

  function update(next) {
    viewRef.current = next;
    setView(next);
  }

  useLayoutEffect(() => {
    const node = surface.current;
    const measure = () => setViewport({ width: node.clientWidth, height: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const current = viewRef.current;
    const oldFit = previousFit.current;
    previousFit.current = fit;
    if (!fit || !oldFit || current.zoom === 1) {
      update(initialView);
    } else {
      const zoom = Math.min(maxZoom, current.zoom);
      const ratio = fit * zoom / (oldFit * current.zoom);
      update(constrain({ zoom, x: current.x * ratio, y: current.y * ratio }, viewport, sheet, fit));
    }
    for (const id of pointers.current.keys()) {
      if (surface.current.hasPointerCapture(id)) surface.current.releasePointerCapture(id);
    }
    pointers.current.clear();
    gesture.current = null;
    setDragging(false);
  }, [fit, maxZoom, sheet, viewport]);

  useEffect(() => {
    onZoomChange({ percent: Math.round(view.zoom * 100), canIn: view.zoom < maxZoom, canOut: view.zoom > 1 });
  }, [maxZoom, onZoomChange, view.zoom]);

  useLayoutEffect(() => {
    if (!fit || !ready) {
      actions.current = null;
      return undefined;
    }
    const node = surface.current;
    const center = { x: viewport.width / 2, y: viewport.height / 2 };
    const zoom = (factor, point = center) => {
      const current = viewRef.current;
      update(zoomAt(current, current.zoom * factor, point, point, viewport, sheet, fit, maxZoom));
    };
    actions.current = {
      zoomIn: () => zoom(zoomStep),
      zoomOut: () => zoom(1 / zoomStep),
      reset: () => update(initialView),
      pan: (x, y) => {
        const current = viewRef.current;
        update(constrain({ ...current, x: current.x + x, y: current.y + y }, viewport, sheet, fit));
      },
    };

    function wheel(event) {
      if (event.ctrlKey || event.metaKey || !event.deltaY) return;
      event.preventDefault();
      const rect = node.getBoundingClientRect();
      const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.height : 1;
      const delta = Math.max(-180, Math.min(180, event.deltaY * units));
      zoom(Math.exp(-delta * 0.0025), { x: event.clientX - rect.left, y: event.clientY - rect.top });
    }
    node.addEventListener('wheel', wheel, { passive: false });
    return () => {
      actions.current = null;
      node.removeEventListener('wheel', wheel);
    };
  }, [actions, fit, maxZoom, ready, sheet, viewport]);

  function point(event) {
    const rect = surface.current.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function rebaseGesture() {
    gesture.current = pointers.current.size
      ? { ...pointerGeometry([...pointers.current.values()]), view: viewRef.current }
      : null;
    setDragging(pointers.current.size > 0);
  }

  function pointerDown(event) {
    if (!ready || !fit || pointers.current.size >= 2 || event.button !== 0) return;
    if (event.pointerType !== 'touch' && pointers.current.size) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, point(event));
    rebaseGesture();
  }

  function pointerMove(event) {
    if (!pointers.current.has(event.pointerId) || !gesture.current) return;
    pointers.current.set(event.pointerId, point(event));
    const current = pointerGeometry([...pointers.current.values()]);
    const start = gesture.current;
    update(zoomAt(start.view, start.view.zoom * current.distance / start.distance,
      start.midpoint, current.midpoint, viewport, sheet, fit, maxZoom));
  }

  function pointerEnd(event) {
    if (!pointers.current.delete(event.pointerId)) return;
    rebaseGesture();
  }

  function keyDown(event) {
    if (!actions.current || event.altKey || event.ctrlKey || event.metaKey) return;
    const { zoomIn, zoomOut, reset, pan } = actions.current;
    const distance = event.shiftKey ? 120 : 40;
    const commands = {
      '+': zoomIn, '=': zoomIn, '-': zoomOut, '0': reset,
      ArrowLeft: () => pan(distance, 0), ArrowRight: () => pan(-distance, 0),
      ArrowUp: () => pan(0, distance), ArrowDown: () => pan(0, -distance),
    };
    if (!Object.hasOwn(commands, event.key)) return;
    event.preventDefault();
    commands[event.key]();
  }

  const scale = fit * view.zoom;
  return (
    <div
      ref={surface}
      role="region"
      aria-label="Drawing surface"
      aria-describedby="drawing-viewer-keys"
      tabIndex={ready ? 0 : undefined}
      className={`relative min-h-0 flex-1 select-none overflow-hidden bg-cream outline-offset-[-2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson ${ready ? 'touch-none' : ''} ${dragging ? 'cursor-grabbing' : view.zoom > 1 ? 'cursor-grab' : ''}`}
      onKeyDown={keyDown}
      onPointerDown={pointerDown}
      onPointerMove={pointerMove}
      onPointerUp={pointerEnd}
      onPointerCancel={pointerEnd}
      onLostPointerCapture={pointerEnd}
    >
      <div
        className="pointer-events-none absolute"
        style={{
          width: sheet ? sheet.width * scale : 0,
          height: sheet ? sheet.height * scale : 0,
          left: '50%',
          top: '50%',
          transform: `translate(calc(-50% + ${view.x}px), calc(-50% + ${view.y}px))`,
        }}
      >
        {children(scale)}
      </div>
    </div>
  );
}
