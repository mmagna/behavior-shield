/**
 * Core type definitions for BehaviorShield
 */

/**
 * Mouse movement event data
 */
export interface MouseEvent {
  x: number;
  y: number;
  timestamp: number;
  type: 'move' | 'click' | 'down' | 'up';
  button?: number;
}

/**
 * Keyboard event data
 */
export interface KeyboardEvent {
  key: string;
  timestamp: number;
  type: 'keydown' | 'keyup';
  isPaste?: boolean;
}

/**
 * Mouse behavior metrics
 */
export interface MouseMetrics {
  /** Average velocity in pixels per second */
  avgVelocity: number;
  /** Maximum velocity observed */
  maxVelocity: number;
  /** Ratio of curved to linear movements (0-1) */
  curvature: number;
  /** Average time spent before clicking (hesitation) */
  avgHesitation: number;
  /** Number of events tracked */
  eventCount: number;
  /** Click patterns (same position clicks) */
  clickPatterns: ClickPattern[];
  /** Movement smoothness (0-1, 0 = jerky, 1 = smooth) */
  smoothness: number;
}

/**
 * Click pattern data
 */
export interface ClickPattern {
  x: number;
  y: number;
  count: number;
  timestamps: number[];
}

/**
 * Keyboard behavior metrics
 */
export interface KeyboardMetrics {
  /** Words per minute */
  wpm: number;
  /** Average time between keystrokes (ms) */
  avgKeystrokeInterval: number;
  /** Typing rhythm variance (lower = more consistent/bot-like) */
  rhythmVariance: number;
  /** Number of paste events detected */
  pasteCount: number;
  /** Number of events tracked */
  eventCount: number;
}

/**
 * Device fingerprint data
 */
export interface DeviceFingerprint {
  /** Unique device ID */
  deviceId: string;
  /** Browser fingerprint */
  browserFingerprint: string;
  /** Canvas fingerprint */
  canvasFingerprint?: string;
  /** WebGL fingerprint */
  webglFingerprint?: string;
  /** Screen resolution */
  screenResolution: string;
  /** Timezone */
  timezone: string;
  /** Language */
  language: string;
  /** Platform */
  platform: string;
  /** User agent */
  userAgent: string;
}

/**
 * Behavioral profile
 */
export interface BehaviorProfile {
  mouse: MouseMetrics | null;
  keyboard: KeyboardMetrics | null;
  device: DeviceFingerprint | null;
  startTime: number;
  lastUpdateTime: number;
  sessionId: string;
}

/**
 * Risk assessment result
 */
export interface RiskAssessment {
  /** Overall risk score (0-100) */
  score: number;
  /** Risk level classification */
  level: 'low' | 'medium' | 'high' | 'critical';
  /** Individual risk factors */
  factors: RiskFactor[];
  /** Recommended actions */
  recommendations: string[];
  /** Confidence in the assessment (0-1) */
  confidence: number;
}

/**
 * Individual risk factor
 */
export interface RiskFactor {
  /** Factor name */
  name: string;
  /** Factor score contribution (0-100) */
  score: number;
  /** Weight in overall score (0-1) */
  weight: number;
  /** Description of the risk */
  description: string;
  /** Severity level */
  severity: 'low' | 'medium' | 'high';
}

/**
 * Detection rule configuration
 */
export interface DetectionRule {
  /** Rule name */
  name: string;
  /** Rule description */
  description: string;
  /** Weight in final score (0-1) */
  weight: number;
  /** Evaluation function */
  evaluate: (profile: BehaviorProfile) => number;
  /** Enabled state */
  enabled: boolean;
}

/**
 * Tracker configuration
 */
export interface TrackerConfig {
  /** Enable mouse tracking */
  trackMouse?: boolean;
  /** Enable keyboard tracking */
  trackKeyboard?: boolean;
  /** Enable device fingerprinting */
  trackDevice?: boolean;
  /** Custom detection rules */
  rules?: DetectionRule[];
  /** Sampling rate (0-1, 1 = track all events) */
  samplingRate?: number;
  /** Session timeout in milliseconds */
  sessionTimeout?: number;
  /** Enable debug logging */
  debug?: boolean;
}

/**
 * Heatmap data point
 */
export interface HeatmapPoint {
  x: number;
  y: number;
  intensity: number;
  timestamp: number;
}

/**
 * Anomaly detection result
 */
export interface Anomaly {
  type: 'mouse' | 'keyboard' | 'device' | 'geo';
  severity: 'low' | 'medium' | 'high';
  description: string;
  timestamp: number;
  metadata: Record<string, unknown>;
}
