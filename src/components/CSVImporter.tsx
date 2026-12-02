import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { useCSVImport } from '../hooks/useCSVImport';
import { Dataset } from '../types/dataset';
import { downloadSampleCsv, HeaderMode } from '../utils/csvParser';

interface CSVImporterProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: (dataset: Dataset, fileName: string, warnings: string[]) => void;
  onImportError: (error: string) => void;
}

export const CSVImporter: React.FC<CSVImporterProps> = ({
  isOpen,
  onClose,
  onImportSuccess,
  onImportError,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const {
    isParsing,
    headerMode,
    setHeaderMode,
    lastResult,
    lastFileName,
    importFile,
    resetImportState,
  } = useCSVImport({
    onImportSuccess: (dataset, fileName, warnings) => {
      onImportSuccess(dataset, fileName, warnings);
      onClose();
    },
    onImportError,
  });

  useEffect(() => {
    if (isOpen) {
      resetImportState();
    }
  }, [isOpen, resetImportState]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    await importFile(files[0]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const headerOptions: Array<{ value: HeaderMode; label: string }> = [
    { value: 'auto', label: 'Auto-detect' },
    { value: 'yes', label: 'Has headers' },
    { value: 'no', label: 'No headers' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="csv-importer-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="csv-importer-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-50"
              >
                Import CSV Dataset
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Parse local .csv files directly in your browser with automatic column detection.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close CSV importer"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Header detection option */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            First row handling
          </span>
          <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {headerOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setHeaderMode(opt.value)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  headerMode === opt.value
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`mt-4 rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
            isDragging
              ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30'
              : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950/40 hover:border-blue-400 dark:hover:border-blue-600'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv,text/plain"
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
            id="csv-file-input"
          />

          <div className="w-11 h-11 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-3">
            <Upload className="w-5 h-5" />
          </div>

          <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
            {isParsing
              ? `Parsing ${lastFileName ?? 'file'}...`
              : 'Drop your CSV file here, or browse from device'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Supports quoted values, headers or headerless rows, and empty cells (up to 10 MB).
          </p>

          <button
            type="button"
            disabled={isParsing}
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Select CSV File</span>
          </button>
        </div>

        {/* Error feedback */}
        {lastResult && !lastResult.success && lastResult.error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <div>
              <p className="font-semibold">Import failed</p>
              <p className="mt-0.5 leading-relaxed">{lastResult.error}</p>
            </div>
          </div>
        )}

        {lastResult && lastResult.success && (
          <div className="mt-4 flex items-start gap-2.5 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              Imported {lastResult.rowCount} rows and {lastResult.columnCount} columns.
            </p>
          </div>
        )}

        {/* Footer with Sample CSV Download + Privacy */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={downloadSampleCsv}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Sample CSV</span>
          </button>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>100% browser-local processing</span>
          </div>
        </div>
      </div>
    </div>
  );
};
