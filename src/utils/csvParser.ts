import Papa from 'papaparse';
import { SAMPLE_CSV_CONTENT } from '../data/sampleDatasets';
import { ColumnType, Dataset, DatasetColumn, DatasetRow } from '../types/dataset';
import { parseNumericCell } from './dataValidation';

export interface CSVParseResult {
  success: boolean;
  dataset?: Dataset;
  error?: string;
  warnings: string[];
  detectedHeader: boolean;
  rowCount: number;
  columnCount: number;
}

export type HeaderMode = 'auto' | 'yes' | 'no';

const ALLOWED_EXTENSIONS = ['.csv', '.txt'];

function createUniqueId(prefix: string, index: number): string {
  return `${prefix}_${Date.now().toString(36)}_${index}_${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Heuristically determines if the first row looks like column headers:
 * If row 0 has text strings while row 1+ has numeric values in those columns, row 0 is a header.
 */
function detectHasHeaderRow(matrix: string[][]): boolean {
  if (matrix.length < 2) return false;
  const firstRow = matrix[0];
  const sampleBody = matrix.slice(1, Math.min(matrix.length, 6));

  let firstRowNumericCount = 0;
  let bodyNumericColumns = 0;

  firstRow.forEach((cell, colIdx) => {
    const firstParsed = parseNumericCell(cell);
    if (firstParsed.kind === 'valid') {
      firstRowNumericCount += 1;
    }

    const bodyCells = sampleBody.map((r) => r[colIdx] ?? '');
    const nonEmptyBody = bodyCells.filter((v) => v.trim() !== '');
    const numericBody = nonEmptyBody.filter((v) => parseNumericCell(v).kind === 'valid');
    if (nonEmptyBody.length > 0 && numericBody.length / nonEmptyBody.length >= 0.7) {
      bodyNumericColumns += 1;
    }
  });

  // If first row has no numbers but body has numeric columns, very clearly headers
  if (firstRowNumericCount === 0 && bodyNumericColumns > 0) return true;
  // If all cells in first row are non-numeric text and distinct, likely headers
  if (firstRowNumericCount === 0 && firstRow.every((c) => c.trim().length > 0)) return true;

  return false;
}

/**
 * Infers whether a column is 'number' or 'category' from its data rows.
 * First column defaults to 'category' unless all other columns are non-numeric.
 */
function inferColumnTypes(columnCount: number, dataRows: string[][]): ColumnType[] {
  const types: ColumnType[] = [];

  for (let colIdx = 0; colIdx < columnCount; colIdx++) {
    const values = dataRows.map((row) => (row[colIdx] ?? '').trim()).filter((v) => v !== '');
    if (values.length === 0) {
      types.push(colIdx === 0 ? 'category' : 'number');
      continue;
    }

    const numericCount = values.filter((v) => parseNumericCell(v).kind === 'valid').length;
    const numericRatio = numericCount / values.length;

    // Column 0 is commonly labels or years (e.g. "2021", "2022") so keep as category if there are >= 2 columns
    if (colIdx === 0 && columnCount > 1) {
      types.push('category');
    } else if (numericRatio >= 0.6) {
      types.push('number');
    } else {
      types.push('category');
    }
  }

  return types;
}

export function validateCSVFile(file: File): string | null {
  const nameLower = file.name.toLowerCase();
  const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => nameLower.endsWith(ext));
  const mime = file.type.toLowerCase();
  const allowedMime =
    mime === '' ||
    mime.includes('csv') ||
    mime.includes('excel') ||
    mime.startsWith('text/');

  if (!hasAllowedExt && !allowedMime) {
    return `Unsupported file format ("${file.name}"). Please upload a .csv file.`;
  }

  if (file.size === 0) {
    return 'The selected CSV file is empty (0 bytes).';
  }

  // 10 MB reasonable browser limit
  if (file.size > 10 * 1024 * 1024) {
    return 'File is larger than 10 MB. Please upload a smaller CSV dataset.';
  }

  return null;
}

export function parseCSVText(
  csvText: string,
  headerMode: HeaderMode = 'auto'
): CSVParseResult {
  const trimmed = csvText.replace(/^\uFEFF/, '').trim();
  if (!trimmed) {
    return {
      success: false,
      error: 'The CSV file contains no data.',
      warnings: [],
      detectedHeader: false,
      rowCount: 0,
      columnCount: 0,
    };
  }

  const parsed = Papa.parse<string[]>(trimmed, {
    header: false,
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
  });

  const warnings: string[] = [];

  if (parsed.errors.length > 0) {
    const fatalErrors = parsed.errors.filter(
      (e) => e.type === 'Quotes' || e.type === 'Delimiter'
    );
    if (fatalErrors.length > 0 && (!parsed.data || parsed.data.length === 0)) {
      return {
        success: false,
        error: `Malformed CSV structure: ${fatalErrors[0].message}`,
        warnings: [],
        detectedHeader: false,
        rowCount: 0,
        columnCount: 0,
      };
    }
    parsed.errors.slice(0, 3).forEach((err) => {
      warnings.push(
        `CSV parsing note${err.row !== undefined ? ` (line ${err.row + 1})` : ''}: ${err.message}`
      );
    });
  }

  const rawMatrix = (parsed.data || []).map((row) =>
    Array.isArray(row) ? row.map((cell) => (cell ?? '').toString()) : []
  );

  if (rawMatrix.length === 0) {
    return {
      success: false,
      error: 'No readable rows were found in this CSV file.',
      warnings,
      detectedHeader: false,
      rowCount: 0,
      columnCount: 0,
    };
  }

  // Check for inconsistent row lengths and normalize cleanly
  const rowLengths = rawMatrix.map((r) => r.length);
  const maxCols = Math.max(...rowLengths);
  const minCols = Math.min(...rowLengths);

  if (maxCols === 0) {
    return {
      success: false,
      error: 'No columns were detected in the CSV file.',
      warnings,
      detectedHeader: false,
      rowCount: 0,
      columnCount: 0,
    };
  }

  if (maxCols !== minCols) {
    warnings.push(
      `Rows had varying column counts (${minCols} to ${maxCols}). Shorter rows were padded with empty cells.`
    );
  }

  const normalizedMatrix = rawMatrix.map((row) => {
    if (row.length < maxCols) {
      return [...row, ...Array(maxCols - row.length).fill('')];
    }
    return row;
  });

  const detectedHeader =
    headerMode === 'yes'
      ? true
      : headerMode === 'no'
        ? false
        : detectHasHeaderRow(normalizedMatrix);

  const headerRow = detectedHeader ? normalizedMatrix[0] : null;
  const dataRows = detectedHeader ? normalizedMatrix.slice(1) : normalizedMatrix;

  if (dataRows.length === 0) {
    return {
      success: false,
      error:
        'The CSV file only contains a header row and no data rows. Uncheck "First row is header" if the first row is data.',
      warnings,
      detectedHeader,
      rowCount: 0,
      columnCount: maxCols,
    };
  }

  const inferredTypes = inferColumnTypes(maxCols, dataRows);

  const columns: DatasetColumn[] = Array.from({ length: maxCols }, (_, colIdx) => {
    const rawHeader = headerRow ? (headerRow[colIdx] ?? '').trim() : '';
    const fallbackName = colIdx === 0 ? 'Category' : `Column ${colIdx + 1}`;
    return {
      id: createUniqueId('col', colIdx),
      name: rawHeader || fallbackName,
      type: inferredTypes[colIdx],
    };
  });

  if (headerRow && headerRow.some((h) => h.trim() === '')) {
    warnings.push('Some header names were blank and assigned default column labels.');
  }

  const rows: DatasetRow[] = dataRows.map((rowArr, rowIdx) => {
    const values: Record<string, string> = {};
    columns.forEach((col, colIdx) => {
      values[col.id] = (rowArr[colIdx] ?? '').trim();
    });
    return {
      id: createUniqueId('row', rowIdx),
      values,
    };
  });

  // Check if any numeric column has invalid values so we can surface a clear warning on import
  let invalidNumericCount = 0;
  columns.forEach((col) => {
    if (col.type === 'number') {
      rows.forEach((row) => {
        if (parseNumericCell(row.values[col.id]).kind === 'invalid') {
          invalidNumericCount += 1;
        }
      });
    }
  });

  if (invalidNumericCount > 0) {
    warnings.push(
      `Detected ${invalidNumericCount} non-numeric ${
        invalidNumericCount === 1 ? 'cell' : 'cells'
      } in numerical columns. Highlighted in the Data Editor for review.`
    );
  }

  return {
    success: true,
    dataset: { columns, rows },
    warnings,
    detectedHeader,
    rowCount: rows.length,
    columnCount: columns.length,
  };
}

export function parseCSVFile(
  file: File,
  headerMode: HeaderMode = 'auto'
): Promise<CSVParseResult> {
  return new Promise((resolve) => {
    const fileError = validateCSVFile(file);
    if (fileError) {
      resolve({
        success: false,
        error: fileError,
        warnings: [],
        detectedHeader: false,
        rowCount: 0,
        columnCount: 0,
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      resolve(parseCSVText(text, headerMode));
    };
    reader.onerror = () => {
      resolve({
        success: false,
        error: 'Unable to read the selected file from your device.',
        warnings: [],
        detectedHeader: false,
        rowCount: 0,
        columnCount: 0,
      });
    };
    reader.readAsText(file);
  });
}

export function downloadSampleCsv(): void {
  const blob = new Blob([SAMPLE_CSV_CONTENT], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'chartcraft-sample-dataset.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
