import React from 'react';
import { BarChart3, LineChart as LineChartIcon, PieChart as PieChartIcon } from 'lucide-react';
import { ChartType } from '../types/chart';

interface ChartSelectorProps {
  selectedType: ChartType;
  onSelectType: (type: ChartType) => void;
}

const CHART_OPTIONS: Array<{
  type: ChartType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { type: 'bar', label: 'Bar Chart', icon: BarChart3 },
  { type: 'line', label: 'Line Chart', icon: LineChartIcon },
  { type: 'pie', label: 'Pie Chart', icon: PieChartIcon },
];

export const ChartSelector: React.FC<ChartSelectorProps> = ({
  selectedType,
  onSelectType,
}) => {
  return (
    <div
      role="group"
      aria-label="Chart type selector"
      className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700"
    >
      {CHART_OPTIONS.map(({ type, label, icon: Icon }) => {
        const active = selectedType === type;
        return (
          <button
            key={type}
            type="button"
            onClick={() => onSelectType(type)}
            aria-pressed={active}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 ${
              active
                ? 'bg-white dark:bg-slate-950 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
};
