function SectionTitle({ title, subtitle, className = '' }) {
  return (
    <header className={`max-w-2xl ${className}`}>
      <h2 className="text-balance break-words font-sans text-3xl font-heading leading-tight tracking-tight text-primary sm:text-4xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 max-w-[58ch] text-pretty text-base leading-relaxed text-secondary sm:text-lg">
          {subtitle}
        </p>
      )}
    </header>
  );
}

export default SectionTitle;
