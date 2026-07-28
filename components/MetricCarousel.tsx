import React from 'react';
import type { Metric } from '../types';
import { MetricCounter } from './MetricCounter';
import { SnapCarousel } from './SnapCarousel';

// Numeric metric tiles (value on top, label underneath) in a 3-per-view
// slider. Tiles with a description become click-to-expand popovers.
export const MetricCarousel: React.FC<{ metrics: Metric[] }> = ({ metrics }) => {
  if (metrics.length === 0) return null;
  return (
    <SnapCarousel
      ariaLabel="Result metrics"
      items={metrics.map((metric, idx) => (
        <MetricCounter key={idx} metric={metric} expandable />
      ))}
    />
  );
};
