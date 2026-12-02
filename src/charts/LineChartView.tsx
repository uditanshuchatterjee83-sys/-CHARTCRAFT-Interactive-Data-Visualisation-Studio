import React from 'react';
import {
  CartesianGrid,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartConfig, ProcessedChartResult } from '../types/chart';
import { formatNumericValue } from '../utils/dataProcessing';

interface LineChartViewProps {
  data: ProcessedChartResult;
  config: ChartConfig;
  height?: number;
}

export const LineChartView: React.FC<LineChartViewProps> = React.memo(
  ({ data, config, height = 380 }) => {
    const hasXTitle = config.showXAxis && config.xAxisTitle.trim().length > 0;
    const hasYTitle = config.showYAxis && config.yAxisTitle.trim().length > 0;

    const margin = {
      top: config.showDataLabels ? 24 : 16,
      right: 24,
      bottom: hasXTitle ? 38 : 16,
      left: hasYTitle ? 24 : 8,
    };

    const labelMap = new Map(
      data.series.map((s) => [s.columnId, s.displayLabel])
    );

    const gridColor =
      config.axisLabelColor.toLowerCase() === '#ffffff' ||
      config.axisLabelColor.toLowerCase() === '#e2e8f0'
        ? 'rgba(226, 232, 240, 0.16)'
        : 'rgba(148, 163, 184, 0.25)';

    return (
      <div className="w-full" style={{ height: `${height}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data.rows} margin={margin}>
            {config.showGrid && (
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridColor}
                vertical={false}
              />
            )}

            <XAxis
              dataKey="__category"
              hide={!config.showXAxis}
              tick={{
                fill: config.axisLabelColor,
                fontSize: config.axisFontSize,
              }}
              axisLine={{ stroke: gridColor }}
              tickLine={{ stroke: gridColor }}
              label={
                hasXTitle
                  ? {
                      value: config.xAxisTitle,
                      position: 'insideBottom',
                      offset: -18,
                      fill: config.axisLabelColor,
                      fontSize: config.axisFontSize,
                      fontWeight: 500,
                    }
                  : undefined
              }
            />

            <YAxis
              hide={!config.showYAxis}
              tick={{
                fill: config.axisLabelColor,
                fontSize: config.axisFontSize,
              }}
              axisLine={{ stroke: gridColor }}
              tickLine={{ stroke: gridColor }}
              tickFormatter={(v) =>
                typeof v === 'number' ? formatNumericValue(v) : String(v)
              }
              label={
                hasYTitle
                  ? {
                      value: config.yAxisTitle,
                      angle: -90,
                      position: 'insideLeft',
                      offset: -10,
                      style: { textAnchor: 'middle' },
                      fill: config.axisLabelColor,
                      fontSize: config.axisFontSize,
                      fontWeight: 500,
                    }
                  : undefined
              }
            />

            {config.showTooltip && (
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#F8FAFC',
                  fontSize: '12px',
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.2)',
                }}
                labelStyle={{
                  color: '#CBD5E1',
                  fontWeight: 600,
                  marginBottom: '4px',
                }}
                itemStyle={{ color: '#F8FAFC' }}
                formatter={(value, name) => {
                  const key = name !== undefined ? String(name) : '';
                  return [
                    typeof value === 'number' ? formatNumericValue(value) : 'Missing',
                    labelMap.get(key) ?? key,
                  ];
                }}
              />
            )}

            {data.series.map((series) => (
              <Line
                key={series.columnId}
                type={config.lineCurve}
                dataKey={series.columnId}
                name={series.columnId}
                stroke={series.color}
                strokeWidth={config.lineStrokeWidth}
                dot={
                  config.showDataPoints
                    ? {
                        r: Math.max(3, config.lineStrokeWidth + 1.2),
                        fill: series.color,
                        stroke: config.backgroundColor || '#FFFFFF',
                        strokeWidth: 1.5,
                      }
                    : false
                }
                activeDot={{
                  r: Math.max(5, config.lineStrokeWidth + 2.5),
                  fill: series.color,
                  stroke: '#FFFFFF',
                  strokeWidth: 2,
                }}
                connectNulls={false}
                isAnimationActive={false}
              >
                {config.showDataLabels && (
                  <LabelList
                    dataKey={series.columnId}
                    position="top"
                    offset={10}
                    formatter={(val: unknown) =>
                      typeof val === 'number' ? formatNumericValue(val) : ''
                    }
                    style={{
                      fill: config.axisLabelColor,
                      fontSize: Math.max(10, config.axisFontSize - 1),
                      fontWeight: 500,
                    }}
                  />
                )}
              </Line>
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }
);

LineChartView.displayName = 'LineChartView';
