import React, { useEffect, useRef, useState } from 'react';
import {
  Image as ImageIcon,
  MailOpen,
  MapPin,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  DEFAULT_INVITATION_CONFIG,
  NAME_FONT_OPTIONS,
  type EventKey,
  type FaqItem,
  type InvitationConfig,
  type InvitationMode,
  type NameFontKey,
  type TimelineMilestone,
  type WeddingEventConfig,
} from '../types/invitation';
import { processUploadedImage } from '../utils/imageUpload';

interface HostCustomizerDrawerProps {
  open?: boolean;
  onOpenChange?: (nextOpen: boolean) => void;
  config: InvitationConfig;
  mode: InvitationMode;
  activeEvent: EventKey;
  onChangeConfig: React.Dispatch<React.SetStateAction<InvitationConfig>>;
  onChangeMode: (nextMode: InvitationMode) => void;
  onChangeActiveEvent: (nextEvent: EventKey) => void;
  onReplayOpener: () => void;
  onResetDefaults: () => void;
}

interface ImageSlotEditorProps {
  title: string;
  subtitle: string;
  badge?: string;
  value: string;
  defaultValue: string;
  onChange: (nextUrl: string) => void;
}

const ImageSlotEditor: React.FC<ImageSlotEditorProps> = ({
  title,
  subtitle,
  badge,
  value,
  defaultValue,
  onChange,
}) => {
  const [previewFailed, setPreviewFailed] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPreviewFailed(false);
  }, [value]);

  const isDataUrl = value.startsWith('data:');
  const isModified = value !== defaultValue;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const processedDataUrl = await processUploadedImage(file);
      onChange(processedDataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload this image.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5 rounded-xl border border-[var(--rule)] bg-[var(--paper)] p-3">
      <div className="flex items-start gap-3">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[var(--rule)] bg-[#EAE2D3]">
          {value && !previewFailed ? (
            <img
              key={value}
              src={value}
              alt={title}
              referrerPolicy="no-referrer"
              onError={() => setPreviewFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[var(--ink-soft)]">
              <ImageIcon className="h-5 w-5" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate font-serif-editorial text-base font-medium text-[var(--ink)]">
              {title}
            </p>
            {badge && (
              <span className="shrink-0 rounded bg-[var(--accent)]/15 px-1.5 py-0.5 font-sans-label text-[10px] uppercase tracking-wider text-[var(--accent)]">
                {badge}
              </span>
            )}
          </div>
          <p className="truncate text-xs italic text-[var(--ink-soft)]">{subtitle}</p>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <label className="inline-flex min-h-[40px] touch-manipulation cursor-pointer items-center gap-1.5 rounded-full border border-[var(--ink)] bg-white/80 px-3.5 py-1.5 font-sans-label text-[11px] uppercase tracking-wider text-[var(--ink)] transition-colors hover:bg-white focus-within:outline-2 focus-within:outline-[var(--ink)]">
              <Upload className="h-3 w-3" aria-hidden="true" />
              <span>{uploading ? 'Processing…' : 'Upload'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={uploading}
                className="sr-only"
              />
            </label>

            {isModified && (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  onChange(defaultValue);
                }}
                className="inline-flex min-h-[40px] touch-manipulation cursor-pointer items-center gap-1 rounded-full border border-[var(--rule)] px-3 py-1.5 font-sans-label text-[11px] uppercase tracking-wider text-[var(--ink-soft)] hover:text-[var(--ink)]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Restore</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {isDataUrl ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 text-xs">
          <span className="font-sans-label text-[11px] text-[var(--ink-soft)]">
            Uploaded photo active
          </span>
          <button
            type="button"
            onClick={() => onChange('')}
            className="min-h-[36px] touch-manipulation cursor-pointer px-1 font-sans-label text-[11px] text-[var(--accent)] underline underline-offset-2"
          >
            Paste URL instead
          </button>
        </div>
      ) : (
        <input
          type="url"
          value={value}
          onChange={(e) => {
            setError(null);
            onChange(e.target.value);
          }}
          placeholder="Paste image URL (https://...) or upload above"
          aria-label={`${title} image URL`}
          className="w-full touch-manipulation rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-sans-label text-base sm:text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
        />
      )}

      {error && <p className="text-xs italic text-[#9A4A3E]">{error}</p>}
    </div>
  );
};

export const HostCustomizerDrawer: React.FC<HostCustomizerDrawerProps> = ({
  open: controlledOpen,
  onOpenChange,
  config,
  mode,
  activeEvent,
  onChangeConfig,
  onChangeMode,
  onChangeActiveEvent,
  onReplayOpener,
  onResetDefaults,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = (next: boolean) => {
    if (onOpenChange) {
      onOpenChange(next);
    } else {
      setInternalOpen(next);
    }
  };

  const [autoSyncMapPin, setAutoSyncMapPin] = useState<Record<EventKey, boolean>>({
    barat: true,
    walima: true,
  });

  const touchStartRef = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const [swipeOffsetX, setSwipeOffsetX] = useState(0);

  useEffect(() => {
    if (!open) {
      setSwipeOffsetX(0);
      touchStartRef.current = null;
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // Lock background scroll only when drawer is a mobile/tablet overlay (< 1024px)
    const mq = window.matchMedia('(max-width: 1023px)');
    const syncBodyScrollLock = () => {
      if (mq.matches) {
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overscrollBehavior = 'none';
      } else {
        document.body.style.overflow = '';
        document.documentElement.style.overscrollBehavior = '';
      }
    };
    syncBodyScrollLock();
    mq.addEventListener('change', syncBodyScrollLock);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      mq.removeEventListener('change', syncBodyScrollLock);
      document.body.style.overflow = '';
      document.documentElement.style.overscrollBehavior = '';
    };
  }, [open]);

  const handleDrawerTouchStart = (e: React.TouchEvent<HTMLFormElement>) => {
    if (window.innerWidth >= 1024 || e.touches.length !== 1) return;
    const targetTag = (e.target as HTMLElement)?.tagName;
    if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, active: true };
  };

  const handleDrawerTouchMove = (e: React.TouchEvent<HTMLFormElement>) => {
    const start = touchStartRef.current;
    if (!start || !start.active || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
      start.active = false;
      setSwipeOffsetX(0);
      return;
    }

    if (dx < -14 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      setSwipeOffsetX(Math.max(-220, dx));
    }
  };

  const handleDrawerTouchEnd = () => {
    if (swipeOffsetX < -64) {
      setOpen(false);
    }
    setSwipeOffsetX(0);
    touchStartRef.current = null;
  };

  const activeEditKey: EventKey = mode === 'walima' ? 'walima' : activeEvent;
  const currentEvent = config.events[activeEditKey];
  const isPinAutoSynced = autoSyncMapPin[activeEditKey];
  const activeCardLabel = activeEditKey === 'barat' ? 'Mehndi' : 'Walima';
  const resolvedGroom = currentEvent.groom ?? config.groom;
  const resolvedBride = currentEvent.bride ?? config.bride;
  const resolvedFamilies = currentEvent.families ?? config.families;
  const resolvedFaq = currentEvent.faq ?? [];

  const patchEventImage = (key: EventKey, heroImage: string) => {
    onChangeConfig((prev) => ({
      ...prev,
      events: {
        ...prev.events,
        [key]: {
          ...prev.events[key],
          heroImage,
        },
      },
    }));
  };

  const patchEventStoryImage = (key: EventKey, chapterIdx: number, img: string) => {
    onChangeConfig((prev) => {
      const targetEvent = prev.events[key];
      const baseStory =
        targetEvent.story && targetEvent.story.length > 0 ? targetEvent.story : prev.story;
      return {
        ...prev,
        events: {
          ...prev.events,
          [key]: {
            ...targetEvent,
            story: baseStory.map((chapter, idx) =>
              idx === chapterIdx ? { ...chapter, img } : chapter,
            ),
          },
        },
      };
    });
  };

  const patchEventFooterImage = (key: EventKey, footerPhoto: string) => {
    onChangeConfig((prev) => ({
      ...prev,
      events: {
        ...prev.events,
        [key]: {
          ...prev.events[key],
          footerPhoto,
        },
      },
    }));
  };

  const patchActiveEvent = (
    patchOrUpdater:
      | Partial<WeddingEventConfig>
      | ((prevEvent: WeddingEventConfig) => Partial<WeddingEventConfig>),
  ) => {
    onChangeConfig((prev) => {
      const prevEvent = prev.events[activeEditKey];
      const patch =
        typeof patchOrUpdater === 'function' ? patchOrUpdater(prevEvent) : patchOrUpdater;
      return {
        ...prev,
        events: {
          ...prev.events,
          [activeEditKey]: {
            ...prevEvent,
            ...patch,
          },
        },
      };
    });
  };

  const handleVenueInput = (nextVenue: string) => {
    patchActiveEvent((prevEvent) => ({
      venue: nextVenue,
      ...(isPinAutoSynced
        ? { mapQuery: [nextVenue, prevEvent.address].filter(Boolean).join(', ') }
        : {}),
    }));
  };

  const handleAddressInput = (nextAddress: string) => {
    patchActiveEvent((prevEvent) => ({
      address: nextAddress,
      ...(isPinAutoSynced
        ? { mapQuery: [prevEvent.venue, nextAddress].filter(Boolean).join(', ') }
        : {}),
    }));
  };

  const handleMapQueryInput = (nextMapQuery: string) => {
    setAutoSyncMapPin((prev) => ({ ...prev, [activeEditKey]: false }));
    patchActiveEvent({ mapQuery: nextMapQuery });
  };

  const handleResyncMapPin = () => {
    setAutoSyncMapPin((prev) => ({ ...prev, [activeEditKey]: true }));
    patchActiveEvent((prevEvent) => ({
      mapQuery: [prevEvent.venue, prevEvent.address].filter(Boolean).join(', '),
    }));
  };

  const updateTimelineItem = (idx: number, field: keyof TimelineMilestone, value: string) => {
    patchActiveEvent((prevEvent) => ({
      timeline: prevEvent.timeline.map((item, i) =>
        i === idx ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const addTimelineItem = () => {
    patchActiveEvent((prevEvent) => ({
      timeline: [
        ...prevEvent.timeline,
        { time: '02:00 PM', title: 'Dinner & Celebration', note: 'Main garden pavilion' },
      ],
    }));
  };

  const removeTimelineItem = (idx: number) => {
    patchActiveEvent((prevEvent) => ({
      timeline: prevEvent.timeline.filter((_, i) => i !== idx),
    }));
  };

  const updateFamiliesField = (field: 'message' | 'signoff', value: string) => {
    patchActiveEvent((prevEvent) => ({
      families: {
        ...(prevEvent.families ?? config.families),
        [field]: value,
      },
    }));
  };

  const updateContactField = (field: 'name' | 'phone', value: string) => {
    patchActiveEvent((prevEvent) => ({
      contact: {
        name: prevEvent.contact?.name ?? '',
        phone: prevEvent.contact?.phone ?? '',
        [field]: value,
      },
    }));
  };

  const updateFaqItem = (idx: number, field: keyof FaqItem, value: string) => {
    patchActiveEvent((prevEvent) => ({
      faq: (prevEvent.faq ?? []).map((item, i) =>
        i === idx ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const addFaqItem = () => {
    patchActiveEvent((prevEvent) => ({
      faq: [
        ...(prevEvent.faq ?? []),
        { q: 'New question?', a: 'Add your answer here.' },
      ],
    }));
  };

  const removeFaqItem = (idx: number) => {
    patchActiveEvent((prevEvent) => ({
      faq: (prevEvent.faq ?? []).filter((_, i) => i !== idx),
    }));
  };

  const handleReset = () => {
    setAutoSyncMapPin({ barat: true, walima: true });
    onResetDefaults();
  };

  const handleJumpToVenue = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setOpen(false);
    window.setTimeout(() => {
      const el = document.getElementById('venue-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const isShortMapsLink =
    Boolean(currentEvent.mapsLink) &&
    /maps\.app\.goo\.gl|goo\.gl\/maps/i.test(currentEvent.mapsLink || '');

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open invitation customizer"
          className="glass-pill fixed bottom-[calc(env(safe-area-inset-bottom)+16px)] left-4 z-[60] inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-full px-4 py-2 font-sans-label text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ink)] whitespace-nowrap transition-transform hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Customize</span>
        </button>
      )}

      {open && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
          className="fixed inset-0 z-[200] flex justify-start bg-black/35 backdrop-blur-[2px] lg:pointer-events-none lg:bg-transparent lg:backdrop-blur-none"
        >
          <form
            role="dialog"
            aria-label="Invitation Customizer"
            onSubmit={handleJumpToVenue}
            onTouchStart={handleDrawerTouchStart}
            onTouchMove={handleDrawerTouchMove}
            onTouchEnd={handleDrawerTouchEnd}
            style={
              swipeOffsetX < 0
                ? { transform: `translateX(${swipeOffsetX}px)` }
                : undefined
            }
            className="pointer-events-auto flex h-[100dvh] max-h-[100dvh] w-full max-w-md lg:w-[420px] lg:max-w-[420px] flex-col border-r border-[var(--rule)] bg-[var(--paper-2)] text-[var(--ink)] shadow-2xl transition-transform duration-150 ease-out lg:shadow-[4px_0_24px_-12px_rgba(35,29,24,0.18)]"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--rule)] px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-4">
              <div>
                <p className="caps-tracked tiny-label text-[var(--accent)]">Host Studio</p>
                <h2 className="font-serif-editorial text-2xl italic">Customize Invitation</h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close customizer"
                className="flex h-11 w-11 touch-manipulation cursor-pointer items-center justify-center rounded-full border border-[var(--rule)] text-[var(--ink)] hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Form Fields */}
            <div className="customizer-drawer-scroll min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 text-sm">
              {/* Route & Mode Switcher */}
              <div className="space-y-2">
                <p className="font-sans-label text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                  Route / Invitation Mode
                </p>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--rule)] bg-[var(--paper)] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      onChangeMode('both');
                      onChangeActiveEvent('barat');
                    }}
                    className={`min-h-[40px] touch-manipulation cursor-pointer rounded-lg px-3 py-2 font-sans-label text-[11px] uppercase tracking-[0.14em] transition-colors ${
                      mode === 'both'
                        ? 'bg-[var(--ink)] text-[var(--paper)]'
                        : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                    }`}
                  >
                    Dual-Event (/)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeMode('walima');
                      onChangeActiveEvent('walima');
                    }}
                    className={`min-h-[40px] touch-manipulation cursor-pointer rounded-lg px-3 py-2 font-sans-label text-[11px] uppercase tracking-[0.14em] transition-colors ${
                      mode === 'walima'
                        ? 'bg-[var(--ink)] text-[var(--paper)]'
                        : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                    }`}
                  >
                    Walima (/walima-zainab-03/)
                  </button>
                </div>
              </div>

              {/* Active Card Switcher */}
              {mode === 'both' && (
                <div className="space-y-2 border-t border-[var(--rule)] pt-5">
                  <p className="font-sans-label text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                    Editing Card
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--rule)] bg-[var(--paper)] p-1">
                    {(['barat', 'walima'] as EventKey[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onChangeActiveEvent(key)}
                        className={`min-h-[40px] touch-manipulation cursor-pointer rounded-lg px-3 py-2 font-sans-label text-[11px] uppercase tracking-[0.16em] transition-colors ${
                          activeEditKey === key
                            ? 'bg-[var(--accent)] text-white'
                            : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {key === 'barat' ? 'Mehndi' : 'Walima'}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs italic text-[var(--ink-soft)]">
                    Changes below apply only to the {activeCardLabel} card.
                  </p>
                </div>
              )}

              {/* Couple Names */}
              <div className="space-y-3 border-t border-[var(--rule)] pt-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-sans-label text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                    Couple Details ({activeCardLabel})
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                      Groom Name
                    </span>
                    <input
                      type="text"
                      value={resolvedGroom}
                      onChange={(e) => patchActiveEvent({ groom: e.target.value })}
                      className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                      Bride Name
                    </span>
                    <input
                      type="text"
                      value={resolvedBride}
                      onChange={(e) => patchActiveEvent({ bride: e.target.value })}
                      className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                    Name Typography
                  </span>
                  <select
                    value={currentEvent.nameFont || config.nameFont || 'great-vibes'}
                    onChange={(e) => patchActiveEvent({ nameFont: e.target.value as NameFontKey })}
                    className="w-full touch-manipulation rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-sans-label text-base sm:text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    {NAME_FONT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                    Footer Sign-off Name (optional)
                  </span>
                  <input
                    type="text"
                    placeholder={`${resolvedGroom} & ${resolvedBride}`}
                    value={currentEvent.footerName ?? ''}
                    onChange={(e) => patchActiveEvent({ footerName: e.target.value })}
                    className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                    Hashtag
                  </span>
                  <input
                    type="text"
                    value={currentEvent.hashtag ?? ''}
                    onChange={(e) => patchActiveEvent({ hashtag: e.target.value })}
                    className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
              </div>

              {/* Photography & Images */}
              <div className="space-y-3 border-t border-[var(--rule)] pt-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-sans-label text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                      Photography &amp; Images
                    </p>
                    <p className="text-xs italic text-[var(--ink-soft)]">
                      {activeEditKey === 'barat'
                        ? 'Photos appear on the Mehndi card only.'
                        : 'Photos are omitted on the Walima Reception card.'}
                    </p>
                  </div>
                  {mode === 'both' && (
                    <div className="flex shrink-0 gap-1">
                      {(['barat', 'walima'] as EventKey[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => onChangeActiveEvent(key)}
                          className={`min-h-[38px] touch-manipulation cursor-pointer rounded-md px-3 py-1.5 font-sans-label text-[11px] uppercase tracking-wider ${
                            activeEditKey === key
                              ? 'bg-[var(--accent)] text-white'
                              : 'border border-[var(--rule)] text-[var(--ink-soft)]'
                          }`}
                        >
                          {key === 'barat' ? 'Mehndi' : 'Walima'}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {activeEditKey === 'barat' ? (
                  <div className="space-y-2.5">
                    <ImageSlotEditor
                      key="hero-barat"
                      title={`${currentEvent.label} Hero`}
                      subtitle="Full-screen cover portrait"
                      badge="Mehndi"
                      value={currentEvent.heroImage}
                      defaultValue={DEFAULT_INVITATION_CONFIG.events.barat.heroImage}
                      onChange={(nextUrl) => patchEventImage('barat', nextUrl)}
                    />

                    {(currentEvent.story && currentEvent.story.length > 0
                      ? currentEvent.story
                      : config.story
                    ).map((chapter, idx) => {
                      const defaultEventStory = DEFAULT_INVITATION_CONFIG.events.barat.story;
                      const defaultImg =
                        defaultEventStory?.[idx]?.img ??
                        DEFAULT_INVITATION_CONFIG.story[idx]?.img ??
                        DEFAULT_INVITATION_CONFIG.story[0].img;
                      return (
                        <ImageSlotEditor
                          key={`story-barat-${idx}`}
                          title={`Story · ${chapter.label || `Chapter ${idx + 1}`}`}
                          subtitle={chapter.title}
                          badge="Mehndi"
                          value={chapter.img}
                          defaultValue={defaultImg}
                          onChange={(nextUrl) => patchEventStoryImage('barat', idx, nextUrl)}
                        />
                      );
                    })}

                    <ImageSlotEditor
                      key="footer-barat"
                      title="Footer Portrait"
                      subtitle="Closing family photograph"
                      badge="Mehndi"
                      value={currentEvent.footerPhoto ?? config.footerPhoto}
                      defaultValue={
                        DEFAULT_INVITATION_CONFIG.events.barat.footerPhoto ??
                        DEFAULT_INVITATION_CONFIG.footerPhoto
                      }
                      onChange={(nextUrl) => patchEventFooterImage('barat', nextUrl)}
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-[var(--rule)] bg-[var(--paper)] p-3.5 text-xs text-[var(--ink-soft)]">
                    <p className="italic">
                      The Walima Reception card uses an illustrated botanical and stationery layout with no photographs.
                    </p>
                    {mode === 'both' && (
                      <button
                        type="button"
                        onClick={() => onChangeActiveEvent('barat')}
                        className="mt-2.5 inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--ink)] px-3 py-1 font-sans-label text-[11px] uppercase tracking-wider text-[var(--ink)] hover:bg-black/5"
                      >
                        Manage Mehndi Photos
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Event & Location Editor */}
              <div className="space-y-3 border-t border-[var(--rule)] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-sans-label text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                    Event &amp; Venue Details
                  </p>
                  {mode === 'both' && (
                    <div className="flex gap-1">
                      {(['barat', 'walima'] as EventKey[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => onChangeActiveEvent(key)}
                          className={`min-h-[38px] touch-manipulation cursor-pointer rounded-md px-3 py-1.5 font-sans-label text-[11px] uppercase tracking-wider ${
                            activeEditKey === key
                              ? 'bg-[var(--accent)] text-white'
                              : 'border border-[var(--rule)] text-[var(--ink-soft)]'
                          }`}
                        >
                          {key === 'barat' ? 'Mehndi' : 'Walima'}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <label className="block">
                  <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                    Event Title
                  </span>
                  <input
                    type="text"
                    value={currentEvent.label}
                    onChange={(e) => patchActiveEvent({ label: e.target.value })}
                    className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                    Invitation Wording
                  </span>
                  <input
                    type="text"
                    value={currentEvent.inviteLine}
                    onChange={(e) => patchActiveEvent({ inviteLine: e.target.value })}
                    className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                    Closing Note / Subtitle (optional)
                  </span>
                  <input
                    type="text"
                    placeholder="e.g. dinner to follow"
                    value={currentEvent.after || ''}
                    onChange={(e) => patchActiveEvent({ after: e.target.value })}
                    className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                      Weekday
                    </span>
                    <input
                      type="text"
                      value={currentEvent.weekday}
                      onChange={(e) => patchActiveEvent({ weekday: e.target.value })}
                      className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                      Display Time
                    </span>
                    <input
                      type="text"
                      value={currentEvent.time}
                      onChange={(e) => patchActiveEvent({ time: e.target.value })}
                      className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                    Start Date &amp; Time (ISO)
                  </span>
                  <input
                    type="text"
                    value={currentEvent.start}
                    onChange={(e) => patchActiveEvent({ start: e.target.value })}
                    className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-mono text-base sm:text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                      Venue Name
                    </span>
                    <input
                      type="text"
                      value={currentEvent.venue}
                      onChange={(e) => handleVenueInput(e.target.value)}
                      className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                      City / Address
                    </span>
                    <input
                      type="text"
                      value={currentEvent.address}
                      onChange={(e) => handleAddressInput(e.target.value)}
                      className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="block">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="font-sans-label text-xs text-[var(--ink-soft)]">
                      Map Pin / Search Query
                    </span>
                    {!isPinAutoSynced && (
                      <button
                        type="button"
                        onClick={handleResyncMapPin}
                        className="cursor-pointer font-sans-label text-[11px] text-[var(--accent)] underline underline-offset-2"
                      >
                        Sync from venue
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={currentEvent.mapQuery}
                    onChange={(e) => handleMapQueryInput(e.target.value)}
                    placeholder="Venue, street, city"
                    className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-sans-label text-base sm:text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div className="block">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="font-sans-label text-xs text-[var(--ink-soft)]">
                      Exact Google Maps Link (optional override)
                    </span>
                    {Boolean(currentEvent.mapsLink) && (
                      <button
                        type="button"
                        onClick={() => patchActiveEvent({ mapsLink: '' })}
                        className="min-h-[36px] touch-manipulation cursor-pointer px-1 font-sans-label text-[11px] text-[var(--accent)] underline underline-offset-2"
                      >
                        Clear link
                      </button>
                    )}
                  </div>
                  <input
                    type="url"
                    placeholder="https://www.google.com/maps/place/..."
                    value={currentEvent.mapsLink || ''}
                    onChange={(e) => patchActiveEvent({ mapsLink: e.target.value })}
                    className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-sans-label text-base sm:text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  {isShortMapsLink && (
                    <span className="mt-1 block text-xs italic text-[var(--seal)]">
                      Short links update the Google Maps button; set Map Pin / Search Query above to update the embedded map.
                    </span>
                  )}
                </div>

                <div className="rounded-xl border border-[var(--rule)] bg-[var(--paper)] px-3 py-2.5 text-xs">
                  <p className="font-sans-label text-[10px] uppercase tracking-[0.18em] text-[var(--ink-soft)]">
                    Live Venue Preview ({activeEditKey === 'barat' ? 'Mehndi' : 'Walima'})
                  </p>
                  <p className="mt-0.5 font-serif-editorial text-base text-[var(--ink)]">
                    {currentEvent.venue || '—'} · {currentEvent.address || '—'}
                  </p>
                </div>
              </div>

              {/* Programme Timeline Items */}
              <div className="space-y-3 border-t border-[var(--rule)] pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-sans-label text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                      Programme Timeline ({currentEvent.timeline.length})
                    </p>
                    <p className="text-xs italic text-[var(--ink-soft)]">
                      {currentEvent.timeline.length < 3
                        ? 'Add at least 3 items to reveal Section 03 · The programme.'
                        : 'Section 03 · The programme is visible on the invitation.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addTimelineItem}
                    className="inline-flex min-h-[40px] touch-manipulation cursor-pointer items-center gap-1 rounded-full border border-[var(--ink)] px-3.5 py-1.5 font-sans-label text-[11px] uppercase tracking-wider text-[var(--ink)] hover:bg-black/5"
                  >
                    <Plus className="h-3 w-3" />
                    Add
                  </button>
                </div>

                <div className="space-y-2.5">
                  {currentEvent.timeline.map((item, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-xl border border-[var(--rule)] bg-[var(--paper)] p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 sm:flex-nowrap">
                        <input
                          type="text"
                          value={item.time}
                          onChange={(e) => updateTimelineItem(idx, 'time', e.target.value)}
                          placeholder="Time"
                          className="w-28 rounded border border-[var(--rule)] bg-white/80 px-2.5 py-1.5 font-sans-label text-base sm:text-xs"
                        />
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => updateTimelineItem(idx, 'title', e.target.value)}
                          placeholder="Title"
                          className="min-w-0 flex-1 rounded border border-[var(--rule)] bg-white/80 px-2.5 py-1.5 font-serif-editorial text-base sm:text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => removeTimelineItem(idx)}
                          aria-label={`Remove ${item.title}`}
                          className="flex h-10 w-10 touch-manipulation cursor-pointer items-center justify-center rounded-lg text-[var(--ink-soft)] hover:text-[#9A4A3E]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={item.note}
                        onChange={(e) => updateTimelineItem(idx, 'note', e.target.value)}
                        placeholder="Short note"
                        className="w-full rounded border border-[var(--rule)] bg-white/80 px-2.5 py-1.5 text-base sm:text-xs italic text-[var(--ink-soft)]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Families Blessing & Contact */}
              <div className="space-y-3 border-t border-[var(--rule)] pt-5">
                <p className="font-sans-label text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                  Families Blessing &amp; Contact ({activeCardLabel})
                </p>

                <label className="block">
                  <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                    Family Message
                  </span>
                  <textarea
                    rows={3}
                    value={resolvedFamilies.message}
                    onChange={(e) => updateFamiliesField('message', e.target.value)}
                    className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base leading-snug text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                    Family Sign-off
                  </span>
                  <input
                    type="text"
                    value={resolvedFamilies.signoff}
                    onChange={(e) => updateFamiliesField('signoff', e.target.value)}
                    className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                      Day-of Contact Name
                    </span>
                    <input
                      type="text"
                      value={currentEvent.contact?.name ?? ''}
                      onChange={(e) => updateContactField('name', e.target.value)}
                      className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-serif-editorial text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-sans-label text-xs text-[var(--ink-soft)]">
                      Day-of Contact Phone
                    </span>
                    <input
                      type="text"
                      value={currentEvent.contact?.phone ?? ''}
                      onChange={(e) => updateContactField('phone', e.target.value)}
                      className="w-full rounded-lg border border-[var(--rule)] bg-white/70 px-3 py-2 font-sans-label text-base sm:text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                </div>
              </div>

              {/* FAQ Items */}
              <div className="space-y-3 border-t border-[var(--rule)] pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-sans-label text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                      FAQ Items ({resolvedFaq.length})
                    </p>
                    <p className="text-xs italic text-[var(--ink-soft)]">
                      Shown only on the {activeCardLabel} card.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addFaqItem}
                    className="inline-flex min-h-[40px] touch-manipulation cursor-pointer items-center gap-1 rounded-full border border-[var(--ink)] px-3.5 py-1.5 font-sans-label text-[11px] uppercase tracking-wider text-[var(--ink)] hover:bg-black/5"
                  >
                    <Plus className="h-3 w-3" />
                    Add
                  </button>
                </div>

                <div className="space-y-2.5">
                  {resolvedFaq.map((item, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-xl border border-[var(--rule)] bg-[var(--paper)] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={item.q}
                          onChange={(e) => updateFaqItem(idx, 'q', e.target.value)}
                          placeholder="Question"
                          className="min-w-0 flex-1 rounded border border-[var(--rule)] bg-white/80 px-2.5 py-1.5 font-serif-editorial text-base sm:text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => removeFaqItem(idx)}
                          aria-label={`Remove ${item.q}`}
                          className="flex h-10 w-10 touch-manipulation cursor-pointer items-center justify-center rounded-lg text-[var(--ink-soft)] hover:text-[#9A4A3E]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={item.a}
                        onChange={(e) => updateFaqItem(idx, 'a', e.target.value)}
                        placeholder="Answer"
                        className="w-full rounded border border-[var(--rule)] bg-white/80 px-2.5 py-1.5 text-base sm:text-xs italic text-[var(--ink-soft)]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--rule)] px-5 pt-4 pb-[calc(env(safe-area-inset-bottom)+16px)]">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] touch-manipulation cursor-pointer items-center gap-1.5 rounded-full border border-[var(--ink)] px-3.5 py-2 font-sans-label text-[11px] uppercase tracking-[0.15em] text-[var(--ink)] hover:bg-black/5"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Jump to Venue
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onReplayOpener();
                  }}
                  className="inline-flex min-h-[44px] touch-manipulation cursor-pointer items-center gap-1.5 rounded-full border border-[var(--rule)] px-3.5 py-2 font-sans-label text-[11px] uppercase tracking-[0.15em] text-[var(--ink-soft)] hover:text-[var(--ink)]"
                >
                  <MailOpen className="h-3.5 w-3.5" />
                  Replay
                </button>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[44px] touch-manipulation cursor-pointer items-center gap-1.5 rounded-full bg-[var(--ink)] px-3.5 py-2 font-sans-label text-[11px] uppercase tracking-[0.15em] text-[var(--paper)] hover:opacity-90"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
