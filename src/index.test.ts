import { describe, it, expect } from 'vitest'
import { parseSpec, fmtBytes, isFetchError } from './index.js'

describe('parseSpec', () => {
  it('bare name defaults to latest', () => {
    expect(parseSpec('react')).toEqual({ name: 'react', version: 'latest' })
  })

  it('name@version', () => {
    expect(parseSpec('lodash@4.17.21')).toEqual({ name: 'lodash', version: '4.17.21' })
  })

  it('name@range', () => {
    expect(parseSpec('axios@^1')).toEqual({ name: 'axios', version: '^1' })
  })

  it('scoped package bare', () => {
    expect(parseSpec('@types/node')).toEqual({ name: '@types/node', version: 'latest' })
  })

  it('scoped package with version', () => {
    expect(parseSpec('@types/node@22.0.0')).toEqual({ name: '@types/node', version: '22.0.0' })
  })

  it('scoped package with range', () => {
    expect(parseSpec('@scope/pkg@^2')).toEqual({ name: '@scope/pkg', version: '^2' })
  })
})

describe('fmtBytes', () => {
  it('zero returns n/a', () => {
    expect(fmtBytes(0)).toBe('n/a')
  })

  it('negative returns n/a', () => {
    expect(fmtBytes(-1)).toBe('n/a')
  })

  it('bytes', () => {
    expect(fmtBytes(512)).toBe('512 B')
  })

  it('kilobytes', () => {
    expect(fmtBytes(85_100)).toBe('83.1 kB')
  })

  it('megabytes', () => {
    expect(fmtBytes(4_250_000)).toBe('4.05 MB')
  })

  it('exactly 1 kB', () => {
    expect(fmtBytes(1024)).toBe('1.0 kB')
  })
})

describe('isFetchError', () => {
  it('detects error objects', () => {
    expect(isFetchError({ spec: 'x', error: 'HTTP 404' })).toBe(true)
  })

  it('returns false for PkgDist', () => {
    expect(
      isFetchError({
        name: 'react',
        version: '18.0.0',
        description: 'UI lib',
        unpackedSize: 4000,
        fileCount: 10,
      }),
    ).toBe(false)
  })
})
