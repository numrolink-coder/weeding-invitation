import type { WeddingEventConfig, EventKey } from '../types/invitation';

/**
 * Synthesizes a warm, seamless 8-bar D-major felt-piano loop (Dmaj9 · Bm7 · Gmaj7 · Asus)
 * using OfflineAudioContext and encodes it as a 16-bit mono WAV Blob URL.
 */
export async function composeFeltPianoWavUrl(): Promise<string> {
  const sr = 22050;
  const eighth = 60 / 54 / 2;
  const bar = eighth * 8;
  const bars = 8;
  const loopLen = bar * bars;
  const tail = 6;

  const AudioCtx = window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  const ctx = new AudioCtx(1, Math.ceil(sr * (loopLen + tail)), sr);

  const bus = ctx.createGain();
  const warm = ctx.createBiquadFilter();
  warm.type = 'lowpass';
  warm.frequency.value = 2200;
  warm.Q.value = 0.4;

  const ir = ctx.createBuffer(1, sr * 4.5, sr);
  const irData = ir.getChannelData(0);
  for (let i = 0; i < irData.length; i++) {
    irData[i] = (Math.random() * 2 - 1) * (1 - i / irData.length) ** 3.2;
  }

  const rev = ctx.createConvolver();
  rev.buffer = ir;

  const dry = ctx.createGain();
  dry.gain.value = 0.62;
  const wet = ctx.createGain();
  wet.gain.value = 0.5;

  bus.connect(warm);
  warm.connect(dry).connect(ctx.destination);
  warm.connect(rev).connect(wet).connect(ctx.destination);

  const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

  const note = (midi: number, t: number, len: number, vel: number) => {
    const partials: [number, number, number][] = [
      [1, 1, 0],
      [2, 0.42, 1.5],
      [3, 0.16, 3],
      [4, 0.07, 4.5],
      [5, 0.03, 6],
    ];
    for (const [h, amp, cents] of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = hz(midi) * h * 2 ** (cents / 1200);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(vel * amp, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(vel * amp * 0.35, t + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + len / Math.sqrt(h));
      osc.connect(gain).connect(bus);
      osc.start(t);
      osc.stop(t + len + 0.1);
    }
  };

  const chords = [
    { bass: 38, arp: [57, 64, 66, 69] }, // Dmaj9
    { bass: 47, arp: [54, 62, 66, 69] }, // Bm7
    { bass: 43, arp: [55, 62, 66, 71] }, // Gmaj7
    { bass: 45, arp: [57, 62, 64, 69] }, // Asus
  ];
  const pattern = [0, 1, 2, 3, 2, 1, 3, 2];
  const melody: (number | null)[][] = [
    [78, null, 76],
    [74, null, 73],
    [74, 76, 78],
    [76, null, null],
    [81, null, 78],
    [76, null, 74],
    [73, 74, 76],
    [69, null, null],
  ];

  for (let b = 0; b < bars; b++) {
    const c = chords[b % 4];
    const t0 = b * bar;
    note(c.bass, t0, 6, 0.11);
    note(c.bass + 12, t0 + eighth * 4, 4, 0.045);
    pattern.forEach((p, i) => {
      note(c.arp[p], t0 + i * eighth + (i % 2) * 0.015, 3.2, i === 0 ? 0.05 : 0.036);
    });
    melody[b].forEach((m, i) => {
      if (m !== null) note(m, t0 + i * eighth * 3, 4.2, 0.07);
    });
  }

  const rendered = await ctx.startRendering();
  const data = rendered.getChannelData(0);
  const loopN = Math.floor(loopLen * sr);
  for (let i = 0; i < data.length - loopN; i++) {
    data[i] += data[loopN + i];
  }

  const buf = new ArrayBuffer(44 + loopN * 2);
  const view = new DataView(buf);
  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + loopN * 2, true);
  writeStr(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, loopN * 2, true);

  let peak = 0;
  for (let i = 0; i < loopN; i++) {
    peak = Math.max(peak, Math.abs(data[i]));
  }
  const norm = 0.8 / (peak || 1);
  for (let i = 0; i < loopN; i++) {
    const sample = Math.max(-1, Math.min(1, data[i] * norm));
    view.setInt16(44 + i * 2, sample * 0x7fff, true);
  }

  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

function extractQueryFromMapsLink(link: string): string | null {
  try {
    const url = new URL(link);
    const q = url.searchParams.get('q') || url.searchParams.get('query');
    if (q) return q;

    const coordMatch = url.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    const placeMatch = url.pathname.match(/\/place\/([^/]+)/);
    if (placeMatch?.[1]) {
      return decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
    }
    if (coordMatch) {
      return `${coordMatch[1]},${coordMatch[2]}`;
    }
  } catch {
    // Ignore invalid URL strings while typing
  }
  return null;
}

export function getGoogleMapsUrl(event: WeddingEventConfig): string {
  if (event.mapsLink && event.mapsLink.trim().length > 0) {
    return event.mapsLink.trim();
  }
  const fallbackQuery =
    event.mapQuery.trim() || [event.venue, event.address].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackQuery)}`;
}

export function getGoogleMapsEmbedUrl(event: WeddingEventConfig): string {
  const fromLink = event.mapsLink ? extractQueryFromMapsLink(event.mapsLink.trim()) : null;
  const query =
    fromLink ||
    event.mapQuery.trim() ||
    [event.venue, event.address].filter(Boolean).join(', ');
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=14&output=embed`;
}

export function triggerAddToCalendar(
  key: EventKey,
  event: WeddingEventConfig,
  groom: string,
  bride: string,
): void {
  const coupleLabel = bride.trim() ? `${groom} & ${bride}` : groom;
  const title = `${coupleLabel} · ${event.label}`;
  const stamp = (iso: string) =>
    new Date(iso)
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d+/, '');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WeddingInvitation//EN',
    'BEGIN:VEVENT',
    `UID:${key}-${Date.now()}@wedding`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(event.start)}`,
    `DTEND:${stamp(event.end)}`,
    `SUMMARY:${title}`,
    `LOCATION:${event.venue}, ${event.address}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  if (/iPhone|iPad|Macintosh/i.test(navigator.userAgent)) {
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${key}-invitation.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } else {
    const q = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: `${stamp(event.start)}/${stamp(event.end)}`,
      location: `${event.venue}, ${event.address}`,
    });
    const a = document.createElement('a');
    a.href = `https://calendar.google.com/calendar/render?${q.toString()}`;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}

export function formatDateParts(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return { day: '01', month: 'December', year: '2026', shortMonth: '12' };
  }
  const day = d.toLocaleString('en-GB', { day: '2-digit', timeZone: 'Asia/Karachi' });
  const month = d.toLocaleString('en-GB', { month: 'long', timeZone: 'Asia/Karachi' });
  const shortMonth = d.toLocaleString('en-GB', { month: '2-digit', timeZone: 'Asia/Karachi' });
  const year = d.toLocaleString('en-GB', { year: 'numeric', timeZone: 'Asia/Karachi' });
  return { day, month, year, shortMonth };
}

export function stripPhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}
