import React, { useEffect, useRef, useState } from 'react';

interface CountdownReelsProps {
  targetIso: string;
  reduceMotion: boolean;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function computeRemaining(targetMs: number): TimeRemaining {
  const diff = targetMs - Date.now();
  if (Number.isNaN(targetMs) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: diff <= 0 && !Number.isNaN(targetMs) };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, isPast: false };
}

const DigitReel: React.FC<{ digit: number; delayMs: number }> = ({ digit, delayMs }) => (
  <span className="dg" aria-hidden="true">
    <span
      className="reel"
      style={{
        transform: `translateY(${-digit * 10}%)`,
        transitionDelay: `${delayMs}ms`,
      }}
    >
      {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
        <span key={d}>{d}</span>
      ))}
    </span>
  </span>
);

export const CountdownReels: React.FC<CountdownReelsProps> = ({ targetIso, reduceMotion }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const [isLive, setIsLive] = useState(reduceMotion);
  const [isSettled, setIsSettled] = useState(reduceMotion);
  const [remaining, setRemaining] = useState<TimeRemaining>(() => ({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  }));

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;

    if (reduceMotion) {
      setIsLive(true);
      setIsSettled(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsLive(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduceMotion, targetIso]);

  useEffect(() => {
    if (!isLive) return;
    const targetMs = new Date(targetIso).getTime();
    setRemaining(computeRemaining(targetMs));

    const settleTimer = window.setTimeout(() => setIsSettled(true), 2000);
    const interval = window.setInterval(() => {
      setRemaining(computeRemaining(targetMs));
    }, 1000);

    return () => {
      window.clearTimeout(settleTimer);
      window.clearInterval(interval);
    };
  }, [isLive, targetIso]);

  if (isLive && remaining.isPast) {
    return (
      <div ref={boxRef} className="mx-auto grid max-w-[600px] grid-cols-1">
        <p className="font-serif-editorial text-[52px] italic font-light text-center">Today</p>
      </div>
    );
  }

  const units: { label: string; value: number; delay: number }[] = [
    { label: 'days', value: remaining.days, delay: 0 },
    { label: 'hours', value: remaining.hours, delay: 80 },
    { label: 'minutes', value: remaining.minutes, delay: 160 },
    { label: 'seconds', value: remaining.seconds, delay: 240 },
  ];

  return (
    <div
      ref={boxRef}
      className={`countdown mx-auto grid max-w-[600px] grid-cols-4 ${isLive ? 'live' : ''} ${
        isSettled ? 'settled' : ''
      }`}
      aria-label={`Countdown: ${remaining.days} days, ${remaining.hours} hours, ${remaining.minutes} minutes, ${remaining.seconds} seconds`}
    >
      {units.map((u, idx) => {
        const str = isLive ? String(u.value).padStart(2, '0') : '00';
        return (
          <div
            key={u.label}
            className={`min-w-0 px-0.5 sm:px-1 py-1.5 text-center ${
              idx > 0 ? 'border-l border-[var(--rule)]' : ''
            }`}
          >
            <b
              className="flex justify-center font-light leading-none text-[clamp(28px,7.5vw,64px)] tabular-nums"
              style={{ fontVariantNumeric: 'lining-nums tabular-nums' }}
            >
              {[...str].map((ch, dIdx) => (
                <DigitReel key={`${u.label}-${dIdx}-${str.length}`} digit={Number(ch)} delayMs={u.delay} />
              ))}
            </b>
            <span className="caps-tracked tiny-label !text-[9px] sm:!text-[10px] !tracking-[0.12em] sm:!tracking-[0.26em] text-[var(--ink-soft)] mt-1.5 block truncate">
              {u.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};
