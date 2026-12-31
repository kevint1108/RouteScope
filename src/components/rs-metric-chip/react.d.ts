import type { HTMLAttributes, RefAttributes } from 'react';
import type { RsMetricChip } from './RsMetricChip';

interface RsMetricChipProps extends HTMLAttributes<RsMetricChip>, RefAttributes<RsMetricChip> {
  label: string;
  value: string | number;
  unit?: string;
  tone?: 'neutral' | 'positive' | 'warning';
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'rs-metric-chip': RsMetricChipProps;
    }
  }
}
