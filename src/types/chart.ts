export type ChartType = 'bar' | 'line' | 'pie';

export type BarOrientation = 'vertical' | 'horizontal';

export type LegendPosition = 'top' | 'bottom' | 'left' | 'right';

export type TitleAlign = 'left' | 'center' | 'right';

export type FontWeightOption = '400' | '500' | '600' | '700';

export type PieLabelMode = 'none' | 'percentage' | 'value' | 'both';

export type LineCurveType = 'monotone' | 'linear';

export interface ColorPalette {
  id: string;
  name: string;
  description: string;
  colors: string[];
}

export interface ChartConfig {
  // Data column mapping
  categoryColumnId: string;
  seriesColumnIds: string[];
  pieValueColumnId: string;

  // Title settings
  showTitle: boolean;
  title: string;
  titleFontSize: number;
  titleAlign: TitleAlign;
  titleColor: string;
  titleFontWeight: FontWeightOption;

  // Axis settings (Bar & Line)
  showXAxis: boolean;
  showYAxis: boolean;
  xAxisTitle: string;
  yAxisTitle: string;
  axisLabelColor: string;
  axisFontSize: number;
  showGrid: boolean;

  // Legend settings
  showLegend: boolean;
  legendPosition: LegendPosition;
  legendTextColor: string;
  legendFontSize: number;
  legendLabelOverrides: Record<string, string>;

  // Appearance & Chart-specific settings
  backgroundColor: string;
  paletteId: string;
  seriesColors: Record<string, string>;
  pieSegmentColors: Record<string, string>;
  showTooltip: boolean;
  showDataLabels: boolean;

  // Bar-specific
  barOrientation: BarOrientation;
  barSize: number; // 0 means auto
  barRadius: number;

  // Line-specific
  lineStrokeWidth: number;
  showDataPoints: boolean;
  lineCurve: LineCurveType;

  // Pie-specific
  pieLabelMode: PieLabelMode;
  pieInnerRadius: number; // 0 = classic pie, >0 = donut
}

export interface ProcessedSeriesMeta {
  columnId: string;
  name: string;
  displayLabel: string;
  color: string;
}

export interface ProcessedChartRow {
  __rowId: string;
  __category: string;
  [columnId: string]: string | number | null;
}

export interface ProcessedPieSlice {
  rowId: string;
  name: string;
  displayLabel: string;
  value: number;
  percentage: number;
  color: string;
}

export interface ProcessedChartResult {
  canRender: boolean;
  reason: string | null;
  categoryColumnName: string;
  series: ProcessedSeriesMeta[];
  rows: ProcessedChartRow[];
  pieSlices: ProcessedPieSlice[];
  pieTotal: number;
  truncatedCount: number;
}
