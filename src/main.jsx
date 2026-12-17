import { createRoot } from 'react-dom/client'
import './styles.css'

if (window.location.pathname !== '/') {
  createRoot(document.getElementById('root')).render(
    <main className="message">Document not found.</main>
  )
}
