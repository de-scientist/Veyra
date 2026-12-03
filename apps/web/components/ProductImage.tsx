'use client';

import Image from 'next/image';
import { useState } from 'react';

import { cloudinaryDisplayUrl, type DisplayPreset } from '../lib/cloudinary-display';

/**
 * Category-aware product image with graceful loading + fallback states.
 * Cloudinary assets render through the fixed delivery preset (never the
 * stored full-resolution bytes); legacy/external URLs pass through
 * untouched. Any remote image failure renders a branded placeholder —
 * never a broken image.
 */
export function ProductImage({
  src,
  alt,
  width = 800,
  height = 1000,
  eager = false,
  className,
  preset = 'thumbnail',
  sizes,
}: {
  src: string | null | undefined;
  alt: string;
  width?: number;
  height?: number;
  eager?: boolean;
  className?: string;
  /** Delivery size: cards default to thumbnail, gallery main uses detail. */
  preset?: DisplayPreset;
  sizes?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  // Derive once per render: null only when src itself is empty (handled
  // below); legacy URLs return unchanged by the helper.
  const displaySrc = src ? (cloudinaryDisplayUrl(src, preset) ?? src) : null;
  const resolvedSizes =
    sizes ??
    (preset === 'detail'
      ? '(max-width: 900px) 100vw, 50vw'
      : '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw');
  if (!displaySrc || failed) {
    return (
      <div className="product-card__placeholder" role="img" aria-label={`${alt} — image unavailable`}>
        JB Mercantile
      </div>
    );
  }
  return (
    <>
      {!loaded ? <div className="skeleton product-card__img-skeleton" aria-hidden="true" /> : null}
      <Image
        src={displaySrc}
        alt={alt}
        width={width}
        height={height}
        sizes={resolvedSizes}
        priority={eager}
        loading={eager ? undefined : 'lazy'}
        className={className}
        style={loaded ? undefined : { visibility: 'hidden', position: 'absolute', inset: 0 }}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
    </>
  );
}
