import React from 'react';
import { AlertCircle, Hash, Trash2, Type } from 'lucide-react';
import {
  ColumnType,
  Dataset,
  DatasetValidationResult,
} from '../types/dataset';
import { getCellIssueKey } from '../utils/dataValidation';

interface DataTableProps {
  dataset: Dataset;
  validation: DatasetValidationResult;
  onUpdateCell: (rowId: string, columnId: string, value: string) => void;
  onRenameColumn: (columnId: string, name: string) => void;
  onSetColumnType: (columnId: string, type: ColumnType) => void;
  onDeleteColumn: (columnId: string) => void;
  onDeleteRow: (rowId: string) => void;
  onAddRow: () => void;
}

export const DataTable: React.FC<DataTableProps> = ({
  dataset,
  validation,
  onUpdateCell,
  onRenameColumn,
  onSetColumnType,
  onDeleteColumn,
  onDeleteRow,
  onAddRow,
}) => {
  if (dataset.columns.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
        No columns in this dataset. Click &ldquo;Add Column&rdquo; to begin.
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto border-y border-slate-200 dark:border-slate-800">
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
            <th
              scope="col"
              className="w-9 px-2 py-2 text-center font-mono tabular-nums text-[11px] font-medium text-slate-400 dark:text-slate-500 border-r border-slate-200 dark:border-slate-800 select-none"
            >
              #
            </th>
            {dataset.columns.map((col) => (
              <th
                key={col.id}
                scope="col"
                className="min-w-[118px] px-1.5 py-1.5 border-r border-slate-200 dark:border-slate-800 align-top"
              >
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={col.name}
                    onChange={(e) => onRenameColumn(col.id, e.target.value)}
                    aria-label={`Column header ${col.name}`}
                    placeholder="Column"
                    className="w-full min-w-0 bg-transparent px-1 py-0.5 text-xs font-semibold text-slate-800 dark:text-slate-100 rounded focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:ring-1 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onSetColumnType(
                        col.id,
                        col.type === 'number' ? 'category' : 'number'
                      )
                    }
                    title={
                      col.type === 'number'
                        ? 'Numerical column (click to switch to Text/Category)'
                        : 'Category/Text column (click to switch to Numerical)'
                    }
                    aria-label={`Toggle column ${col.name} data type, currently ${col.type}`}
                    className={`p-1 rounded transition-colors shrink-0 ${
                      col.type === 'number'
                        ? 'text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60'
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                    }`}
                  >
                    {col.type === 'number' ? (
                      <Hash className="w-3.5 h-3.5" />
                    ) : (
                      <Type className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {dataset.columns.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteColumn(col.id)}
                      title={`Delete column "${col.name}"`}
                      aria-label={`Delete column ${col.name}`}
                      className="p-1 rounded text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </th>
            ))}
            <th
              scope="col"
              className="w-9 px-1 py-2 text-center text-[11px] text-slate-400 dark:text-slate-500"
              aria-label="Row actions"
            />
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80 bg-white dark:bg-slate-950">
          {dataset.rows.length === 0 ? (
            <tr>
              <td
                colSpan={dataset.columns.length + 2}
                className="px-4 py-8 text-center text-slate-500 dark:text-slate-400"
              >
                <p className="text-xs">No data rows yet.</p>
                <button
                  type="button"
                  onClick={onAddRow}
                  className="mt-2.5 px-3 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-md border border-blue-200 dark:border-blue-900 transition-colors"
                >
                  Add First Row
                </button>
              </td>
            </tr>
          ) : (
            dataset.rows.map((row, rowIndex) => (
              <tr
                key={row.id}
                className="group hover:bg-slate-50/90 dark:hover:bg-slate-900/50 transition-colors"
              >
                <td className="px-2 py-1 text-center font-mono tabular-nums text-[11px] text-slate-400 dark:text-slate-500 border-r border-slate-200 dark:border-slate-800 select-none">
                  {rowIndex + 1}
                </td>
                {dataset.columns.map((col) => {
                  const val = row.values[col.id] ?? '';
                  const issue =
                    validation.cellIssueMap[getCellIssueKey(row.id, col.id)];
                  const isError = issue?.severity === 'error';
                  const isWarning = issue?.severity === 'warning';
                  const isNumeric = col.type === 'number';

                  return (
                    <td
                      key={col.id}
                      className={`p-0 border-r border-slate-200 dark:border-slate-800 relative ${
                        isError
                          ? 'bg-red-50/80 dark:bg-red-950/35'
                          : isWarning
                            ? 'bg-amber-50/60 dark:bg-amber-950/25'
                            : ''
                      }`}
                    >
                      <div className="flex items-center">
                        <input
                          type="text"
                          inputMode={isNumeric ? 'decimal' : 'text'}
                          value={val}
                          onChange={(e) =>
                            onUpdateCell(row.id, col.id, e.target.value)
                          }
                          title={issue?.message}
                          placeholder={isNumeric ? '—' : 'Label'}
                          aria-label={`Row ${rowIndex + 1}, ${col.name}`}
                          aria-invalid={isError || undefined}
                          className={`w-full px-2.5 py-2 text-xs bg-transparent focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-inset ${
                            isError
                              ? 'text-red-700 dark:text-red-300 focus:ring-red-500'
                              : 'text-slate-800 dark:text-slate-100 focus:ring-blue-600'
                          } ${
                            isNumeric
                              ? 'text-right font-mono tabular-nums'
                              : 'text-left'
                          } placeholder:text-slate-300 dark:placeholder:text-slate-600`}
                        />
                        {isError && (
                          <span
                            title={issue.message}
                            className="pr-1.5 text-red-500 dark:text-red-400 shrink-0"
                            aria-hidden="true"
                          >
                            <AlertCircle className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
                <td className="px-1 py-1 text-center">
                  <button
                    type="button"
                    onClick={() => onDeleteRow(row.id)}
                    title={`Delete row ${rowIndex + 1}`}
                    aria-label={`Delete row ${rowIndex + 1}`}
                    className="p-1 rounded text-slate-300 dark:text-slate-600 group-hover:text-slate-500 dark:group-hover:text-slate-400 hover:!text-red-600 dark:hover:!text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
