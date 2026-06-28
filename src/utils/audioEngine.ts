/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class WebAudioEngine {
  private ctx: AudioContext | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private filters: BiquadFilterNode[] = [];
  private bassFilter: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private gainNode: GainNode | null = null;
  private isInitialized = false;

  constructor() {}

  public init(audioElement: HTMLAudioElement) {
    if (this.isInitialized) return;

    // CrossOrigin must be anonymous to allow canvas visualization without CORS security errors
    audioElement.crossOrigin = "anonymous";

    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtxClass();
      
      this.source = this.ctx.createMediaElementSource(audioElement);
      
      // Create Analyser Node for visualizer
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;

      // Define 5 equalizer bands: 60Hz, 230Hz, 910Hz, 4kHz, 14kHz
      const frequencies = [60, 230, 910, 4000, 14000];
      const types: BiquadFilterType[] = ["lowshelf", "peaking", "peaking", "peaking", "highshelf"];

      let lastNode: AudioNode = this.source;

      // Equalizer filters
      this.filters = frequencies.map((freq, index) => {
        const filter = this.ctx!.createBiquadFilter();
        filter.type = types[index];
        filter.frequency.value = freq;
        filter.Q.value = index === 0 || index === 4 ? 1.0 : 1.2;
        filter.gain.value = 0; // Default flat 0 dB
        
        lastNode.connect(filter);
        lastNode = filter;
        return filter;
      });

      // Bass Boost filter (lowshelf at 80Hz)
      this.bassFilter = this.ctx.createBiquadFilter();
      this.bassFilter.type = "lowshelf";
      this.bassFilter.frequency.value = 80;
      this.bassFilter.gain.value = 0; // Default flat

      lastNode.connect(this.bassFilter);
      lastNode = this.bassFilter;

      // Connect to Analyser
      lastNode.connect(this.analyser);
      
      // Create a master volume GainNode
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = 1.0;
      
      this.analyser.connect(this.gainNode);
      this.gainNode.connect(this.ctx.destination);

      this.isInitialized = true;
    } catch (e) {
      console.error("Failed to initialize Web Audio Engine:", e);
    }
  }

  public resume() {
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public setBandGain(index: number, gain: number) {
    if (this.filters[index]) {
      this.filters[index].gain.value = gain;
    }
  }

  public setBassBoost(gain: number) {
    if (this.bassFilter) {
      this.bassFilter.gain.value = gain;
    }
  }

  public getAnalyserData(): Uint8Array | null {
    if (!this.analyser) return null;
    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }
}

export const audioEngineInstance = new WebAudioEngine();
