import React, { useEffect, useState } from 'react'
import { fetchCases } from '../api'

export default function TicketsOverview({ customerId }) {
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError('')
    fetchCases(customerId)
      .then(d => alive && setCases(d))
      .catch(e => alive && setError(e.message))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [customerId])

  return (
    <div>
      <h3>Tickets for customer {customerId}</h3>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {!loading && !error && (
        cases.length ? (
          <table border="1" cellPadding="6" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Case ID</th>
                <th>Subject</th>
                <th>Type</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {cases.map(c => (
                <tr key={c.caseId}>
                  <td>{c.caseId}</td>
                  <td>{c.subject}</td>
                  <td>{c.type}</td>
                  <td>{c.status}</td>
                  <td>{new Date(c.createdDate).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No tickets.</p>
        )
      )}
    </div>
  )
}
