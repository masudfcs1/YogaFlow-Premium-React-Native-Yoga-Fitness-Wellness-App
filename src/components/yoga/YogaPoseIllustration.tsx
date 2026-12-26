import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Stop } from 'react-native-svg';
import { INSTRUCTOR_BY_ID } from '@/features/instructors/data/instructors';
import type { Instructor, PoseId } from '@/types/domain';

type Pt = [number, number];

interface PoseKeypoints2D {
  /** Render depth order hints */
  view: 'front' | 'side';
  pelvis: Pt;
  torsoTop: Pt;
  head: Pt;
  headTilt?: number;
  lShoulder: Pt;
  lElbow: Pt;
  lHand: Pt;
  rShoulder: Pt;
  rElbow: Pt;
  rHand: Pt;
  lHip: Pt;
  lKnee: Pt;
  lFoot: Pt;
  rHip: Pt;
  rKnee: Pt;
  rFoot: Pt;
  shadowX: number;
  shadowRx: number;
  shadowY: number;
  backLimbs?: Array<'lLeg' | 'rLeg' | 'lArm' | 'rArm'>;
  ponytailDir?: [number, number];
}

/**
 * Carefully balanced anatomical 2D pose coordinates on a 180x200 studio canvas
 * (floor baseline around y = 176) so every single one of the 18 yoga poses
 * reads cleanly, gracefully, and immediately on mobile cards and full screen.
 */
const POSE_POINTS: Record<PoseId, PoseKeypoints2D> = {
  mountain: {
    view: 'front',
    pelvis: [90, 102],
    torsoTop: [90, 56],
    head: [90, 34],
    lShoulder: [74, 60],
    lElbow: [68, 90],
    lHand: [64, 118],
    rShoulder: [106, 60],
    rElbow: [112, 90],
    rHand: [116, 118],
    lHip: [81, 104],
    lKnee: [80, 138],
    lFoot: [79, 173],
    rHip: [99, 104],
    rKnee: [100, 138],
    rFoot: [101, 173],
    shadowX: 90,
    shadowRx: 26,
    shadowY: 176,
  },
  tree: {
    view: 'front',
    pelvis: [90, 102],
    torsoTop: [90, 56],
    head: [90, 34],
    lShoulder: [74, 60],
    lElbow: [65, 80],
    lHand: [86, 72],
    rShoulder: [106, 60],
    rElbow: [115, 80],
    rHand: [94, 72],
    lHip: [83, 104],
    lKnee: [84, 139],
    lFoot: [84, 174],
    rHip: [99, 104],
    rKnee: [126, 118],
    rFoot: [91, 138],
    shadowX: 88,
    shadowRx: 24,
    shadowY: 176,
    backLimbs: ['rLeg'],
  },
  garland: {
    view: 'front',
    pelvis: [90, 142],
    torsoTop: [90, 96],
    head: [90, 74],
    lShoulder: [74, 100],
    lElbow: [64, 126],
    lHand: [86, 114],
    rShoulder: [106, 100],
    rElbow: [116, 126],
    rHand: [94, 114],
    lHip: [78, 142],
    lKnee: [55, 134],
    lFoot: [68, 172],
    rHip: [102, 142],
    rKnee: [125, 134],
    rFoot: [112, 172],
    shadowX: 90,
    shadowRx: 38,
    shadowY: 176,
    backLimbs: ['lLeg', 'rLeg'],
  },
  pigeon: {
    view: 'side',
    pelvis: [92, 152],
    torsoTop: [82, 106],
    head: [78, 82],
    lShoulder: [84, 112],
    lElbow: [76, 142],
    lHand: [72, 170],
    rShoulder: [86, 112],
    rElbow: [96, 142],
    rHand: [100, 170],
    lHip: [92, 154],
    lKnee: [62, 160],
    lFoot: [92, 166],
    rHip: [98, 154],
    rKnee: [134, 162],
    rFoot: [164, 164],
    shadowX: 102,
    shadowRx: 62,
    shadowY: 172,
    backLimbs: ['lArm', 'lLeg'],
    ponytailDir: [16, -2],
  },
  reclined_bound_angle: {
    view: 'side',
    pelvis: [98, 160],
    torsoTop: [54, 152],
    head: [34, 148],
    headTilt: -80,
    lShoulder: [56, 150],
    lElbow: [72, 138],
    lHand: [88, 148],
    rShoulder: [56, 154],
    rElbow: [76, 160],
    rHand: [94, 158],
    lHip: [98, 160],
    lKnee: [122, 118],
    lFoot: [154, 162],
    rHip: [100, 162],
    rKnee: [126, 128],
    rFoot: [156, 164],
    shadowX: 92,
    shadowRx: 66,
    shadowY: 172,
    backLimbs: ['lLeg', 'lArm'],
  },
  warrior_1: {
    view: 'side',
    pelvis: [88, 106],
    torsoTop: [82, 62],
    head: [80, 40],
    lShoulder: [82, 66],
    lElbow: [84, 42],
    lHand: [86, 18],
    rShoulder: [85, 66],
    rElbow: [89, 42],
    rHand: [92, 18],
    lHip: [84, 108],
    lKnee: [54, 126],
    lFoot: [54, 173],
    rHip: [92, 108],
    rKnee: [120, 140],
    rFoot: [144, 172],
    shadowX: 96,
    shadowRx: 52,
    shadowY: 176,
    backLimbs: ['lArm', 'rLeg'],
    ponytailDir: [16, -2],
  },
  warrior_2: {
    view: 'front',
    pelvis: [90, 108],
    torsoTop: [90, 62],
    head: [84, 40],
    lShoulder: [74, 66],
    lElbow: [46, 66],
    lHand: [20, 65],
    rShoulder: [106, 66],
    rElbow: [134, 66],
    rHand: [160, 65],
    lHip: [80, 110],
    lKnee: [50, 126],
    lFoot: [48, 173],
    rHip: [100, 110],
    rKnee: [124, 140],
    rFoot: [144, 173],
    shadowX: 94,
    shadowRx: 54,
    shadowY: 176,
  },
  downward_dog: {
    view: 'side',
    pelvis: [92, 74],
    torsoTop: [62, 118],
    head: [56, 134],
    lShoulder: [62, 120],
    lElbow: [46, 146],
    lHand: [32, 172],
    rShoulder: [66, 122],
    rElbow: [50, 148],
    rHand: [38, 172],
    lHip: [90, 76],
    lKnee: [116, 122],
    lFoot: [142, 172],
    rHip: [96, 78],
    rKnee: [122, 124],
    rFoot: [148, 172],
    shadowX: 90,
    shadowRx: 62,
    shadowY: 176,
    backLimbs: ['lArm', 'lLeg'],
    ponytailDir: [-12, 12],
  },
  cobra: {
    view: 'side',
    pelvis: [98, 160],
    torsoTop: [68, 112],
    head: [66, 88],
    lShoulder: [68, 118],
    lElbow: [68, 145],
    lHand: [62, 170],
    rShoulder: [72, 118],
    rElbow: [74, 146],
    rHand: [70, 170],
    lHip: [98, 160],
    lKnee: [132, 162],
    lFoot: [164, 160],
    rHip: [102, 162],
    rKnee: [134, 164],
    rFoot: [166, 164],
    shadowX: 108,
    shadowRx: 62,
    shadowY: 172,
    backLimbs: ['lArm', 'lLeg'],
    ponytailDir: [16, -2],
  },
  childs_pose: {
    view: 'side',
    pelvis: [126, 146],
    torsoTop: [82, 148],
    head: [70, 158],
    lShoulder: [80, 150],
    lElbow: [52, 162],
    lHand: [26, 168],
    rShoulder: [84, 152],
    rElbow: [58, 164],
    rHand: [32, 168],
    lHip: [124, 148],
    lKnee: [102, 164],
    lFoot: [148, 166],
    rHip: [128, 150],
    rKnee: [108, 166],
    rFoot: [152, 168],
    shadowX: 90,
    shadowRx: 64,
    shadowY: 173,
    backLimbs: ['lArm', 'lLeg'],
  },
  bridge: {
    view: 'side',
    pelvis: [88, 108],
    torsoTop: [126, 154],
    head: [146, 160],
    headTilt: 75,
    lShoulder: [124, 156],
    lElbow: [100, 164],
    lHand: [74, 168],
    rShoulder: [128, 158],
    rElbow: [104, 166],
    rHand: [78, 170],
    lHip: [84, 110],
    lKnee: [50, 120],
    lFoot: [50, 172],
    rHip: [90, 112],
    rKnee: [56, 124],
    rFoot: [58, 172],
    shadowX: 96,
    shadowRx: 60,
    shadowY: 176,
    backLimbs: ['lArm', 'lLeg'],
  },
  plank: {
    view: 'side',
    pelvis: [98, 116],
    torsoTop: [60, 104],
    head: [40, 96],
    lShoulder: [58, 108],
    lElbow: [58, 140],
    lHand: [56, 172],
    rShoulder: [62, 110],
    rElbow: [62, 142],
    rHand: [62, 172],
    lHip: [98, 118],
    lKnee: [128, 142],
    lFoot: [154, 170],
    rHip: [102, 120],
    rKnee: [132, 144],
    rFoot: [160, 170],
    shadowX: 102,
    shadowRx: 60,
    shadowY: 175,
    backLimbs: ['lArm', 'lLeg'],
    ponytailDir: [14, -8],
  },
  cat_cow: {
    view: 'side',
    pelvis: [120, 110],
    torsoTop: [66, 112],
    head: [48, 96],
    lShoulder: [64, 114],
    lElbow: [64, 144],
    lHand: [62, 172],
    rShoulder: [70, 114],
    rElbow: [70, 144],
    rHand: [70, 172],
    lHip: [118, 112],
    lKnee: [118, 162],
    lFoot: [146, 166],
    rHip: [124, 114],
    rKnee: [124, 164],
    rFoot: [152, 166],
    shadowX: 100,
    shadowRx: 52,
    shadowY: 175,
    backLimbs: ['lArm', 'lLeg'],
    ponytailDir: [14, -6],
  },
  triangle: {
    view: 'front',
    pelvis: [82, 102],
    torsoTop: [114, 100],
    head: [126, 86],
    lShoulder: [112, 92],
    lElbow: [112, 58],
    lHand: [112, 24],
    rShoulder: [116, 108],
    rElbow: [122, 138],
    rHand: [128, 166],
    lHip: [74, 106],
    lKnee: [62, 138],
    lFoot: [50, 173],
    rHip: [92, 106],
    rKnee: [112, 138],
    rFoot: [130, 173],
    shadowX: 90,
    shadowRx: 48,
    shadowY: 176,
  },
  chair: {
    view: 'side',
    pelvis: [108, 116],
    torsoTop: [82, 74],
    head: [76, 52],
    lShoulder: [80, 78],
    lElbow: [62, 56],
    lHand: [44, 34],
    rShoulder: [84, 78],
    rElbow: [66, 56],
    rHand: [50, 34],
    lHip: [106, 118],
    lKnee: [76, 134],
    lFoot: [84, 173],
    rHip: [112, 120],
    rKnee: [82, 136],
    rFoot: [90, 173],
    shadowX: 94,
    shadowRx: 34,
    shadowY: 176,
    backLimbs: ['lArm', 'lLeg'],
    ponytailDir: [16, -2],
  },
  seated_forward_bend: {
    view: 'side',
    pelvis: [66, 158],
    torsoTop: [102, 126],
    head: [118, 118],
    lShoulder: [102, 128],
    lElbow: [124, 136],
    lHand: [148, 154],
    rShoulder: [104, 130],
    rElbow: [126, 140],
    rHand: [152, 156],
    lHip: [68, 160],
    lKnee: [112, 160],
    lFoot: [156, 156],
    rHip: [70, 162],
    rKnee: [114, 162],
    rFoot: [158, 158],
    shadowX: 112,
    shadowRx: 58,
    shadowY: 172,
    backLimbs: ['lArm', 'lLeg'],
  },
  butterfly: {
    view: 'front',
    pelvis: [90, 152],
    torsoTop: [90, 102],
    head: [90, 76],
    lShoulder: [73, 106],
    lElbow: [62, 132],
    lHand: [76, 156],
    rShoulder: [107, 106],
    rElbow: [118, 132],
    rHand: [104, 156],
    lHip: [80, 154],
    lKnee: [50, 162],
    lFoot: [84, 168],
    rHip: [100, 154],
    rKnee: [130, 162],
    rFoot: [96, 168],
    shadowX: 90,
    shadowRx: 46,
    shadowY: 175,
    backLimbs: ['lLeg', 'rLeg'],
  },
  savasana: {
    view: 'side',
    pelvis: [96, 162],
    torsoTop: [54, 160],
    head: [32, 156],
    headTilt: -82,
    lShoulder: [56, 158],
    lElbow: [74, 162],
    lHand: [90, 168],
    rShoulder: [56, 162],
    rElbow: [78, 168],
    rHand: [96, 170],
    lHip: [96, 162],
    lKnee: [130, 162],
    lFoot: [162, 156],
    rHip: [98, 164],
    rKnee: [132, 164],
    rFoot: [164, 160],
    shadowX: 96,
    shadowRx: 72,
    shadowY: 173,
    backLimbs: ['lArm', 'lLeg'],
  },
};

export const YogaPoseIllustration: React.FC<{
  poseId: PoseId;
  instructorId?: string;
  instructor?: Instructor;
  width?: number;
  height?: number;
  showBlob?: boolean;
  blobColor?: string;
  showMat?: boolean;
  mirror?: boolean;
}> = ({
  poseId,
  instructorId = 'inst_maya',
  instructor,
  width = 128,
  height = 136,
  showBlob = true,
  blobColor = '#DCE7CE',
  showMat = false,
  mirror = false,
}) => {
  const inst = instructor ?? INSTRUCTOR_BY_ID[instructorId] ?? INSTRUCTOR_BY_ID.inst_maya;
  const kp = POSE_POINTS[poseId] ?? POSE_POINTS.mountain;
  const app = inst.appearance;

  const isBack = (name: 'lLeg' | 'rLeg' | 'lArm' | 'rArm') => Boolean(kp.backLimbs?.includes(name));
  const dimFactor = (back: boolean) => (back ? 0.84 : 1);

  const renderLimb = (
    p1: Pt,
    p2: Pt,
    p3: Pt,
    color: string,
    upperW: number,
    lowerW: number,
    isBackLimb: boolean,
    isLeg: boolean
  ) => (
    <G opacity={dimFactor(isBackLimb)}>
      {/* Subtle outer contour for crisp separation */}
      <Line x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke={color} strokeWidth={upperW} strokeLinecap="round" />
      <Line x1={p2[0]} y1={p2[1]} x2={p3[0]} y2={p3[1]} stroke={color} strokeWidth={lowerW} strokeLinecap="round" />
      {/* Joint rounding highlight */}
      <Circle cx={p2[0]} cy={p2[1]} r={lowerW * 0.48} fill={color} />
      {isLeg ? (
        <Ellipse cx={p3[0] + (kp.view === 'side' ? -2 : 0)} cy={p3[1] + 2} rx={6.5} ry={3.2} fill={app.skinTone} />
      ) : (
        <Circle cx={p3[0]} cy={p3[1]} r={3.8} fill={app.skinTone} />
      )}
    </G>
  );

  // Midpoint for realistic sports bra / waist skin band
  const mx = kp.pelvis[0] + (kp.torsoTop[0] - kp.pelvis[0]) * 0.42;
  const my = kp.pelvis[1] + (kp.torsoTop[1] - kp.pelvis[1]) * 0.42;
  const braX = kp.pelvis[0] + (kp.torsoTop[0] - kp.pelvis[0]) * 0.62;
  const braY = kp.pelvis[1] + (kp.torsoTop[1] - kp.pelvis[1]) * 0.62;

  const torsoWidth = (kp.view === 'front' ? 23 : 16) * app.shoulderScale;
  const hipWidth = (kp.view === 'front' ? 22 : 17) * app.hipScale;
  const thighW = kp.view === 'front' ? 12.2 : 12.8;
  const calfW = 9.2;
  const armW = 7.4;
  const foreW = 6.2;

  const renderHair = () => {
    const [hx, hy] = kp.head;
    const dx = kp.ponytailDir?.[0] ?? 10;
    const dy = kp.ponytailDir?.[1] ?? -4;
    if (app.hairStyle === 'bun') {
      return (
        <G>
          <Circle cx={hx + (kp.view === 'side' ? 9 : 0)} cy={hy - 11} r={6.5} fill={app.hairColor} />
          <Path
            d={`M${hx - 10},${hy - 2} C${hx - 10},${hy - 14} ${hx + 10},${hy - 14} ${hx + 10},${hy - 2} C${hx + 7},${hy - 7} ${hx - 7},${hy - 7} ${hx - 10},${hy - 2} Z`}
            fill={app.hairColor}
          />
        </G>
      );
    }
    if (app.hairStyle === 'short') {
      return (
        <Path
          d={`M${hx - 10.5},${hy - 1} C${hx - 11},${hy - 14} ${hx + 11},${hy - 14} ${hx + 10.5},${hy - 1} C${hx + 7},${hy - 6} ${hx - 7},${hy - 6} ${hx - 10.5},${hy - 1} Z`}
          fill={app.hairColor}
        />
      );
    }
    // Sleek high ponytail (Maya signature)
    return (
      <G>
        <Path
          d={`M${hx + (kp.view === 'side' ? 7 : 6)},${hy - 8} Q${hx + dx + 6},${hy + dy} ${hx + dx + 8},${hy + dy + 16} Q${hx + dx},${hy + dy + 10} ${hx + (kp.view === 'side' ? 5 : 4)},${hy - 4} Z`}
          fill={app.hairColor}
        />
        <Path
          d={`M${hx - 10},${hy - 1} C${hx - 10},${hy - 13} ${hx + 10},${hy - 13} ${hx + 10},${hy - 1} C${hx + 6},${hy - 7} ${hx - 6},${hy - 7} ${hx - 10},${hy - 1} Z`}
          fill={app.hairColor}
        />
      </G>
    );
  };

  return (
    <View style={{ width, height, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={width} height={height} viewBox="0 0 180 190">
        <Defs>
          <LinearGradient id={`blob_${inst.id}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={blobColor} stopOpacity="0.95" />
            <Stop offset="100%" stopColor={blobColor} stopOpacity="0.52" />
          </LinearGradient>
        </Defs>

        {showBlob ? (
          <Path
            d="M84,26 C126,18 164,46 162,92 C160,138 134,174 88,170 C44,166 16,136 20,92 C24,52 44,34 84,26 Z"
            fill={`url(#blob_${inst.id})`}
          />
        ) : null}

        {showMat ? (
          <Ellipse cx="90" cy="176" rx="76" ry="8" fill={app.accentColor} opacity={0.32} />
        ) : null}

        {/* Ground contact shadow */}
        <Ellipse cx={kp.shadowX} cy={kp.shadowY} rx={kp.shadowRx} ry={4.6} fill="#163B2A" opacity={0.12} />

        <G transform={mirror ? 'translate(180, 0) scale(-1, 1)' : undefined}>
          {/* Back limbs first */}
          {isBack('lLeg') && renderLimb(kp.lHip, kp.lKnee, kp.lFoot, app.leggingsColor, thighW, calfW, true, true)}
          {isBack('rLeg') && renderLimb(kp.rHip, kp.rKnee, kp.rFoot, app.leggingsColor, thighW, calfW, true, true)}
          {isBack('lArm') && renderLimb(kp.lShoulder, kp.lElbow, kp.lHand, app.skinTone, armW, foreW, true, false)}
          {isBack('rArm') && renderLimb(kp.rShoulder, kp.rElbow, kp.rHand, app.skinTone, armW, foreW, true, false)}

          {/* Core torso / midriff skin */}
          <Line
            x1={kp.pelvis[0]}
            y1={kp.pelvis[1]}
            x2={kp.torsoTop[0]}
            y2={kp.torsoTop[1]}
            stroke={app.skinTone}
            strokeWidth={torsoWidth * 0.88}
            strokeLinecap="round"
          />

          {/* High-waisted leggings pelvis */}
          <Line
            x1={kp.pelvis[0]}
            y1={kp.pelvis[1]}
            x2={mx}
            y2={my}
            stroke={app.leggingsColor}
            strokeWidth={hipWidth * 1.12}
            strokeLinecap="round"
          />

          {/* Fitted yoga sports bra / tank */}
          <Line
            x1={braX}
            y1={braY}
            x2={kp.torsoTop[0]}
            y2={kp.torsoTop[1]}
            stroke={app.topColor}
            strokeWidth={torsoWidth * 1.04}
            strokeLinecap="round"
          />

          {/* Front legs */}
          {!isBack('lLeg') && renderLimb(kp.lHip, kp.lKnee, kp.lFoot, app.leggingsColor, thighW, calfW, false, true)}
          {!isBack('rLeg') && renderLimb(kp.rHip, kp.rKnee, kp.rFoot, app.leggingsColor, thighW, calfW, false, true)}

          {/* Neck & Head */}
          <Line
            x1={kp.torsoTop[0]}
            y1={kp.torsoTop[1]}
            x2={kp.head[0]}
            y2={kp.head[1] + 6}
            stroke={app.skinTone}
            strokeWidth={7.5}
            strokeLinecap="round"
          />
          <Circle cx={kp.head[0]} cy={kp.head[1]} r={10.5} fill={app.skinTone} />
          {renderHair()}

          {/* Soft calm eye detail */}
          <Circle cx={kp.head[0] + (kp.view === 'side' ? -4 : -3.4)} cy={kp.head[1] + 1} r={1.0} fill="#362A24" opacity={0.65} />
          {kp.view === 'front' ? (
            <Circle cx={kp.head[0] + 3.4} cy={kp.head[1] + 1} r={1.0} fill="#362A24" opacity={0.65} />
          ) : null}

          {/* Front arms */}
          {!isBack('lArm') && renderLimb(kp.lShoulder, kp.lElbow, kp.lHand, app.skinTone, armW, foreW, false, false)}
          {!isBack('rArm') && renderLimb(kp.rShoulder, kp.rElbow, kp.rHand, app.skinTone, armW, foreW, false, false)}
        </G>
      </Svg>
    </View>
  );
};
