# Getting Started with BehaviorShield

Welcome to BehaviorShield! This guide will help you set up the project and run the demo.

## Prerequisites

- **Node.js** 18.0.0 or higher
- **pnpm** 8.0.0 or higher

If you don't have pnpm installed:
```bash
npm install -g pnpm
```

## Installation

1. **Install all dependencies** (from the root directory):
```bash
pnpm install
```

This will install dependencies for all packages in the monorepo.

## Development

### Run the Demo Application

The fastest way to see BehaviorShield in action:

```bash
pnpm dev
```

This will start the Next.js demo application at `http://localhost:3000`

### Build All Packages

To build all packages for production:

```bash
pnpm build
```

### Run Tests

```bash
pnpm test
```

### Type Checking

```bash
pnpm type-check
```

## Project Structure

```
behavior-shield/
├── packages/
│   ├── core/              # @behavior-shield/core
│   │   ├── src/
│   │   │   ├── detectors/     # MouseDetector, etc.
│   │   │   ├── analyzers/     # RiskAnalyzer
│   │   │   ├── rules/         # Detection rules
│   │   │   ├── types/         # TypeScript types
│   │   │   └── utils/         # Math utilities
│   │   └── package.json
│   │
│   ├── react/             # @behavior-shield/react
│   │   ├── src/
│   │   │   ├── hooks/         # useBehaviorTracking
│   │   │   ├── components/    # HeatMap, RiskMeter
│   │   │   └── visualizers/   # Future visualizations
│   │   └── package.json
│   │
│   └── demo/              # Demo Next.js app
│       ├── src/
│       │   ├── pages/         # Next.js pages
│       │   ├── components/    # Demo components
│       │   └── utils/         # BotSimulator
│       └── package.json
```

## Using the Demo

The demo application showcases all BehaviorShield capabilities:

### 1. Real-time Tracking
- Move your mouse naturally around the page
- Watch the risk score update in real-time
- See the heatmap overlay showing your activity

### 2. Bot Simulators
Test the detection system with different bot behaviors:

- **Linear Bot**: Moves in perfectly straight lines (very suspicious)
- **Grid Bot**: Clicks in a grid pattern (automated behavior)
- **Random Bot**: Random fast clicks (bot-like)
- **Repetitive Bot**: Clicks same spot repeatedly (highly suspicious)
- **Human-like**: Natural curved movements with hesitation

### 3. Live Metrics
Watch these metrics update in real-time:
- Average velocity (px/s)
- Movement curvature
- Path smoothness
- Hesitation time
- Click patterns

### 4. Risk Factors
See which behaviors are triggering risk alerts:
- High velocity
- Linear movement
- Perfect smoothness
- No hesitation
- Repetitive clicks

## Development Workflow

### Working on Core Package

```bash
cd packages/core
pnpm dev  # Watch mode
```

### Working on React Package

```bash
cd packages/react
pnpm dev  # Watch mode
```

### Adding New Features

1. Core logic goes in `packages/core/src/`
2. React hooks/components go in `packages/react/src/`
3. Update exports in respective `index.ts` files
4. Add tests in `*.test.ts` files
5. Update TypeScript types in `types/index.ts`

## Common Commands

```bash
# Start demo
pnpm dev

# Build all packages
pnpm build

# Run tests
pnpm test

# Type check
pnpm type-check

# Lint code
pnpm lint

# Clean all build artifacts
pnpm clean

# Work on specific package
pnpm --filter @behavior-shield/core dev
pnpm --filter @behavior-shield/react dev
pnpm --filter @behavior-shield/demo dev
```

## Next Steps

### For Development:
1. **Add Keyboard Detector**: Track typing patterns
2. **Add Device Fingerprinting**: Browser/device identification
3. **Add Geo Detection**: Location-based anomalies
4. **Write Tests**: Add comprehensive test coverage
5. **Add More Visualizations**: Timeline, pattern viewer, etc.

### For Portfolio:
1. **Deploy Demo**: Deploy to Vercel/Netlify
2. **Add Documentation**: API docs, examples, tutorials
3. **Create Video Demo**: Record a walkthrough
4. **Write Blog Post**: Explain the architecture and algorithms
5. **Add GitHub Actions**: CI/CD pipeline

## Troubleshooting

### Port Already in Use
If port 3000 is taken:
```bash
PORT=3001 pnpm dev
```

### TypeScript Errors
Make sure all packages are built:
```bash
pnpm build
```

### Module Not Found
Reinstall dependencies:
```bash
pnpm clean
pnpm install
```

## Resources

- **TypeScript Docs**: https://www.typescriptlang.org/
- **React Hooks**: https://react.dev/reference/react
- **Next.js**: https://nextjs.org/docs
- **Vite**: https://vitejs.dev/

## Support

For questions or issues:
1. Check existing documentation
2. Review code comments
3. Create an issue on GitHub

---

Happy coding! 🛡️
