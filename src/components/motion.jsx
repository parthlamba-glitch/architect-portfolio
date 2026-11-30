import { motion, useReducedMotion } from 'framer-motion';

const easeOut = [0.22, 1, 0.36, 1];

export const revealVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export const imageRevealVariants = {
  hidden: { opacity: 0, scale: 1.025 },
  visible: { opacity: 1, scale: 1 },
};

export const staggerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

export function Reveal({
  children,
  className = '',
  delay = 0,
  amount = 0.2,
  as = 'div',
  ...props
}) {
  const shouldReduceMotion = useReducedMotion();
  const MotionTag = motion[as] || motion.div;

  return (
    <MotionTag
      className={className}
      initial={shouldReduceMotion ? false : 'hidden'}
      whileInView={shouldReduceMotion ? undefined : 'visible'}
      viewport={{ once: true, amount }}
      variants={revealVariants}
      {...props}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.45,
        delay: shouldReduceMotion ? 0 : delay,
        ease: easeOut,
      }}
    >
      {children}
    </MotionTag>
  );
}

export function StaggerContainer({ children, className = '', amount = 0.2 }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? false : 'hidden'}
      whileInView={shouldReduceMotion ? undefined : 'visible'}
      viewport={{ once: true, amount }}
      variants={staggerVariants}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <Reveal className={className} amount={0.15}>
      {children}
    </Reveal>
  );
}

export function ImageReveal({ children, className = '', amount = 0.2 }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? false : 'hidden'}
      whileInView={shouldReduceMotion ? undefined : 'visible'}
      viewport={{ once: true, amount }}
      variants={imageRevealVariants}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.5,
        ease: easeOut,
      }}
    >
      {children}
    </motion.div>
  );
}

export { easeOut };
