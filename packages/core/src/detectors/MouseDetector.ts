/**
 * MouseDetector - Tracks and analyzes mouse behavior
 *
 * Detects suspicious patterns such as:
 * - Linear movements (bot-like)
 * - Unnaturally fast movements
 * - Repetitive click patterns
 * - Lack of hesitation before important actions
 */

import type { MouseEvent, MouseMetrics, ClickPattern, HeatmapPoint } from '../types';
import {
  velocity,
  pathSmoothness,
  curvature,
  distance,
} from '../utils/math';

export interface MouseDetectorConfig {
  /** Maximum events to keep in memory */
  maxEvents?: number;
  /** Minimum movement distance to track (px) */
  minDistance?: number;
  /** Click proximity threshold for pattern detection (px) */
  clickProximityThreshold?: number;
  /** Enable heatmap generation */
  enableHeatmap?: boolean;
  /** Heatmap resolution (px) */
  heatmapResolution?: number;
}

export class MouseDetector {
  private events: MouseEvent[] = [];
  private clickPatterns: Map<string, ClickPattern> = new Map();
  private heatmapPoints: HeatmapPoint[] = [];
  private config: Required<MouseDetectorConfig>;

  constructor(config: MouseDetectorConfig = {}) {
    this.config = {
      maxEvents: config.maxEvents ?? 1000,
      minDistance: config.minDistance ?? 2,
      clickProximityThreshold: config.clickProximityThreshold ?? 20,
      enableHeatmap: config.enableHeatmap ?? true,
      heatmapResolution: config.heatmapResolution ?? 10,
    };
  }

  /**
   * Track a mouse event
   */
  public track(event: Omit<MouseEvent, 'timestamp'>): void {
    const fullEvent: MouseEvent = {
      ...event,
      timestamp: Date.now(),
    };

    // Filter out micro-movements
    if (event.type === 'move') {
      if (this.events.length > 0) {
        const lastEvent = this.events[this.events.length - 1];
        const dist = distance(lastEvent.x, lastEvent.y, event.x, event.y);
        if (dist < this.config.minDistance) {
          return;
        }
      }
    }

    // Add to events buffer
    this.events.push(fullEvent);
    if (this.events.length > this.config.maxEvents) {
      this.events.shift();
    }

    // Track click patterns
    if (event.type === 'click') {
      this.trackClickPattern(fullEvent);
    }

    // Update heatmap
    if (this.config.enableHeatmap) {
      this.updateHeatmap(fullEvent);
    }
  }

  /**
   * Track click patterns to detect repetitive behavior
   */
  private trackClickPattern(event: MouseEvent): void {
    const gridX = Math.floor(event.x / this.config.clickProximityThreshold);
    const gridY = Math.floor(event.y / this.config.clickProximityThreshold);
    const key = `${gridX},${gridY}`;

    const existing = this.clickPatterns.get(key);
    if (existing) {
      existing.count++;
      existing.timestamps.push(event.timestamp);
    } else {
      this.clickPatterns.set(key, {
        x: event.x,
        y: event.y,
        count: 1,
        timestamps: [event.timestamp],
      });
    }
  }

  /**
   * Update heatmap data
   */
  private updateHeatmap(event: MouseEvent): void {
    const gridX = Math.floor(event.x / this.config.heatmapResolution);
    const gridY = Math.floor(event.y / this.config.heatmapResolution);

    const existingPoint = this.heatmapPoints.find(
      p =>
        Math.floor(p.x / this.config.heatmapResolution) === gridX &&
        Math.floor(p.y / this.config.heatmapResolution) === gridY
    );

    if (existingPoint) {
      existingPoint.intensity += event.type === 'click' ? 5 : 1;
      existingPoint.timestamp = event.timestamp;
    } else {
      this.heatmapPoints.push({
        x: event.x,
        y: event.y,
        intensity: event.type === 'click' ? 5 : 1,
        timestamp: event.timestamp,
      });
    }
  }

  /**
   * Calculate comprehensive mouse behavior metrics
   */
  public getMetrics(): MouseMetrics {
    if (this.events.length < 2) {
      return this.getEmptyMetrics();
    }

    const moveEvents = this.events.filter(e => e.type === 'move');
    const clickEvents = this.events.filter(e => e.type === 'click');

    // Calculate velocities
    const velocities: number[] = [];
    for (let i = 1; i < moveEvents.length; i++) {
      const prev = moveEvents[i - 1];
      const curr = moveEvents[i];
      const vel = velocity(
        prev.x,
        prev.y,
        prev.timestamp,
        curr.x,
        curr.y,
        curr.timestamp
      );
      if (vel > 0 && vel < 10000) {
        // Filter out impossible velocities
        velocities.push(vel);
      }
    }

    const avgVelocity =
      velocities.length > 0
        ? velocities.reduce((sum, v) => sum + v, 0) / velocities.length
        : 0;
    const maxVelocity = velocities.length > 0 ? Math.max(...velocities) : 0;

    // Calculate path metrics
    const points = moveEvents.map(e => ({ x: e.x, y: e.y }));
    const smoothness = pathSmoothness(points);
    const curvatureScore = curvature(points);

    // Calculate hesitation (time between last move and click)
    const hesitations: number[] = [];
    for (const clickEvent of clickEvents) {
      const lastMove = moveEvents
        .filter(e => e.timestamp < clickEvent.timestamp)
        .pop();
      if (lastMove) {
        hesitations.push(clickEvent.timestamp - lastMove.timestamp);
      }
    }
    const avgHesitation =
      hesitations.length > 0
        ? hesitations.reduce((sum, h) => sum + h, 0) / hesitations.length
        : 0;

    return {
      avgVelocity,
      maxVelocity,
      curvature: curvatureScore,
      avgHesitation,
      eventCount: this.events.length,
      clickPatterns: Array.from(this.clickPatterns.values()),
      smoothness,
    };
  }

  /**
   * Get heatmap data for visualization
   */
  public getHeatmapData(): HeatmapPoint[] {
    return [...this.heatmapPoints];
  }

  /**
   * Get recent mouse events
   */
  public getEvents(limit?: number): MouseEvent[] {
    const events = [...this.events];
    return limit ? events.slice(-limit) : events;
  }

  /**
   * Detect specific anomalies in mouse behavior
   */
  public detectAnomalies(): Array<{ type: string; severity: 'low' | 'medium' | 'high'; description: string }> {
    const anomalies: Array<{ type: string; severity: 'low' | 'medium' | 'high'; description: string }> = [];
    const metrics = this.getMetrics();

    // Check for unnaturally high velocity (bot-like)
    if (metrics.avgVelocity > 2000) {
      anomalies.push({
        type: 'high_velocity',
        severity: 'high',
        description: `Average velocity ${Math.round(metrics.avgVelocity)} px/s is suspiciously high`,
      });
    }

    // Check for perfectly linear movements (bot-like)
    if (metrics.curvature < 0.1 && metrics.eventCount > 10) {
      anomalies.push({
        type: 'linear_movement',
        severity: 'high',
        description: 'Movement patterns are unnaturally linear',
      });
    }

    // Check for lack of hesitation (bot-like)
    if (metrics.avgHesitation < 50 && metrics.clickPatterns.length > 3) {
      anomalies.push({
        type: 'no_hesitation',
        severity: 'medium',
        description: `Very low hesitation before clicks (${Math.round(metrics.avgHesitation)}ms)`,
      });
    }

    // Check for repetitive click patterns
    const repetitiveClicks = metrics.clickPatterns.filter(p => p.count > 5);
    if (repetitiveClicks.length > 0) {
      anomalies.push({
        type: 'repetitive_clicks',
        severity: 'medium',
        description: `${repetitiveClicks.length} repetitive click pattern(s) detected`,
      });
    }

    // Check for unnatural smoothness (too perfect = bot)
    if (metrics.smoothness > 0.95 && metrics.eventCount > 20) {
      anomalies.push({
        type: 'perfect_smoothness',
        severity: 'medium',
        description: 'Movement is unnaturally smooth',
      });
    }

    return anomalies;
  }

  /**
   * Clear all tracked data
   */
  public reset(): void {
    this.events = [];
    this.clickPatterns.clear();
    this.heatmapPoints = [];
  }

  /**
   * Get empty metrics object
   */
  private getEmptyMetrics(): MouseMetrics {
    return {
      avgVelocity: 0,
      maxVelocity: 0,
      curvature: 0,
      avgHesitation: 0,
      eventCount: 0,
      clickPatterns: [],
      smoothness: 0,
    };
  }
}
