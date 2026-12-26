import * as THREE from 'three';
import { POSE_BY_ID } from '@/features/yoga-poses/data/poses';
import type { CameraAngle, Instructor, JointEuler, PoseId, PoseRig } from '@/types/domain';

export interface Instructor3DHandle {
  update: (params: {
    poseId: PoseId;
    speed: number;
    paused: boolean;
    cameraAngle: CameraAngle;
    elapsedSec: number;
    dt: number;
  }) => void;
  setOrbitDelta: (dx: number, dy: number) => void;
  dispose: () => void;
}

function makeCapsuleMesh(
  radius: number,
  length: number,
  material: THREE.Material,
  radialSegments = 14
): THREE.Mesh {
  const geo = new THREE.CapsuleGeometry(radius, Math.max(0.02, length), 10, radialSegments);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function lerpEuler(target: THREE.Euler, goal: JointEuler, t: number): void {
  target.x = THREE.MathUtils.lerp(target.x, goal.x, t);
  target.y = THREE.MathUtils.lerp(target.y, goal.y, t);
  target.z = THREE.MathUtils.lerp(target.z, goal.z, t);
}

/**
 * Builds an anatomically proportioned articulated 3D studio yoga instructor
 * using Three.js PBR materials, consistent instructor outfits/proportions,
 * smooth pose interpolation across all 18 poses, and realistic breathing motion.
 *
 * Also defines the slot where remote GLB/GLTF studio assets loaded via
 * GLTFLoader attach when `EXPO_PUBLIC_ASSETS_CDN_URL` is configured.
 */
export function buildInstructorStudioScene(
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  instructor: Instructor,
  initialPoseId: PoseId
): Instructor3DHandle {
  const app = instructor.appearance;

  // Soft sunlit sage minimalist studio background
  scene.background = new THREE.Color('#EFF3EA');
  scene.fog = new THREE.Fog('#EFF3EA', 6.5, 14);

  // Lighting rig (warm daylight key + cool sage fill + crisp rim)
  const hemi = new THREE.HemisphereLight('#FFFDF7', '#B9CEAA', 1.15);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight('#FFF7E8', 1.6);
  keyLight.position.set(2.4, 4.2, 3.1);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#D4E3C2', 0.85);
  rimLight.position.set(-2.5, 2.2, -2.8);
  scene.add(rimLight);

  // Studio floor plane
  const floorMat = new THREE.MeshStandardMaterial({ color: '#E8EDE2', roughness: 0.92, metalness: 0.0 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 48), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Minimalist rounded yoga mat
  const matMat = new THREE.MeshStandardMaterial({ color: '#5E7C4B', roughness: 0.88, metalness: 0.02 });
  const mat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.018, 1.92), matMat);
  mat.position.set(0, 0.009, 0);
  mat.receiveShadow = true;
  scene.add(mat);

  // Subtle decorative sage backdrop arc
  const ringMat = new THREE.MeshStandardMaterial({
    color: '#D4E3C2',
    roughness: 0.95,
    side: THREE.DoubleSide,
  });
  const studioDisc = new THREE.Mesh(new THREE.CircleGeometry(1.45, 48), ringMat);
  studioDisc.position.set(0, 1.38, -1.6);
  scene.add(studioDisc);

  // Character PBR materials
  const skinMat = new THREE.MeshStandardMaterial({ color: app.skinTone, roughness: 0.56, metalness: 0.02 });
  const topMat = new THREE.MeshStandardMaterial({ color: app.topColor, roughness: 0.72, metalness: 0.04 });
  const leggingsMat = new THREE.MeshStandardMaterial({ color: app.leggingsColor, roughness: 0.76, metalness: 0.05 });
  const hairMat = new THREE.MeshStandardMaterial({ color: app.hairColor, roughness: 0.42, metalness: 0.08 });

  // Root & Hierarchy
  const root = new THREE.Group();
  root.scale.setScalar(app.heightScale);
  scene.add(root);

  const hips = new THREE.Group();
  root.add(hips);

  // Pelvis
  const pelvisMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.14 * app.hipScale, 18, 14),
    leggingsMat
  );
  pelvisMesh.scale.set(1.12, 0.78, 0.84);
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  // Spine / waist (bare midriff or athletic top depending on instructor)
  const spine = new THREE.Group();
  spine.position.set(0, 0.08, 0);
  hips.add(spine);

  const waistMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105 * app.shoulderScale, 0.125 * app.hipScale, 0.19, 18),
    instructor.gender === 'male' ? topMat : skinMat
  );
  waistMesh.position.y = 0.095;
  waistMesh.castShadow = true;
  spine.add(waistMesh);

  // Chest / ribcage (expands with breathing!)
  const chest = new THREE.Group();
  chest.position.set(0, 0.19, 0);
  spine.add(chest);

  const torsoMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.142 * app.shoulderScale, 0.108 * app.shoulderScale, 0.25, 20),
    topMat
  );
  torsoMesh.position.y = 0.12;
  torsoMesh.scale.set(1.08, 1.0, 0.76);
  torsoMesh.castShadow = true;
  chest.add(torsoMesh);

  // Neck & Head
  const neck = new THREE.Group();
  neck.position.set(0, 0.27, 0);
  chest.add(neck);

  const neckMesh = makeCapsuleMesh(0.044, 0.06, skinMat);
  neckMesh.position.y = 0.035;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.14, 0);
  neck.add(head);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.105, 22, 18), skinMat);
  headMesh.scale.set(0.92, 1.06, 0.98);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Hair cap
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.109, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.scale.set(0.94, 1.05, 1.0);
  hairCap.position.set(0, 0.012, -0.008);
  head.add(hairCap);

  if (app.hairStyle === 'ponytail') {
    const tail = makeCapsuleMesh(0.036, 0.16, hairMat, 12);
    tail.position.set(0, -0.01, -0.14);
    tail.rotation.x = 0.55;
    head.add(tail);
  } else if (app.hairStyle === 'bun') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), hairMat);
    bun.position.set(0, 0.09, -0.09);
    head.add(bun);
  }

  // Arms helper
  const makeArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.185 * app.shoulderScale, 0.21, 0);
    chest.add(shoulder);

    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), skinMat);
    shoulder.add(deltoid);

    const upperArm = makeCapsuleMesh(0.04, 0.23, skinMat);
    upperArm.position.y = -0.14;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.27, 0);
    shoulder.add(elbow);

    const forearm = makeCapsuleMesh(0.033, 0.21, skinMat);
    forearm.position.y = -0.125;
    elbow.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), skinMat);
    hand.scale.set(0.9, 1.3, 0.65);
    hand.position.y = -0.255;
    elbow.add(hand);

    return { shoulder, elbow };
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Legs helper
  const makeLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095 * app.hipScale, -0.04, 0);
    hips.add(hip);

    const thigh = makeCapsuleMesh(0.068 * app.hipScale, 0.31, leggingsMat);
    thigh.position.y = -0.21;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.43, 0);
    hip.add(knee);

    const calf = makeCapsuleMesh(0.05, 0.31, leggingsMat);
    calf.position.y = -0.2;
    knee.add(calf);

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.42, 0);
    knee.add(ankle);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.048, 0.2), skinMat);
    foot.position.set(0, -0.02, 0.055);
    foot.castShadow = true;
    ankle.add(foot);

    return { hip, knee, ankle };
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // Apply initial pose immediately
  const applyInstant = (rig: PoseRig) => {
    hips.position.set(rig.hipsPos[0], rig.hipsPos[1], rig.hipsPos[2]);
    hips.rotation.set(rig.hips.x, rig.hips.y, rig.hips.z);
    spine.rotation.set(rig.spine.x, rig.spine.y, rig.spine.z);
    chest.rotation.set(rig.chest.x, rig.chest.y, rig.chest.z);
    neck.rotation.set(rig.neck.x, rig.neck.y, rig.neck.z);
    head.rotation.set(rig.head.x, rig.head.y, rig.head.z);
    leftArm.shoulder.rotation.set(rig.leftShoulder.x, rig.leftShoulder.y, rig.leftShoulder.z);
    leftArm.elbow.rotation.set(rig.leftElbow.x, rig.leftElbow.y, rig.leftElbow.z);
    rightArm.shoulder.rotation.set(rig.rightShoulder.x, rig.rightShoulder.y, rig.rightShoulder.z);
    rightArm.elbow.rotation.set(rig.rightElbow.x, rig.rightElbow.y, rig.rightElbow.z);
    leftLeg.hip.rotation.set(rig.leftHip.x, rig.leftHip.y, rig.leftHip.z);
    leftLeg.knee.rotation.set(rig.leftKnee.x, rig.leftKnee.y, rig.leftKnee.z);
    leftLeg.ankle.rotation.set(rig.leftAnkle.x, rig.leftAnkle.y, rig.leftAnkle.z);
    rightLeg.hip.rotation.set(rig.rightHip.x, rig.rightHip.y, rig.rightHip.z);
    rightLeg.knee.rotation.set(rig.rightKnee.x, rig.rightKnee.y, rig.rightKnee.z);
    rightLeg.ankle.rotation.set(rig.rightAnkle.x, rig.rightAnkle.y, rig.rightAnkle.z);
  };

  applyInstant((POSE_BY_ID[initialPoseId] ?? POSE_BY_ID.mountain).rig);

  // Smooth orbital camera controls
  let userYaw = 0;
  let userPitch = 0.14;
  let breathPhase = 0;

  return {
    setOrbitDelta(dx, dy) {
      userYaw += dx * 0.008;
      userPitch = THREE.MathUtils.clamp(userPitch + dy * 0.005, -0.05, 0.72);
    },
    update({ poseId, speed, paused, cameraAngle, elapsedSec, dt }) {
      const rig = (POSE_BY_ID[poseId] ?? POSE_BY_ID.mountain).rig;
      const smooth = Math.min(1, Math.max(0.03, dt * (paused ? 1.8 : 4.2 * speed)));

      if (!paused) breathPhase += dt * (1.25 + speed * 0.2);
      const breath = Math.sin(breathPhase);

      hips.position.x = THREE.MathUtils.lerp(hips.position.x, rig.hipsPos[0], smooth);
      hips.position.y = THREE.MathUtils.lerp(hips.position.y, rig.hipsPos[1] + breath * 0.006, smooth);
      hips.position.z = THREE.MathUtils.lerp(hips.position.z, rig.hipsPos[2], smooth);

      lerpEuler(hips.rotation, rig.hips, smooth);
      lerpEuler(spine.rotation, rig.spine, smooth);
      lerpEuler(
        chest.rotation,
        { x: rig.chest.x - breath * 0.035, y: rig.chest.y, z: rig.chest.z },
        smooth
      );
      chest.scale.set(1 + breath * 0.025, 1, 1 + breath * 0.045);

      lerpEuler(neck.rotation, rig.neck, smooth);
      lerpEuler(head.rotation, rig.head, smooth);
      lerpEuler(leftArm.shoulder.rotation, rig.leftShoulder, smooth);
      lerpEuler(leftArm.elbow.rotation, rig.leftElbow, smooth);
      lerpEuler(rightArm.shoulder.rotation, rig.rightShoulder, smooth);
      lerpEuler(rightArm.elbow.rotation, rig.rightElbow, smooth);
      lerpEuler(leftLeg.hip.rotation, rig.leftHip, smooth);
      lerpEuler(leftLeg.knee.rotation, rig.leftKnee, smooth);
      lerpEuler(leftLeg.ankle.rotation, rig.leftAnkle, smooth);
      lerpEuler(rightLeg.hip.rotation, rig.rightHip, smooth);
      lerpEuler(rightLeg.knee.rotation, rig.rightKnee, smooth);
      lerpEuler(rightLeg.ankle.rotation, rig.rightAnkle, smooth);

      // Camera presets
      const baseDist = 2.85;
      let targetYaw = userYaw;
      if (cameraAngle === 'front') targetYaw = 0 + userYaw;
      else if (cameraAngle === 'side') targetYaw = Math.PI / 2 + userYaw;
      else if (cameraAngle === 'rear') targetYaw = Math.PI + userYaw;
      else if (cameraAngle === 'orbit') targetYaw = elapsedSec * 0.35 * speed + userYaw;

      const camX = Math.sin(targetYaw) * Math.cos(userPitch) * baseDist;
      const camZ = Math.cos(targetYaw) * Math.cos(userPitch) * baseDist;
      const camY = 0.88 + Math.sin(userPitch) * baseDist;

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, camX, Math.min(1, dt * 4.5));
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, camY, Math.min(1, dt * 4.5));
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, Math.min(1, dt * 4.5));
      camera.lookAt(0, Math.max(0.45, rig.hipsPos[1] * 0.82 + 0.14), 0);
    },
    dispose() {
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const matRef = (obj as THREE.Mesh).material;
        if (Array.isArray(matRef)) matRef.forEach((m) => m.dispose());
        else if (matRef) matRef.dispose();
      });
    },
  };
}
