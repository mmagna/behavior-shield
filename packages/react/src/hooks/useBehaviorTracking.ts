/**
 * useBehaviorTracking - React hook for tracking user behavior
 *
 * Automatically tracks mouse, keyboard, and device data
 * and provides real-time risk assessment
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import {
  MouseDetector,
  RiskAnalyzer,
  type BehaviorProfile,
  type RiskAssessment,
  type TrackerConfig,
  type HeatmapPoint,
} from '@behavior-shield/core';

export interface UseBehaviorTrackingOptions extends TrackerConfig {
  /** Element to attach listeners to (default: document) */
  targetElement?: HTMLElement | null;
  /** Update interval for risk score in ms (default: 1000) */
  updateInterval?: number;
  /** Auto-start tracking (default: true) */
  autoStart?: boolean;
}

export interface UseBehaviorTrackingResult {
  /** Current risk score (0-100) */
  riskScore: number;
  /** Full risk assessment */
  riskAssessment: RiskAssessment | null;
  /** Current behavior profile */
  profile: BehaviorProfile;
  /** Heatmap data points */
  heatmapData: HeatmapPoint[];
  /** Whether tracking is active */
  isTracking: boolean;
  /** Start tracking */
  startTracking: () => void;
  /** Stop tracking */
  stopTracking: () => void;
  /** Reset all data */
  reset: () => void;
  /** Manually trigger classification */
  classify: () => RiskAssessment;
}

export function useBehaviorTracking(
  options: UseBehaviorTrackingOptions = {}
): UseBehaviorTrackingResult {
  const {
    targetElement,
    trackMouse = true,
    trackKeyboard: _trackKeyboard = false, // TODO: implement keyboard tracking
    trackDevice: _trackDevice = false, // TODO: implement device fingerprinting
    rules = [],
    samplingRate = 1,
    updateInterval = 1000,
    autoStart = true,
    debug = false,
  } = options;

  // Detectors and analyzers
  const mouseDetectorRef = useRef<MouseDetector | null>(null);
  const riskAnalyzerRef = useRef<RiskAnalyzer | null>(null);
  const sessionIdRef = useRef<string>(generateSessionId());

  // State
  const [riskScore, setRiskScore] = useState(0);
  const [riskAssessment, setRiskAssessment] = useState<RiskAssessment | null>(null);
  const [heatmapData, setHeatmapData] = useState<HeatmapPoint[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [profile, setProfile] = useState<BehaviorProfile>(createEmptyProfile());

  // Initialize detectors
  useEffect(() => {
    if (trackMouse) {
      mouseDetectorRef.current = new MouseDetector({
        enableHeatmap: true,
      });
    }

    riskAnalyzerRef.current = new RiskAnalyzer({
      rules,
      debug,
    });
  }, [trackMouse, rules, debug]);

  // Mouse event handlers
  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      if (!isTracking || !mouseDetectorRef.current || Math.random() > samplingRate) return;

      mouseDetectorRef.current.track({
        x: event.clientX,
        y: event.clientY,
        type: 'move',
      });
    },
    [isTracking, samplingRate]
  );

  const handleMouseClick = useCallback(
    (event: MouseEvent) => {
      if (!isTracking || !mouseDetectorRef.current) return;

      mouseDetectorRef.current.track({
        x: event.clientX,
        y: event.clientY,
        type: 'click',
        button: event.button,
      });
    },
    [isTracking]
  );

  const handleMouseDown = useCallback(
    (event: MouseEvent) => {
      if (!isTracking || !mouseDetectorRef.current) return;

      mouseDetectorRef.current.track({
        x: event.clientX,
        y: event.clientY,
        type: 'down',
        button: event.button,
      });
    },
    [isTracking]
  );

  const handleMouseUp = useCallback(
    (event: MouseEvent) => {
      if (!isTracking || !mouseDetectorRef.current) return;

      mouseDetectorRef.current.track({
        x: event.clientX,
        y: event.clientY,
        type: 'up',
        button: event.button,
      });
    },
    [isTracking]
  );

  // Attach/detach event listeners
  useEffect(() => {
    if (!isTracking || !trackMouse) return;

    const target = targetElement || document;

    target.addEventListener('mousemove', handleMouseMove as any);
    target.addEventListener('click', handleMouseClick as any);
    target.addEventListener('mousedown', handleMouseDown as any);
    target.addEventListener('mouseup', handleMouseUp as any);

    return () => {
      target.removeEventListener('mousemove', handleMouseMove as any);
      target.removeEventListener('click', handleMouseClick as any);
      target.removeEventListener('mousedown', handleMouseDown as any);
      target.removeEventListener('mouseup', handleMouseUp as any);
    };
  }, [
    isTracking,
    trackMouse,
    targetElement,
    handleMouseMove,
    handleMouseClick,
    handleMouseDown,
    handleMouseUp,
  ]);

  // Periodic risk assessment update
  useEffect(() => {
    if (!isTracking) return;

    const interval = setInterval(() => {
      updateProfile();
    }, updateInterval);

    return () => clearInterval(interval);
  }, [isTracking, updateInterval]);

  // Update profile and calculate risk
  const updateProfile = useCallback(() => {
    const currentProfile: BehaviorProfile = {
      mouse: mouseDetectorRef.current?.getMetrics() ?? null,
      keyboard: null, // TODO: Add keyboard tracking
      device: null, // TODO: Add device fingerprinting
      startTime: profile.startTime || Date.now(),
      lastUpdateTime: Date.now(),
      sessionId: sessionIdRef.current,
    };

    setProfile(currentProfile);

    if (riskAnalyzerRef.current) {
      const assessment = riskAnalyzerRef.current.analyze(currentProfile);
      setRiskScore(assessment.score);
      setRiskAssessment(assessment);
    }

    if (mouseDetectorRef.current) {
      setHeatmapData(mouseDetectorRef.current.getHeatmapData());
    }
  }, [profile.startTime]);

  // Start tracking
  const startTracking = useCallback(() => {
    setIsTracking(true);
    if (debug) {
      console.log('[BehaviorShield] Tracking started');
    }
  }, [debug]);

  // Stop tracking
  const stopTracking = useCallback(() => {
    setIsTracking(false);
    if (debug) {
      console.log('[BehaviorShield] Tracking stopped');
    }
  }, [debug]);

  // Reset all data
  const reset = useCallback(() => {
    mouseDetectorRef.current?.reset();
    setRiskScore(0);
    setRiskAssessment(null);
    setHeatmapData([]);
    setProfile(createEmptyProfile());
    sessionIdRef.current = generateSessionId();

    if (debug) {
      console.log('[BehaviorShield] Data reset');
    }
  }, [debug]);

  // Manual classification
  const classify = useCallback((): RiskAssessment => {
    updateProfile();
    return riskAssessment || createEmptyAssessment();
  }, [riskAssessment, updateProfile]);

  // Auto-start
  useEffect(() => {
    if (autoStart) {
      startTracking();
    }
  }, [autoStart, startTracking]);

  return {
    riskScore,
    riskAssessment,
    profile,
    heatmapData,
    isTracking,
    startTracking,
    stopTracking,
    reset,
    classify,
  };
}

/**
 * Helper function to generate unique session ID
 */
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create empty behavior profile
 */
function createEmptyProfile(): BehaviorProfile {
  return {
    mouse: null,
    keyboard: null,
    device: null,
    startTime: Date.now(),
    lastUpdateTime: Date.now(),
    sessionId: generateSessionId(),
  };
}

/**
 * Create empty risk assessment
 */
function createEmptyAssessment(): RiskAssessment {
  return {
    score: 0,
    level: 'low',
    factors: [],
    recommendations: [],
    confidence: 0,
  };
}
