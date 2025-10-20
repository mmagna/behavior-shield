# Installation Guide

BehaviorShield supports both **npm** and **pnpm**. Choose the one you prefer.

## Option 1: Using npm (Comes with Node.js)

### Quick Start

```bash
# Install all dependencies
npm install

# Start the demo
npm run dev
```

That's it! Open http://localhost:3000

### Other Commands

```bash
# Build all packages
npm run build

# Run tests
npm test

# Type check
npm run type-check

# Work on specific package
npm run core:dev      # Core package
npm run react:dev     # React package
npm run demo:dev      # Demo app
```

## Option 2: Using pnpm (Faster, recommended for monorepos)

### Install pnpm first

```bash
npm install -g pnpm
```

### Quick Start

```bash
# Install all dependencies
pnpm install

# Start the demo
pnpm dev
```

### Other Commands

```bash
# Build all packages
pnpm build

# Run tests
pnpm test

# Work on specific package
pnpm --filter @behavior-shield/core dev
pnpm --filter @behavior-shield/react dev
pnpm --filter @behavior-shield/demo dev
```

## Which one should I use?

| Feature | npm | pnpm |
|---------|-----|------|
| Already installed | ✅ Yes | ❌ No (needs install) |
| Works with monorepos | ✅ Yes | ✅ Yes (better) |
| Disk space | Standard | Less (uses hard links) |
| Speed | Fast | Faster |
| Learning curve | Easy | Easy |

**Recommendation**:
- **Use npm** if you want to start immediately (no setup)
- **Use pnpm** if you work with monorepos often (worth the 30 seconds to install)

## Troubleshooting

### "command not found: pnpm"
You don't have pnpm installed. Either:
1. Install it: `npm install -g pnpm`
2. Or use npm instead: `npm install`

### "Cannot find module"
Make sure you ran the install command:
```bash
npm install  # or pnpm install
```

### "Port 3000 already in use"
Use a different port:
```bash
PORT=3001 npm run dev
```

### Clear everything and start fresh
```bash
rm -rf node_modules package-lock.json pnpm-lock.yaml
npm install
npm run dev
```

## What gets installed?

The project has 3 packages:
1. **@behavior-shield/core** - Detection logic (~15KB)
2. **@behavior-shield/react** - React components (~25KB)
3. **@behavior-shield/demo** - Next.js demo app

Total installation size: ~300MB (mostly dev dependencies)

## Next Steps

After installation:
1. Run `npm run dev` (or `pnpm dev`)
2. Open http://localhost:3000
3. Move your mouse around
4. Try the bot simulators
5. Watch the risk score change!

---

**Need help?** Check GETTING_STARTED.md for more details.
