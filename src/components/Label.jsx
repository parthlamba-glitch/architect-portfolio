function Label({ children, color = 'text-crimson', className = '' }) {
  return (
    <span
      className={`font-sans text-xs font-heading uppercase tracking-[0.2em] ${color} ${className}`}
    >
      {children}
    </span>
  );
}

export default Label;
