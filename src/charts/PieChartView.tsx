import React from 'react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { ChartConfig, ProcessedChartResult, ProcessedPieSlice } from '../types/chart';
import { formatNumericValue } from '../utils/dataProcessing';

interface PieChartViewProps {
  data: ProcessedChartResult;
  config: ChartConfig;
  height?: number;
}

interface CustomLabelProps {
  cx?: number;
  cy?: number;
  midAngle?: number;
  outerRadius?: number;
  percent?: number;
  value?: number;
  payload?: ProcessedPieSlice;
}

export const PieChartView: React.FC<PieChartViewProps> = React.memo(
  ({ data, config, height = 380 }) => {
    const showLabel = config.pieLabelMode !== 'none';

    const renderSliceLabel = (props: CustomLabelProps) => {
      if (!showLabel) return null;
      const { cx = 0, cy = 0, midAngle = 0, outerRadius = 0, value = 0, payload } = props;
      const RADIAN = Math.PI / 180;
      const radius = outerRadius + 20;
      const x = cx + radius * Math.cos(-midAngle * RADIAN);
      const y = cy + radius * Math.sin(-midAngle * RADIAN);
      const pct = payload ? payload.percentage : 0;

      let text = '';
      if (config.pieLabelMode === 'percentage') {
        text = `${pct.toFixed(1)}%`;
      } else if (config.pieLabelMode === 'value') {
        text = formatNumericValue(value);
      } else if (config.pieLabelMode === 'both') {
        text = `${formatNumericValue(value)} (${pct.toFixed(1)}%)`;
      }

      return (
        <text
          x={x}
          y={y}
          fill={config.legendTextColor || '#334155'}
          textAnchor={x > cx ? 'start' : 'end'}
          dominantBaseline="central"
          fontSize={Math.max(11, config.legendFontSize)}
          fontWeight={500}
        >
          {text}
        </text>
      );
    };

    const outerRadiusPct = showLabel ? '72%' : '84%';
    const innerRadiusPct =
      config.pieInnerRadius > 0 ? `${Math.min(config.pieInnerRadius, 55)}%` : 0;

    return (
      <div className="w-full" style={{ height: `${height}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.pieSlices}
              dataKey="value"
              nameKey="displayLabel"
              cx="50%"
              cy="50%"
              outerRadius={outerRadiusPct}
              innerRadius={innerRadiusPct}
              paddingAngle={data.pieSlices.length > 1 ? 1.5 : 0}
              label={showLabel ? renderSliceLabel : false}
              labelLine={
                showLabel
                  ? {
                      stroke: config.legendTextColor || '#64748B',
                      strokeOpacity: 0.45,
                      strokeWidth: 1,
                    }
                  : false
              }
              isAnimationActive={false}
            >
              {data.pieSlices.map((slice) => (
                <Cell
                  key={slice.rowId}
                  fill={slice.color}
                  stroke={config.backgroundColor || '#FFFFFF'}
                  strokeWidth={2}
                />
              ))}
            </Pie>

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
                itemStyle={{ color: '#F8FAFC' }}
                formatter={(value, _name, item) => {
                  const num = typeof value === 'number' ? value : 0;
                  const payload = item?.payload as ProcessedPieSlice | undefined;
                  const pct = payload?.percentage ?? 0;
                  return [
                    `${formatNumericValue(num)} (${pct.toFixed(1)}%)`,
                    payload?.displayLabel ?? '',
                  ];
                }}
              />
            )}
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }
);

PieChartView.displayName = 'PieChartView';
