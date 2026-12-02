import React from 'react';
import { Download, Loader2 } from 'lucide-react';
import { ExportFormat } from '../utils/chartExport';

interface ExportControlsProps {
  disabled: boolean;
  exportingFormat: ExportFormat | null;
  onExport: (format: ExportFormat) => void;
}

export const ExportControls: React.FC<ExportControlsProps> = ({
  disabled,
  exportingFormat,
  onExport,
}) => {
  const isBusy = exportingFormat !== null;

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        disabled={disabled || isBusy}
        onClick={() => onExport('png')}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
      >
        {exportingFormat === 'png' ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Download className="w-3.5 h-3.5" />
        )}
        <span>PNG</span>
      </button>

      <button
        type="button"
        disabled={disabled || isBusy}
        onClick={() => onExport('jpeg')}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
      >
        {exportingFormat === 'jpeg' ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Download className="w-3.5 h-3.5" />
        )}
        <span>JPEG</span>
      </button>
    </div>
  );
};
