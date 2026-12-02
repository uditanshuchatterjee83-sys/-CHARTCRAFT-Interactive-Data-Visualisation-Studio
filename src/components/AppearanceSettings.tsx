import React from 'react';
import { COLOR_PALETTES } from '../data/palettes';
import {
  BarOrientation,
  ChartConfig,
  ChartType,
  LineCurveType,
  PieLabelMode,
  ProcessedChartResult,
} from '../types/chart';

interface AppearanceSettingsProps {
  chartType: ChartType;
  config: ChartConfig;
  processedChart: ProcessedChartResult;
  onUpdate: (patch: Partial<ChartConfig>) => void;
}

const BG_PRESETS = [
  { label: 'Pure White', color: '#FFFFFF', text: '#0F172A', axis: '#475569' },
  { label: 'Soft Slate', color: '#F8FAFC', text: '#0F172A', axis: '#475569' },
  { label: 'Warm Paper', color: '#FAF9F6', text: '#1C1917', axis: '#57534E' },
  { label: 'Deep Navy', color: '#0F172A', text: '#F8FAFC', axis: '#CBD5E1' },
];

export const AppearanceSettings: React.FC<AppearanceSettingsProps> = ({
  chartType,
  config,
  processedChart,
  onUpdate,
}) => {
  const handleSelectPalette = (paletteId: string) => {
    onUpdate({
      paletteId,
      seriesColors: {},
      pieSegmentColors: {},
    });
  };

  const handleBackgroundPreset = (preset: (typeof BG_PRESETS)[number]) => {
    onUpdate({
      backgroundColor: preset.color,
      titleColor: preset.text,
      legendTextColor: preset.text,
      axisLabelColor: preset.axis,
    });
  };

  return (
    <div className="space-y-5">
      {/* Colour Palette Picker */}
      <div>
        <span className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-2">
          Colour palette
        </span>
        <div className="grid grid-cols-1 gap-1.5">
          {COLOR_PALETTES.map((palette) => {
            const active = config.paletteId === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                onClick={() => handleSelectPalette(palette.id)}
                className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-left transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <span className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                  {palette.name}
                </span>
                <span className="flex items-center gap-1 shrink-0">
                  {palette.colors.slice(0, 5).map((hex, i) => (
                    <span
                      key={i}
                      className="w-3.5 h-3.5 rounded-xs border border-black/10"
                      style={{ backgroundColor: hex }}
                      aria-hidden="true"
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Individual Series / Segment Colours */}
      {chartType !== 'pie' && processedChart.series.length > 0 && (
        <div className="pt-3.5 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
            {chartType === 'bar' ? 'Bar series colours' : 'Line series colours'}
          </span>
          <div className="space-y-1.5">
            {processedChart.series.map((s) => (
              <div
                key={s.columnId}
                className="flex items-center justify-between gap-2 py-1"
              >
                <span className="text-xs text-slate-600 dark:text-slate-300 truncate">
                  {s.displayLabel}
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={s.color}
                    onChange={(e) =>
                      onUpdate({
                        seriesColors: {
                          ...config.seriesColors,
                          [s.columnId]: e.target.value,
                        },
                      })
                    }
                    aria-label={`Colour for ${s.displayLabel}`}
                    className="w-6 h-5 rounded border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 uppercase w-14">
                    {s.color}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {chartType === 'pie' && processedChart.pieSlices.length > 0 && (
        <div className="pt-3.5 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
            Pie segment colours
          </span>
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {processedChart.pieSlices.map((slice) => (
              <div
                key={slice.rowId}
                className="flex items-center justify-between gap-2 py-1"
              >
                <span className="text-xs text-slate-600 dark:text-slate-300 truncate">
                  {slice.displayLabel}
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={slice.color}
                    onChange={(e) =>
                      onUpdate({
                        pieSegmentColors: {
                          ...config.pieSegmentColors,
                          [slice.rowId]: e.target.value,
                        },
                      })
                    }
                    aria-label={`Colour for slice ${slice.displayLabel}`}
                    className="w-6 h-5 rounded border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 uppercase w-14">
                    {slice.color}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chart Background */}
      <div className="pt-3.5 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="chart-bg-color"
            className="text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            Canvas background
          </label>
          <div className="flex items-center gap-1.5">
            {BG_PRESETS.map((preset) => (
              <button
                key={preset.color}
                type="button"
                title={`Set canvas to ${preset.label}`}
                aria-label={`Set canvas background to ${preset.label}`}
                onClick={() => handleBackgroundPreset(preset)}
                className={`w-5 h-5 rounded-full border transition-transform hover:scale-110 ${
                  config.backgroundColor.toLowerCase() ===
                  preset.color.toLowerCase()
                    ? 'ring-2 ring-blue-600 ring-offset-1 dark:ring-offset-slate-900 border-slate-400'
                    : 'border-slate-300 dark:border-slate-600'
                }`}
                style={{ backgroundColor: preset.color }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950">
          <input
            id="chart-bg-color"
            type="color"
            value={config.backgroundColor}
            onChange={(e) => onUpdate({ backgroundColor: e.target.value })}
            className="w-6 h-5 rounded border-0 bg-transparent cursor-pointer shrink-0"
          />
          <span className="font-mono text-xs text-slate-600 dark:text-slate-300 uppercase">
            {config.backgroundColor}
          </span>
        </div>
      </div>

      {/* Chart-specific geometry controls */}
      <div className="pt-3.5 border-t border-slate-200 dark:border-slate-800 space-y-3.5">
        {chartType === 'bar' && (
          <>
            <div>
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Bar orientation
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {(
                  [
                    { value: 'vertical', label: 'Vertical' },
                    { value: 'horizontal', label: 'Horizontal' },
                  ] as Array<{ value: BarOrientation; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdate({ barOrientation: opt.value })}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                      config.barOrientation === opt.value
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="bar-size-slider"
                  className="text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Bar thickness
                </label>
                <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                  {config.barSize === 0 ? 'Auto' : `${config.barSize}px`}
                </span>
              </div>
              <input
                id="bar-size-slider"
                type="range"
                min={0}
                max={64}
                step={2}
                value={config.barSize}
                onChange={(e) => onUpdate({ barSize: Number(e.target.value) })}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="bar-radius-slider"
                  className="text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Corner radius
                </label>
                <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                  {config.barRadius}px
                </span>
              </div>
              <input
                id="bar-radius-slider"
                type="range"
                min={0}
                max={12}
                step={1}
                value={config.barRadius}
                onChange={(e) => onUpdate({ barRadius: Number(e.target.value) })}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </>
        )}

        {chartType === 'line' && (
          <>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="line-width-slider"
                  className="text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Line thickness
                </label>
                <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                  {config.lineStrokeWidth}px
                </span>
              </div>
              <input
                id="line-width-slider"
                type="range"
                min={1}
                max={6}
                step={0.5}
                value={config.lineStrokeWidth}
                onChange={(e) =>
                  onUpdate({ lineStrokeWidth: Number(e.target.value) })
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Line style
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {(
                  [
                    { value: 'monotone', label: 'Smooth' },
                    { value: 'linear', label: 'Straight' },
                  ] as Array<{ value: LineCurveType; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdate({ lineCurve: opt.value })}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                      config.lineCurve === opt.value
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label
                htmlFor="toggle-data-points"
                className="text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                Show data points
              </label>
              <input
                id="toggle-data-points"
                type="checkbox"
                checked={config.showDataPoints}
                onChange={(e) => onUpdate({ showDataPoints: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
              />
            </div>
          </>
        )}

        {chartType === 'pie' && (
          <>
            <div>
              <label
                htmlFor="pie-label-mode"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Segment labels
              </label>
              <select
                id="pie-label-mode"
                value={config.pieLabelMode}
                onChange={(e) =>
                  onUpdate({ pieLabelMode: e.target.value as PieLabelMode })
                }
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="value">Raw Values</option>
                <option value="both">Values &amp; Percentages</option>
                <option value="none">Hidden</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="pie-inner-radius"
                  className="text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Inner cutout (Donut)
                </label>
                <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                  {config.pieInnerRadius}%
                </span>
              </div>
              <input
                id="pie-inner-radius"
                type="range"
                min={0}
                max={55}
                step={5}
                value={config.pieInnerRadius}
                onChange={(e) =>
                  onUpdate({ pieInnerRadius: Number(e.target.value) })
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </>
        )}

        {/* Shared Interactive Options */}
        <div className="flex items-center justify-between">
          <label
            htmlFor="toggle-tooltip"
            className="text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            Interactive tooltips
          </label>
          <input
            id="toggle-tooltip"
            type="checkbox"
            checked={config.showTooltip}
            onChange={(e) => onUpdate({ showTooltip: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
          />
        </div>

        {chartType !== 'pie' && (
          <div className="flex items-center justify-between">
            <label
              htmlFor="toggle-data-labels"
              className="text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Show value labels
            </label>
            <input
              id="toggle-data-labels"
              type="checkbox"
              checked={config.showDataLabels}
              onChange={(e) => onUpdate({ showDataLabels: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
            />
          </div>
        )}
      </div>
    </div>
  );
};
