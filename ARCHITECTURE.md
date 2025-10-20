# BehaviorShield Architecture

## Overview

BehaviorShield is designed as a modular, production-ready library for detecting behavioral anomalies in web applications. The architecture follows best practices for scalability, maintainability, and performance.

## Core Principles

1. **Framework Agnostic Core**: The core detection logic is pure TypeScript with no framework dependencies
2. **Type Safety**: Strict TypeScript throughout for compile-time safety
3. **Performance First**: Optimized for handling thousands of events without lag
4. **Extensible**: Easy to add new detectors, rules, and analyzers
5. **Production Ready**: Enterprise-grade code quality and patterns

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Application Layer                       │
│                    (Next.js Demo / Your App)                 │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    React Integration Layer                   │
│                  (@behavior-shield/react)                    │
│  ┌──────────────────┐  ┌──────────────────────────────────┐ │
│  │ useBehaviorTrack │  │   Visual Components              │ │
│  │ - Event Handling │  │   - HeatMap (Canvas)             │ │
│  │ - State Mgmt     │  │   - RiskMeter (Gauge)            │ │
│  │ - Hook Lifecycle │  │   - Dashboard                    │ │
│  └──────────────────┘  └──────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Core Detection Engine                   │
│                    (@behavior-shield/core)                   │
│                                                              │
│  ┌────────────────┐  ┌────────────────┐  ┌───────────────┐ │
│  │   Detectors    │  │   Analyzers    │  │  Rule Engine  │ │
│  │                │  │                │  │               │ │
│  │ MouseDetector  │  │ RiskAnalyzer   │  │ DetectionRule │ │
│  │ KeyboardDetect │  │ PatternAnalyze │  │ CustomRules   │ │
│  │ DeviceDetector │  │ AnomalyDetect  │  │ RuleEvaluator │ │
│  └────────────────┘  └────────────────┘  └───────────────┘ │
│                                                              │
│  ┌─────────────────────────────────────────────────────────┐│
│  │                   Utilities & Types                      ││
│  │  - Math functions (velocity, curvature, variance)       ││
│  │  - TypeScript interfaces and types                      ││
│  │  - Helper functions                                     ││
│  └─────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
```

## Component Details

### 1. Detectors

**Purpose**: Capture and process raw behavioral data

#### MouseDetector
- **Responsibility**: Track mouse movements, clicks, and patterns
- **Key Features**:
  - Event buffering with configurable size
  - Micro-movement filtering
  - Click pattern detection
  - Heatmap data generation
- **Performance**: O(1) event insertion, O(n) metrics calculation
- **Data Structures**:
  - Ring buffer for events
  - Hash map for click patterns
  - Array for heatmap points

#### KeyboardDetector (Future)
- Typing speed (WPM)
- Keystroke dynamics
- Copy/paste detection
- Rhythm analysis

#### DeviceDetector (Future)
- Canvas fingerprinting
- WebGL fingerprinting
- Browser signatures
- Timezone/language consistency

### 2. Analyzers

**Purpose**: Transform raw data into actionable insights

#### RiskAnalyzer
- **Responsibility**: Calculate risk scores from behavior profiles
- **Key Features**:
  - Configurable rule-based system
  - Weighted scoring algorithm
  - Confidence calculation
  - Recommendation engine
- **Algorithm**:
  ```typescript
  score = Σ(rule.score × rule.weight) / Σ(rule.weight)
  ```
- **Extensibility**: Custom rules can be added at runtime

### 3. Rule Engine

**Purpose**: Flexible, configurable detection rules

#### DetectionRule Interface
```typescript
interface DetectionRule {
  name: string;
  description: string;
  weight: number;              // 0-1
  evaluate: (profile) => number;  // Returns 0-100
  enabled: boolean;
}
```

#### Default Rules
1. **High Velocity** (weight: 0.25)
   - Detects unnaturally fast movements
   - Threshold: > 2000 px/s

2. **Linear Movement** (weight: 0.30)
   - Detects straight-line paths (bot-like)
   - Uses curvature calculation

3. **No Hesitation** (weight: 0.20)
   - Detects instant clicks without pause
   - Human baseline: 200-500ms

4. **Repetitive Clicks** (weight: 0.15)
   - Detects clicking same spot repeatedly
   - Proximity threshold: 20px

5. **Perfect Smoothness** (weight: 0.10)
   - Detects too-smooth movements
   - Human movements have natural jitter

### 4. Mathematical Foundations

#### Velocity Calculation
```typescript
v = distance / time
distance = √((x₂-x₁)² + (y₂-y₁)²)
```

#### Curvature Detection
```typescript
// Measures deviation from straight line
angle = arccos((v₁ · v₂) / (|v₁| × |v₂|))
curvature = avg(angles) / π
```

#### Path Smoothness
```typescript
// Based on angle variance
smoothness = 1 - normalize(variance(angles), 0, 2)
```

#### Statistical Measures
- **Variance**: σ² = Σ(xᵢ - μ)² / n
- **Standard Deviation**: σ = √variance
- **Coefficient of Variation**: CV = σ / μ

## Data Flow

```
User Action (Mouse Move)
    ↓
Event Capture (DOM Event)
    ↓
useBehaviorTracking Hook
    ↓
MouseDetector.track()
    ↓
[Event Buffer, Click Patterns, Heatmap Update]
    ↓
Periodic Analysis (updateInterval)
    ↓
MouseDetector.getMetrics()
    ↓
RiskAnalyzer.analyze(profile)
    ↓
[Evaluate Each Rule → Calculate Weighted Score]
    ↓
RiskAssessment {score, level, factors, recommendations}
    ↓
Update React State
    ↓
Re-render Components (RiskMeter, HeatMap)
```

## Performance Optimizations

### 1. Event Sampling
- Configurable sampling rate (default: 1.0)
- Reduces processing load for high-frequency events

### 2. Distance Filtering
- Ignores micro-movements (< 2px by default)
- Prevents noise in data

### 3. Ring Buffer
- Fixed-size event buffer (default: 1000 events)
- O(1) insertion, automatic old data removal

### 4. Spatial Hashing
- Click patterns use grid-based hashing
- O(1) pattern lookup and update

### 5. Canvas Rendering
- HeatMap uses Canvas API (hardware accelerated)
- Gradient lookup table for color mapping
- RequestAnimationFrame for smooth updates

### 6. Debounced Updates
- Risk score updates at configurable interval (default: 1s)
- Prevents excessive re-renders

## Security Considerations

### 1. Privacy
- All data processed client-side
- No automatic server transmission
- User controls when tracking starts/stops

### 2. Data Retention
- Configurable event buffer size
- Manual reset capability
- Session-based tracking

### 3. Fingerprinting Ethics
- Transparent about data collection
- Educational/demonstration purposes
- Production use requires user consent

## Extensibility Points

### Adding a New Detector
```typescript
class CustomDetector {
  track(event: CustomEvent): void { }
  getMetrics(): CustomMetrics { }
  reset(): void { }
}
```

### Adding a Custom Rule
```typescript
analyzer.addRule({
  name: 'custom_rule',
  description: 'Detects custom pattern',
  weight: 0.15,
  enabled: true,
  evaluate: (profile) => {
    // Custom logic
    return score; // 0-100
  }
});
```

### Creating a New Visualizer
```typescript
export const CustomVisualizer: React.FC<Props> = ({ data }) => {
  // Use data to create visualization
  return <canvas ref={canvasRef} />;
};
```

## Testing Strategy

### Unit Tests
- Math utilities (velocity, curvature, etc.)
- Detectors (event tracking, metrics)
- Analyzers (rule evaluation, scoring)

### Integration Tests
- Hook behavior
- Component rendering
- Event flow

### E2E Tests
- Full user flows
- Bot simulation validation
- Performance benchmarks

## Future Enhancements

### Phase 2
- [ ] Keyboard dynamics tracking
- [ ] Device fingerprinting
- [ ] Session comparison (baseline behavior)
- [ ] ML-based anomaly detection

### Phase 3
- [ ] Geo-location anomalies
- [ ] Network behavior analysis
- [ ] Multi-session correlation
- [ ] Risk score trending

### Phase 4
- [ ] Server-side API
- [ ] Database integration
- [ ] Admin dashboard
- [ ] Alerting system

## Deployment Considerations

### Bundle Size
- Core: ~15KB minified + gzipped
- React: ~25KB minified + gzipped
- Total: ~40KB (very lightweight)

### Browser Compatibility
- Modern browsers (ES2020+)
- Canvas API required for HeatMap
- No polyfills needed for target browsers

### Performance Targets
- Handle 10,000+ events without lag
- Risk calculation < 50ms
- Heatmap render < 16ms (60fps)

---

This architecture balances sophistication with simplicity, making it perfect for demonstrating senior-level engineering skills while remaining maintainable and extensible.
