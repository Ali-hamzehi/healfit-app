import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { authRoutes, patientRoutes } from '../src/app/routes'

const publicFiles = [
  'index.html',
  'manifest.webmanifest',
  'assets/brand/apple-icon.webp',
  'assets/brand/healfit-logo.webp',
  'assets/brand/icon-192.png',
  'assets/brand/icon-512.png',
  'assets/brand/icon-maskable-512.png',
  'assets/brand/apple-touch-icon.png',
  'assets/brand/favicon-32.png',
]

const publicArtifact = /^assets\/[\w.-]+-[\w-]+\.(?:js|css|woff2?|mjs)$/
const routes = [
  ...Object.values(patientRoutes),
  ...Object.values(authRoutes),
].map(
  ({ path }) =>
    '^' +
    path
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/:\w+/g, '[a-zA-Z0-9][a-zA-Z0-9-]{0,95}') +
    (path === '/' ? '$' : '/?$'),
)

export function publicPwa(version: string): Plugin {
  return {
    name: 'healfit-public-pwa',
    apply: 'build',
    async writeBundle({ dir }, bundle) {
      if (!dir) throw new Error('The PWA needs a build output directory')
      const worker = await readFile(
        new URL('./public-worker.js', import.meta.url),
        'utf8',
      )
      const paths = [
        ...publicFiles,
        ...Object.keys(bundle).filter((path) => publicArtifact.test(path)),
      ].sort()
      const assets = Object.fromEntries(
        await Promise.all(
          paths.map(async (path) => {
            const content = await readFile(resolve(dir, path))
            return [
              path,
              'sha256-' + createHash('sha256').update(content).digest('base64'),
            ]
          }),
        ),
      )
      const hash = createHash('sha256')
        .update(worker)
        .update(JSON.stringify({ assets, routes }))
        .digest('hex')
        .slice(0, 20)
      const release = { id: version + '-' + hash, assets, routes }
      await writeFile(
        resolve(dir, 'sw.js'),
        'const HF_RELEASE = ' + JSON.stringify(release) + '\n' + worker,
      )
    },
  }
}
