"use client";
import { useEffect, useRef, useState } from "react";

export default function DebugMediaSession() {
  const audioRef = useRef(null);
  const [logs, setLogs] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);

  const log = (msg) => {
    setLogs((prev) => [...prev.slice(-49), `${new Date().toISOString()}: ${msg}`]);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const testAudioSrc = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

    log(`=== Media Session Diagnostic ===`);
    log(`User Agent: ${navigator.userAgent}`);

    // Check if navigator.mediaSession exists
    if (typeof navigator === "undefined") {
      log("ERROR: navigator is undefined (SSR?)");
      return;
    }
    log(`navigator exists: ${!!navigator}`);

    // Check if mediaSession exists
    if (!("mediaSession" in navigator)) {
      log("ERROR: navigator.mediaSession does NOT exist");
      return;
    }
    log("navigator.mediaSession EXISTS");

    const ms = navigator.mediaSession;
    log(`mediaSession object: ${Object.keys(ms).join(", ")}`);

    // Check current state before setting anything
    log(`Initial metadata: ${ms.metadata?.title || "null"}`);
    log(`Initial playbackState: ${ms.playbackState || "not set"}`);

    // Test setActionHandler exists
    if (typeof ms.setActionHandler !== "function") {
      log("ERROR: setActionHandler is not a function");
      return;
    }
    log("setActionHandler exists");

    // Register handlers with detailed logging - ONLY core handlers, NO seek handlers
    const handlersToTest = ["play", "pause", "previoustrack", "nexttrack"];
    handlersToTest.forEach((name) => {
      try {
        ms.setActionHandler(name, () => {
          log(`HANDLER CALLED: ${name}`);
          if (name === "play") audio.play();
          if (name === "pause") audio.pause();
          if (name === "previoustrack") log("PREVIOUS track action");
          if (name === "nexttrack") log("NEXT track action");
        });
        log(`Handler "${name}" registered successfully`);

        // Verify it was set
        const currentHandler = ms.getActionHandler?.(name);
        log(`Handler "${name}" verification: ${currentHandler ? "present" : "MISSING"}`);
      } catch (e) {
        log(`ERROR registering "${name}": ${e.message}`);
      }
    });

    // Verify NO seek handlers are set
    const seekHandlers = ["seekto", "seekbackward", "seekforward", "skipbackward", "skipforward"];
    seekHandlers.forEach((name) => {
      const handler = ms.getActionHandler?.(name);
      log(`Seek handler "${name}": ${handler ? "PRESENT (should be null)" : "null (correct)"}`);
    });

    // Set metadata with proper artwork
    try {
      ms.metadata = new MediaMetadata({
        title: "Diagnostic Test Track",
        artist: "Test Artist",
        album: "Test Album",
        artwork: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" }
        ]
      });
      log("MediaMetadata set successfully");
    } catch (e) {
      log(`ERROR setting MediaMetadata: ${e.message}`);
    }

    // Set initial playback state
    ms.playbackState = "paused";
    log(`Initial playbackState: paused`);

    // Verify state after setting
    log(`Current playbackState: ${ms.playbackState}`);
    log(`Current metadata title: ${ms.metadata?.title || "null"}`);
    log(`Current metadata artwork count: ${ms.metadata?.artwork?.length || 0}`);

    // Audio event handlers
    audio.addEventListener("play", () => {
      setIsPlaying(true);
      ms.playbackState = "playing";
      log(`Audio PLAY event - playbackState set to "playing"`);
    });

    audio.addEventListener("pause", () => {
      setIsPlaying(false);
      ms.playbackState = "paused";
      log(`Audio PAUSE event - playbackState set to "paused"`);
    });

    // Auto-start audio to ensure media session is active
    audio.play().catch(e => log(`Auto-play error: ${e.message}`));

    log(`Audio auto-started`);

    // Load test audio
    audio.src = testAudioSrc;
    audio.crossOrigin = "anonymous";
    audio.loop = true;

    // Clean up on unmount
    return () => {
      log("Cleaning up handlers on unmount");
      handlersToTest.forEach((h) => ms.setActionHandler(h, null));
      audio.pause();
    };
  }, []);

  return (
    <div style={{ padding: "20px", fontFamily: "monospace" }}>
      <h1>Media Session Diagnostic</h1>

      <div style={{ marginBottom: "20px" }}>
        <button onClick={() => audioRef.current?.play()}>Play</button>
        <button onClick={() => audioRef.current?.pause()}>Pause</button>
        <span style={{ marginLeft: "20px" }}>Status: {isPlaying ? "Playing" : "Paused"}</span>
      </div>

      <h2>Expected Controls on Android Lock Screen/Notification</h2>
      <p><strong>Should show:</strong> Previous | Play/Pause | Next</p>
      <p><strong>Note:</strong> Do NOT show seekbackward/seekforward handlers on Android</p>
      <p><strong>Critical:</strong> If seek handlers were ever registered, they may have been cached</p>

      <h2>Diagnostic Logs</h2>
      <div
        style={{
          background: "#111",
          color: "#0f0",
          padding: "10px",
          height: "300px",
          overflow: "auto",
          fontSize: "12px"
        }}
      >
        {logs.map((log, i) => (
          <div key={i}>{log}</div>
        ))}
      </div>

      <audio ref={audioRef} preload="metadata" />
    </div>
  );
}