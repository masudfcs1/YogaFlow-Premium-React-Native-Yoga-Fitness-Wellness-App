import React from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import * as THREE from 'three';
import { YogaPoseIllustration } from '@/components/yoga/YogaPoseIllustration';
import { buildInstructorStudioScene, type Instructor3DHandle } from './Instructor3DCore';
import type { CameraAngle, Instructor, PoseId } from '@/types/domain';
import { FontFamily, Radius } from '@/theme/tokens';

export interface Instructor3DViewProps {
  poseId: PoseId;
  instructor: Instructor;
  cameraAngle: CameraAngle;
  speed: number;
  paused: boolean;
  height?: number;
}

export const Instructor3DScene: React.FC<Instructor3DViewProps> = ({
  poseId,
  instructor,
  cameraAngle,
  speed,
  paused,
  height = 360,
}) => {
  const [glFailed, setGlFailed] = React.useState(false);
  const handleRef = React.useRef<Instructor3DHandle | null>(null);
  const propsRef = React.useRef({ poseId, cameraAngle, speed, paused });
  propsRef.current = { poseId, cameraAngle, speed, paused };

  const panResponder = React.useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, g) => Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4,
        onPanResponderMove: (_evt, g) => {
          handleRef.current?.setOrbitDelta(g.vx * 8, g.vy * 8);
        },
      }),
    []
  );

  const onContextCreate = React.useCallback(
    (gl: ExpoWebGLRenderingContext) => {
      try {
        const renderer = new THREE.WebGLRenderer({
          canvas: {
            width: gl.drawingBufferWidth,
            height: gl.drawingBufferHeight,
            style: {},
            addEventListener: () => {},
            removeEventListener: () => {},
            clientHeight: gl.drawingBufferHeight,
          } as unknown as HTMLCanvasElement,
          context: gl as unknown as WebGLRenderingContext,
          antialias: true,
        });
        renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
        renderer.setPixelRatio(1);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
          38,
          gl.drawingBufferWidth / Math.max(1, gl.drawingBufferHeight),
          0.1,
          30
        );
        camera.position.set(0, 1.18, 2.9);

        const handle = buildInstructorStudioScene(scene, camera, instructor, propsRef.current.poseId);
        handleRef.current = handle;

        let last = Date.now();
        let elapsed = 0;
        let rafId = 0;

        const animate = () => {
          rafId = requestAnimationFrame(animate);
          const now = Date.now();
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          if (!propsRef.current.paused) elapsed += dt;

          handle.update({
            poseId: propsRef.current.poseId,
            cameraAngle: propsRef.current.cameraAngle,
            speed: propsRef.current.speed,
            paused: propsRef.current.paused,
            elapsedSec: elapsed,
            dt,
          });
          renderer.render(scene, camera);
          gl.endFrameEXP();
        };
        animate();

        return () => {
          cancelAnimationFrame(rafId);
          handle.dispose();
          renderer.dispose();
        };
      } catch {
        setGlFailed(true);
        return undefined;
      }
    },
    [instructor]
  );

  if (glFailed) {
    return (
      <View style={[styles.fallback, { height }]}>
        <YogaPoseIllustration
          poseId={poseId}
          instructor={instructor}
          width={Math.min(280, height * 0.85)}
          height={Math.min(300, height * 0.9)}
          showBlob
          showMat
        />
        <View style={styles.notePill}>
          <Text style={styles.noteText}>Studio Guide fallback active</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, { height }]} {...panResponder.panHandlers}>
      <GLView style={StyleSheet.absoluteFill} onContextCreate={onContextCreate} />
      <View pointerEvents="none" style={styles.dragHint}>
        <Text style={styles.dragText}>Drag to rotate 3D · {cameraAngle.toUpperCase()}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: Radius.xl,
    overflow: 'hidden',
    backgroundColor: '#EFF3EA',
  },
  fallback: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notePill: {
    position: 'absolute',
    bottom: 8,
    backgroundColor: 'rgba(255,255,255,0.88)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  noteText: { fontFamily: FontFamily.medium, fontSize: 10, color: '#526058' },
  dragHint: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.78)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  dragText: { fontFamily: FontFamily.semiBold, fontSize: 10, color: '#163B2A', letterSpacing: 0.4 },
});
