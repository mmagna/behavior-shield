/**
 * Mathematical utility functions for behavior analysis
 */

/**
 * Calculate Euclidean distance between two points
 */
export function distance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
}

/**
 * Calculate velocity between two points in pixels per second
 */
export function velocity(
  x1: number,
  y1: number,
  t1: number,
  x2: number,
  y2: number,
  t2: number
): number {
  const dist = distance(x1, y1, x2, y2);
  const timeDelta = (t2 - t1) / 1000; // Convert to seconds
  return timeDelta > 0 ? dist / timeDelta : 0;
}

/**
 * Calculate angle between three points (in radians)
 * Used to detect straight vs curved movements
 */
export function angle(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number
): number {
  const v1x = x1 - x2;
  const v1y = y1 - y2;
  const v2x = x3 - x2;
  const v2y = y3 - y2;

  const dot = v1x * v2x + v1y * v2y;
  const mag1 = Math.sqrt(v1x * v1x + v1y * v1y);
  const mag2 = Math.sqrt(v2x * v2x + v2y * v2y);

  if (mag1 === 0 || mag2 === 0) return 0;

  const cosAngle = dot / (mag1 * mag2);
  return Math.acos(Math.max(-1, Math.min(1, cosAngle)));
}

/**
 * Calculate variance of an array of numbers
 */
export function variance(values: number[]): number {
  if (values.length === 0) return 0;

  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
  return squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
}

/**
 * Calculate standard deviation
 */
export function standardDeviation(values: number[]): number {
  return Math.sqrt(variance(values));
}

/**
 * Calculate coefficient of variation (CV)
 * Used to measure consistency - lower CV means more bot-like behavior
 */
export function coefficientOfVariation(values: number[]): number {
  if (values.length === 0) return 0;

  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  if (mean === 0) return 0;

  const sd = standardDeviation(values);
  return sd / mean;
}

/**
 * Normalize a value to a 0-1 range
 */
export function normalize(value: number, min: number, max: number): number {
  if (max === min) return 0;
  return Math.max(0, Math.min(1, (value - min) / (max - min)));
}

/**
 * Calculate smoothness of a path (0-1, higher = smoother)
 * Based on angle changes between consecutive segments
 */
export function pathSmoothness(points: Array<{ x: number; y: number }>): number {
  if (points.length < 3) return 1;

  const angles: number[] = [];
  for (let i = 0; i < points.length - 2; i++) {
    const ang = angle(
      points[i].x,
      points[i].y,
      points[i + 1].x,
      points[i + 1].y,
      points[i + 2].x,
      points[i + 2].y
    );
    angles.push(ang);
  }

  // Lower variance in angles = smoother path
  const angleVariance = variance(angles);
  // Normalize: very smooth paths have variance near 0, jerky paths have higher variance
  // Typical human movement has variance around 0.5-1.5 radians
  return 1 - normalize(angleVariance, 0, 2);
}

/**
 * Detect if movement is linear (bot-like) vs curved (human-like)
 * Returns curvature score (0 = perfectly linear, 1 = highly curved)
 */
export function curvature(points: Array<{ x: number; y: number }>): number {
  if (points.length < 3) return 0;

  const angles: number[] = [];
  for (let i = 0; i < points.length - 2; i++) {
    const ang = angle(
      points[i].x,
      points[i].y,
      points[i + 1].x,
      points[i + 1].y,
      points[i + 2].x,
      points[i + 2].y
    );
    angles.push(Math.abs(ang - Math.PI)); // Deviation from straight line
  }

  const avgDeviation = angles.reduce((sum, a) => sum + a, 0) / angles.length;
  return normalize(avgDeviation, 0, Math.PI / 2);
}
