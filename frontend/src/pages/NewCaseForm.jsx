import React, { useState } from 'react'
import { createCase } from '../api'
import { useNavigate } from 'react-router-dom'

export default function NewCaseForm({ customerId }) {
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState('Support')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!subject.trim()) {
      setError('Subject is required')
      return
    }

    try {
      setLoading(true)
      const data = { subject: subject.trim(), description: description.trim() || undefined, type }
      const created = await createCase(customerId, data)
      setSuccess(`Case created with ID ${created.caseId}`)
      // redirect to tickets after a short delay
      setTimeout(() => {
        navigate(`/tickets?customerId=${encodeURIComponent(customerId)}`)
      }, 800)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h3>Open new case for customer {customerId}</h3>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12, maxWidth: 500 }}>
        <label>
          Subject*<br />
          <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject" />
        </label>
        <label>
          Description<br />
          <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the issue (optional)" rows={4} />
        </label>
        <label>
          Type<br />
          <select value={type} onChange={e => setType(e.target.value)}>
            <option>Support</option>
            <option>Billing</option>
            <option>Feature Request</option>
            <option>Other</option>
          </select>
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit'}</button>
          <button type="button" onClick={() => navigate(`/tickets?customerId=${encodeURIComponent(customerId)}`)}>Cancel</button>
        </div>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {success && <p style={{ color: 'green' }}>{success}</p>}
      </form>
    </div>
  )
}
