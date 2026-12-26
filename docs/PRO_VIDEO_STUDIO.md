# Pro Video Editing Studio — Technical Guide

The **YogaFlow Pro Video Studio** (`src/app/video-studio.tsx`) is an integrated multi-track editing suite built specifically for yoga reels, workout recaps, and pose tutorials.

![Pro Video Studio Slide](./media/slide-03-video-studio.png)

## Architecture

| File | Responsibility |
| :--- | :--- |
| `src/features/video-studio/types.ts` | Strict TypeScript schemas for `VideoProject`, `VideoClip`, `TextOverlay`, `AudioTrackConfig`, `ColorGrading`, `MotionPreset`, and `SpeedRampCurve` |
| `src/features/video-studio/presets.ts` | LUT presets, aspect ratios, speed ramps, keyframe motion math, clip split/reorder helpers, EDL JSON serializer, SRT subtitle generator, and export size estimator |
| `src/store/slices/videoStudioSlice.ts` | Redux Toolkit slice with draft CRUD, duplicate, select, and a 25-step immutable Undo / Redo stack |
| `src/app/video-studio.tsx` | Dark forest-obsidian editor screen with live aspect-locked monitor, transport strip, scrubber, multi-track timeline, and 7-tab bottom dock |

## LUT Color Grading Presets

| Preset ID | Display Label | Mood / Look |
| :--- | :--- | :--- |
| `natural` | Natural | Neutral unmodified studio baseline |
| `sage_calm` | Sage Calm | Crisp lifted highlights with subtle botanical sage cast |
| `warm_cream` | Warm Cream | Soft sunlit cream wash, gentle warmth |
| `forest_film` | Forest Film | Deeper contrast, subtle vignette, moody emerald shadows |
| `studio_crisp` | Studio Crisp | Clean bright studio look with boosted clarity |
| `mono_zen` | Mono Zen | High-contrast calm monochrome |
| `sunset_flow` | Sunset Flow | Golden-hour warmth and elevated saturation |

All presets support **LUT Intensity (`0–100%`)** blending alongside manual steppers for `Brightness`, `Contrast`, `Saturation`, `Warmth`, `Fade`, and `Vignette`.

## Motion Presets & Speed Ramps

- **Motion / Keyframe Presets**: `Static`, `Zoom In (Ken Burns)`, `Zoom Out`, `Pan L→R`, `Breath Pulse`
- **Speed Control**: `0.25x`, `0.5x`, `0.75x`, `1x`, `1.25x`, `1.5x`, `2x`, `4x`
- **Speed Ramp Curves**: `Linear`, `Ease In`, `Ease Out`, `Slow-Mo Dip` (dips smoothly to `0.55x` across mid-clip `30–70%`)

## Export Formats

1. **WebM Video / PNG Snapshot (Web)**: Uses HTML5 Canvas + `MediaRecorder` (`video/webm;codecs=vp9` when supported) with automatic PNG frame fallback.
2. **EDL Timeline JSON (`yoga-slim-pro-edl-v1`)**: Full non-destructive timeline description including record-in/out timecodes, source trims, speeds, transitions, color grading, audio mix, and overlays.
3. **SRT Subtitles (`.srt`)**: Automatically generates time-stamped captions from every clip's pose name, breathing cue, and custom text overlays.
4. **Native MP4 (Roadmap Hook)**: On iOS/Android EAS development builds, attach `ffmpeg-kit` consuming the exported EDL JSON to render hardware-accelerated H.264 MP4 output.
