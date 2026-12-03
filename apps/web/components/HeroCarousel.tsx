'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';

import { JB_DELIVERY_MESSAGE } from '../lib/business-contact';
import { HERO_AUTOPLAY_MS, HERO_SLIDES } from '../lib/hero-slides';
import { JBIcon } from './JBIcons';

/**
 * JB Mercantile promotional hero carousel.
 * JB brand system + department imagery; functional UX reference only —
 * no third-party branding, assets, or copy.
 */
export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const regionRef = useRef<HTMLElement>(null);
  const touchX = useRef<number | null>(null);
  const count = HERO_SLIDES.length;
  const paused = hoverPaused || userPaused;

  const goTo = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );
  const goNext = useCallback(() => goTo(index + 1), [goTo, index]);
  const goPrev = useCallback(() => goTo(index - 1), [goTo, index]);

  // Reduced-motion: disable autoplay entirely.
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(query.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // Autoplay: ~6s, paused on hover/focus/hidden/reduced-motion/user toggle.
  useEffect(() => {
    if (paused || reducedMotion || count < 2) return;
    const onVisibility = () => {
      if (document.hidden) setHoverPaused(true);
    };
    document.addEventListener('visibilitychange', onVisibility);
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count);
    }, HERO_AUTOPLAY_MS);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [paused, reducedMotion, count]);

  // Keyboard navigation on the region.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (count === 0) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(count - 1);
    }
  };

  // Defensive empty state: slide data is static and never empty in practice,
  // but an empty config must not render "slide 1 of 0" or NaN indexes.
  if (count === 0) {
    return (
      <section className="jb-hero-carousel" aria-label="Featured departments">
        <div className="hero hero--carousel">
          <div className="hero__content">
            <p className="eyebrow">JB Mercantile</p>
            <h1>Shop fashion, footwear and kitchen &amp; home essentials</h1>
            <p>Browse the catalogue for something you love.</p>
            <div className="cta-row">
              <Link href={'/shop' as never} className="button">
                Browse all
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={regionRef}
      className="jb-hero-carousel"
      aria-roledescription="carousel"
      aria-label="Featured departments"
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setHoverPaused(true)}
      onBlurCapture={() => setHoverPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchX.current;
        const delta = endX - touchX.current;
        touchX.current = null;
        if (Math.abs(delta) < 40) return;
        if (delta < 0) goNext();
        else goPrev();
      }}
    >
      <div className="jb-hero-carousel__viewport">
        <ul className="jb-hero-carousel__track" aria-live={reducedMotion ? 'polite' : 'off'}>
          {HERO_SLIDES.map((slide, i) => (
            <li
              key={slide.id}
              className={`jb-hero-carousel__slide${i === index ? ' is-active' : ''}`}
              aria-hidden={i !== index}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${slide.title}`}
            >
              <div className="hero hero--carousel">
                <div className="hero__content">
                  <p className="hero__eyebrow">{slide.eyebrow}</p>
                  {i === 0 ? (
                    <h1 id="jb-hero-heading">{slide.title}</h1>
                  ) : (
                    <p className="hero__title" role="heading" aria-level={2}>
                      {slide.title}
                    </p>
                  )}
                  <p className="hero__description">{slide.description}</p>
                  <div className="cta-row hero__cta-row">
                    <Link
                      href={slide.href as never}
                      className="button hero__cta-primary"
                      tabIndex={i === index ? 0 : -1}
                    >
                      <span>{slide.ctaLabel}</span>
                      <JBIcon name="arrow-right" size={16} />
                    </Link>
                    <Link
                      href={slide.secondaryHref as never}
                      className="button button--secondary hero__cta-secondary"
                      tabIndex={i === index ? 0 : -1}
                    >
                      {slide.secondaryLabel}
                    </Link>
                  </div>
                  <ul className="hero__highlights" aria-label="Store highlights">
                    <li>
                      <JBIcon name="truck" size={14} />
                      <span>{JB_DELIVERY_MESSAGE}</span>
                    </li>
                    <li>
                      <JBIcon name="lock" size={14} />
                      <span>Verified M-Pesa Checkout</span>
                    </li>
                    <li>
                      <JBIcon name="check" size={14} />
                      <span>Transparent KES Pricing</span>
                    </li>
                  </ul>
                </div>
                <div
                  className={`hero__media hero__media--single hero__media--${slide.id}`}
                  aria-hidden={i !== index}
                >
                  <div className="hero__media-frame">
                    <HeroSlideImage
                      src={slide.image}
                      alt={i === index ? slide.imageAlt : ''}
                      eager={i === 0}
                    />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="jb-hero-carousel__controls">
        <div className="jb-hero-carousel__nav-group">
          <button
            type="button"
            className="jb-hero-carousel__arrow"
            onClick={goPrev}
            aria-label="Previous slide"
          >
            <JBIcon name="chevron-left" size={20} />
          </button>
          <button
            type="button"
            className="jb-hero-carousel__arrow"
            onClick={goNext}
            aria-label="Next slide"
          >
            <JBIcon name="chevron-right" size={20} />
          </button>
        </div>

        <div className="jb-hero-carousel__dots" role="group" aria-label="Choose department slide">
          {HERO_SLIDES.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              className={`jb-hero-carousel__tab${i === index ? ' is-active' : ''}`}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}: ${slide.title}`}
              aria-current={i === index ? 'true' : undefined}
            >
              <span className="jb-hero-carousel__tab-dot" aria-hidden="true" />
              <span className="jb-hero-carousel__tab-label">{slide.departmentLabel}</span>
            </button>
          ))}
        </div>

        {!reducedMotion && count > 1 ? (
          <button
            type="button"
            className="jb-hero-carousel__pause"
            aria-pressed={userPaused}
            aria-label={userPaused ? 'Resume slideshow' : 'Pause slideshow'}
            onClick={() => setUserPaused((v) => !v)}
          >
            <span>{userPaused ? 'Play' : 'Pause'}</span>
          </button>
        ) : null}
      </div>
      <span className="visually-hidden" role="status">
        Showing slide {index + 1} of {count}
      </span>
    </section>
  );
}

/**
 * Slide image with branded fallback: an empty/missing slide image or a
 * failed remote load renders a labelled placeholder — never a broken image.
 */
function HeroSlideImage({ src, alt, eager }: { src: string; alt: string; eager: boolean }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="hero__placeholder" role="img" aria-label={`${alt || 'Featured department'} — image unavailable`}>
        JB Mercantile
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={900}
      height={640}
      priority={eager}
      sizes="(max-width: 768px) 100vw, 45vw"
      onError={() => setFailed(true)}
    />
  );
}
