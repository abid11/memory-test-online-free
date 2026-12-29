import { SITE_NAME, SITE_ORIGIN } from '../types/memory';

export interface SeoMetaOptions {
  title: string;
  description: string;
  path: string;
  ogType?: 'website' | 'article';
  articleSchema?: {
    headline: string;
    description: string;
    datePublished: string;
    dateModified: string;
    category: string;
  };
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function updateDocumentSeo(options: SeoMetaOptions): void {
  const canonicalUrl = `${SITE_ORIGIN}${options.path === '/' ? '/' : options.path}`;

  document.title = options.title;

  setMetaTag('meta[name="description"]', 'name', 'description', options.description);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', options.title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', options.description);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[property="og:type"]', 'property', 'og:type', options.ogType ?? 'website');
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', options.title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', options.description);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);

  const existingArticleLd = document.getElementById('ld-article');
  if (options.articleSchema) {
    const ld = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: options.articleSchema.headline,
      description: options.articleSchema.description,
      datePublished: options.articleSchema.datePublished,
      dateModified: options.articleSchema.dateModified,
      articleSection: options.articleSchema.category,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
      author: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: `${SITE_ORIGIN}/about`,
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: `${SITE_ORIGIN}/`,
      },
    };

    if (existingArticleLd) {
      existingArticleLd.textContent = JSON.stringify(ld);
    } else {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'ld-article';
      script.textContent = JSON.stringify(ld);
      document.head.appendChild(script);
    }
  } else if (existingArticleLd) {
    existingArticleLd.remove();
  }
}
