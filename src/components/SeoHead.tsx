import { useEffect } from 'react';
import { useApp } from '../contexts/AppContext';

interface SeoHeadProps {
  title: string;
  description: string;
  type?: 'website' | 'article';
  image?: string;
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({
  title,
  description,
  type = 'website',
  image,
  structuredData,
}: SeoHeadProps) {
  const { settings } = useApp();

  useEffect(() => {
    const canonicalUrl = window.location.origin + window.location.pathname;
    const fullTitle = title.includes(settings.businessName)
      ? title
      : `${title} | ${settings.businessName}`;

    document.title = fullTitle;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:site_name', settings.businessName);
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);

    if (image) {
      const resolvedImage = image.startsWith('http') ? image : window.location.origin + image;
      upsertMeta('property', 'og:image', resolvedImage);
      upsertMeta('name', 'twitter:image', resolvedImage);
    }

    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    const existingJsonLd = document.getElementById('dynamic-json-ld');
    if (existingJsonLd) existingJsonLd.remove();

    if (structuredData) {
      const script = document.createElement('script');
      script.id = 'dynamic-json-ld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }
  }, [description, image, settings.businessName, structuredData, title, type]);

  // Inject GA4 if configured in Admin Settings
  useEffect(() => {
    const gaId = settings.gaMeasurementId?.trim();
    if (!gaId || !/^G-[A-Z0-9]+$/i.test(gaId)) return;
    if (document.getElementById('ga4-script')) return;

    const script = document.createElement('script');
    script.id = 'ga4-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);

    const inline = document.createElement('script');
    inline.id = 'ga4-inline';
    inline.textContent = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`;
    document.head.appendChild(inline);
  }, [settings.gaMeasurementId]);

  return null;
}
