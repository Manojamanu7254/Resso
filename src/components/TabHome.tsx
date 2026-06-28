/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Play, 
  Heart, 
  History, 
  Music, 
  Flame, 
  Coffee, 
  Compass, 
  Music3,
  Sparkles
} from "lucide-react";
import { Track } from "../types";

interface TabHomeProps {
  onPlayTrack: (track: Track) => void;
  favorites: Track[];
  recentlyPlayed: Track[];
  allTracks: Track[];
}

export default function TabHome({
  onPlayTrack,
  favorites,
  recentlyPlayed,
  allTracks
}: TabHomeProps) {
  const [greeting, setGreeting] = useState("Hello");

  useEffect(() => {
    const hr = new Date().getHours();
    if (hr < 12) setGreeting("Good Morning");
    else if (hr < 17) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");
  }, []);

  // Filter default tracks for mood presets
  const lofiTracks = allTracks.filter(t => t.artist === "Lofi Dreamer");
  const synthTracks = allTracks.filter(t => t.artist === "CyberVibe");
  const acousticTracks = allTracks.filter(t => t.artist === "Oakwood");
  const ambientTracks = allTracks.filter(t => t.artist === "Stellaris");

  const moods = [
    {
      id: "mood-lofi",
      name: "Late Night Beats",
      desc: "Relaxing lofi coffee sessions",
      tracks: lofiTracks,
      color: "from-amber-500/25 to-orange-600/30 border-orange-500/20",
      icon: <Coffee className="w-5 h-5 text-orange-400" />
    },
    {
      id: "mood-synth",
      name: "Cyberpunk Ride",
      desc: "Synthesizers & neon horizons",
      tracks: synthTracks,
      color: "from-indigo-500/25 to-pink-600/30 border-indigo-500/20",
      icon: <Flame className="w-5 h-5 text-indigo-400" />
    },
    {
      id: "mood-acoustic",
      name: "Forest Solitude",
      desc: "Indie acoustic guitar loops",
      tracks: acousticTracks,
      color: "from-emerald-500/25 to-teal-600/30 border-emerald-500/20",
      icon: <Music3 className="w-5 h-5 text-emerald-400" />
    },
    {
      id: "mood-cosmic",
      name: "Deep Space",
      desc: "Ethereal ambient soundscapes",
      tracks: ambientTracks,
      color: "from-violet-500/25 to-fuchsia-600/30 border-violet-500/20",
      icon: <Compass className="w-5 h-5 text-violet-400" />
    }
  ];

  const handlePlayMood = (tracks: Track[]) => {
    if (tracks.length > 0) {
      onPlayTrack(tracks[0]);
    }
  };

  return (
    <div className="flex-1 w-full overflow-y-auto px-5 pb-36 pt-4 scrollbar-none select-none">
      {/* Greeting and Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">{greeting}</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Offline Premium Studio</p>
        </div>
        <div className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-indigo-400">
          <Sparkles className="w-4 h-4 animate-pulse" />
        </div>
      </div>

      {/* Featured Banner Hero Card */}
      <div className="relative rounded-3xl overflow-hidden mt-6 bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-950 border border-indigo-500/20 shadow-xl p-5 flex items-center justify-between">
        <div className="absolute inset-0 bg-cover bg-center opacity-10 mix-blend-overlay pointer-events-none" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop')" }} />
        <div className="text-left max-w-[65%] z-10">
          <span className="text-[8px] font-extrabold tracking-widest text-indigo-300 bg-indigo-950 px-2.5 py-1 rounded-full border border-indigo-500/30 uppercase">Curated Feed</span>
          <h2 className="text-base font-extrabold text-white tracking-tight mt-2.5 leading-snug">Resso Offline Vibe of the Day</h2>
          <p className="text-[10px] text-slate-300 mt-1 leading-normal">Immerse yourself in dynamic synced lyrics and full spectrum visualizers.</p>
        </div>
        <button 
          onClick={() => handlePlayMood(allTracks)}
          className="w-12 h-12 rounded-full bg-white text-black hover:scale-105 active:scale-95 transition flex items-center justify-center shadow-lg z-10 flex-shrink-0"
        >
          <Play className="w-5 h-5 fill-black text-black translate-x-0.5" />
        </button>
      </div>

      {/* Resso Quick Mood Cards */}
      <div className="mt-8">
        <h3 className="text-sm font-extrabold tracking-wider text-slate-400 uppercase">Mood Stations</h3>
        <div className="grid grid-cols-2 gap-3 mt-3">
          {moods.map((mood) => (
            <div 
              key={mood.id}
              onClick={() => handlePlayMood(mood.tracks)}
              className={`flex flex-col items-start justify-between p-4 rounded-3xl border bg-gradient-to-br cursor-pointer hover:scale-[1.02] active:scale-98 transition shadow-lg text-left ${mood.color}`}
            >
              <div className="w-9 h-9 rounded-2xl bg-black/30 flex items-center justify-center">
                {mood.icon}
              </div>
              <div className="mt-6">
                <h4 className="text-xs font-bold text-white tracking-wide">{mood.name}</h4>
                <p className="text-[9px] text-slate-400 mt-0.5 leading-snug line-clamp-1">{mood.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recently Played */}
      {recentlyPlayed.length > 0 && (
        <div className="mt-8 text-left">
          <div className="flex items-center gap-2 text-slate-400">
            <History className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-extrabold tracking-wider uppercase">Recently Played</h3>
          </div>
          <div className="flex flex-col gap-2.5 mt-3">
            {recentlyPlayed.slice(0, 4).map((track) => (
              <div 
                key={track.id}
                onClick={() => onPlayTrack(track)}
                className="flex items-center gap-3 bg-slate-900/45 hover:bg-slate-900/80 border border-slate-800/30 p-2.5 rounded-2xl cursor-pointer transition"
              >
                <img 
                  src={track.cover} 
                  alt={track.title}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-xl object-cover shadow"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-white truncate">{track.title}</h4>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">{track.artist}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-950 hover:bg-indigo-600 hover:text-white text-slate-400 flex items-center justify-center transition">
                  <Play className="w-3.5 h-3.5 fill-current translate-x-0.5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Featured Recommendations */}
      <div className="mt-8 text-left">
        <div className="flex items-center gap-2 text-slate-400">
          <Music className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-extrabold tracking-wider uppercase">Offline Library Hits</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3">
          {allTracks.slice(0, 4).map((track) => (
            <div 
              key={track.id}
              onClick={() => onPlayTrack(track)}
              className="bg-slate-900/35 hover:bg-slate-900/70 border border-slate-800/40 p-3 rounded-2xl cursor-pointer transition text-left group"
            >
              <div className="relative rounded-xl overflow-hidden aspect-square border border-white/5">
                <img 
                  src={track.cover} 
                  alt={track.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition duration-300">
                  <div className="w-9 h-9 rounded-full bg-indigo-500 text-white flex items-center justify-center shadow">
                    <Play className="w-4 h-4 fill-white translate-x-0.5" />
                  </div>
                </div>
              </div>
              <h4 className="text-xs font-bold text-white truncate mt-2.5">{track.title}</h4>
              <p className="text-[9px] text-slate-400 truncate mt-0.5">{track.artist}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
