import { useEffect } from 'react';
import { getPublicSiteUrls } from '../data/siteMetadata';

function isConfigured(value) {
  return value && value !== 'REPLACE_ME';
}

function isMeaningful(value) {
  return (
    isConfigured(value) &&
    !String(value).startsWith('Your ') &&
    !String(value).startsWith('Lorem ipsum')
  );
}

function setMeta(attribute, key, content) {
  if (!isConfigured(content)) {
    return;
  }

  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function Seo({ site }) {
  useEffect(() => {
    const title = site.seo?.title || site.name;
    const description = site.seo?.description;
    const { canonicalUrl, socialImage } = getPublicSiteUrls(site);

    if (title) {
      document.title = title;
    }

    setMeta('name', 'description', description);
    setMeta('name', 'theme-color', '#F3EEE5');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:site_name', site.portfolioTitle || site.name);
    setMeta('property', 'og:url', canonicalUrl?.href);
    setMeta('property', 'og:image', socialImage?.href);
    setMeta('name', 'twitter:card', socialImage ? 'summary_large_image' : 'summary');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', socialImage?.href);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonicalUrl) {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = canonicalUrl.href;
    } else {
      canonical?.remove();
    }

    const person = {
      '@context': 'https://schema.org',
      '@type': 'Person',
    };
    if (isMeaningful(site.name)) person.name = site.name;
    if (isMeaningful(site.role)) person.jobTitle = site.role;
    if (isMeaningful(site.bio)) person.description = site.bio;
    if (isMeaningful(site.portrait) && site.portrait !== '/images/portrait.jpg') {
      person.image = site.portrait;
    }
    if (isConfigured(site.email)) person.email = `mailto:${site.email}`;
    if (canonicalUrl) person.url = canonicalUrl.href;
    person.sameAs = Object.values(site.social || {}).filter(isConfigured);
    if (!person.sameAs.length) delete person.sameAs;
    if (Array.isArray(site.education) && site.education.length) {
      const alumni = site.education
        .filter((entry) => isMeaningful(entry?.institution))
        .map((entry) => ({
          '@type': 'EducationalOrganization',
          name: entry.institution,
        }));
      if (alumni.length) person.alumniOf = alumni;
    }

    let schema = document.head.querySelector('script[data-seo-person]');
    if (Object.keys(person).length <= 2) {
      schema?.remove();
      return;
    }
    if (!schema) {
      schema = document.createElement('script');
      schema.type = 'application/ld+json';
      schema.dataset.seoPerson = 'true';
      document.head.appendChild(schema);
    }
    schema.textContent = JSON.stringify(person);
  }, [site]);

  return null;
}

export default Seo;
