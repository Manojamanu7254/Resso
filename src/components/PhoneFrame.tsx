/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Battery, 
  Wifi, 
  Signal, 
  Smartphone, 
  Monitor, 
  Lock 
} from "lucide-react";

interface PhoneFrameProps {
  children: React.ReactNode;
  isMobileMode: boolean;
  setIsMobileMode: (val: boolean) => void;
  onLockScreen: () => void;
  isLocked: boolean;
}

export default function PhoneFrame({ 
  children, 
  isMobileMode, 
  setIsMobileMode,
  onLockScreen,
  isLocked
}: PhoneFrameProps) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12 || 12;
      setTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div id="phone-frame-container" className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white p-2 md:p-6 transition-all duration-500 font-sans select-none overflow-hidden">
      {/* Dev Mode Switches */}
      <div id="control-bar" className="flex items-center gap-3 mb-4 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-full border border-slate-800/80 shadow-lg text-xs z-50">
        <button
          id="btn-toggle-view"
          onClick={() => setIsMobileMode(!isMobileMode)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-medium transition ${
            isMobileMode 
              ? "bg-indigo-600 text-white" 
              : "bg-slate-800 hover:bg-slate-700 text-slate-300"
          }`}
        >
          {isMobileMode ? <Smartphone className="w-3.5 h-3.5" /> : <Monitor className="w-3.5 h-3.5" />}
          <span>{isMobileMode ? "Mobile Frame" : "Responsive Web"}</span>
        </button>

        <button
          id="btn-simulate-lock"
          onClick={onLockScreen}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-medium transition ${
            isLocked 
              ? "bg-amber-600 text-white animate-pulse" 
              : "bg-slate-800 hover:bg-slate-700 text-slate-300"
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Lockscreen Mode</span>
        </button>
      </div>

      {isMobileMode ? (
        /* Sleek Mobile Smartphone Frame Container */
        <div 
          id="device-mockup"
          className="relative w-full max-w-[390px] h-[812px] bg-neutral-900 rounded-[50px] shadow-[0_0_50px_rgba(0,0,0,0.8)] border-[10px] border-neutral-800 flex flex-col overflow-hidden transition-all duration-500 ring-4 ring-slate-800/30"
        >
          {/* Top Notch / Camera Capsule */}
          <div id="device-notch" className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-black rounded-b-2xl z-50 flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-slate-900 mr-8 border border-slate-800/30"></div>
            <div className="w-12 h-1 bg-slate-900 rounded-full"></div>
          </div>

          {/* Status Bar */}
          <div id="device-statusbar" className="absolute top-0 left-0 w-full h-11 px-6 flex items-center justify-between text-[11px] font-semibold tracking-wider z-40 select-none bg-transparent">
            <span id="status-time" className="text-white/90 pl-1">{time.split(" ")[0]}</span>
            <div id="status-icons" className="flex items-center gap-1.5 pr-1 text-white/90">
              <Signal className="w-3.5 h-3.5" />
              <span className="text-[9px] font-bold">5G</span>
              <Wifi className="w-3.5 h-3.5" />
              <div className="flex items-center gap-1">
                <span className="text-[10px]">88%</span>
                <Battery className="w-4 h-4 fill-white/80" />
              </div>
            </div>
          </div>

          {/* App Client Area */}
          <div id="device-screen" className="flex-1 w-full h-full relative overflow-hidden bg-black pt-11 pb-5">
            {children}
          </div>

          {/* Bottom Home Indicator Pill */}
          <div id="device-home-pill" className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/40 rounded-full z-50 pointer-events-none"></div>
        </div>
      ) : (
        /* standard Responsive Container stretching nicely */
        <div 
          id="web-viewport"
          className="w-full max-w-5xl h-[800px] bg-neutral-950 rounded-3xl border border-slate-800/60 shadow-2xl flex overflow-hidden relative"
        >
          {/* In Responsive Web, we overlay a mini mock status bar */}
          <div id="web-topbar" className="absolute top-0 left-0 w-full h-10 px-6 flex items-center justify-between text-xs font-semibold tracking-wide border-b border-slate-900 bg-black/40 backdrop-blur-md z-40">
            <div className="flex items-center gap-2">
              <span className="text-indigo-400 font-bold uppercase tracking-wider text-[10px] bg-indigo-950 px-2.5 py-0.5 rounded-full border border-indigo-900/50">RESSO OFFLINE</span>
              <span className="text-slate-500 font-mono text-[11px]">System Time: {time}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-400">
              <Signal className="w-3.5 h-3.5 text-emerald-500" />
              <Wifi className="w-3.5 h-3.5 text-emerald-500" />
              <div className="flex items-center gap-1">
                <Battery className="w-4 h-4 text-emerald-500 fill-emerald-500" />
                <span>100%</span>
              </div>
            </div>
          </div>

          <div id="web-content-area" className="flex-1 w-full h-full pt-10 overflow-hidden bg-black flex flex-col relative">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
