import React, { useEffect, useRef, useState } from 'react';
import { INVITATION_CONFIG, RESPONSIVE_IMAGES } from '../config/invitationConfig';
import { GalleryArtworkCard, PortraitArchFrame, StoryArchFrame } from './OrnamentalSvgs';

export function GallerySection() {
  const storyRef = useRef<HTMLParagraphElement | null>(null);
  const galleryStageRef = useRef<HTMLDivElement | null>(null);
  const wheelScrollRef = useRef<HTMLDivElement | null>(null);
  const portraitRef = useRef<HTMLImageElement | null>(null);

  const [litWords, setLitWords] = useState(0);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const pointerStartX = useRef<number | null>(null);

  const words = INVITATION_CONFIG.story.text.split(' ');
  const photos = INVITATION_CONFIG.gallery.photos;
  // Duplicate around the full 360-degree turning arc (10 cards at 36 deg intervals)
  const wheelItems = [...photos, ...photos].map((photo, idx) => ({
    photo,
    photoIndex: idx % photos.length,
    angle: idx * (360 / (photos.length * 2)),
  }));

  // Scroll-linked word-by-word ink reveal, turning photo wheel, and gentle portrait parallax
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setLitWords(words.length);
      return;
    }

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const vh = window.innerHeight || 700;

        if (storyRef.current) {
          const rect = storyRef.current.getBoundingClientRect();
          const progress = Math.min(1, Math.max(0, (vh * 0.88 - rect.top) / (vh * 0.36 + rect.height)));
          setLitWords(Math.floor(progress * words.length));
        }

        if (galleryStageRef.current && wheelScrollRef.current) {
          const rect = galleryStageRef.current.getBoundingClientRect();
          const progress = Math.min(1, Math.max(0, (vh * 0.94 - rect.top) / (vh * 0.74 + rect.height)));
          wheelScrollRef.current.style.transform = `rotate(${((progress - 0.5) * 90).toFixed(2)}deg)`;
        }

        if (portraitRef.current) {
          const rect = portraitRef.current.getBoundingClientRect();
          const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
          const yShift = 10 - progress * 16;
          portraitRef.current.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0) scale(1.045)`;
        }
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [words.length]);

  // Keyboard navigation & body scroll lock for lightbox viewer
  useEffect(() => {
    if (viewerIndex === null) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewerIndex(null);
      if (e.key === 'ArrowLeft') setViewerIndex((prev) => (prev === null ? null : (prev - 1 + photos.length) % photos.length));
      if (e.key === 'ArrowRight') setViewerIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [viewerIndex, photos.length]);

  return (
    <section className="section-meet-photo">
      <div className="main-group-meet">
        <img
          src={RESPONSIVE_IMAGES.mandapStoryBg.src}
          srcSet={RESPONSIVE_IMAGES.mandapStoryBg.srcSet}
          sizes="(max-width: 480px) 100vw, 430px"
          width={RESPONSIVE_IMAGES.mandapStoryBg.width}
          height={RESPONSIVE_IMAGES.mandapStoryBg.height}
          loading="lazy"
          decoding="async"
          alt=""
          className="mandap-bg-img"
          aria-hidden="true"
          referrerPolicy="no-referrer"
        />
        <div className="mandap-top-fade" aria-hidden="true" />

        <div className="meet-heading rv" data-reveal>
          <h2 className="type-meet-heading">
            {INVITATION_CONFIG.story.headingTop}
            <br />
            {INVITATION_CONFIG.story.headingBottom}
          </h2>
        </div>

        <div className="meet-story-group">
          <div className="frame-background rv" data-reveal>
            <StoryArchFrame />
            <div className="meet-story-text">
              <p ref={storyRef} className="story-copy">
                {words.map((word, idx) => (
                  <React.Fragment key={idx}>
                    <span style={{ color: idx < litWords ? '#5f250f' : '#9c684d' }}>{word}</span>
                    {idx < words.length - 1 ? ' ' : ''}
                  </React.Fragment>
                ))}
              </p>
            </div>
          </div>
        </div>

        {/* Turning Arc Photo Gallery */}
        <div className="scroll-photos">
          <div className="photo-gallery">
            <div ref={galleryStageRef} className="gallery-stage">
              <div className="gallery-mask">
                <div ref={wheelScrollRef} className="gallery-wheel-scroll">
                  <div className="gallery-wheel-drift">
                    {wheelItems.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className="gallery-wheel-figure"
                        style={{ '--angle': `${item.angle}deg` } as React.CSSProperties}
                        aria-label={`View ${item.photo.title}`}
                        onClick={() => setViewerIndex(item.photoIndex)}
                      >
                        <GalleryArtworkCard photo={item.photo} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="photo-gallery-text rv" data-reveal>
                <h2 className="type-glimpse-heading">
                  {INVITATION_CONFIG.gallery.headingTop}
                  <br />
                  {INVITATION_CONFIG.gallery.headingBottom}
                </h2>
              </div>
            </div>
          </div>
        </div>

        {/* Arched Heirloom Wedding Portrait of Kishan & Sarita */}
        <div className="couple-photo-venue-background rv" data-reveal>
          <div className="couple-portrait-inner">
            <img
              ref={portraitRef}
              src={RESPONSIVE_IMAGES.couplePortrait.src}
              srcSet={RESPONSIVE_IMAGES.couplePortrait.srcSet}
              sizes="(max-width: 480px) 100vw, 430px"
              width={RESPONSIVE_IMAGES.couplePortrait.width}
              height={RESPONSIVE_IMAGES.couplePortrait.height}
              loading="lazy"
              decoding="async"
              alt="Kishan and Sarita wedding portrait"
              className="couple-portrait-img"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="portrait-frame-overlay">
            <PortraitArchFrame />
          </div>
        </div>
      </div>

      {/* Interactive Lightbox Viewer */}
      {viewerIndex !== null && (
        <div
          className="photo-viewer shown"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery photo viewer"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewerIndex(null);
          }}
          onPointerDown={(e) => {
            pointerStartX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (pointerStartX.current === null) return;
            const moved = e.clientX - pointerStartX.current;
            pointerStartX.current = null;
            if (Math.abs(moved) > 44) {
              setViewerIndex((prev) =>
                prev === null ? null : (prev + (moved < 0 ? 1 : -1) + photos.length) % photos.length
              );
            }
          }}
        >
          <div className="photo-viewer-card">
            <GalleryArtworkCard photo={photos[viewerIndex]} large />
          </div>

          <button
            type="button"
            className="viewer-close"
            aria-label="Close photo"
            onClick={() => setViewerIndex(null)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>

          <button
            type="button"
            className="viewer-prev"
            aria-label="Previous photo"
            onClick={() => setViewerIndex((viewerIndex - 1 + photos.length) % photos.length)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <button
            type="button"
            className="viewer-next"
            aria-label="Next photo"
            onClick={() => setViewerIndex((viewerIndex + 1) % photos.length)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <p className="viewer-count" aria-live="polite">
            {viewerIndex + 1} / {photos.length}
          </p>
        </div>
      )}
    </section>
  );
}
