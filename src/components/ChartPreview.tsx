import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { BarChartView } from '../charts/BarChartView';
import { ChartLegend, LegendItemEntry } from '../charts/ChartLegend';
import { LineChartView } from '../charts/LineChartView';
import { PieChartView } from '../charts/PieChartView';
import {
  ChartConfig,
  ChartType,
  ProcessedChartResult,
} from '../types/chart';
import { DatasetValidationResult } from '../types/dataset';
import { exportChartElement, ExportFormat } from '../utils/chartExport';
import { EmptyState } from './EmptyState';
import { ExportControls } from './ExportControls';

interface ChartPreviewProps {
  projectName: string;
  chartType: ChartType;
  config: ChartConfig;
  validation: DatasetValidationResult;
  processedChart: ProcessedChartResult;
  onLoadStarterSample: () => void;
  onOpenCSVImport: () => void;
  onRequestResetSettings: () => void;
  onExportSuccess: (format: ExportFormat) => void;
  onExportError: (message: string) => void;
}

const CHART_TYPE_LABELS: Record<ChartType, string> = {
  bar: 'Bar Chart',
  line: 'Line Chart',
  pie: 'Pie Chart',
};

export const ChartPreview: React.FC<ChartPreviewProps> = ({
  projectName,
  chartType,
  config,
  validation,
  processedChart,
  onLoadStarterSample,
  onOpenCSVImport,
  onRequestResetSettings,
  onExportSuccess,
  onExportError,
}) => {
  const chartExportRef = useRef<HTMLDivElement | null>(null);
  const fullscreenExportRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isFullscreen]);

  const legendItems: LegendItemEntry[] = useMemo(() => {
    if (chartType === 'pie') {
      return processedChart.pieSlices.map((slice) => ({
        id: slice.rowId,
        label: slice.displayLabel,
        color: slice.color,
        meta: `${slice.percentage.toFixed(1)}%`,
      }));
    }
    return processedChart.series.map((s) => ({
      id: s.columnId,
      label: s.displayLabel,
      color: s.color,
    }));
  }, [chartType, processedChart.pieSlices, processedChart.series]);

  const handleExport = async (format: ExportFormat) => {
    const targetNode = isFullscreen
      ? fullscreenExportRef.current
      : chartExportRef.current;

    if (!targetNode || !processedChart.canRender) {
      onExportError('Generate a valid chart before exporting an image.');
      return;
    }

    setExportingFormat(format);
    try {
      const fileNameBase =
        (config.showTitle && config.title.trim()) ||
        projectName ||
        `chartcraft-${chartType}`;
      await exportChartElement(
        targetNode,
        format,
        fileNameBase,
        config.backgroundColor
      );
      onExportSuccess(format);
    } catch {
      onExportError(
        `Could not export ${format.toUpperCase()} image. Try again or switch canvas background.`
      );
    } finally {
      setExportingFormat(null);
    }
  };

  const renderChartCanvas = (
    refObj: React.RefObject<HTMLDivElement | null>,
    chartHeight: number
  ) => {
    const isHorizontalLegend =
      config.legendPosition === 'left' || config.legendPosition === 'right';

    const titleAlignClass =
      config.titleAlign === 'center'
        ? 'text-center'
        : config.titleAlign === 'right'
          ? 'text-right'
          : 'text-left';

    const legendElement = config.showLegend ? (
      <ChartLegend
        items={legendItems}
        position={config.legendPosition}
        textColor={config.legendTextColor}
        fontSize={config.legendFontSize}
      />
    ) : null;

    return (
      <div
        ref={refObj}
        style={{ backgroundColor: config.backgroundColor }}
        className="w-full rounded-xl p-5 sm:p-7 transition-colors duration-150"
      >
        {config.showTitle && config.title.trim().length > 0 && (
          <h3
            className={`font-display mb-4 leading-snug break-words ${titleAlignClass}`}
            style={{
              fontSize: `${config.titleFontSize}px`,
              fontWeight: Number(config.titleFontWeight),
              color: config.titleColor,
            }}
          >
            {config.title}
          </h3>
        )}

        {config.showLegend && config.legendPosition === 'top' && (
          <div className="mb-2">{legendElement}</div>
        )}

        <div
          className={
            isHorizontalLegend && config.showLegend
              ? 'flex flex-col sm:flex-row items-center gap-4'
              : 'w-full'
          }
        >
          {config.showLegend && config.legendPosition === 'left' && legendElement}

          <div className="flex-1 min-w-0 w-full">
            {chartType === 'bar' && (
              <BarChartView
                data={processedChart}
                config={config}
                height={chartHeight}
              />
            )}
            {chartType === 'line' && (
              <LineChartView
                data={processedChart}
                config={config}
                height={chartHeight}
              />
            )}
            {chartType === 'pie' && (
              <PieChartView
                data={processedChart}
                config={config}
                height={chartHeight}
              />
            )}
          </div>

          {config.showLegend && config.legendPosition === 'right' && legendElement}
        </div>

        {config.showLegend && config.legendPosition === 'bottom' && (
          <div className="mt-2">{legendElement}</div>
        )}
      </div>
    );
  };

  const renderPreviewBody = (
    refObj: React.RefObject<HTMLDivElement | null>,
    chartHeight: number
  ) => {
    if (validation.isEmptyDataset) {
      return (
        <EmptyState
          icon={BarChart3}
          title="Your visualisation will appear here."
          description="Add data manually or import a CSV file to get started."
          actions={
            <>
              <button
                type="button"
                onClick={onOpenCSVImport}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import CSV</span>
              </button>
              <button
                type="button"
                onClick={onLoadStarterSample}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Try Sample Data</span>
              </button>
            </>
          }
        />
      );
    }

    if (!processedChart.canRender) {
      return (
        <EmptyState
          icon={AlertTriangle}
          variant="error"
          title="Unable to generate chart from current data"
          description={
            processedChart.reason ??
            'Fix the highlighted dataset validation issues to render an accurate chart.'
          }
        />
      );
    }

    return renderChartCanvas(refObj, chartHeight);
  };

  const seriesSummary =
    chartType === 'pie'
      ? `${processedChart.pieSlices.length} segments`
      : `${processedChart.rows.length} categories · ${processedChart.series.length} ${
          processedChart.series.length === 1 ? 'series' : 'series'
        }`;

  return (
    <>
      <section
        aria-label="Chart preview"
        className="flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden h-full"
      >
        {/* Preview Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
              Live Preview
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {CHART_TYPE_LABELS[chartType]}
              {processedChart.canRender ? ` · ${seriesSummary}` : ' · Waiting for valid data'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <ExportControls
              disabled={!processedChart.canRender}
              exportingFormat={exportingFormat}
              onExport={handleExport}
            />

            <button
              type="button"
              onClick={onRequestResetSettings}
              title="Reset chart styling settings"
              aria-label="Reset chart styling settings"
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={!processedChart.canRender}
              onClick={() => setIsFullscreen(true)}
              title="Fullscreen preview"
              aria-label="Open fullscreen chart preview"
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Canvas Workspace Surface */}
        <div className="flex-1 p-4 sm:p-6 bg-slate-50/80 dark:bg-slate-950/60 flex items-center justify-center overflow-auto min-h-[420px]">
          <div className="w-full max-w-4xl border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
            {renderPreviewBody(chartExportRef, 390)}
          </div>
        </div>

        {processedChart.truncatedCount > 0 && (
          <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-amber-50/70 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-300">
            Showing first 250 rows for responsive rendering ({processedChart.truncatedCount} additional rows remain preserved in your dataset).
          </div>
        )}
      </section>

      {/* Fullscreen Preview Overlay */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen chart preview"
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex flex-col p-4 sm:p-8"
        >
          <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 pb-4">
            <div className="text-white min-w-0">
              <p className="font-display text-base font-semibold truncate">
                {projectName}
              </p>
              <p className="text-xs text-slate-300 font-mono tabular-nums">
                {CHART_TYPE_LABELS[chartType]} · {seriesSummary}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <ExportControls
                disabled={!processedChart.canRender}
                exportingFormat={exportingFormat}
                onExport={handleExport}
              />
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white text-slate-900 hover:bg-slate-100 transition-colors"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Exit Fullscreen</span>
              </button>
            </div>
          </div>

          <div className="flex-1 max-w-6xl w-full mx-auto flex items-center justify-center overflow-auto">
            <div className="w-full rounded-xl overflow-hidden shadow-2xl border border-slate-700/60">
              {renderPreviewBody(fullscreenExportRef, 520)}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
