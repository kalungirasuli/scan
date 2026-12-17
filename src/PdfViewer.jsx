import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { useEffect, useRef, useState } from 'react'

GlobalWorkerOptions.workerSrc = workerUrl

export default function PdfViewer({ url, title }) {
  const [pdf, setPdf] = useState(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const loadingTask = getDocument({ url })

    loadingTask.promise.then(setPdf, () => {
      if (!loadingTask.destroyed) setFailed(true)
    })

    return () => {
      void loadingTask.destroy()
    }
  }, [url])

  if (!pdf) {
    return failed ? (
      <main className="message" role="status">
        This PDF could not be opened.
      </main>
    ) : null
  }

  return (
    <main className="viewer" aria-label={title}>
      <PdfPage
        key={pageNumber}
        pdf={pdf}
        pageNumber={pageNumber}
        label={pdf.numPages > 1 ? `${title}, page ${pageNumber}` : title}
      />
      {pdf.numPages > 1 && (
        <nav className="pagination" aria-label="PDF pages">
          <button disabled={pageNumber === 1} onClick={() => setPageNumber(pageNumber - 1)}>
            Previous
          </button>
          <span aria-live="polite">Page {pageNumber} of {pdf.numPages}</span>
          <button disabled={pageNumber === pdf.numPages} onClick={() => setPageNumber(pageNumber + 1)}>
            Next
          </button>
        </nav>
      )}
    </main>
  )
}

function PdfPage({ pdf, pageNumber, label }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    let observer
    let renderTask
    let disposed = false

    async function renderPage(page, unscaledViewport, { width, height }) {
      if (!width || !height) return

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      const scale = Math.min(width / unscaledViewport.width, height / unscaledViewport.height)
      const viewport = page.getViewport({ scale })

      renderTask?.cancel()
      canvas.style.width = `${viewport.width}px`
      canvas.style.height = `${viewport.height}px`
      canvas.width = Math.ceil(viewport.width * pixelRatio)
      canvas.height = Math.ceil(viewport.height * pixelRatio)

      let task
      try {
        task = page.render({
          canvas,
          viewport,
          transform: [pixelRatio, 0, 0, pixelRatio, 0, 0],
          background: '#ffffff',
        })
        renderTask = task
        await task.promise
        if (!disposed && task === renderTask) setStatus('ready')
      } catch (error) {
        if (!disposed && (!task || task === renderTask) && error.name !== 'RenderingCancelledException') {
          setStatus('failed')
        }
      }
    }

    pdf.getPage(pageNumber).then((page) => {
      if (disposed) return

      const unscaledViewport = page.getViewport({ scale: 1 })
      observer = new ResizeObserver(([entry]) => {
        void renderPage(page, unscaledViewport, entry.contentRect)
      })
      observer.observe(container)
    }).catch(() => {
      if (!disposed) setStatus('failed')
    })

    return () => {
      disposed = true
      observer?.disconnect()
      renderTask?.cancel()
    }
  }, [pdf, pageNumber])

  return (
    <div className="page" ref={containerRef}>
      <canvas ref={canvasRef} role="img" aria-label={label} hidden={status !== 'ready'} />
      {status === 'failed' && (
        <p className="page-message" role="status">
          This PDF page could not be displayed.
        </p>
      )}
    </div>
  )
}
