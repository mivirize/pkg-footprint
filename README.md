# pkg-footprint

> Peek at an npm package's disk footprint before you install it.

[![npm](https://img.shields.io/npm/v/pkg-footprint)](https://www.npmjs.com/package/pkg-footprint)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![node](https://img.shields.io/node/v/pkg-footprint)](package.json)
[![zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)

Ever `npm install moment` only to realize it dumped **4 MB** into your `node_modules`?
`pkg-footprint` queries the npm registry metadata so you know the cost before you commit.

## Install

```bash
# One-off (no install needed)
npx pkg-footprint <package>

# Global
npm install -g pkg-footprint
```

## Usage

```bash
# Single package
pkg-footprint moment

# Multiple packages at once
pkg-footprint lodash react axios

# Pinned version
pkg-footprint lodash@4 react@18

# Scoped packages
pkg-footprint @types/node

# Machine-readable JSON
pkg-footprint react axios --json
```

## Example output

```
Fetching registry data for 4 package(s)...

  Package             Disk size   Files  Description
  ----------------------------------------------------------------------------------------------
  moment@2.30.1       4.15 MB     539    Parse, validate, manipulate, and display dates
  react@19.2.7        167.6 kB    27     React is a JavaScript library for building user interfaces.
  axios@1.18.0        1.66 MB     85     Promise based HTTP client for the browser and node.js
  @types/node@25.9.3  2.28 MB     109    TypeScript definitions for node
  ----------------------------------------------------------------------------------------------
  Total               8.26 MB
```

**Disk size** is the unpacked size — what actually lands in `node_modules/<package>`.
It does not include transitive dependencies.

## JSON mode

```bash
pkg-footprint lodash --json
```

```json
[
  {
    "name": "lodash",
    "version": "4.17.21",
    "description": "Lodash modular utilities.",
    "unpackedSize": 1412345,
    "fileCount": 1054
  }
]
```

## Why not bundlephobia?

[bundlephobia.com](https://bundlephobia.com) shows minified/gzipped bundle size — useful for frontend bundles.
`pkg-footprint` shows **disk size** — useful when you care about:

- `node_modules` bloat in server / Docker images
- CI layer cache invalidation cost
- Install speed (fewer files = faster installs)

## How it works

Calls `https://registry.npmjs.org/<pkg>/<version>` and reads `dist.unpackedSize` and `dist.fileCount` from the registry metadata. Zero network overhead beyond a single lightweight JSON fetch per package.

## Options

| Flag | Description |
|------|-------------|
| `--json` | Output as JSON array |
| `-h`, `--help` | Show help |

## Requirements

Node.js >= 18. Zero runtime dependencies.

## License

MIT
