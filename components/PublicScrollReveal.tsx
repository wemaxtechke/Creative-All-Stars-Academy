'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export function PublicScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === '/admin' || pathname.startsWith('/admin/')) return;
    const main = document.getElementById('main-content');
    if (!main || typeof IntersectionObserver === 'undefined') return;

    const registered = new WeakSet<Element>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.setAttribute('data-scroll-revealed', '');
      }
    });

    const observeSections = () => {
      main.querySelectorAll('[data-scroll-reveal]').forEach(element => {
        if (registered.has(element)) return;
        registered.add(element);
        if (element.getBoundingClientRect().top >= window.innerHeight) observer.observe(element);
      });
    };

    observeSections();
    const contentChanges = new MutationObserver(observeSections);
    contentChanges.observe(main, { childList: true, subtree: true });

    return () => {
      contentChanges.disconnect();
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
