import { motion, useReducedMotion } from 'framer-motion';
import { Container, Label } from '../components';

function Hero({ site }) {
  const { greeting, scrollLabel } = site.ui;
  const shouldReduceMotion = useReducedMotion();
  const entrance = (delay) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 10 },
    animate: shouldReduceMotion ? undefined : { opacity: 1, y: 0 },
    transition: shouldReduceMotion
      ? undefined
      : { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] },
  });

  return (
    <section id="home" tabIndex={-1} aria-labelledby="hero-title">
      <Container className="flex min-h-[clamp(23rem,65svh,37rem)] flex-col items-start justify-center py-14 sm:py-20">
        <div className="max-w-5xl">
          {site.universityOrStudio && (
            <motion.div {...entrance(0)}>
              <Label>{site.universityOrStudio}</Label>
            </motion.div>
          )}
          {site.name && greeting && <motion.p
            {...entrance(0.06)}
            className="mt-8 font-sans text-2xl leading-tight text-primary sm:text-4xl"
          >
            {greeting}
          </motion.p>}
          <motion.h1
            {...entrance(0.1)}
            id="hero-title"
            className="mt-3 max-w-full text-balance break-words font-sans text-[clamp(3.25rem,8.5vw,7rem)] font-heading leading-[1.02] tracking-tight text-primary"
          >
            {site.name || site.portfolioTitle}
          </motion.h1>
          {site.role && <motion.p
            {...entrance(0.14)}
            className="mt-7 font-sans text-lg font-heading text-primary sm:text-2xl"
          >
            {site.role}
          </motion.p>}
          <motion.p
            {...entrance(0.18)}
            className="mt-5 max-w-[48ch] text-pretty text-base leading-relaxed text-secondary sm:mt-6 sm:text-xl"
          >
            {site.tagline}
          </motion.p>
        </div>

        <a
          href="#works"
          className="mt-8 inline-flex min-h-11 items-center gap-4 border-b border-stone font-sans text-xs font-heading uppercase tracking-[0.15em] text-crimson hover:border-crimson focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson sm:mt-10"
        >
          <span>{scrollLabel}</span>
          <span aria-hidden="true" className="text-base leading-none">↓</span>
        </a>
      </Container>
    </section>
  );
}

export default Hero;
