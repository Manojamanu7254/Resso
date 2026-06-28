/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Heart,
  ChevronUp
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Track, LyricsLine } from "../types";

interface LockscreenProps {
  track: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onUnlock: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onSeek: (time: number) => void;
}

export default function Lockscreen({
  track,
  isPlaying,
  currentTime,
  duration,
  onPlayPause,
  onNext,
  onPrev,
  onUnlock,
  isFavorite,
  onToggleFavorite,
  onSeek
}: LockscreenProps) {
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      
      // Clean 24-hour hour format to match the screenshot "19:00"
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      setTime(`${hours}:${minutes}`);

      // Custom date format matching "Thu, Feb 13"
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      setDate(`${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`);
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // LRC Lyrics Parsing
  const parseLrcLyrics = (lrc: string): LyricsLine[] => {
    if (!lrc) return [];
    const lines = lrc.split("\n");
    const result: LyricsLine[] = [];
    const timeRegex = /\[(\d+):(\d+)(?:\.(\d+))?\]/g;

    lines.forEach((line) => {
      const text = line.replace(timeRegex, "").trim();
      if (!text) return;

      timeRegex.lastIndex = 0;
      let match;
      while ((match = timeRegex.exec(line)) !== null) {
        const minutes = parseInt(match[1]);
        const seconds = parseInt(match[2]);
        const ms = match[3] ? parseInt(match[3]) : 0;
        const time = minutes * 60 + seconds + ms / 1000;
        result.push({ time, text });
      }
    });

    return result.sort((a, b) => a.time - b.time);
  };

  const parsedLyrics = parseLrcLyrics(track?.lyrics || "");

  // Find currently active lyric line index
  const activeLyricIndex = (() => {
    if (parsedLyrics.length === 0) return -1;
    // Simple sync without custom offset on lockscreen for pristine responsiveness
    for (let i = 0; i < parsedLyrics.length; i++) {
      if (currentTime < parsedLyrics[i].time) {
        return i - 1;
      }
    }
    return parsedLyrics.length - 1;
  })();

  // Determine current and next lines to display
  let currentLyric = "";
  let nextLyric = "";

  if (track) {
    if (parsedLyrics.length > 0) {
      if (activeLyricIndex === -1) {
        // Pre-lyrics intro
        currentLyric = `🎵 ${track.title}`;
        nextLyric = parsedLyrics[0]?.text || track.artist;
      } else {
        currentLyric = parsedLyrics[activeLyricIndex].text;
        nextLyric = activeLyricIndex + 1 < parsedLyrics.length 
          ? parsedLyrics[activeLyricIndex + 1].text 
          : "Instrumental Outro 🎵";
      }
    } else {
      // Fallback if no lyrics parsed
      currentLyric = track.title;
      nextLyric = track.artist;
    }
  } else {
    currentLyric = "No Track Playing";
    nextLyric = "Select a track to begin";
  }

  // Prevent drag interaction on controls
  const stopProp = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
  };

  return (
    <motion.div 
      id="lockscreen-overlay"
      drag="y"
      dragConstraints={{ top: -800, bottom: 0 }}
      dragElastic={{ top: 0.3, bottom: 0.05 }}
      onDragEnd={(event, info) => {
        // Swipe up by 120px triggers unlock
        if (info.offset.y < -120 || info.velocity.y < -400) {
          onUnlock();
        }
      }}
      className="absolute inset-0 bg-black z-50 flex flex-col justify-between overflow-hidden select-none touch-none"
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "-100%" }}
      transition={{ type: "spring", damping: 30, stiffness: 300 }}
    >
      {/* Dynamic blurred cover background */}
      <div 
        id="lockscreen-background"
        className="absolute inset-0 z-0 bg-cover bg-center scale-110 blur-3xl opacity-50 transition-all duration-1000"
        style={{ 
          backgroundImage: track 
            ? `url(${track.cover})` 
            : `url('https://images.unsplash.com/photo-1518609878373-06d740f60d8b?q=80&w=600&auto=format&fit=crop')` 
        }}
      />
      
      {/* Immersive gradient and lighting overlays to capture stage vibe */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-slate-950/85 to-black z-10" />

      {/* Pulsing stage glow overlays */}
      <div className="absolute inset-0 z-10 overflow-hidden pointer-events-none opacity-40 mix-blend-screen">
        <div className="absolute -left-1/4 top-1/4 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute -right-1/4 bottom-1/4 w-96 h-96 rounded-full bg-indigo-500/25 blur-3xl animate-pulse" style={{ animationDuration: '12s' }} />
      </div>

      {/* Main Lockscreen content container */}
      <div className="absolute inset-0 flex flex-col justify-between z-20">
        
        {/* TOP ROW: Digital Clock and Date */}
        <div className="w-full flex items-baseline justify-start px-8 pt-16">
          <span className="text-6xl font-light tracking-tight text-white/95">
            {time}
          </span>
          <span className="text-sm font-normal text-white/70 ml-4 pb-1">
            {date}
          </span>
        </div>

        {/* MIDDLE AREA: Large Scrolling Lyrics */}
        <div className="flex-1 flex flex-col justify-center px-8 text-left">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentLyric}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-3.5"
            >
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight max-w-lg drop-shadow-lg">
                {currentLyric}
              </h2>
              <p className="text-lg sm:text-xl font-semibold text-white/45 tracking-normal max-w-lg leading-snug drop-shadow">
                {nextLyric}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* BOTTOM AREA: Track Details & Minimalist Flat Media Controls */}
        <div className="w-full px-8 pb-12 flex flex-col gap-8">
          
          {/* Song metadata (Title & Artist) */}
          <div className="text-left">
            <h3 className="text-2xl font-bold text-white tracking-wide truncate max-w-md">
              {track?.title || "No Track Playing"}
            </h3>
            <p className="text-base text-white/60 font-semibold mt-1 truncate max-w-md">
              {track?.artist || "Resso Offline"}
            </p>
          </div>

          {/* Controls Row */}
          <div className="flex items-center justify-between w-full" onPointerDown={stopProp} onTouchStart={stopProp} onClick={stopProp}>
            <button 
              onClick={onPrev}
              className="p-3 text-white/80 hover:text-white active:scale-90 hover:scale-110 transition duration-200 cursor-pointer"
            >
              <SkipBack className="w-8 h-8 fill-white/10" strokeWidth={1.5} />
            </button>

            <button 
              onClick={onPlayPause}
              className="p-3 text-white hover:text-white active:scale-90 hover:scale-110 transition duration-200 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-10 h-10 fill-white" strokeWidth={1.5} />
              ) : (
                <Play className="w-10 h-10 fill-white" strokeWidth={1.5} />
              )}
            </button>

            <button 
              onClick={onNext}
              className="p-3 text-white/80 hover:text-white active:scale-90 hover:scale-110 transition duration-200 cursor-pointer"
            >
              <SkipForward className="w-8 h-8 fill-white/10" strokeWidth={1.5} />
            </button>

            <button 
              onClick={onToggleFavorite}
              className="p-3 text-white/80 hover:text-white active:scale-90 hover:scale-110 transition duration-200 cursor-pointer"
            >
              <Heart 
                className={`w-8 h-8 transition-colors duration-300 ${isFavorite ? "text-rose-500 fill-rose-500" : "text-white/80"}`} 
                strokeWidth={1.5} 
              />
            </button>
          </div>

        </div>

        {/* iOS/Android style swipe indicator bar */}
        <div 
          onClick={onUnlock}
          className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/20 rounded-full cursor-pointer hover:bg-white/45 transition duration-200" 
        />

      </div>
    </motion.div>
  );
}
