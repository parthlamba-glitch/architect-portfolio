// Register a public path here only after comparing the approved derivative with
// its complete sheet. The existing detail field can also contain a crop.
const approvedFullSheetDetails = new Set();

export function drawingSources(media) {
  const usable = ({ src } = {}) => typeof src === 'string' && src.startsWith('/portfolio-media/');
  const preview = usable(media.preview) ? { kind: 'image', src: media.preview.src } : null;
  let primary = preview;
  if (usable(media.sheet) && media.sheet.mimeType === 'application/pdf') {
    primary = { kind: 'pdf', src: media.sheet.src };
  } else if (usable(media.detail) && approvedFullSheetDetails.has(media.detail.src)) {
    primary = { kind: 'image', src: media.detail.src };
  }
  return {
    primary,
    fallback: primary?.src !== preview?.src ? preview : null,
  };
}
