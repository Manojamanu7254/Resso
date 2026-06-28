/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  src: string; // URL or ObjectURL
  cover: string; // Image URL or base64 or placeholder gradient
  lyrics?: string; // LRC formatted string
  isLocal?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  coverColor: string;
  isSystem?: boolean;
}

export interface LyricsLine {
  time: number; // in seconds
  text: string;
}

export interface EqualizerPreset {
  name: string;
  gains: number[]; // size 5 for 5 bands (60Hz, 230Hz, 910Hz, 4kHz, 14kHz)
}
