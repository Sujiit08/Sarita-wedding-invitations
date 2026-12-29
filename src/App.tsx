import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { INVITATION_CONFIG, RESPONSIVE_IMAGES } from './config/invitationConfig';
import { TempleGate } from './components/TempleGate';
import { SkyAtmosphere } from './components/SkyAtmosphere';
import { FallingGarden } from './components/FallingGarden';
import { MusicControl } from './components/MusicControl';
import {
  EventCardArchFrame,
  GaneshaInvocation,
  GoldDivider,
  LotusEventEmblem,
} from './components/OrnamentalSvgs';
import { startAmbientMusic, stopAmbientMusic } from './utils/templeAudio';

const GallerySection = lazy(() =>
  import('./components/GallerySection').then((m) => ({ default: m.GallerySection }))
);
const VenueRsvpCountdown = lazy(() =>
  import('./components/VenueRsvpCountdown').then((m) => ({ default: m.VenueRsvpCountdown }))
);

function AnimatedLetters({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`name-line ${className}`} aria-hidden="true">
      {Array.from(text).map((ch, idx) => (
        <span
          key={`${ch}-${idx}`}
          className="name-letter"
          style={{ '--order': idx } as React.CSSProperties}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

export default function App() {
  const [gateOpen, setGateOpen] = useState(false);
  const [openingSignal, setOpeningSignal] = useState(0);
  const [openingClass, setOpeningClass] = useState<'idle' | 'replay'>('idle');
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [hideControls, setHideControls] = useState(false);
  const [showScrollCue, setShowScrollCue] = useState(true);

  const heroArtRef = useRef<HTMLDivElement | null>(null);
  const groomRef = useRef<HTMLDivElement | null>(null);
  const joinRef = useRef<HTMLDivElement | null>(null);
  const brideRef = useRef<HTMLDivElement | null>(null);

  // Sync scroll cue visibility, hero parting parallax, and temple-only upward scroll parallax
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setShowScrollCue(y < 95);

      if (prefersReduced) return;
      const p = Math.min(1, Math.max(0, y / 440));
      // Smooth upward parallax for ONLY the temple + spire flag (mountains stay completely stationary)
      if (heroArtRef.current) {
        heroArtRef.current.style.setProperty('--temple-y', `${(-46 * p).toFixed(2)}px`);
      }

      const nameP = Math.min(1, Math.max(0, y / 380));
      if (groomRef.current) {
        groomRef.current.style.transform = `translate3d(${(-30 * nameP).toFixed(1)}px, ${(-30 * nameP).toFixed(1)}px, 0) rotate(${(-2.5 * nameP).toFixed(2)}deg) scale(${(1 - 0.04 * nameP).toFixed(3)})`;
      }
      if (joinRef.current) {
        joinRef.current.style.transform = `translate3d(0, ${(-22 * nameP).toFixed(1)}px, 0) scale(${(1 - 0.04 * nameP).toFixed(3)})`;
      }
      if (brideRef.current) {
        brideRef.current.style.transform = `translate3d(${(30 * nameP).toFixed(1)}px, ${(-30 * nameP).toFixed(1)}px, 0) rotate(${(2.5 * nameP).toFixed(2)}deg) scale(${(1 - 0.04 * nameP).toFixed(3)})`;
      }
    };

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Scroll-triggered reveal observer for all [data-reveal] elements (including lazy-loaded sections)
  useEffect(() => {
    if (!gateOpen) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const observed = new WeakSet<HTMLElement>();

    const revealAll = () => {
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        el.classList.add('rv-in');
      });
    };

    if (prefersReduced) {
      revealAll();
      const mo = new MutationObserver(revealAll);
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('rv-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -7% 0px', threshold: 0.04 }
    );

    const registerNew = () => {
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        if (!observed.has(el) && !el.classList.contains('rv-in')) {
          observed.add(el);
          observer.observe(el);
        }
      });
    };

    registerNew();
    const mo = new MutationObserver(registerNew);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      observer.disconnect();
    };
  }, [gateOpen]);

  const handleToggleMusic = () => {
    if (musicPlaying) {
      stopAmbientMusic();
      setMusicPlaying(false);
    } else {
      const started = startAmbientMusic();
      setMusicPlaying(started);
    }
  };

  const handleOpeningStart = (arriveMs: number) => {
    setOpeningClass('idle');
    window.setTimeout(() => {
      setOpeningClass('replay');
      setOpeningSignal((s) => s + 1);
    }, Math.max(0, arriveMs * 0.45));
  };

  const handleOpened = () => {
    setGateOpen(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleReplay = () => {
    setGateOpen(false);
    setOpeningClass('idle');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const rootClasses = [
    'invitation',
    openingClass === 'replay' ? 'opening-replay opening-running' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <TempleGate
        isOpen={gateOpen}
        onUserTap={() => {
          if (!musicPlaying) {
            const started = startAmbientMusic();
            if (started) setMusicPlaying(true);
          }
        }}
        onOpeningStart={handleOpeningStart}
        onOpened={handleOpened}
      />

      <div id="invitation-content">
        <main className={rootClasses} tabIndex={-1} aria-label="Wedding invitation">
          <div className="main-group">
            {/* SECTION 1: RAM MANDIR HERO, BELLS, NAMES & FAMILY INVITATION */}
            <section className="section-1-hero">
              <div ref={heroArtRef} className="hero-art-layer">
                {/* Stationary mountain & sunrise sky background */}
                <img
                  src={RESPONSIVE_IMAGES.heroMountainsBg.src}
                  srcSet={RESPONSIVE_IMAGES.heroMountainsBg.srcSet}
                  sizes="(max-width: 480px) 100vw, 430px"
                  width={RESPONSIVE_IMAGES.heroMountainsBg.width}
                  height={RESPONSIVE_IMAGES.heroMountainsBg.height}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  alt=""
                  aria-hidden="true"
                  className="hero-mountains-img"
                  referrerPolicy="no-referrer"
                />
                {/* Temple layer that smoothly rises upward on scroll */}
                <img
                  src={RESPONSIVE_IMAGES.heroTempleLayer.src}
                  srcSet={RESPONSIVE_IMAGES.heroTempleLayer.srcSet}
                  sizes="(max-width: 480px) 100vw, 430px"
                  width={RESPONSIVE_IMAGES.heroTempleLayer.width}
                  height={RESPONSIVE_IMAGES.heroTempleLayer.height}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  alt="Ram Mandir surrounded by temple trees"
                  className="hero-temple-img"
                  referrerPolicy="no-referrer"
                />
                <div className="hero-bottom-fade" aria-hidden="true" />
                <SkyAtmosphere openingSignal={openingSignal} />

                {/* Animated Royal Couple Names in the peach-cream sunrise sky */}
                <div
                  className="couple-name"
                  role="heading"
                  aria-level={1}
                  aria-label={`${INVITATION_CONFIG.couple.first} ${INVITATION_CONFIG.couple.joiningWord} ${INVITATION_CONFIG.couple.second}`}
                >
                  <div ref={groomRef} className="couple-word-slot">
                    <p className="type-couple-name">
                      <AnimatedLetters text={INVITATION_CONFIG.couple.first} className="groom-line" />
                    </p>
                  </div>
                  <div ref={joinRef} className="couple-word-slot">
                    <p className="type-weds">
                      <span className="joining-script" aria-hidden="true">
                        {INVITATION_CONFIG.couple.joiningWord}
                      </span>
                    </p>
                  </div>
                  <div ref={brideRef} className="couple-word-slot">
                    <p className="type-couple-name">
                      <AnimatedLetters
                        text={INVITATION_CONFIG.couple.second}
                        className="bride-line"
                      />
                    </p>
                  </div>
                </div>
              </div>

              {/* Ganesha Invocation, Sanskrit Verse & Family Invitation Card */}
              <div className="invitation-details-wrap">
                <div className="god-details rv" data-reveal>
                  <GaneshaInvocation className="w-[54px] h-auto" />
                  <div className="vakratunda-shlok" lang="sa">
                    {INVITATION_CONFIG.invocation.lines.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                </div>

                <div className="family-details">
                  <p className="blessings-heading rv" data-reveal>
                    {INVITATION_CONFIG.family.blessingsHeading}
                  </p>
                  <div className="blessings-names rv" data-reveal>
                    {INVITATION_CONFIG.family.blessingsLines.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>

                  <div className="my-1 rv" data-reveal>
                    <GoldDivider width={160} />
                  </div>

                  <p className="invitation-para rv" data-reveal>
                    {INVITATION_CONFIG.family.invitationText[0]}
                    <br />
                    {INVITATION_CONFIG.family.invitationText[1]}
                  </p>

                  <p className="family-couple-name mt-1 rv" data-reveal>
                    {INVITATION_CONFIG.family.groom.name}
                  </p>

                  <p className="family-with rv" data-reveal>
                    {INVITATION_CONFIG.family.joiningWord}
                  </p>

                  <p className="family-couple-name rv" data-reveal>
                    {INVITATION_CONFIG.family.bride.name}
                  </p>
                  <div className="family-parents-line rv" data-reveal>
                    {INVITATION_CONFIG.family.bride.lines.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 2: PEACOCK PILLARS & WEDDING CEREMONY SCHEDULE */}
            <section className="section-timeline">
              <img
                src={RESPONSIVE_IMAGES.peacockPillarsBg.src}
                srcSet={RESPONSIVE_IMAGES.peacockPillarsBg.srcSet}
                sizes="(max-width: 480px) 100vw, 430px"
                width={RESPONSIVE_IMAGES.peacockPillarsBg.width}
                height={RESPONSIVE_IMAGES.peacockPillarsBg.height}
                loading="lazy"
                decoding="async"
                alt=""
                className="peacock-bg-img"
                aria-hidden="true"
                referrerPolicy="no-referrer"
              />
              <div className="peacock-top-fade" aria-hidden="true" />
              <div className="peacock-bottom-fade" aria-hidden="true" />

              <div className="event-main-group">
                <div className="event-heading rv" data-reveal>
                  <h2 className="type-journey-heading">{INVITATION_CONFIG.schedule.heading}</h2>
                  <p className="type-journey-sub">{INVITATION_CONFIG.schedule.subheading}</p>
                </div>

                <div className="all-events" id="all-events">
                  {INVITATION_CONFIG.events.map((ev, idx) => (
                    <article
                      key={ev.id}
                      className="event-card rv"
                      data-reveal
                      style={
                        {
                          '--rv-x': idx % 2 ? '34px' : '-34px',
                          '--rv-y': '44px',
                          '--rv-r': idx % 2 ? '4deg' : '-4deg',
                          '--rv-delay': `${idx * 90}ms`,
                        } as React.CSSProperties
                      }
                    >
                      <EventCardArchFrame />
                      <div className="event-card-data">
                        <h3 className="type-event-title">{ev.title}</h3>
                        <div className="event-details-stack">
                          <p className="type-event-date">
                            <time dateTime={ev.startIso}>{ev.displayDate}</time>
                          </p>
                          <p className="type-event-venue">{ev.venue}</p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="lotus-icon-event rv" data-reveal>
                  <LotusEventEmblem className="w-full h-auto" />
                </div>
              </div>
            </section>

            {/* SECTION 3: MANDAP, STORY, PHOTO ARC GALLERY & COUPLE PORTRAIT */}
            <Suspense fallback={<div className="min-h-[240px] bg-[#fff0e1]" aria-hidden="true" />}>
              <GallerySection />
            </Suspense>

            {/* SECTION 4: VENUE, MAP, WHATSAPP RSVP, COUNTDOWN & CLOSING */}
            <Suspense fallback={<div className="min-h-[240px] bg-[#fff0e1]" aria-hidden="true" />}>
              <VenueRsvpCountdown
                onFormFocusChange={setHideControls}
                onReplayEntrance={handleReplay}
              />
            </Suspense>
          </div>
        </main>
      </div>

      {/* Persistent Decorative Overlays (deferred until temple doors open) */}
      {gateOpen && <FallingGarden />}

      {gateOpen && showScrollCue && (
        <p className="scroll-cue" aria-hidden="true">
          Scroll down
        </p>
      )}

      <MusicControl
        isPlaying={musicPlaying}
        isHidden={hideControls}
        onToggle={handleToggleMusic}
      />
    </>
  );
}
