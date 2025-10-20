/**
 * RiskMeter - Displays risk score as an animated gauge/speedometer
 *
 * Visual representation of the current risk level
 */

import React, { useEffect, useRef } from 'react';

export interface RiskMeterProps {
  /** Risk score (0-100) */
  score: number;
  /** Size in pixels */
  size?: number;
  /** Show numeric score */
  showScore?: boolean;
  /** Show level label */
  showLevel?: boolean;
  /** Animation duration in ms */
  animationDuration?: number;
  /** Custom className */
  className?: string;
}

export const RiskMeter: React.FC<RiskMeterProps> = ({
  score,
  size = 200,
  showScore = true,
  showLevel = true,
  animationDuration = 500,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const currentScoreRef = useRef(0);

  // Get risk level and color
  const getRiskLevel = (s: number): { level: string; color: string } => {
    if (s >= 80) return { level: 'CRITICAL', color: '#dc2626' };
    if (s >= 60) return { level: 'HIGH', color: '#ea580c' };
    if (s >= 30) return { level: 'MEDIUM', color: '#eab308' };
    return { level: 'LOW', color: '#22c55e' };
  };

  // Get risk level for display (unused in this component but kept for future use)
  // const { level, color } = getRiskLevel(score);

  // Animate score change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const targetScore = Math.max(0, Math.min(100, score));
    const startScore = currentScoreRef.current;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / animationDuration, 1);

      // Easing function (ease-out)
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentScore = startScore + (targetScore - startScore) * eased;

      currentScoreRef.current = currentScore;
      drawMeter(canvas, currentScore);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [score, size, animationDuration]);

  // Draw meter
  const drawMeter = (canvas: HTMLCanvasElement, currentScore: number) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = (size / 2) * 0.7;
    const lineWidth = size * 0.08;

    // Clear canvas
    ctx.clearRect(0, 0, size, size);

    // Draw background arc
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, Math.PI * 0.75, Math.PI * 2.25);
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Draw score arc
    const startAngle = Math.PI * 0.75;
    const endAngle = startAngle + (Math.PI * 1.5 * currentScore) / 100;

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.strokeStyle = getGradientColor(currentScore);
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Draw center circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Draw score text
    if (showScore) {
      ctx.font = `bold ${size * 0.2}px sans-serif`;
      ctx.fillStyle = '#1f2937';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.round(currentScore).toString(), centerX, centerY - size * 0.05);
    }

    // Draw level text
    if (showLevel) {
      ctx.font = `${size * 0.08}px sans-serif`;
      ctx.fillStyle = '#6b7280';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(getRiskLevel(currentScore).level, centerX, centerY + size * 0.12);
    }
  };

  // Get gradient color based on score
  const getGradientColor = (s: number): string => {
    if (s >= 80) return '#dc2626';
    if (s >= 60) return '#ea580c';
    if (s >= 30) return '#eab308';
    return '#22c55e';
  };

  return (
    <div className={className} style={{ display: 'inline-block' }}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        style={{
          display: 'block',
          maxWidth: '100%',
          height: 'auto',
        }}
      />
    </div>
  );
};

export default RiskMeter;
