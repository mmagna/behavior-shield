# BehaviorShield 🛡️

**Open-source behavioral anomaly detection library for web applications**

BehaviorShield helps you detect fraudulent behavior, bots, and anomalous user patterns in your web applications using behavioral biometrics and device fingerprinting.

## Features

- 🖱️ **Mouse Behavior Analysis** - Track and analyze mouse movements, clicks, and patterns
- ⌨️ **Keyboard Dynamics** - Detect typing patterns, speed, and rhythm anomalies
- 🔍 **Device Fingerprinting** - Generate unique device identifiers
- 🌍 **Geo-Anomaly Detection** - Detect impossible travel and location inconsistencies
- 📊 **Real-time Risk Scoring** - Dynamic risk assessment based on behavioral patterns
- 🎨 **Visual Components** - HeatMaps, Risk Meters, and Interactive Dashboards
- ⚡ **High Performance** - Handles thousands of events without lag
- 🎯 **TypeScript Native** - Full type safety and IntelliSense support

## Packages

- **@behavior-shield/core** - Core detection logic (framework-agnostic)
- **@behavior-shield/react** - React hooks and components
- **@behavior-shield/demo** - Interactive demo application

## Quick Start

```bash
npm install @behavior-shield/react
# or
pnpm add @behavior-shield/react
```

### Basic Usage

```tsx
import { useBehaviorTracking } from '@behavior-shield/react';
import { RiskMeter, HeatMap } from '@behavior-shield/react';

function LoginForm() {
  const { riskScore, profile, classify } = useBehaviorTracking({
    trackMouse: true,
    trackKeyboard: true,
    trackDevice: true,
  });

  const handleSubmit = async () => {
    const risk = classify();

    if (risk.score > 80) {
      // High risk: require additional authentication
      requireTwoFactor();
    } else if (risk.score > 50) {
      // Medium risk: show captcha
      showCaptcha();
    } else {
      // Low risk: proceed normally
      proceed();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Your form fields */}
      <RiskMeter score={riskScore} />
      <HeatMap />
    </form>
  );
}
```

## Use Cases

- 🏦 **Financial Services** - Detect fraudulent transactions and account takeovers
- 🛒 **E-commerce** - Prevent bot attacks and automated scraping
- 🎮 **Gaming** - Identify cheaters and bot accounts
- 📝 **Forms & Surveys** - Ensure human responses
- 🔐 **Authentication** - Adaptive authentication based on behavior

## Development

```bash
# Install dependencies
pnpm install

# Start demo application
pnpm dev

# Build all packages
pnpm build

# Run tests
pnpm test
```

## Architecture

BehaviorShield uses a modular architecture:

1. **Detectors** - Capture raw behavioral data (mouse, keyboard, device)
2. **Analyzers** - Process and extract patterns from raw data
3. **Rules Engine** - Configurable rules to assess risk
4. **Scoring System** - Calculate final risk scores
5. **React Components** - Visualize and interact with the data

## License

MIT © 2025

## Author

Created by a Senior Frontend Developer with 6+ years of experience in banking fraud prevention systems.

---

**⚠️ Disclaimer**: This is a demonstration library. For production fraud detection, always combine behavioral analysis with other security measures.
