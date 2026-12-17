import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { getDocumentForPath } from './documents.js'
import './styles.css'

const PdfViewer = lazy(() => import('./PdfViewer.jsx'))
const pathname = window.location.pathname
const documentInfo = getDocumentForPath(pathname)

if (documentInfo) {
  document.title = documentInfo.title
}

createRoot(document.getElementById('root')).render(
  documentInfo ? (
    <Suspense fallback={null}>
      <PdfViewer {...documentInfo} />
    </Suspense>
  ) : pathname !== '/' ? (
    <main className="message">Document not found.</main>
  ) : null,
)
