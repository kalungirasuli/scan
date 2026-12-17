import { readFile } from 'node:fs/promises'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { documents } from './src/documents.js'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'native-pdf-routes',
      configureServer(server) {
        mountPdfRoutes(server, (document) => document.sourcePath)
      },
      configurePreviewServer(server) {
        mountPdfRoutes(server, (document) => document.assetPath)
      },
      async generateBundle() {
        for (const { source, assetPath } of documents.values()) {
          this.emitFile({
            type: 'asset',
            fileName: assetPath.slice(1),
            source: await readFile(source),
          })
        }

        this.emitFile({
          type: 'asset',
          fileName: 'vercel.json',
          source: await readFile(new URL('./vercel.json', import.meta.url)),
        })
      },
    },
  ],
})

function mountPdfRoutes(server, getPath) {
  server.middlewares.use((request, response, next) => {
    if (request.method === 'GET' || request.method === 'HEAD') {
      const url = new URL(request.url, 'http://localhost')
      const document = documents.get(url.pathname.replace(/\/$/, ''))

      if (document) {
        response.setHeader('Content-Disposition', `inline; filename="${document.filename}"`)
        request.url = getPath(document) + url.search
      }
    }

    next()
  })
}
