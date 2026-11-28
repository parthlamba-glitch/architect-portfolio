import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Container, Label, Reveal, Rule, SectionTitle, StaggerContainer } from '../components';

const initialForm = {
  name: '',
  email: '',
  message: '',
  _gotcha: '',
};

function isConfigured(value) {
  return value && value !== 'REPLACE_ME';
}

function Contact({ site }) {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const ui = site.ui || {};
  const social = Object.entries(site.social || {}).filter(([, url]) => isConfigured(url));
  const contactDetails = [
    { key: 'email', value: site.email, href: `mailto:${site.email}` },
    { key: 'phone', value: site.phone, href: `tel:${site.phone}` },
    { key: 'location', value: site.location },
  ].filter((item) => isConfigured(item.value));

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (status.type !== 'idle') {
      setStatus({ type: 'idle', message: '' });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status.type === 'loading') {
      return;
    }

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus({ type: 'error', message: ui.requiredMessage });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setStatus({ type: 'error', message: ui.invalidEmailMessage });
      return;
    }

    if (!isConfigured(site.formspreeEndpoint)) {
      setStatus({ type: 'configuration', message: ui.configurationMessage });
      return;
    }

    setStatus({ type: 'loading', message: ui.sendingLabel });

    try {
      const response = await fetch(site.formspreeEndpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        throw new Error(`Form submission failed with status ${response.status}`);
      }

      setForm(initialForm);
      setStatus({ type: 'success', message: ui.successMessage });
    } catch {
      setStatus({ type: 'error', message: ui.errorMessage });
    } finally {
      setStatus((current) =>
        current.type === 'loading' ? { type: 'idle', message: '' } : current,
      );
    }
  };

  return (
    <section id="contact" aria-label={ui.contactTitle} className="scroll-mt-20 bg-paper py-20 sm:py-28 lg:py-32">
      <Container>
        <Rule className="mb-10 sm:mb-14" />
        <Reveal>
          <SectionTitle title={ui.contactTitle} subtitle={ui.contactSubtitle} className="mb-12 sm:mb-16" />
        </Reveal>

        <div className="grid gap-14 md:grid-cols-2 md:gap-16 lg:gap-24">
          <Reveal>
            <Label>{ui.contactTitle}</Label>
            <p className="mt-6 max-w-md text-lg font-light leading-relaxed text-secondary">
              {ui.contactIntro}
            </p>

            {contactDetails.length > 0 && (
              <address className="mt-10 not-italic">
                <ul className="divide-y divide-stone border-y border-stone">
                  {contactDetails.map((detail) => (
                    <li key={detail.key} className="py-4 text-sm font-light">
                      {detail.href ? (
                        <a
                          href={detail.href}
                          className="text-primary underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson"
                        >
                          {detail.value}
                        </a>
                      ) : (
                        <span className="text-primary">{detail.value}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </address>
            )}

            {social.length > 0 && (
              <div className="mt-10">
                <Label color="text-primary">{ui.socialLabel}</Label>
                <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
                  {social.map(([platform, url]) => (
                    <li key={platform}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${platform} profile`}
                        className="text-sm font-heading uppercase tracking-[0.14em] text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson"
                      >
                        {platform}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>

          <Reveal as="form" onSubmit={handleSubmit} noValidate aria-labelledby="contact-form-title">
            <h2 id="contact-form-title" className="font-sans text-2xl font-heading text-primary">
              {ui.contactFormTitle}
            </h2>
            <StaggerContainer className="mt-8 space-y-7">
              <Field
                label={ui.nameLabel}
                name="name"
                value={form.name}
                placeholder={ui.namePlaceholder}
                onChange={updateField}
                required
              />
              <Field
                label={ui.emailLabel}
                name="email"
                type="email"
                value={form.email}
                placeholder={ui.emailPlaceholder}
                onChange={updateField}
                required
              />
              <div>
                <label htmlFor="contact-message" className="font-sans text-sm font-heading text-primary">
                  {ui.messageLabel} <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={form.message}
                  placeholder={ui.messagePlaceholder}
                  required
                  rows="5"
                  onChange={updateField}
                  className="mt-3 block w-full resize-y border-0 border-b border-stone bg-transparent px-0 py-3 text-base font-light text-primary placeholder:text-secondary focus:border-primary focus:outline-none focus:ring-0"
                />
              </div>
              <input
                type="text"
                name="_gotcha"
                value={form._gotcha}
                onChange={updateField}
                tabIndex="-1"
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              <AnimatePresence mode="wait" initial={false}>
                {status.message && (
                  <motion.div
                    key={`${status.type}-${status.message}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    aria-live="polite"
                    role={status.type === 'error' ? 'alert' : undefined}
                  >
                    <p className={`text-sm font-light ${status.type === 'success' ? 'text-primary' : 'text-crimson'}`}>
                      {status.message}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
              <motion.button
                type="submit"
                disabled={status.type === 'loading'}
                whileTap={{ scale: 0.97 }}
                whileHover={status.type === 'loading' ? undefined : { y: -2 }}
                className="border-b border-primary pb-2 font-sans text-sm font-heading uppercase tracking-[0.14em] text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson disabled:cursor-not-allowed disabled:opacity-50"
              >
                {status.type === 'loading' ? ui.sendingLabel : ui.submitLabel}
              </motion.button>
            </StaggerContainer>
          </Reveal>
        </div>
        <Rule className="mt-16 sm:mt-24" />
      </Container>
    </section>
  );
}

function Field({ label, name, type = 'text', value, placeholder, onChange, required }) {
  const id = `contact-${name}`;

  return (
    <div>
      <label htmlFor={id} className="font-sans text-sm font-heading text-primary">
        {label} {required && <span aria-hidden="true">*</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        required={required}
        autoComplete={name}
        onChange={onChange}
        className="mt-3 block w-full border-0 border-b border-stone bg-transparent px-0 py-3 text-base font-light text-primary placeholder:text-secondary focus:border-primary focus:outline-none focus:ring-0"
      />
    </div>
  );
}

export default Contact;
