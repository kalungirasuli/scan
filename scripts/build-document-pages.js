import { createHash } from 'node:crypto'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { documents } from '../src/documents.js'

const dist = new URL('../dist/', import.meta.url)
const images = new URL('document-pages/', dist)
const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8')
const imageWidths = [480, 768, 1200, 1800]

await mkdir(images, { recursive: true })

for (const [route, { url, title }] of documents) {
  const data = new Uint8Array(await readFile(new URL(url)))
  const task = getDocument({ data })

  try {
    const pdf = await task.promise
    if (pdf.numPages !== 1) continue

    const page = await pdf.getPage(1)
    const { width, height } = page.getViewport({ scale: 1 })
    const variants = []

    for (const imageWidth of imageWidths) {
      const viewport = page.getViewport({ scale: imageWidth / width })
      const frame = pdf.canvasFactory.create(imageWidth, Math.round(viewport.height))

      try {
        await page.render({ canvas: frame.canvas, viewport, background: '#ffffff' }).promise
        const image = await frame.canvas.encode('webp', 90)
        const hash = createHash('sha256').update(image).digest('hex').slice(0, 16)
        const file = `${hash}.webp`
        await writeFile(new URL(file, images), image)
        variants.push({ src: `/document-pages/${file}`, width: frame.canvas.width, height: frame.canvas.height })
      } finally {
        pdf.canvasFactory.destroy(frame)
      }
    }

    const pageUrl = new URL(`.${route}.html`, dist)
    await mkdir(new URL('.', pageUrl), { recursive: true })
    await writeFile(pageUrl, renderPage(title, width / height, variants))
    console.log(`Prepared ${route} for immediate image loading.`)
  } finally {
    await task.destroy()
  }
}

await copyFile(new URL('../vercel.json', import.meta.url), new URL('vercel.json', dist))

function renderPage(title, ratio, variants) {
  const defaultImage = variants[1]
  const srcSet = variants.map(({ src, width }) => `${src} ${width}w`).join(', ')
  const mobileSize = `min(100vw, ${ratio * 100}vh)`
  const sizes = [
    `(max-width: 767px) ${mobileSize}`,
    `(hover: none) and (pointer: coarse) ${mobileSize}`,
    `min(96vw, ${ratio * 96}vh)`,
  ].join(', ')

  return '<!doctype html>' + renderToStaticMarkup(
    h('html', { lang: 'en' },
      h('head', null,
        h('meta', { charSet: 'utf-8' }),
        h('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' }),
        h('link', { rel: 'icon', href: 'data:,' }),
        h('title', null, title),
        h('style', null, styles),
      ),
      h('body', null,
        h('main', { className: 'document-preview', style: { '--document-ratio': ratio } },
          h('img', {
            src: defaultImage.src,
            srcSet,
            sizes,
            width: defaultImage.width,
            height: defaultImage.height,
            alt: title,
            fetchPriority: 'high',
          }),
        ),
      ),
    ),
  )
}
