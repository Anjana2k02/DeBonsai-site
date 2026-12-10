import { useEffect } from 'react';
import { SITE } from '../config/site.js';
import { absoluteUrl } from './seo.js';

const setMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const setCanonical = (href) => {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

// Keeps <title>, description, canonical, social tags and page JSON-LD in sync with the current page.
export const useSeo = ({ title, description, path, image, noindex = false, jsonLd = [] } = {}) => {
  const json = JSON.stringify(jsonLd);
  useEffect(() => {
    if (!title) return;
    const url = absoluteUrl(path || window.location.pathname);
    const img = absoluteUrl(image || SITE.ogImage);
    document.title = title;
    setMeta('name', 'description', description || SITE.description);
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description || SITE.description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', img);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description || SITE.description);
    setMeta('name', 'twitter:image', img);
    setCanonical(url);

    let script = document.getElementById('page-jsonld');
    if (json === '[]') {
      script?.remove();
      return;
    }
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'page-jsonld';
      document.head.appendChild(script);
    }
    script.textContent = json;
  }, [title, description, path, image, noindex, json]);
};
