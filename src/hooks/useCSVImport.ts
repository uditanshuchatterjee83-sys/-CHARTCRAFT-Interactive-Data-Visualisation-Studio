import { useCallback, useState } from 'react';
import { Dataset } from '../types/dataset';
import {
  CSVParseResult,
  HeaderMode,
  parseCSVFile,
} from '../utils/csvParser';

export interface UseCSVImportOptions {
  onImportSuccess: (dataset: Dataset, fileName: string, warnings: string[]) => void;
  onImportError: (errorMessage: string) => void;
}

export function useCSVImport({
  onImportSuccess,
  onImportError,
}: UseCSVImportOptions) {
  const [isParsing, setIsParsing] = useState(false);
  const [headerMode, setHeaderMode] = useState<HeaderMode>('auto');
  const [lastResult, setLastResult] = useState<CSVParseResult | null>(null);
  const [lastFileName, setLastFileName] = useState<string | null>(null);

  const importFile = useCallback(
    async (file: File, explicitHeaderMode?: HeaderMode) => {
      setIsParsing(true);
      setLastFileName(file.name);
      try {
        const mode = explicitHeaderMode ?? headerMode;
        const result = await parseCSVFile(file, mode);
        setLastResult(result);

        if (result.success && result.dataset) {
          onImportSuccess(result.dataset, file.name, result.warnings);
          return result;
        } else {
          const msg = result.error ?? 'Failed to import CSV file.';
          onImportError(msg);
          return result;
        }
      } catch {
        const msg = 'Unexpected error occurred while reading the CSV file.';
        onImportError(msg);
        return {
          success: false,
          error: msg,
          warnings: [],
          detectedHeader: false,
          rowCount: 0,
          columnCount: 0,
        };
      } finally {
        setIsParsing(false);
      }
    },
    [headerMode, onImportError, onImportSuccess]
  );

  const resetImportState = useCallback(() => {
    setLastResult(null);
    setLastFileName(null);
  }, []);

  return {
    isParsing,
    headerMode,
    setHeaderMode,
    lastResult,
    lastFileName,
    importFile,
    resetImportState,
  };
}
