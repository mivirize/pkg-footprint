import https from 'node:https'

export interface PkgDist {
  readonly name: string
  readonly version: string
  readonly description: string
  readonly unpackedSize: number
  readonly fileCount: number
}

export interface FetchError {
  readonly spec: string
  readonly error: string
}

/** Parse "name@version" — handles scoped packages like @scope/name@1.0. */
export function parseSpec(spec: string): { name: string; version: string } {
  if (spec.startsWith('@')) {
    const rest = spec.slice(1)
    const atIdx = rest.indexOf('@')
    if (atIdx === -1) return { name: spec, version: 'latest' }
    return { name: `@${rest.slice(0, atIdx)}`, version: rest.slice(atIdx + 1) }
  }
  const atIdx = spec.indexOf('@')
  if (atIdx <= 0) return { name: spec, version: 'latest' }
  return { name: spec.slice(0, atIdx), version: spec.slice(atIdx + 1) }
}

/** Format byte count as human-readable string. */
export function fmtBytes(n: number): string {
  if (n <= 0) return 'n/a'
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} kB`
  return `${(n / 1024 / 1024).toFixed(2)} MB`
}

function getJson(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { Accept: 'application/json' } }, (res) => {
        if (res.statusCode !== 200) {
          res.resume()
          reject(new Error(`HTTP ${res.statusCode}`))
          return
        }
        const chunks: Buffer[] = []
        res.on('data', (c: Buffer) => chunks.push(c))
        res.on('end', () => {
          try {
            resolve(JSON.parse(Buffer.concat(chunks).toString()))
          } catch {
            reject(new Error('Invalid JSON from registry'))
          }
        })
      })
      .on('error', reject)
  })
}

/** Fetch size metadata for a single package spec (e.g. "react", "lodash@4"). */
export async function fetchSize(spec: string): Promise<PkgDist> {
  const { name, version } = parseSpec(spec)
  const encodedName = name.startsWith('@')
    ? `@${encodeURIComponent(name.slice(1))}`
    : encodeURIComponent(name)
  const encodedVer = encodeURIComponent(version)
  const url = `https://registry.npmjs.org/${encodedName}/${encodedVer}`

  const data = (await getJson(url)) as Record<string, unknown>
  const dist = (data.dist as Record<string, unknown>) ?? {}

  return {
    name: String(data.name ?? name),
    version: String(data.version ?? version),
    description: String(data.description ?? '').slice(0, 70),
    unpackedSize: Number(dist.unpackedSize ?? 0),
    fileCount: Number(dist.fileCount ?? 0),
  }
}

/** Fetch sizes for multiple specs concurrently. */
export async function fetchAll(
  specs: readonly string[],
): Promise<Array<PkgDist | FetchError>> {
  const settled = await Promise.allSettled(specs.map(fetchSize))
  return settled.map((r, i) =>
    r.status === 'fulfilled'
      ? r.value
      : ({ spec: specs[i], error: (r.reason as Error).message } satisfies FetchError),
  )
}

export function isFetchError(x: PkgDist | FetchError): x is FetchError {
  return 'error' in x
}
