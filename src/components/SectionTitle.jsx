function SectionTitle({ title, subtitle, className = '' }) {
  return (
    <header className={`max-w-2xl ${className}`}>
      <h2 className="font-sans text-3xl font-heading leading-tight text-primary sm:text-4xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base font-light leading-relaxed text-secondary sm:text-lg">
          {subtitle}
        </p>
      )}
    </header>
  );
}

export default SectionTitle;
