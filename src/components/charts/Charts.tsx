import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useAppTheme } from '@/hooks/useAppTheme';
import { FontFamily, Radius } from '@/theme/tokens';

export const ProgressRing: React.FC<{
  progress: number; // 0..1
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: string;
  labelColor?: string;
  sublabel?: string;
}> = ({ progress, size = 76, strokeWidth = 7, color, trackColor, label, labelColor, sublabel }) => {
  const theme = useAppTheme();
  const clamped = Math.max(0, Math.min(1, progress));
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const dashOffset = c * (1 - clamped);
  const stroke = color ?? theme.colors.primary;
  const track = trackColor ?? theme.colors.ringTrack;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={strokeWidth} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={stroke}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
        />
      </Svg>
      {label ? (
        <Text
          style={{
            fontFamily: FontFamily.bold,
            fontSize: Math.round(size * 0.22),
            color: labelColor ?? theme.colors.text,
            fontVariant: ['tabular-nums'],
          }}
        >
          {label}
        </Text>
      ) : null}
      {sublabel ? (
        <Text
          style={{
            fontFamily: FontFamily.medium,
            fontSize: 9,
            color: theme.colors.textMuted,
          }}
        >
          {sublabel}
        </Text>
      ) : null}
    </View>
  );
};

export interface BarDatum {
  label: string;
  value: number;
  highlight?: boolean;
}

export const AnimatedBarChart: React.FC<{
  data: BarDatum[];
  height?: number;
  unit?: string;
  barColor?: string;
  highlightColor?: string;
}> = ({ data, height = 148, unit = '', barColor, highlightColor }) => {
  const theme = useAppTheme();
  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const chartH = height - 36;
  const barCol = barColor ?? theme.colors.blobAccent;
  const hiCol = highlightColor ?? theme.colors.primary;

  return (
    <View style={{ height, justifyContent: 'flex-end' }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          height: chartH,
          gap: 6,
          paddingHorizontal: 2,
        }}
      >
        {data.map((item, idx) => {
          const hPct = Math.max(item.value > 0 ? 12 : 4, Math.round((item.value / maxVal) * 100));
          return (
            <View key={`${item.label}_${idx}`} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
              {item.value > 0 ? (
                <Text
                  style={{
                    fontFamily: FontFamily.semiBold,
                    fontSize: 10,
                    color: item.highlight ? theme.colors.text : theme.colors.textMuted,
                    marginBottom: 4,
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {Math.round(item.value)}
                  {unit}
                </Text>
              ) : null}
              <View
                style={{
                  width: '70%',
                  maxWidth: 32,
                  height: `${Math.min(82, hPct)}%`,
                  borderRadius: Radius.sm,
                  backgroundColor: item.value === 0 ? theme.colors.surfaceMuted : item.highlight ? hiCol : barCol,
                }}
              />
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, gap: 6 }}>
        {data.map((item, idx) => (
          <Text
            key={`lbl_${idx}`}
            numberOfLines={1}
            style={{
              flex: 1,
              textAlign: 'center',
              fontFamily: item.highlight ? FontFamily.bold : FontFamily.medium,
              fontSize: 11,
              color: item.highlight ? theme.colors.text : theme.colors.textMuted,
            }}
          >
            {item.label}
          </Text>
        ))}
      </View>
    </View>
  );
};

export const AnimatedLineChart: React.FC<{
  points: Array<{ label: string; value: number }>;
  height?: number;
  strokeColor?: string;
  unit?: string;
}> = ({ points, height = 148, strokeColor, unit = '' }) => {
  const theme = useAppTheme();
  const color = strokeColor ?? theme.colors.primary;
  if (points.length === 0) return null;

  const w = 320;
  const h = height - 32;
  const padX = 16;
  const padY = 18;
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(0.5, max - min);

  const coords = points.map((p, i) => ({
    x:
      points.length === 1
        ? w / 2
        : padX + (i / (points.length - 1)) * (w - padX * 2),
    y: h - padY - ((p.value - min) / span) * (h - padY * 2),
    ...p,
  }));

  const lineD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L${coords[coords.length - 1].x.toFixed(1)},${h - 4} L${coords[0].x.toFixed(1)},${h - 4} Z`;

  return (
    <View>
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        <Defs>
          <LinearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <Stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </LinearGradient>
        </Defs>
        <Path d={areaD} fill="url(#lineFill)" />
        <Path d={lineD} stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {coords.map((c, i) => (
          <Circle key={i} cx={c.x} cy={c.y} r={4.5} fill={theme.colors.surface} stroke={color} strokeWidth={2.5} />
        ))}
      </Svg>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
        {coords.map((c, i) => (
          <Text
            key={i}
            style={{
              fontFamily: FontFamily.medium,
              fontSize: 10,
              color: theme.colors.textMuted,
              fontVariant: ['tabular-nums'],
            }}
          >
            {c.label} · {c.value}
            {unit}
          </Text>
        ))}
      </View>
    </View>
  );
};

export const ActivityHeatmap: React.FC<{
  cells: Array<{ dateKey: string; level: 0 | 1 | 2 | 3 }>;
}> = ({ cells }) => {
  const theme = useAppTheme();
  const colSize = 18;
  const gap = 5;
  const cols = Math.ceil(cells.length / 7);

  const colorFor = (lvl: 0 | 1 | 2 | 3) => {
    if (lvl === 0) return theme.colors.surfaceMuted;
    if (lvl === 1) return theme.colors.blobLight;
    if (lvl === 2) return theme.colors.blobAccent;
    return theme.colors.primary;
  };

  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width={cols * (colSize + gap)} height={7 * (colSize + gap)}>
        {cells.map((cell, idx) => {
          const col = Math.floor(idx / 7);
          const row = idx % 7;
          return (
            <Rect
              key={cell.dateKey}
              x={col * (colSize + gap)}
              y={row * (colSize + gap)}
              width={colSize}
              height={colSize}
              rx={5}
              fill={colorFor(cell.level)}
            />
          );
        })}
      </Svg>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 }}>
        <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>Less</Text>
        {([0, 1, 2, 3] as const).map((lvl) => (
          <View
            key={lvl}
            style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: colorFor(lvl) }}
          />
        ))}
        <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>More</Text>
      </View>
    </View>
  );
};
