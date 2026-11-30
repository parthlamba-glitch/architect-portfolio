const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const initialView = { zoom: 1, x: 0, y: 0 };

export function fitScale(viewport, sheet) {
  if (!viewport.width || !viewport.height || !sheet) return 0;
  const gutter = Math.min(16, viewport.width / 8, viewport.height / 8);
  return Math.min(
    (viewport.width - gutter * 2) / sheet.width,
    (viewport.height - gutter * 2) / sheet.height,
  );
}

export function constrain(view, viewport, sheet, fit) {
  const scale = view.zoom * fit;
  const maxX = Math.max(0, (sheet.width * scale - viewport.width) / 2);
  const maxY = Math.max(0, (sheet.height * scale - viewport.height) / 2);
  return { zoom: view.zoom, x: clamp(view.x, -maxX, maxX), y: clamp(view.y, -maxY, maxY) };
}

export function zoomAt(view, zoom, from, to, viewport, sheet, fit, maxZoom) {
  const nextZoom = clamp(zoom, 1, maxZoom);
  const ratio = nextZoom / view.zoom;
  const cx = viewport.width / 2;
  const cy = viewport.height / 2;
  return constrain({
    zoom: nextZoom,
    x: to.x - cx - (from.x - cx - view.x) * ratio,
    y: to.y - cy - (from.y - cy - view.y) * ratio,
  }, viewport, sheet, fit);
}

export function pointerGeometry(points) {
  const [a, b] = points;
  if (!b) return { midpoint: a, distance: 1 };
  return {
    midpoint: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    distance: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)),
  };
}
