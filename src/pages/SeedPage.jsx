import { useState } from 'react'
import { seedDemoData } from '../services/vendors.js'

function SeedPage() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSeed() {
    setBusy(true)
    setMessage('')
    setError('')
    try {
      const res = await fetch('/api/vendors.json')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      const vendors = Array.isArray(data) ? data : data?.vendors
      if (!Array.isArray(vendors)) {
        throw new Error('vendors.json has no vendors array')
      }
      await seedDemoData(vendors)
      setMessage(`Done: ${vendors.length} vendors written to Firestore.`)
    } catch (err) {
      setError(`Failed: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card">
      <h2 className="section-title">Seed Firestore</h2>
      <p className="muted">
        Development only. Copies public/api/vendors.json into the vendors
        collection and each vendor&apos;s menu subcollection.
      </p>
      <button className="btn" onClick={handleSeed} disabled={busy}>
        {busy ? 'Seeding...' : 'Load demo data'}
      </button>
      {message && <p role="status">{message}</p>}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}

export default SeedPage
