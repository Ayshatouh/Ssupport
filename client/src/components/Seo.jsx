import { useEffect } from 'react';
import { useSite } from '../context/SiteContext.jsx';

function setMeta(attribute, key, value) {
  if (!value) return;
  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', value);
}

export default function Seo({ title, description, image, type = 'website' }) {
  const { settings } = useSite();

  useEffect(() => {
    const finalTitle = title || settings?.siteTitle || 'Malam Ibrahim Shekarau | Kano Central 2027';
    const finalDescription = description || settings?.siteDescription || '';
    const imagePath = image || '/uploads/seed/town-hall.webp';
    const absoluteImage = imagePath.startsWith('http') ? imagePath : `${window.location.origin}${imagePath}`;
    const url = window.location.href;

    document.title = finalTitle;
    setMeta('name', 'description', finalDescription);
    setMeta('property', 'og:title', finalTitle);
    setMeta('property', 'og:description', finalDescription);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', absoluteImage);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', finalTitle);
    setMeta('name', 'twitter:description', finalDescription);
    setMeta('name', 'twitter:image', absoluteImage);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);
  }, [title, description, image, type, settings]);

  return null;
}
