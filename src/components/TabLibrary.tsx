/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { 
  FolderOpen, 
  Plus, 
  Trash2, 
  Play, 
  Music, 
  Heart, 
  Sparkles, 
  UploadCloud,
  FileAudio,
  FolderSync
} from "lucide-react";
import { Track, Playlist } from "../types";

interface TabLibraryProps {
  allTracks: Track[];
  onPlayTrack: (track: Track) => void;
  onImportTracks: (tracks: Track[]) => void;
  playlists: Playlist[];
  onCreatePlaylist: (name: string) => void;
  onDeletePlaylist: (id: string) => void;
  onAddTrackToPlaylist: (playlistId: string, trackId: string) => void;
  onRemoveTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  favorites: Track[];
}

export default function TabLibrary({
  allTracks,
  onPlayTrack,
  onImportTracks,
  playlists,
  onCreatePlaylist,
  onDeletePlaylist,
  onAddTrackToPlaylist,
  onRemoveTrackFromPlaylist,
  favorites
}: TabLibraryProps) {
  // Sub-tabs: "tracks" | "playlists" | "scanner"
  const [libTab, setLibTab] = useState<"tracks" | "playlists" | "scanner">("tracks");
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlaylistName.trim()) {
      onCreatePlaylist(newPlaylistName.trim());
      setNewPlaylistName("");
      setIsCreating(false);
    }
  };

  // Local File Scanners (Real Audio files importing using Blob URLs)
  const handleAudioFiles = (files: FileList) => {
    const newTracks: Track[] = [];
    
    // Aesthetic cover placeholders
    const coverUrls = [
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1507838153414-b4b713384a76?q=80&w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop"
    ];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith("audio/")) continue;

      // Clean up track title from file name
      let cleanName = file.name.replace(/\.[^/.]+$/, ""); // strip extension
      let artist = "Local Artist";
      let title = cleanName;

      // split by common delimiters: "Artist - Title" or "Artist - Title"
      const parts = cleanName.split(/ - | – /);
      if (parts.length > 1) {
        artist = parts[0].trim();
        title = parts.slice(1).join(" - ").trim();
      }

      // Generate local Object URL (HTML5 Blob URL)
      const objectUrl = URL.createObjectURL(file);
      const randomCover = coverUrls[Math.floor(Math.random() * coverUrls.length)];

      newTracks.push({
        id: `local-${Date.now()}-${i}`,
        title,
        artist,
        album: "Scanned Device File",
        duration: 0, // Duration updates dynamically when loaded into HTMLAudioElement
        src: objectUrl,
        cover: randomCover,
        isLocal: true,
        lyrics: `[00:00] (Music playing from scanned local file)\n[00:05] ${title} - ${artist}\n[00:15] Offline streaming active...`
      });
    }

    if (newTracks.length > 0) {
      onImportTracks(newTracks);
      setLibTab("tracks");
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleAudioFiles(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleAudioFiles(e.target.files);
    }
  };

  // Scanned tracks
  const localScannedTracks = allTracks.filter(t => t.isLocal);

  const selectedPlaylist = playlists.find(p => p.id === selectedPlaylistId);

  return (
    <div className="flex-1 w-full overflow-y-auto px-5 pb-36 pt-4 scrollbar-none select-none text-left">
      {/* Header */}
      <h1 className="text-2xl font-extrabold tracking-tight text-white">Your Library</h1>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Scanned files & offline playlists</p>

      {/* Library Sub-Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-900 mt-5 pb-3">
        <button
          onClick={() => { setLibTab("tracks"); setSelectedPlaylistId(null); }}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
            libTab === "tracks" && !selectedPlaylistId
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/10"
              : "bg-slate-900/40 text-slate-400 hover:text-slate-200"
          }`}
        >
          All Tracks ({allTracks.length})
        </button>
        <button
          onClick={() => { setLibTab("playlists"); setSelectedPlaylistId(null); }}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
            libTab === "playlists" || selectedPlaylistId
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/10"
              : "bg-slate-900/40 text-slate-400 hover:text-slate-200"
          }`}
        >
          Playlists ({playlists.length})
        </button>
        <button
          onClick={() => { setLibTab("scanner"); setSelectedPlaylistId(null); }}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
            libTab === "scanner"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/10"
              : "bg-slate-900/40 text-slate-400 hover:text-slate-200"
          }`}
        >
          <FolderSync className="w-3.5 h-3.5" />
          <span>Device Scan</span>
        </button>
      </div>

      {/* VIEW: Playlist Detail View */}
      {selectedPlaylistId && selectedPlaylist ? (
        <div className="mt-5 animate-fade-in">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSelectedPlaylistId(null)}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition"
            >
              ← Back to Playlists
            </button>
            <button
              onClick={() => {
                onDeletePlaylist(selectedPlaylist.id);
                setSelectedPlaylistId(null);
              }}
              className="text-slate-500 hover:text-rose-500 transition p-1.5 rounded-full hover:bg-rose-500/10"
              title="Delete Playlist"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Playlist Info Banner */}
          <div className="mt-4 bg-gradient-to-br from-indigo-900/40 to-slate-900/60 p-5 rounded-3xl border border-indigo-500/15 flex items-center gap-4 shadow">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${selectedPlaylist.coverColor} flex items-center justify-center text-white/80 font-black shadow-lg`}>
              {selectedPlaylist.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white tracking-wide">{selectedPlaylist.name}</h3>
              <p className="text-[10px] text-slate-400 font-mono mt-1 uppercase tracking-wider">{selectedPlaylist.trackIds.length} Songs Loaded</p>
            </div>
          </div>

          {/* Tracks inside playlist */}
          <div className="mt-6">
            <h4 className="text-xs font-extrabold text-slate-400 tracking-wider uppercase mb-3">Track List</h4>
            {selectedPlaylist.trackIds.length > 0 ? (
              <div className="flex flex-col gap-2">
                {selectedPlaylist.trackIds.map((trackId) => {
                  const tr = allTracks.find((t) => t.id === trackId);
                  if (!tr) return null;
                  return (
                    <div
                      key={tr.id}
                      className="flex items-center gap-3 bg-slate-900/45 hover:bg-slate-900/80 p-2.5 rounded-2xl border border-slate-800/20 group"
                    >
                      <img
                        src={tr.cover}
                        alt={tr.title}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-xl object-cover"
                      />
                      <div className="flex-1 min-w-0" onClick={() => onPlayTrack(tr)}>
                        <h4 className="text-xs font-bold text-white truncate group-hover:text-indigo-400 transition cursor-pointer">{tr.title}</h4>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">{tr.artist}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onPlayTrack(tr)}
                          className="p-1.5 rounded-full hover:bg-indigo-500/20 text-indigo-400 transition"
                        >
                          <Play className="w-4 h-4 fill-current" />
                        </button>
                        <button
                          onClick={() => onRemoveTrackFromPlaylist(selectedPlaylist.id, tr.id)}
                          className="p-1.5 rounded-full hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 transition"
                          title="Remove from playlist"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-slate-500 gap-2.5 bg-slate-900/20 rounded-2xl border border-dashed border-slate-800">
                <Music className="w-8 h-8 text-slate-600" />
                <p className="text-xs font-bold text-slate-400">Playlist is empty</p>
                <p className="text-[10px] text-slate-500 max-w-[200px] text-center leading-normal">Go to "All Tracks" subtab and add songs to this playlist</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* VIEW 2A: All Tracks Sub-Tab */}
          {libTab === "tracks" && (
            <div className="mt-5 animate-fade-in flex flex-col gap-4">
              
              {/* Scan Counter Banner */}
              {localScannedTracks.length > 0 && (
                <div className="bg-emerald-950/40 border border-emerald-900/35 px-4 py-3 rounded-2xl flex items-center justify-between shadow">
                  <div className="flex items-center gap-2.5 text-left">
                    <FolderOpen className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h4 className="text-xs font-bold text-white">Imported Device Files</h4>
                      <p className="text-[10px] text-slate-400">{localScannedTracks.length} tracks scanned successfully offline</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-emerald-400 font-mono">Real-time MP3</span>
                </div>
              )}

              {/* Master Tracks List */}
              <div className="flex flex-col gap-2.5">
                {allTracks.map((tr) => (
                  <div
                    key={tr.id}
                    className="flex items-center gap-3 bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/30 p-2.5 rounded-2xl transition group"
                  >
                    <img
                      src={tr.cover}
                      alt={tr.title}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-xl object-cover shadow"
                    />
                    <div className="flex-1 min-w-0" onClick={() => onPlayTrack(tr)}>
                      <h4 className="text-xs font-bold text-white truncate group-hover:text-indigo-400 transition cursor-pointer">{tr.title}</h4>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5">{tr.artist} {tr.isLocal && <span className="ml-1.5 text-[8px] text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-900/50">LOCAL</span>}</p>
                    </div>

                    {/* Playlist Adder Selector Dropdown */}
                    <div className="flex items-center gap-2">
                      {playlists.length > 0 && (
                        <select
                          onChange={(e) => {
                            if (e.target.value) {
                              onAddTrackToPlaylist(e.target.value, tr.id);
                              e.target.value = ""; // Reset
                            }
                          }}
                          className="bg-slate-950 border border-slate-800 text-[10px] font-bold text-slate-300 py-1 px-2.5 rounded-lg focus:outline-none focus:border-indigo-500 cursor-pointer"
                        >
                          <option value="">+ Add To...</option>
                          {playlists.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      )}
                      
                      <button
                        onClick={() => onPlayTrack(tr)}
                        className="w-8 h-8 rounded-full bg-slate-950 hover:bg-indigo-600 text-slate-400 hover:text-white flex items-center justify-center transition"
                      >
                        <Play className="w-3.5 h-3.5 fill-current translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 2B: Playlists Sub-Tab */}
          {libTab === "playlists" && (
            <div className="mt-5 animate-fade-in flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-extrabold tracking-wider text-slate-400 uppercase">My Playlists</span>
                <button
                  onClick={() => setIsCreating(!isCreating)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Playlist</span>
                </button>
              </div>

              {isCreating && (
                <form onSubmit={handleCreatePlaylist} className="bg-slate-900/60 p-4 rounded-3xl border border-slate-800/60 flex flex-col gap-3">
                  <h4 className="text-xs font-bold text-white">New Playlist Title</h4>
                  <input
                    type="text"
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    placeholder="Enter playlist name..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
                    >
                      Create
                    </button>
                  </div>
                </form>
              )}

              {playlists.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {playlists.map((playlist) => (
                    <div
                      key={playlist.id}
                      onClick={() => setSelectedPlaylistId(playlist.id)}
                      className="bg-slate-900/35 hover:bg-slate-900/75 border border-slate-800/40 p-4 rounded-3xl cursor-pointer hover:scale-[1.02] active:scale-98 transition flex flex-col items-start text-left group shadow-sm"
                    >
                      <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${playlist.coverColor} flex items-center justify-center text-white/80 font-black shadow`}>
                        {playlist.name.substring(0, 2).toUpperCase()}
                      </div>
                      <h4 className="text-xs font-bold text-white truncate mt-6 w-full group-hover:text-indigo-400 transition-colors">
                        {playlist.name}
                      </h4>
                      <p className="text-[9px] text-slate-400 mt-0.5">
                        {playlist.trackIds.length} Songs
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-slate-900/80 flex items-center justify-center border border-slate-800">
                    <Sparkles className="w-5 h-5 text-indigo-500" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-400">No Playlists Created</p>
                    <p className="text-xs text-slate-500 max-w-[200px] mt-1 mx-auto leading-normal">
                      Build custom folders for different moods. Click "Create Playlist" above to start!
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 2C: File Scanner Drag-Drop Upload Area */}
          {libTab === "scanner" && (
            <div className="mt-5 animate-fade-in flex flex-col gap-5">
              <div className="text-left">
                <h3 className="text-sm font-extrabold tracking-wider text-slate-300 uppercase">Device Music Scanning</h3>
                <p className="text-[10px] text-slate-400 leading-relaxed mt-1">
                  Drag and drop local MP3, FLAC, WAV, AAC or M4A audio files from your device storage. They will be loaded 100% locally via sandboxed browser Object Blobs, remaining completely offline!
                </p>
              </div>

              {/* Drag/Drop Canvas Container */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-[32px] py-14 px-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-4 ${
                  dragActive 
                    ? "border-indigo-500 bg-indigo-950/20 scale-102" 
                    : "border-slate-800 bg-slate-900/20 hover:bg-slate-900/40 hover:border-slate-700"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="audio/*"
                  onChange={handleFileInput}
                  className="hidden"
                />

                <div className="w-14 h-14 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                  <UploadCloud className="w-7 h-7" />
                </div>

                <div className="text-center">
                  <p className="text-xs font-bold text-white tracking-wide">Drag & Drop Audio Files Here</p>
                  <p className="text-[10px] text-slate-400 mt-1">or click to browse local folders</p>
                </div>

                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest bg-slate-950 px-2.5 py-1 rounded-full border border-slate-900">
                  Supports MP3, WAV, FLAC, M4A, AAC
                </span>
              </div>

              {/* Security info box */}
              <div className="bg-slate-900/40 border border-slate-800/40 rounded-3xl p-5 text-left flex items-start gap-3">
                <FileAudio className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-white">Privacy and Safety Guard</h4>
                  <p className="text-[10px] text-slate-400 leading-relaxed mt-1">
                    Your music files never leave your device. The applet processes metadata, album artwork gradients, and audio buffering entirely on your local CPU inside the browser container sandbox.
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
