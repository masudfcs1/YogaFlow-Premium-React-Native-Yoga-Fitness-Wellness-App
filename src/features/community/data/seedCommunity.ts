import type { CommunityPost } from '@/types/domain';

export const SEED_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post_1',
    authorName: 'Maya Lin',
    authorHandle: '@mayalin.yoga',
    authorAvatarBg: '#DDE8CE',
    authorInitials: 'ML',
    isInstructor: true,
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    content:
      'Morning tip: pair 60 seconds of Cat-Cow with slow nasal exhales before your first coffee. Your thoracic spine will thank you all afternoon.',
    workoutTitle: 'Morning Slim Yoga',
    workoutDurationMin: 30,
    workoutCalories: 175,
    likes: 184,
    likedByMe: false,
    comments: [
      {
        id: 'c_1',
        authorName: 'Hannah K.',
        text: 'Did this before standup today and my shoulders immediately dropped!',
        createdAt: new Date(Date.now() - 75 * 60000).toISOString(),
      },
    ],
  },
  {
    id: 'post_2',
    authorName: 'Sofia Morales',
    authorHandle: '@sofia.flows',
    authorAvatarBg: '#F2EDE4',
    authorInitials: 'SM',
    createdAt: new Date(Date.now() - 7 * 3600000).toISOString(),
    content:
      'Just wrapped the Total-Body Refresh Flow! Slowing Triangle Pose down to 0.75x speed in 3D view finally helped my hips stack properly.',
    workoutTitle: 'Total-Body Refresh Flow',
    workoutDurationMin: 16,
    workoutCalories: 138,
    likes: 62,
    likedByMe: true,
    comments: [],
  },
  {
    id: 'post_3',
    authorName: 'Arjun Patel',
    authorHandle: '@arjun.mobility',
    authorAvatarBg: '#E6ECE0',
    authorInitials: 'AP',
    isInstructor: true,
    createdAt: new Date(Date.now() - 22 * 3600000).toISOString(),
    content:
      'Strength doesn’t have to mean rushing. Try holding Plank for 3 calm breaths with shoulder blades wide instead of locking your jaw.',
    workoutTitle: 'Core Strength Ignition',
    workoutDurationMin: 35,
    workoutCalories: 224,
    likes: 141,
    likedByMe: false,
    comments: [],
  },
];
