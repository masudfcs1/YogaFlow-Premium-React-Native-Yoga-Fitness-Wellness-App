import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as THREE from 'three';
import { YogaPoseIllustration } from '@/components/yoga/YogaPoseIllustration';
import { buildInstructorStudioScene, type Instructor3DHandle } from './Instructor3DCore';
import type { Instructor3DViewProps } from './Instructor3DScene';
import { FontFamily, Radius } from '@/theme/tokens';

/**
 * Web-native Three.js WebGL studio renderer using HTMLCanvasElement with
 * automatic fallback to crisp Studio Pose Guide if WebGL context creation fails
 * (e.g. restricted headless browser or low-power GPU).
 */
export const Instructor3DScene: React.FC<Instructor3DViewProps> = ({
  poseId,
  instructor,
  cameraAngle,
  speed,
  paused,
  height = 360,
}) => {
  const containerRef = React.useRef<unknown>(null);
  const [fallback, setFallback] = React.useState(false);
  const handleRef = React.useRef<Instructor3DHandle | null>(null);
  const propsRef = React.useRef({ poseId, cameraAngle, speed, paused });
  propsRef.current = { poseId, cameraAngle, speed, paused };

  React.useEffect(() => {
    const domNode = containerRef.current as unknown as HTMLElement | null;
    if (!domNode || typeof document === 'undefined') {
      setFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;
    let canvas: HTMLCanvasElement | null = null;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    try {
      canvas = document.createElement('canvas');
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      canvas.style.cursor = 'grab';
      domNode.innerHTML = '';
      domNode.appendChild(canvas);

      const width = Math.max(260, domNode.clientWidth || 360);
      const h = Math.max(240, height);
      canvas.width = width;
      canvas.height = h;

      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
      renderer.setSize(width, h, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, width / h, 0.1, 30);
      camera.position.set(0, 1.18, 2.9);

      const handle = buildInstructorStudioScene(scene, camera, instructor, propsRef.current.poseId);
      handleRef.current = handle;

      const onPointerDown = (e: PointerEvent) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        if (canvas) canvas.style.cursor = 'grabbing';
      };
      const onPointerMove = (e: PointerEvent) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        handle.setOrbitDelta(-dx, dy);
      };
      const onPointerUp = () => {
        dragging = false;
        if (canvas) canvas.style.cursor = 'grab';
      };
      canvas.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);

      let last = performance.now();
      let elapsed = 0;

      const loop = (now: number) => {
        rafId = requestAnimationFrame(loop);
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
        renderer?.render(scene, camera);
      };
      rafId = requestAnimationFrame(loop);

      return () => {
        cancelAnimationFrame(rafId);
        canvas?.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        handle.dispose();
        renderer?.dispose();
        if (canvas && canvas.parentNode === domNode) domNode.removeChild(canvas);
      };
    } catch {
      setFallback(true);
      return undefined;
    }
  }, [instructor, height]);

  if (fallback) {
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
          <Text style={styles.noteText}>Studio Guide (WebGL unavailable)</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, { height }]}>
      <View ref={containerRef as never} style={StyleSheet.absoluteFill} />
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
    backgroundColor: 'rgba(255,255,255,0.82)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  dragText: { fontFamily: FontFamily.semiBold, fontSize: 10, color: '#163B2A', letterSpacing: 0.4 },
});
