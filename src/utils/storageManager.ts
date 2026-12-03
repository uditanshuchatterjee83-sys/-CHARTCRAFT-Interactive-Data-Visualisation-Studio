import { ChartConfig, ChartType } from '../types/chart';
import { Dataset } from '../types/dataset';
import { SavedProject } from '../types/project';

const PROJECTS_STORAGE_KEY = 'chartcraft_projects_v1';
const LAST_SESSION_STORAGE_KEY = 'chartcraft_draft_session_v2';
const LEGACY_SESSION_STORAGE_KEY = 'chartcraft_last_session_v1';
const THEME_STORAGE_KEY = 'chartcraft_theme_v1';

export interface StorageOperationResult<T = void> {
  ok: boolean;
  data?: T;
  error?: string;
  corruptedCount?: number;
}

export interface LastWorkingSession {
  activeProjectId: string | null;
  projectName: string;
  dataset: Dataset;
  chartType: ChartType;
  chartConfig: ChartConfig;
  updatedAt: string;
}

export function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__chartcraft_storage_probe__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

function isValidChartType(val: unknown): val is ChartType {
  return val === 'bar' || val === 'line' || val === 'pie';
}

function isValidDataset(val: unknown): val is Dataset {
  if (!val || typeof val !== 'object') return false;
  const ds = val as Record<string, unknown>;
  if (!Array.isArray(ds.columns) || !Array.isArray(ds.rows)) return false;

  const validCols = ds.columns.every(
    (col) =>
      col &&
      typeof col === 'object' &&
      typeof (col as Record<string, unknown>).id === 'string' &&
      typeof (col as Record<string, unknown>).name === 'string' &&
      ((col as Record<string, unknown>).type === 'category' ||
        (col as Record<string, unknown>).type === 'number')
  );
  if (!validCols) return false;

  const validRows = ds.rows.every(
    (row) =>
      row &&
      typeof row === 'object' &&
      typeof (row as Record<string, unknown>).id === 'string' &&
      (row as Record<string, unknown>).values &&
      typeof (row as Record<string, unknown>).values === 'object'
  );
  return validRows;
}

function isValidProject(val: unknown): val is SavedProject {
  if (!val || typeof val !== 'object') return false;
  const p = val as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    p.id.trim().length > 0 &&
    typeof p.name === 'string' &&
    typeof p.createdAt === 'string' &&
    typeof p.updatedAt === 'string' &&
    isValidChartType(p.chartType) &&
    isValidDataset(p.dataset) &&
    Boolean(p.chartConfig && typeof p.chartConfig === 'object')
  );
}

function describeStorageError(err: unknown): string {
  if (err instanceof DOMException) {
    if (
      err.name === 'QuotaExceededError' ||
      err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      err.code === 22
    ) {
      return 'Browser storage quota exceeded. Delete older saved projects or use a smaller dataset to free space.';
    }
    if (err.name === 'SecurityError') {
      return 'Browser storage is blocked by your privacy settings.';
    }
  }
  return 'Could not access browser LocalStorage. Your changes could not be persisted.';
}

export function loadSavedProjects(): StorageOperationResult<SavedProject[]> {
  if (!isLocalStorageAvailable()) {
    return {
      ok: false,
      data: [],
      error: 'LocalStorage is unavailable in this browser session.',
    };
  }

  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) {
      return { ok: true, data: [], corruptedCount: 0 };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        ok: false,
        data: [],
        error: 'Saved project storage was corrupted and could not be read.',
        corruptedCount: 1,
      };
    }

    const validProjects: SavedProject[] = [];
    let corruptedCount = 0;

    parsed.forEach((item) => {
      if (isValidProject(item)) {
        validProjects.push(item);
      } else {
        corruptedCount += 1;
      }
    });

    validProjects.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

    return {
      ok: true,
      data: validProjects,
      corruptedCount,
    };
  } catch {
    return {
      ok: false,
      data: [],
      error: 'Saved project data in LocalStorage could not be parsed.',
      corruptedCount: 1,
    };
  }
}

export function writeSavedProjects(
  projects: SavedProject[]
): StorageOperationResult {
  if (!isLocalStorageAvailable()) {
    return {
      ok: false,
      error: 'LocalStorage is unavailable in this browser.',
    };
  }

  try {
    window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: describeStorageError(err),
    };
  }
}

export function clearAllSavedProjects(): StorageOperationResult {
  if (!isLocalStorageAvailable()) {
    return {
      ok: false,
      error: 'LocalStorage is unavailable in this browser.',
    };
  }

  try {
    window.localStorage.removeItem(PROJECTS_STORAGE_KEY);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: describeStorageError(err),
    };
  }
}

function datasetHasUserData(dataset: Dataset): boolean {
  return dataset.rows.some((row) =>
    dataset.columns.some((col) => (row.values[col.id] ?? '').trim() !== '')
  );
}

export function loadLastWorkingSession(): LastWorkingSession | null {
  if (!isLocalStorageAvailable()) return null;
  try {
    // Clean up legacy auto-saved session key from older builds so fresh visits start clean
    if (window.localStorage.getItem(LEGACY_SESSION_STORAGE_KEY) !== null) {
      window.localStorage.removeItem(LEGACY_SESSION_STORAGE_KEY);
    }

    const raw = window.localStorage.getItem(LAST_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.projectName === 'string' &&
      isValidChartType(parsed.chartType) &&
      isValidDataset(parsed.dataset) &&
      datasetHasUserData(parsed.dataset) &&
      parsed.chartConfig &&
      typeof parsed.chartConfig === 'object'
    ) {
      return {
        activeProjectId:
          typeof parsed.activeProjectId === 'string' ? parsed.activeProjectId : null,
        projectName: parsed.projectName,
        dataset: parsed.dataset,
        chartType: parsed.chartType,
        chartConfig: parsed.chartConfig as ChartConfig,
        updatedAt:
          typeof parsed.updatedAt === 'string'
            ? parsed.updatedAt
            : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveLastWorkingSession(session: LastWorkingSession): boolean {
  if (!isLocalStorageAvailable()) return false;
  try {
    window.localStorage.setItem(LAST_SESSION_STORAGE_KEY, JSON.stringify(session));
    return true;
  } catch {
    return false;
  }
}

export function clearLastWorkingSession(): void {
  if (!isLocalStorageAvailable()) return;
  try {
    window.localStorage.removeItem(LAST_SESSION_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_SESSION_STORAGE_KEY);
  } catch {
    // Ignore cleanup errors
  }
}

export function loadThemePreference(): 'light' | 'dark' {
  if (!isLocalStorageAvailable()) return 'light';
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    return val === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  if (!isLocalStorageAvailable()) return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Non-critical preference
  }
}

export function estimateStorageBytes(): number {
  if (!isLocalStorageAvailable()) return 0;
  try {
    const p = window.localStorage.getItem(PROJECTS_STORAGE_KEY) ?? '';
    const s = window.localStorage.getItem(LAST_SESSION_STORAGE_KEY) ?? '';
    return new Blob([p, s]).size;
  } catch {
    return 0;
  }
}
