import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Play, Send, Sparkles, Trash2, Wand2 } from 'lucide-react-native';
import { AppHeader, PillButton } from '@/components/common/CommonUI';
import { buildLocalAiCoachReply } from '@/features/ai-coach/aiCoachEngine';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { saveCustomRoutine } from '@/store/slices/plannerSlice';
import { addAiMessage, clearAiHistory } from '@/store/slices/socialSlice';
import type { AiChatMessage } from '@/types/domain';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';
import { createId } from '@/utils/id';

const QUICK_PROMPTS = [
  'I have only 20 minutes today',
  '15 min gentle back pain relief',
  '25 min weight loss flow',
  'Explain Triangle Pose cues',
  'Summarize my progress',
];

export default function AiCoachScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.app.user);
  const sessions = useAppSelector((s) => s.fitness.sessions);
  const messages = useAppSelector((s) => s.social.aiMessages);

  const [input, setInput] = React.useState('');
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView> | null>(null);

  const sendPrompt = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const userMsg: AiChatMessage = {
      id: createId('msg'),
      role: 'user',
      content: clean,
      createdAt: new Date().toISOString(),
    };
    dispatch(addAiMessage(userMsg));
    setInput('');

    setTimeout(() => {
      const reply = buildLocalAiCoachReply(clean, user, sessions);
      dispatch(addAiMessage(reply));
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 240);
  };

  const handleUseRoutine = (msg: AiChatMessage, startNow: boolean) => {
    if (!msg.suggestedRoutine) return;
    const rtnId = createId('rtn');
    const now = new Date().toISOString();
    dispatch(
      saveCustomRoutine({
        id: rtnId,
        name: msg.suggestedRoutine.name,
        category: msg.suggestedRoutine.category,
        instructorId: msg.suggestedRoutine.instructorId,
        warmupSec: 30,
        cooldownSec: 30,
        steps: msg.suggestedRoutine.steps,
        notes: `AI Coach: ${msg.suggestedRoutine.reasoning}`,
        createdAt: now,
        updatedAt: now,
      })
    );
    if (startNow) router.push(`/player/${rtnId}`);
    else router.push('/routine-builder');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.webFrame} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <AppHeader
          title="AI Yoga Coach"
          subtitle="Personalized local coach"
          right={
            <Pressable
              onPress={() => dispatch(clearAiHistory())}
              style={[styles.clearBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
              accessibilityLabel="Clear chat history"
            >
              <Trash2 size={16} color={theme.colors.textMuted} />
            </Pressable>
          }
        />

        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 16 }}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((m) => {
            const isUser = m.role === 'user';
            return (
              <View key={m.id} style={{ alignItems: isUser ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
                <View
                  style={[
                    styles.bubble,
                    {
                      backgroundColor: isUser ? theme.colors.surfaceForest : theme.colors.surface,
                      borderColor: isUser ? theme.colors.surfaceForest : theme.colors.border,
                    },
                    !isUser && Shadows.card,
                  ]}
                >
                  {!isUser ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                      <Sparkles size={13} color={theme.colors.primary} />
                      <Text style={{ fontFamily: FontFamily.bold, fontSize: 11, color: theme.colors.primary }}>
                        Yoga Slim AI
                      </Text>
                    </View>
                  ) : null}
                  <Text
                    style={{
                      fontFamily: FontFamily.regular,
                      fontSize: 13.5,
                      lineHeight: 20,
                      color: isUser ? '#FFFFFF' : theme.colors.text,
                    }}
                  >
                    {m.content.replace(/\*\*/g, '')}
                  </Text>
                </View>

                {m.suggestedRoutine ? (
                  <View style={[styles.rtnCard, { backgroundColor: theme.colors.surfaceLime }]}>
                    <Text style={{ fontFamily: FontFamily.bold, fontSize: 14.5, color: theme.colors.textOnLime }}>
                      {m.suggestedRoutine.name}
                    </Text>
                    <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textOnLime, opacity: 0.78, marginTop: 2 }}>
                      {m.suggestedRoutine.durationMin} min · {m.suggestedRoutine.steps.length} poses
                    </Text>
                    <Text style={{ fontFamily: FontFamily.regular, fontSize: 11.5, color: theme.colors.textOnLime, opacity: 0.85, marginTop: 4 }}>
                      {m.suggestedRoutine.reasoning}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                      <View style={{ flex: 1 }}>
                        <PillButton
                          label="Start Now"
                          size="sm"
                          variant="forest"
                          fullWidth
                          leftIcon={<Play size={12} color="#FFFFFF" fill="#FFFFFF" />}
                          onPress={() => handleUseRoutine(m, true)}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <PillButton
                          label="Save Routine"
                          size="sm"
                          variant="outline"
                          fullWidth
                          leftIcon={<Wand2 size={12} color={theme.colors.textOnLime} />}
                          onPress={() => handleUseRoutine(m, false)}
                        />
                      </View>
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })}
        </ScrollView>

        {/* Quick Prompts */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ maxHeight: 44 }}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8, alignItems: 'center' }}
        >
          {QUICK_PROMPTS.map((q) => (
            <Pressable
              key={q}
              onPress={() => sendPrompt(q)}
              style={[styles.quickChip, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
            >
              <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: theme.colors.textSecondary }}>
                {q}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Composer */}
        <View style={[styles.composer, { borderTopColor: theme.colors.border, backgroundColor: theme.colors.background }]}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Ask for a 20-min flow, stretch, or recovery tip..."
            placeholderTextColor={theme.colors.textMuted}
            onSubmitEditing={() => sendPrompt(input)}
            style={[
              styles.input,
              { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.border },
            ]}
          />
          <Pressable
            onPress={() => sendPrompt(input)}
            accessibilityLabel="Send message"
            style={[styles.sendBtn, { backgroundColor: theme.colors.surfaceForest }]}
          >
            <Send size={17} color="#FFFFFF" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  webFrame: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' },
  clearBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  bubble: {
    maxWidth: '86%',
    padding: 13,
    borderRadius: Radius.xl,
    borderWidth: 1,
  },
  rtnCard: {
    width: '86%',
    borderRadius: Radius.xl,
    padding: 14,
    marginTop: 8,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    height: 46,
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontFamily: FontFamily.medium,
    fontSize: 13.5,
  },
  sendBtn: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
});
