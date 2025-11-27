import React, { useEffect, useState } from 'react'
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import DocumentsView from './pages/DocumentsView'
import TicketsOverview from './pages/TicketsOverview'
import NewCaseForm from './pages/NewCaseForm'

function useQuery() {
  const { search } = useLocation()
  return React.useMemo(() => new URLSearchParams(search), [search])
}

function Header({ customerId, setCustomerId }) {
  const [input, setInput] = useState(customerId)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    setInput(customerId)
  }, [customerId])

  const apply = () => {
    const params = new URLSearchParams(location.search)
    if (input) params.set('customerId', input)
    else params.delete('customerId')
    navigate({ pathname: location.pathname, search: params.toString() })
  }

  return (
    <header style={{ display: 'flex', gap: 16, alignItems: 'center', padding: 12, borderBottom: '1px solid #ddd' }}>
      <h2 style={{ margin: 0 }}>Customer Portal</h2>
      <nav style={{ display: 'flex', gap: 12 }}>
        <Link to={`/?customerId=${encodeURIComponent(customerId)}`}>Documents</Link>
        <Link to={`/tickets?customerId=${encodeURIComponent(customerId)}`}>Tickets</Link>
        <Link to={`/new-case?customerId=${encodeURIComponent(customerId)}`}>New Case</Link>
      </nav>
      <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
        <label>Customer ID:</label>
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="e.g. 1" />
        <button onClick={apply}>Apply</button>
      </div>
    </header>
  )
}

export default function App() {
  const query = useQuery()
  const [customerId, setCustomerId] = useState(query.get('customerId') || '1')
  const location = useLocation()

  useEffect(() => {
    const q = new URLSearchParams(location.search)
    const cid = q.get('customerId')
    if (cid && cid !== customerId) setCustomerId(cid)
  }, [location.search])

  return (
    <div>
      <Header customerId={customerId} setCustomerId={setCustomerId} />
      <main style={{ padding: 16 }}>
        <Routes>
          <Route path="/" element={<DocumentsView customerId={customerId} />} />
          <Route path="/tickets" element={<TicketsOverview customerId={customerId} />} />
          <Route path="/new-case" element={<NewCaseForm customerId={customerId} />} />
        </Routes>
      </main>
    </div>
  )
}
