import { ChartConfig, ChartType } from './chart';
import { Dataset } from './dataset';

export interface SavedProject {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  dataset: Dataset;
  chartType: ChartType;
  chartConfig: ChartConfig;
}

export type AppView = 'dashboard' | 'studio' | 'projects' | 'docs';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

export interface ConfirmationState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
}
