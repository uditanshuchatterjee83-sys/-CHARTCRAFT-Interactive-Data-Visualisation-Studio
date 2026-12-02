import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Columns3,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ColumnType,
  Dataset,
  DatasetValidationResult,
} from '../types/dataset';
import { DataTable } from './DataTable';

interface DataEditorProps {
  dataset: Dataset;
  validation: DatasetValidationResult;
  onUpdateCell: (rowId: string, columnId: string, value: string) => void;
  onAddRow: () => void;
  onDeleteRow: (rowId: string) => void;
  onAddColumn: (type?: ColumnType) => void;
  onRenameColumn: (columnId: string, name: string) => void;
  onSetColumnType: (columnId: string, type: ColumnType) => void;
  onDeleteColumn: (columnId: string) => void;
  onRequestClear: () => void;
  onResetSample: () => void;
  onOpenCSVImport: () => void;
}

export const DataEditor: React.FC<DataEditorProps> = ({
  dataset,
  validation,
  onUpdateCell,
  onAddRow,
  onDeleteRow,
  onAddColumn,
  onRenameColumn,
  onSetColumnType,
  onDeleteColumn,
  onRequestClear,
  onResetSample,
  onOpenCSVImport,
}) => {
  const rowCount = dataset.rows.length;
  const colCount = dataset.columns.length;
  const numericColCount = dataset.columns.filter((c) => c.type === 'number').length;

  return (
    <section
      aria-label="Data editor"
      className="flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden h-full"
    >
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
            Data Editor
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {rowCount} {rowCount === 1 ? 'row' : 'rows'} · {colCount}{' '}
            {colCount === 1 ? 'col' : 'cols'} · {numericColCount} numeric
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCSVImport}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors whitespace-nowrap shrink-0"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Import CSV</span>
        </button>
      </div>

      {/* Quick Action Bar */}
      <div className="px-3 py-2 bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onAddRow}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Row</span>
        </button>
        <button
          type="button"
          onClick={() => onAddColumn('number')}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
        >
          <Columns3 className="w-3.5 h-3.5" />
          <span>Add Column</span>
        </button>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={onResetSample}
            title="Reset to sample starter dataset"
            aria-label="Reset to sample dataset"
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sample</span>
          </button>
          <button
            type="button"
            onClick={onRequestClear}
            title="Clear dataset rows"
            aria-label="Clear dataset"
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* Validation Diagnostics */}
      {(validation.errors.length > 0 ||
        validation.warnings.length > 0 ||
        validation.largeDatasetWarning) && (
        <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 space-y-1.5 bg-slate-50/50 dark:bg-slate-950/40">
          {validation.errors.length > 0 && (
            <div className="flex items-start gap-2 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
              <div className="min-w-0">
                <p className="font-semibold">
                  {validation.errors.length} validation{' '}
                  {validation.errors.length === 1 ? 'error' : 'errors'}
                </p>
                <p className="text-[11px] opacity-90 leading-snug mt-0.5">
                  {validation.errors[0].message}
                  {validation.errors.length > 1
                    ? ` (+${validation.errors.length - 1} more)`
                    : ''}
                </p>
              </div>
            </div>
          )}

          {validation.errors.length === 0 && validation.warnings.length > 0 && (
            <div className="flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div className="min-w-0">
                <p className="font-medium leading-snug">
                  {validation.missingValueCount > 0 &&
                    `${validation.missingValueCount} empty ${
                      validation.missingValueCount === 1 ? 'cell' : 'cells'
                    } treated as missing (not zero). `}
                  {validation.duplicateCategories.length > 0 &&
                    `Duplicate categories detected (${validation.duplicateCategories
                      .slice(0, 2)
                      .join(', ')}).`}
                  {validation.missingValueCount === 0 &&
                    validation.duplicateCategories.length === 0 &&
                    validation.warnings[0].message}
                </p>
              </div>
            </div>
          )}

          {validation.largeDatasetWarning && (
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {validation.largeDatasetWarning}
            </p>
          )}
        </div>
      )}

      {/* Spreadsheet Table */}
      <div className="flex-1 overflow-y-auto min-h-[260px] max-h-[540px] lg:max-h-none">
        <DataTable
          dataset={dataset}
          validation={validation}
          onUpdateCell={onUpdateCell}
          onRenameColumn={onRenameColumn}
          onSetColumnType={onSetColumnType}
          onDeleteColumn={onDeleteColumn}
          onDeleteRow={onDeleteRow}
          onAddRow={onAddRow}
        />
      </div>

      {/* Subtle Helper Footer */}
      <div className="px-3.5 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
        <span>Click # / T in column header to toggle Number vs Text</span>
      </div>
    </section>
  );
};
