/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Home, 
  Search, 
  Library, 
  Sliders, 
  Smartphone, 
  Lock,
  ChevronUp
} from "lucide-react";

import { Track, Playlist } from "./types";
import { DEFAULT_TRACKS } from "./data/defaultTracks";
import PhoneFrame from "./components/PhoneFrame";
import Lockscreen from "./components/Lockscreen";
import MainPlayer from "./components/MainPlayer";
import MiniPlayer from "./components/MiniPlayer";
import TabHome from "./components/TabHome";
import TabSearch from "./components/TabSearch";
import TabLibrary from "./components/TabLibrary";
import EqualizerModal from "./components/EqualizerModal";
import { audioEngineInstance } from "./utils/audioEngine";

export default function App() {
  // Navigation & Frame States
  const [activeTab, setActiveTab] = useState<"home" | "search" | "library">("home");
  const [isMobileMode, setIsMobileMode] = useState(true); // Default to gorgeous smartphone frame
  const [isLocked, setIsLocked] = useState(false);
  const [isMainPlayerOpen, setIsMainPlayerOpen] = useState(false);
  const [isEqualizerOpen, setIsEqualizerOpen] = useState(false);

  // Audio Engine Core States
  const [allTracks, setAllTracks] = useState<Track[]>(() => {
    const saved = localStorage.getItem("resso_scanned_tracks");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Combine preloaded tracks and saved scanned local tracks
        return [...DEFAULT_TRACKS, ...parsed];
      } catch (e) {
        return DEFAULT_TRACKS;
      }
    }
    return DEFAULT_TRACKS;
  });
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Playback Preference States
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<"off" | "all" | "one">("all");

  // Playlists, Favorites, and Recently Played state persistence
  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    const saved = localStorage.getItem("resso_playlists");
    return saved ? JSON.parse(saved) : [
      { id: "p-1", name: "Gym Energy Boost", trackIds: ["track-1"], coverColor: "from-rose-500 to-indigo-600" },
      { id: "p-2", name: "Lofi Study Session", trackIds: ["track-2"], coverColor: "from-amber-400 to-orange-600" }
    ];
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("resso_favorites");
    return saved ? JSON.parse(saved) : [];
  });

  const [recentlyPlayedIds, setRecentlyPlayedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("resso_recent_played");
    return saved ? JSON.parse(saved) : [];
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = allTracks[currentTrackIndex] || null;

  // Sync state changes to localStorage
  useEffect(() => {
    const localOnly = allTracks.filter(t => t.isLocal);
    localStorage.setItem("resso_scanned_tracks", JSON.stringify(localOnly));
  }, [allTracks]);

  useEffect(() => {
    localStorage.setItem("resso_playlists", JSON.stringify(playlists));
  }, [playlists]);

  useEffect(() => {
    localStorage.setItem("resso_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("resso_recent_played", JSON.stringify(recentlyPlayedIds));
  }, [recentlyPlayedIds]);

  // Audio element listeners syncing
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Reset progress when track changes
    setCurrentTime(0);
    setDuration(0);

    if (currentTrack) {
      audio.src = currentTrack.src;
      // If audio is playing, buffer and play immediately
      if (isPlaying) {
        audio.play().catch(err => {
          if (err.name !== "AbortError") {
            console.warn("Autoplay blocked or playback interrupted:", err);
            setIsPlaying(false);
          }
        });
      }
    }
  }, [currentTrackIndex]);

  // Setup Web Audio on first user gesture
  const ensureAudioEngineInit = () => {
    if (audioRef.current) {
      audioEngineInstance.init(audioRef.current);
      audioEngineInstance.resume();
    }
  };

  const handlePlayPause = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    ensureAudioEngineInit();

    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => {
        setIsPlaying(true);
        // Register to Recently Played
        setRecentlyPlayedIds(prev => {
          const filtered = prev.filter(id => id !== currentTrack.id);
          return [currentTrack.id, ...filtered].slice(0, 10);
        });
      }).catch(err => {
        if (err.name !== "AbortError") {
          console.error("Audio playback error:", err);
        }
      });
    }
  };

  const handleNext = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    ensureAudioEngineInit();

    if (allTracks.length === 0) return;

    let nextIndex = currentTrackIndex;
    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * allTracks.length);
    } else {
      nextIndex = (currentTrackIndex + 1) % allTracks.length;
    }
    
    setCurrentTrackIndex(nextIndex);
    setIsPlaying(true);
  };

  const handlePrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    ensureAudioEngineInit();

    if (allTracks.length === 0) return;

    let prevIndex = currentTrackIndex;
    if (isShuffle) {
      prevIndex = Math.floor(Math.random() * allTracks.length);
    } else {
      prevIndex = currentTrackIndex - 1;
      if (prevIndex < 0) prevIndex = allTracks.length - 1;
    }

    setCurrentTrackIndex(prevIndex);
    setIsPlaying(true);
  };

  const handleSeek = (time: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handlePlayTrack = (track: Track) => {
    ensureAudioEngineInit();
    const idx = allTracks.findIndex(t => t.id === track.id);
    if (idx !== -1) {
      if (idx === currentTrackIndex) {
        if (!isPlaying) {
          handlePlayPause();
        }
      } else {
        setCurrentTrackIndex(idx);
        setIsPlaying(true);
        // Register to Recents
        setRecentlyPlayedIds(prev => {
          const filtered = prev.filter(id => id !== track.id);
          return [track.id, ...filtered].slice(0, 10);
        });
      }
    }
  };

  const handleImportTracks = (newTracks: Track[]) => {
    // Append scanned device files to the current list
    setAllTracks(prev => [...prev, ...newTracks]);
    // Immediately play the first newly imported track
    const newTrackIndex = allTracks.length;
    setCurrentTrackIndex(newTrackIndex);
    setIsPlaying(true);
  };

  // Favorites hearting
  const handleToggleFavorite = () => {
    if (!currentTrack) return;
    const isFav = favorites.includes(currentTrack.id);
    if (isFav) {
      setFavorites(prev => prev.filter(id => id !== currentTrack.id));
    } else {
      setFavorites(prev => [...prev, currentTrack.id]);
    }
  };

  // Custom Playlists callbacks
  const handleCreatePlaylist = (name: string) => {
    const gradients = [
      "from-rose-500 to-indigo-600",
      "from-amber-400 to-orange-600",
      "from-emerald-400 to-teal-600",
      "from-indigo-500 to-purple-600",
      "from-pink-500 to-violet-600"
    ];
    const newPlaylist: Playlist = {
      id: `p-${Date.now()}`,
      name,
      trackIds: [],
      coverColor: gradients[Math.floor(Math.random() * gradients.length)]
    };
    setPlaylists(prev => [...prev, newPlaylist]);
  };

  const handleDeletePlaylist = (id: string) => {
    setPlaylists(prev => prev.filter(p => p.id !== id));
  };

  const handleAddTrackToPlaylist = (playlistId: string, trackId: string) => {
    setPlaylists(prev => prev.map(p => {
      if (p.id === playlistId) {
        if (!p.trackIds.includes(trackId)) {
          return { ...p, trackIds: [...p.trackIds, trackId] };
        }
      }
      return p;
    }));
  };

  const handleRemoveTrackFromPlaylist = (playlistId: string, trackId: string) => {
    setPlaylists(prev => prev.map(p => {
      if (p.id === playlistId) {
        return { ...p, trackIds: p.trackIds.filter(id => id !== trackId) };
      }
      return p;
    }));
  };

  // Updatable lyrics from main player
  const handleUpdateLyrics = (trackId: string, lyricsLrc: string) => {
    setAllTracks(prev => prev.map(t => {
      if (t.id === trackId) {
        return { ...t, lyrics: lyricsLrc };
      }
      return t;
    }));
  };

  // Generate lists for Sub components
  const favTracks = allTracks.filter(t => favorites.includes(t.id));
  const recentTracks = recentlyPlayedIds
    .map(id => allTracks.find(t => t.id === id))
    .filter((t): t is Track => !!t);

  return (
    <PhoneFrame
      isMobileMode={isMobileMode}
      setIsMobileMode={setIsMobileMode}
      onLockScreen={() => setIsLocked(true)}
      isLocked={isLocked}
    >
      {/* Hidden Audio Player Element */}
      <audio
        ref={audioRef}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onDurationChange={() => {
          if (audioRef.current && audioRef.current.duration) {
            setDuration(audioRef.current.duration);
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current && audioRef.current.duration && currentTrack && currentTrack.duration === 0) {
            // Update duration dynamically for newly imported files
            const durationSecs = audioRef.current.duration;
            setAllTracks(prev => prev.map(t => {
              if (t.id === currentTrack.id) {
                return { ...t, duration: durationSecs };
              }
              return t;
            }));
          }
        }}
        onEnded={() => {
          if (repeatMode === "one") {
            if (audioRef.current) {
              audioRef.current.currentTime = 0;
              audioRef.current.play().catch(err => {
                if (err.name !== "AbortError") {
                  console.error("Audio replay error:", err);
                }
              });
            }
          } else {
            handleNext();
          }
        }}
      />

      {/* Main Content Area Container */}
      <div id="main-content-layout" className="w-full h-full flex flex-col justify-between bg-black relative overflow-hidden">
        
        {/* Header (Tabs router) */}
        {activeTab === "home" && (
          <TabHome
            onPlayTrack={handlePlayTrack}
            favorites={favTracks}
            recentlyPlayed={recentTracks}
            allTracks={allTracks}
          />
        )}

        {activeTab === "search" && (
          <TabSearch
            allTracks={allTracks}
            onPlayTrack={handlePlayTrack}
          />
        )}

        {activeTab === "library" && (
          <TabLibrary
            allTracks={allTracks}
            onPlayTrack={handlePlayTrack}
            onImportTracks={handleImportTracks}
            playlists={playlists}
            onCreatePlaylist={handleCreatePlaylist}
            onDeletePlaylist={handleDeletePlaylist}
            onAddTrackToPlaylist={handleAddTrackToPlaylist}
            onRemoveTrackFromPlaylist={handleRemoveTrackFromPlaylist}
            favorites={favTracks}
          />
        )}

        {/* Float Mini-Player Above bottom tab navigation bar */}
        {!isMainPlayerOpen && !isLocked && currentTrack && (
          <MiniPlayer
            track={currentTrack}
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={duration}
            onPlayPause={handlePlayPause}
            onNext={handleNext}
            onClick={() => setIsMainPlayerOpen(true)}
          />
        )}

        {/* Bottom Tab Bar navigation buttons */}
        {!isLocked && (
          <div id="tab-nav-bar" className="absolute bottom-0 left-0 w-full h-16 bg-slate-950/80 backdrop-blur-xl border-t border-slate-900/60 flex items-center justify-around z-20 px-4">
            <button
              id="tab-home-trigger"
              onClick={() => { ensureAudioEngineInit(); setActiveTab("home"); }}
              className={`flex flex-col items-center justify-center gap-1.5 transition ${
                activeTab === "home" ? "text-indigo-400 font-bold" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Home className="w-5.5 h-5.5" />
              <span className="text-[10px] uppercase tracking-wider">Home</span>
            </button>

            <button
              id="tab-search-trigger"
              onClick={() => { ensureAudioEngineInit(); setActiveTab("search"); }}
              className={`flex flex-col items-center justify-center gap-1.5 transition ${
                activeTab === "search" ? "text-indigo-400 font-bold" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Search className="w-5.5 h-5.5" />
              <span className="text-[10px] uppercase tracking-wider">Search</span>
            </button>

            <button
              id="tab-library-trigger"
              onClick={() => { ensureAudioEngineInit(); setActiveTab("library"); }}
              className={`flex flex-col items-center justify-center gap-1.5 transition ${
                activeTab === "library" ? "text-indigo-400 font-bold" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Library className="w-5.5 h-5.5" />
              <span className="text-[10px] uppercase tracking-wider">Library</span>
            </button>
          </div>
        )}

        {/* Interactive Overlays */}
        
        {/* Full screen Player */}
        <MainPlayer
          isOpen={isMainPlayerOpen && !isLocked}
          onClose={() => setIsMainPlayerOpen(false)}
          track={currentTrack}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          onPlayPause={handlePlayPause}
          onNext={handleNext}
          onPrev={handlePrev}
          onSeek={handleSeek}
          isFavorite={currentTrack ? favorites.includes(currentTrack.id) : false}
          onToggleFavorite={handleToggleFavorite}
          isShuffle={isShuffle}
          onToggleShuffle={() => setIsShuffle(!isShuffle)}
          repeatMode={repeatMode}
          onToggleRepeatMode={() => {
            const cycle: Record<"off" | "all" | "one", "off" | "all" | "one"> = {
              off: "all",
              all: "one",
              one: "off"
            };
            setRepeatMode(cycle[repeatMode]);
          }}
          onOpenEqualizer={() => setIsEqualizerOpen(true)}
          onUpdateLyrics={handleUpdateLyrics}
        />

        {/* 5 Band Studio Equalizer Modal */}
        <EqualizerModal
          isOpen={isEqualizerOpen && !isLocked}
          onClose={() => setIsEqualizerOpen(false)}
        />

        {/* Simulated Mobile Lockscreen Control Overlay */}
        {isLocked && (
          <Lockscreen
            track={currentTrack}
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={duration}
            onPlayPause={handlePlayPause}
            onNext={handleNext}
            onPrev={handlePrev}
            onUnlock={() => setIsLocked(false)}
            isFavorite={currentTrack ? favorites.includes(currentTrack.id) : false}
            onToggleFavorite={handleToggleFavorite}
            onSeek={handleSeek}
          />
        )}

      </div>
    </PhoneFrame>
  );
}
