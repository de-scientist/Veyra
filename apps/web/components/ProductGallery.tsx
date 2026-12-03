'use client';

import { useRef, useState } from 'react';

import { JBIcon } from './JBIcons';
import { ProductImage } from './ProductImage';

/**
 * Product gallery: primary image (detail delivery preset), thumbnails,
 * touchscreen swipe + prev/next controls, ArrowLeft/ArrowRight keyboard
 * navigation, per-image alt text, and loading/fallback states.
 */
export function ProductGallery({
  images,
  imageAlts,
  productName,
}: {
  images: string[];
  imageAlts?: Array<string | null>;
  productName: string;
}) {
  const [selected, setSelected] = useState(0);
  const touchX = useRef<number | null>(null);
  const current = images[selected] ?? images[0];
  const currentAlt = imageAlts?.[selected]?.trim() || `${productName} — view ${selected + 1}`;

  const step = (delta: number) => {
    setSelected((prev) => (prev + delta + images.length) % images.length);
  };

  if (!current) {
    return (
      <div className="product-gallery__main">
        <div className="product-gallery__fallback" role="img" aria-label={`${productName} — image unavailable`}>
          Product image coming soon
        </div>
      </div>
    );
  }

  return (
    <div className="product-gallery">
      <div
        className="product-gallery__main"
        role="region"
        aria-label={`${productName} image viewer`}
        tabIndex={images.length > 1 ? 0 : undefined}
        onKeyDown={(event) => {
          if (images.length < 2) return;
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            step(-1);
          } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            step(1);
          }
        }}
        onTouchStart={(event) => {
          touchX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (touchX.current === null || images.length < 2) return;
          const endX = event.changedTouches[0]?.clientX ?? touchX.current;
          const delta = endX - touchX.current;
          touchX.current = null;
          if (Math.abs(delta) < 36) return;
          if (delta < 0) step(1);
          else step(-1);
        }}
      >
        <ProductImage key={current} src={current} alt={currentAlt} eager preset="detail" />
        {images.length > 1 ? (
          <>
            <button
              type="button"
              className="product-gallery__nav product-gallery__nav--prev"
              aria-label="Previous product image"
              onClick={() => step(-1)}
            >
              <JBIcon name="chevron-left" size={18} />
            </button>
            <button
              type="button"
              className="product-gallery__nav product-gallery__nav--next"
              aria-label="Next product image"
              onClick={() => step(1)}
            >
              <JBIcon name="chevron-right" size={18} />
            </button>
            <span className="product-gallery__counter" aria-live="polite">
              {selected + 1} / {images.length}
            </span>
          </>
        ) : null}
      </div>
      {images.length > 1 ? (
        <div className="product-gallery__thumbs" role="group" aria-label="Product images">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              className={`product-gallery__thumb${index === selected ? ' is-selected' : ''}`}
              aria-pressed={index === selected}
              aria-label={`Show image ${index + 1} of ${images.length}`}
              onClick={() => setSelected(index)}
            >
              <ProductImage src={image} alt="" width={144} height={180} sizes="96px" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
