import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Clock,
  FolderOpen,
  LineChart,
  PieChart,
  PlusSquare,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  SAMPLE_DATASETS,
  SampleDatasetDefinition,
} from '../data/sampleDatasets';
import { ChartType } from '../types/chart';
import { SavedProject } from '../types/project';
import { LastWorkingSession } from '../utils/storageManager';
import { EmptyState } from './EmptyState';
import { ProjectCard } from './ProjectCard';

interface DashboardProps {
  projects: SavedProject[];
  activeProjectId: string | null;
  recoverableDraft: LastWorkingSession | null;
  onCreateNew: () => void;
  onResumeDraft: () => void;
  onDismissDraft: () => void;
  onOpenCSVImport: () => void;
  onOpenProjectsView: () => void;
  onOpenProject: (project: SavedProject) => void;
  onRenameProject: (project: SavedProject) => void;
  onDeleteProject: (project: SavedProject) => void;
  onLoadSample: (sample: SampleDatasetDefinition) => void;
}

const SAMPLE_ICON: Record<
  ChartType,
  React.ComponentType<{ className?: string }>
> = {
  bar: BarChart3,
  line: LineChart,
  pie: PieChart,
};

const CHART_LABEL: Record<ChartType, string> = {
  bar: 'Bar Chart',
  line: 'Line Chart',
  pie: 'Pie Chart',
};

export const Dashboard: React.FC<DashboardProps> = ({
  projects,
  activeProjectId,
  recoverableDraft,
  onCreateNew,
  onResumeDraft,
  onDismissDraft,
  onOpenCSVImport,
  onOpenProjectsView,
  onOpenProject,
  onRenameProject,
  onDeleteProject,
  onLoadSample,
}) => {
  const recentProjects = projects.slice(0, 6);

  return (
    <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
      {/* Welcome Section */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
            Turn Your Data Into Visual Stories.
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
            Welcome to CHARTCRAFT
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Transform your datasets into meaningful visual insights. Enter rows manually or import local CSV files to build, customise, and export charts directly in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap"
          >
            <span>Create New Chart</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Opt-in Draft Resume (shown only to returning users with an unsaved local draft) */}
      {recoverableDraft && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 truncate">
              You have an unsaved local draft:{' '}
              <span className="font-semibold text-slate-900 dark:text-slate-50">
                {recoverableDraft.projectName}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onResumeDraft}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap"
            >
              Resume Draft
            </button>
            <button
              type="button"
              onClick={onDismissDraft}
              aria-label="Discard unsaved draft"
              title="Discard unsaved draft"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Quick Action Cards */}
      <section aria-labelledby="quick-actions-heading">
        <h2
          id="quick-actions-heading"
          className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50 mb-4"
        >
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={onCreateNew}
            className="group text-left p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
              <PlusSquare className="w-5 h-5" />
            </div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              Create New Chart
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Start fresh in the spreadsheet editor with live chart preview.
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenCSVImport}
            className="group text-left p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
              <Upload className="w-5 h-5" />
            </div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              Import CSV Dataset
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Load a .csv file locally from your computer with instant validation.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              if (projects.length > 0) {
                onOpenProjectsView();
              } else {
                onOpenProjectsView();
              }
            }}
            className="group text-left p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center mb-4">
              <FolderOpen className="w-5 h-5" />
            </div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              Open Saved Project
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-mono tabular-nums">
              {projects.length > 0
                ? `${projects.length} saved ${projects.length === 1 ? 'project' : 'projects'} in browser storage.`
                : 'Browse and restore projects saved to browser storage.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onLoadSample(SAMPLE_DATASETS[0])}
            className="group text-left p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              Explore Sample Dataset
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Jump right into Monthly Sales Performance to test customisation.
            </p>
          </button>
        </div>
      </section>

      {/* Recent Projects */}
      <section aria-labelledby="recent-projects-heading">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2
              id="recent-projects-heading"
              className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50"
            >
              Recent Projects
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Stored privately in your browser&apos;s LocalStorage
            </p>
          </div>
          {projects.length > 0 && (
            <button
              type="button"
              onClick={onOpenProjectsView}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              View all ({projects.length})
            </button>
          )}
        </div>

        {recentProjects.length === 0 ? (
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <EmptyState
              icon={FolderOpen}
              title="No saved projects yet"
              description="Create a chart in the Studio and click Save Project to store your dataset and styling locally for quick access."
              actions={
                <button
                  type="button"
                  onClick={onCreateNew}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                >
                  Create Your First Chart
                </button>
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentProjects.map((project) => (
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
      </section>

      {/* Built-in Sample Datasets */}
      <section aria-labelledby="sample-datasets-heading">
        <div className="mb-4">
          <h2
            id="sample-datasets-heading"
            className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50"
          >
            Built-in Sample Datasets
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Local demonstration datasets ready to open, edit, and customise
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SAMPLE_DATASETS.map((sample) => {
            const Icon = SAMPLE_ICON[sample.recommendedChart];
            const rowCount = sample.dataset.rows.length;
            const colCount = sample.dataset.columns.length;
            return (
              <article
                key={sample.id}
                className="flex flex-col justify-between p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{sample.category}</span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Icon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>{CHART_LABEL[sample.recommendedChart]}</span>
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {sample.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {sample.description}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {rowCount} rows · {colCount} cols
                  </span>
                  <button
                    type="button"
                    onClick={() => onLoadSample(sample)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors whitespace-nowrap"
                  >
                    <span>Load in Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
};
