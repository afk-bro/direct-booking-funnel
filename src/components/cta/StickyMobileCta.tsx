'use client';
import { useEffect, useRef, useState } from 'react';

export function StickyMobileCta({
  heroAnchorId,
  children,
}: {
  heroAnchorId: string;
  children: React.ReactNode;
}) {
  const [heroVisible, setHeroVisible] = useState(true);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const target = document.getElementById(heroAnchorId);
    if (!target) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setHeroVisible(entry.isIntersecting);
      },
      { threshold: 0 }
    );
    obs.observe(target);
    observerRef.current = obs;
    return () => obs.disconnect();
  }, [heroAnchorId]);

  if (heroVisible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 block md:hidden bg-white/95 backdrop-blur-sm border-t border-neutral-200 p-3">
      {children}
    </div>
  );
}
