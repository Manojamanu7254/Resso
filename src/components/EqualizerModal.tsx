/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { X, Sliders, Volume2, Sparkles } from "lucide-react";
import { EqualizerPreset } from "../types";
import { audioEngineInstance } from "../utils/audioEngine";

interface EqualizerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESETS: EqualizerPreset[] = [
  { name: "Flat", gains: [0, 0, 0, 0, 0] },
  { name: "Pop", gains: [2.5, 1.5, -1.0, 1.5, 2.0] },
  { name: "Rock", gains: [4.5, 2.5, -2.0, 2.5, 4.0] },
  { name: "Jazz", gains: [3.0, 1.5, 1.0, 2.0, -1.5] },
  { name: "Electronic", gains: [5.0, 3.0, 0.0, 2.5, 4.5] },
  { name: "Vocal", gains: [-2.0, 1.0, 3.5, 4.0, 1.5] },
  { name: "Classical", gains: [3.0, 2.0, 0.0, 2.5, 3.0] }
];

export default function EqualizerModal({ isOpen, onClose }: EqualizerModalProps) {
  const [activePreset, setActivePreset] = useState("Flat");
  const [gains, setGains] = useState<number[]>([0, 0, 0, 0, 0]);
  const [bass, setBass] = useState<number>(0);

  if (!isOpen) return null;

  const handleBandChange = (index: number, val: number) => {
    const newGains = [...gains];
    newGains[index] = val;
    setGains(newGains);
    setActivePreset("Custom");
    
    // Apply immediately to audio engine
    audioEngineInstance.setBandGain(index, val);
  };

  const handleBassChange = (val: number) => {
    setBass(val);
    // Apply immediately to audio engine
    audioEngineInstance.setBassBoost(val);
  };

  const selectPreset = (preset: EqualizerPreset) => {
    setActivePreset(preset.name);
    setGains(preset.gains);
    
    // Apply to audio engine
    preset.gains.forEach((g, idx) => {
      audioEngineInstance.setBandGain(idx, g);
    });
  };

  const bandsLabel = ["60Hz", "230Hz", "910Hz", "4kHz", "14kHz"];

  return (
    <div className="absolute inset-0 bg-black/85 backdrop-blur-2xl z-50 flex flex-col justify-end">
      <div className="w-full bg-slate-900 rounded-t-[40px] border-t border-slate-800 p-6 flex flex-col gap-6 animate-slide-up shadow-[0_-10px_40px_rgba(0,0,0,0.6)]">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">Studio Equalizer</h3>
              <p className="text-[10px] text-slate-400">Shape your Resso experience offline</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Preset list */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-slate-800">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => selectPreset(p)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                activePreset === p.name 
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/10" 
                  : "bg-slate-800 hover:bg-slate-700/80 text-slate-400 hover:text-slate-200"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* 5 Bands sliders */}
        <div className="bg-slate-950/60 rounded-3xl p-5 border border-slate-800/40">
          <div className="grid grid-cols-5 h-44 items-end justify-items-center gap-2">
            {gains.map((gain, index) => (
              <div key={index} className="flex flex-col items-center h-full justify-between w-full">
                <span className="text-[10px] font-semibold font-mono text-indigo-400">{gain > 0 ? `+${gain.toFixed(1)}` : gain.toFixed(1)} dB</span>
                <div className="relative flex-1 flex items-center justify-center w-full my-2">
                  <input
                    type="range"
                    min="-12"
                    max="12"
                    step="0.5"
                    value={gain}
                    onChange={(e) => handleBandChange(index, parseFloat(e.target.value))}
                    className="absolute w-28 -rotate-90 origin-center bg-slate-800 cursor-pointer accent-indigo-500 rounded-lg h-1.5 outline-none"
                    style={{ transform: "rotate(-90deg)", width: "110px" }}
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-400 mt-1">{bandsLabel[index]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bass Booster Slider Dial */}
        <div className="bg-slate-950/60 rounded-3xl p-4 border border-slate-800/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div className="text-left">
              <h4 className="text-xs font-bold text-white tracking-wide">Extreme Bass Boost</h4>
              <p className="text-[10px] text-slate-400">Low shelf amplification (80Hz)</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="15"
              step="0.5"
              value={bass}
              onChange={(e) => handleBassChange(parseFloat(e.target.value))}
              className="w-28 accent-pink-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-xs font-mono font-bold text-pink-400 w-12 text-right">+{bass.toFixed(1)}dB</span>
          </div>
        </div>

        {/* Helper guide */}
        <div className="flex items-center gap-2 text-slate-500 text-[10px] bg-slate-950/30 p-3 rounded-2xl border border-slate-800/20">
          <Volume2 className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
          <p className="text-left leading-normal">
            Resso's Studio Equalizer interacts with the browser's <b>Web Audio API</b> for zero-latency, device-level sound coloration. Adjust filters to match your headphones.
          </p>
        </div>
      </div>
    </div>
  );
}
