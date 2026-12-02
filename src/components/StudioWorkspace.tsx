import React, { useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  SlidersHorizontal,
  Table2,
} from 'lucide-react';
import {
  SAMPLE_DATASETS,
  SampleDatasetDefinition,
} from '../data/sampleDatasets';
import {
  ChartConfig,
  ChartType,
  ProcessedChartResult,
} from '../types/chart';
import {
  ColumnType,
  Dataset,
  DatasetValidationResult,
} from '../types/dataset';
import { ExportFormat } from '../utils/chartExport';
import { ChartCustomizer } from './ChartCustomizer';
import { ChartPreview } from './ChartPreview';
import { ChartSelector } from './ChartSelector';
import { DataEditor } from './DataEditor';

type MobilePanel = 'preview' | 'data' | 'customize';

interface StudioWorkspaceProps {
  projectName: string;
  onChangeProjectName: (name: string) => void;
  dataset: Dataset;
  chartType: ChartType;
  chartConfig: ChartConfig;
  validation: DatasetValidationResult;
  processedChart: ProcessedChartResult;
  onSelectChartType: (type: ChartType) => void;
  onUpdateConfig: (patch: Partial<ChartConfig>) => void;
  onUpdateCell: (rowId: string, columnId: string, value: string) => void;
  onAddRow: () => void;
  onDeleteRow: (rowId: string) => void;
  onAddColumn: (type?: ColumnType) => void;
  onRenameColumn: (columnId: string, name: string) => void;
  onSetColumnType: (columnId: string, type: ColumnType) => void;
  onDeleteColumn: (columnId: string) => void;
  onRequestClearDataset: () => void;
  onResetSampleDataset: () => void;
  onLoadSampleDataset: (sample: SampleDatasetDefinition) => void;
  onOpenCSVImport: () => void;
  onRequestResetSettings: () => void;
  onExportSuccess: (format: ExportFormat) => void;
  onExportError: (message: string) => void;
}

export const StudioWorkspace: React.FC<StudioWorkspaceProps> = ({
  projectName,
  onChangeProjectName,
  dataset,
  chartType,
  chartConfig,
  validation,
  processedChart,
  onSelectChartType,
  onUpdateConfig,
  onUpdateCell,
  onAddRow,
  onDeleteRow,
  onAddColumn,
  onRenameColumn,
  onSetColumnType,
  onDeleteColumn,
  onRequestClearDataset,
  onResetSampleDataset,
  onLoadSampleDataset,
  onOpenCSVImport,
  onRequestResetSettings,
  onExportSuccess,
  onExportError,
}) => {
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>('preview');
  const [sampleMenuOpen, setSampleMenuOpen] = useState(false);

  return (
    <main className="max-w-[1600px] mx-auto px-3 sm:px-5 py-4 space-y-4">
      {/* Compact Workspace Sub-bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {/* Editable Project Name */}
        <div className="flex items-center gap-2 min-w-0 flex-1 max-w-xs">
          <label htmlFor="workspace-project-name" className="sr-only">
            Project name
          </label>
          <input
            id="workspace-project-name"
            type="text"
            value={projectName}
            onChange={(e) => onChangeProjectName(e.target.value)}
            placeholder="Untitled Visualisation"
            className="w-full min-w-0 px-2 py-1 font-display text-sm font-semibold text-slate-900 dark:text-slate-50 bg-transparent rounded-md hover:bg-slate-100/80 dark:hover:bg-slate-800/70 focus:bg-slate-50 dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-600 truncate"
          />
        </div>

        {/* Chart Selector Toolbar */}
        <ChartSelector
          selectedType={chartType}
          onSelectType={onSelectChartType}
        />

        {/* Sample Dataset Quick Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setSampleMenuOpen((v) => !v)}
            aria-expanded={sampleMenuOpen}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <span>Load Sample</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {sampleMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setSampleMenuOpen(false)}
                aria-hidden="true"
              />
              <div
                role="menu"
                className="absolute right-0 mt-1.5 w-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg py-1.5 z-30"
              >
                <p className="px-3 py-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  Built-in Sample Datasets
                </p>
                {SAMPLE_DATASETS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onLoadSampleDataset(sample);
                      setSampleMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors"
                  >
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-100">
                      {sample.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {sample.dataset.rows.length} rows · {sample.recommendedChart} chart
                    </p>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Responsive Mobile/Tablet Panel Switcher (visible below xl) */}
      <div
        role="tablist"
        aria-label="Workspace panels"
        className="xl:hidden grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
      >
        {(
          [
            { id: 'data', label: 'Data Editor', icon: Table2 },
            { id: 'preview', label: 'Chart Preview', icon: BarChart3 },
            { id: 'customize', label: 'Customise', icon: SlidersHorizontal },
          ] as Array<{
            id: MobilePanel;
            label: string;
            icon: React.ComponentType<{ className?: string }>;
          }>
        ).map(({ id, label, icon: Icon }) => {
          const active = mobilePanel === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMobilePanel(id)}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-slate-950 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Three-Column Workspace on Desktop (xl+), Tabbed / Adaptive on Tablet & Mobile */}
      <div className="grid grid-cols-1 xl:grid-cols-[360px_minmax(0,1fr)_316px] gap-4 xl:h-[calc(100vh-154px)] xl:min-h-[620px]">
        {/* Left: Data Editor Panel */}
        <div
          className={`${
            mobilePanel === 'data' ? 'block' : 'hidden'
          } xl:block h-full min-h-0`}
        >
          <DataEditor
            dataset={dataset}
            validation={validation}
            onUpdateCell={onUpdateCell}
            onAddRow={onAddRow}
            onDeleteRow={onDeleteRow}
            onAddColumn={onAddColumn}
            onRenameColumn={onRenameColumn}
            onSetColumnType={onSetColumnType}
            onDeleteColumn={onDeleteColumn}
            onRequestClear={onRequestClearDataset}
            onResetSample={onResetSampleDataset}
            onOpenCSVImport={onOpenCSVImport}
          />
        </div>

        {/* Center: Live Chart Preview Area */}
        <div
          className={`${
            mobilePanel === 'preview' ? 'block' : 'hidden'
          } xl:block h-full min-h-0`}
        >
          <ChartPreview
            projectName={projectName}
            chartType={chartType}
            config={chartConfig}
            validation={validation}
            processedChart={processedChart}
            onAddRow={() => {
              onAddRow();
              setMobilePanel('data');
            }}
            onOpenCSVImport={onOpenCSVImport}
            onRequestResetSettings={onRequestResetSettings}
            onExportSuccess={onExportSuccess}
            onExportError={onExportError}
          />
        </div>

        {/* Right: Chart Customisation Panel */}
        <div
          className={`${
            mobilePanel === 'customize' ? 'block' : 'hidden'
          } xl:block h-full min-h-0`}
        >
          <ChartCustomizer
            chartType={chartType}
            dataset={dataset}
            config={chartConfig}
            processedChart={processedChart}
            onUpdateConfig={onUpdateConfig}
            onRequestResetSettings={onRequestResetSettings}
          />
        </div>
      </div>
    </main>
  );
};
