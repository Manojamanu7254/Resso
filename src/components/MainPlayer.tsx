/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  ChevronDown, 
  Sliders, 
  Sparkles, 
  Heart, 
  SkipBack, 
  SkipForward, 
  Play, 
  Pause, 
  Shuffle, 
  Repeat, 
  Music, 
  Volume2, 
  Maximize2,
  FileText,
  Radio,
  Plus
} from "lucide-react";
import { Track, LyricsLine } from "../types";
import { audioEngineInstance } from "../utils/audioEngine";

interface MainPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  track: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (time: number) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  isShuffle: boolean;
  onToggleShuffle: () => void;
  repeatMode: "off" | "all" | "one";
  onToggleRepeatMode: () => void;
  onOpenEqualizer: () => void;
  onUpdateLyrics: (trackId: string, lyricsLrc: string) => void;
}

export default function MainPlayer({
  isOpen,
  onClose,
  track,
  isPlaying,
  currentTime,
  duration,
  onPlayPause,
  onNext,
  onPrev,
  onSeek,
  isFavorite,
  onToggleFavorite,
  isShuffle,
  onToggleShuffle,
  repeatMode,
  onToggleRepeatMode,
  onOpenEqualizer,
  onUpdateLyrics
}: MainPlayerProps) {
  // Player Sub-Views: "artwork" | "lyrics" | "visualizer"
  const [playerView, setPlayerView] = useState<"artwork" | "lyrics" | "visualizer">("artwork");
  const [lyricOffset, setLyricOffset] = useState<number>(0);
  const [isEditingLyrics, setIsEditingLyrics] = useState(false);
  const [pastedLyrics, setPastedLyrics] = useState("");
  const [cdRotateDeg, setCdRotateDeg] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lyricsContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasAnimRef = useRef<number | null>(null);

  // Rotation animation for CD Disc
  useEffect(() => {
    let animFrame: number;
    const rotate = () => {
      if (isPlaying) {
        setCdRotateDeg(prev => (prev + 0.5) % 360);
      }
      animFrame = requestAnimationFrame(rotate);
    };
    animFrame = requestAnimationFrame(rotate);
    return () => cancelAnimationFrame(animFrame);
  }, [isPlaying]);

  // Canvas Wave Visualizer Animation Loop
  useEffect(() => {
    if (playerView !== "visualizer" || !canvasRef.current || !isOpen) {
      if (canvasAnimRef.current) cancelAnimationFrame(canvasAnimRef.current);
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement?.clientWidth || 300;
      canvas.height = canvas.parentElement?.clientHeight || 300;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const draw = () => {
      canvasAnimRef.current = requestAnimationFrame(draw);
      const data = audioEngineInstance.getAnalyserData();
      
      // Clear with slight trailing fade effect
      ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (!data) {
        // Draw standard idle ambient wave
        ctx.beginPath();
        ctx.strokeStyle = "rgba(99, 102, 241, 0.4)";
        ctx.lineWidth = 2;
        for (let i = 0; i < canvas.width; i++) {
          const y = canvas.height / 2 + Math.sin(i * 0.02 + Date.now() * 0.003) * 15;
          if (i === 0) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.stroke();
        return;
      }

      const bufferLength = data.length;
      const width = canvas.width;
      const height = canvas.height;

      // Circular audio burst visualizer
      const centerX = width / 2;
      const centerY = height / 2;
      const baseRadius = Math.min(centerX, centerY) * 0.45;

      // Draw pulse glow matching energy of the bass
      let bassEnergy = 0;
      for (let i = 0; i < 10; i++) bassEnergy += data[i];
      bassEnergy = bassEnergy / 10;
      const pulseFactor = 1 + (bassEnergy / 255) * 0.22;

      const gradientGlow = ctx.createRadialGradient(centerX, centerY, baseRadius * 0.8, centerX, centerY, baseRadius * pulseFactor * 1.5);
      gradientGlow.addColorStop(0, "rgba(99, 102, 241, 0.05)");
      gradientGlow.addColorStop(0.5, "rgba(168, 85, 247, 0.1)");
      gradientGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradientGlow;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * pulseFactor * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Outer rings of glowing frequency lines
      const barCount = 72;
      for (let i = 0; i < barCount; i++) {
        const angle = (i / barCount) * Math.PI * 2;
        const dataIndex = Math.floor((i / barCount) * (bufferLength * 0.7));
        const val = data[dataIndex];
        const amplitude = (val / 255) * (baseRadius * 0.75);
        
        const x1 = centerX + Math.cos(angle) * baseRadius * pulseFactor;
        const y1 = centerY + Math.sin(angle) * baseRadius * pulseFactor;
        const x2 = centerX + Math.cos(angle) * (baseRadius * pulseFactor + amplitude);
        const y2 = centerY + Math.sin(angle) * (baseRadius * pulseFactor + amplitude);

        const hue = (i / barCount) * 360;
        ctx.strokeStyle = `hsla(${hue}, 85%, 65%, 0.85)`;
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Center vinyl artwork placeholder drawing
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * 0.9, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#111827";
      ctx.fillRect(centerX - baseRadius, centerY - baseRadius, baseRadius * 2, baseRadius * 2);
      
      // Draw records lines
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      for (let r = 10; r < baseRadius * 0.8; r += 12) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    };

    draw();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (canvasAnimRef.current) cancelAnimationFrame(canvasAnimRef.current);
    };
  }, [playerView, isOpen]);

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
    const adjustedTime = currentTime + lyricOffset;
    for (let i = 0; i < parsedLyrics.length; i++) {
      if (adjustedTime < parsedLyrics[i].time) {
        return i - 1;
      }
    }
    return parsedLyrics.length - 1;
  })();

  // Scrolling Lyrics automatically
  useEffect(() => {
    if (playerView !== "lyrics" || activeLyricIndex === -1 || !lyricsContainerRef.current) return;
    
    const container = lyricsContainerRef.current;
    const activeLineEl = container.children[activeLyricIndex] as HTMLElement;
    
    if (activeLineEl) {
      container.scrollTo({
        top: activeLineEl.offsetTop - container.clientHeight / 2 + activeLineEl.clientHeight / 2,
        behavior: "smooth"
      });
    }
  }, [activeLyricIndex, playerView]);

  // Helper formatting seconds
  const formatTime = (secs: number) => {
    if (isNaN(secs)) return "0:00";
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  if (!isOpen || !track) return null;

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleLyricsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateLyrics(track.id, pastedLyrics);
    setIsEditingLyrics(false);
  };

  // Generate dynamic gradient colors depending on active cover image
  const cardGradientStyles = {
    background: `linear-gradient(to bottom, rgba(13, 13, 25, 0.95), rgba(0,0,0,0.99))`
  };

  return (
    <div 
      id="main-player-panel"
      className="absolute inset-0 bg-black text-white z-45 flex flex-col justify-between overflow-hidden animate-slide-up select-none"
      style={cardGradientStyles}
    >
      {/* Background Animated Gradient Aura */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center opacity-30 blur-3xl scale-125 transition-all duration-1000 pointer-events-none"
        style={{ backgroundImage: `url(${track.cover})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent z-0 pointer-events-none" />

      {/* Header Bar */}
      <div className="px-6 pt-5 flex items-center justify-between z-10">
        <button 
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition active:scale-95"
        >
          <ChevronDown className="w-5 h-5 text-white/80" />
        </button>

        <div className="text-center">
          <span className="text-[10px] font-bold tracking-[0.2em] text-indigo-400 uppercase">NOW PLAYING</span>
          <h2 className="text-xs font-semibold text-white/70 truncate max-w-[180px] mt-0.5">{track.album}</h2>
        </div>

        <button 
          onClick={onOpenEqualizer}
          className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition active:scale-95 text-indigo-400"
          title="Studio Equalizer"
        >
          <Sliders className="w-4 h-4" />
        </button>
      </div>

      {/* Segmented View Selector (Artwork | Lyrics | Visualizer) */}
      <div className="flex items-center justify-center gap-1.5 bg-black/40 border border-white/5 p-1 rounded-full w-fit mx-auto z-10 mt-3 shadow-lg">
        <button
          onClick={() => { setPlayerView("artwork"); setIsEditingLyrics(false); }}
          className={`flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[10px] font-bold tracking-wide uppercase transition-all duration-300 ${
            playerView === "artwork" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
          }`}
        >
          <Music className="w-3 h-3" />
          <span>Cover</span>
        </button>
        <button
          onClick={() => { setPlayerView("lyrics"); setIsEditingLyrics(false); }}
          className={`flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[10px] font-bold tracking-wide uppercase transition-all duration-300 ${
            playerView === "lyrics" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
          }`}
        >
          <FileText className="w-3 h-3" />
          <span>Lyrics</span>
        </button>
        <button
          onClick={() => { setPlayerView("visualizer"); setIsEditingLyrics(false); }}
          className={`flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[10px] font-bold tracking-wide uppercase transition-all duration-300 ${
            playerView === "visualizer" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
          }`}
        >
          <Radio className="w-3 h-3" />
          <span>Visuals</span>
        </button>
      </div>

      {/* Main Center Stage Viewports */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 relative z-10 w-full overflow-hidden mt-2">
        
        {/* VIEW 1: Artwork / CD Rotation */}
        {playerView === "artwork" && (
          <div className="flex flex-col items-center justify-center h-full w-full max-w-[280px]">
            {/* Spinning Record Sleeve */}
            <div className="relative w-64 h-64 md:w-72 md:h-72 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-white/5 flex items-center justify-center bg-zinc-950/80 p-1 group">
              {/* Grooves decoration */}
              <div className="absolute inset-2 rounded-full border border-white/5 pointer-events-none" />
              <div className="absolute inset-6 rounded-full border border-white/5 pointer-events-none" />
              <div className="absolute inset-10 rounded-full border border-white/5 pointer-events-none" />
              <div className="absolute inset-16 rounded-full border border-white/10 pointer-events-none" />

              {/* Inner cover image */}
              <div 
                className="w-44 h-44 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-black/80 transition-transform shadow-inner flex-shrink-0"
                style={{ 
                  transform: `rotate(${cdRotateDeg}deg)`,
                  transition: isPlaying ? "none" : "transform 0.5s ease" 
                }}
              >
                <img 
                  src={track.cover} 
                  alt={track.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Central spindle hole */}
              <div className="absolute w-5 h-5 rounded-full bg-slate-950 border-2 border-slate-800 shadow shadow-black flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              </div>
            </div>

            {/* Title / Artist Details */}
            <div className="text-center mt-7 w-full">
              <h1 className="text-xl font-extrabold tracking-tight text-white line-clamp-1">{track.title}</h1>
              <p className="text-sm font-medium text-slate-400 mt-1 line-clamp-1">{track.artist}</p>
            </div>
          </div>
        )}

        {/* VIEW 2: Interactive Synced Scrolling Lyrics */}
        {playerView === "lyrics" && (
          <div className="w-full h-full flex flex-col justify-between py-2">
            {!isEditingLyrics ? (
              <>
                {/* Lyrics listing */}
                <div 
                  ref={lyricsContainerRef}
                  className="flex-1 w-full overflow-y-auto flex flex-col gap-5 px-2 py-16 scroll-smooth scrollbar-none"
                  style={{ maskImage: "linear-gradient(to bottom, transparent, white 20%, white 80%, transparent)" }}
                >
                  {parsedLyrics.length > 0 ? (
                    parsedLyrics.map((line, idx) => (
                      <p
                        key={idx}
                        onClick={() => onSeek(line.time)}
                        className={`text-center text-sm md:text-base font-semibold leading-relaxed px-4 py-2 rounded-2xl cursor-pointer transition-all duration-300 origin-center ${
                          idx === activeLyricIndex
                            ? "text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 font-extrabold text-lg md:text-xl scale-105 drop-shadow-md bg-white/5 shadow-sm border border-white/5"
                            : "text-slate-500 hover:text-slate-300 hover:scale-102"
                        }`}
                      >
                        {line.text}
                      </p>
                    ))
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-4">
                      <FileText className="w-10 h-10 text-indigo-500/50" />
                      <div className="text-center">
                        <p className="text-sm font-bold text-slate-400">No Synced Lyrics Found</p>
                        <p className="text-xs text-slate-500 max-w-[200px] mt-1 mx-auto leading-normal">Paste standard timestamp lyrics (.LRC) to enjoy karaoke mode</p>
                      </div>
                      <button
                        onClick={() => {
                          setPastedLyrics(track.lyrics || "");
                          setIsEditingLyrics(true);
                        }}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Synced Lyrics</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Lyrics Time-Sync Calibration Buttons */}
                {parsedLyrics.length > 0 && (
                  <div className="flex items-center justify-between gap-4 bg-slate-950/40 p-2.5 rounded-2xl border border-white/5 mt-2">
                    <button
                      onClick={() => setLyricOffset(prev => prev - 0.5)}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white/5 hover:bg-white/10 text-indigo-400 transition"
                      title="Shift Lyrics Faster"
                    >
                      -0.5s Fast
                    </button>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Lyric Sync: {lyricOffset === 0 ? "Perfect" : `${lyricOffset > 0 ? "+" : ""}${lyricOffset.toFixed(1)}s`}
                    </span>
                    <button
                      onClick={() => setLyricOffset(prev => prev + 0.5)}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white/5 hover:bg-white/10 text-indigo-400 transition"
                      title="Shift Lyrics Slower"
                    >
                      +0.5s Delay
                    </button>
                  </div>
                )}
              </>
            ) : (
              /* Lyric editor form */
              <form onSubmit={handleLyricsSubmit} className="flex-1 w-full flex flex-col gap-3 justify-center">
                <div className="text-left">
                  <h3 className="text-sm font-bold text-white">Paste LRC Lyrics Format</h3>
                  <p className="text-[10px] text-slate-400 mt-1">Timestamps match exact moments: <code>[mm:ss.xx] Lyrics text</code></p>
                </div>
                <textarea
                  value={pastedLyrics}
                  onChange={(e) => setPastedLyrics(e.target.value)}
                  placeholder={`[00:00] Intro Music\n[00:12] Driving through the neon lights\n[00:16] Shadows chasing in the night`}
                  className="flex-1 min-h-[180px] bg-slate-950/80 border border-slate-800 p-3 rounded-2xl text-xs font-mono text-slate-300 focus:outline-none focus:border-indigo-500 resize-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingLyrics(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg"
                  >
                    Save Lyrics
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* VIEW 3: Immersive Web Audio Visualizer */}
        {playerView === "visualizer" && (
          <div className="w-full h-full flex flex-col justify-between py-2 relative">
            <div className="flex-1 w-full flex items-center justify-center relative min-h-[220px]">
              <canvas 
                ref={canvasRef} 
                className="w-full h-full rounded-3xl border border-white/5 bg-slate-950/30"
              />
              {/* Small instructions */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-black/60 backdrop-blur px-3 py-1 rounded-full border border-white/5 text-[9px] font-bold text-indigo-400 tracking-wider uppercase pointer-events-none">
                <Sparkles className="w-3 h-3 animate-pulse text-indigo-400" />
                <span>Web Audio Live Visuals</span>
              </div>
            </div>

            {/* Title overlay */}
            <div className="text-center mt-3">
              <h2 className="text-base font-extrabold text-white line-clamp-1">{track.title}</h2>
              <p className="text-xs text-indigo-400 font-semibold uppercase tracking-wider mt-0.5">Frequency Spectrum Analysis</p>
            </div>
          </div>
        )}

      </div>

      {/* Seekbar and Player Controls Section */}
      <div className="px-6 pb-6 pt-2 z-10 w-full flex flex-col gap-4">
        
        {/* Track duration labels & progress */}
        <div>
          <div className="relative group flex items-center h-4 cursor-pointer">
            <input 
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={(e) => onSeek(parseFloat(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer group-hover:h-1.5 transition-all outline-none accent-indigo-500"
            />
          </div>
          <div className="flex justify-between items-center text-[11px] font-mono font-bold text-slate-500 mt-1">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Action Controls Panel */}
        <div className="flex items-center justify-between gap-2 bg-slate-950/40 p-1.5 rounded-3xl border border-white/5 shadow-md">
          {/* Shuffle Mode */}
          <button 
            onClick={onToggleShuffle}
            className={`p-2.5 rounded-full hover:bg-white/5 active:scale-90 transition ${
              isShuffle ? "text-indigo-400" : "text-slate-500"
            }`}
            title="Shuffle"
          >
            <Shuffle className="w-4.5 h-4.5" />
          </button>

          {/* Skip Back */}
          <button 
            onClick={onPrev}
            className="p-2.5 rounded-full hover:bg-white/5 active:scale-90 transition text-slate-300 hover:text-white"
            title="Previous Track"
          >
            <SkipBack className="w-5 h-5 fill-white/10" />
          </button>

          {/* Master Play Button with Glowing Ripples */}
          <button 
            onClick={onPlayPause}
            className="relative w-14 h-14 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition shadow-lg z-10"
            title="Play / Pause"
          >
            {isPlaying && (
              <>
                <span className="absolute inset-0 rounded-full bg-indigo-500/20 animate-ping [animation-duration:1.5s]" />
                <span className="absolute -inset-2 rounded-full bg-purple-500/15 animate-ping [animation-duration:2.5s]" />
              </>
            )}
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-black text-black" />
            ) : (
              <Play className="w-6 h-6 fill-black text-black translate-x-0.5" />
            )}
          </button>

          {/* Skip Forward */}
          <button 
            onClick={onNext}
            className="p-2.5 rounded-full hover:bg-white/5 active:scale-90 transition text-slate-300 hover:text-white"
            title="Next Track"
          >
            <SkipForward className="w-5 h-5 fill-white/10" />
          </button>

          {/* Repeat Mode Cycle */}
          <button 
            onClick={onToggleRepeatMode}
            className={`p-2.5 rounded-full hover:bg-white/5 active:scale-90 transition relative ${
              repeatMode !== "off" ? "text-indigo-400" : "text-slate-500"
            }`}
            title={`Repeat mode: ${repeatMode}`}
          >
            <Repeat className="w-4.5 h-4.5" />
            {repeatMode === "one" && (
              <span className="absolute top-1.5 right-1.5 w-3 h-3 bg-indigo-600 rounded-full text-[7px] font-extrabold text-white flex items-center justify-center scale-90">1</span>
            )}
          </button>
        </div>

        {/* Favorite & Lyrics Editor Shortcut Trigger footer */}
        <div className="flex items-center justify-between px-2 mt-1">
          <button 
            onClick={onToggleFavorite}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
          >
            <Heart className={`w-4 h-4 transition-all ${isFavorite ? "fill-rose-500 text-rose-500 animate-pulse" : ""}`} />
            <span>{isFavorite ? "Favorited" : "Favorite"}</span>
          </button>

          <button
            onClick={() => {
              setPlayerView("lyrics");
              setPastedLyrics(track.lyrics || "");
              setIsEditingLyrics(true);
            }}
            className="flex items-center gap-1 text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition tracking-wider uppercase bg-indigo-950/45 px-3 py-1.5 rounded-full border border-indigo-900/30"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Edit LRC Lyrics</span>
          </button>
        </div>

      </div>
    </div>
  );
}
