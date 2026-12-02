import { useCallback, useEffect, useState } from 'react';
import { ChartConfig, ChartType } from '../types/chart';
import { Dataset } from '../types/dataset';
import { SavedProject } from '../types/project';
import {
  clearAllSavedProjects,
  estimateStorageBytes,
  isLocalStorageAvailable,
  loadSavedProjects,
  loadThemePreference,
  saveThemePreference,
  writeSavedProjects,
} from '../utils/storageManager';

export interface SaveProjectPayload {
  id?: string | null;
  name: string;
  dataset: Dataset;
  chartType: ChartType;
  chartConfig: ChartConfig;
}

export interface ProjectActionResult {
  ok: boolean;
  project?: SavedProject;
  isUpdate?: boolean;
  error?: string;
}

export function useLocalStorageProjects() {
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [storageAvailable, setStorageAvailable] = useState<boolean>(true);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [storageBytes, setStorageBytes] = useState<number>(0);

  const refreshStorageStats = useCallback(() => {
    setStorageBytes(estimateStorageBytes());
  }, []);

  useEffect(() => {
    const available = isLocalStorageAvailable();
    setStorageAvailable(available);
    if (!available) {
      setStorageWarning(
        'Browser LocalStorage is disabled or unavailable. Projects cannot be persisted in this session.'
      );
      return;
    }

    const loaded = loadSavedProjects();
    if (loaded.data) {
      setProjects(loaded.data);
    }
    if (!loaded.ok && loaded.error) {
      setStorageWarning(loaded.error);
    } else if (loaded.corruptedCount && loaded.corruptedCount > 0) {
      setStorageWarning(
        `${loaded.corruptedCount} corrupted saved project ${
          loaded.corruptedCount === 1 ? 'entry was' : 'entries were'
        } skipped safely.`
      );
    }
    refreshStorageStats();
  }, [refreshStorageStats]);

  const saveProject = useCallback(
    (payload: SaveProjectPayload): ProjectActionResult => {
      const trimmedName = payload.name.trim() || 'Untitled Visualisation';
      const now = new Date().toISOString();

      const existingIndex = payload.id
        ? projects.findIndex((p) => p.id === payload.id)
        : -1;

      let nextProjects: SavedProject[];
      let saved: SavedProject;
      let isUpdate = false;

      if (existingIndex >= 0) {
        isUpdate = true;
        saved = {
          ...projects[existingIndex],
          name: trimmedName,
          updatedAt: now,
          dataset: payload.dataset,
          chartType: payload.chartType,
          chartConfig: payload.chartConfig,
        };
        nextProjects = [
          saved,
          ...projects.filter((_, idx) => idx !== existingIndex),
        ];
      } else {
        saved = {
          id: `proj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
          name: trimmedName,
          createdAt: now,
          updatedAt: now,
          dataset: payload.dataset,
          chartType: payload.chartType,
          chartConfig: payload.chartConfig,
        };
        nextProjects = [saved, ...projects];
      }

      const writeRes = writeSavedProjects(nextProjects);
      if (!writeRes.ok) {
        return {
          ok: false,
          error: writeRes.error ?? 'Failed to write project to LocalStorage.',
        };
      }

      setProjects(nextProjects);
      setStorageWarning(null);
      refreshStorageStats();
      return { ok: true, project: saved, isUpdate };
    },
    [projects, refreshStorageStats]
  );

  const renameProject = useCallback(
    (projectId: string, newName: string): ProjectActionResult => {
      const trimmed = newName.trim();
      if (!trimmed) {
        return { ok: false, error: 'Project name cannot be empty.' };
      }

      const target = projects.find((p) => p.id === projectId);
      if (!target) {
        return { ok: false, error: 'Project not found.' };
      }

      const updated: SavedProject = {
        ...target,
        name: trimmed,
        updatedAt: new Date().toISOString(),
      };

      const nextProjects = projects.map((p) =>
        p.id === projectId ? updated : p
      );

      const writeRes = writeSavedProjects(nextProjects);
      if (!writeRes.ok) {
        return {
          ok: false,
          error: writeRes.error ?? 'Failed to rename project in LocalStorage.',
        };
      }

      setProjects(nextProjects);
      refreshStorageStats();
      return { ok: true, project: updated, isUpdate: true };
    },
    [projects, refreshStorageStats]
  );

  const deleteProject = useCallback(
    (projectId: string): ProjectActionResult => {
      const nextProjects = projects.filter((p) => p.id !== projectId);
      const writeRes = writeSavedProjects(nextProjects);
      if (!writeRes.ok) {
        return {
          ok: false,
          error: writeRes.error ?? 'Failed to delete project from LocalStorage.',
        };
      }

      setProjects(nextProjects);
      refreshStorageStats();
      return { ok: true };
    },
    [projects, refreshStorageStats]
  );

  const clearProjects = useCallback((): ProjectActionResult => {
    const res = clearAllSavedProjects();
    if (!res.ok) {
      return {
        ok: false,
        error: res.error ?? 'Failed to clear LocalStorage projects.',
      };
    }
    setProjects([]);
    setStorageWarning(null);
    refreshStorageStats();
    return { ok: true };
  }, [refreshStorageStats]);

  return {
    projects,
    storageAvailable,
    storageWarning,
    storageBytes,
    saveProject,
    renameProject,
    deleteProject,
    clearProjects,
  };
}

export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadThemePreference());

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, toggleTheme };
}
