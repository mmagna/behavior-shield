/**
 * BotSimulator - Simulates bot-like behavior for testing
 *
 * Creates synthetic mouse movements and clicks that exhibit
 * characteristics typical of automated scripts
 */

export interface BotSimulatorConfig {
  /** Movement speed (pixels per second) */
  speed?: number;
  /** Pattern type */
  pattern?: 'linear' | 'grid' | 'random' | 'repetitive';
  /** Enable clicks */
  enableClicks?: boolean;
  /** Click interval (ms) */
  clickInterval?: number;
  /** Number of iterations */
  iterations?: number;
}

export class BotSimulator {
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;

  constructor(private config: BotSimulatorConfig = {}) {}

  /**
   * Start simulating bot behavior
   */
  public start(): void {
    if (this.isRunning) return;

    this.isRunning = true;
    const pattern = this.config.pattern || 'linear';

    switch (pattern) {
      case 'linear':
        this.simulateLinearMovement();
        break;
      case 'grid':
        this.simulateGridPattern();
        break;
      case 'random':
        this.simulateRandomClicks();
        break;
      case 'repetitive':
        this.simulateRepetitiveClicks();
        break;
    }
  }

  /**
   * Stop simulation
   */
  public stop(): void {
    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Simulate linear movement (very bot-like)
   */
  private simulateLinearMovement(): void {
    const speed = this.config.speed || 3000; // pixels per second
    const startX = 100;
    const startY = 100;
    const endX = window.innerWidth - 100;
    const endY = window.innerHeight - 100;

    const distance = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
    const duration = (distance / speed) * 1000;
    const steps = Math.floor(duration / 16); // 60fps

    let currentStep = 0;

    this.intervalId = setInterval(() => {
      if (!this.isRunning || currentStep >= steps) {
        this.stop();
        return;
      }

      const progress = currentStep / steps;
      const x = startX + (endX - startX) * progress;
      const y = startY + (endY - startY) * progress;

      this.dispatchMouseEvent('mousemove', x, y);

      currentStep++;
    }, 16);
  }

  /**
   * Simulate grid pattern movement
   */
  private simulateGridPattern(): void {
    const gridSize = 5;
    const spacing = 100;
    const speed = this.config.speed || 2000;
    let currentIndex = 0;

    const points: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        points.push({
          x: 100 + j * spacing,
          y: 100 + i * spacing,
        });
      }
    }

    this.intervalId = setInterval(() => {
      if (!this.isRunning || currentIndex >= points.length) {
        this.stop();
        return;
      }

      const point = points[currentIndex];
      this.dispatchMouseEvent('mousemove', point.x, point.y);

      if (this.config.enableClicks) {
        setTimeout(() => {
          this.dispatchMouseEvent('click', point.x, point.y);
        }, 50);
      }

      currentIndex++;
    }, 1000 / (speed / 100));
  }

  /**
   * Simulate random fast clicks (bot-like)
   */
  private simulateRandomClicks(): void {
    const clickInterval = this.config.clickInterval || 200;
    const iterations = this.config.iterations || 20;
    let count = 0;

    this.intervalId = setInterval(() => {
      if (!this.isRunning || count >= iterations) {
        this.stop();
        return;
      }

      const x = Math.random() * window.innerWidth;
      const y = Math.random() * window.innerHeight;

      this.dispatchMouseEvent('mousemove', x, y);
      setTimeout(() => {
        this.dispatchMouseEvent('click', x, y);
      }, 10);

      count++;
    }, clickInterval);
  }

  /**
   * Simulate repetitive clicks in same location (very suspicious)
   */
  private simulateRepetitiveClicks(): void {
    const x = window.innerWidth / 2;
    const y = window.innerHeight / 2;
    const clickInterval = this.config.clickInterval || 100;
    const iterations = this.config.iterations || 15;
    let count = 0;

    // Move to position first
    this.dispatchMouseEvent('mousemove', x, y);

    this.intervalId = setInterval(() => {
      if (!this.isRunning || count >= iterations) {
        this.stop();
        return;
      }

      // Add tiny random offset to make it slightly more realistic
      const offsetX = x + (Math.random() - 0.5) * 5;
      const offsetY = y + (Math.random() - 0.5) * 5;

      this.dispatchMouseEvent('click', offsetX, offsetY);
      count++;
    }, clickInterval);
  }

  /**
   * Dispatch synthetic mouse event
   */
  private dispatchMouseEvent(
    type: 'mousemove' | 'click' | 'mousedown' | 'mouseup',
    x: number,
    y: number
  ): void {
    const event = new MouseEvent(type, {
      view: window,
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
    });

    document.dispatchEvent(event);
  }
}

/**
 * Simulate human-like behavior for comparison
 */
export class HumanSimulator {
  private isRunning = false;
  private animationFrameId: number | null = null;

  /**
   * Simulate natural human mouse movement with curves and hesitation
   */
  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;

    const startX = Math.random() * window.innerWidth;
    const startY = Math.random() * window.innerHeight;
    const endX = Math.random() * window.innerWidth;
    const endY = Math.random() * window.innerHeight;

    const startTime = Date.now();
    const duration = 1000 + Math.random() * 1000; // 1-2 seconds

    const animate = () => {
      if (!this.isRunning) return;

      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Add bezier curve for natural movement
      const controlX = (startX + endX) / 2 + (Math.random() - 0.5) * 200;
      const controlY = (startY + endY) / 2 + (Math.random() - 0.5) * 200;

      const t = this.easeInOutCubic(progress);
      const x = Math.pow(1 - t, 2) * startX + 2 * (1 - t) * t * controlX + Math.pow(t, 2) * endX;
      const y = Math.pow(1 - t, 2) * startY + 2 * (1 - t) * t * controlY + Math.pow(t, 2) * endY;

      // Add micro-jitter (human hands aren't perfectly steady)
      const jitterX = x + (Math.random() - 0.5) * 3;
      const jitterY = y + (Math.random() - 0.5) * 3;

      const event = new MouseEvent('mousemove', {
        view: window,
        bubbles: true,
        cancelable: true,
        clientX: jitterX,
        clientY: jitterY,
      });

      document.dispatchEvent(event);

      if (progress < 1) {
        this.animationFrameId = requestAnimationFrame(animate);
      } else {
        // Simulate hesitation before next movement
        setTimeout(() => {
          if (this.isRunning) {
            this.start(); // Continue with another movement
          }
        }, 200 + Math.random() * 500);
      }
    };

    animate();
  }

  /**
   * Stop simulation
   */
  public stop(): void {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  /**
   * Easing function for natural acceleration/deceleration
   */
  private easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}
