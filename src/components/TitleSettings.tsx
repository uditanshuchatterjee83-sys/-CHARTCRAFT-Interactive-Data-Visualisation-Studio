import React from 'react';
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';
import { ChartConfig, FontWeightOption, TitleAlign } from '../types/chart';

interface TitleSettingsProps {
  config: ChartConfig;
  onUpdate: (patch: Partial<ChartConfig>) => void;
}

export const TitleSettings: React.FC<TitleSettingsProps> = ({
  config,
  onUpdate,
}) => {
  const alignments: Array<{ value: TitleAlign; label: string; icon: React.ReactNode }> = [
    { value: 'left', label: 'Left', icon: <AlignLeft className="w-3.5 h-3.5" /> },
    { value: 'center', label: 'Center', icon: <AlignCenter className="w-3.5 h-3.5" /> },
    { value: 'right', label: 'Right', icon: <AlignRight className="w-3.5 h-3.5" /> },
  ];

  const weights: Array<{ value: FontWeightOption; label: string }> = [
    { value: '400', label: 'Regular' },
    { value: '500', label: 'Medium' },
    { value: '600', label: 'Semibold' },
    { value: '700', label: 'Bold' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label
          htmlFor="toggle-show-title"
          className="text-xs font-medium text-slate-700 dark:text-slate-200"
        >
          Show chart title
        </label>
        <input
          id="toggle-show-title"
          type="checkbox"
          checked={config.showTitle}
          onChange={(e) => onUpdate({ showTitle: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
        />
      </div>

      {config.showTitle && (
        <>
          <div>
            <label
              htmlFor="chart-title-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Title text
            </label>
            <input
              id="chart-title-input"
              type="text"
              value={config.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              placeholder="Enter chart title..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="title-size-slider"
                className="text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Font size
              </label>
              <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                {config.titleFontSize}px
              </span>
            </div>
            <input
              id="title-size-slider"
              type="range"
              min={14}
              max={32}
              step={1}
              value={config.titleFontSize}
              onChange={(e) =>
                onUpdate({ titleFontSize: Number(e.target.value) })
              }
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Alignment
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {alignments.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  onClick={() => onUpdate({ titleAlign: a.value })}
                  aria-label={`Align title ${a.label}`}
                  className={`flex items-center justify-center gap-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    config.titleAlign === a.value
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {a.icon}
                  <span>{a.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="title-weight-select"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Font weight
              </label>
              <select
                id="title-weight-select"
                value={config.titleFontWeight}
                onChange={(e) =>
                  onUpdate({
                    titleFontWeight: e.target.value as FontWeightOption,
                  })
                }
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {weights.map((w) => (
                  <option key={w.value} value={w.value}>
                    {w.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="title-color-picker"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Title colour
              </label>
              <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950">
                <input
                  id="title-color-picker"
                  type="color"
                  value={config.titleColor}
                  onChange={(e) => onUpdate({ titleColor: e.target.value })}
                  className="w-6 h-5 rounded border-0 bg-transparent cursor-pointer shrink-0"
                />
                <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 uppercase truncate">
                  {config.titleColor}
                </span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
