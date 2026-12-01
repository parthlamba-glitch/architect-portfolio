import { useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { Container, Label, Reveal, Rule, SectionTitle } from '../components';

const fieldStyle = 'mt-2 block min-h-11 w-full border border-stone bg-cream/40 px-3 py-2.5 text-base leading-relaxed text-primary placeholder:text-secondary focus:border-crimson focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson';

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
  const reduceMotion = useReducedMotion();
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const ui = site.ui || {};
  const hasForm = isConfigured(site.formspreeEndpoint);
  const emailOnly = !hasForm && isConfigured(site.email);
  const social = Object.entries(site.social || {}).filter(([, url]) => isConfigured(url));
  const contactDetails = [
    { key: 'email', value: site.email, href: `mailto:${site.email}` },
    { key: 'phone', value: site.phone, href: `tel:${site.phone}` },
    { key: 'location', value: site.location },
  ].filter((item) => isConfigured(item.value) && !(emailOnly && item.key === 'email'));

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
    <section id="contact" tabIndex={-1} aria-label={ui.contactTitle} className="scroll-mt-20 bg-paper pb-14 sm:pb-20 lg:pb-24">
      <Container>
        <Rule className="mb-6 sm:mb-8" />
        <Reveal>
          <SectionTitle title={ui.contactTitle} subtitle={ui.contactSubtitle} className="mb-7 sm:mb-9" />
        </Reveal>

        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:gap-12 lg:gap-20">
          <Reveal>
            <p className="max-w-md text-base leading-relaxed text-secondary sm:text-lg">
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

          {emailOnly ? (
            <Reveal className="min-w-0 border-t border-stone pt-5">
              <h3 className="font-sans text-xl font-heading text-primary sm:text-2xl">
                {ui.contactFormTitle}
              </h3>
              <a
                href={`mailto:${site.email}`}
                aria-describedby="email-contact-hint"
                className="mt-3 inline-flex min-h-11 max-w-full items-center break-all border-b border-stone text-base font-heading text-crimson hover:border-crimson focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson sm:text-lg"
              >
                {site.email}
              </a>
              <p id="email-contact-hint" className="mt-3 text-sm leading-relaxed text-secondary">
                {ui.emailContactHint}
              </p>
            </Reveal>
          ) : <form onSubmit={handleSubmit} noValidate aria-labelledby="contact-form-title">
            <h3 id="contact-form-title" className="font-sans text-xl font-heading text-primary sm:text-2xl">
              {ui.contactFormTitle}
            </h3>
            {!hasForm && status.type !== 'configuration' && (
              <p className="mt-3 text-sm leading-relaxed text-secondary">{ui.configurationMessage}</p>
            )}
            <div className="mt-5 space-y-5">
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
                  className={`resize-y ${fieldStyle}`}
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
                  <m.div
                    key={`${status.type}-${status.message}`}
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reduceMotion ? undefined : { opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.16 }}
                    aria-live="polite"
                    role={status.type === 'error' ? 'alert' : undefined}
                  >
                    <p className={`text-sm leading-relaxed ${status.type === 'success' ? 'text-primary' : 'text-crimson'}`}>
                      {status.message}
                    </p>
                  </m.div>
                )}
              </AnimatePresence>
              <button
                type="submit"
                disabled={status.type === 'loading'}
                className="min-h-11 border-b border-primary font-sans text-sm font-heading uppercase tracking-[0.12em] text-primary hover:border-crimson hover:text-crimson focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson disabled:cursor-not-allowed disabled:opacity-50"
              >
                {status.type === 'loading' ? ui.sendingLabel : ui.submitLabel}
              </button>
            </div>
          </form>}
        </div>
        <Rule className="mt-10 sm:mt-14" />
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
        className={fieldStyle}
      />
    </div>
  );
}

export default Contact;
