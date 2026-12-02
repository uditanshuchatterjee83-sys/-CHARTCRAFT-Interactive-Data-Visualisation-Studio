import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Download,
  FileSpreadsheet,
  HardDrive,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { downloadSampleCsv } from '../utils/csvParser';

interface DocumentationViewProps {
  onOpenStudio: () => void;
}

export const DocumentationView: React.FC<DocumentationViewProps> = ({
  onOpenStudio,
}) => {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Documentation &amp; Guide
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Enter Data. Create Charts. Discover Insights.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenStudio}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <span>Go to Studio</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Sections */}
      <div className="space-y-6">
        <section className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              01. Entering Data &amp; CSV Importing
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Edit any cell directly in the Data Editor spreadsheet, add or remove rows and columns dynamically, and click the column type toggle (<strong>#</strong> for Number, <strong>T</strong> for Text/Category) to define how each column is plotted.
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            CHARTCRAFT distinguishes between empty cells and zero: blank cells are treated as missing values rather than plotted as misleading zeros. Non-numeric text inside numerical columns is flagged immediately so charts remain accurate.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={downloadSampleCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Sample CSV Template</span>
            </button>
          </div>
        </section>

        <section className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              02. Chart Types &amp; Data Requirements
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Bar Chart
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Requires one category column and one or more numerical series. Supports vertical and horizontal orientations, custom bar thickness, and multi-series comparisons.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Line Chart
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Requires a category or time column and at least one numerical series. Missing points leave honest gaps rather than dropping to zero.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Pie Chart
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Requires one category column and one numerical column containing non-negative values with a positive total greater than zero.
              </p>
            </div>
          </div>
        </section>

        <section className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              03. Live Customisation &amp; High-Resolution Export
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Use the right-hand Customise Chart panel to adjust palettes, individual series or segment colours, canvas backgrounds, chart titles, axis visibility, grid lines, and legend positioning. Every adjustment updates the preview immediately.
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            When ready, click <strong>PNG</strong> or <strong>JPEG</strong> in the preview toolbar to download a clean, 2x high-DPI image containing only your chart, title, and legend — free of editor controls or navigation bars.
          </p>
        </section>

        <section className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              04. Privacy &amp; Local Browser Storage
            </h2>
          </div>
          <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <HardDrive className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
            <p>
              CHARTCRAFT runs 100% locally in your browser. No CSV files, datasets, or chart settings are ever sent to external servers or cloud databases. Saved projects reside in your browser&apos;s LocalStorage; clearing browser site storage or switching devices will remove access to locally stored projects.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};
