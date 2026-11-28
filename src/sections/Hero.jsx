import { motion } from 'framer-motion';
import { Container, Label } from '../components';
import { useReducedMotion } from 'framer-motion';

function Hero({ site }) {
  const { greeting, scrollLabel } = site.ui;
  const shouldReduceMotion = useReducedMotion();
  const entrance = (delay) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 28 },
    animate: shouldReduceMotion ? undefined : { opacity: 1, y: 0 },
    transition: shouldReduceMotion
      ? undefined
      : { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] },
  });

  return (
    <section id="home" aria-labelledby="hero-title" className="min-h-[calc(100vh-5rem)]">
      <Container className="flex min-h-[calc(100vh-5rem)] flex-col justify-between py-20 sm:py-28 lg:py-32">
        <div className="max-w-5xl">
          <motion.div {...entrance(0)}>
            <Label>{site.universityOrStudio}</Label>
          </motion.div>
          <motion.p
            {...entrance(0.18)}
            className="mt-12 font-sans text-2xl font-light leading-tight text-primary sm:text-4xl"
          >
            {greeting}
          </motion.p>
          <motion.h1
            {...entrance(0.32)}
            id="hero-title"
            className="mt-3 max-w-4xl break-words font-sans text-6xl font-heading leading-[0.98] text-primary sm:text-8xl lg:text-9xl"
          >
            {site.name}
          </motion.h1>
          <motion.p
            {...entrance(0.5)}
            className="mt-7 font-sans text-lg font-heading text-primary sm:text-2xl"
          >
            {site.role}
          </motion.p>
          <motion.p
            {...entrance(0.64)}
            className="mt-5 max-w-xl text-base font-light leading-relaxed text-secondary sm:text-lg"
          >
            {site.tagline}
          </motion.p>
        </div>

        <motion.a
          {...entrance(0.86)}
          href="#works"
          className="mt-20 flex w-fit flex-col gap-3 font-sans text-xs font-heading uppercase tracking-[0.2em] text-crimson focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson"
        >
          <span>{scrollLabel}</span>
          <span aria-hidden="true" className="h-10 w-px bg-crimson" />
        </motion.a>
      </Container>
    </section>
  );
}

export default Hero;
