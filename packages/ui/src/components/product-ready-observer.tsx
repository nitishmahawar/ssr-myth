'use client';

import { useEffect, useRef } from 'react';

export const ProductReadyObserver = () => {
  const markerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = markerRef.current?.parentElement;
    if (!root) {
      return;
    }

    let observer: MutationObserver | null = null;

    const checkReady = () => {
      if (root.getAttribute('data-full-ready') === 'true') {
        observer?.disconnect();
        return;
      }
      const hasPrimary = Boolean(root.querySelector('[data-primary-ready="true"]'));
      const hasReviews = Boolean(root.querySelector('[data-reviews-ready="true"]'));
      const hasRecs = Boolean(root.querySelector('[data-recommendations-ready="true"]'));
      if (hasPrimary && hasReviews && hasRecs) {
        observer?.disconnect();
        root.setAttribute('data-full-ready', 'true');
      }
    };

    observer = new MutationObserver(checkReady);
    observer.observe(root, { childList: true, subtree: true });
    checkReady();

    return () => observer?.disconnect();
  }, []);

  return <div ref={markerRef} className="hidden" aria-hidden="true" />;
};
