function TagUnderline({ children, className = '' }) {
  return (
    <span className={`inline-flex flex-col items-start gap-1 font-heading text-sm text-primary ${className}`}>
      <span>{children}</span>
      <span aria-hidden="true" className="h-px w-8 bg-primary" />
    </span>
  );
}

export default TagUnderline;
