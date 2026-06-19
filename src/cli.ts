#!/usr/bin/env node
import { fetchAll, fmtBytes, isFetchError, type PkgDist } from './index.js'

function pad(s: string, w: number): string {
  return s.length >= w ? s.slice(0, w) : s + ' '.repeat(w - s.length)
}

const argv = process.argv.slice(2)
const jsonMode = argv.includes('--json')
const specs = argv.filter((a) => !a.startsWith('-'))

if (argv.includes('-h') || argv.includes('--help') || specs.length === 0) {
  process.stdout.write(`
pkg-footprint — peek at an npm package's disk size before installing

Usage:
  npx pkg-footprint <pkg[@ver]> [pkgs...]

Options:
  --json     Output JSON
  -h, --help Show help

Examples:
  npx pkg-footprint moment
  npx pkg-footprint lodash@4 axios react@18
  npx pkg-footprint @types/node@22

`.trimStart())
  process.exit(specs.length === 0 ? 1 : 0)
}

process.stderr.write(`Fetching registry data for ${specs.length} package(s)...\n`)

const results = await fetchAll(specs)

if (jsonMode) {
  process.stdout.write(JSON.stringify(results, null, 2) + '\n')
  process.exit(results.some(isFetchError) ? 1 : 0)
}

const rows = results.filter((r): r is PkgDist => !isFetchError(r))
const errors = results.filter(isFetchError)

if (rows.length === 0) {
  for (const e of errors) {
    process.stderr.write(`  x ${e.spec}: ${e.error}\n`)
  }
  process.exit(1)
}

const NAME_W = Math.max(9, ...rows.map((r) => `${r.name}@${r.version}`.length)) + 2
const SIZE_W = 12
const FILES_W = 7

process.stdout.write('\n')
process.stdout.write(
  '  ' +
    pad('Package', NAME_W) +
    pad('Disk size', SIZE_W) +
    pad('Files', FILES_W) +
    'Description\n',
)
process.stdout.write('  ' + '-'.repeat(NAME_W + SIZE_W + FILES_W + 55) + '\n')

let total = 0

for (const r of rows) {
  total += r.unpackedSize
  const label = `${r.name}@${r.version}`
  process.stdout.write(
    '  ' +
      pad(label, NAME_W) +
      pad(fmtBytes(r.unpackedSize), SIZE_W) +
      pad(r.fileCount > 0 ? String(r.fileCount) : '?', FILES_W) +
      r.description +
      '\n',
  )
}

if (rows.length > 1) {
  process.stdout.write('  ' + '-'.repeat(NAME_W + SIZE_W + FILES_W + 55) + '\n')
  process.stdout.write('  ' + pad('Total', NAME_W) + fmtBytes(total) + '\n')
}

process.stdout.write('\n')

for (const e of errors) {
  process.stderr.write(`  x ${e.spec}: ${e.error}\n`)
}

process.exit(errors.length > 0 ? 1 : 0)
