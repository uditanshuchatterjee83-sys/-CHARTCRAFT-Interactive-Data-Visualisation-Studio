import React from 'react';
import { LegendPosition } from '../types/chart';

export interface LegendItemEntry {
  id: string;
  label: string;
  color: string;
  meta?: string;
}

interface ChartLegendProps {
  items: LegendItemEntry[];
  position: LegendPosition;
  textColor: string;
  fontSize: number;
}

export const ChartLegend: React.FC<ChartLegendProps> = React.memo(
  ({ items, position, textColor, fontSize }) => {
    if (items.length === 0) return null;

    const isVertical = position === 'left' || position === 'right';

    return (
      <div
        role="list"
        aria-label="Chart legend"
        className={
          isVertical
            ? 'flex flex-col justify-center gap-2 shrink-0 max-w-[180px] py-2'
            : 'flex flex-wrap items-center justify-center gap-x-5 gap-y-2 py-2'
        }
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="listitem"
            className="flex items-center gap-2 min-w-0"
          >
            <span
              className="inline-block w-3 h-3 rounded-xs shrink-0"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            <span
              className="truncate font-medium leading-tight"
              style={{
                color: textColor,
                fontSize: `${fontSize}px`,
              }}
              title={item.label}
            >
              {item.label}
            </span>
            {item.meta && (
              <span
                className="font-mono tabular-nums opacity-70 shrink-0"
                style={{
                  color: textColor,
                  fontSize: `${Math.max(10, fontSize - 1)}px`,
                }}
              >
                {item.meta}
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }
);

ChartLegend.displayName = 'ChartLegend';
