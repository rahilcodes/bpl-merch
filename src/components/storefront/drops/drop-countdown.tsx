'use client';

import { useEffect, useState } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calcTimeLeft(target: Date): TimeLeft {
  const diff = Math.max(0, target.getTime() - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  };
}

function Seg({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-xl bg-black/60 backdrop-blur-md border border-white/10 shadow-lg">
        <span className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <span className="mt-1.5 text-[10px] sm:text-xs uppercase tracking-widest text-white/50 font-medium">
        {label}
      </span>
    </div>
  );
}

interface DropCountdownProps {
  /** ISO string for the target time */
  targetTime: string;
  /** Label shown above the timer */
  label: string;
  /** Called when countdown reaches zero */
  onExpire?: () => void;
  className?: string;
}

export function DropCountdown({ targetTime, label, onExpire, className = '' }: DropCountdownProps) {
  const target = new Date(targetTime);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calcTimeLeft(target));
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const tick = () => {
      const tl = calcTimeLeft(target);
      setTimeLeft(tl);
      if (tl.days === 0 && tl.hours === 0 && tl.minutes === 0 && tl.seconds === 0) {
        setExpired(true);
        onExpire?.();
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetTime]);

  if (expired) return null;

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <p className="text-xs sm:text-sm uppercase tracking-[0.2em] font-semibold text-primary">
        {label}
      </p>
      <div className="flex items-end gap-2 sm:gap-3">
        <Seg value={timeLeft.days} label="Days" />
        <span className="text-white/40 text-2xl font-light mb-4">:</span>
        <Seg value={timeLeft.hours} label="Hours" />
        <span className="text-white/40 text-2xl font-light mb-4">:</span>
        <Seg value={timeLeft.minutes} label="Mins" />
        <span className="text-white/40 text-2xl font-light mb-4">:</span>
        <Seg value={timeLeft.seconds} label="Secs" />
      </div>
    </div>
  );
}
