function configured(value) {
  return typeof value === 'string' && value.trim() !== '' && value !== 'REPLACE_ME';
}

function publicUrl(value, field, base) {
  if (!configured(value)) return null;

  let url;
  try {
    url = new URL(value, base ?? undefined);
  } catch {
    throw new Error(`Portfolio SEO: ${field} must be a valid HTTPS URL.`);
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.hash) {
    throw new Error(`Portfolio SEO: ${field} must be an HTTPS URL without credentials or a fragment.`);
  }
  return url;
}

export function getPublicSiteUrls(site) {
  const siteUrl = publicUrl(site.siteUrl, 'siteUrl');
  const canonicalUrl = publicUrl(site.seo?.canonicalUrl, 'seo.canonicalUrl') ?? siteUrl;
  const socialImage = canonicalUrl && publicUrl(site.socialImage, 'socialImage', canonicalUrl);
  return { canonicalUrl, socialImage };
}
