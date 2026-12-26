import { Env } from '@/constants/env';
import type { Instructor, PoseId } from '@/types/domain';

export interface GlbAssetDescriptor {
  instructorId: string;
  modelUrl: string;
  animationClips: Record<PoseId, string>;
  lodLevel: 'mobile_low' | 'mobile_standard' | 'studio_hd';
  format: 'glb';
}

/**
 * Resolves GLB/GLTF character and skeletal animation clip descriptors from
 * environment-configured CDN storage (EXPO_PUBLIC_ASSETS_CDN_URL).
 * When no CDN URL is set, Instructor3DScene seamlessly uses the articulated
 * procedural Three.js rig + Studio Pose Guide fallback.
 */
export function resolveInstructorGlbAsset(
  instructor: Instructor,
  lod: GlbAssetDescriptor['lodLevel'] = 'mobile_standard'
): GlbAssetDescriptor | null {
  const base = Env.cdnAssetsUrl.replace(/\/+$/, '');
  if (!base && !instructor.glbModelUrl) return null;

  const modelUrl =
    instructor.glbModelUrl ?? `${base}/instructors/${instructor.id}/${lod}.glb`;

  return {
    instructorId: instructor.id,
    modelUrl,
    lodLevel: lod,
    format: 'glb',
    animationClips: {
      mountain: 'pose_tadasana',
      tree: 'pose_vrksasana',
      warrior_1: 'pose_warrior_1',
      warrior_2: 'pose_warrior_2',
      downward_dog: 'pose_downdog',
      cobra: 'pose_cobra',
      childs_pose: 'pose_balasana',
      bridge: 'pose_bridge',
      plank: 'pose_plank',
      cat_cow: 'pose_cat_cow',
      triangle: 'pose_trikonasana',
      chair: 'pose_utkatasana',
      seated_forward_bend: 'pose_paschimottanasana',
      butterfly: 'pose_baddha_konasana',
      savasana: 'pose_savasana',
      garland: 'pose_malasana',
      pigeon: 'pose_pigeon',
      reclined_bound_angle: 'pose_supta_baddha',
    },
  };
}
