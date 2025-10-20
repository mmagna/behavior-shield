/**
 * HeatMap - Visualizes mouse activity as a heatmap overlay
 *
 * Uses Canvas API for high-performance rendering of thousands of data points
 */

import React, { useRef, useEffect, useState } from 'react';
import type { HeatmapPoint } from '@behavior-shield/core';

export interface HeatMapProps {
  /** Heatmap data points */
  data: HeatmapPoint[];
  /** Width of the heatmap (default: full viewport) */
  width?: number;
  /** Height of the heatmap (default: full viewport) */
  height?: number;
  /** Opacity of the heatmap (0-1) */
  opacity?: number;
  /** Radius of each heat point in pixels */
  radius?: number;
  /** Color gradient stops */
  gradient?: {
    0: string;
    0.25: string;
    0.5: string;
    0.75: string;
    1: string;
  };
  /** Whether to show the heatmap */
  visible?: boolean;
  /** Maximum intensity for normalization */
  maxIntensity?: number;
  /** Enable blur effect */
  blur?: number;
  /** Decay rate (reduce intensity over time) */
  decayRate?: number;
  /** Minimum intensity threshold */
  minIntensity?: number;
  /** Custom className for styling */
  className?: string;
}

const DEFAULT_GRADIENT = {
  0: 'rgba(0, 0, 255, 0)',
  0.25: 'rgba(0, 255, 255, 0.5)',
  0.5: 'rgba(0, 255, 0, 0.7)',
  0.75: 'rgba(255, 255, 0, 0.8)',
  1: 'rgba(255, 0, 0, 1)',
};

export const HeatMap: React.FC<HeatMapProps> = ({
  data,
  width,
  height,
  opacity = 0.6,
  radius = 30,
  gradient = DEFAULT_GRADIENT,
  visible = true,
  maxIntensity,
  blur = 15,
  decayRate = 0,
  minIntensity = 0.01,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gradientCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dimensions, setDimensions] = useState({
    width: width || (typeof window !== 'undefined' ? window.innerWidth : 1920),
    height: height || (typeof window !== 'undefined' ? window.innerHeight : 1080),
  });

  // Update dimensions on resize
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (width && height) return;

    const handleResize = () => {
      setDimensions({
        width: width || window.innerWidth,
        height: height || window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [width, height]);

  // Create gradient lookup
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 1;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    const gradientObj = ctx.createLinearGradient(0, 0, 256, 0);
    Object.entries(gradient).forEach(([stop, color]) => {
      gradientObj.addColorStop(parseFloat(stop), color);
    });

    ctx.fillStyle = gradientObj;
    ctx.fillRect(0, 0, 256, 1);

    gradientCanvasRef.current = canvas;
  }, [gradient]);

  // Render heatmap
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !visible || data.length === 0) {
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Calculate max intensity
    const currentTime = Date.now();
    const calculatedMaxIntensity =
      maxIntensity ||
      Math.max(...data.map(p => {
        const age = currentTime - p.timestamp;
        const decay = decayRate > 0 ? Math.exp(-age / decayRate) : 1;
        return p.intensity * decay;
      }), 1);

    // Draw points to temporary canvas with intensity
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');

    if (!tempCtx) return;

    // Apply blur
    tempCtx.shadowBlur = blur;
    tempCtx.shadowColor = 'black';

    // Draw each point
    data.forEach(point => {
      const age = currentTime - point.timestamp;
      const decay = decayRate > 0 ? Math.exp(-age / decayRate) : 1;
      const intensity = (point.intensity * decay) / calculatedMaxIntensity;

      if (intensity < minIntensity) return;

      const alpha = Math.min(1, intensity);

      tempCtx.beginPath();
      const gradient = tempCtx.createRadialGradient(
        point.x,
        point.y,
        0,
        point.x,
        point.y,
        radius
      );
      gradient.addColorStop(0, `rgba(0, 0, 0, ${alpha})`);
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      tempCtx.fillStyle = gradient;
      tempCtx.arc(point.x, point.y, radius, 0, Math.PI * 2);
      tempCtx.fill();
    });

    // Apply gradient coloring
    const imageData = tempCtx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    const gradientCanvas = gradientCanvasRef.current;

    if (gradientCanvas) {
      const gradientCtx = gradientCanvas.getContext('2d');
      if (gradientCtx) {
        const gradientData = gradientCtx.getImageData(0, 0, 256, 1).data;

        for (let i = 0; i < pixels.length; i += 4) {
          const alpha = pixels[i + 3];
          if (alpha > 0) {
            const colorIndex = Math.floor((alpha / 255) * 255) * 4;
            pixels[i] = gradientData[colorIndex];
            pixels[i + 1] = gradientData[colorIndex + 1];
            pixels[i + 2] = gradientData[colorIndex + 2];
            pixels[i + 3] = gradientData[colorIndex + 3];
          }
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }, [
    data,
    dimensions,
    visible,
    radius,
    maxIntensity,
    blur,
    decayRate,
    minIntensity,
  ]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      width={dimensions.width}
      height={dimensions.height}
      className={className}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        opacity,
        zIndex: 9999,
        ...(!className && {
          width: '100%',
          height: '100%',
        }),
      }}
    />
  );
};

export default HeatMap;
