/**
 * RiskAnalyzer - Calculates risk scores based on behavioral metrics
 *
 * Combines multiple detection signals into a unified risk assessment
 */

import type {
  BehaviorProfile,
  RiskAssessment,
  RiskFactor,
  DetectionRule,
} from '../types';

export interface RiskAnalyzerConfig {
  /** Custom detection rules */
  rules?: DetectionRule[];
  /** Minimum confidence threshold (0-1) */
  minConfidence?: number;
  /** Enable debug logging */
  debug?: boolean;
}

export class RiskAnalyzer {
  private rules: DetectionRule[];
  private config: Required<RiskAnalyzerConfig>;

  constructor(config: RiskAnalyzerConfig = {}) {
    this.config = {
      rules: config.rules ?? [],
      minConfidence: config.minConfidence ?? 0.5,
      debug: config.debug ?? false,
    };

    // Initialize with default rules
    this.rules = [...this.getDefaultRules(), ...this.config.rules];
  }

  /**
   * Analyze a behavior profile and generate risk assessment
   */
  public analyze(profile: BehaviorProfile): RiskAssessment {
    const factors: RiskFactor[] = [];

    // Evaluate each enabled rule
    for (const rule of this.rules) {
      if (!rule.enabled) continue;

      const score = rule.evaluate(profile);
      if (score > 0) {
        factors.push({
          name: rule.name,
          score,
          weight: rule.weight,
          description: rule.description,
          severity: this.getSeverity(score),
        });
      }
    }

    // Calculate weighted overall score
    const totalWeight = factors.reduce((sum, f) => sum + f.weight, 0);
    const weightedScore =
      totalWeight > 0
        ? factors.reduce((sum, f) => sum + f.score * f.weight, 0) / totalWeight
        : 0;

    // Calculate confidence based on data availability
    const confidence = this.calculateConfidence(profile);

    // Generate recommendations
    const recommendations = this.generateRecommendations(weightedScore, factors);

    if (this.config.debug) {
      console.log('[RiskAnalyzer] Analysis:', {
        score: weightedScore,
        factors,
        confidence,
        recommendations,
      });
    }

    return {
      score: Math.round(weightedScore),
      level: this.getRiskLevel(weightedScore),
      factors,
      recommendations,
      confidence,
    };
  }

  /**
   * Get default detection rules
   */
  private getDefaultRules(): DetectionRule[] {
    return [
      {
        name: 'high_velocity',
        description: 'Mouse movement velocity is suspiciously high',
        weight: 0.25,
        enabled: true,
        evaluate: (profile) => {
          if (!profile.mouse) return 0;
          // Human average: 500-1500 px/s, Bots: often > 2000 px/s
          const velocity = profile.mouse.avgVelocity;
          if (velocity > 3000) return 100;
          if (velocity > 2000) return 80;
          if (velocity > 1500) return 40;
          return 0;
        },
      },
      {
        name: 'linear_movement',
        description: 'Mouse movements are unnaturally linear',
        weight: 0.3,
        enabled: true,
        evaluate: (profile) => {
          if (!profile.mouse || profile.mouse.eventCount < 10) return 0;
          // Human movements are curved, bots are linear
          // Curvature: 0 = linear, 1 = curved
          const curvature = profile.mouse.curvature;
          if (curvature < 0.1) return 100;
          if (curvature < 0.2) return 70;
          if (curvature < 0.3) return 40;
          return 0;
        },
      },
      {
        name: 'no_hesitation',
        description: 'Lack of natural hesitation before clicks',
        weight: 0.2,
        enabled: true,
        evaluate: (profile) => {
          if (!profile.mouse || profile.mouse.clickPatterns.length === 0) return 0;
          // Humans hesitate 200-500ms before important clicks
          const hesitation = profile.mouse.avgHesitation;
          if (hesitation < 50) return 90;
          if (hesitation < 100) return 60;
          if (hesitation < 150) return 30;
          return 0;
        },
      },
      {
        name: 'repetitive_clicks',
        description: 'Repetitive clicking patterns detected',
        weight: 0.15,
        enabled: true,
        evaluate: (profile) => {
          if (!profile.mouse) return 0;
          const repetitive = profile.mouse.clickPatterns.filter(p => p.count > 5);
          if (repetitive.length > 3) return 80;
          if (repetitive.length > 1) return 50;
          if (repetitive.length > 0) return 25;
          return 0;
        },
      },
      {
        name: 'perfect_smoothness',
        description: 'Movement is unnaturally smooth (too perfect)',
        weight: 0.1,
        enabled: true,
        evaluate: (profile) => {
          if (!profile.mouse || profile.mouse.eventCount < 20) return 0;
          // Human movement has natural jitter
          // Smoothness: 0 = jerky, 1 = smooth
          const smoothness = profile.mouse.smoothness;
          if (smoothness > 0.98) return 85;
          if (smoothness > 0.95) return 60;
          if (smoothness > 0.92) return 30;
          return 0;
        },
      },
    ];
  }

  /**
   * Calculate confidence in the assessment
   */
  private calculateConfidence(profile: BehaviorProfile): number {
    let dataPoints = 0;
    let maxDataPoints = 0;

    // Mouse data
    maxDataPoints += 3;
    if (profile.mouse) {
      if (profile.mouse.eventCount > 20) dataPoints++;
      if (profile.mouse.eventCount > 50) dataPoints++;
      if (profile.mouse.clickPatterns.length > 3) dataPoints++;
    }

    // Keyboard data
    maxDataPoints += 2;
    if (profile.keyboard) {
      if (profile.keyboard.eventCount > 10) dataPoints++;
      if (profile.keyboard.eventCount > 30) dataPoints++;
    }

    // Device data
    maxDataPoints += 1;
    if (profile.device) {
      dataPoints++;
    }

    return dataPoints / maxDataPoints;
  }

  /**
   * Generate actionable recommendations
   */
  private generateRecommendations(score: number, factors: RiskFactor[]): string[] {
    const recommendations: string[] = [];

    if (score >= 80) {
      recommendations.push('Block request or require strong authentication');
      recommendations.push('Flag account for manual review');
    } else if (score >= 60) {
      recommendations.push('Require two-factor authentication');
      recommendations.push('Add rate limiting for this session');
    } else if (score >= 40) {
      recommendations.push('Show CAPTCHA challenge');
      recommendations.push('Monitor closely for additional suspicious behavior');
    } else if (score >= 20) {
      recommendations.push('Allow with increased logging');
      recommendations.push('Track behavioral baseline for this user');
    } else {
      recommendations.push('Proceed normally');
      recommendations.push('Continue passive monitoring');
    }

    // Add specific recommendations based on factors
    const highFactors = factors.filter(f => f.severity === 'high');
    if (highFactors.some(f => f.name === 'high_velocity')) {
      recommendations.push('Consider implementing velocity-based rate limiting');
    }
    if (highFactors.some(f => f.name === 'linear_movement')) {
      recommendations.push('Likely automated script - consider bot challenge');
    }

    return recommendations;
  }

  /**
   * Determine risk level from score
   */
  private getRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
    if (score >= 80) return 'critical';
    if (score >= 60) return 'high';
    if (score >= 30) return 'medium';
    return 'low';
  }

  /**
   * Determine severity from score
   */
  private getSeverity(score: number): 'low' | 'medium' | 'high' {
    if (score >= 70) return 'high';
    if (score >= 40) return 'medium';
    return 'low';
  }

  /**
   * Add a custom detection rule
   */
  public addRule(rule: DetectionRule): void {
    this.rules.push(rule);
  }

  /**
   * Remove a detection rule by name
   */
  public removeRule(name: string): void {
    this.rules = this.rules.filter(r => r.name !== name);
  }

  /**
   * Enable or disable a rule
   */
  public setRuleEnabled(name: string, enabled: boolean): void {
    const rule = this.rules.find(r => r.name === name);
    if (rule) {
      rule.enabled = enabled;
    }
  }

  /**
   * Get all rules
   */
  public getRules(): DetectionRule[] {
    return [...this.rules];
  }
}
