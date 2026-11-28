function ImagePlaceholder({ label = 'Image unavailable', number, className = '' }) {
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-paper text-primary ${className}`}
      aria-hidden="true"
    >
      <span className="absolute left-[12%] top-[14%] h-[72%] w-px bg-stone" />
      <span className="absolute right-[12%] top-[14%] h-[72%] w-px bg-stone" />
      <span className="absolute left-[12%] top-[14%] h-px w-[76%] bg-stone" />
      <span className="absolute bottom-[14%] left-[12%] h-px w-[76%] bg-stone" />
      <span className="absolute left-[28%] top-[31%] h-[38%] w-[44%] border border-stone" />
      <span className="absolute left-[28%] top-[31%] h-px w-[44%] bg-crimson" />
      <span className="absolute bottom-[31%] left-[28%] h-px w-[44%] bg-olive" />
      <span className="relative flex flex-col items-center gap-2 px-6 text-center">
        {number !== undefined && (
          <span className="font-sans text-4xl font-heading leading-none text-primary/25">
            {String(number).padStart(2, '0')}
          </span>
        )}
        <span className="font-sans text-[0.65rem] font-heading uppercase tracking-[0.2em] text-secondary">
          {label}
        </span>
      </span>
    </div>
  );
}

export default ImagePlaceholder;
