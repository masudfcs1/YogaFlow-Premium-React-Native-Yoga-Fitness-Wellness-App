import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Flag, Heart, MessageCircle, Send } from 'lucide-react-native';
import { AppHeader, AppScreen, MetricBadge, PillButton, SafeAvatar } from '@/components/common/CommonUI';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { markFirstShare } from '@/store/slices/appSlice';
import {
  addCommentToPost,
  addCommunityPost,
  reportPost,
  toggleLikePost,
} from '@/store/slices/socialSlice';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';
import { formatRelativeTime } from '@/utils/format';

export default function CommunityScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.app.user);
  const posts = useAppSelector((s) => s.social.communityPosts);
  const blocked = useAppSelector((s) => s.social.blockedAuthors);
  const lastSession = useAppSelector((s) => s.fitness.sessions[0]);

  const [draft, setDraft] = React.useState('');
  const [commentOpenId, setCommentOpenId] = React.useState<string | null>(null);
  const [commentDraft, setCommentDraft] = React.useState('');
  const [modNotice, setModNotice] = React.useState('');

  const visiblePosts = posts.filter((p) => !p.hidden && !blocked.includes(p.authorHandle));

  const handlePublish = () => {
    const text = draft.trim();
    if (!text) return;
    dispatch(
      addCommunityPost({
        authorName: user.name,
        authorHandle: `@${user.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'yogi'}`,
        authorInitials: user.avatarInitials,
        authorAvatarBg: user.avatarColor,
        content: text,
        workoutTitle: lastSession?.title,
        workoutDurationMin: lastSession ? Math.round(lastSession.durationSec / 60) : undefined,
        workoutCalories: lastSession?.estimatedCalories,
      })
    );
    dispatch(markFirstShare());
    setDraft('');
  };

  return (
    <AppScreen>
      <AppHeader title="Community Feed" subtitle="Public & moderated wellness" />

      {/* Share Post Box */}
      <View style={[styles.composer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          multiline
          placeholder="Share a reflection, milestone, or flow tip..."
          placeholderTextColor={theme.colors.textMuted}
          style={{
            minHeight: 62,
            fontFamily: FontFamily.regular,
            fontSize: 13.5,
            color: theme.colors.text,
            textAlignVertical: 'top',
          }}
        />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>
            {user.privacy.shareWorkoutActivity ? 'Activity visible' : 'Private profile mode'}
          </Text>
          <PillButton label="Share" size="sm" variant="forest" onPress={handlePublish} />
        </View>
      </View>

      {modNotice ? (
        <View style={[styles.notice, { backgroundColor: theme.colors.primarySoft }]}>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.primaryDark }}>{modNotice}</Text>
        </View>
      ) : null}

      {visiblePosts.map((post) => (
        <View
          key={post.id}
          style={[styles.postCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <SafeAvatar initials={post.authorInitials} size={40} backgroundColor={post.authorAvatarBg} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>
                  {post.authorName}
                </Text>
                {post.isInstructor ? <MetricBadge label="COACH" tone="sage" /> : null}
              </View>
              <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted }}>
                {post.authorHandle} · {formatRelativeTime(post.createdAt)}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                dispatch(reportPost(post.id));
                setModNotice('Post hidden and flagged for moderation review.');
              }}
              hitSlop={8}
              accessibilityLabel="Report and hide post"
            >
              <Flag size={15} color={theme.colors.textMuted} />
            </Pressable>
          </View>

          <Text style={{ fontFamily: FontFamily.regular, fontSize: 13.5, lineHeight: 20, color: theme.colors.text, marginTop: 10 }}>
            {post.content}
          </Text>

          {post.workoutTitle ? (
            <View style={[styles.wkPill, { backgroundColor: theme.colors.surfaceLime }]}>
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 12.5, color: theme.colors.textOnLime }}>
                {post.workoutTitle}
              </Text>
              <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textOnLime, opacity: 0.78 }}>
                {post.workoutDurationMin} min · ~{post.workoutCalories} est. kcal
              </Text>
            </View>
          ) : null}

          <View style={[styles.actions, { borderTopColor: theme.colors.border }]}>
            <Pressable
              onPress={() => dispatch(toggleLikePost(post.id))}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
            >
              <Heart
                size={17}
                color={post.likedByMe ? theme.colors.danger : theme.colors.textMuted}
                fill={post.likedByMe ? theme.colors.danger : 'transparent'}
              />
              <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12.5, color: theme.colors.textSecondary }}>
                {post.likes}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setCommentOpenId((cur) => (cur === post.id ? null : post.id))}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
            >
              <MessageCircle size={17} color={theme.colors.textMuted} />
              <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12.5, color: theme.colors.textSecondary }}>
                {post.comments.length}
              </Text>
            </Pressable>
          </View>

          {post.comments.map((c) => (
            <View key={c.id} style={[styles.cmtBox, { backgroundColor: theme.colors.surfaceMuted }]}>
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 11.5, color: theme.colors.text }}>{c.authorName}</Text>
              <Text style={{ fontFamily: FontFamily.regular, fontSize: 12.5, color: theme.colors.textSecondary }}>{c.text}</Text>
            </View>
          ))}

          {commentOpenId === post.id ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
              <TextInput
                value={commentDraft}
                onChangeText={setCommentDraft}
                placeholder="Write a kind comment..."
                placeholderTextColor={theme.colors.textMuted}
                style={[styles.cmtInput, { backgroundColor: theme.colors.surfaceMuted, color: theme.colors.text }]}
              />
              <Pressable
                onPress={() => {
                  if (!commentDraft.trim()) return;
                  dispatch(
                    addCommentToPost({
                      postId: post.id,
                      authorName: user.name,
                      text: commentDraft.trim(),
                    })
                  );
                  setCommentDraft('');
                }}
                style={[styles.cmtSend, { backgroundColor: theme.colors.surfaceForest }]}
              >
                <Send size={14} color="#FFFFFF" />
              </Pressable>
            </View>
          ) : null}
        </View>
      ))}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  composer: { borderRadius: Radius.xl, padding: 14, borderWidth: 1, marginBottom: 14 },
  notice: { padding: 10, borderRadius: Radius.md, marginBottom: 12 },
  postCard: { borderRadius: Radius.xl, padding: 14, borderWidth: 1, marginBottom: 12 },
  wkPill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.md, marginTop: 10 },
  actions: { flexDirection: 'row', gap: 20, marginTop: 12, paddingTop: 10, borderTopWidth: 1 },
  cmtBox: { borderRadius: Radius.md, padding: 8, marginTop: 6 },
  cmtInput: { flex: 1, height: 38, borderRadius: Radius.pill, paddingHorizontal: 12, fontFamily: FontFamily.medium, fontSize: 12.5 },
  cmtSend: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
