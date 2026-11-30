export default function ImageDrawing({ src, alt, onSize, onReady, onError }) {
  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      className="block h-full w-full"
      onLoad={({ currentTarget: image }) => {
        if (!image.naturalWidth || !image.naturalHeight) {
          onError();
          return;
        }
        onSize({ width: image.naturalWidth, height: image.naturalHeight });
        onReady();
      }}
      onError={onError}
    />
  );
}
