import React, { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  ChartConfig,
  ChartType,
  ProcessedChartResult,
} from '../types/chart';
import { Dataset } from '../types/dataset';
import { AppearanceSettings } from './AppearanceSettings';
import { AxisSettings } from './AxisSettings';
import { LegendSettings } from './LegendSettings';
import { TitleSettings } from './TitleSettings';

type CustomizerTab = 'style' | 'title' | 'axes' | 'legend' | 'data';

interface ChartCustomizerProps {
  chartType: ChartType;
  dataset: Dataset;
  config: ChartConfig;
  processedChart: ProcessedChartResult;
  onUpdateConfig: (patch: Partial<ChartConfig>) => void;
  onRequestResetSettings: () => void;
}

export const ChartCustomizer: React.FC<ChartCustomizerProps> = ({
  chartType,
  dataset,
  config,
  processedChart,
  onUpdateConfig,
  onRequestResetSettings,
}) => {
  const [activeTab, setActiveTab] = useState<CustomizerTab>('style');

  // Automatically leave the Axes tab if user switches to Pie chart
  useEffect(() => {
    if (chartType === 'pie' && activeTab === 'axes') {
      setActiveTab('style');
    }
  }, [chartType, activeTab]);

  const tabs: Array<{ id: CustomizerTab; label: string }> = [
    { id: 'style', label: 'Style' },
    { id: 'title', label: 'Title' },
    ...(chartType !== 'pie' ? [{ id: 'axes' as const, label: 'Axes' }] : []),
    { id: 'legend', label: 'Legend' },
    { id: 'data', label: 'Fields' },
  ];

  const numericColumns = dataset.columns.filter((c) => c.type === 'number');

  const toggleSeriesColumn = (colId: string) => {
    const exists = config.seriesColumnIds.includes(colId);
    if (exists && config.seriesColumnIds.length === 1) {
      // Prevent unchecking the very last series silently
      return;
    }
    const next = exists
      ? config.seriesColumnIds.filter((id) => id !== colId)
      : [...config.seriesColumnIds, colId];
    onUpdateConfig({ seriesColumnIds: next });
  };

  return (
    <section
      aria-label="Chart customisation"
      className="flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden h-full"
    >
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
            Customise Chart
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Live sync · updates instantly
          </p>
        </div>

        <button
          type="button"
          onClick={onRequestResetSettings}
          title="Reset chart styling to defaults"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Tab Bar */}
      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
        <div
          role="tablist"
          aria-label="Customisation sections"
          className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/60 dark:bg-slate-800"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-1.5 px-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'style' && (
          <AppearanceSettings
            chartType={chartType}
            config={config}
            processedChart={processedChart}
            onUpdate={onUpdateConfig}
          />
        )}

        {activeTab === 'title' && (
          <TitleSettings config={config} onUpdate={onUpdateConfig} />
        )}

        {activeTab === 'axes' && chartType !== 'pie' && (
          <AxisSettings config={config} onUpdate={onUpdateConfig} />
        )}

        {activeTab === 'legend' && (
          <LegendSettings
            chartType={chartType}
            config={config}
            processedChart={processedChart}
            onUpdate={onUpdateConfig}
          />
        )}

        {activeTab === 'data' && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="category-col-select"
                className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Category / Label column
              </label>
              <select
                id="category-col-select"
                value={config.categoryColumnId}
                onChange={(e) => {
                  const col = dataset.columns.find((c) => c.id === e.target.value);
                  onUpdateConfig({
                    categoryColumnId: e.target.value,
                    xAxisTitle: col?.name ?? config.xAxisTitle,
                  });
                }}
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {dataset.columns.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name} ({col.type === 'number' ? 'Number' : 'Text'})
                  </option>
                ))}
              </select>
            </div>

            {chartType === 'pie' ? (
              <div>
                <label
                  htmlFor="pie-value-col-select"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Pie value column
                </label>
                {numericColumns.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No numerical columns found. Set a column type to Number (#) in the Data Editor.
                  </p>
                ) : (
                  <select
                    id="pie-value-col-select"
                    value={config.pieValueColumnId}
                    onChange={(e) =>
                      onUpdateConfig({ pieValueColumnId: e.target.value })
                    }
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {numericColumns.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ) : (
              <div>
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-2">
                  Active numerical series
                </span>
                {numericColumns.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No numerical columns available. Add a numerical column in the Data Editor.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {numericColumns.map((col) => {
                      const checked = config.seriesColumnIds.includes(col.id);
                      const disabled =
                        checked && config.seriesColumnIds.length === 1;
                      return (
                        <label
                          key={col.id}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                        >
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                            {col.name}
                          </span>
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={disabled}
                            onChange={() => toggleSeriesColumn(col.id)}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 disabled:opacity-50"
                          />
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
