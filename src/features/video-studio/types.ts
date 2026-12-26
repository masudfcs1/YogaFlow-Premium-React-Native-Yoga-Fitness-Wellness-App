import type { AmbientSoundId, PoseId } from '@/types/domain';

export type VideoAspectRatio = '9:16' | '16:9' | '1:1' | '4:5';
export type TransitionType = 'none' | 'crossfade' | 'soft_dip' | 'sage_wash' | 'zoom_smooth';
export type MotionPreset = 'none' | 'ken_burns_in' | 'ken_burns_out' | 'pan_lr' | 'breath_pulse';
export type SpeedRampCurve = 'constant' | 'ease_in' | 'ease_out' | 'pulse_slowmo';
export type ColorPresetId =
  | 'natural'
  | 'sage_calm'
  | 'warm_cream'
  | 'forest_film'
  | 'studio_crisp'
  | 'mono_zen'
  | 'sunset_flow';

export interface VideoClip {
  id: string;
  title: string;
  poseId: PoseId;
  instructorId: string;
  sourceType: 'studio_pose' | 'imported_video';
  sourceUri?: string;
  durationSec: number; // full source length
  trimInSec: number;
  trimOutSec: number;
  speed: number; // 0.25 .. 4
  speedRamp?: SpeedRampCurve;
  motionPreset?: MotionPreset;
  volume: number; // 0 .. 1
  transitionIn: TransitionType;
}

export interface TextOverlay {
  id: string;
  text: string;
  style: 'title' | 'pose_badge' | 'caption' | 'watermark';
  position: 'top' | 'center' | 'bottom';
  fontSize: number;
  color: string;
  startSec: number;
  endSec: number;
}

export interface AudioTrackConfig {
  ambientSound: AmbientSoundId;
  videoVolume: number;
  musicVolume: number;
  voiceVolume: number;
  fadeInSec: number;
  fadeOutSec: number;
  voiceoverCues: boolean;
}

export interface ColorGrading {
  presetId: ColorPresetId;
  intensity?: number; // 0 .. 1 blend factor
  brightness: number; // -0.4 .. +0.4
  contrast: number; // -0.4 .. +0.4
  saturation: number; // -1 .. +1
  warmth: number; // -0.5 .. +0.5
  fade: number; // 0 .. 0.5
  vignette: number; // 0 .. 0.8
}

export interface VideoProject {
  id: string;
  name: string;
  aspectRatio: VideoAspectRatio;
  resolution: '720p' | '1080p' | '4k';
  fps: 24 | 30 | 60;
  clips: VideoClip[];
  overlays: TextOverlay[];
  audio: AudioTrackConfig;
  grading: ColorGrading;
  showTimerHud: boolean;
  showPoseHud: boolean;
  showWatermark: boolean;
  showGrid?: boolean;
  showPipGuide?: boolean;
  updatedAt: string;
}
