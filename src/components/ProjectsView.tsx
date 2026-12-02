import React, { useMemo, useState } from 'react';
import {
  FolderOpen,
  HardDrive,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { ChartType } from '../types/chart';
import { SavedProject } from '../types/project';
import { EmptyState } from './EmptyState';
import { ProjectCard } from './ProjectCard';

interface ProjectsViewProps {
  projects: SavedProject[];
  activeProjectId: string | null;
  storageAvailable: boolean;
  storageWarning: string | null;
  storageBytes: number;
  onCreateNew: () => void;
  onOpenProject: (project: SavedProject) => void;
  onRenameProject: (project: SavedProject) => void;
  onDeleteProject: (project: SavedProject) => void;
  onRequestClearAll: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  activeProjectId,
  storageAvailable,
  storageWarning,
  storageBytes,
  onCreateNew,
  onOpenProject,
  onRenameProject,
  onDeleteProject,
  onRequestClearAll,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | ChartType>('all');

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesType = typeFilter === 'all' || p.chartType === typeFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.chartConfig.title.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [projects, searchQuery, typeFilter]);

  const filters: Array<{ id: 'all' | ChartType; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'bar', label: 'Bar' },
    { id: 'line', label: 'Line' },
    { id: 'pie', label: 'Pie' },
  ];

  return (
    <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            My Projects
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 font-mono tabular-nums">
            {projects.length} saved {projects.length === 1 ? 'project' : 'projects'} ·{' '}
            {formatBytes(storageBytes)} used in browser storage
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {projects.length > 0 && (
            <button
              type="button"
              onClick={onRequestClearAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Saved Projects</span>
            </button>
          )}

          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Chart</span>
          </button>
        </div>
      </div>

      {/* LocalStorage Notice & Warnings */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
        <HardDrive className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed">
          <p>
            All CHARTCRAFT projects are stored exclusively inside this browser&apos;s LocalStorage — no datasets are uploaded to any server. Clearing browser site data or opening CHARTCRAFT on another browser or device will not carry over these local projects.
          </p>
          {(!storageAvailable || storageWarning) && (
            <p className="font-medium text-amber-700 dark:text-amber-400">
              {storageWarning ?? 'Browser LocalStorage is currently unavailable.'}
            </p>
          )}
        </div>
      </div>

      {/* Search & Filter Controls */}
      {projects.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects by name or title..."
              aria-label="Search saved projects"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div
            role="group"
            aria-label="Filter projects by chart type"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start"
          >
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTypeFilter(f.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  typeFilter === f.id
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <EmptyState
            icon={FolderOpen}
            title="No locally saved projects"
            description="Once you save a chart from the Studio, it will appear here so you can reopen, rename, or update it anytime."
            actions={
              <button
                type="button"
                onClick={onCreateNew}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
              >
                Create New Chart
              </button>
            }
          />
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <EmptyState
            icon={Search}
            title="No matching projects"
            description="Try adjusting your search query or switching the chart type filter."
            actions={
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setTypeFilter('all');
                }}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Clear Filters
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isActive={project.id === activeProjectId}
              onOpen={onOpenProject}
              onRename={onRenameProject}
              onDelete={onDeleteProject}
            />
          ))}
        </div>
      )}
    </main>
  );
};
