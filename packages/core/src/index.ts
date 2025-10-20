/**
 * BehaviorShield Core
 * Framework-agnostic behavioral detection and analysis
 */

// Types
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
} from './types';

// Detectors
export { MouseDetector } from './detectors/MouseDetector';
export type { MouseDetectorConfig } from './detectors/MouseDetector';

// Analyzers
export { RiskAnalyzer } from './analyzers/RiskAnalyzer';
export type { RiskAnalyzerConfig } from './analyzers/RiskAnalyzer';

// Utilities
export {
  distance,
  velocity,
  angle,
  variance,
  standardDeviation,
  coefficientOfVariation,
  normalize,
  pathSmoothness,
  curvature,
} from './utils/math';
