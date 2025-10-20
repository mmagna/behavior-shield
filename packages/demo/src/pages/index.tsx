/**
 * BehaviorShield Demo
 * Interactive demonstration of behavioral detection
 */

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useBehaviorTracking, RiskMeter } from '@behavior-shield/react';
import { BotSimulator, HumanSimulator } from '@/utils/BotSimulator';

// Import HeatMap as client-only component (no SSR)
const HeatMap = dynamic(
  () => import('@behavior-shield/react').then(mod => mod.HeatMap),
  { ssr: false }
);

export default function Home() {
  const {
    riskScore,
    riskAssessment,
    profile,
    heatmapData,
    isTracking,
    startTracking,
    stopTracking,
    reset,
  } = useBehaviorTracking({
    trackMouse: true,
    trackKeyboard: false,
    trackDevice: false,
    updateInterval: 500,
    debug: false,
  });

  const [showHeatmap, setShowHeatmap] = useState(true);
  const [botSimulator, setBotSimulator] = useState<BotSimulator | null>(null);
  const [humanSimulator, setHumanSimulator] = useState<HumanSimulator | null>(null);
  const [activeSimulator, setActiveSimulator] = useState<string | null>(null);

  // Initialize simulators only on client
  useEffect(() => {
    setBotSimulator(new BotSimulator());
    setHumanSimulator(new HumanSimulator());
  }, []);

  const handleSimulate = (type: 'linear' | 'grid' | 'random' | 'repetitive' | 'human') => {
    if (!botSimulator || !humanSimulator) return;

    // Stop any active simulator
    botSimulator.stop();
    humanSimulator.stop();
    setActiveSimulator(null);

    if (type === 'human') {
      humanSimulator.start();
      setActiveSimulator('human');
    } else {
      botSimulator.stop();
      const config = {
        linear: { pattern: 'linear' as const, speed: 3000 },
        grid: { pattern: 'grid' as const, speed: 2000, enableClicks: true },
        random: { pattern: 'random' as const, enableClicks: true, iterations: 20 },
        repetitive: { pattern: 'repetitive' as const, enableClicks: true, iterations: 15 },
      };

      const newBot = new BotSimulator(config[type]);
      newBot.start();
      setActiveSimulator(type);
    }
  };

  const handleStopSimulator = () => {
    if (botSimulator) botSimulator.stop();
    if (humanSimulator) humanSimulator.stop();
    setActiveSimulator(null);
  };

  const handleReset = () => {
    handleStopSimulator();
    reset();
  };

  const getRiskLevelColor = (score: number) => {
    if (score >= 80) return 'text-risk-critical';
    if (score >= 60) return 'text-risk-high';
    if (score >= 30) return 'text-risk-medium';
    return 'text-risk-low';
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Heatmap Overlay */}
      {showHeatmap && <HeatMap data={heatmapData} visible={isTracking} />}

      {/* Header */}
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            BehaviorShield
          </h1>
          <p className="text-xl text-slate-300 mb-2">
            Open-Source Behavioral Anomaly Detection
          </p>
          <p className="text-sm text-slate-400">
            Real-time fraud detection using behavioral biometrics
          </p>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Risk Score Card */}
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <h2 className="text-xl font-semibold text-white mb-4">Risk Score</h2>
            <div className="flex justify-center mb-4">
              <RiskMeter score={riskScore} size={180} />
            </div>
            <div className="text-center">
              <p className={`text-2xl font-bold ${getRiskLevelColor(riskScore)}`}>
                {riskAssessment?.level.toUpperCase() || 'N/A'}
              </p>
              <p className="text-sm text-slate-400 mt-2">
                Confidence: {Math.round((riskAssessment?.confidence || 0) * 100)}%
              </p>
            </div>
          </div>

          {/* Metrics Card */}
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <h2 className="text-xl font-semibold text-white mb-4">Live Metrics</h2>
            <div className="space-y-3">
              {profile.mouse && (
                <>
                  <MetricRow
                    label="Avg Velocity"
                    value={`${Math.round(profile.mouse.avgVelocity)} px/s`}
                    warning={profile.mouse.avgVelocity > 2000}
                  />
                  <MetricRow
                    label="Curvature"
                    value={profile.mouse.curvature.toFixed(2)}
                    warning={profile.mouse.curvature < 0.2}
                  />
                  <MetricRow
                    label="Smoothness"
                    value={profile.mouse.smoothness.toFixed(2)}
                    warning={profile.mouse.smoothness > 0.95}
                  />
                  <MetricRow
                    label="Hesitation"
                    value={`${Math.round(profile.mouse.avgHesitation)}ms`}
                    warning={profile.mouse.avgHesitation < 100}
                  />
                  <MetricRow
                    label="Events"
                    value={profile.mouse.eventCount.toString()}
                  />
                  <MetricRow
                    label="Click Patterns"
                    value={profile.mouse.clickPatterns.length.toString()}
                    warning={profile.mouse.clickPatterns.filter(p => p.count > 5).length > 0}
                  />
                </>
              )}
              {!profile.mouse && (
                <p className="text-slate-400 text-sm">Move your mouse to collect data...</p>
              )}
            </div>
          </div>

          {/* Risk Factors Card */}
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <h2 className="text-xl font-semibold text-white mb-4">Risk Factors</h2>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {riskAssessment?.factors.map((factor, idx) => (
                <div
                  key={idx}
                  className="bg-white/5 rounded-lg p-3 border border-white/10"
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-sm font-medium text-white">
                      {factor.name.replace(/_/g, ' ').toUpperCase()}
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        factor.severity === 'high'
                          ? 'bg-risk-critical text-white'
                          : factor.severity === 'medium'
                          ? 'bg-risk-medium text-white'
                          : 'bg-risk-low text-white'
                      }`}
                    >
                      {factor.score}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{factor.description}</p>
                </div>
              ))}
              {(!riskAssessment?.factors || riskAssessment.factors.length === 0) && (
                <p className="text-slate-400 text-sm">No risk factors detected yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Controls</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <button
              onClick={() => (isTracking ? stopTracking() : startTracking())}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                isTracking
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {isTracking ? 'Stop Tracking' : 'Start Tracking'}
            </button>

            <button
              onClick={() => setShowHeatmap(!showHeatmap)}
              className="px-4 py-2 rounded-lg font-medium bg-blue-500 hover:bg-blue-600 text-white transition-colors"
            >
              {showHeatmap ? 'Hide Heatmap' : 'Show Heatmap'}
            </button>

            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-lg font-medium bg-slate-500 hover:bg-slate-600 text-white transition-colors"
            >
              Reset Data
            </button>

            <button
              onClick={handleStopSimulator}
              disabled={!activeSimulator}
              className="px-4 py-2 rounded-lg font-medium bg-orange-500 hover:bg-orange-600 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Stop Simulator
            </button>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Simulators</h3>
            <p className="text-sm text-slate-400 mb-3">
              Test the detection system with different behavior patterns:
            </p>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <button
                onClick={() => handleSimulate('linear')}
                disabled={activeSimulator === 'linear'}
                className={`px-4 py-3 rounded-lg font-medium text-sm transition-colors ${
                  activeSimulator === 'linear'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                Linear Bot
              </button>

              <button
                onClick={() => handleSimulate('grid')}
                disabled={activeSimulator === 'grid'}
                className={`px-4 py-3 rounded-lg font-medium text-sm transition-colors ${
                  activeSimulator === 'grid'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                Grid Bot
              </button>

              <button
                onClick={() => handleSimulate('random')}
                disabled={activeSimulator === 'random'}
                className={`px-4 py-3 rounded-lg font-medium text-sm transition-colors ${
                  activeSimulator === 'random'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                Random Bot
              </button>

              <button
                onClick={() => handleSimulate('repetitive')}
                disabled={activeSimulator === 'repetitive'}
                className={`px-4 py-3 rounded-lg font-medium text-sm transition-colors ${
                  activeSimulator === 'repetitive'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                Repetitive Bot
              </button>

              <button
                onClick={() => handleSimulate('human')}
                disabled={activeSimulator === 'human'}
                className={`px-4 py-3 rounded-lg font-medium text-sm transition-colors ${
                  activeSimulator === 'human'
                    ? 'bg-green-600 text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                Human-like
              </button>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {riskAssessment && riskAssessment.recommendations.length > 0 && (
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <h2 className="text-xl font-semibold text-white mb-4">Recommendations</h2>
            <ul className="space-y-2">
              {riskAssessment.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="text-green-400 mr-2">•</span>
                  <span className="text-slate-300 text-sm">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-12 text-center text-slate-400 text-sm">
          <p>
            BehaviorShield • Open Source Behavioral Detection Library
          </p>
          <p className="mt-2">
            Created by a Senior Frontend Developer with 6+ years of experience in banking fraud prevention
          </p>
        </footer>
      </div>
    </main>
  );
}

// Metric Row Component
function MetricRow({
  label,
  value,
  warning = false,
}: {
  label: string;
  value: string;
  warning?: boolean;
}) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-slate-400">{label}</span>
      <span
        className={`text-sm font-medium ${
          warning ? 'text-red-400' : 'text-white'
        }`}
      >
        {value}
      </span>
    </div>
  );
}
