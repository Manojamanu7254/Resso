/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Search, X, Music, Play, Disc } from "lucide-react";
import { Track } from "../types";

interface TabSearchProps {
  allTracks: Track[];
  onPlayTrack: (track: Track) => void;
}

export default function TabSearch({ allTracks, onPlayTrack }: TabSearchProps) {
  const [query, setQuery] = useState("");

  const handleClear = () => {
    setQuery("");
  };

  const filteredTracks = allTracks.filter((track) => {
    const q = query.toLowerCase();
    return (
      track.title.toLowerCase().includes(q) ||
      track.artist.toLowerCase().includes(q) ||
      track.album.toLowerCase().includes(q)
    );
  });

  const genres = [
    { name: "Lofi Beats", query: "lofi", bg: "from-orange-500/20 to-amber-600/20 text-orange-400 border-orange-500/20" },
    { name: "Acoustic", query: "acoustic", bg: "from-emerald-500/20 to-teal-600/20 text-emerald-400 border-emerald-500/20" },
    { name: "Synthwave", query: "cyber", bg: "from-indigo-500/20 to-pink-600/20 text-indigo-400 border-indigo-500/20" },
    { name: "Ambient", query: "stellaris", bg: "from-violet-500/20 to-fuchsia-600/20 text-violet-400 border-violet-500/20" }
  ];

  return (
    <div className="flex-1 w-full overflow-y-auto px-5 pb-36 pt-4 scrollbar-none select-none">
      {/* Header */}
      <h1 className="text-2xl font-extrabold tracking-tight text-white text-left">Search Music</h1>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 text-left">Explore your offline library</p>

      {/* Modern Search Input Container */}
      <div className="relative mt-5">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search songs, albums, or artists..."
          className="w-full bg-slate-900 border border-slate-800/80 rounded-2xl py-3.5 pl-11 pr-11 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all shadow-lg"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 transition"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {query === "" ? (
        /* Genre category grids if query is empty */
        <div className="mt-8 text-left">
          <h3 className="text-sm font-extrabold tracking-wider text-slate-400 uppercase">Browse Categories</h3>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {genres.map((g) => (
              <div
                key={g.name}
                onClick={() => setQuery(g.query)}
                className={`flex flex-col justify-end p-5 h-24 rounded-3xl border bg-gradient-to-br cursor-pointer hover:scale-[1.02] active:scale-98 transition shadow ${g.bg}`}
              >
                <span className="text-xs font-bold tracking-wide">{g.name}</span>
                <span className="text-[9px] text-slate-400 mt-1 uppercase tracking-widest font-semibold font-mono">Select Genre</span>
              </div>
            ))}
          </div>

          {/* Tips box */}
          <div className="mt-8 bg-slate-900/40 border border-slate-800/40 rounded-3xl p-5 text-left">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Disc className="w-4 h-4 text-indigo-400 animate-spin [animation-duration:8s]" />
              <span>Offline Search Engine</span>
            </h4>
            <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
              Our offline index matches text queries locally without internet. Go to the Library tab to import folders or select individual tracks from your device storage!
            </p>
          </div>
        </div>
      ) : (
        /* Filtered track list if query is entered */
        <div className="mt-8 text-left">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-extrabold tracking-wider uppercase">Search Results</span>
            <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-950 px-2.5 py-0.5 rounded-full border border-indigo-900/30">
              {filteredTracks.length} Matched
            </span>
          </div>

          {filteredTracks.length > 0 ? (
            <div className="flex flex-col gap-2.5 mt-4">
              {filteredTracks.map((track) => (
                <div
                  key={track.id}
                  onClick={() => onPlayTrack(track)}
                  className="flex items-center gap-3 bg-slate-900/45 hover:bg-slate-900/80 border border-slate-800/30 p-2.5 rounded-2xl cursor-pointer transition group"
                >
                  <img
                    src={track.cover}
                    alt={track.title}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-xl object-cover shadow"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate group-hover:text-indigo-400 transition-colors">
                      {track.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">
                      {track.artist} — {track.album}
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-slate-950 hover:bg-indigo-600 hover:text-white text-slate-400 flex items-center justify-center transition">
                    <Play className="w-3.5 h-3.5 fill-current translate-x-0.5" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-4">
              <div className="w-12 h-12 rounded-full bg-slate-900/80 flex items-center justify-center border border-slate-800">
                <Music className="w-5 h-5 text-slate-400" />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-slate-400">No Tracks Found</p>
                <p className="text-xs text-slate-500 max-w-[220px] mt-1 mx-auto leading-normal">
                  No matching files found. Check your search spelling or scan additional audio files under Library.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
