import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GlobalLeafDefs } from './components/BotanicalArt';
import { EnvelopeOpener, type OpenerPhase } from './components/EnvelopeOpener';
import {
  DaySection,
  FamiliesAndFaqSection,
  HeroSection,
  InvitationFooter,
  InvitationTopbar,
  ProgrammeSection,
  StorySection,
  VenueSection,
} from './components/InvitationSections';
import {
  DEFAULT_INVITATION_CONFIG,
  type EventKey,
  type InvitationConfig,
  type InvitationMode,
} from './types/invitation';
import { composeFeltPianoWavUrl } from './utils/pianoSynth';

export interface WeddingInvitationProps {
  config: InvitationConfig;
  mode?: InvitationMode;
  activeEvent?: EventKey;
  onActiveEventChange?: (next: EventKey) => void;
  onUpdateFooterName?: (nextFooterName: string) => void;
  skipEnvelope?: boolean;
  drawerDocked?: boolean;
}

export function WeddingInvitation({
  config,
  mode = 'both',
  activeEvent: controlledEvent,
  onActiveEventChange,
  onUpdateFooterName,
  skipEnvelope = false,
  drawerDocked = false,
}: WeddingInvitationProps) {
  const defaultEvent: EventKey = mode === 'walima' ? 'walima' : 'barat';
  const [internalEvent, setInternalEvent] = useState<EventKey>(defaultEvent);
  const activeEvent: EventKey =
    mode === 'both' ? (controlledEvent ?? internalEvent) : mode;

  const [reduceMotion, setReduceMotion] = useState(false);
  const [openerPhase, setOpenerPhase] = useState<OpenerPhase>(
    skipEnvelope ? 'open' : 'locked',
  );
  const [isSwapping, setIsSwapping] = useState(false);

  const [scrollY, setScrollY] = useState(0);
  const [paperVeil, setPaperVeil] = useState(0);
  const [cloudProgress, setCloudProgress] = useState(0);

  const [audioReady, setAudioReady] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const eventRootRef = useRef<HTMLDivElement | null>(null);
  const dayWrapperRef = useRef<HTMLDivElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const openerTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Prepare felt-piano loop or custom music URL while envelope is visible
  useEffect(() => {
    let cancelled = false;
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.45;
    audio.loop = true;

    const handlePlay = () => {
      setAudioReady(true);
      setAudioPlaying(true);
    };
    const handlePause = () => setAudioPlaying(false);

    audio.addEventListener('playing', handlePlay);
    audio.addEventListener('pause', handlePause);

    if (config.musicUrl && config.musicUrl.trim().length > 0) {
      audio.src = config.musicUrl;
      setAudioReady(true);
    } else {
      const schedule =
        window.requestIdleCallback || ((cb: () => void) => window.setTimeout(cb, 250));
      schedule(() => {
        composeFeltPianoWavUrl()
          .then((url) => {
            if (cancelled) {
              URL.revokeObjectURL(url);
              return;
            }
            if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
            blobUrlRef.current = url;
            if (audioRef.current) {
              audioRef.current.src = url;
              setAudioReady(true);
            }
          })
          .catch(() => {
            // Audio synthesis unavailable in restricted contexts
          });
      });
    }

    return () => {
      cancelled = true;
      audio.removeEventListener('playing', handlePlay);
      audio.removeEventListener('pause', handlePause);
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [config.musicUrl]);

  useEffect(() => {
    return () => {
      openerTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleOpenEnvelope = useCallback(() => {
    if (openerPhase !== 'locked') return;
    audioRef.current?.play().catch(() => {});

    openerTimersRef.current.forEach((id) => window.clearTimeout(id));
    openerTimersRef.current = [];

    if (reduceMotion) {
      setOpenerPhase('opening');
      const t = window.setTimeout(() => setOpenerPhase('open'), 300);
      openerTimersRef.current.push(t);
      return;
    }

    setOpenerPhase('opening');
    const sequence: [OpenerPhase, number][] = [
      ['flap', 450],
      ['rise', 1250],
      ['grow', 1850],
      ['open', 4200],
    ];
    for (const [nextPhase, delay] of sequence) {
      const id = window.setTimeout(() => setOpenerPhase(nextPhase), delay);
      openerTimersRef.current.push(id);
    }
  }, [openerPhase, reduceMotion]);

  const handleToggleAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, []);

  const handleSelectEvent = useCallback(
    (next: EventKey) => {
      if (next === activeEvent) return;
      setIsSwapping(true);
      window.setTimeout(() => {
        if (onActiveEventChange) {
          onActiveEventChange(next);
        } else {
          setInternalEvent(next);
        }
        setIsSwapping(false);

        const rootEl = eventRootRef.current;
        if (rootEl) {
          const top = rootEl.getBoundingClientRect().top + window.scrollY - 70;
          if (window.scrollY > top) {
            window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
          }
        }
      }, 280);
    },
    [activeEvent, onActiveEventChange, reduceMotion],
  );

  // Scroll parallax for Hero & parting Sky clouds
  useEffect(() => {
    const updateScrollMetrics = () => {
      if (reduceMotion) {
        setCloudProgress(1);
        return;
      }
      const vh = window.innerHeight || 800;
      const y = Math.min(window.scrollY, vh * 1.2);
      setScrollY(y);
      setPaperVeil(Math.min(1, window.scrollY / vh));

      const dayEl = dayWrapperRef.current;
      if (dayEl) {
        const top = dayEl.getBoundingClientRect().top;
        const c = Math.min(1, Math.max(0, (vh * 0.6 - top) / (vh * 0.85)));
        setCloudProgress(c);
      }
    };

    updateScrollMetrics();
    if (reduceMotion) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        updateScrollMetrics();
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [reduceMotion, activeEvent, openerPhase]);

  // Intersection observers for reveal sections and animated SVG botanical sprigs
  useEffect(() => {
    const container = shellRef.current;
    if (!container) return;

    const revealTargets = [...container.querySelectorAll<HTMLElement>('[data-reveal]')];
    const sprigTargets = [...container.querySelectorAll<HTMLElement>('[data-sprig]')];

    if (reduceMotion) {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
      sprigTargets.forEach((el) => el.classList.add('grown'));
      return;
    }

    const revealIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -36px 0px' },
    );

    const sprigIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('grown');
            sprigIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 },
    );

    revealTargets.forEach((el) => revealIO.observe(el));
    sprigTargets.forEach((el) => sprigIO.observe(el));

    return () => {
      revealIO.disconnect();
      sprigIO.disconnect();
    };
  }, [activeEvent, mode, config.events[activeEvent].timeline.length, openerPhase, reduceMotion]);

  const currentEvent = config.events[activeEvent];
  const currentGroom = (currentEvent.groom !== undefined ? currentEvent.groom : config.groom).trim();
  const currentBride = (currentEvent.bride !== undefined ? currentEvent.bride : config.bride).trim();
  const activeStory =
    currentEvent.story !== undefined ? currentEvent.story : config.story;
  const hasProgramme = currentEvent.timeline.length >= 3;
  const hasStory = activeStory.length > 0;
  const storyIndex = hasProgramme ? '04' : '03';
  const familiesIndex = `0${3 + (hasProgramme ? 1 : 0) + (hasStory ? 1 : 0)}`;

  const eventSummary = useMemo(() => {
    const keys: EventKey[] = mode === 'both' ? ['barat', 'walima'] : [mode];
    return keys.map((k) => config.events[k].label).join(' & ');
  }, [mode, config.events]);

  const isLocked = openerPhase !== 'open';
  const isNavOpen = openerPhase === 'rise' || openerPhase === 'grow' || openerPhase === 'open';

  return (
    <div
      ref={shellRef}
      data-theme={activeEvent}
      data-name-font={currentEvent.nameFont || config.nameFont || 'cormorant-italic'}
      className={`invitation-shell ${isLocked ? 'invitation-locked' : ''} ${
        drawerDocked ? 'has-docked-drawer' : ''
      }`}
    >
      <GlobalLeafDefs />
      <audio ref={audioRef} loop preload="none" />

      <EnvelopeOpener
        phase={openerPhase}
        groom={currentGroom}
        bride={currentBride}
        eventSummary={eventSummary}
        onOpen={handleOpenEnvelope}
      />

      <InvitationTopbar
        mode={mode}
        activeEvent={activeEvent}
        events={config.events}
        groom={currentGroom}
        bride={currentBride}
        isOpen={isNavOpen}
        audioPlaying={audioPlaying}
        audioReady={audioReady}
        drawerDocked={drawerDocked}
        onSelectEvent={handleSelectEvent}
        onToggleAudio={handleToggleAudio}
      />

      <HeroSection
        mode={mode}
        activeEvent={activeEvent}
        events={config.events}
        groom={currentGroom}
        bride={currentBride}
        openerPhase={openerPhase}
        scrollY={scrollY}
        paperVeil={paperVeil}
      />

      <main className="relative overflow-x-clip">
        <div
          id="event-root"
          ref={eventRootRef}
          className={`transition-opacity duration-300 ${isSwapping ? 'opacity-0' : 'opacity-100'}`}
        >
          <div ref={dayWrapperRef}>
            <DaySection
              event={currentEvent}
              eventKey={activeEvent}
              groom={currentGroom}
              bride={currentBride}
              cloudProgress={cloudProgress}
              reduceMotion={reduceMotion}
            />
          </div>

          <VenueSection
            event={currentEvent}
            eventKey={activeEvent}
            groom={currentGroom}
            bride={currentBride}
          />

          <ProgrammeSection event={currentEvent} />
        </div>

        <StorySection story={activeStory} sectionIndex={storyIndex} />

        <FamiliesAndFaqSection
          config={config}
          activeEvent={activeEvent}
          sectionIndex={familiesIndex}
        />
      </main>

      <InvitationFooter
        config={config}
        activeEvent={activeEvent}
        footerPhoto={currentEvent.footerPhoto ?? config.footerPhoto}
        footerPhotoAlt={currentEvent.footerPhotoAlt ?? config.footerPhotoAlt}
        onUpdateFooterName={onUpdateFooterName}
      />
    </div>
  );
}

function detectInitialMode(): InvitationMode {
  if (typeof window !== 'undefined') {
    const { pathname, search, hash } = window.location;
    const normalizedPath = pathname.toLowerCase();
    if (
      normalizedPath.includes('/walima') ||
      new URLSearchParams(search).get('card') === 'walima' ||
      hash.toLowerCase() === '#walima'
    ) {
      return 'walima';
    }
  }
  return 'both';
}

export default function App() {
  const mode = detectInitialMode();
  const [activeEvent, setActiveEvent] = useState<EventKey>(() =>
    mode === 'walima' ? 'walima' : 'barat',
  );

  useEffect(() => {
    document.title =
      mode === 'walima'
        ? 'Ahmad Asfand Yar · Walima Reception'
        : 'Ahmad Asfand Yar · Wedding Invitation';

    try {
      window.localStorage.removeItem('wedding-invitation-config-v1');
      window.localStorage.removeItem('wedding-invitation-config-v2');
    } catch {
      // Ignore storage cleanup errors
    }
  }, [mode]);

  return (
    <WeddingInvitation
      config={DEFAULT_INVITATION_CONFIG}
      mode={mode}
      activeEvent={activeEvent}
      onActiveEventChange={setActiveEvent}
    />
  );
}
