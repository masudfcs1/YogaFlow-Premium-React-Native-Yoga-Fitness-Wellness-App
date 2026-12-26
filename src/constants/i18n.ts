import type { AppLanguage } from '@/types/domain';

type Dict = Record<string, string>;

const en: Dict = {
  summaryTitle: 'Your Summary',
  greatMove: 'Great move!',
  myActivities: 'My activities',
  seeAll: 'See all',
  tabHome: 'Home',
  tabExplore: 'Explore',
  tabPlan: 'My Plan',
  tabProgress: 'Progress',
  tabProfile: 'Profile',
  start: 'Start',
  resume: 'Resume',
  pause: 'Pause',
  burned: 'Burned',
  elapsed: 'ELAPSED',
  sets: 'SETS',
  exploreTitle: 'Explore Library',
  planTitle: 'My Weekly Plan',
  progressTitle: 'Daily Analytics',
  profileTitle: 'Profile',
  aiCoach: 'AI Yoga Coach',
  estimatedBadge: 'Estimated',
  offlineBanner: 'Offline mode — saved workouts & local data are available.',
  emptyWorkouts: 'No completed sessions yet',
  emptyWorkoutsSub: 'Start a guided flow to track real minutes, streaks, and estimated calories.',
  sampleDataBadge: 'Sample Preview',
};

const es: Dict = {
  summaryTitle: 'Tu Resumen',
  greatMove: '¡Buen movimiento!',
  myActivities: 'Mis actividades',
  seeAll: 'Ver todo',
  tabHome: 'Inicio',
  tabExplore: 'Explorar',
  tabPlan: 'Mi Plan',
  tabProgress: 'Progreso',
  tabProfile: 'Perfil',
  start: 'Iniciar',
  resume: 'Continuar',
  pause: 'Pausar',
  burned: 'Quemadas',
  elapsed: 'TRANSCURRIDO',
  sets: 'SERIES',
  exploreTitle: 'Explorar Biblioteca',
  planTitle: 'Mi Plan Semanal',
  progressTitle: 'Analítica Diaria',
  profileTitle: 'Perfil',
  aiCoach: 'Entrenador IA',
  estimatedBadge: 'Estimado',
  offlineBanner: 'Modo sin conexión — tus rutinas guardadas están disponibles.',
  emptyWorkouts: 'Aún no hay sesiones completadas',
  emptyWorkoutsSub: 'Inicia una práctica guiada para registrar minutos, rachas y calorías estimadas.',
  sampleDataBadge: 'Vista de muestra',
};

const fr: Dict = {
  summaryTitle: 'Votre Résumé',
  greatMove: 'Beau travail !',
  myActivities: 'Mes activités',
  seeAll: 'Voir tout',
  tabHome: 'Accueil',
  tabExplore: 'Explorer',
  tabPlan: 'Mon Plan',
  tabProgress: 'Progrès',
  tabProfile: 'Profil',
  start: 'Commencer',
  resume: 'Reprendre',
  pause: 'Pause',
  burned: 'Brûlées',
  elapsed: 'ÉCOULÉ',
  sets: 'SÉRIES',
  exploreTitle: 'Bibliothèque',
  planTitle: 'Planning Hebdo',
  progressTitle: 'Analyses',
  profileTitle: 'Profil',
  aiCoach: 'Coach IA Yoga',
  estimatedBadge: 'Estimé',
  offlineBanner: 'Mode hors ligne — vos séances sauvegardées restent accessibles.',
  emptyWorkouts: 'Aucune séance terminée',
  emptyWorkoutsSub: 'Lancez une séance pour suivre vos minutes, séries et calories estimées.',
  sampleDataBadge: 'Aperçu démo',
};

const dictionaries: Record<AppLanguage, Dict> = { en, es, fr };

export function t(lang: AppLanguage, key: string): string {
  return dictionaries[lang]?.[key] ?? en[key] ?? key;
}
