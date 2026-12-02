import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartConfig, ProcessedChartResult } from '../types/chart';
import { formatNumericValue } from '../utils/dataProcessing';

interface BarChartViewProps {
  data: ProcessedChartResult;
  config: ChartConfig;
  height?: number;
}

export const BarChartView: React.FC<BarChartViewProps> = React.memo(
  ({ data, config, height = 380 }) => {
    const isHorizontal = config.barOrientation === 'horizontal';
    const xLabelOffset = config.showXAxis ? 18 : 0;
    const hasXTitle = config.showXAxis && config.xAxisTitle.trim().length > 0;
    const hasYTitle = config.showYAxis && config.yAxisTitle.trim().length > 0;

    const margin = {
      top: config.showDataLabels ? 24 : 14,
      right: isHorizontal && config.showDataLabels ? 44 : 20,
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
          <BarChart
            data={data.rows}
            layout={isHorizontal ? 'vertical' : 'horizontal'}
            margin={margin}
          >
            {config.showGrid && (
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridColor}
                vertical={isHorizontal}
                horizontal={!isHorizontal}
              />
            )}

            {isHorizontal ? (
              <>
                <XAxis
                  type="number"
                  hide={!config.showXAxis}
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
                    hasXTitle
                      ? {
                          value: config.xAxisTitle,
                          position: 'insideBottom',
                          offset: -xLabelOffset,
                          fill: config.axisLabelColor,
                          fontSize: config.axisFontSize,
                          fontWeight: 500,
                        }
                      : undefined
                  }
                />
                <YAxis
                  type="category"
                  dataKey="__category"
                  hide={!config.showYAxis}
                  width={96}
                  tick={{
                    fill: config.axisLabelColor,
                    fontSize: config.axisFontSize,
                  }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={{ stroke: gridColor }}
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
              </>
            ) : (
              <>
                <XAxis
                  type="category"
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
                          offset: -xLabelOffset,
                          fill: config.axisLabelColor,
                          fontSize: config.axisFontSize,
                          fontWeight: 500,
                        }
                      : undefined
                  }
                />
                <YAxis
                  type="number"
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
              </>
            )}

            {config.showTooltip && (
              <Tooltip
                cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }}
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
              <Bar
                key={series.columnId}
                dataKey={series.columnId}
                name={series.columnId}
                fill={series.color}
                barSize={config.barSize > 0 ? config.barSize : undefined}
                radius={
                  isHorizontal
                    ? [0, config.barRadius, config.barRadius, 0]
                    : [config.barRadius, config.barRadius, 0, 0]
                }
                isAnimationActive={false}
              >
                {config.showDataLabels && (
                  <LabelList
                    dataKey={series.columnId}
                    position={isHorizontal ? 'right' : 'top'}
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
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }
);

BarChartView.displayName = 'BarChartView';
