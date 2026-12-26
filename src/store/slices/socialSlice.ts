import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { CHALLENGES_CATALOG } from '@/features/challenges/data/catalog';
import { SEED_COMMUNITY_POSTS } from '@/features/community/data/seedCommunity';
import type {
  AiChatMessage,
  AppNotification,
  ChallengeItem,
  CommunityPost,
  NotificationPrefs,
  SubscriptionState,
  SubscriptionTier,
} from '@/types/domain';
import { createId } from '@/utils/id';

export interface SocialState {
  challenges: ChallengeItem[];
  aiMessages: AiChatMessage[];
  communityPosts: CommunityPost[];
  blockedAuthors: string[];
  notificationPrefs: NotificationPrefs;
  notifications: AppNotification[];
  subscription: SubscriptionState;
}

export const initialSocialState: SocialState = {
  challenges: CHALLENGES_CATALOG,
  aiMessages: [
    {
      id: 'ai_welcome',
      role: 'assistant',
      content:
        'Hi! I’m your Yoga Slim Coach. Tell me how much time you have today, your energy level, or any tight areas — I’ll build a tailored sequence you can start immediately.',
      createdAt: new Date().toISOString(),
    },
  ],
  communityPosts: SEED_COMMUNITY_POSTS,
  blockedAuthors: [],
  notificationPrefs: {
    dailyWorkoutReminder: true,
    dailyReminderTime: '07:30',
    scheduleReminders: true,
    streakReminders: true,
    dailyMotivation: true,
    weeklyProgressReport: true,
    challengeNotifications: false,
    subscriptionReminders: true,
  },
  notifications: [
    {
      id: 'notif_welcome',
      title: 'Welcome to Yoga Slim',
      body: 'Explore Maya’s Total-Body Refresh Flow or generate a custom routine with AI Coach.',
      category: 'motivation',
      createdAt: new Date().toISOString(),
      read: false,
      route: '/workout/wk_refresh_flow',
    },
    {
      id: 'notif_plan',
      title: 'Weekly schedule ready',
      body: 'Your Mon–Sun yoga plan is saved locally and editable anytime.',
      category: 'workout',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      read: false,
      route: '/(tabs)/plan',
    },
  ],
  subscription: {
    tier: 'free',
    billingCycle: 'annual',
    trialActive: false,
    status: 'free',
    purchases: [],
  },
};

const socialSlice = createSlice({
  name: 'social',
  initialState: initialSocialState,
  reducers: {
    hydrateSocial: (_state, action: PayloadAction<Partial<SocialState>>) => ({
      ...initialSocialState,
      ...action.payload,
      challenges: action.payload.challenges?.length ? action.payload.challenges : initialSocialState.challenges,
      aiMessages: action.payload.aiMessages?.length ? action.payload.aiMessages : initialSocialState.aiMessages,
      communityPosts: action.payload.communityPosts?.length
        ? action.payload.communityPosts
        : initialSocialState.communityPosts,
      notificationPrefs: {
        ...initialSocialState.notificationPrefs,
        ...(action.payload.notificationPrefs ?? {}),
      },
      subscription: {
        ...initialSocialState.subscription,
        ...(action.payload.subscription ?? {}),
      },
    }),
    toggleJoinChallenge: (state, action: PayloadAction<string>) => {
      const ch = state.challenges.find((c) => c.id === action.payload);
      if (ch) {
        ch.joined = !ch.joined;
        ch.participantsCount += ch.joined ? 1 : -1;
      }
    },
    addAiMessage: (state, action: PayloadAction<AiChatMessage>) => {
      state.aiMessages.push(action.payload);
    },
    clearAiHistory: (state) => {
      state.aiMessages = initialSocialState.aiMessages;
    },
    addCommunityPost: (
      state,
      action: PayloadAction<{
        authorName: string;
        authorHandle: string;
        authorInitials: string;
        authorAvatarBg: string;
        content: string;
        workoutTitle?: string;
        workoutDurationMin?: number;
        workoutCalories?: number;
      }>
    ) => {
      state.communityPosts.unshift({
        id: createId('post'),
        ...action.payload,
        createdAt: new Date().toISOString(),
        likes: 0,
        likedByMe: false,
        comments: [],
      });
    },
    toggleLikePost: (state, action: PayloadAction<string>) => {
      const post = state.communityPosts.find((p) => p.id === action.payload);
      if (!post) return;
      post.likedByMe = !post.likedByMe;
      post.likes = Math.max(0, post.likes + (post.likedByMe ? 1 : -1));
    },
    addCommentToPost: (
      state,
      action: PayloadAction<{ postId: string; authorName: string; text: string }>
    ) => {
      const post = state.communityPosts.find((p) => p.id === action.payload.postId);
      if (!post) return;
      post.comments.push({
        id: createId('cmt'),
        authorName: action.payload.authorName,
        text: action.payload.text,
        createdAt: new Date().toISOString(),
      });
    },
    reportPost: (state, action: PayloadAction<string>) => {
      const post = state.communityPosts.find((p) => p.id === action.payload);
      if (post) {
        post.reported = true;
        post.hidden = true;
      }
    },
    blockAuthor: (state, action: PayloadAction<string>) => {
      if (!state.blockedAuthors.includes(action.payload)) {
        state.blockedAuthors.push(action.payload);
      }
    },
    updateNotificationPrefs: (state, action: PayloadAction<Partial<NotificationPrefs>>) => {
      state.notificationPrefs = { ...state.notificationPrefs, ...action.payload };
    },
    addAppNotification: (state, action: PayloadAction<Omit<AppNotification, 'id' | 'createdAt' | 'read'>>) => {
      state.notifications.unshift({
        ...action.payload,
        id: createId('notif'),
        createdAt: new Date().toISOString(),
        read: false,
      });
    },
    markAllNotificationsRead: (state) => {
      state.notifications.forEach((n) => {
        n.read = true;
      });
    },
    markNotificationRead: (state, action: PayloadAction<string>) => {
      const n = state.notifications.find((item) => item.id === action.payload);
      if (n) n.read = true;
    },
    setSubscriptionPlan: (
      state,
      action: PayloadAction<{
        tier: SubscriptionTier;
        billingCycle: 'monthly' | 'annual';
        amountUsd: number;
        startTrial?: boolean;
        statusLabel?: 'paid' | 'trial' | 'restored';
      }>
    ) => {
      const now = new Date();
      const trialDays = action.payload.tier === 'annual_pro' ? 14 : 7;
      const endsAt = new Date(now.getTime() + trialDays * 86400000).toISOString();
      const renewDate = new Date(
        now.getTime() + (action.payload.billingCycle === 'annual' ? 365 : 30) * 86400000
      ).toISOString();
      state.subscription.tier = action.payload.tier;
      state.subscription.billingCycle = action.payload.billingCycle;
      state.subscription.trialActive = Boolean(action.payload.startTrial && action.payload.tier !== 'free');
      state.subscription.trialEndsAt = state.subscription.trialActive ? endsAt : undefined;
      state.subscription.renewsAt = action.payload.tier === 'free' ? undefined : renewDate;
      state.subscription.status = action.payload.tier === 'free' ? 'free' : 'active';
      if (action.payload.tier !== 'free') {
        state.subscription.purchases.unshift({
          id: createId('pur'),
          plan: action.payload.tier,
          amountUsd: action.payload.startTrial ? 0 : action.payload.amountUsd,
          date: now.toISOString(),
          status: action.payload.statusLabel ?? (action.payload.startTrial ? 'trial' : 'paid'),
        });
      }
    },
    cancelSubscription: (state) => {
      state.subscription.status = 'cancelled';
      state.subscription.trialActive = false;
    },
    resetSocialState: () => initialSocialState,
  },
});

export const {
  hydrateSocial,
  toggleJoinChallenge,
  addAiMessage,
  clearAiHistory,
  addCommunityPost,
  toggleLikePost,
  addCommentToPost,
  reportPost,
  blockAuthor,
  updateNotificationPrefs,
  addAppNotification,
  markAllNotificationsRead,
  markNotificationRead,
  setSubscriptionPlan,
  cancelSubscription,
  resetSocialState,
} = socialSlice.actions;

export const socialReducer = socialSlice.reducer;
