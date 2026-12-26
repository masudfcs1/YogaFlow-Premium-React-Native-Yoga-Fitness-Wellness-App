import type { WorkoutProgram } from '@/types/domain';
import { POSE_BY_ID } from '@/features/yoga-poses/data/poses';
import { createId } from '@/utils/id';
import type {
  ColorGrading,
  ColorPresetId,
  MotionPreset,
  SpeedRampCurve,
  TransitionType,
  VideoAspectRatio,
  VideoClip,
  VideoProject,
} from './types';

export const MOTION_PRESETS: Array<{ id: MotionPreset; label: string }> = [
  { id: 'none', label: 'Static' },
  { id: 'ken_burns_in', label: 'Zoom In' },
  { id: 'ken_burns_out', label: 'Zoom Out' },
  { id: 'pan_lr', label: 'Pan L→R' },
  { id: 'breath_pulse', label: 'Breath' },
];

export const SPEED_RAMP_CURVES: Array<{ id: SpeedRampCurve; label: string }> = [
  { id: 'constant', label: 'Linear' },
  { id: 'ease_in', label: 'Ease In' },
  { id: 'ease_out', label: 'Ease Out' },
  { id: 'pulse_slowmo', label: 'Slow-Mo Dip' },
];

export const ASPECT_RATIOS: Array<{ id: VideoAspectRatio; label: string; sub: string; ratio: number }> = [
  { id: '9:16', label: '9:16', sub: 'Reels / TikTok', ratio: 9 / 16 },
  { id: '4:5', label: '4:5', sub: 'IG Portrait', ratio: 4 / 5 },
  { id: '1:1', label: '1:1', sub: 'Square Feed', ratio: 1 },
  { id: '16:9', label: '16:9', sub: 'YouTube HD', ratio: 16 / 9 },
];

export const STUDIO_SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 4];

export const TRANSITION_OPTIONS: Array<{ id: TransitionType; label: string }> = [
  { id: 'none', label: 'Cut' },
  { id: 'crossfade', label: 'Crossfade' },
  { id: 'soft_dip', label: 'Soft Dip' },
  { id: 'sage_wash', label: 'Sage Wash' },
  { id: 'zoom_smooth', label: 'Zoom' },
];

export const COLOR_PRESETS: Array<{
  id: ColorPresetId;
  label: string;
  swatch: string;
  tint: string;
  grading: ColorGrading;
}> = [
  {
    id: 'natural',
    label: 'Natural',
    swatch: '#D8DFD1',
    tint: 'transparent',
    grading: { presetId: 'natural', brightness: 0, contrast: 0, saturation: 0, warmth: 0, fade: 0, vignette: 0 },
  },
  {
    id: 'sage_calm',
    label: 'Sage Calm',
    swatch: '#9FB68F',
    tint: 'rgba(130, 165, 108, 0.08)',
    grading: { presetId: 'sage_calm', intensity: 0.75, brightness: 0.06, contrast: 0.06, saturation: -0.05, warmth: 0.0, fade: 0.0, vignette: 0.08 },
  },
  {
    id: 'warm_cream',
    label: 'Warm Cream',
    swatch: '#E6DAC6',
    tint: 'rgba(235, 210, 170, 0.18)',
    grading: { presetId: 'warm_cream', brightness: 0.08, contrast: -0.04, saturation: -0.08, warmth: 0.22, fade: 0.12, vignette: 0.1 },
  },
  {
    id: 'forest_film',
    label: 'Forest Film',
    swatch: '#264936',
    tint: 'rgba(22, 59, 42, 0.22)',
    grading: { presetId: 'forest_film', brightness: -0.06, contrast: 0.18, saturation: -0.12, warmth: -0.05, fade: 0.08, vignette: 0.35 },
  },
  {
    id: 'studio_crisp',
    label: 'Studio Crisp',
    swatch: '#F3F6EF',
    tint: 'rgba(255, 255, 255, 0.08)',
    grading: { presetId: 'studio_crisp', brightness: 0.1, contrast: 0.16, saturation: 0.12, warmth: 0, fade: 0, vignette: 0.05 },
  },
  {
    id: 'mono_zen',
    label: 'Mono Zen',
    swatch: '#8A8F8C',
    tint: 'rgba(40, 48, 44, 0.12)',
    grading: { presetId: 'mono_zen', brightness: 0.04, contrast: 0.2, saturation: -1, warmth: 0, fade: 0.06, vignette: 0.28 },
  },
  {
    id: 'sunset_flow',
    label: 'Sunset Flow',
    swatch: '#DFA472',
    tint: 'rgba(242, 139, 48, 0.16)',
    grading: { presetId: 'sunset_flow', brightness: 0.02, contrast: 0.08, saturation: 0.24, warmth: 0.34, fade: 0.06, vignette: 0.22 },
  },
];

export function getClipEffectiveDuration(clip: VideoClip): number {
  const trimmed = Math.max(0.5, clip.trimOutSec - clip.trimInSec);
  return Math.max(0.5, trimmed / Math.max(0.25, clip.speed));
}

export function getProjectTotalDuration(project: VideoProject): number {
  return project.clips.reduce((sum, clip) => sum + getClipEffectiveDuration(clip), 0);
}

export function getActiveClipAtTime(
  project: VideoProject,
  playheadSec: number
): { clip: VideoClip | null; clipIndex: number; localSec: number; clipStartSec: number } {
  let cursor = 0;
  for (let i = 0; i < project.clips.length; i++) {
    const c = project.clips[i];
    const eff = getClipEffectiveDuration(c);
    if (playheadSec < cursor + eff || i === project.clips.length - 1) {
      return {
        clip: c,
        clipIndex: i,
        localSec: Math.max(0, Math.min(eff, playheadSec - cursor)),
        clipStartSec: cursor,
      };
    }
    cursor += eff;
  }
  return { clip: null, clipIndex: -1, localSec: 0, clipStartSec: 0 };
}

export function splitClipAtTime(project: VideoProject, playheadSec: number): VideoClip[] {
  const { clip, clipIndex, localSec } = getActiveClipAtTime(project, playheadSec);
  if (!clip || clipIndex < 0) return project.clips;
  const eff = getClipEffectiveDuration(clip);
  if (localSec <= 0.3 || localSec >= eff - 0.3) return project.clips;

  const splitSourcePoint = clip.trimInSec + localSec * clip.speed;
  const left: VideoClip = {
    ...clip,
    id: createId('clp'),
    trimOutSec: Math.round(splitSourcePoint * 10) / 10,
  };
  const right: VideoClip = {
    ...clip,
    id: createId('clp'),
    title: `${clip.title} (B)`,
    trimInSec: Math.round(splitSourcePoint * 10) / 10,
    transitionIn: 'crossfade',
  };
  const next = [...project.clips];
  next.splice(clipIndex, 1, left, right);
  return next;
}

export function reorderClips(clips: VideoClip[], index: number, delta: -1 | 1): VideoClip[] {
  const target = index + delta;
  if (target < 0 || target >= clips.length) return clips;
  const copy = [...clips];
  const temp = copy[index];
  copy[index] = copy[target];
  copy[target] = temp;
  return copy;
}

export function createSampleYogaReelProject(): VideoProject {
  return {
    id: 'vp_morning_reel',
    name: 'Morning Slim 9:16 Reel',
    aspectRatio: '9:16',
    resolution: '1080p',
    fps: 30,
    clips: [
      {
        id: 'clp_1',
        title: 'Tree Balance Intro',
        poseId: 'tree',
        instructorId: 'inst_maya',
        sourceType: 'studio_pose',
        durationSec: 6,
        trimInSec: 0,
        trimOutSec: 6,
        speed: 1,
        volume: 1,
        transitionIn: 'crossfade',
      },
      {
        id: 'clp_2',
        title: 'Warrior II Flow',
        poseId: 'warrior_2',
        instructorId: 'inst_maya',
        sourceType: 'studio_pose',
        durationSec: 7,
        trimInSec: 0,
        trimOutSec: 7,
        speed: 1,
        volume: 1,
        transitionIn: 'sage_wash',
      },
      {
        id: 'clp_3',
        title: 'Garland Hip Open',
        poseId: 'garland',
        instructorId: 'inst_clara',
        sourceType: 'studio_pose',
        durationSec: 6,
        trimInSec: 0,
        trimOutSec: 6,
        speed: 1,
        volume: 1,
        transitionIn: 'crossfade',
      },
      {
        id: 'clp_4',
        title: 'Triangle Expansion',
        poseId: 'triangle',
        instructorId: 'inst_maya',
        sourceType: 'studio_pose',
        durationSec: 6,
        trimInSec: 0,
        trimOutSec: 6,
        speed: 1,
        volume: 1,
        transitionIn: 'zoom_smooth',
      },
    ],
    overlays: [
      {
        id: 'ov_1',
        text: 'MORNING SLIM FLOW',
        style: 'title',
        position: 'top',
        fontSize: 20,
        color: '#FFFFFF',
        startSec: 0,
        endSec: 6,
      },
      {
        id: 'ov_2',
        text: 'Inhale tall · Exhale deeper',
        style: 'caption',
        position: 'bottom',
        fontSize: 13,
        color: '#D4E3C2',
        startSec: 4,
        endSec: 18,
      },
    ],
    audio: {
      ambientSound: 'forest',
      videoVolume: 0.9,
      musicVolume: 0.55,
      voiceVolume: 0.85,
      fadeInSec: 1,
      fadeOutSec: 1.5,
      voiceoverCues: false,
    },
    grading: COLOR_PRESETS[1].grading,
    showTimerHud: true,
    showPoseHud: true,
    showWatermark: true,
    updatedAt: new Date().toISOString(),
  };
}

export function createProjectFromWorkout(
  workout: WorkoutProgram,
  estimatedKcal?: number
): VideoProject {
  const clips: VideoClip[] = workout.steps.slice(0, 6).map((st, idx) => ({
    id: createId('clp'),
    title: POSE_BY_ID[st.poseId]?.name ?? `Pose ${idx + 1}`,
    poseId: st.poseId,
    instructorId: workout.instructorId,
    sourceType: 'studio_pose',
    durationSec: 5,
    trimInSec: 0,
    trimOutSec: 5,
    speed: 1,
    volume: 1,
    transitionIn: idx === 0 ? 'crossfade' : 'sage_wash',
  }));
  const total = clips.reduce((s, c) => s + getClipEffectiveDuration(c), 0);
  return {
    id: createId('vp'),
    name: `${workout.title} Reel`,
    aspectRatio: '9:16',
    resolution: '1080p',
    fps: 30,
    clips,
    overlays: [
      {
        id: createId('ov'),
        text: workout.title.toUpperCase(),
        style: 'title',
        position: 'top',
        fontSize: 18,
        color: '#FFFFFF',
        startSec: 0,
        endSec: Math.min(6, total),
      },
      {
        id: createId('ov'),
        text: `${workout.durationMin} min · ~${estimatedKcal ?? workout.estimatedCalories} est. kcal`,
        style: 'caption',
        position: 'bottom',
        fontSize: 13,
        color: '#D4E3C2',
        startSec: Math.max(0, total - 8),
        endSec: total,
      },
    ],
    audio: {
      ambientSound: 'singing_bowl',
      videoVolume: 0.85,
      musicVolume: 0.6,
      voiceVolume: 0.9,
      fadeInSec: 1,
      fadeOutSec: 1.5,
      voiceoverCues: false,
    },
    grading: COLOR_PRESETS[2].grading,
    showTimerHud: true,
    showPoseHud: true,
    showWatermark: true,
    updatedAt: new Date().toISOString(),
  };
}

export function buildEdlJson(project: VideoProject): string {
  let cursor = 0;
  const timeline = project.clips.map((c, idx) => {
    const duration = getClipEffectiveDuration(c);
    const entry = {
      trackIndex: idx + 1,
      clipId: c.id,
      title: c.title,
      sourceType: c.sourceType,
      poseId: c.poseId,
      recordInSec: Number(cursor.toFixed(2)),
      recordOutSec: Number((cursor + duration).toFixed(2)),
      sourceTrimInSec: c.trimInSec,
      sourceTrimOutSec: c.trimOutSec,
      speed: c.speed,
      transitionIn: c.transitionIn,
    };
    cursor += duration;
    return entry;
  });
  return JSON.stringify(
    {
      format: 'yoga-slim-pro-edl-v1',
      projectName: project.name,
      aspectRatio: project.aspectRatio,
      resolution: project.resolution,
      fps: project.fps,
      totalDurationSec: Number(cursor.toFixed(2)),
      colorGrading: project.grading,
      audioMix: project.audio,
      overlays: project.overlays,
      timeline,
      exportedAt: new Date().toISOString(),
    },
    null,
    2
  );
}

export function buildCssFilter(g: ColorGrading): string {
  const k = Math.max(0, Math.min(1, g.intensity ?? 1));
  const b = (1 + g.brightness * k).toFixed(2);
  const c = (1 + g.contrast * k).toFixed(2);
  const s = Math.max(0, 1 + g.saturation * k).toFixed(2);
  const sep = Math.max(0, g.warmth * 0.65 * k).toFixed(2);
  const hue = g.warmth < 0 ? `${Math.round(g.warmth * 40 * k)}deg` : '0deg';
  return `brightness(${b}) contrast(${c}) saturate(${s}) sepia(${sep}) hue-rotate(${hue})`;
}

export function estimateExportSizeMb(project: VideoProject): number {
  const totalSec = getProjectTotalDuration(project);
  const baseMbps = project.resolution === '4k' ? 18 : project.resolution === '1080p' ? 8 : 4;
  const fpsFactor = project.fps === 60 ? 1.45 : project.fps === 24 ? 0.85 : 1.0;
  return Math.max(0.2, Number(((totalSec * baseMbps * fpsFactor) / 8).toFixed(1)));
}

function toSrtTimestamp(sec: number): string {
  const safe = Math.max(0, sec);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = Math.floor(safe % 60);
  const ms = Math.round((safe - Math.floor(safe)) * 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

export function buildSrtCaptions(project: VideoProject): string {
  const blocks: string[] = [];
  let idx = 1;
  // Add pose cue segments automatically
  let cursor = 0;
  for (const clip of project.clips) {
    const dur = getClipEffectiveDuration(clip);
    const cue = POSE_BY_ID[clip.poseId]?.breathingCue;
    const text = cue ? `${clip.title} — ${cue}` : clip.title;
    blocks.push(`${idx}\n${toSrtTimestamp(cursor)} --> ${toSrtTimestamp(cursor + dur)}\n${text}`);
    cursor += dur;
    idx++;
  }
  // Append custom text overlays
  for (const ov of project.overlays) {
    blocks.push(`${idx}\n${toSrtTimestamp(ov.startSec)} --> ${toSrtTimestamp(ov.endSec)}\n${ov.text}`);
    idx++;
  }
  return blocks.join('\n\n') + '\n';
}

export function computeMotionTransform(
  preset: MotionPreset | undefined,
  localProgress: number
): { scale: number; translateX: number } {
  const p = Math.max(0, Math.min(1, localProgress));
  switch (preset) {
    case 'ken_burns_in':
      return { scale: 1 + p * 0.14, translateX: 0 };
    case 'ken_burns_out':
      return { scale: 1.14 - p * 0.14, translateX: 0 };
    case 'pan_lr':
      return { scale: 1.08, translateX: (p - 0.5) * 18 };
    case 'breath_pulse':
      return { scale: 1 + Math.sin(p * Math.PI * 2) * 0.045, translateX: 0 };
    default:
      return { scale: 1, translateX: 0 };
  }
}

export function computeRampedStepDelta(
  curve: SpeedRampCurve | undefined,
  localProgress: number
): number {
  const p = Math.max(0, Math.min(1, localProgress));
  switch (curve) {
    case 'ease_in':
      return 0.55 + p * 0.9;
    case 'ease_out':
      return 1.45 - p * 0.9;
    case 'pulse_slowmo':
      return p > 0.3 && p < 0.7 ? 0.55 : 1.3;
    default:
      return 1;
  }
}
