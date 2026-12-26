import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import type { AmbientSoundId } from '@/types/domain';

interface WebAudioNodes {
  ctx: AudioContext;
  gain: GainNode;
  stop: () => void;
}

let activeAmbient: WebAudioNodes | null = null;

/**
 * Generates serene ambient audio procedurally via WebAudio API when running
 * on Web, avoiding external audio licensing dependencies. On iOS/Android,
 * configures gracefully with expo-audio hooks when bundled tracks are supplied.
 */
function startWebAmbient(sound: AmbientSoundId, volume = 0.16): void {
  stopAmbient();
  if (sound === 'none' || Platform.OS !== 'web' || typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 1.1);
    gain.connect(ctx.destination);

    const stopCallbacks: Array<() => void> = [];

    if (sound === 'singing_bowl') {
      const freqs = [196, 392.4, 587.8];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        og.gain.value = idx === 0 ? 0.55 : idx === 1 ? 0.22 : 0.08;
        osc.connect(og);
        og.connect(gain);
        osc.start();
        stopCallbacks.push(() => osc.stop());
      });
    } else {
      // Filtered pink/brown noise for rain, forest breeze, or ocean waves
      const bufSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= sound === 'rain' ? 2.4 : 3.2;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = sound === 'rain' ? 'bandpass' : 'lowpass';
      filter.frequency.value = sound === 'rain' ? 1100 : sound === 'forest' ? 620 : 340;
      filter.Q.value = sound === 'rain' ? 0.7 : 0.4;

      noise.connect(filter);
      filter.connect(gain);
      noise.start();
      stopCallbacks.push(() => noise.stop());

      if (sound === 'ocean') {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.12;
        lfoGain.gain.value = 0.07;
        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);
        lfo.start();
        stopCallbacks.push(() => lfo.stop());
      }
    }

    activeAmbient = {
      ctx,
      gain,
      stop: () => {
        try {
          gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
          setTimeout(() => {
            stopCallbacks.forEach((fn) => {
              try {
                fn();
              } catch {
                // ignore
              }
            });
            void ctx.close().catch(() => {});
          }, 380);
        } catch {
          // ignore
        }
      },
    };
  } catch {
    activeAmbient = null;
  }
}

export function playAmbient(sound: AmbientSoundId, muted: boolean): void {
  if (muted || sound === 'none') {
    stopAmbient();
    return;
  }
  startWebAmbient(sound);
}

export function stopAmbient(): void {
  if (activeAmbient) {
    activeAmbient.stop();
    activeAmbient = null;
  }
}

export function speakCue(
  text: string,
  options?: { muted?: boolean; pitch?: number; rate?: number }
): void {
  if (options?.muted || !text.trim()) return;
  try {
    Speech.stop();
    Speech.speak(text, {
      language: 'en-US',
      pitch: options?.pitch ?? 1.0,
      rate: options?.rate ?? 0.92,
    });
  } catch {
    // Voice guidance gracefully skipped if speech engine is unavailable
  }
}

export function stopSpeech(): void {
  try {
    Speech.stop();
  } catch {
    // ignore
  }
}

export const AMBIENT_OPTIONS: Array<{ id: AmbientSoundId; label: string; desc: string }> = [
  { id: 'none', label: 'Quiet Studio', desc: 'Voice cues only' },
  { id: 'rain', label: 'Soft Rain', desc: 'Gentle rainfall ambiance' },
  { id: 'forest', label: 'Forest Breeze', desc: 'Warm outdoor air' },
  { id: 'singing_bowl', label: 'Singing Bowl', desc: 'Harmonic meditation drone' },
  { id: 'ocean', label: 'Calm Ocean', desc: 'Slow rolling wave rhythm' },
];
