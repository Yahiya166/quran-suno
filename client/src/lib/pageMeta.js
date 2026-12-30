import { useEffect } from 'react';

function tag(selector, name) {
  const found = document.head.querySelector(selector);
  if (found) return found;
  const created = document.createElement('meta');
  created.name = name;
  return document.head.appendChild(created);
}

// Keeps the title and description right while moving between pages; the build writes
// them into each page's HTML for the first load. No meta means the page doesn't exist.
export function usePageMeta(meta) {
  const { title, description } = meta || {};
  useEffect(() => {
    if (!title) {
      tag('meta[name="robots"]', 'robots').content = 'noindex';
      return () => document.head.querySelector('meta[name="robots"]')?.remove();
    }
    document.title = title;
    tag('meta[name="description"]', 'description').content = description;
    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = new URL(window.location.pathname, canonical.href).href;
  }, [title, description]);
}
