import React, { useEffect, useState } from 'react';
import type {
  EventKey,
  InvitationConfig,
  InvitationMode,
  StoryChapter,
  WeddingEventConfig,
} from '../types/invitation';
import {
  formatDateParts,
  getGoogleMapsEmbedUrl,
  getGoogleMapsUrl,
  stripPhoneDigits,
  triggerAddToCalendar,
} from '../utils/pianoSynth';
import {
  BotanicalSprig,
  DriftingPetals,
  NearPartingClouds,
  SkyBackdrop,
  StoryFoliage,
} from './BotanicalArt';
import { CountdownReels } from './CountdownReels';
import type { OpenerPhase } from './EnvelopeOpener';

const MapPinSvg: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#E8C9A6]" aria-hidden="true">
    <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" fill="currentColor" />
    <circle cx="12" cy="10" r="2.6" fill="#FBF6EC" />
  </svg>
);

const ResilientImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fallbackTitle?: string;
}> = ({ src, alt, className = '', loading = 'lazy', fallbackTitle }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-[#EDE3D2] via-[#E5D7C2] to-[#D6C3A8] p-6 text-center ${className}`}
      >
        <div className="max-w-xs border border-[var(--rule)] bg-[var(--paper-2)]/80 px-5 py-4">
          <p className="caps-tracked tiny-label text-[var(--ink-soft)]">Editorial Portrait</p>
          {fallbackTitle && (
            <p className="mt-1 font-serif-editorial text-xl italic text-[var(--ink)]">{fallbackTitle}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      key={src}
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

const SectionHeading: React.FC<{
  index: string;
  kicker: string;
  title: string;
}> = ({ index, kicker, title }) => (
  <div className="mb-10 sm:mb-14 text-center" data-reveal>
    <p className="mb-3.5 flex items-center justify-center gap-3.5 text-[15px] italic text-[var(--accent)]">
      <span className="h-px w-9 bg-[var(--rule)]" aria-hidden="true" />
      <span>{index}</span>
      <span className="h-px w-9 bg-[var(--rule)]" aria-hidden="true" />
    </p>
    <p className="caps-tracked tiny-label text-[var(--ink-soft)]">{kicker}</p>
    <h3
      className="mt-2.5 font-serif-editorial text-[clamp(36px,6vw,62px)] font-light italic leading-[1.12] tracking-[0.01em]"
      style={{ textWrap: 'balance' }}
    >
      {title}
    </h3>
  </div>
);

export const InvitationTopbar: React.FC<{
  mode: InvitationMode;
  activeEvent: EventKey;
  events: Record<EventKey, WeddingEventConfig>;
  groom: string;
  bride: string;
  isOpen: boolean;
  audioPlaying: boolean;
  audioReady: boolean;
  drawerDocked?: boolean;
  onSelectEvent: (key: EventKey) => void;
  onToggleAudio: () => void;
}> = ({
  mode,
  activeEvent,
  events,
  groom,
  bride,
  isOpen,
  audioPlaying,
  audioReady,
  drawerDocked = false,
  onSelectEvent,
  onToggleAudio,
}) => {
  const gInit = (groom.trim()[0] || 'A').toUpperCase();
  const bInit = bride.trim() ? bride.trim()[0].toUpperCase() : '';

  return (
    <nav
      aria-label="Event navigation"
      className={`fixed inset-x-0 top-0 z-50 flex items-center justify-center px-4 pt-[calc(env(safe-area-inset-top)+14px)] pointer-events-none transition-all duration-700 ${
        drawerDocked ? 'lg:left-[420px]' : ''
      } ${isOpen ? 'opacity-100 translate-y-0 delay-[1200ms]' : 'opacity-0 -translate-y-3'}`}
    >
      {mode === 'both' ? (
        <div
          role="tablist"
          aria-label="Wedding events"
          className="glass-pill pointer-events-auto flex max-w-[calc(100vw-24px)] gap-1 rounded-full p-1"
        >
          {(['barat', 'walima'] as EventKey[]).map((key) => {
            const ev = events[key];
            const parts = formatDateParts(ev.start);
            const selected = activeEvent === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSelectEvent(key)}
                className={`flex h-10 sm:h-[42px] min-w-0 items-center gap-1.5 sm:gap-2.5 rounded-full px-2.5 sm:px-4.5 transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${
                  selected
                    ? 'bg-[var(--ink)] text-[var(--paper)]'
                    : 'text-[var(--ink)] hover:bg-black/5'
                }`}
              >
                <span className="truncate font-sans-label text-[10px] sm:text-[13px] font-medium uppercase tracking-[0.08em] sm:tracking-[0.22em]">
                  {ev.label}
                  <em className="hidden sm:inline not-italic opacity-60 ml-1.5 tracking-[0.12em]">
                    {parts.day}.{parts.shortMonth}
                  </em>
                </span>
                {ev.urdu && (
                  <span className="shrink-0 text-[12px] sm:text-[14px] leading-none" lang="ur">
                    {ev.urdu}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="glass-pill pointer-events-auto rounded-full px-6 py-1.5 font-name-display text-[26px] leading-[1.35]">
          {gInit}
          {bInit && (
            <>
              <small className="text-[0.8em]">&amp;</small>
              {bInit}
            </>
          )}
        </div>
      )}

      {audioReady && (
        <button
          type="button"
          onClick={onToggleAudio}
          aria-label={audioPlaying ? 'Pause background music' : 'Play background music'}
          aria-pressed={audioPlaying}
          className={`glass-pill music-eq pointer-events-auto fixed sm:absolute right-3.5 sm:right-4 bottom-[calc(env(safe-area-inset-bottom)+16px)] sm:bottom-auto sm:top-[calc(env(safe-area-inset-top)+14px)] flex h-11 w-11 items-center justify-center gap-[3px] rounded-full cursor-pointer transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${
            audioPlaying ? 'is-playing' : ''
          }`}
        >
          <span />
          <span />
          <span />
          <span />
        </button>
      )}
    </nav>
  );
};

export const HeroSection: React.FC<{
  mode: InvitationMode;
  activeEvent: EventKey;
  events: Record<EventKey, WeddingEventConfig>;
  groom: string;
  bride: string;
  openerPhase: OpenerPhase;
  scrollY: number;
  paperVeil: number;
}> = ({ mode, activeEvent, events, groom, bride, openerPhase, scrollY, paperVeil }) => {
  const visibleEvents: EventKey[] = mode === 'both' ? ['barat', 'walima'] : [mode];
  const current = events[activeEvent];
  const hasHeroPhoto = Boolean(current.heroImage && current.heroImage.trim().length > 0);
  const currentParts = formatDateParts(current.start);

  let envClass = '';
  if (openerPhase === 'locked' || openerPhase === 'opening' || openerPhase === 'flap') {
    envClass = 'env-hero-tucked';
  } else if (openerPhase === 'rise') {
    envClass = 'env-hero-tucked env-hero-rise';
  } else if (openerPhase === 'grow') {
    envClass = 'env-hero-tucked env-hero-grow';
  }

  const isOpen = openerPhase === 'open' || openerPhase === 'grow' || openerPhase === 'rise';

  const currentGroom = (current.groom !== undefined ? current.groom : groom).trim();
  const currentBride = (current.bride !== undefined ? current.bride : bride).trim();

  return (
    <header
      id="hero"
      className={`hero-section ${envClass} ${isOpen ? 'invitation-open' : ''}`}
    >
      {hasHeroPhoto ? (
        <>
          {visibleEvents.map((key) => {
            const ev = events[key];
            if (!ev.heroImage) return null;
            const evGroom = (ev.groom !== undefined ? ev.groom : groom).trim();
            const evBride = (ev.bride !== undefined ? ev.bride : bride).trim();
            const isActive = activeEvent === key;
            return (
              <div
                key={key}
                className={`absolute inset-x-0 -top-[4%] bottom-0 transition-opacity duration-[1400ms] ease-out ${
                  isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                style={{
                  transform: `translate3d(0, ${(scrollY * 0.3).toFixed(1)}px, 0)`,
                }}
              >
                <ResilientImage
                  src={ev.heroImage}
                  alt={ev.heroAlt}
                  loading="eager"
                  fallbackTitle={evBride ? `${evGroom} & ${evBride}` : evGroom}
                  className={`hero-img ${
                    key === 'barat'
                      ? 'object-[90%_22%] sm:object-[88%_22%] lg:object-[82%_22%]'
                      : 'object-[36%_50%]'
                  }`}
                />
              </div>
            );
          })}

          <div
            className={`pointer-events-none absolute inset-0 ${
              activeEvent === 'barat' ? 'hero-shade-barat' : 'hero-shade-walima'
            }`}
          />
          <div
            className="pointer-events-none absolute inset-0 bg-[var(--paper)]"
            style={{ opacity: paperVeil * 0.85 }}
          />

          <div
            className={`hero-text-shadow absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+72px)] sm:bottom-[calc(env(safe-area-inset-bottom)+64px)] px-4 sm:px-5 text-center transition-opacity duration-[1400ms] ${
              isOpen ? 'opacity-100 delay-[900ms]' : 'opacity-0'
            } ${activeEvent === 'barat' ? 'hero-text-barat' : 'hero-text-walima'}`}
            style={{
              transform: `translate3d(0, ${(scrollY * 0.12).toFixed(1)}px, 0)`,
            }}
          >
            <p
              className={`inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[#FFFDF8] ${
                current.heroSubtitle
                  ? ''
                  : 'caps-tracked tiny-label text-[11px] sm:text-[13px] md:text-[14px] font-medium tracking-[0.2em] sm:tracking-[0.26em]'
              }`}
            >
              <span
                className={
                  current.heroSubtitle
                    ? 'block font-sans-label font-medium normal-case text-[13.5px] sm:text-[15.5px] md:text-[16.5px] leading-[1.55] tracking-[0.04em] text-[#FFF9EE] [text-shadow:0_1px_2px_rgba(0,0,0,0.95),0_2px_10px_rgba(0,0,0,0.85),0_4px_22px_rgba(0,0,0,0.68)]'
                    : ''
                }
              >
                {current.heroHost && (
                  <strong className="mb-1 block font-bold tracking-[0.03em] text-[#FFFFFF] text-[16px] sm:text-[19px] md:text-[21px]">
                    {current.heroHost}
                  </strong>
                )}
                {current.heroSubtitle || `You are invited to the ${current.label}`}
              </span>
              {current.urdu && (
                <span lang="ur" className="pt-1.5 text-[15px] tracking-normal text-[#FBF6EC]">
                  {current.urdu}
                </span>
              )}
            </p>
            <h1 className="hero-names-stacked mt-2.5 sm:mt-3 flex max-w-full flex-col items-center text-center font-name-display text-[clamp(34px,8.4vw,64px)] leading-[1.12] px-1">
              <span className="max-w-full break-words font-bold tracking-[0.015em] text-[#FFFFFF] [text-shadow:0_1px_3px_rgba(0,0,0,0.96),0_3px_14px_rgba(0,0,0,0.86),0_6px_28px_rgba(0,0,0,0.68)]">
                {currentGroom}
              </span>
              {currentBride && (
                <>
                  <span className="amp-editorial my-0.5 block !text-[0.68em] leading-none" aria-hidden="true">
                    &amp;
                  </span>
                  <span className="sr-only">&amp;</span>
                  <span className="max-w-full break-words">{currentBride}</span>
                </>
              )}
            </h1>
          </div>

          <a
            href="#event-root"
            aria-label="Scroll down to event details"
            className="absolute bottom-2 left-1/2 h-[22px] w-px -translate-x-1/2 overflow-hidden bg-[#FBF6EC]/30"
          >
            <span className="scroll-cue-bar absolute left-0 -top-1/2 h-1/2 w-px bg-[#FBF6EC]" />
          </a>
        </>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#EDE4D4] via-[#F7F1E6] to-[var(--paper)]"
          >
            <BotanicalSprig
              positionClass="left-[-18px] top-[14%] w-[140px] sm:w-[clamp(170px,22vw,300px)] opacity-75"
              seed={7}
              blooms={2}
            />
            <BotanicalSprig
              positionClass="right-[-18px] bottom-[10%] -scale-x-100 w-[140px] sm:w-[clamp(170px,22vw,300px)] opacity-75"
              seed={17}
              blooms={3}
            />
            <DriftingPetals count={5} />
          </div>

          <div
            className={`relative z-[1] flex h-full w-full flex-col items-center justify-center px-4 sm:px-6 pt-20 pb-24 sm:py-24 text-center transition-opacity duration-[1400ms] ${
              isOpen ? 'opacity-100 delay-[700ms]' : 'opacity-0'
            }`}
            style={{
              transform: `translate3d(0, ${(scrollY * 0.1).toFixed(1)}px, 0)`,
            }}
          >
            <div className="mx-auto w-full max-w-[780px] border-y border-[var(--rule)] px-3 py-9 sm:px-12 sm:py-16">
              <p
                className={`inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 ${
                  current.heroSubtitle
                    ? 'mx-auto max-w-[680px] text-[#1D4B43]'
                    : 'caps-tracked tiny-label text-[11px] sm:text-[12px] md:text-[13px] font-medium tracking-[0.22em] sm:tracking-[0.28em] text-[var(--accent)]'
                }`}
              >
                <span
                  className={
                    current.heroSubtitle
                      ? 'block font-serif-editorial italic font-medium normal-case text-[17px] sm:text-[20px] md:text-[22px] leading-[1.45] tracking-[0.015em] text-[#1D4B43]'
                      : ''
                  }
                >
                  {current.heroHost && (
                    <strong className="mb-1 block font-bold tracking-[0.02em] text-[#143B34] text-[19px] sm:text-[23px] md:text-[25px]">
                      {current.heroHost}
                    </strong>
                  )}
                  {current.heroSubtitle || `You are invited to the ${current.label}`}
                </span>
                {current.urdu && (
                  <span lang="ur" className="pt-1 text-[15px] tracking-normal text-[var(--ink)]">
                    {current.urdu}
                  </span>
                )}
              </p>
              <h1 className="hero-names-stacked mt-4 flex max-w-full flex-col items-center text-center font-name-display text-[clamp(26px,6.8vw,64px)] leading-[1.18] px-2 text-[var(--ink)]">
                <span className="max-w-full break-words">{currentGroom}</span>
                {currentBride && (
                  <>
                    <span className="amp-editorial my-0.5 block !text-[0.68em] leading-none" aria-hidden="true">
                      &amp;
                    </span>
                    <span className="sr-only">&amp;</span>
                    <span className="max-w-full break-words">{currentBride}</span>
                  </>
                )}
              </h1>
              <div className="mx-auto mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[15px] sm:text-[17px] italic text-[var(--ink-soft)]">
                <span>
                  {current.weekday}, {currentParts.day} {currentParts.month} {currentParts.year}
                </span>
                <span aria-hidden="true" className="text-[var(--rule)]">
                  ·
                </span>
                <span>{current.venue}</span>
              </div>
            </div>
          </div>

          <a
            href="#event-root"
            aria-label="Scroll down to event details"
            className="absolute bottom-3 left-1/2 h-[22px] w-px -translate-x-1/2 overflow-hidden bg-[var(--ink)]/20"
          >
            <span className="scroll-cue-bar absolute left-0 -top-1/2 h-1/2 w-px bg-[var(--ink)]/70" />
          </a>
        </>
      )}
    </header>
  );
};

export const DaySection: React.FC<{
  event: WeddingEventConfig;
  eventKey: EventKey;
  groom: string;
  bride: string;
  cloudProgress: number;
  reduceMotion: boolean;
}> = ({ event, eventKey, groom, bride, cloudProgress, reduceMotion }) => {
  const parts = formatDateParts(event.start);

  return (
    <section
      className="relative isolate overflow-hidden px-4 sm:px-6 pt-8 sm:pt-10"
      style={{ '--c': cloudProgress.toFixed(3) } as React.CSSProperties}
    >
      {/* Sky & botanical backdrop */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <SkyBackdrop />
        <BotanicalSprig
          positionClass="left-[-10px] bottom-0 w-[150px] sm:w-[clamp(180px,26vw,360px)]"
          seed={3}
          blooms={2}
        />
        <BotanicalSprig
          positionClass="right-[-10px] bottom-0 -scale-x-100 w-[150px] sm:w-[clamp(180px,26vw,360px)]"
          seed={11}
          blooms={3}
        />
        <DriftingPetals count={7} />
      </div>

      <NearPartingClouds />

      <div className="relative z-[1] mx-auto max-w-[1060px] pt-[230px] sm:pt-[380px] md:pt-[470px]">
        <SectionHeading index="01" kicker="Save the date" title={`The ${event.label}`} />

        <div className="mx-auto max-w-[860px] pb-14 sm:pb-12 text-center" data-reveal>
          <p
            className="mx-auto max-w-[640px] font-serif-editorial text-[clamp(20px,3vw,28px)] font-light italic leading-[1.5] text-[var(--ink-soft)]"
            style={{ textWrap: 'balance' }}
          >
            {event.dayIntroText ? (
              (() => {
                const host = event.heroHost?.trim();
                const renderWithLabel = (segment: string, keyPrefix: string) => {
                  const lblIdx = segment.indexOf(event.label);
                  if (lblIdx === -1) return segment;
                  return (
                    <React.Fragment key={keyPrefix}>
                      {segment.slice(0, lblIdx)}
                      <em className="not-italic font-medium text-[var(--ink)]">{event.label}</em>
                      {segment.slice(lblIdx + event.label.length)}
                    </React.Fragment>
                  );
                };
                if (!host) return renderWithLabel(event.dayIntroText, 'full');
                const hostIdx = event.dayIntroText.indexOf(host);
                if (hostIdx === -1) return renderWithLabel(event.dayIntroText, 'full');
                const beforeHost = event.dayIntroText.slice(0, hostIdx);
                const afterHost = event.dayIntroText.slice(hostIdx + host.length);
                return (
                  <>
                    {renderWithLabel(beforeHost, 'before')}
                    <strong className="font-bold text-[var(--ink)]">{host}</strong>
                    {renderWithLabel(afterHost, 'after')}
                  </>
                );
              })()
            ) : (
              <>
                {bride.trim() ? 'Together with their families, ' : 'Together with his family, '}
                {event.dayIntroNames
                  ? event.dayIntroNames
                  : bride.trim()
                    ? `${groom} & ${bride}`
                    : groom}{' '}
                {event.inviteLine}{' '}
                <em className="not-italic font-medium text-[var(--ink)]">{event.label}</em>
              </>
            )}
          </p>

          {/* Editorial Big Date Lockup */}
          <div className="my-12 sm:my-14 mb-1.5 flex items-center justify-center gap-[clamp(14px,3vw,32px)]">
            <span className="font-serif-editorial text-[clamp(84px,18vw,196px)] font-light leading-[0.82] tracking-[-0.02em] tabular-nums">
              {parts.day}
            </span>
            <div className="flex flex-col items-start gap-1.5 border-l border-[var(--rule)] pl-[clamp(14px,3vw,32px)] text-left">
              <b className="font-serif-editorial text-[clamp(26px,4.6vw,46px)] font-normal leading-none">
                {parts.month}
              </b>
              <i className="font-serif-editorial text-[clamp(20px,3vw,30px)] leading-none text-[var(--ink-soft)] tabular-nums">
                {parts.year}
              </i>
            </div>
          </div>

          <p className="mt-7 font-sans-label text-[13px] font-normal uppercase tracking-[0.3em] text-[var(--ink-soft)]">
            {event.weekday}
          </p>

          <p
            className={`mt-2 text-[clamp(22px,2.8vw,27px)] text-[var(--ink)] ${
              event.after ? '' : 'mb-16'
            }`}
          >
            {eventKey === 'barat' ? 'Ceremony begins at ' : 'From '}
            <b className="font-semibold">{event.time}</b>
          </p>

          {event.after && (
            <p className="mt-0.5 mb-16 text-[20px] italic text-[var(--ink-soft)]">{event.after}</p>
          )}

          <CountdownReels targetIso={event.start} reduceMotion={reduceMotion} />
        </div>
      </div>
    </section>
  );
};

export const VenueSection: React.FC<{
  event: WeddingEventConfig;
  eventKey: EventKey;
  groom: string;
  bride: string;
}> = ({ event, eventKey, groom, bride }) => {
  const mapsUrl = getGoogleMapsUrl(event);
  const embedUrl = getGoogleMapsEmbedUrl(event);

  return (
    <section id="venue-section" className="mx-auto max-w-[1060px] px-4 sm:px-6 pt-20 sm:pt-28 md:pt-32">
      <SectionHeading index="02" kicker="The venue" title="Find your way to us" />

      <div className="venue-grid" data-reveal>
        <div className="venue-details min-w-0">
          <p className="caps-tracked tiny-label text-[var(--ink-soft)]">{event.label} venue</p>
          <p className="mt-2.5 font-serif-editorial text-[clamp(30px,4.6vw,46px)] font-normal leading-[1.15] break-words">
            {event.venue}
          </p>
          <p className="mt-1 text-[18px] sm:text-[20px] italic text-[var(--ink-soft)] break-words">
            {event.address}
          </p>

          <div className="venue-actions mt-7 flex flex-wrap gap-2.5">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] max-w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 py-3 font-sans-label text-[11px] sm:text-[11.5px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[var(--paper)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
            >
              <MapPinSvg />
              <span>Open in Google Maps</span>
            </a>
            <button
              type="button"
              onClick={() => triggerAddToCalendar(eventKey, event, groom, bride)}
              className="inline-flex min-h-[44px] max-w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--ink)] px-5 py-3 font-sans-label text-[11px] sm:text-[11.5px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[var(--ink)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
            >
              Add to calendar
            </button>
          </div>
        </div>

        <div className="relative min-w-0">
          <BotanicalSprig
            positionClass="right-[-14px] top-[-40px] sm:right-[-40px] sm:top-[-70px] -scale-100 z-[2] w-[140px] sm:w-[clamp(160px,20vw,260px)]"
            seed={21}
            blooms={2}
          />
          <div className="arch-frame relative min-h-[300px] sm:min-h-[400px] md:min-h-[420px] overflow-hidden bg-[#EAE2D3]">
            <iframe
              key={embedUrl}
              title={`Map to ${event.venue}`}
              referrerPolicy="no-referrer-when-downgrade"
              src={embedUrl}
              className="map-sepia absolute inset-0 h-full w-full border-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export const ProgrammeSection: React.FC<{ event: WeddingEventConfig }> = ({ event }) => {
  // Programmatically gated to appear when an event has 3 or more timeline items
  if (event.timeline.length < 3) return null;

  return (
    <section className="mx-auto max-w-[1060px] px-4 sm:px-6 pt-20 sm:pt-28 md:pt-32">
      <SectionHeading index="03" kicker="The programme" title="How the day unfolds" />

      <ol className="relative mx-auto max-w-[560px] list-none p-0">
        <div
          aria-hidden="true"
          className="programme-axis absolute w-px bg-[var(--rule)]"
        />
        {event.timeline.map((item, idx) => (
          <li
            key={`${item.time}-${idx}`}
            data-reveal
            className="programme-item"
          >
            <span className="programme-time caps-tracked font-sans-label text-[11.5px] sm:text-[13px] tracking-[0.12em] sm:tracking-[0.14em] tabular-nums text-[var(--ink-soft)]">
              {item.time}
            </span>
            <span
              aria-hidden="true"
              className="programme-dot h-[11px] w-[11px] rounded-full bg-[var(--paper)]"
              style={{ boxShadow: '0 0 0 1px var(--accent), 0 0 0 4px var(--paper)' }}
            />
            <div className="programme-content min-w-0">
              <b className="block font-serif-editorial text-[22px] sm:text-[27px] font-normal leading-[1.25]">
                {item.title}
              </b>
              {item.note && (
                <span className="block text-[16px] sm:text-[17px] italic text-[var(--ink-soft)]">
                  {item.note}
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

export const StorySection: React.FC<{
  story: StoryChapter[];
  sectionIndex: string;
}> = ({ story, sectionIndex }) => {
  if (!story || story.length === 0) return null;

  return (
    <section id="story" className="mx-auto max-w-[1060px] overflow-x-visible px-4 sm:px-6 pt-20 sm:pt-28 md:pt-32">
      <SectionHeading index={sectionIndex} kicker="Our story" title="A little of us" />

    <div className="flex flex-col gap-16 sm:gap-24 md:gap-[120px]">
      {story.map((chapter, idx) => {
        const flip = idx % 2 === 1;

        if (chapter.fx === 'fade') {
          return (
            <article key={idx} className="moment moment-fade relative grid grid-cols-1" data-reveal>
              <figure className="fx-fade story-bleed-full relative aspect-[4/4.4] md:aspect-[16/8.4] md:max-h-[86vh] overflow-hidden">
                <ResilientImage
                  src={chapter.img}
                  alt={chapter.title}
                  fallbackTitle={chapter.title}
                  className="fx-fade-img h-full w-full object-cover object-[74%_40%] md:object-[72%_40%]"
                />
              </figure>
              <div className="moment-text story-fade-caption relative z-[2] -mt-10 mx-auto text-center md:mt-0 md:text-left md:absolute md:top-1/2 md:-translate-y-1/2 md:max-w-[min(28vw,420px)]">
                <h4 className="font-serif-editorial text-[clamp(36px,4vw,64px)] font-light italic leading-[1.12] mt-2.5 mb-0.5">
                  {chapter.title}
                </h4>
                <p className="font-script-editorial text-[clamp(34px,3.6vw,58px)] leading-[1.3] text-[var(--ink)] pr-1">
                  {chapter.text}
                </p>
                {chapter.closing && (
                  <p className="closing-reveal mt-3 font-serif-editorial text-[20px] italic text-[var(--ink-soft)]">
                    {chapter.closing}
                  </p>
                )}
              </div>
            </article>
          );
        }

        if (chapter.fx === 'nature') {
          return (
            <article
              key={idx}
              className={`moment grid items-center gap-8 md:grid-cols-2 md:gap-[72px] ${
                flip ? 'flip' : ''
              }`}
              data-reveal
            >
              <figure
                className={`fx-nature relative mx-auto aspect-[4/5] w-full max-w-[420px] ${
                  flip ? 'md:order-2' : ''
                }`}
              >
                <ResilientImage
                  src={chapter.img}
                  alt={chapter.title}
                  fallbackTitle={chapter.title}
                  className="fx-nature-img h-full w-full object-cover"
                />
                <StoryFoliage flipped={flip} />
              </figure>
              <div
                className={`moment-text mx-auto max-w-[400px] text-center md:mx-0 ${
                  flip ? 'md:justify-self-end md:text-right' : 'md:text-left'
                }`}
              >
                <p className="caps-tracked tiny-label text-[var(--accent)]">{chapter.label}</p>
                <h4 className="mt-2 mb-3 font-serif-editorial text-[clamp(36px,5vw,48px)] font-light italic leading-[1.12]">
                  {chapter.title}
                </h4>
                <p className="text-[20px] italic text-[var(--ink-soft)]">{chapter.text}</p>
                {chapter.closing && (
                  <p className="closing-reveal mt-3 font-serif-editorial text-[20px] italic text-[var(--ink)]">
                    {chapter.closing}
                  </p>
                )}
              </div>
            </article>
          );
        }

        if (chapter.fx === 'soft') {
          return (
            <article
              key={idx}
              className={`moment grid items-center gap-8 md:grid-cols-2 md:gap-[72px] ${
                flip ? 'flip' : ''
              }`}
              data-reveal
            >
              <figure
                className={`fx-soft aspect-[4/3.6] ${
                  flip
                    ? 'md:order-2 story-bleed-half story-bleed-half-flip'
                    : 'story-bleed-half'
                }`}
              >
                <ResilientImage
                  src={chapter.img}
                  alt={chapter.title}
                  fallbackTitle={chapter.title}
                  className="fx-soft-img h-full w-full object-cover object-[50%_42%]"
                />
              </figure>
              <div
                className={`moment-text mx-auto max-w-[400px] text-center md:mx-0 ${
                  flip ? 'md:justify-self-end md:text-right' : 'md:text-left'
                }`}
              >
                <p className="caps-tracked tiny-label text-[var(--accent)]">{chapter.label}</p>
                <h4 className="mt-2 mb-3 font-serif-editorial text-[clamp(36px,5vw,48px)] font-light italic leading-[1.12]">
                  {chapter.title}
                </h4>
                <p className="text-[20px] italic text-[var(--ink-soft)]">{chapter.text}</p>
                {chapter.closing && (
                  <p className="closing-reveal mt-3 font-serif-editorial text-[21px] italic text-[var(--ink)]">
                    {chapter.closing}
                  </p>
                )}
              </div>
            </article>
          );
        }

        return (
          <article
            key={idx}
            className={`moment grid items-center gap-8 md:grid-cols-2 md:gap-[72px] ${
              flip ? 'flip' : ''
            }`}
            data-reveal
          >
            <figure
              className={`arch-frame mx-auto aspect-[4/5] w-full max-w-[400px] overflow-hidden ${
                flip ? 'md:order-2' : ''
              }`}
            >
              <ResilientImage
                src={chapter.img}
                alt={chapter.title}
                fallbackTitle={chapter.title}
                className="h-full w-full object-cover"
              />
            </figure>
            <div
              className={`moment-text mx-auto max-w-[400px] text-center md:mx-0 ${
                flip ? 'md:justify-self-end md:text-right' : 'md:text-left'
              }`}
            >
              <p className="caps-tracked tiny-label text-[var(--accent)]">{chapter.label}</p>
              <h4 className="mt-2 mb-3 font-serif-editorial text-[clamp(36px,5vw,48px)] font-light italic leading-[1.12]">
                {chapter.title}
              </h4>
              <p className="text-[20px] italic text-[var(--ink-soft)]">{chapter.text}</p>
              {chapter.closing && (
                <p className="closing-reveal mt-3 font-serif-editorial text-[20px] italic text-[var(--ink)]">
                  {chapter.closing}
                </p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  </section>
  );
};

export const FamiliesAndFaqSection: React.FC<{
  config: InvitationConfig;
  activeEvent: EventKey;
  sectionIndex: string;
}> = ({ config, activeEvent, sectionIndex }) => {
  const event = config.events[activeEvent];
  const activeFamilies = event.families ?? config.families;
  const mergedFaq = [...(event.faq || []), ...config.sharedFaq];
  const words = activeFamilies.message.split(/\s+/).filter(Boolean);

  return (
    <section className="mx-auto max-w-[1060px] px-4 sm:px-6 pt-20 sm:pt-28 md:pt-32">
      <SectionHeading index={sectionIndex} kicker="With love" title="From our families" />

      <div
        className="families relative mx-auto max-w-[720px] px-[clamp(8px,4vw,40px)] pt-2 text-center"
        data-reveal
      >
        <BotanicalSprig
          positionClass="hidden md:block left-[-150px] top-[-60px] -scale-y-100 rotate-[8deg] w-[clamp(130px,17vw,230px)]"
          seed={27}
          blooms={2}
        />
        <BotanicalSprig
          positionClass="hidden md:block right-[-150px] top-[-60px] -scale-100 rotate-[8deg] w-[clamp(130px,17vw,230px)]"
          seed={33}
          blooms={3}
        />

        <p className="dua-rtl text-[clamp(26px,5.4vw,36px)] leading-[2]" lang="ar">
          {activeFamilies.duaArabic}
        </p>
        <p className="dua-en mt-1 text-[19px] italic text-[var(--ink-soft)]">
          {activeFamilies.duaEnglish}
        </p>
        <span className="hrule-anim mx-auto my-[18px] block h-px w-16 bg-[var(--ink)] opacity-50" />
        <p className="message text-[clamp(20px,2.6vw,24px)] font-light leading-[1.7]">
          {words.map((word, idx) => (
            <React.Fragment key={`${word}-${idx}`}>
              <span className="word-unit" style={{ '--w': idx } as React.CSSProperties}>
                {word}
              </span>{' '}
            </React.Fragment>
          ))}
        </p>
        <p className="signoff caps-tracked tiny-label mt-6 text-[var(--ink-soft)]">
          — {activeFamilies.signoff}
        </p>
      </div>

      {/* Minimalist Accordion FAQ */}
      <div className="mx-auto mt-14 sm:mt-20 max-w-[680px]" data-reveal>
        {mergedFaq.map((item, idx) => (
          <details
            key={`${item.q}-${idx}`}
            className={`group border-b border-[var(--rule)] ${
              idx === 0 ? 'border-t border-[var(--rule)]' : ''
            }`}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 sm:py-[22px] px-0.5 text-[19px] sm:text-[22px] font-normal select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]">
              <span>{item.q}</span>
              <span className="relative h-3.5 w-3.5 shrink-0" aria-hidden="true">
                <span className="absolute left-0 top-1/2 h-px w-3.5 bg-[var(--ink)]" />
                <span className="absolute left-0 top-1/2 h-px w-3.5 rotate-90 bg-[var(--ink)] transition-transform duration-300 group-open:rotate-0" />
              </span>
            </summary>
            <p className="px-0.5 pb-4 sm:pb-[22px] text-[17px] sm:text-[18px] italic text-[var(--ink-soft)]">{item.a}</p>
          </details>
        ))}

        {event.contact && (
          <details
            className={`group border-b border-[var(--rule)] ${
              mergedFaq.length === 0 ? 'border-t border-[var(--rule)]' : ''
            }`}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 sm:py-[22px] px-0.5 text-[19px] sm:text-[22px] font-normal select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]">
              <span>Whom do I contact on the day?</span>
              <span className="relative h-3.5 w-3.5 shrink-0" aria-hidden="true">
                <span className="absolute left-0 top-1/2 h-px w-3.5 bg-[var(--ink)]" />
                <span className="absolute left-0 top-1/2 h-px w-3.5 rotate-90 bg-[var(--ink)] transition-transform duration-300 group-open:rotate-0" />
              </span>
            </summary>
            <p className="px-0.5 pb-[22px] text-[18px] italic text-[var(--ink-soft)]">
              {event.contact.name} —{' '}
              <a
                href={`tel:+${stripPhoneDigits(event.contact.phone)}`}
                className="border-b border-current text-[var(--accent)] no-underline"
              >
                {event.contact.phone}
              </a>{' '}
              <span className="mx-1 text-[var(--rule)]">·</span>{' '}
              <a
                href={`https://wa.me/${stripPhoneDigits(event.contact.phone)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="border-b border-current text-[var(--accent)] no-underline"
              >
                WhatsApp
              </a>
            </p>
          </details>
        )}
      </div>
    </section>
  );
};

const renderFormattedFooterName = (text: string) => {
  const ampIdx = text.indexOf('&');
  if (ampIdx === -1) return text;
  const before = text.slice(0, ampIdx).trimEnd();
  const after = text.slice(ampIdx + 1).trimStart();
  return (
    <>
      {before}{' '}
      <span className="amp-editorial" aria-hidden="true">
        &amp;
      </span>
      <span className="sr-only">&amp;</span> {after}
    </>
  );
};

export const InvitationFooter: React.FC<{
  config: InvitationConfig;
  activeEvent: EventKey;
  footerPhoto?: string;
  footerPhotoAlt?: string;
  onUpdateFooterName?: (nextFooterName: string) => void;
}> = ({ config, activeEvent, footerPhoto, footerPhotoAlt, onUpdateFooterName }) => {
  const event = config.events[activeEvent];
  const resolvedGroom = (event.groom !== undefined ? event.groom : config.groom).trim();
  const resolvedBride = (event.bride !== undefined ? event.bride : config.bride).trim();
  const resolvedHashtag = event.hashtag ?? config.hashtag;
  const resolvedPhoto = (footerPhoto ?? '').trim();
  const hasPhoto = resolvedPhoto.length > 0;

  const defaultDisplayName = resolvedBride ? `${resolvedGroom} & ${resolvedBride}` : resolvedGroom;
  const rawFooterName = event.footerName ?? config.footerName ?? '';
  const displayName = rawFooterName.trim() || defaultDisplayName;

  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(displayName);

  useEffect(() => {
    if (!editingName) {
      setDraftName(displayName);
    }
  }, [displayName, editingName]);

  const commitDraft = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!onUpdateFooterName) return;
    const trimmed = draftName.trim();
    onUpdateFooterName(trimmed === defaultDisplayName ? '' : trimmed);
    setEditingName(false);
  };

  return (
    <footer
      id="footer"
      className={`relative mt-20 sm:mt-28 md:mt-[140px] overflow-x-clip pt-10 sm:pt-0 text-center ${
        hasPhoto ? '' : 'pb-28 sm:pb-32'
      }`}
    >
      <DriftingPetals count={6} />

      <div className="relative z-[1] px-4 sm:px-5" data-reveal>
        <BotanicalSprig
          positionClass="left-[max(-10px,calc(50%-560px))] -top-[110px] sm:top-10 -rotate-[6deg] w-[120px] sm:w-[clamp(130px,17vw,230px)]"
          seed={41}
          blooms={2}
        />
        <BotanicalSprig
          positionClass="right-[max(-10px,calc(50%-560px))] -top-[110px] sm:top-10 -scale-x-100 -rotate-[6deg] w-[120px] sm:w-[clamp(130px,17vw,230px)]"
          seed={47}
          blooms={3}
        />
        <p className="caps-tracked tiny-label text-[var(--ink-soft)]">with love,</p>

        {editingName && onUpdateFooterName ? (
          <form
            onSubmit={commitDraft}
            className="mx-auto mt-2 flex max-w-xl flex-col items-center gap-3"
          >
            <input
              type="text"
              autoFocus
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setDraftName(displayName);
                  setEditingName(false);
                }
              }}
              aria-label="Edit footer name"
              placeholder={defaultDisplayName}
              className="w-full min-h-[48px] border-b border-[var(--ink)] bg-transparent px-2 py-1 text-center font-name-display text-[clamp(38px,8vw,86px)] leading-[1.25] text-[var(--ink)] focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="submit"
                className="min-h-[40px] cursor-pointer rounded-full bg-[var(--ink)] px-4 py-1.5 font-sans-label text-[11px] uppercase tracking-[0.16em] text-[var(--paper)] hover:opacity-90"
              >
                Save Name
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateFooterName('');
                  setEditingName(false);
                }}
                className="min-h-[40px] cursor-pointer rounded-full border border-[var(--rule)] px-4 py-1.5 font-sans-label text-[11px] uppercase tracking-[0.16em] text-[var(--ink-soft)] hover:text-[var(--ink)]"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraftName(displayName);
                  setEditingName(false);
                }}
                className="min-h-[40px] cursor-pointer rounded-full border border-transparent px-3 py-1.5 font-sans-label text-[11px] uppercase tracking-[0.16em] text-[var(--ink-soft)] hover:text-[var(--ink)]"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <p
            onClick={
              onUpdateFooterName
                ? () => {
                    setDraftName(displayName);
                    setEditingName(true);
                  }
                : undefined
            }
            onKeyDown={
              onUpdateFooterName
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setDraftName(displayName);
                      setEditingName(true);
                    }
                  }
                : undefined
            }
            role={onUpdateFooterName ? 'button' : undefined}
            tabIndex={onUpdateFooterName ? 0 : undefined}
            title={onUpdateFooterName ? 'Click to edit name' : undefined}
            aria-label={
              onUpdateFooterName ? `${displayName} — click to edit footer name` : undefined
            }
            className={`mt-1 max-w-full break-words font-name-display text-[clamp(30px,5.5vw,68px)] leading-[1.25] px-[0.15em] py-[0.06em] ${
              onUpdateFooterName
                ? 'cursor-pointer rounded-xl transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]'
                : ''
            }`}
          >
            {renderFormattedFooterName(displayName)}
          </p>
        )}

        {resolvedHashtag && (
          <p className="mt-2.5 text-[18px] italic text-[var(--ink-soft)]">{resolvedHashtag}</p>
        )}
      </div>

      {hasPhoto && (
        <figure className="-mt-2.5 sm:-mt-10 aspect-[1195/896] sm:aspect-auto sm:h-[min(78vh,760px)] w-full">
          <ResilientImage
            src={resolvedPhoto}
            alt={footerPhotoAlt ?? config.footerPhotoAlt}
            fallbackTitle={defaultDisplayName}
            className="footer-photo-mask h-full w-full object-cover object-[50%_38%] sm:object-[50%_35%]"
          />
        </figure>
      )}
    </footer>
  );
};
