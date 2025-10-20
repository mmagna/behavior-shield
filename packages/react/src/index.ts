/**
 * BehaviorShield React
 * React hooks and components for behavioral detection
 */

// Re-export core types
export type {
  MouseEvent,
  KeyboardEvent,
  MouseMetrics,
  KeyboardMetrics,
  DeviceFingerprint,
  BehaviorProfile,
  RiskAssessment,
  RiskFactor,
  DetectionRule,
  TrackerConfig,
  HeatmapPoint,
  Anomaly,
  ClickPattern,
} from '@behavior-shield/core';

// Hooks
export { useBehaviorTracking } from './hooks/useBehaviorTracking';
export type {
  UseBehaviorTrackingOptions,
  UseBehaviorTrackingResult,
} from './hooks/useBehaviorTracking';

// Components
export { HeatMap } from './components/HeatMap';
export type { HeatMapProps } from './components/HeatMap';

export { RiskMeter } from './components/RiskMeter';
export type { RiskMeterProps } from './components/RiskMeter';
