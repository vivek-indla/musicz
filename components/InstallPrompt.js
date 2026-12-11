"use client";
import { useEffect, useState, useRef } from "react";

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const shownRef = useRef(false);

  useEffect(() => {
    // Check if already standalone
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true ||
      document.referrer.includes('app://');

    if (isStandalone) return;

    // Listen for beforeinstallprompt event
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Show prompt after first user interaction (once)
    const interact = () => {
      document.removeEventListener('click', interact);
      document.removeEventListener('touchstart', interact);
      if (!shownRef.current) {
        shownRef.current = true;
        setShowPrompt(true);
      }
    };
    document.addEventListener('click', interact);
    document.addEventListener('touchstart', interact);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      document.removeEventListener('click', interact);
      document.removeEventListener('touchstart', interact);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-20 md:bottom-32 left-1/2 -translate-x-1/2 z-50 bg-fg border-2 border-line rounded-lg shadow-lg p-3 md:p-4 max-w-xs">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <h3 className="font-medium text-sm">Install MusicZ</h3>
          <p className="text-xs text-mute mt-0.5">
            Add to Home Screen for lock screen playback controls
          </p>
        </div>
        <button
          onClick={handleInstall}
          className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center"
          aria-label="Install"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>
      <button
        onClick={handleDismiss}
        className="mt-2 text-xs text-mute hover:text-fg"
        aria-label="Dismiss"
      >
        Not now
      </button>
    </div>
  );
}
