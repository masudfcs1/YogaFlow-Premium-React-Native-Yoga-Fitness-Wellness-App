import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { createId } from '@/utils/id';
import { createSampleYogaReelProject } from '@/features/video-studio/presets';
import type { VideoProject } from '@/features/video-studio/types';

export interface VideoStudioState {
  projects: VideoProject[];
  activeProjectId: string;
  past: VideoProject[];
  future: VideoProject[];
}

const seedProject = createSampleYogaReelProject();

export const initialVideoStudioState: VideoStudioState = {
  projects: [seedProject],
  activeProjectId: seedProject.id,
  past: [],
  future: [],
};

const MAX_HISTORY = 25;

const videoStudioSlice = createSlice({
  name: 'videoStudio',
  initialState: initialVideoStudioState,
  reducers: {
    hydrateVideoStudio: (_state, action: PayloadAction<Partial<VideoStudioState>>) => ({
      ...initialVideoStudioState,
      ...action.payload,
      projects:
        action.payload.projects && action.payload.projects.length > 0
          ? action.payload.projects
          : initialVideoStudioState.projects,
      past: [],
      future: [],
    }),
    selectVideoProject: (state, action: PayloadAction<string>) => {
      if (state.projects.some((p) => p.id === action.payload)) {
        state.activeProjectId = action.payload;
        state.past = [];
        state.future = [];
      }
    },
    addVideoProject: (state, action: PayloadAction<VideoProject>) => {
      state.projects.unshift(action.payload);
      state.activeProjectId = action.payload.id;
      state.past = [];
      state.future = [];
    },
    duplicateVideoProject: (state, action: PayloadAction<string>) => {
      const found = state.projects.find((p) => p.id === action.payload);
      if (!found) return;
      const copy: VideoProject = {
        ...JSON.parse(JSON.stringify(found)),
        id: createId('vp'),
        name: `${found.name} (Copy)`,
        updatedAt: new Date().toISOString(),
      };
      state.projects.unshift(copy);
      state.activeProjectId = copy.id;
      state.past = [];
      state.future = [];
    },
    deleteVideoProject: (state, action: PayloadAction<string>) => {
      if (state.projects.length <= 1) return;
      state.projects = state.projects.filter((p) => p.id !== action.payload);
      if (state.activeProjectId === action.payload) {
        state.activeProjectId = state.projects[0].id;
      }
      state.past = [];
      state.future = [];
    },
    updateActiveProject: (state, action: PayloadAction<VideoProject>) => {
      const idx = state.projects.findIndex((p) => p.id === state.activeProjectId);
      if (idx < 0) return;
      state.past.push(JSON.parse(JSON.stringify(state.projects[idx])));
      if (state.past.length > MAX_HISTORY) state.past.shift();
      state.future = [];
      state.projects[idx] = { ...action.payload, updatedAt: new Date().toISOString() };
    },
    undoVideoEdit: (state) => {
      const prev = state.past.pop();
      const idx = state.projects.findIndex((p) => p.id === state.activeProjectId);
      if (!prev || idx < 0) return;
      state.future.push(JSON.parse(JSON.stringify(state.projects[idx])));
      state.projects[idx] = prev;
    },
    redoVideoEdit: (state) => {
      const next = state.future.pop();
      const idx = state.projects.findIndex((p) => p.id === state.activeProjectId);
      if (!next || idx < 0) return;
      state.past.push(JSON.parse(JSON.stringify(state.projects[idx])));
      state.projects[idx] = next;
    },
    resetVideoStudio: () => initialVideoStudioState,
  },
});

export const {
  hydrateVideoStudio,
  selectVideoProject,
  addVideoProject,
  duplicateVideoProject,
  deleteVideoProject,
  updateActiveProject,
  undoVideoEdit,
  redoVideoEdit,
  resetVideoStudio,
} = videoStudioSlice.actions;

export const videoStudioReducer = videoStudioSlice.reducer;
