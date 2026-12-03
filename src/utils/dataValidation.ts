import { ChartConfig, ChartType } from '../types/chart';
import {
  CellValidationIssue,
  Dataset,
  DatasetValidationResult,
} from '../types/dataset';

export const LARGE_DATASET_THRESHOLD = 250;

export interface ParsedNumericCell {
  kind: 'missing' | 'valid' | 'invalid';
  value: number | null;
}

/**
 * Parses a raw cell string strictly:
 * - Empty / whitespace-only string => 'missing' (NOT zero)
 * - Valid finite number (including '0', '-12.5', '1,250.50') => 'valid'
 * - Any non-numeric text => 'invalid'
 */
export function parseNumericCell(raw: string | undefined | null): ParsedNumericCell {
  if (raw === undefined || raw === null) {
    return { kind: 'missing', value: null };
  }
  const trimmed = raw.trim();
  if (trimmed === '') {
    return { kind: 'missing', value: null };
  }

  // Allow standard thousands separators like "1,234.56" only when properly formatted
  const normalized = /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(trimmed)
    ? trimmed.replace(/,/g, '')
    : trimmed;

  // Reject hex, infinity, or trailing text
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(normalized)) {
    return { kind: 'invalid', value: null };
  }

  const num = Number(normalized);
  if (!Number.isFinite(num)) {
    return { kind: 'invalid', value: null };
  }

  return { kind: 'valid', value: num };
}

export function getCellIssueKey(rowId: string, columnId: string): string {
  return `${rowId}::${columnId}`;
}

/**
 * Validates the dataset overall and against the selected chart type and column mapping.
 */
export function validateDatasetForChart(
  dataset: Dataset,
  chartType: ChartType,
  config: ChartConfig
): DatasetValidationResult {
  const errors: CellValidationIssue[] = [];
  const warnings: CellValidationIssue[] = [];
  const cellIssueMap: Record<string, CellValidationIssue> = {};

  const recordIssue = (issue: CellValidationIssue) => {
    const key = getCellIssueKey(issue.rowId, issue.columnId);
    // Do not downgrade an existing error to a warning on the same cell
    const existing = cellIssueMap[key];
    if (!existing || (existing.severity === 'warning' && issue.severity === 'error')) {
      cellIssueMap[key] = issue;
    }
    if (issue.severity === 'error') {
      errors.push(issue);
    } else {
      warnings.push(issue);
    }
  };

  const hasAnyColumns = dataset.columns.length > 0;
  const hasAnyRows = dataset.rows.length > 0;
  const hasAnyNonEmptyCell = dataset.rows.some((row) =>
    dataset.columns.some((col) => (row.values[col.id] ?? '').trim() !== '')
  );

  const isEmptyDataset = !hasAnyColumns || !hasAnyRows || !hasAnyNonEmptyCell;

  if (isEmptyDataset) {
    return {
      isValidForChart: false,
      isEmptyDataset: true,
      blockingReason: 'Dataset is empty. Add rows and values or import a CSV file to generate a chart.',
      errors: [],
      warnings: [],
      cellIssueMap: {},
      missingValueCount: 0,
      duplicateCategories: [],
      hasNegativeValues: false,
      largeDatasetWarning: null,
    };
  }

  const categoryCol =
    dataset.columns.find((c) => c.id === config.categoryColumnId) ??
    dataset.columns.find((c) => c.type === 'category') ??
    dataset.columns[0];

  const numericColumns = dataset.columns.filter((c) => c.type === 'number');

  // Active numerical columns for this chart type
  let activeNumericCols = numericColumns.filter((c) =>
    chartType === 'pie'
      ? c.id === config.pieValueColumnId
      : config.seriesColumnIds.includes(c.id)
  );

  if (activeNumericCols.length === 0 && numericColumns.length > 0) {
    activeNumericCols = chartType === 'pie' ? [numericColumns[0]] : numericColumns;
  }

  let missingValueCount = 0;
  let hasNegativeValues = false;
  const seenCategories = new Map<string, number>();
  const duplicateCategoriesSet = new Set<string>();

  // Validate ALL numerical columns in the table for non-numeric corruption,
  // and check active columns specifically for chart-specific rules.
  // Completely empty rows (all cells blank) are treated as untouched spreadsheet rows.
  dataset.rows.forEach((row, rowIndex) => {
    const rowHasAnyContent = dataset.columns.some(
      (col) => (row.values[col.id] ?? '').trim() !== ''
    );
    if (!rowHasAnyContent) {
      return;
    }

    // 1. Category check
    if (categoryCol) {
      const catRaw = (row.values[categoryCol.id] ?? '').trim();
      if (catRaw === '') {
        recordIssue({
          rowId: row.id,
          rowIndex,
          columnId: categoryCol.id,
          columnName: categoryCol.name,
          severity: 'warning',
          code: 'EMPTY_CATEGORY',
          message: `Row ${rowIndex + 1} has an empty label in "${categoryCol.name}".`,
        });
      } else {
        const lower = catRaw.toLowerCase();
        if (seenCategories.has(lower)) {
          duplicateCategoriesSet.add(catRaw);
          recordIssue({
            rowId: row.id,
            rowIndex,
            columnId: categoryCol.id,
            columnName: categoryCol.name,
            severity: 'warning',
            code: 'DUPLICATE_CATEGORY',
            message: `Duplicate category "${catRaw}" in "${categoryCol.name}" (Row ${rowIndex + 1}).`,
          });
        } else {
          seenCategories.set(lower, rowIndex);
        }
      }
    }

    // 2. Numeric columns check
    numericColumns.forEach((col) => {
      const isActiveSeries = activeNumericCols.some((ac) => ac.id === col.id);
      const parsed = parseNumericCell(row.values[col.id]);

      if (parsed.kind === 'invalid') {
        recordIssue({
          rowId: row.id,
          rowIndex,
          columnId: col.id,
          columnName: col.name,
          severity: 'error',
          code: 'INVALID_NUMBER',
          message: `Invalid number "${row.values[col.id]}" in "${col.name}" (Row ${rowIndex + 1}).`,
        });
      } else if (parsed.kind === 'missing') {
        missingValueCount += 1;
        recordIssue({
          rowId: row.id,
          rowIndex,
          columnId: col.id,
          columnName: col.name,
          severity: 'warning',
          code: 'MISSING_VALUE',
          message: `Missing value in "${col.name}" (Row ${rowIndex + 1}). Treated as empty, not zero.`,
        });
      } else if (parsed.value !== null && parsed.value < 0) {
        hasNegativeValues = true;
        if (chartType === 'pie' && isActiveSeries) {
          recordIssue({
            rowId: row.id,
            rowIndex,
            columnId: col.id,
            columnName: col.name,
            severity: 'error',
            code: 'NEGATIVE_VALUE_PIE',
            message: `Negative value (${parsed.value}) in "${col.name}" (Row ${rowIndex + 1}) cannot be plotted on a Pie Chart.`,
          });
        }
      }
    });
  });

  // Determine chart-level blocking reason
  let blockingReason: string | null = null;

  if (!categoryCol) {
    blockingReason = 'Add at least one category or label column to visualise your data.';
  } else if (numericColumns.length === 0) {
    blockingReason =
      'No numerical columns detected. Add a numerical column or set a column type to "Number".';
  } else if (activeNumericCols.length === 0) {
    blockingReason = 'Select at least one numerical series in the customisation panel.';
  } else {
    // Check if active numeric columns have invalid numbers
    const activeColIds = new Set(activeNumericCols.map((c) => c.id));
    const activeInvalidErrors = errors.filter(
      (e) => e.code === 'INVALID_NUMBER' && activeColIds.has(e.columnId)
    );
    if (activeInvalidErrors.length > 0) {
      blockingReason = `${activeInvalidErrors.length} invalid numerical ${
        activeInvalidErrors.length === 1 ? 'value' : 'values'
      } found in active chart series (e.g. ${activeInvalidErrors[0].message}). Fix or clear non-numeric text to render accurately.`;
    } else if (chartType === 'pie') {
      const pieCol = activeNumericCols[0];
      const negativePieErrors = errors.filter(
        (e) => e.code === 'NEGATIVE_VALUE_PIE' && e.columnId === pieCol.id
      );
      if (negativePieErrors.length > 0) {
        blockingReason = `Pie charts require non-negative values. "${pieCol.name}" contains negative numbers — switch to a Bar or Line chart, or update the values.`;
      } else {
        let pieSum = 0;
        let validSliceCount = 0;
        dataset.rows.forEach((row) => {
          const parsed = parseNumericCell(row.values[pieCol.id]);
          if (parsed.kind === 'valid' && parsed.value !== null && parsed.value >= 0) {
            pieSum += parsed.value;
            if (parsed.value > 0) validSliceCount += 1;
          }
        });
        if (pieSum <= 0 || validSliceCount === 0) {
          blockingReason = `Pie charts require a positive total greater than zero. Currently "${pieCol.name}" sums to ${pieSum}.`;
        }
      }
    } else {
      // Bar or Line: ensure at least one valid numeric point exists
      let validPointCount = 0;
      dataset.rows.forEach((row) => {
        activeNumericCols.forEach((col) => {
          const parsed = parseNumericCell(row.values[col.id]);
          if (parsed.kind === 'valid') validPointCount += 1;
        });
      });
      if (validPointCount === 0) {
        blockingReason =
          'All cells in the selected numerical series are empty. Enter at least one numeric value.';
      }
    }
  }

  const largeDatasetWarning =
    dataset.rows.length > LARGE_DATASET_THRESHOLD
      ? `Large dataset detected (${dataset.rows.length} rows). Chart preview renders the first ${LARGE_DATASET_THRESHOLD} rows to keep interactions responsive.`
      : null;

  return {
    isValidForChart: blockingReason === null,
    isEmptyDataset: false,
    blockingReason,
    errors,
    warnings,
    cellIssueMap,
    missingValueCount,
    duplicateCategories: Array.from(duplicateCategoriesSet),
    hasNegativeValues,
    largeDatasetWarning,
  };
}
