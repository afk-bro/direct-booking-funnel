'use client';
import { useState, useCallback, useEffect } from 'react';
import Image from 'next/image';

export function ImageViewer({
  images,
}: {
  images: Array<{ src: string; alt: string }>;
}) {
  const [open, setOpen] = useState<number | null>(null);

  const close = useCallback(() => setOpen(null), []);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            className="relative aspect-[4/3] overflow-hidden rounded-md focus:outline-none focus:ring-2 focus:ring-green-600"
            onClick={() => setOpen(i)}
            aria-label={`Expand: ${img.alt}`}
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="(min-width: 640px) 33vw, 50vw"
              className="object-cover"
            />
          </button>
        ))}
      </div>
      {open !== null && images[open] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          onClick={close}
        >
          <div className="relative max-h-full max-w-5xl">
            <Image
              src={images[open].src}
              alt={images[open].alt}
              width={1600}
              height={1200}
              className="h-auto max-h-[90vh] w-auto object-contain"
            />
          </div>
          <button
            type="button"
            onClick={close}
            className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-sm"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
      )}
    </>
  );
}
