import React from 'react';
import {
  ArrowUpRight,
  BarChart3,
  LineChart,
  Pencil,
  PieChart,
  Trash2,
} from 'lucide-react';
import { ChartType } from '../types/chart';
import { SavedProject } from '../types/project';

interface ProjectCardProps {
  project: SavedProject;
  isActive?: boolean;
  onOpen: (project: SavedProject) => void;
  onRename: (project: SavedProject) => void;
  onDelete: (project: SavedProject) => void;
}

const CHART_META: Record<
  ChartType,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  bar: { label: 'Bar Chart', icon: BarChart3 },
  line: { label: 'Line Chart', icon: LineChart },
  pie: { label: 'Pie Chart', icon: PieChart },
};

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return 'Recently';
  }
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  isActive = false,
  onOpen,
  onRename,
  onDelete,
}) => {
  const meta = CHART_META[project.chartType];
  const Icon = meta.icon;
  const rowCount = project.dataset.rows.length;
  const colCount = project.dataset.columns.length;

  return (
    <article
      className={`group flex flex-col justify-between p-5 rounded-xl bg-white dark:bg-slate-900 border transition-colors duration-150 ${
        isActive
          ? 'border-blue-500 dark:border-blue-500'
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Icon className="w-4.5 h-4.5" />
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onRename(project)}
              title={`Rename "${project.name}"`}
              aria-label={`Rename ${project.name}`}
              className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(project)}
              title={`Delete "${project.name}"`}
              aria-label={`Delete ${project.name}`}
              className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <h3 className="mt-3.5 font-display text-sm font-semibold text-slate-900 dark:text-slate-50 truncate">
          {project.name}
        </h3>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          {meta.label} · {rowCount} {rowCount === 1 ? 'row' : 'rows'} · {colCount}{' '}
          {colCount === 1 ? 'col' : 'cols'}
        </p>
      </div>

      <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          Updated {formatDate(project.updatedAt)}
        </span>

        <button
          type="button"
          onClick={() => onOpen(project)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors whitespace-nowrap"
        >
          <span>Open</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
};
