import React from 'react';
import {
  ChartConfig,
  ChartType,
  LegendPosition,
  ProcessedChartResult,
} from '../types/chart';

interface LegendSettingsProps {
  chartType: ChartType;
  config: ChartConfig;
  processedChart: ProcessedChartResult;
  onUpdate: (patch: Partial<ChartConfig>) => void;
}

export const LegendSettings: React.FC<LegendSettingsProps> = ({
  chartType,
  config,
  processedChart,
  onUpdate,
}) => {
  const positions: Array<{ value: LegendPosition; label: string }> = [
    { value: 'top', label: 'Top' },
    { value: 'bottom', label: 'Bottom' },
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
  ];

  const editableEntries =
    chartType === 'pie'
      ? processedChart.pieSlices.map((s) => ({
          id: s.rowId,
          defaultName: s.name,
          color: s.color,
        }))
      : processedChart.series.map((s) => ({
          id: s.columnId,
          defaultName: s.name,
          color: s.color,
        }));

  const handleLabelChange = (id: string, value: string) => {
    onUpdate({
      legendLabelOverrides: {
        ...config.legendLabelOverrides,
        [id]: value,
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label
          htmlFor="toggle-show-legend"
          className="text-xs font-medium text-slate-700 dark:text-slate-200"
        >
          Show legend
        </label>
        <input
          id="toggle-show-legend"
          type="checkbox"
          checked={config.showLegend}
          onChange={(e) => onUpdate({ showLegend: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
        />
      </div>

      {config.showLegend && (
        <>
          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Legend position
            </span>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {positions.map((pos) => (
                <button
                  key={pos.value}
                  type="button"
                  onClick={() => onUpdate({ legendPosition: pos.value })}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    config.legendPosition === pos.value
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {pos.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="legend-size-slider"
                  className="text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Font size
                </label>
                <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                  {config.legendFontSize}px
                </span>
              </div>
              <input
                id="legend-size-slider"
                type="range"
                min={10}
                max={16}
                step={1}
                value={config.legendFontSize}
                onChange={(e) =>
                  onUpdate({ legendFontSize: Number(e.target.value) })
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <label
                htmlFor="legend-text-color"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Text colour
              </label>
              <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950">
                <input
                  id="legend-text-color"
                  type="color"
                  value={config.legendTextColor}
                  onChange={(e) =>
                    onUpdate({ legendTextColor: e.target.value })
                  }
                  className="w-6 h-5 rounded border-0 bg-transparent cursor-pointer shrink-0"
                />
                <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 uppercase truncate">
                  {config.legendTextColor}
                </span>
              </div>
            </div>
          </div>

          {editableEntries.length > 0 && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Custom legend labels
              </p>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {editableEntries.map((entry) => (
                  <div key={entry.id} className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-xs shrink-0"
                      style={{ backgroundColor: entry.color }}
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={config.legendLabelOverrides[entry.id] ?? ''}
                      onChange={(e) =>
                        handleLabelChange(entry.id, e.target.value)
                      }
                      placeholder={entry.defaultName}
                      aria-label={`Custom legend label for ${entry.defaultName}`}
                      className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
