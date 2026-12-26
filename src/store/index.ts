import { combineReducers, configureStore, type Middleware } from '@reduxjs/toolkit';
import { baseApi } from '@/services/api/baseApi';
import { loadSnapshotAsync, loadSnapshotSync, saveSnapshotSync } from '@/services/storage/localStorage';
import { appReducer, hydrateApp, markPersisted, type AppState } from './slices/appSlice';
import { fitnessReducer, hydrateFitness, type FitnessState } from './slices/fitnessSlice';
import { hydratePlanner, plannerReducer, type PlannerState } from './slices/plannerSlice';
import { hydrateSocial, socialReducer, type SocialState } from './slices/socialSlice';
import {
  hydrateVideoStudio,
  videoStudioReducer,
  type VideoStudioState,
} from './slices/videoStudioSlice';

export interface PersistedPayload {
  app: AppState;
  planner: PlannerState;
  fitness: FitnessState;
  social: SocialState;
  videoStudio?: VideoStudioState;
}

const rootReducer = combineReducers({
  app: appReducer,
  planner: plannerReducer,
  fitness: fitnessReducer,
  social: socialReducer,
  videoStudio: videoStudioReducer,
  [baseApi.reducerPath]: baseApi.reducer,
});

let persistTimer: ReturnType<typeof setTimeout> | null = null;
let isHydrating = false;

const persistenceMiddleware: Middleware = (api) => (next) => (action) => {
  const result = next(action);
  const type = (action as { type?: string })?.type ?? '';
  if (
    isHydrating ||
    type.startsWith('yogaSlimApi/') ||
    type === markPersisted.type ||
    type === hydrateApp.type ||
    type === hydratePlanner.type ||
    type === hydrateFitness.type ||
    type === hydrateSocial.type ||
    type === hydrateVideoStudio.type
  ) {
    return result;
  }

  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    const state = api.getState() as ReturnType<typeof rootReducer>;
    const payload: PersistedPayload = {
      app: state.app,
      planner: state.planner,
      fitness: state.fitness,
      social: state.social,
      videoStudio: state.videoStudio,
    };
    const ok = saveSnapshotSync(payload);
    if (ok) {
      api.dispatch(markPersisted(new Date().toISOString()));
    }
  }, 180);

  return result;
};

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false })
      .concat(baseApi.middleware)
      .concat(persistenceMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export function hydrateStoreSync(): boolean {
  const snap = loadSnapshotSync<PersistedPayload>();
  if (!snap?.data) return false;
  isHydrating = true;
  try {
    if (snap.data.app) store.dispatch(hydrateApp(snap.data.app));
    if (snap.data.planner) store.dispatch(hydratePlanner(snap.data.planner));
    if (snap.data.fitness) store.dispatch(hydrateFitness(snap.data.fitness));
    if (snap.data.social) store.dispatch(hydrateSocial(snap.data.social));
    if (snap.data.videoStudio) store.dispatch(hydrateVideoStudio(snap.data.videoStudio));
    store.dispatch(markPersisted(snap.savedAt));
    return true;
  } finally {
    isHydrating = false;
  }
}

export async function hydrateStoreAsync(): Promise<boolean> {
  const snap = await loadSnapshotAsync<PersistedPayload>();
  if (!snap?.data) return false;
  isHydrating = true;
  try {
    if (snap.data.app) store.dispatch(hydrateApp(snap.data.app));
    if (snap.data.planner) store.dispatch(hydratePlanner(snap.data.planner));
    if (snap.data.fitness) store.dispatch(hydrateFitness(snap.data.fitness));
    if (snap.data.social) store.dispatch(hydrateSocial(snap.data.social));
    if (snap.data.videoStudio) store.dispatch(hydrateVideoStudio(snap.data.videoStudio));
    store.dispatch(markPersisted(snap.savedAt));
    return true;
  } finally {
    isHydrating = false;
  }
}

// Immediately hydrate synchronous storage (MMKV native / Web localStorage) before first render
hydrateStoreSync();
