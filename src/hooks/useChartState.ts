import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  cloneDataset,
  INITIAL_STARTER_DATASET,
  SampleDatasetDefinition,
} from '../data/sampleDatasets';
import { ChartConfig, ChartType } from '../types/chart';
import { ColumnType, Dataset } from '../types/dataset';
import { SavedProject } from '../types/project';
import { processDatasetForChart } from '../utils/dataProcessing';
import { validateDatasetForChart } from '../utils/dataValidation';
import {
  clearLastWorkingSession,
  LastWorkingSession,
  loadLastWorkingSession,
  saveLastWorkingSession,
} from '../utils/storageManager';

export function createBlankDataset(): Dataset {
  const catId = 'col_cat';
  const valId = 'col_val';
  return {
    columns: [
      { id: catId, name: 'Category', type: 'category' },
      { id: valId, name: 'Value', type: 'number' },
    ],
    rows: [
      { id: 'row_blank_1', values: { [catId]: '', [valId]: '' } },
      { id: 'row_blank_2', values: { [catId]: '', [valId]: '' } },
      { id: 'row_blank_3', values: { [catId]: '', [valId]: '' } },
      { id: 'row_blank_4', values: { [catId]: '', [valId]: '' } },
    ],
  };
}

export function createDefaultChartConfig(
  dataset: Dataset,
  overrides: Partial<ChartConfig> = {}
): ChartConfig {
  const categoryCol =
    dataset.columns.find((c) => c.type === 'category') ?? dataset.columns[0];
  const numericCols = dataset.columns.filter((c) => c.type === 'number');

  return {
    categoryColumnId: categoryCol?.id ?? '',
    seriesColumnIds: numericCols.map((c) => c.id),
    pieValueColumnId: numericCols[0]?.id ?? '',

    showTitle: true,
    title: '',
    titleFontSize: 20,
    titleAlign: 'left',
    titleColor: '#0F172A',
    titleFontWeight: '600',

    showXAxis: true,
    showYAxis: true,
    xAxisTitle: categoryCol?.name ?? 'Category',
    yAxisTitle: numericCols.length === 1 ? numericCols[0].name : 'Value',
    axisLabelColor: '#475569',
    axisFontSize: 12,
    showGrid: true,

    showLegend: true,
    legendPosition: 'bottom',
    legendTextColor: '#334155',
    legendFontSize: 12,
    legendLabelOverrides: {},

    backgroundColor: '#FFFFFF',
    paletteId: 'ocean-blue',
    seriesColors: {},
    pieSegmentColors: {},
    showTooltip: true,
    showDataLabels: false,

    barOrientation: 'vertical',
    barSize: 0,
    barRadius: 4,

    lineStrokeWidth: 2.5,
    showDataPoints: true,
    lineCurve: 'monotone',

    pieLabelMode: 'percentage',
    pieInnerRadius: 0,

    ...overrides,
  };
}

function mergeConfigWithDefaults(
  dataset: Dataset,
  partial: Partial<ChartConfig>
): ChartConfig {
  const base = createDefaultChartConfig(dataset);
  const merged: ChartConfig = {
    ...base,
    ...partial,
    legendLabelOverrides: { ...(partial.legendLabelOverrides ?? {}) },
    seriesColors: { ...(partial.seriesColors ?? {}) },
    pieSegmentColors: { ...(partial.pieSegmentColors ?? {}) },
  };
  return reconcileConfigWithDataset(dataset, merged);
}

/**
 * Keeps categoryColumnId, seriesColumnIds, and pieValueColumnId valid whenever
 * columns are added, removed, or have their type changed.
 */
function reconcileConfigWithDataset(
  dataset: Dataset,
  config: ChartConfig
): ChartConfig {
  const allColIds = new Set(dataset.columns.map((c) => c.id));
  const numericCols = dataset.columns.filter((c) => c.type === 'number');
  const numericColIds = new Set(numericCols.map((c) => c.id));

  let categoryColumnId = config.categoryColumnId;
  if (!allColIds.has(categoryColumnId)) {
    const fallbackCat =
      dataset.columns.find((c) => c.type === 'category') ?? dataset.columns[0];
    categoryColumnId = fallbackCat?.id ?? '';
  }

  let seriesColumnIds = config.seriesColumnIds.filter((id) => numericColIds.has(id));
  if (seriesColumnIds.length === 0 && numericCols.length > 0) {
    seriesColumnIds = numericCols.map((c) => c.id);
  }

  let pieValueColumnId = config.pieValueColumnId;
  if (!numericColIds.has(pieValueColumnId)) {
    pieValueColumnId = numericCols[0]?.id ?? '';
  }

  return {
    ...config,
    categoryColumnId,
    seriesColumnIds,
    pieValueColumnId,
  };
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function useChartState() {
  const [recoverableDraft, setRecoverableDraft] =
    useState<LastWorkingSession | null>(() => loadLastWorkingSession());

  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState<string>(
    'Untitled Visualisation'
  );
  const [dataset, setDataset] = useState<Dataset>(() => createBlankDataset());
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [chartConfig, setChartConfig] = useState<ChartConfig>(() =>
    createDefaultChartConfig(createBlankDataset(), {
      title: '',
    })
  );
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);

  // Validation and processed chart data are derived cleanly via useMemo
  const validation = useMemo(
    () => validateDatasetForChart(dataset, chartType, chartConfig),
    [dataset, chartType, chartConfig]
  );

  // Only persist a draft to LocalStorage after the user actually enters/modifies data
  useEffect(() => {
    if (!hasUnsavedChanges || validation.isEmptyDataset) {
      return;
    }

    const timer = window.setTimeout(() => {
      const nextDraft: LastWorkingSession = {
        activeProjectId,
        projectName,
        dataset,
        chartType,
        chartConfig,
        updatedAt: new Date().toISOString(),
      };
      saveLastWorkingSession(nextDraft);
      setRecoverableDraft(nextDraft);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [
    hasUnsavedChanges,
    validation.isEmptyDataset,
    activeProjectId,
    projectName,
    dataset,
    chartType,
    chartConfig,
  ]);

  const processedChart = useMemo(
    () => processDatasetForChart(dataset, chartType, chartConfig, validation),
    [dataset, chartType, chartConfig, validation]
  );

  const updateConfig = useCallback((patch: Partial<ChartConfig>) => {
    setChartConfig((prev) => ({ ...prev, ...patch }));
    setHasUnsavedChanges(true);
  }, []);

  const handleSetChartType = useCallback((nextType: ChartType) => {
    setChartType(nextType);
    setHasUnsavedChanges(true);
  }, []);

  const handleSetProjectName = useCallback((name: string) => {
    setProjectName(name);
    setHasUnsavedChanges(true);
  }, []);

  // --- Dataset Editing Operations ---

  const updateCell = useCallback((rowId: string, columnId: string, value: string) => {
    setDataset((prev) => ({
      ...prev,
      rows: prev.rows.map((row) =>
        row.id === rowId
          ? { ...row, values: { ...row.values, [columnId]: value } }
          : row
      ),
    }));
    setHasUnsavedChanges(true);
  }, []);

  const addRow = useCallback(() => {
    setDataset((prev) => {
      const nextIndex = prev.rows.length + 1;
      const values: Record<string, string> = {};
      prev.columns.forEach((col, idx) => {
        values[col.id] = idx === 0 && col.type === 'category' ? `Item ${nextIndex}` : '';
      });
      return {
        ...prev,
        rows: [...prev.rows, { id: generateId('row'), values }],
      };
    });
    setHasUnsavedChanges(true);
  }, []);

  const deleteRow = useCallback((rowId: string) => {
    setDataset((prev) => ({
      ...prev,
      rows: prev.rows.filter((r) => r.id !== rowId),
    }));
    setHasUnsavedChanges(true);
  }, []);

  const addColumn = useCallback((type: ColumnType = 'number') => {
    const newColId = generateId('col');
    setDataset((prev) => {
      const colNumber = prev.columns.length + 1;
      const newColName = type === 'number' ? `Series ${colNumber}` : `Label ${colNumber}`;
      const nextDataset: Dataset = {
        columns: [...prev.columns, { id: newColId, name: newColName, type }],
        rows: prev.rows.map((row) => ({
          ...row,
          values: { ...row.values, [newColId]: '' },
        })),
      };

      setChartConfig((prevCfg) => {
        const reconciled = reconcileConfigWithDataset(nextDataset, {
          ...prevCfg,
          seriesColumnIds:
            type === 'number'
              ? [...prevCfg.seriesColumnIds, newColId]
              : prevCfg.seriesColumnIds,
        });
        return reconciled;
      });

      return nextDataset;
    });
    setHasUnsavedChanges(true);
  }, []);

  const renameColumn = useCallback((columnId: string, name: string) => {
    setDataset((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === columnId ? { ...col, name } : col
      ),
    }));
    setHasUnsavedChanges(true);
  }, []);

  const setColumnType = useCallback((columnId: string, type: ColumnType) => {
    setDataset((prev) => {
      const nextDataset: Dataset = {
        ...prev,
        columns: prev.columns.map((col) =>
          col.id === columnId ? { ...col, type } : col
        ),
      };
      setChartConfig((prevCfg) => {
        let nextSeries = prevCfg.seriesColumnIds;
        if (type === 'number' && !nextSeries.includes(columnId)) {
          nextSeries = [...nextSeries, columnId];
        }
        return reconcileConfigWithDataset(nextDataset, {
          ...prevCfg,
          seriesColumnIds: nextSeries,
        });
      });
      return nextDataset;
    });
    setHasUnsavedChanges(true);
  }, []);

  const deleteColumn = useCallback((columnId: string) => {
    setDataset((prev) => {
      const remainingCols = prev.columns.filter((c) => c.id !== columnId);
      const nextDataset: Dataset = {
        columns: remainingCols,
        rows: prev.rows.map((row) => {
          const nextValues = { ...row.values };
          delete nextValues[columnId];
          return { ...row, values: nextValues };
        }),
      };
      setChartConfig((prevCfg) => reconcileConfigWithDataset(nextDataset, prevCfg));
      return nextDataset;
    });
    setHasUnsavedChanges(true);
  }, []);

  const clearDataset = useCallback(() => {
    const blankDataset = createBlankDataset();
    setDataset(blankDataset);
    setChartConfig((prevCfg) => reconcileConfigWithDataset(blankDataset, prevCfg));
    setHasUnsavedChanges(false);
    clearLastWorkingSession();
    setRecoverableDraft(null);
  }, []);

  const resetToStarterDataset = useCallback(() => {
    const starter = cloneDataset(INITIAL_STARTER_DATASET);
    setDataset(starter);
    setChartConfig((prevCfg) =>
      reconcileConfigWithDataset(starter, {
        ...prevCfg,
        title: prevCfg.title || 'Monthly Category Overview',
        categoryColumnId: starter.columns[0].id,
        seriesColumnIds: [starter.columns[1].id],
        pieValueColumnId: starter.columns[1].id,
        xAxisTitle: 'Category',
        yAxisTitle: 'Value',
      })
    );
    setHasUnsavedChanges(true);
  }, []);

  const resetChartSettings = useCallback(() => {
    setChartConfig(createDefaultChartConfig(dataset));
    setHasUnsavedChanges(true);
  }, [dataset]);

  // --- High-level Workspace Loaders ---

  const createNewWorkspace = useCallback(() => {
    const blank = createBlankDataset();
    setActiveProjectId(null);
    setProjectName('Untitled Visualisation');
    setDataset(blank);
    setChartType('bar');
    setChartConfig(
      createDefaultChartConfig(blank, {
        title: '',
        xAxisTitle: 'Category',
        yAxisTitle: 'Value',
      })
    );
    setHasUnsavedChanges(false);
    clearLastWorkingSession();
    setRecoverableDraft(null);
  }, []);

  const resumeDraft = useCallback(() => {
    if (!recoverableDraft) return;
    const cloned = cloneDataset(recoverableDraft.dataset);
    setActiveProjectId(recoverableDraft.activeProjectId);
    setProjectName(recoverableDraft.projectName);
    setDataset(cloned);
    setChartType(recoverableDraft.chartType);
    setChartConfig(mergeConfigWithDefaults(cloned, recoverableDraft.chartConfig));
    setHasUnsavedChanges(true);
  }, [recoverableDraft]);

  const dismissDraft = useCallback(() => {
    clearLastWorkingSession();
    setRecoverableDraft(null);
  }, []);

  const loadSampleDataset = useCallback((sample: SampleDatasetDefinition) => {
    const cloned = cloneDataset(sample.dataset);
    setActiveProjectId(null);
    setProjectName(sample.name);
    setDataset(cloned);
    setChartType(sample.recommendedChart);
    setChartConfig(
      createDefaultChartConfig(cloned, {
        title: sample.defaultTitle,
        xAxisTitle: sample.xAxisTitle,
        yAxisTitle: sample.yAxisTitle,
        paletteId: sample.paletteId,
      })
    );
    setHasUnsavedChanges(false);
  }, []);

  const loadImportedDataset = useCallback((imported: Dataset, sourceName?: string) => {
    const cloned = cloneDataset(imported);
    const baseTitle = sourceName
      ? sourceName.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ')
      : 'Imported CSV Visualisation';
    const categoryCol =
      cloned.columns.find((c) => c.type === 'category') ?? cloned.columns[0];
    const numericCols = cloned.columns.filter((c) => c.type === 'number');

    setDataset(cloned);
    setChartConfig((prev) =>
      reconcileConfigWithDataset(cloned, {
        ...prev,
        title: baseTitle,
        categoryColumnId: categoryCol?.id ?? '',
        seriesColumnIds: numericCols.map((c) => c.id),
        pieValueColumnId: numericCols[0]?.id ?? '',
        xAxisTitle: categoryCol?.name ?? 'Category',
        yAxisTitle: numericCols.length === 1 ? numericCols[0].name : 'Value',
        seriesColors: {},
        pieSegmentColors: {},
        legendLabelOverrides: {},
      })
    );
    if (!activeProjectId && sourceName) {
      setProjectName(baseTitle);
    }
    setHasUnsavedChanges(true);
  }, [activeProjectId]);

  const loadSavedProject = useCallback((project: SavedProject) => {
    const cloned = cloneDataset(project.dataset);
    setActiveProjectId(project.id);
    setProjectName(project.name);
    setDataset(cloned);
    setChartType(project.chartType);
    setChartConfig(mergeConfigWithDefaults(cloned, project.chartConfig));
    setHasUnsavedChanges(false);
  }, []);

  const markSavedAs = useCallback((projectId: string, name: string) => {
    setActiveProjectId(projectId);
    setProjectName(name);
    setHasUnsavedChanges(false);
    clearLastWorkingSession();
    setRecoverableDraft(null);
  }, []);

  return {
    activeProjectId,
    projectName,
    dataset,
    chartType,
    chartConfig,
    hasUnsavedChanges,
    recoverableDraft,
    validation,
    processedChart,
    setChartType: handleSetChartType,
    setProjectName: handleSetProjectName,
    updateConfig,
    updateCell,
    addRow,
    deleteRow,
    addColumn,
    renameColumn,
    setColumnType,
    deleteColumn,
    clearDataset,
    resetToStarterDataset,
    resetChartSettings,
    createNewWorkspace,
    resumeDraft,
    dismissDraft,
    loadSampleDataset,
    loadImportedDataset,
    loadSavedProject,
    markSavedAs,
  };
}
