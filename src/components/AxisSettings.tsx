import React from 'react';
import { ChartConfig } from '../types/chart';

interface AxisSettingsProps {
  config: ChartConfig;
  onUpdate: (patch: Partial<ChartConfig>) => void;
}

export const AxisSettings: React.FC<AxisSettingsProps> = ({
  config,
  onUpdate,
}) => {
  return (
    <div className="space-y-4">
      {/* X Axis */}
      <div className="space-y-2.5 pb-3.5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <label
            htmlFor="toggle-x-axis"
            className="text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            Show X-axis
          </label>
          <input
            id="toggle-x-axis"
            type="checkbox"
            checked={config.showXAxis}
            onChange={(e) => onUpdate({ showXAxis: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
          />
        </div>

        {config.showXAxis && (
          <div>
            <label
              htmlFor="x-axis-title-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
            >
              X-axis title
            </label>
            <input
              id="x-axis-title-input"
              type="text"
              value={config.xAxisTitle}
              onChange={(e) => onUpdate({ xAxisTitle: e.target.value })}
              placeholder="e.g., Month"
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        )}
      </div>

      {/* Y Axis */}
      <div className="space-y-2.5 pb-3.5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <label
            htmlFor="toggle-y-axis"
            className="text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            Show Y-axis
          </label>
          <input
            id="toggle-y-axis"
            type="checkbox"
            checked={config.showYAxis}
            onChange={(e) => onUpdate({ showYAxis: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
          />
        </div>

        {config.showYAxis && (
          <div>
            <label
              htmlFor="y-axis-title-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
            >
              Y-axis title
            </label>
            <input
              id="y-axis-title-input"
              type="text"
              value={config.yAxisTitle}
              onChange={(e) => onUpdate({ yAxisTitle: e.target.value })}
              placeholder="e.g., Revenue ($k)"
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        )}
      </div>

      {/* Grid lines */}
      <div className="flex items-center justify-between">
        <label
          htmlFor="toggle-grid-lines"
          className="text-xs font-medium text-slate-700 dark:text-slate-200"
        >
          Show grid lines
        </label>
        <input
          id="toggle-grid-lines"
          type="checkbox"
          checked={config.showGrid}
          onChange={(e) => onUpdate({ showGrid: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
        />
      </div>

      {/* Axis font size & color */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="axis-font-size"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Axis font size
          </label>
          <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
            {config.axisFontSize}px
          </span>
        </div>
        <input
          id="axis-font-size"
          type="range"
          min={10}
          max={16}
          step={1}
          value={config.axisFontSize}
          onChange={(e) => onUpdate({ axisFontSize: Number(e.target.value) })}
          className="w-full accent-blue-600 cursor-pointer"
        />
      </div>

      <div>
        <label
          htmlFor="axis-label-color"
          className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
        >
          Axis label colour
        </label>
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950">
          <input
            id="axis-label-color"
            type="color"
            value={config.axisLabelColor}
            onChange={(e) => onUpdate({ axisLabelColor: e.target.value })}
            className="w-6 h-5 rounded border-0 bg-transparent cursor-pointer shrink-0"
          />
          <span className="font-mono text-xs text-slate-600 dark:text-slate-300 uppercase">
            {config.axisLabelColor}
          </span>
        </div>
      </div>
    </div>
  );
};
