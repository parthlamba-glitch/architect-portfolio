import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Container from './Container';
import Rule from './Rule';

function Navbar({ site }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const menuButtonRef = useRef(null);
  const firstMenuLinkRef = useRef(null);
  const ui = site.ui;
  const navigation = [
    { href: '#home', label: ui.homeLabel },
    { href: '#works', label: ui.worksLabel },
    { href: '#about', label: ui.aboutLabel },
    { href: '#contact', label: ui.contactLabel },
  ];
  const socialLinks = Object.entries(site.social || {}).filter(
    ([, url]) => url && url !== 'REPLACE_ME',
  );

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    firstMenuLinkRef.current?.focus();

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="bg-cream">
      <nav aria-label="Primary navigation">
        <Container className="flex min-h-20 items-center justify-between gap-6">
          <a
            href="#home"
            className="font-sans text-sm font-heading uppercase tracking-[0.12em] text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson"
            onClick={closeMenu}
          >
            {site.name}
          </a>

          <div className="hidden items-center gap-8 md:flex">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="group relative font-sans text-xs font-heading uppercase tracking-[0.16em] text-primary transition-colors duration-300 hover:text-crimson focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson"
              >
                {item.label}
                <span className="absolute -bottom-2 left-0 h-px w-full origin-left scale-x-0 bg-crimson transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            ))}
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            className="flex items-center gap-3 font-sans text-xs font-heading uppercase tracking-[0.16em] text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson md:hidden"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <span>{isMenuOpen ? 'Close' : 'Menu'}</span>
            <span aria-hidden="true" className="flex w-5 flex-col gap-1">
              <span className="h-px w-full bg-current" />
              <span className="h-px w-3/4 self-end bg-current" />
            </span>
          </button>
        </Container>

        <Rule />

        <AnimatePresence initial={false}>
          {isMenuOpen && (
            <motion.div
              id="mobile-navigation"
              initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden md:hidden"
            >
          <Container className="py-6">
            <div className="flex flex-col items-start gap-5">
              {navigation.map((item, index) => (
                <motion.a
                  key={item.href}
                  ref={index === 0 ? firstMenuLinkRef : undefined}
                  href={item.href}
                  initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: shouldReduceMotion ? 0 : index * 0.06, duration: shouldReduceMotion ? 0 : 0.25 }}
                  className="font-sans text-sm font-heading uppercase tracking-[0.16em] text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson"
                  onClick={closeMenu}
                >
                  {item.label}
                </motion.a>
              ))}
            </div>
            {socialLinks.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-5">
                {socialLinks.map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-sans text-xs font-heading uppercase tracking-[0.16em] text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson"
                  >
                    {platform}
                  </a>
                ))}
              </div>
            )}
          </Container>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}

export default Navbar;
