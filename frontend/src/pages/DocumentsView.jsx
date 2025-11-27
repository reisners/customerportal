import React, { useEffect, useState } from 'react'
import { fetchDocuments, fileUrl } from '../api'

export default function DocumentsView({ customerId }) {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError('')
    fetchDocuments(customerId)
      .then(d => alive && setDocs(d))
      .catch(e => alive && setError(e.message))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [customerId])

  return (
    <div>
      <h3>Documents for customer {customerId}</h3>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {!loading && !error && (
        docs.length ? (
          <ul>
            {docs.map(d => (
              <li key={d.id}>
                <strong>{d.name}</strong> — {new Date(d.uploadedDate).toLocaleString()} — <a href={fileUrl(d.url)} target="_blank" rel="noopener noreferrer">Download</a>
              </li>
            ))}
          </ul>
        ) : (
          <p>No documents.</p>
        )
      )}
    </div>
  )
}
