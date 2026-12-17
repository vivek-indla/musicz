"use client";
import { useEffect, useState, useRef } from "react";
import { usePlayer, useActions, useTime } from "./PlayerProvider";
import Cover from "./Cover";
import { Play, Pause, SkipBack, SkipForward, Volume, ChevronDown } from "./icons";

const ft = (s) => {
  const secs = Math.max(0, Math.floor(s || 0));
  return Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0");
};

export default function LockScreenPlayer() {
  const p = usePlayer();
  const actions = useActions();
  const time = useTime();
  const [visible, setVisible] = useState(false);
  const lastInteractionRef = useRef(Date.now());
  const isStandaloneRef = useRef(false);

  // Check if running in standalone mode (installed PWA)
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      isStandaloneRef.current = window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true ||
        document.referrer.includes('app://');
    } catch (e) {
      isStandaloneRef.current = false;
    }
  }, []);

  // Show/hide player based on track and visibility state
  useEffect(() => {
    // Always show if there's a current track and player is playing
    if (p.currentTrack && p.isPlaying) {
      setVisible(true);
      return;
    }

    // In standalone mode, hide when paused (even in background)
    if (isStandaloneRef.current && !p.isPlaying) {
      setVisible(false);
      return;
    }

    // In normal mode, show when hidden (for lock screen integration)
    const isHidden = typeof document !== 'undefined' && document.hidden;
    if (p.currentTrack && isHidden) {
      setVisible(true);
      return;
    }

    // Otherwise hide
    setVisible(false);
  }, [p.currentTrack, p.isPlaying]);

  // Handle visibility change for auto-hide
  useEffect(() => {
    if (!isStandaloneRef.current || typeof document === 'undefined') return;

    const handleVisibilityChange = () => {
      if (document.hidden && !p.isPlaying) {
        setVisible(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [p.isPlaying]);

  if (!visible) return null;

  const t = p.currentTrack;
  const pct = p.duration ? Math.min(100, (time / p.duration) * 100) : 0;

  return (
    <div className="fixed top-0 left-0 right-0 z-40 bg-bg border-b-2 border-line pt-safe pb-safe">
      {/* Track info and progress bar */}
      <div className="p-3 sm:p-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl border-2 border-line overflow-hidden shrink-0 bg-soft">
            {t && <Cover key={t.track_id} track={t} />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-sm sm:text-base">{t?.name || "Nothing playing"}</p>
            <p className="truncate text-xs sm:text-sm text-mute">{t?.artist || ""}</p>
          </div>
          <button
            onClick={() => setVisible(false)}
            aria-label="Close lock screen controls"
            className="w-8 h-8 rounded-full border-2 border-line bg-card flex items-center justify-center shrink-0"
          >
            <ChevronDown />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-3 sm:px-4">
        <div className="h-1 bg-soft"><div className="h-full bg-accent" style={{ width: pct + "%" }} /></div>
        <div className="flex justify-between text-xs text-mute mt-1">
          <span>{ft(time)}</span>
          <span>{ft(p.duration)}</span>
        </div>
      </div>

      {/* Playback controls */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-2">
        <div className="flex items-center gap-3">
          <button
            onClick={actions?.prev}
            aria-label="Previous"
            className="w-9 h-9 rounded-full bg-card border-2 border-line flex items-center justify-center"
          >
            <SkipBack />
          </button>
          <button
            onClick={actions?.toggle}
            aria-label={p.isPlaying ? "Pause" : "Play"}
            className={`w-11 h-11 rounded-full bg-accent text-white flex items-center justify-center border-2 border-line`}
          >
            {p.isPlaying ? <Pause /> : <Play />}
          </button>
          <button
            onClick={actions?.next}
            aria-label="Next"
            className="w-9 h-9 rounded-full bg-card border-2 border-line flex items-center justify-center"
          >
            <SkipForward />
          </button>
        </div>

        {/* Volume control (hidden on very small screens) */}
        <div className="hidden sm:flex items-center gap-1">
          <Volume />
          <input
            type="range"
            min="0"
            max="100"
            value={p.volume}
            onChange={(e) => actions?.setVolume && actions.setVolume(+e.target.value)}
            className="w-20 accent-accent"
            aria-label="Volume"
          />
        </div>
      </div>
    </div>
  );
}