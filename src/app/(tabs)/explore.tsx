import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Box, Film, Heart, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react-native';
import { AppScreen, EmptyState, PillButton, SectionTitle } from '@/components/common/CommonUI';
import { ProgramRowCard } from '@/components/cards/WellnessCards';
import { WORKOUT_CATEGORIES, WORKOUT_PROGRAMS } from '@/features/explore/data/workouts';
import { useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import type { DifficultyLevel, WorkoutCategory } from '@/types/domain';
import { FontFamily, Radius } from '@/theme/tokens';

type SortMode = 'popular' | 'duration_asc' | 'calories_desc';

export default function ExploreScreen() {
  const theme = useAppTheme();
  const favoriteIds = useAppSelector((s) => s.app.favoriteWorkoutIds);
  const tier = useAppSelector((s) => s.social.subscription.tier);

  const params = useLocalSearchParams<{ filter?: string }>();
  const [query, setQuery] = React.useState('');
  const [selectedCat, setSelectedCat] = React.useState<WorkoutCategory | 'all' | 'favorites'>(
    params.filter === 'favorites' ? 'favorites' : 'all'
  );

  React.useEffect(() => {
    if (params.filter === 'favorites') setSelectedCat('favorites');
  }, [params.filter]);
  const [difficulty, setDifficulty] = React.useState<DifficultyLevel | 'all'>('all');
  const [sortBy, setSortBy] = React.useState<SortMode>('popular');
  const [showFilters, setShowFilters] = React.useState(false);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = WORKOUT_PROGRAMS.filter((wk) => {
      if (selectedCat === 'favorites' && !favoriteIds.includes(wk.id)) return false;
      if (selectedCat !== 'all' && selectedCat !== 'favorites' && wk.category !== selectedCat) return false;
      if (difficulty !== 'all' && wk.difficulty !== difficulty) return false;
      if (q) {
        const hit =
          wk.title.toLowerCase().includes(q) ||
          wk.subtitle.toLowerCase().includes(q) ||
          wk.category.toLowerCase().includes(q) ||
          wk.description.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    if (sortBy === 'duration_asc') list = [...list].sort((a, b) => a.durationMin - b.durationMin);
    else if (sortBy === 'calories_desc') list = [...list].sort((a, b) => b.estimatedCalories - a.estimatedCalories);
    else list = [...list].sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) || b.rating - a.rating);
    return list;
  }, [query, selectedCat, difficulty, sortBy, favoriteIds]);

  return (
    <AppScreen padBottomTab>
      <View style={styles.header}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 26, color: theme.colors.text, letterSpacing: -0.7 }}>
            Explore Library
          </Text>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: theme.colors.textMuted }}>
            {WORKOUT_CATEGORIES.length} categories · {WORKOUT_PROGRAMS.length} guided programs
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable
            onPress={() => router.push('/video-studio')}
            style={[styles.poseBtn, { backgroundColor: theme.colors.surfaceForest }]}
            accessibilityLabel="Open Pro Video Studio"
          >
            <Film size={15} color="#D4E3C2" />
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: '#D4E3C2' }}>Studio</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/poses')}
            style={[styles.poseBtn, { backgroundColor: theme.colors.primarySoft }]}
          >
            <Box size={15} color={theme.colors.primaryDark} />
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.primaryDark }}>
              3D Poses
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Search Bar */}
      <View
        style={[
          styles.searchWrap,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
        ]}
      >
        <Search size={18} color={theme.colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search yoga flows, back relief, core..."
          placeholderTextColor={theme.colors.textMuted}
          style={[styles.searchInput, { color: theme.colors.text }]}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <X size={16} color={theme.colors.textMuted} />
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => setShowFilters((f) => !f)}
          style={[
            styles.filterIcon,
            { backgroundColor: showFilters ? theme.colors.surfaceForest : theme.colors.surfaceMuted },
          ]}
        >
          <SlidersHorizontal size={16} color={showFilters ? '#FFFFFF' : theme.colors.text} />
        </Pressable>
      </View>

      {/* Expandable Filter & Sort Drawer */}
      {showFilters ? (
        <View
          style={[
            styles.filterBox,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
        >
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.textSecondary, marginBottom: 8 }}>
            Difficulty
          </Text>
          <View style={styles.chipWrap}>
            {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
              <Pressable
                key={lvl}
                onPress={() => setDifficulty(lvl)}
                style={[
                  styles.smallChip,
                  {
                    backgroundColor: difficulty === lvl ? theme.colors.surfaceForest : theme.colors.surfaceMuted,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: FontFamily.semiBold,
                    fontSize: 12,
                    color: difficulty === lvl ? '#FFFFFF' : theme.colors.textSecondary,
                    textTransform: 'capitalize',
                  }}
                >
                  {lvl}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.textSecondary, marginTop: 12, marginBottom: 8 }}>
            Sort by
          </Text>
          <View style={styles.chipWrap}>
            {[
              { id: 'popular', label: 'Popular' },
              { id: 'duration_asc', label: 'Shortest first' },
              { id: 'calories_desc', label: 'Highest burn' },
            ].map((s) => (
              <Pressable
                key={s.id}
                onPress={() => setSortBy(s.id as SortMode)}
                style={[
                  styles.smallChip,
                  {
                    backgroundColor: sortBy === s.id ? theme.colors.primary : theme.colors.surfaceMuted,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: FontFamily.semiBold,
                    fontSize: 12,
                    color: sortBy === s.id ? '#FFFFFF' : theme.colors.textSecondary,
                  }}
                >
                  {s.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {/* Horizontal 18 Category Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -20, marginBottom: 16 }}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        <Pressable
          onPress={() => setSelectedCat('all')}
          style={[
            styles.catPill,
            {
              backgroundColor: selectedCat === 'all' ? theme.colors.surfaceForest : theme.colors.surface,
              borderColor: selectedCat === 'all' ? theme.colors.surfaceForest : theme.colors.border,
            },
          ]}
        >
          <Text
            style={{
              fontFamily: FontFamily.semiBold,
              fontSize: 12.5,
              color: selectedCat === 'all' ? '#FFFFFF' : theme.colors.textSecondary,
            }}
          >
            All Flows
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setSelectedCat('favorites')}
          style={[
            styles.catPill,
            {
              backgroundColor: selectedCat === 'favorites' ? theme.colors.surfaceForest : theme.colors.surface,
              borderColor: selectedCat === 'favorites' ? theme.colors.surfaceForest : theme.colors.border,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
            },
          ]}
        >
          <Heart size={12} color={selectedCat === 'favorites' ? '#FFFFFF' : theme.colors.danger} />
          <Text
            style={{
              fontFamily: FontFamily.semiBold,
              fontSize: 12.5,
              color: selectedCat === 'favorites' ? '#FFFFFF' : theme.colors.textSecondary,
            }}
          >
            Saved ({favoriteIds.length})
          </Text>
        </Pressable>

        {WORKOUT_CATEGORIES.map((cat) => {
          const active = selectedCat === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => setSelectedCat(cat.id)}
              style={[
                styles.catPill,
                {
                  backgroundColor: active ? theme.colors.surfaceForest : theme.colors.surface,
                  borderColor: active ? theme.colors.surfaceForest : theme.colors.border,
                },
              ]}
            >
              <Text
                style={{
                  fontFamily: FontFamily.semiBold,
                  fontSize: 12.5,
                  color: active ? '#FFFFFF' : theme.colors.textSecondary,
                }}
              >
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* AI Coach quick suggestion strip */}
      <Pressable
        onPress={() => router.push('/ai-coach')}
        style={[styles.aiBanner, { backgroundColor: theme.colors.surfaceLime }]}
      >
        <Sparkles size={18} color={theme.colors.textOnLime} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 13.5, color: theme.colors.textOnLime }}>
            Short on time? Ask AI Yoga Coach
          </Text>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textOnLime, opacity: 0.78 }}>
            “Build me a 15-minute hip & lower-back reset”
          </Text>
        </View>
        <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.surfaceForest }}>Ask →</Text>
      </Pressable>

      <SectionTitle title={`${filtered.length} Workouts`} />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search size={24} color={theme.colors.primaryDark} />}
          title="No matching yoga flows"
          description="Try clearing your search or switching category and difficulty filters."
          actionLabel="Reset filters"
          onAction={() => {
            setQuery('');
            setSelectedCat('all');
            setDifficulty('all');
          }}
        />
      ) : (
        filtered.map((wk) => (
          <ProgramRowCard
            key={wk.id}
            workout={wk}
            locked={Boolean(wk.isPremium && tier === 'free')}
            onPress={() => router.push(`/workout/${wk.id}`)}
          />
        ))
      )}

      <View style={{ marginTop: 12 }}>
        <PillButton
          label="Build a Custom Routine"
          variant="outline"
          fullWidth
          onPress={() => router.push('/routine-builder/edit')}
        />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 14,
  },
  poseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 6,
    height: 48,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: { flex: 1, fontFamily: FontFamily.medium, fontSize: 14 },
  filterIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  filterBox: {
    borderRadius: Radius.xl,
    padding: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  smallChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.pill },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  aiBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: Radius.xl,
    marginBottom: 18,
  },
});
