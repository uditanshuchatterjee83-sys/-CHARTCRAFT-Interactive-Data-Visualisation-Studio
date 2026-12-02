export type ColumnType = 'category' | 'number';

export interface DatasetColumn {
  id: string;
  name: string;
  type: ColumnType;
}

export interface DatasetRow {
  id: string;
  values: Record<string, string>;
}

export interface Dataset {
  columns: DatasetColumn[];
  rows: DatasetRow[];
}

export type ValidationSeverity = 'error' | 'warning';

export interface CellValidationIssue {
  rowId: string;
  rowIndex: number;
  columnId: string;
  columnName: string;
  severity: ValidationSeverity;
  code:
    | 'INVALID_NUMBER'
    | 'EMPTY_CATEGORY'
    | 'MISSING_VALUE'
    | 'DUPLICATE_CATEGORY'
    | 'NEGATIVE_VALUE_PIE';
  message: string;
}

export interface DatasetValidationResult {
  isValidForChart: boolean;
  isEmptyDataset: boolean;
  blockingReason: string | null;
  errors: CellValidationIssue[];
  warnings: CellValidationIssue[];
  cellIssueMap: Record<string, CellValidationIssue>;
  missingValueCount: number;
  duplicateCategories: string[];
  hasNegativeValues: boolean;
  largeDatasetWarning: string | null;
}
