/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Play, Pause, SkipForward, Music } from "lucide-react";
import { Track } from "../types";

interface MiniPlayerProps {
  track: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onPlayPause: (e: React.MouseEvent) => void;
  onNext: (e: React.MouseEvent) => void;
  onClick: () => void;
}

export default function MiniPlayer({
  track,
  isPlaying,
  currentTime,
  duration,
  onPlayPause,
  onNext,
  onClick
}: MiniPlayerProps) {
  if (!track) return null;

  // Calculate circular stroke offset
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const progressPercent = duration > 0 ? (currentTime / duration) : 0;
  const strokeDashoffset = circumference - progressPercent * circumference;

  return (
    <div 
      id="mini-player-bar"
      onClick={onClick}
      className="absolute bottom-16 left-3 right-3 h-14 bg-slate-900/90 backdrop-blur-xl rounded-2xl border border-slate-800/80 shadow-2xl flex items-center justify-between px-3 cursor-pointer group hover:bg-slate-800/90 hover:border-slate-700/80 transition-all duration-300 z-30 select-none animate-fade-in"
    >
      {/* Track Art & Details */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <div className="relative w-9.5 h-9.5 rounded-xl overflow-hidden shadow-md border border-white/5 flex-shrink-0">
          <img 
            src={track.cover} 
            alt={track.title}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover ${isPlaying ? "animate-spin [animation-duration:12s]" : ""}`}
          />
        </div>
        <div className="text-left min-w-0">
          <h4 className="text-xs font-extrabold text-white truncate leading-snug group-hover:text-indigo-400 transition-colors">{track.title}</h4>
          <p className="text-[10px] font-medium text-slate-400 truncate mt-0.5">{track.artist}</p>
        </div>
      </div>

      {/* Play Controls and Circular Progress */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button 
          onClick={onPlayPause}
          className="relative w-8.5 h-8.5 flex items-center justify-center rounded-full hover:bg-white/5 active:scale-90 transition"
        >
          {/* Circular progress SVG */}
          <svg className="absolute w-8.5 h-8.5 transform -rotate-90">
            <circle
              cx="17"
              cy="17"
              r={radius}
              className="stroke-slate-800"
              strokeWidth="2"
              fill="transparent"
            />
            <circle
              cx="17"
              cy="17"
              r={radius}
              className="stroke-indigo-500 transition-all duration-300"
              strokeWidth="2"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>
          <div className="z-10 text-white">
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-white text-white" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-white text-white translate-x-0.5" />
            )}
          </div>
        </button>

        <button 
          onClick={onNext}
          className="p-2 text-slate-400 hover:text-white active:scale-90 transition rounded-full hover:bg-white/5"
        >
          <SkipForward className="w-4 h-4 fill-white/10" />
        </button>
      </div>
    </div>
  );
}
