import { getPaletteById } from '../data/palettes';
import {
  ChartConfig,
  ChartType,
  ProcessedChartResult,
  ProcessedChartRow,
  ProcessedPieSlice,
  ProcessedSeriesMeta,
} from '../types/chart';
import { Dataset, DatasetValidationResult } from '../types/dataset';
import { LARGE_DATASET_THRESHOLD, parseNumericCell } from './dataValidation';

/**
 * Processes a validated dataset into clean Recharts-ready rows or pie slices.
 * Missing values are kept as `null` rather than coerced to 0.
 */
export function processDatasetForChart(
  dataset: Dataset,
  chartType: ChartType,
  config: ChartConfig,
  validation: DatasetValidationResult
): ProcessedChartResult {
  if (validation.isEmptyDataset || !validation.isValidForChart) {
    return {
      canRender: false,
      reason: validation.blockingReason,
      categoryColumnName: '',
      series: [],
      rows: [],
      pieSlices: [],
      pieTotal: 0,
      truncatedCount: 0,
    };
  }

  const palette = getPaletteById(config.paletteId);
  const categoryCol =
    dataset.columns.find((c) => c.id === config.categoryColumnId) ??
    dataset.columns.find((c) => c.type === 'category') ??
    dataset.columns[0];

  const numericColumns = dataset.columns.filter((c) => c.type === 'number');

  let activeNumericCols = numericColumns.filter((c) =>
    chartType === 'pie'
      ? c.id === config.pieValueColumnId
      : config.seriesColumnIds.includes(c.id)
  );

  if (activeNumericCols.length === 0 && numericColumns.length > 0) {
    activeNumericCols = chartType === 'pie' ? [numericColumns[0]] : numericColumns;
  }

  const sourceRows = dataset.rows.slice(0, LARGE_DATASET_THRESHOLD);
  const truncatedCount = Math.max(0, dataset.rows.length - sourceRows.length);

  const series: ProcessedSeriesMeta[] = activeNumericCols.map((col, idx) => {
    const override = config.legendLabelOverrides[col.id]?.trim();
    const color =
      config.seriesColors[col.id] || palette.colors[idx % palette.colors.length];
    return {
      columnId: col.id,
      name: col.name,
      displayLabel: override || col.name,
      color,
    };
  });

  if (chartType === 'pie') {
    const pieCol = activeNumericCols[0];
    const rawSlices: Array<{ rowId: string; name: string; value: number }> = [];

    sourceRows.forEach((row, index) => {
      const parsed = parseNumericCell(row.values[pieCol.id]);
      if (parsed.kind === 'valid' && parsed.value !== null && parsed.value > 0) {
        const rawLabel = (row.values[categoryCol.id] ?? '').trim();
        rawSlices.push({
          rowId: row.id,
          name: rawLabel || `Row ${index + 1}`,
          value: parsed.value,
        });
      }
    });

    const pieTotal = rawSlices.reduce((acc, s) => acc + s.value, 0);

    if (pieTotal <= 0 || rawSlices.length === 0) {
      return {
        canRender: false,
        reason: 'Pie chart requires at least one positive value.',
        categoryColumnName: categoryCol.name,
        series,
        rows: [],
        pieSlices: [],
        pieTotal: 0,
        truncatedCount,
      };
    }

    const pieSlices: ProcessedPieSlice[] = rawSlices.map((slice, idx) => {
      const override = config.legendLabelOverrides[slice.rowId]?.trim();
      const color =
        config.pieSegmentColors[slice.rowId] ||
        palette.colors[idx % palette.colors.length];
      return {
        rowId: slice.rowId,
        name: slice.name,
        displayLabel: override || slice.name,
        value: slice.value,
        percentage: (slice.value / pieTotal) * 100,
        color,
      };
    });

    return {
      canRender: true,
      reason: null,
      categoryColumnName: categoryCol.name,
      series,
      rows: [],
      pieSlices,
      pieTotal,
      truncatedCount,
    };
  }

  // Bar & Line processing
  const rows: ProcessedChartRow[] = sourceRows
    .map((row, index) => {
      const rowHasAnyContent = dataset.columns.some(
        (col) => (row.values[col.id] ?? '').trim() !== ''
      );
      if (!rowHasAnyContent) return null;

      const rawLabel = (row.values[categoryCol.id] ?? '').trim();
      const entry: ProcessedChartRow = {
        __rowId: row.id,
        __category: rawLabel || `Row ${index + 1}`,
      };

      let hasAnyValueInRow = rawLabel !== '';
      activeNumericCols.forEach((col) => {
        const parsed = parseNumericCell(row.values[col.id]);
        if (parsed.kind === 'valid' && parsed.value !== null) {
          entry[col.id] = parsed.value;
          hasAnyValueInRow = true;
        } else {
          // Preserve null explicitly so missing values do not become misleading zeros
          entry[col.id] = null;
        }
      });

      return hasAnyValueInRow ? entry : null;
    })
    .filter((r): r is ProcessedChartRow => r !== null);

  return {
    canRender: rows.length > 0 && series.length > 0,
    reason: rows.length > 0 ? null : 'No valid data rows available to render.',
    categoryColumnName: categoryCol.name,
    series,
    rows,
    pieSlices: [],
    pieTotal: 0,
    truncatedCount,
  };
}

export function formatNumericValue(value: number): string {
  if (!Number.isFinite(value)) return '';
  if (Math.abs(value) >= 1_000_000) {
    return `${(value / 1_000_000).toLocaleString(undefined, {
      maximumFractionDigits: 2,
    })}M`;
  }
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}
