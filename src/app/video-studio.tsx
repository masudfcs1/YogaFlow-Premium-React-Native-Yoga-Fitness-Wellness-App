import React from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  Copy,
  Download,
  Film,
  FolderOpen,
  Layers,
  Minus,
  Music,
  Palette,
  Pause,
  Play,
  Plus,
  Ratio,
  Redo2,
  Repeat,
  Scissors,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Upload,
} from 'lucide-react-native';
import { BrandMark } from '@/components/common/BrandLogo';
import { YogaPoseIllustration } from '@/components/yoga/YogaPoseIllustration';
import { WORKOUT_BY_ID } from '@/features/explore/data/workouts';
import { YOGA_POSES } from '@/features/yoga-poses/data/poses';
import {
  ASPECT_RATIOS,
  buildCssFilter,
  buildEdlJson,
  buildSrtCaptions,
  COLOR_PRESETS,
  computeMotionTransform,
  computeRampedStepDelta,
  createProjectFromWorkout,
  createSampleYogaReelProject,
  estimateExportSizeMb,
  getActiveClipAtTime,
  getClipEffectiveDuration,
  getProjectTotalDuration,
  MOTION_PRESETS,
  reorderClips,
  SPEED_RAMP_CURVES,
  splitClipAtTime,
  STUDIO_SPEEDS,
  TRANSITION_OPTIONS,
} from '@/features/video-studio/presets';
import type {
  ColorGrading,
  MotionPreset,
  SpeedRampCurve,
  TextOverlay,
  TransitionType,
  VideoAspectRatio,
  VideoClip,
  VideoProject,
} from '@/features/video-studio/types';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { AMBIENT_OPTIONS, playAmbient, stopAmbient } from '@/services/audio/audioService';
import { exportTextFile } from '@/services/export/exportService';
import {
  addVideoProject,
  deleteVideoProject,
  duplicateVideoProject,
  redoVideoEdit,
  selectVideoProject,
  undoVideoEdit,
  updateActiveProject,
} from '@/store/slices/videoStudioSlice';
import { FontFamily, Radius } from '@/theme/tokens';
import { createId } from '@/utils/id';

type StudioTab = 'edit' | 'color' | 'text' | 'audio' | 'fx' | 'format' | 'export';

const BG = '#0E1511';
const PANEL = '#151E19';
const ELEVATED = '#1D2922';
const BORDER = '#28382F';
const LIME = '#D4E3C2';
const SAGE = '#7FA368';
const FOREST = '#163B2A';
const TXT = '#F2F5F0';
const MUTED = '#8EA093';

function formatTimecode(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = Math.floor(s % 60);
  const tenths = Math.floor((s - Math.floor(s)) * 10);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}.${tenths}`;
}

export default function VideoStudioScreen() {
  const dispatch = useAppDispatch();
  const params = useLocalSearchParams<{ workoutId?: string; kcal?: string }>();
  const { projects, activeProjectId, past, future } = useAppSelector((s) => s.videoStudio);

  const project = projects.find((p) => p.id === activeProjectId) ?? projects[0];
  const importedFromParamRef = React.useRef<string | null>(null);

  // If opened from Workout Player completion, pre-load a reel project for that workout
  React.useEffect(() => {
    if (!params.workoutId || importedFromParamRef.current === params.workoutId) return;
    const wk = WORKOUT_BY_ID[params.workoutId];
    if (!wk) return;
    importedFromParamRef.current = params.workoutId;
    const created = createProjectFromWorkout(wk, Number(params.kcal) || undefined);
    dispatch(addVideoProject(created));
  }, [params.workoutId, params.kcal, dispatch]);

  const [tab, setTab] = React.useState<StudioTab>('edit');
  const [playing, setPlaying] = React.useState(false);
  const [loop, setLoop] = React.useState(true);
  const [playhead, setPlayhead] = React.useState(0);
  const [showDrafts, setShowDrafts] = React.useState(false);
  const [showPoseAdd, setShowPoseAdd] = React.useState(false);
  const [statusMsg, setStatusMsg] = React.useState('');
  const [exporting, setExporting] = React.useState(false);
  const [overlayDraft, setOverlayDraft] = React.useState('Mindful Breath Flow');
  const [overlayPos, setOverlayPos] = React.useState<TextOverlay['position']>('bottom');
  const [overlayStyle, setOverlayStyle] = React.useState<TextOverlay['style']>('caption');
  const [overlayColor, setOverlayColor] = React.useState('#FFFFFF');
  const [renameDraft, setRenameDraft] = React.useState(project.name);

  React.useEffect(() => {
    setRenameDraft(project.name);
  }, [project.id, project.name]);

  const totalDuration = React.useMemo(() => Math.max(0.5, getProjectTotalDuration(project)), [project]);
  const activeMeta = React.useMemo(
    () => getActiveClipAtTime(project, Math.min(playhead, totalDuration - 0.05)),
    [project, playhead, totalDuration]
  );
  const activeClip = activeMeta.clip;

  // Keep playhead within bounds after edits
  React.useEffect(() => {
    if (playhead > totalDuration) setPlayhead(0);
  }, [totalDuration, playhead]);

  // Playback ticker (supports real-time speed-ramp curves!)
  React.useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setPlayhead((prev) => {
        const meta = getActiveClipAtTime(project, prev);
        const eff = meta.clip ? getClipEffectiveDuration(meta.clip) : 1;
        const localPct = meta.localSec / Math.max(0.1, eff);
        const ramp = computeRampedStepDelta(meta.clip?.speedRamp, localPct);
        const next = prev + 0.1 * ramp;
        if (next >= totalDuration) {
          if (loop) return 0;
          setPlaying(false);
          return totalDuration;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(id);
  }, [playing, totalDuration, loop, project]);

  // Live ambient preview sound when playing
  React.useEffect(() => {
    if (playing && project.audio.ambientSound !== 'none' && project.audio.musicVolume > 0.05) {
      playAmbient(project.audio.ambientSound, false);
    } else {
      stopAmbient();
    }
    return () => stopAmbient();
  }, [playing, project.audio.ambientSound, project.audio.musicVolume]);

  const commit = (patch: Partial<VideoProject>) => {
    dispatch(updateActiveProject({ ...project, ...patch }));
  };

  const commitClip = (clipId: string, patch: Partial<VideoClip>) => {
    commit({
      clips: project.clips.map((c) => (c.id === clipId ? { ...c, ...patch } : c)),
    });
  };

  const handleImportVideo = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted && Platform.OS !== 'web') {
        setStatusMsg('Gallery permission denied — enable photo access to import clips.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        quality: 1,
      });
      if (res.canceled || !res.assets?.length) return;
      const asset = res.assets[0];
      const durSec = Math.max(2, Math.round((asset.duration ?? 10000) / 1000));
      const importedClip: VideoClip = {
        id: createId('clp'),
        title: asset.fileName?.replace(/\.[^.]+$/, '') || 'Imported Clip',
        poseId: 'mountain',
        instructorId: 'inst_maya',
        sourceType: 'imported_video',
        sourceUri: asset.uri,
        durationSec: durSec,
        trimInSec: 0,
        trimOutSec: durSec,
        speed: 1,
        volume: 1,
        transitionIn: 'crossfade',
      };
      commit({ clips: [...project.clips, importedClip] });
      setStatusMsg(`Imported "${importedClip.title}" (${durSec}s) into timeline.`);
    } catch {
      setStatusMsg('Video picker unavailable in this environment — add studio pose clips instead.');
    }
  };

  const handleSplit = () => {
    const next = splitClipAtTime(project, playhead);
    if (next.length === project.clips.length) {
      setStatusMsg('Move the playhead inside a clip (away from edges) to split.');
      return;
    }
    commit({ clips: next });
    setStatusMsg('Split clip at playhead.');
  };

  const handleDuplicateClip = () => {
    if (!activeClip) return;
    const copy: VideoClip = { ...activeClip, id: createId('clp'), title: `${activeClip.title} Copy` };
    const next = [...project.clips];
    next.splice(activeMeta.clipIndex + 1, 0, copy);
    commit({ clips: next });
    setStatusMsg(`Duplicated "${activeClip.title}".`);
  };

  const handleDeleteClip = () => {
    if (!activeClip || project.clips.length <= 1) {
      setStatusMsg('Keep at least one clip in the timeline.');
      return;
    }
    const next = project.clips.filter((c) => c.id !== activeClip.id);
    commit({ clips: next });
    setPlayhead(0);
    setStatusMsg(`Removed "${activeClip.title}".`);
  };

  const handleAddOverlay = () => {
    if (!overlayDraft.trim()) return;
    const start = Math.round(playhead * 10) / 10;
    const ov: TextOverlay = {
      id: createId('ov'),
      text: overlayDraft.trim(),
      style: overlayStyle,
      position: overlayPos,
      fontSize: overlayStyle === 'title' ? 20 : overlayStyle === 'watermark' ? 11 : 14,
      color: overlayColor,
      startSec: start,
      endSec: Math.min(totalDuration, start + 5),
    };
    commit({ overlays: [...project.overlays, ov] });
    setStatusMsg('Added text overlay at playhead.');
  };

  const handleExportEdl = async () => {
    setExporting(true);
    try {
      const json = buildEdlJson(project);
      const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const res = await exportTextFile(`${slug}-edl.json`, json, 'application/json');
      setStatusMsg(res.message);
    } finally {
      setExporting(false);
    }
  };

  const handleExportWebFrameOrVideo = async () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      setStatusMsg('On iOS/Android, FFmpeg H.264 MP4 rendering attaches in EAS Dev Builds. Exported EDL JSON instead.');
      await handleExportEdl();
      return;
    }
    setExporting(true);
    try {
      const w = project.aspectRatio === '16:9' ? 1280 : project.aspectRatio === '1:1' ? 720 : 720;
      const h = project.aspectRatio === '9:16' ? 1280 : project.aspectRatio === '4:5' ? 900 : 720;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      const preset = COLOR_PRESETS.find((c) => c.id === project.grading.presetId) ?? COLOR_PRESETS[0];
      const renderPoster = (sec: number) => {
        ctx.fillStyle = '#EFF3EA';
        ctx.fillRect(0, 0, w, h);
        // Studio sage radial wash
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.45, w * 0.65);
        grad.addColorStop(0, '#D4E3C2');
        grad.addColorStop(1, '#163B2A');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        // LUT tint
        if (preset.tint !== 'transparent') {
          ctx.fillStyle = preset.tint;
          ctx.fillRect(0, 0, w, h);
        }
        // Title & Timecode card
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.font = `bold ${Math.round(w * 0.055)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(project.name, w / 2, h * 0.14);
        const meta = getActiveClipAtTime(project, sec);
        ctx.fillStyle = '#D4E3C2';
        ctx.font = `bold ${Math.round(w * 0.04)}px sans-serif`;
        ctx.fillText(meta.clip?.title ?? 'Yoga Slim Flow', w / 2, h * 0.52);
        if (project.showTimerHud) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `bold ${Math.round(w * 0.07)}px monospace`;
          ctx.fillText(formatTimecode(sec), w / 2, h * 0.84);
        }
        if (project.showWatermark) {
          ctx.fillStyle = 'rgba(255,255,255,0.72)';
          ctx.font = `600 ${Math.round(w * 0.026)}px sans-serif`;
          ctx.fillText('YOGA SLIM PRO STUDIO', w / 2, h * 0.92);
        }
      };

      const canRecord = typeof MediaRecorder !== 'undefined' && typeof canvas.captureStream === 'function';
      if (canRecord) {
        const stream = canvas.captureStream(project.fps > 30 ? 30 : project.fps);
        const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : 'video/webm';
        const recorder = new MediaRecorder(stream, { mimeType: mime });
        const chunks: Blob[] = [];
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.push(e.data);
        };
        const finished = new Promise<Blob>((resolve) => {
          recorder.onstop = () => resolve(new Blob(chunks, { type: mime }));
        });
        recorder.start();
        const previewSec = Math.min(3, totalDuration);
        for (let i = 0; i <= 12; i++) {
          renderPoster((i / 12) * previewSec);
          await new Promise((r) => setTimeout(r, 90));
        }
        recorder.stop();
        const blob = await finished;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setStatusMsg(`Rendered & downloaded real WebM preview clip (${Math.round(blob.size / 1024)} KB).`);
      } else {
        renderPoster(playhead);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-frame.png`;
        a.click();
        setStatusMsg('Saved rendered PNG frame (MediaRecorder WebM unavailable in this browser).');
      }
    } catch {
      setStatusMsg('Browser render unavailable — use Export EDL JSON below.');
    } finally {
      setExporting(false);
    }
  };

  const handleExportSrt = async () => {
    const srt = buildSrtCaptions(project);
    const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const res = await exportTextFile(`${slug}-captions.srt`, srt, 'text/plain');
    setStatusMsg(res.message);
  };

  // Transition opacity envelope during first 0.6s of each clip
  const inTrans = activeMeta.localSec < 0.55 && activeClip?.transitionIn !== 'none';
  const transProgress = inTrans ? Math.min(1, activeMeta.localSec / 0.55) : 1;
  const activeClipEff = activeClip ? getClipEffectiveDuration(activeClip) : 1;
  const localClipPct = Math.min(1, activeMeta.localSec / Math.max(0.1, activeClipEff));
  const motion = computeMotionTransform(activeClip?.motionPreset, localClipPct);
  const nextClip = project.clips[activeMeta.clipIndex + 1];
  const activePreset = COLOR_PRESETS.find((p) => p.id === project.grading.presetId) ?? COLOR_PRESETS[0];
  const filterStrength = project.grading.intensity ?? 1;
  const estMb = estimateExportSizeMb(project);
  const playheadPct = Math.max(0, Math.min(100, (playhead / totalDuration) * 100));
  const aspectSpec = ASPECT_RATIOS.find((a) => a.id === project.aspectRatio) ?? ASPECT_RATIOS[0];
  const previewHeight = 258;
  const previewWidth = Math.min(340, Math.max(176, Math.round(previewHeight * aspectSpec.ratio)));
  const activeOverlays = project.overlays.filter((ov) => playhead >= ov.startSec && playhead <= ov.endSec);

  const gradingKeys: Array<{ key: keyof Omit<ColorGrading, 'presetId'>; label: string; min: number; max: number; step: number }> = [
    { key: 'brightness', label: 'Brightness', min: -0.4, max: 0.4, step: 0.05 },
    { key: 'contrast', label: 'Contrast', min: -0.4, max: 0.4, step: 0.05 },
    { key: 'saturation', label: 'Saturation', min: -1, max: 1, step: 0.1 },
    { key: 'warmth', label: 'Warmth', min: -0.5, max: 0.5, step: 0.05 },
    { key: 'fade', label: 'Fade', min: 0, max: 0.5, step: 0.05 },
    { key: 'vignette', label: 'Vignette', min: 0, max: 0.8, step: 0.05 },
  ];

  const jumpClip = (delta: -1 | 1) => {
    const targetIdx = Math.max(0, Math.min(project.clips.length - 1, activeMeta.clipIndex + delta));
    let cursor = 0;
    for (let i = 0; i < targetIdx; i++) cursor += getClipEffectiveDuration(project.clips[i]);
    setPlayhead(cursor);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.frame}>
        {/* Top Studio Toolbar */}
        <View style={styles.topBar}>
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))} style={styles.topIconBtn}>
            <ChevronLeft size={20} color={TXT} />
          </Pressable>
          <Pressable onPress={() => setShowDrafts(true)} style={styles.projectPill}>
            <BrandMark size={18} variant="lime" />
            <FolderOpen size={12} color={LIME} />
            <Text numberOfLines={1} style={styles.projectTitle}>
              {project.name}
            </Text>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 5 }}>
            <Pressable
              disabled={past.length === 0}
              onPress={() => dispatch(undoVideoEdit())}
              style={[styles.topIconBtn, { opacity: past.length === 0 ? 0.35 : 1 }]}
              accessibilityLabel="Undo edit"
            >
              <Undo2 size={16} color={TXT} />
            </Pressable>
            <Pressable
              disabled={future.length === 0}
              onPress={() => dispatch(redoVideoEdit())}
              style={[styles.topIconBtn, { opacity: future.length === 0 ? 0.35 : 1 }]}
              accessibilityLabel="Redo edit"
            >
              <Redo2 size={16} color={TXT} />
            </Pressable>
            <Pressable onPress={() => setTab('export')} style={styles.exportPill}>
              <Text style={styles.exportPillTxt}>Export</Text>
            </Pressable>
          </View>
        </View>

        {statusMsg ? (
          <View style={styles.statusToast}>
            <Text numberOfLines={2} style={styles.statusTxt}>
              {statusMsg}
            </Text>
            <Pressable onPress={() => setStatusMsg('')} hitSlop={8}>
              <Text style={{ color: LIME, fontSize: 11, fontFamily: FontFamily.bold }}>OK</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Center Live Preview Monitor */}
        <View style={styles.monitorArea}>
          <View
            style={[
              styles.canvasFrame,
              {
                width: Math.max(145, previewWidth),
                height: previewHeight,
                transform: [
                  {
                    scale:
                      motion.scale *
                      (activeClip?.transitionIn === 'zoom_smooth' && inTrans
                        ? 0.9 + transProgress * 0.1
                        : 1),
                  },
                  { translateX: motion.translateX },
                ],
                opacity:
                  activeClip?.transitionIn === 'crossfade' && inTrans
                    ? 0.35 + transProgress * 0.65
                    : activeClip?.transitionIn === 'soft_dip' && inTrans
                      ? transProgress
                      : 1,
              },
            ]}
          >
            {/* Visual Layer: Imported Web Video OR Crisp Studio Pose Scene */}
            <View
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: '#EFF3EA',
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                Platform.OS === 'web'
                  ? ({ filter: buildCssFilter(project.grading) } as object)
                  : undefined,
              ]}
            >
              {activeClip?.sourceType === 'imported_video' && activeClip.sourceUri && Platform.OS === 'web' ? (
                React.createElement('video', {
                  src: activeClip.sourceUri,
                  muted: project.audio.videoVolume <= 0.01,
                  playsInline: true,
                  loop: true,
                  autoPlay: playing,
                  style: { width: '100%', height: '100%', objectFit: 'cover' },
                })
              ) : (
                <YogaPoseIllustration
                  poseId={activeClip?.poseId ?? 'tree'}
                  instructorId={activeClip?.instructorId ?? 'inst_maya'}
                  width={Math.min(previewWidth - 8, 220)}
                  height={previewHeight - 16}
                  showBlob
                  showMat
                />
              )}
            </View>

            {/* Color Grade Tint / Fade / Vignette Layers */}
            {activePreset.tint !== 'transparent' ? (
              <View
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundColor: activePreset.tint, opacity: filterStrength },
                ]}
              />
            ) : null}
            {/* Rule-of-Thirds 3x3 Composition Grid */}
            {project.showGrid ? (
              <View pointerEvents="none" style={StyleSheet.absoluteFill}>
                <View style={{ position: 'absolute', left: '33.3%', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.28)' }} />
                <View style={{ position: 'absolute', left: '66.6%', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.28)' }} />
                <View style={{ position: 'absolute', top: '33.3%', left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.28)' }} />
                <View style={{ position: 'absolute', top: '66.6%', left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.28)' }} />
              </View>
            ) : null}
            {/* Picture-in-Picture Next Pose Guide */}
            {project.showPipGuide && nextClip ? (
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  right: 8,
                  bottom: 24,
                  width: 54,
                  height: 60,
                  borderRadius: 10,
                  backgroundColor: 'rgba(255,255,255,0.9)',
                  borderWidth: 1.5,
                  borderColor: LIME,
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                <YogaPoseIllustration
                  poseId={nextClip.poseId}
                  instructorId={nextClip.instructorId}
                  width={48}
                  height={48}
                  showBlob={false}
                />
                <Text style={{ fontSize: 6.5, fontFamily: FontFamily.bold, color: FOREST, marginTop: -6 }}>
                  NEXT
                </Text>
              </View>
            ) : null}
            {project.grading.fade > 0 ? (
              <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(244,247,240,${project.grading.fade * 0.55})` }]} />
            ) : null}
            {project.grading.vignette > 0 ? (
              <View
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFill,
                  {
                    borderWidth: 16,
                    borderColor: `rgba(10,20,14,${project.grading.vignette * 0.55})`,
                    borderRadius: 16,
                  },
                ]}
              />
            ) : null}
            {activeClip?.transitionIn === 'sage_wash' && inTrans ? (
              <View
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundColor: `rgba(212,227,194,${(1 - transProgress) * 0.85})` },
                ]}
              />
            ) : null}

            {/* HUD Overlays (clean flex header — zero badge collision!) */}
            {(project.showPoseHud || project.showTimerHud) ? (
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  top: 7,
                  left: 7,
                  right: 7,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 6,
                }}
              >
                {project.showPoseHud && activeClip ? (
                  <View style={[styles.poseHudBadge, { flexShrink: 1 }]}>
                    <Text numberOfLines={1} style={styles.poseHudTxt}>
                      {activeClip.title}
                    </Text>
                  </View>
                ) : (
                  <View />
                )}
                {project.showTimerHud ? (
                  <View style={styles.timerHudBadge}>
                    <Text style={styles.timerHudTxt}>{formatTimecode(playhead)}</Text>
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* Active Custom Text Overlays */}
            {activeOverlays.map((ov) => (
              <View
                key={ov.id}
                pointerEvents="none"
                style={[
                  styles.ovWrap,
                  ov.position === 'top'
                    ? { top: 36 }
                    : ov.position === 'center'
                      ? { top: '44%' }
                      : { bottom: 28 },
                ]}
              >
                <Text
                  style={{
                    color: ov.color,
                    fontSize: Math.min(ov.fontSize, 17),
                    fontFamily: ov.style === 'title' ? FontFamily.extraBold : FontFamily.semiBold,
                    textAlign: 'center',
                    textShadowColor: 'rgba(0,0,0,0.55)',
                    textShadowRadius: 6,
                  }}
                >
                  {ov.text}
                </Text>
              </View>
            ))}

            {project.showWatermark ? (
              <Text style={styles.watermarkTxt}>YOGA SLIM</Text>
            ) : null}
          </View>
          <Text style={styles.specTag}>
            {project.aspectRatio} · {project.resolution.toUpperCase()} · {project.fps} FPS · {activePreset.label}
          </Text>
        </View>

        {/* Transport Control Strip */}
        <View style={styles.transportRow}>
          <Text style={styles.timecodeTxt}>
            {formatTimecode(playhead)}{' '}
            <Text style={{ color: MUTED }}>/ {formatTimecode(totalDuration)}</Text>
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Pressable onPress={() => jumpClip(-1)} style={styles.tBtn}>
              <SkipBack size={15} color={TXT} />
            </Pressable>
            <Pressable onPress={() => setPlayhead((p) => Math.max(0, p - 1))} style={styles.tBtn}>
              <Text style={styles.tMicro}>-1s</Text>
            </Pressable>
            <Pressable onPress={() => setPlaying((p) => !p)} style={styles.playMainBtn}>
              {playing ? <Pause size={18} color={FOREST} fill={FOREST} /> : <Play size={18} color={FOREST} fill={FOREST} style={{ marginLeft: 2 }} />}
            </Pressable>
            <Pressable onPress={() => setPlayhead((p) => Math.min(totalDuration, p + 1))} style={styles.tBtn}>
              <Text style={styles.tMicro}>+1s</Text>
            </Pressable>
            <Pressable onPress={() => jumpClip(1)} style={styles.tBtn}>
              <SkipForward size={15} color={TXT} />
            </Pressable>
          </View>
          <Pressable onPress={() => setLoop((l) => !l)} style={[styles.tBtn, loop && { backgroundColor: '#253A2D' }]}>
            <Repeat size={14} color={loop ? LIME : MUTED} />
          </Pressable>
        </View>

        {/* Interactive Scrub Progress Bar */}
        <View style={{ paddingHorizontal: 14, paddingTop: 6, backgroundColor: '#111914' }}>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: '#24322A', overflow: 'hidden' }}>
            <View style={{ height: '100%', width: `${playheadPct}%`, backgroundColor: LIME, borderRadius: 3 }} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => (
              <Pressable key={frac} onPress={() => setPlayhead(frac * totalDuration)} hitSlop={6}>
                <Text style={{ fontFamily: FontFamily.medium, fontSize: 9, color: MUTED, fontVariant: ['tabular-nums'] }}>
                  {formatTimecode(frac * totalDuration)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Multi-Track Timeline */}
        <View style={styles.timelineWrap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, gap: 6 }}>
            <View>
              {/* Video Clip Track */}
              <View style={{ flexDirection: 'row', gap: 4, marginBottom: 5 }}>
                {project.clips.map((c, idx) => {
                  const eff = getClipEffectiveDuration(c);
                  const isActive = idx === activeMeta.clipIndex;
                  const blockW = Math.max(76, Math.round(eff * 18));
                  return (
                    <Pressable
                      key={c.id}
                      onPress={() => {
                        let cursor = 0;
                        for (let i = 0; i < idx; i++) cursor += getClipEffectiveDuration(project.clips[i]);
                        setPlayhead(cursor + 0.05);
                      }}
                      style={[
                        styles.clipBlock,
                        {
                          width: blockW,
                          borderColor: isActive ? LIME : BORDER,
                          backgroundColor: isActive ? '#223A2B' : ELEVATED,
                        },
                      ]}
                    >
                      <Film size={11} color={isActive ? LIME : MUTED} />
                      <Text numberOfLines={1} style={styles.clipTitle}>
                        {c.title}
                      </Text>
                      <Text style={styles.clipMeta}>
                        {eff.toFixed(1)}s · {c.speed}x
                      </Text>
                    </Pressable>
                  );
                })}
                <Pressable onPress={() => setShowPoseAdd(true)} style={styles.addClipBlock}>
                  <Plus size={16} color={LIME} />
                </Pressable>
              </View>

              {/* Overlay Track */}
              <View style={[styles.subTrack, { backgroundColor: '#192620' }]}>
                <Type size={11} color={LIME} />
                <Text numberOfLines={1} style={styles.subTrackTxt}>
                  {project.overlays.length
                    ? `${project.overlays.length} text cue(s): ${project.overlays.map((o) => o.text).join(' · ')}`
                    : 'No text overlays yet'}
                </Text>
              </View>

              {/* Audio Track Waveform Strip */}
              <View style={[styles.subTrack, { backgroundColor: '#1B2430', marginTop: 4 }]}>
                <Music size={11} color="#8AC5BF" />
                <Text numberOfLines={1} style={[styles.subTrackTxt, { color: '#BCE2DE' }]}>
                  {AMBIENT_OPTIONS.find((a) => a.id === project.audio.ambientSound)?.label ?? 'Quiet'} · Mix {Math.round(project.audio.musicVolume * 100)}%
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, marginLeft: 8 }}>
                  {[6, 12, 8, 14, 10, 7, 13, 9, 11, 6, 14, 8].map((bh, i) => (
                    <View key={i} style={{ width: 2.5, height: bh, borderRadius: 2, backgroundColor: '#5BB0A8', opacity: 0.7 }} />
                  ))}
                </View>
              </View>
            </View>
          </ScrollView>
        </View>

        {/* Inspector Drawer Panel */}
        <ScrollView style={styles.inspectorScroll} contentContainerStyle={{ padding: 14, paddingBottom: 18 }}>
          {tab === 'edit' ? (
            <View style={{ gap: 10 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Pressable onPress={() => void handleImportVideo()} style={styles.actionChipPrimary}>
                  <Upload size={13} color={FOREST} />
                  <Text style={styles.actionChipPrimaryTxt}>Import Video</Text>
                </Pressable>
                <Pressable onPress={() => setShowPoseAdd(true)} style={styles.actionChip}>
                  <Plus size={13} color={TXT} />
                  <Text style={styles.actionChipTxt}>Add Pose</Text>
                </Pressable>
                <Pressable onPress={handleSplit} style={styles.actionChip}>
                  <Scissors size={13} color={TXT} />
                  <Text style={styles.actionChipTxt}>Split</Text>
                </Pressable>
                <Pressable onPress={handleDuplicateClip} style={styles.actionChip}>
                  <Copy size={13} color={TXT} />
                  <Text style={styles.actionChipTxt}>Duplicate</Text>
                </Pressable>
                <Pressable onPress={handleDeleteClip} style={[styles.actionChip, { borderColor: '#5C2E2B' }]}>
                  <Trash2 size={13} color="#E37C72" />
                  <Text style={[styles.actionChipTxt, { color: '#E37C72' }]}>Delete</Text>
                </Pressable>
                {activeClip ? (
                  <>
                    <Pressable
                      onPress={() => commit({ clips: reorderClips(project.clips, activeMeta.clipIndex, -1) })}
                      style={styles.actionChip}
                    >
                      <ArrowLeft size={13} color={TXT} />
                    </Pressable>
                    <Pressable
                      onPress={() => commit({ clips: reorderClips(project.clips, activeMeta.clipIndex, 1) })}
                      style={styles.actionChip}
                    >
                      <ArrowRight size={13} color={TXT} />
                    </Pressable>
                  </>
                ) : null}
              </View>

              {activeClip ? (
                <View style={styles.panelBox}>
                  <Text style={styles.panelTitle}>Active Clip: {activeClip.title}</Text>
                  <View style={styles.stepperLine}>
                    <Text style={styles.panelLbl}>Trim In / Out</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Pressable
                        onPress={() => commitClip(activeClip.id, { trimInSec: Math.max(0, activeClip.trimInSec - 0.5) })}
                        style={styles.smBtn}
                      >
                        <Minus size={12} color={TXT} />
                      </Pressable>
                      <Text style={styles.monoVal}>{activeClip.trimInSec.toFixed(1)}s</Text>
                      <Pressable
                        onPress={() =>
                          commitClip(activeClip.id, {
                            trimInSec: Math.min(activeClip.trimOutSec - 0.5, activeClip.trimInSec + 0.5),
                          })
                        }
                        style={styles.smBtn}
                      >
                        <Plus size={12} color={TXT} />
                      </Pressable>
                      <Text style={{ color: MUTED }}>→</Text>
                      <Pressable
                        onPress={() =>
                          commitClip(activeClip.id, {
                            trimOutSec: Math.max(activeClip.trimInSec + 0.5, activeClip.trimOutSec - 0.5),
                          })
                        }
                        style={styles.smBtn}
                      >
                        <Minus size={12} color={TXT} />
                      </Pressable>
                      <Text style={styles.monoVal}>{activeClip.trimOutSec.toFixed(1)}s</Text>
                      <Pressable
                        onPress={() =>
                          commitClip(activeClip.id, {
                            trimOutSec: Math.min(activeClip.durationSec, activeClip.trimOutSec + 0.5),
                          })
                        }
                        style={styles.smBtn}
                      >
                        <Plus size={12} color={TXT} />
                      </Pressable>
                    </View>
                  </View>

                  <Text style={[styles.panelLbl, { marginTop: 10, marginBottom: 6 }]}>Speed ({activeClip.speed}x) & Ramp Curve</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {STUDIO_SPEEDS.map((sp) => (
                      <Pressable
                        key={sp}
                        onPress={() => commitClip(activeClip.id, { speed: sp })}
                        style={[
                          styles.pillOpt,
                          activeClip.speed === sp && { backgroundColor: LIME },
                        ]}
                      >
                        <Text style={[styles.pillOptTxt, activeClip.speed === sp && { color: FOREST }]}>{sp}x</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {SPEED_RAMP_CURVES.map((rc) => (
                      <Pressable
                        key={rc.id}
                        onPress={() => commitClip(activeClip.id, { speedRamp: rc.id as SpeedRampCurve })}
                        style={[
                          styles.pillOpt,
                          (activeClip.speedRamp ?? 'constant') === rc.id && { backgroundColor: SAGE },
                        ]}
                      >
                        <Text style={styles.pillOptTxt}>{rc.label}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}
            </View>
          ) : null}

          {tab === 'color' ? (
            <View style={{ gap: 10 }}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {COLOR_PRESETS.map((cp) => {
                  const active = project.grading.presetId === cp.id;
                  return (
                    <Pressable
                      key={cp.id}
                      onPress={() => commit({ grading: cp.grading })}
                      style={[styles.lutChip, active && { borderColor: LIME }]}
                    >
                      <View style={[styles.lutSwatch, { backgroundColor: cp.swatch }]} />
                      <Text style={styles.lutLbl}>{cp.label}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <View style={styles.panelBox}>
                <View style={styles.stepperLine}>
                  <Text style={styles.panelLbl}>LUT Intensity</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Pressable
                      onPress={() =>
                        commit({
                          grading: {
                            ...project.grading,
                            intensity: Math.max(0, Number(((project.grading.intensity ?? 1) - 0.1).toFixed(1))),
                          },
                        })
                      }
                      style={styles.smBtn}
                    >
                      <Minus size={12} color={TXT} />
                    </Pressable>
                    <Text style={[styles.monoVal, { minWidth: 44, textAlign: 'center' }]}>
                      {Math.round((project.grading.intensity ?? 1) * 100)}%
                    </Text>
                    <Pressable
                      onPress={() =>
                        commit({
                          grading: {
                            ...project.grading,
                            intensity: Math.min(1, Number(((project.grading.intensity ?? 1) + 0.1).toFixed(1))),
                          },
                        })
                      }
                      style={styles.smBtn}
                    >
                      <Plus size={12} color={TXT} />
                    </Pressable>
                  </View>
                </View>
                {gradingKeys.map((gk) => {
                  const val = project.grading[gk.key] ?? 0;
                  return (
                    <View key={gk.key} style={styles.stepperLine}>
                      <Text style={styles.panelLbl}>{gk.label}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <Pressable
                          onPress={() =>
                            commit({
                              grading: {
                                ...project.grading,
                                [gk.key]: Math.max(gk.min, Number((val - gk.step).toFixed(2))),
                              },
                            })
                          }
                          style={styles.smBtn}
                        >
                          <Minus size={12} color={TXT} />
                        </Pressable>
                        <Text style={[styles.monoVal, { minWidth: 44, textAlign: 'center' }]}>
                          {Math.round(val * 100)}
                        </Text>
                        <Pressable
                          onPress={() =>
                            commit({
                              grading: {
                                ...project.grading,
                                [gk.key]: Math.min(gk.max, Number((val + gk.step).toFixed(2))),
                              },
                            })
                          }
                          style={styles.smBtn}
                        >
                          <Plus size={12} color={TXT} />
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          ) : null}

          {tab === 'text' ? (
            <View style={{ gap: 10 }}>
              <View style={styles.panelBox}>
                <TextInput
                  value={overlayDraft}
                  onChangeText={setOverlayDraft}
                  placeholder="Enter overlay text..."
                  placeholderTextColor={MUTED}
                  style={styles.darkInput}
                />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {(['top', 'center', 'bottom'] as const).map((pos) => (
                    <Pressable
                      key={pos}
                      onPress={() => setOverlayPos(pos)}
                      style={[styles.pillOpt, overlayPos === pos && { backgroundColor: LIME }]}
                    >
                      <Text style={[styles.pillOptTxt, overlayPos === pos && { color: FOREST }]}>{pos}</Text>
                    </Pressable>
                  ))}
                  {(['title', 'pose_badge', 'caption'] as const).map((st) => (
                    <Pressable
                      key={st}
                      onPress={() => setOverlayStyle(st)}
                      style={[styles.pillOpt, overlayStyle === st && { backgroundColor: SAGE }]}
                    >
                      <Text style={styles.pillOptTxt}>{st.replace('_', ' ')}</Text>
                    </Pressable>
                  ))}
                  {['#FFFFFF', '#D4E3C2', '#F2EDE4', '#F28B30'].map((col) => (
                    <Pressable
                      key={col}
                      onPress={() => setOverlayColor(col)}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        backgroundColor: col,
                        borderWidth: overlayColor === col ? 2 : 0,
                        borderColor: '#FFFFFF',
                      }}
                    />
                  ))}
                </View>
                <Pressable onPress={handleAddOverlay} style={[styles.actionChipPrimary, { marginTop: 10, alignSelf: 'flex-start' }]}>
                  <Plus size={13} color={FOREST} />
                  <Text style={styles.actionChipPrimaryTxt}>Add at {formatTimecode(playhead)}</Text>
                </Pressable>
              </View>

              {project.overlays.map((ov) => (
                <View key={ov.id} style={styles.ovListRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.clipTitle}>{ov.text}</Text>
                    <Text style={styles.clipMeta}>
                      {ov.position} · {ov.startSec.toFixed(1)}s → {ov.endSec.toFixed(1)}s
                    </Text>
                  </View>
                  <Pressable onPress={() => commit({ overlays: project.overlays.filter((x) => x.id !== ov.id) })}>
                    <Trash2 size={15} color="#E37C72" />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : null}

          {tab === 'audio' ? (
            <View style={styles.panelBox}>
              <Text style={styles.panelTitle}>Soundtrack & Ambient Bed</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }}>
                {AMBIENT_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt.id}
                    onPress={() => commit({ audio: { ...project.audio, ambientSound: opt.id } })}
                    style={[
                      styles.pillOpt,
                      project.audio.ambientSound === opt.id && { backgroundColor: LIME },
                    ]}
                  >
                    <Text style={[styles.pillOptTxt, project.audio.ambientSound === opt.id && { color: FOREST }]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              {(
                [
                  ['videoVolume', 'Clip Audio'],
                  ['musicVolume', 'Ambient Music'],
                  ['voiceVolume', 'Voiceover'],
                ] as const
              ).map(([k, lbl]) => (
                <View key={k} style={styles.stepperLine}>
                  <Text style={styles.panelLbl}>{lbl}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Pressable
                      onPress={() =>
                        commit({ audio: { ...project.audio, [k]: Math.max(0, Number((project.audio[k] - 0.1).toFixed(1))) } })
                      }
                      style={styles.smBtn}
                    >
                      <Minus size={12} color={TXT} />
                    </Pressable>
                    <Text style={styles.monoVal}>{Math.round(project.audio[k] * 100)}%</Text>
                    <Pressable
                      onPress={() =>
                        commit({ audio: { ...project.audio, [k]: Math.min(1, Number((project.audio[k] + 0.1).toFixed(1))) } })
                      }
                      style={styles.smBtn}
                    >
                      <Plus size={12} color={TXT} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {tab === 'fx' ? (
            <View style={{ gap: 10 }}>
              <View style={styles.panelBox}>
                <Text style={styles.panelTitle}>Clip Transition In</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {TRANSITION_OPTIONS.map((tr) => (
                    <Pressable
                      key={tr.id}
                      onPress={() => {
                        if (!activeClip) return;
                        commitClip(activeClip.id, { transitionIn: tr.id as TransitionType });
                      }}
                      style={[
                        styles.pillOpt,
                        activeClip?.transitionIn === tr.id && { backgroundColor: LIME },
                      ]}
                    >
                      <Text style={[styles.pillOptTxt, activeClip?.transitionIn === tr.id && { color: FOREST }]}>
                        {tr.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.panelBox}>
                <Text style={styles.panelTitle}>Clip Motion & Keyframe Preset</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {MOTION_PRESETS.map((mp) => (
                    <Pressable
                      key={mp.id}
                      onPress={() => {
                        if (!activeClip) return;
                        commitClip(activeClip.id, { motionPreset: mp.id as MotionPreset });
                      }}
                      style={[
                        styles.pillOpt,
                        (activeClip?.motionPreset ?? 'none') === mp.id && { backgroundColor: SAGE },
                      ]}
                    >
                      <Text style={styles.pillOptTxt}>{mp.label}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.panelBox}>
                <View style={styles.switchRow}>
                  <Text style={styles.panelLbl}>Rule-of-Thirds Grid (3×3)</Text>
                  <Switch
                    value={Boolean(project.showGrid)}
                    onValueChange={(v) => {
                      commit({ showGrid: v });
                    }}
                    trackColor={{ false: BORDER, true: SAGE }}
                  />
                </View>
                <View style={styles.switchRow}>
                  <Text style={styles.panelLbl}>PiP Next-Pose Reference</Text>
                  <Switch
                    value={Boolean(project.showPipGuide)}
                    onValueChange={(v) => {
                      commit({ showPipGuide: v });
                    }}
                    trackColor={{ false: BORDER, true: SAGE }}
                  />
                </View>
                <View style={styles.switchRow}>
                  <Text style={styles.panelLbl}>Countdown Timer HUD</Text>
                  <Switch
                    value={project.showTimerHud}
                    onValueChange={(v) => {
                      commit({ showTimerHud: v });
                    }}
                    trackColor={{ false: BORDER, true: SAGE }}
                  />
                </View>
                <View style={styles.switchRow}>
                  <Text style={styles.panelLbl}>Pose Name Badge</Text>
                  <Switch
                    value={project.showPoseHud}
                    onValueChange={(v) => {
                      commit({ showPoseHud: v });
                    }}
                    trackColor={{ false: BORDER, true: SAGE }}
                  />
                </View>
                <View style={styles.switchRow}>
                  <Text style={styles.panelLbl}>Yoga Slim Watermark</Text>
                  <Switch
                    value={project.showWatermark}
                    onValueChange={(v) => {
                      commit({ showWatermark: v });
                    }}
                    trackColor={{ false: BORDER, true: SAGE }}
                  />
                </View>
              </View>
            </View>
          ) : null}

          {tab === 'format' ? (
            <View style={{ gap: 10 }}>
              <View style={styles.panelBox}>
                <Text style={styles.panelTitle}>Aspect Ratio</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                  {ASPECT_RATIOS.map((ar) => (
                    <Pressable
                      key={ar.id}
                      onPress={() => commit({ aspectRatio: ar.id as VideoAspectRatio })}
                      style={[
                        styles.ratioCard,
                        project.aspectRatio === ar.id && { borderColor: LIME, backgroundColor: '#223A2B' },
                      ]}
                    >
                      <Text style={styles.ratioTitle}>{ar.label}</Text>
                      <Text style={styles.clipMeta}>{ar.sub}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
              <View style={styles.panelBox}>
                <Text style={styles.panelLbl}>Project Name</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                  <TextInput value={renameDraft} onChangeText={setRenameDraft} style={[styles.darkInput, { flex: 1 }]} />
                  <Pressable
                    onPress={() => {
                      commit({ name: renameDraft.trim() || project.name });
                      setStatusMsg('Project renamed.');
                    }}
                    style={styles.actionChipPrimary}
                  >
                    <Text style={styles.actionChipPrimaryTxt}>Save</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ) : null}

          {tab === 'export' ? (
            <View style={[styles.panelBox, { gap: 10 }]}>
              <Text style={styles.panelTitle}>Export Settings</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {(['720p', '1080p', '4k'] as const).map((res) => (
                  <Pressable
                    key={res}
                    onPress={() => commit({ resolution: res })}
                    style={[styles.pillOpt, project.resolution === res && { backgroundColor: LIME }]}
                  >
                    <Text style={[styles.pillOptTxt, project.resolution === res && { color: FOREST }]}>
                      {res.toUpperCase()}
                    </Text>
                  </Pressable>
                ))}
                {([24, 30, 60] as const).map((fps) => (
                  <Pressable
                    key={fps}
                    onPress={() => commit({ fps })}
                    style={[styles.pillOpt, project.fps === fps && { backgroundColor: SAGE }]}
                  >
                    <Text style={styles.pillOptTxt}>{fps}fps</Text>
                  </Pressable>
                ))}
              </View>

              <Pressable
                disabled={exporting}
                onPress={() => void handleExportWebFrameOrVideo()}
                style={styles.exportBigBtn}
              >
                <Download size={16} color={FOREST} />
                <Text style={styles.exportBigTxt}>
                  {exporting
                    ? 'Rendering...'
                    : Platform.OS === 'web'
                      ? 'Render WebM Video / Snapshot'
                      : 'Export Timeline Project (Native FFmpeg Hook)'}
                </Text>
              </Pressable>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
                <Text style={styles.clipMeta}>
                  {project.clips.length} clips · {project.overlays.length} overlays · {formatTimecode(totalDuration)}
                </Text>
                <Text style={[styles.monoVal, { fontSize: 11 }]}>~{estMb} MB est.</Text>
              </View>

              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable onPress={() => void handleExportEdl()} style={[styles.actionChip, { flex: 1, justifyContent: 'center' }]}>
                  <Layers size={13} color={TXT} />
                  <Text style={styles.actionChipTxt}>EDL JSON</Text>
                </Pressable>
                <Pressable onPress={() => void handleExportSrt()} style={[styles.actionChip, { flex: 1, justifyContent: 'center' }]}>
                  <Type size={13} color={TXT} />
                  <Text style={styles.actionChipTxt}>SRT Captions</Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    void Share.share({
                      message: `Edited "${project.name}" (${project.aspectRatio}, ${formatTimecode(totalDuration)}) in Yoga Slim Pro Studio!`,
                    })
                  }
                  style={[styles.actionChip, { flex: 1, justifyContent: 'center' }]}>
                  <Sparkles size={13} color={TXT} />
                  <Text style={styles.actionChipTxt}>Share</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </ScrollView>

        {/* Bottom Pro Tool Dock */}
        <View style={styles.dock}>
          {(
            [
              { id: 'edit', label: 'Edit', icon: Scissors },
              { id: 'color', label: 'Color', icon: Palette },
              { id: 'text', label: 'Text', icon: Type },
              { id: 'audio', label: 'Audio', icon: Music },
              { id: 'fx', label: 'FX', icon: Sparkles },
              { id: 'format', label: 'Ratio', icon: Ratio },
              { id: 'export', label: 'Export', icon: Download },
            ] as Array<{ id: StudioTab; label: string; icon: typeof Scissors }>
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <Pressable key={item.id} onPress={() => setTab(item.id)} style={styles.dockBtn}>
                <Icon size={18} color={active ? LIME : MUTED} />
                <Text style={[styles.dockLbl, { color: active ? LIME : MUTED }]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Drafts Manager Modal */}
        <Modal visible={showDrafts} transparent animationType="slide" onRequestClose={() => setShowDrafts(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 18, color: TXT, marginBottom: 10 }}>
                Saved Studio Drafts ({projects.length})
              </Text>
              <ScrollView style={{ maxHeight: 300 }}>
                {projects.map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => {
                      dispatch(selectVideoProject(p.id));
                      setShowDrafts(false);
                    }}
                    style={[
                      styles.ovListRow,
                      { borderColor: p.id === project.id ? LIME : BORDER, borderWidth: 1, marginBottom: 8 },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.clipTitle}>{p.name}</Text>
                      <Text style={styles.clipMeta}>
                        {p.aspectRatio} · {p.clips.length} clips · {formatTimecode(getProjectTotalDuration(p))}
                      </Text>
                    </View>
                    <Pressable onPress={() => dispatch(duplicateVideoProject(p.id))} style={{ marginRight: 10 }}>
                      <Copy size={15} color={LIME} />
                    </Pressable>
                    <Pressable onPress={() => dispatch(deleteVideoProject(p.id))}>
                      <Trash2 size={15} color="#E37C72" />
                    </Pressable>
                  </Pressable>
                ))}
              </ScrollView>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                <Pressable
                  onPress={() => {
                    const fresh = createSampleYogaReelProject();
                    fresh.id = createId('vp');
                    fresh.name = `Yoga Flow Draft ${projects.length + 1}`;
                    dispatch(addVideoProject(fresh));
                    setShowDrafts(false);
                  }}
                  style={[styles.exportBigBtn, { flex: 1 }]}
                >
                  <Plus size={15} color={FOREST} />
                  <Text style={styles.exportBigTxt}>New Draft</Text>
                </Pressable>
                <Pressable onPress={() => setShowDrafts(false)} style={styles.actionChip}>
                  <Text style={styles.actionChipTxt}>Close</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        {/* Add Studio Pose Clip Modal */}
        <Modal visible={showPoseAdd} transparent animationType="slide" onRequestClose={() => setShowPoseAdd(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 18, color: TXT, marginBottom: 10 }}>
                Add Studio Pose Clip
              </Text>
              <ScrollView style={{ maxHeight: 340 }}>
                {YOGA_POSES.map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => {
                      commit({
                        clips: [
                          ...project.clips,
                          {
                            id: createId('clp'),
                            title: p.name,
                            poseId: p.id,
                            instructorId: activeClip?.instructorId ?? 'inst_maya',
                            sourceType: 'studio_pose',
                            durationSec: 6,
                            trimInSec: 0,
                            trimOutSec: 6,
                            speed: 1,
                            volume: 1,
                            transitionIn: 'crossfade',
                          },
                        ],
                      });
                      setShowPoseAdd(false);
                    }}
                    style={[styles.ovListRow, { marginBottom: 6 }]}
                  >
                    <Text style={styles.clipTitle}>{p.name}</Text>
                    <Plus size={16} color={LIME} />
                  </Pressable>
                ))}
              </ScrollView>
              <Pressable onPress={() => setShowPoseAdd(false)} style={[styles.actionChip, { marginTop: 10, alignSelf: 'stretch', justifyContent: 'center' }]}>
                <Text style={styles.actionChipTxt}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  frame: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', backgroundColor: BG },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  topIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: PANEL,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 34,
    paddingHorizontal: 12,
    borderRadius: Radius.pill,
    backgroundColor: PANEL,
    borderWidth: 1,
    borderColor: BORDER,
  },
  projectTitle: { fontFamily: FontFamily.bold, fontSize: 12.5, color: TXT },
  exportPill: { height: 34, paddingHorizontal: 13, borderRadius: Radius.pill, backgroundColor: LIME, alignItems: 'center', justifyContent: 'center' },
  exportPillTxt: { fontFamily: FontFamily.bold, fontSize: 12, color: FOREST },
  statusToast: {
    marginHorizontal: 14,
    marginBottom: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.md,
    backgroundColor: '#213529',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusTxt: { flex: 1, fontFamily: FontFamily.medium, fontSize: 11.5, color: LIME },
  monitorArea: { alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  canvasFrame: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: BORDER,
    backgroundColor: '#EFF3EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  poseHudBadge: {
    backgroundColor: 'rgba(15,42,30,0.8)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  poseHudTxt: { fontFamily: FontFamily.bold, fontSize: 9, color: '#FFFFFF' },
  timerHudBadge: {
    backgroundColor: 'rgba(15,42,30,0.8)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  timerHudTxt: { fontFamily: FontFamily.bold, fontSize: 9, color: LIME, fontVariant: ['tabular-nums'] },
  ovWrap: { position: 'absolute', left: 10, right: 10, alignItems: 'center' },
  watermarkTxt: {
    position: 'absolute',
    bottom: 6,
    fontFamily: FontFamily.bold,
    fontSize: 8.5,
    letterSpacing: 1.6,
    color: 'rgba(22,59,42,0.65)',
  },
  specTag: { fontFamily: FontFamily.medium, fontSize: 10, color: MUTED, marginTop: 6, letterSpacing: 0.4 },
  transportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: BORDER,
    backgroundColor: PANEL,
  },
  timecodeTxt: { fontFamily: FontFamily.bold, fontSize: 12, color: TXT, fontVariant: ['tabular-nums'] },
  tBtn: { paddingHorizontal: 8, height: 32, borderRadius: 16, backgroundColor: ELEVATED, alignItems: 'center', justifyContent: 'center' },
  tMicro: { fontFamily: FontFamily.bold, fontSize: 10.5, color: TXT },
  playMainBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: LIME, alignItems: 'center', justifyContent: 'center' },
  timelineWrap: { paddingVertical: 10, backgroundColor: '#111914', borderBottomWidth: 1, borderColor: BORDER },
  clipBlock: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1.5, justifyContent: 'center' },
  clipTitle: { fontFamily: FontFamily.bold, fontSize: 11.5, color: TXT, marginTop: 2 },
  clipMeta: { fontFamily: FontFamily.medium, fontSize: 9.5, color: MUTED },
  addClipBlock: {
    width: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: SAGE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 320,
  },
  subTrackTxt: { fontFamily: FontFamily.medium, fontSize: 10.5, color: LIME },
  inspectorScroll: { flex: 1, backgroundColor: BG },
  panelBox: { backgroundColor: PANEL, borderRadius: Radius.lg, padding: 12, borderWidth: 1, borderColor: BORDER },
  panelTitle: { fontFamily: FontFamily.bold, fontSize: 13, color: TXT, marginBottom: 6 },
  panelLbl: { fontFamily: FontFamily.semiBold, fontSize: 12, color: TXT },
  monoVal: { fontFamily: FontFamily.bold, fontSize: 12, color: LIME, fontVariant: ['tabular-nums'] },
  stepperLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  smBtn: { width: 28, height: 26, borderRadius: 8, backgroundColor: ELEVATED, alignItems: 'center', justifyContent: 'center' },
  actionChipPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: LIME,
  },
  actionChipPrimaryTxt: { fontFamily: FontFamily.bold, fontSize: 12, color: FOREST },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: ELEVATED,
    borderWidth: 1,
    borderColor: BORDER,
  },
  actionChipTxt: { fontFamily: FontFamily.semiBold, fontSize: 12, color: TXT },
  pillOpt: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: Radius.pill, backgroundColor: ELEVATED, marginRight: 6 },
  pillOptTxt: { fontFamily: FontFamily.bold, fontSize: 11.5, color: TXT, textTransform: 'capitalize' },
  lutChip: { alignItems: 'center', marginRight: 10, borderWidth: 1.5, borderColor: 'transparent', borderRadius: 12, padding: 4 },
  lutSwatch: { width: 48, height: 34, borderRadius: 8, marginBottom: 4 },
  lutLbl: { fontFamily: FontFamily.semiBold, fontSize: 10.5, color: TXT },
  darkInput: {
    backgroundColor: ELEVATED,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: TXT,
  },
  ovListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: PANEL,
    borderRadius: Radius.md,
    padding: 10,
  },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  ratioCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: BORDER,
    backgroundColor: ELEVATED,
  },
  ratioTitle: { fontFamily: FontFamily.extraBold, fontSize: 14, color: TXT },
  exportBigBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: LIME,
    paddingVertical: 13,
    borderRadius: Radius.pill,
  },
  exportBigTxt: { fontFamily: FontFamily.bold, fontSize: 13, color: FOREST },
  dock: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderTopWidth: 1,
    borderColor: BORDER,
    backgroundColor: PANEL,
  },
  dockBtn: { alignItems: 'center', justifyContent: 'center', gap: 3, minWidth: 46 },
  dockLbl: { fontFamily: FontFamily.semiBold, fontSize: 10 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.68)', justifyContent: 'flex-end', padding: 14 },
  modalCard: { backgroundColor: PANEL, borderRadius: Radius.xxl, padding: 18, borderWidth: 1, borderColor: BORDER },
});
