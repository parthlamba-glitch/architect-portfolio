function BigNumber({ number, className = '' }) {
  const formattedNumber = String(number).padStart(2, '0');

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none select-none font-sans text-7xl font-heading leading-none text-primary/25 sm:text-8xl ${className}`}
    >
      {formattedNumber}
    </span>
  );
}

export default BigNumber;
