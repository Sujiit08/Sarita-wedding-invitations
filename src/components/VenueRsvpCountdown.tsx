import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarPlus, ChevronDown, Download, ExternalLink, Navigation } from 'lucide-react';
import { INVITATION_CONFIG, RESPONSIVE_IMAGES } from '../config/invitationConfig';
import { GoldDivider, RsvpBorderOrnament } from './OrnamentalSvgs';

interface VenueRsvpCountdownProps {
  onFormFocusChange: (focused: boolean) => void;
  onReplayEntrance: () => void;
}

interface TimeParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  elapsed: boolean;
}

function computeCountdown(targetMs: number): TimeParts {
  const diff = targetMs - Date.now();
  const elapsed = diff <= 0;
  let remaining = elapsed ? Math.floor(-diff / 1000) : Math.ceil(diff / 1000);
  const days = Math.floor(remaining / 86400);
  remaining %= 86400;
  const hours = Math.floor(remaining / 3600);
  remaining %= 3600;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    elapsed,
  };
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function escapeIcsText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

function buildGoogleCalendarUrl(): string {
  const cal = INVITATION_CONFIG.calendar;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: cal.title,
    dates: `${cal.startDate}/${cal.endDateExclusive}`,
    details: cal.description,
    location: cal.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function downloadWeddingIcs() {
  const cal = INVITATION_CONFIG.calendar;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kishan and Sarita Wedding//Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:kishan-sarita-wedding-2027@mgm-hall-kasheli`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${cal.startDate}`,
    `DTEND;VALUE=DATE:${cal.endDateExclusive}`,
    `SUMMARY:${escapeIcsText(cal.title)}`,
    `DESCRIPTION:${escapeIcsText(cal.description)}`,
    `LOCATION:${escapeIcsText(cal.location)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = cal.filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function VenueRsvpCountdown({
  onFormFocusChange,
  onReplayEntrance,
}: VenueRsvpCountdownProps) {
  const targetMs = useMemo(() => new Date(INVITATION_CONFIG.countdown.targetIso).getTime(), []);
  const [countdown, setCountdown] = useState<TimeParts>(() => computeCountdown(targetMs));

  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapFallback, setMapFallback] = useState(false);
  const [addressCopied, setAddressCopied] = useState(false);

  const [guestName, setGuestName] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [guestCount, setGuestCount] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  const [rsvpStatus, setRsvpStatus] = useState('');
  const [shareLabel, setShareLabel] = useState('Share invitation');
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarStatus, setCalendarStatus] = useState('');

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const calendarRef = useRef<HTMLDivElement | null>(null);
  const elephantImgRef = useRef<HTMLImageElement | null>(null);
  const elephantWrapRef = useRef<HTMLDivElement | null>(null);
  const googleCalendarUrl = useMemo(() => buildGoogleCalendarUrl(), []);

  // Real-time countdown ticking every second
  useEffect(() => {
    const tick = () => setCountdown(computeCountdown(targetMs));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  // Subtle parallax drift on closing elephant artwork
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        if (!elephantWrapRef.current || !elephantImgRef.current) return;
        const rect = elephantWrapRef.current.getBoundingClientRect();
        const vh = window.innerHeight || 700;
        const p = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
        const y = 8 - p * 14;
        elephantImgRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(1.03)`;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Show gentle fallback hint if map iframe doesn't finish loading quickly
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (!mapLoaded) setMapFallback(true);
    }, 9000);
    return () => window.clearTimeout(t);
  }, [mapLoaded]);

  // Close event multi-select and calendar menu on outside click or Escape
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node)) {
        setCalendarOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setCalendarOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const toggleEvent = (id: string) => {
    setSelectedEvents((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const trimmedName = guestName.trim().replace(/\s+/g, ' ');
  const parsedCount = Number(guestCount);
  const validationErrors: string[] = [];
  if (trimmedName.length < 2) validationErrors.push('Please enter your full name.');
  if (selectedEvents.length === 0) validationErrors.push('Select at least one event.');
  if (!(parsedCount >= 1 && parsedCount <= INVITATION_CONFIG.rsvp.maxGuests)) {
    validationErrors.push('Choose the number of people attending.');
  }
  const isValid = validationErrors.length === 0;

  const eventTitles = INVITATION_CONFIG.events
    .filter((ev) => selectedEvents.includes(ev.id))
    .map((ev) => ev.title);

  const rsvpMessage = `${INVITATION_CONFIG.rsvp.messageIntro}\nName: ${trimmedName}\nEvent(s): ${eventTitles.join(', ')}\nNumber of people: ${parsedCount}`;
  const whatsappHref = isValid
    ? `https://wa.me/${INVITATION_CONFIG.rsvp.whatsappNumber}?text=${encodeURIComponent(rsvpMessage)}`
    : undefined;

  const handleCopyAddress = async () => {
    const ok = await copyToClipboard(
      `${INVITATION_CONFIG.venue.name}, ${INVITATION_CONFIG.venue.address}`
    );
    if (ok) {
      setAddressCopied(true);
      window.setTimeout(() => setAddressCopied(false), 1800);
    }
  };

  const handleCopyRsvp = async () => {
    setTouched(true);
    if (!isValid) {
      setRsvpStatus(validationErrors[0]);
      return;
    }
    const ok = await copyToClipboard(rsvpMessage);
    setRsvpStatus(
      ok
        ? 'RSVP message copied. Paste it to the hosts on WhatsApp or SMS.'
        : 'Could not copy automatically. Please send your RSVP to 9930964404.'
    );
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: INVITATION_CONFIG.share.title,
          text: INVITATION_CONFIG.share.text,
          url,
        });
        return;
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
      }
    }
    const ok = await copyToClipboard(url);
    if (ok) {
      setShareLabel('Link copied');
      window.setTimeout(() => setShareLabel('Share invitation'), 1800);
    }
  };

  return (
    <section className="section-location-countdown">
      <div className="content-group-location">
        {/* VENUE & MAP */}
        <div className="map-section" id="venue">
          <h2 className="type-venue-heading rv" data-reveal>
            {INVITATION_CONFIG.venue.heading}
          </h2>
          <div className="venue-widget">
            <div className="map-panel rv" data-reveal>
              <iframe
                title={`Map of ${INVITATION_CONFIG.venue.name}`}
                src={INVITATION_CONFIG.venue.mapEmbedUrl}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                onLoad={() => {
                  setMapLoaded(true);
                  setMapFallback(false);
                }}
              />
              {mapFallback && (
                <p className="map-fallback">
                  Map preview unavailable right now. Use “Open in Google Maps” below.
                </p>
              )}
            </div>

            <div className="address-panel rv" data-reveal>
              <div className="venue-title">{INVITATION_CONFIG.venue.name}</div>
              <div className="venue-address">{INVITATION_CONFIG.venue.address}</div>
              <div className="map-actions">
                <a
                  href={INVITATION_CONFIG.venue.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="map-google"
                >
                  <Navigation size={15} strokeWidth={2.2} aria-hidden="true" />
                  <span>Get Directions</span>
                </a>
                <button type="button" className="copy-address" onClick={handleCopyAddress}>
                  {addressCopied ? 'Copied' : 'Copy address'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RSVP FORM */}
        <div className="rsvp-section" id="rsvp">
          <div className="w-full rv" data-reveal>
            <RsvpBorderOrnament />
          </div>

          <form
            className="rsvp-form-card rv"
            data-reveal
            onFocus={() => onFormFocusChange(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                onFormFocusChange(false);
              }
            }}
            onSubmit={(e) => {
              e.preventDefault();
              setTouched(true);
              if (!isValid) {
                setRsvpStatus(validationErrors[0]);
              }
            }}
          >
            <div className="rsvp-title">
              <span>{INVITATION_CONFIG.rsvp.heading}</span>
              <GoldDivider width={150} />
            </div>

            <label className="sr-only" htmlFor="rsvp-name">
              Full name
            </label>
            <input
              id="rsvp-name"
              type="text"
              className="rsvp-input"
              placeholder="Full Name"
              name="guest"
              autoComplete="name"
              maxLength={120}
              value={guestName}
              aria-invalid={touched && trimmedName.length < 2}
              onChange={(e) => {
                setGuestName(e.target.value);
                if (touched) setRsvpStatus('');
              }}
              required
            />

            <div className="rsvp-row">
              <div ref={dropdownRef} className="rsvp-events">
                <button
                  type="button"
                  id="event-toggle"
                  className={`rsvp-input rsvp-select${selectedEvents.length > 0 ? ' filled' : ''}${menuOpen ? ' open' : ''}`}
                  aria-expanded={menuOpen}
                  aria-controls="event-options"
                  onClick={() => setMenuOpen((prev) => !prev)}
                >
                  <span>
                    {selectedEvents.length > 0
                      ? `${selectedEvents.length} selected`
                      : 'Select Event'}
                  </span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M6 9l6 6 6-6"
                      stroke="#6e3704"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {menuOpen && (
                  <div id="event-options" className="event-options-menu" role="group" aria-label="Select wedding events">
                    {INVITATION_CONFIG.events.map((ev) => (
                      <label key={ev.id}>
                        <input
                          type="checkbox"
                          checked={selectedEvents.includes(ev.id)}
                          onChange={() => {
                            toggleEvent(ev.id);
                            if (touched) setRsvpStatus('');
                          }}
                        />
                        <span>
                          {ev.title} ({ev.timeLabel})
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="rsvp-people">
                <label className="sr-only" htmlFor="rsvp-people">
                  Number of people
                </label>
                <select
                  id="rsvp-people"
                  className={`rsvp-input${guestCount ? ' filled' : ''}`}
                  value={guestCount}
                  onChange={(e) => {
                    setGuestCount(e.target.value);
                    if (touched) setRsvpStatus('');
                  }}
                  required
                >
                  <option value="">Guests</option>
                  {Array.from({ length: INVITATION_CONFIG.rsvp.maxGuests }, (_, i) => i + 1).map(
                    (num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            {rsvpStatus && (
              <p className="rsvp-status" role="status" aria-live="polite">
                {rsvpStatus}
              </p>
            )}

            <a
              href={whatsappHref || '#rsvp'}
              target={isValid ? '_blank' : undefined}
              rel={isValid ? 'noopener noreferrer' : undefined}
              className="rsvp-send whatsapp"
              aria-disabled={!isValid}
              onClick={(e) => {
                setTouched(true);
                if (!isValid) {
                  e.preventDefault();
                  setRsvpStatus(validationErrors[0]);
                  return;
                }
                setRsvpStatus(
                  `WhatsApp opened for ${INVITATION_CONFIG.rsvp.displayPhone}. Send your message there to complete your RSVP.`
                );
              }}
            >
              Send via WhatsApp
            </a>

            <button
              type="button"
              className="rsvp-send copy"
              aria-disabled={!isValid}
              onClick={handleCopyRsvp}
            >
              Copy RSVP message
            </button>

            <p className="rsvp-note">
              RSVP on WhatsApp: {INVITATION_CONFIG.rsvp.displayPhone}. Sending or copying prepares
              your reply; it reaches the hosts once you send it.
            </p>
          </form>

          <div className="share-row rv" data-reveal>
            <button type="button" className="share-invitation" onClick={handleShare}>
              <span>{shareLabel}</span>
            </button>
          </div>

          <div className="w-full rv" data-reveal>
            <RsvpBorderOrnament flip />
          </div>
        </div>

        {/* COUNTDOWN, SIGN-OFF & ELEPHANT LOTUS POND */}
        <div ref={elephantWrapRef} className="elephant-photo" id="countdown">
          <div className="elephant-art-wrap" aria-hidden="true">
            <img
              ref={elephantImgRef}
              src={RESPONSIVE_IMAGES.elephantLotusClosing.src}
              srcSet={RESPONSIVE_IMAGES.elephantLotusClosing.srcSet}
              sizes="(max-width: 480px) 100vw, 430px"
              width={RESPONSIVE_IMAGES.elephantLotusClosing.width}
              height={RESPONSIVE_IMAGES.elephantLotusClosing.height}
              loading="lazy"
              decoding="async"
              alt=""
              className="elephant-art-img"
              referrerPolicy="no-referrer"
            />
            <div className="elephant-sky-fade" />
          </div>

          <h2 className="timer-heading rv" data-reveal>
            {countdown.elapsed
              ? INVITATION_CONFIG.countdown.afterStartHeading
              : INVITATION_CONFIG.countdown.heading}
          </h2>

          <p className="timer-date rv" data-reveal>
            {INVITATION_CONFIG.countdown.displayDate}
          </p>

          <div className="relative z-[3] my-0.5 rv" data-reveal>
            <GoldDivider width={196} />
          </div>

          <div className="countdown-timer rv" data-reveal role="timer" aria-label="Wedding countdown timer">
            <div className="countdown-tile">
              <span className="timer-value">{countdown.days}</span>
              <span className="timer-unit">Days</span>
            </div>
            <div className="countdown-tile">
              <span className="timer-value">{countdown.hours}</span>
              <span className="timer-unit">Hours</span>
            </div>
            <div className="countdown-tile">
              <span className="timer-value">{countdown.minutes}</span>
              <span className="timer-unit">Minutes</span>
            </div>
            <div className="countdown-tile">
              <span className="timer-value">{countdown.seconds}</span>
              <span className="timer-unit">Seconds</span>
            </div>
          </div>

          <div ref={calendarRef} className="calendar-wrap rv" data-reveal>
            <button
              type="button"
              className={`calendar-btn${calendarOpen ? ' is-open' : ''}`}
              aria-expanded={calendarOpen}
              aria-controls="calendar-options"
              onClick={() => {
                setCalendarOpen((prev) => !prev);
                setCalendarStatus('');
              }}
            >
              <CalendarPlus size={16} strokeWidth={2.1} aria-hidden="true" />
              <span>Add to Calendar</span>
              <ChevronDown
                size={15}
                strokeWidth={2.2}
                className="calendar-chevron"
                aria-hidden="true"
              />
            </button>

            {calendarOpen && (
              <div
                id="calendar-options"
                className="calendar-menu"
                role="menu"
                aria-label="Choose calendar option"
              >
                <a
                  href={googleCalendarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  className="calendar-option"
                  onClick={() => {
                    setCalendarOpen(false);
                    setCalendarStatus('Opened Google Calendar for 25–26 April 2027.');
                  }}
                >
                  <ExternalLink size={15} strokeWidth={2} aria-hidden="true" />
                  <span>Google Calendar</span>
                </a>
                <button
                  type="button"
                  role="menuitem"
                  className="calendar-option"
                  onClick={() => {
                    downloadWeddingIcs();
                    setCalendarOpen(false);
                    setCalendarStatus('Calendar file downloaded (.ics).');
                  }}
                >
                  <Download size={15} strokeWidth={2} aria-hidden="true" />
                  <span>Download .ICS File</span>
                </button>
              </div>
            )}

            {calendarStatus && (
              <p className="calendar-status" role="status" aria-live="polite">
                {calendarStatus}
              </p>
            )}
          </div>

          <div className="closing" id="closing">
            <div className="mb-2 rv" data-reveal>
              <GoldDivider width={150} />
            </div>
            <p className="closing-line rv" data-reveal>
              {INVITATION_CONFIG.closing.line}
            </p>
            <p className="closing-names rv" data-reveal>
              {INVITATION_CONFIG.closing.names}
            </p>
            <p className="closing-note rv" data-reveal>
              {INVITATION_CONFIG.closing.note}
            </p>
          </div>

          <footer className="credit-bar">
            <button type="button" className="replay-link" onClick={onReplayEntrance}>
              Replay Temple Entrance
            </button>
          </footer>
        </div>
      </div>
    </section>
  );
}
