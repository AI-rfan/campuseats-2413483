import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'
import { subscribeToMyVendor, setVendorOpen } from '../services/vendors.js'
import VendorOrders from '../components/VendorOrders.jsx'
import MenuManager from '../components/MenuManager.jsx'
import { Loading } from '../components/Status.jsx'

function DashboardPage() {
  const { user } = useAuth()
  const {
    data: vendor,
    loading,
    error,
  } = useSubscription(subscribeToMyVendor, [user?.uid])
  const [busy, setBusy] = useState(false)
  const [toggleError, setToggleError] = useState('')

  if (loading) return <Loading />
  if (error) {
    return (
      <p className="field-error" role="alert">
        Could not load your shop: {error}
      </p>
    )
  }
  if (!vendor) {
    return (
      <p className="muted">
        No shop is assigned to this account yet.{' '}
        <Link to="/become-vendor">Apply for a shop</Link>.
      </p>
    )
  }

  async function handleOpenChange(event) {
    setToggleError('')
    setBusy(true)
    try {
      await setVendorOpen(vendor.id, event.target.checked)
    } catch (err) {
      setToggleError(`Could not update the shop: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <h2 className="section-title">{vendor.name} dashboard</h2>
      <p className="muted">
        {vendor.approved ? 'Approved' : 'Waiting for admin approval'} ·{' '}
        {vendor.location}
      </p>
      <label>
        <input
          type="checkbox"
          checked={Boolean(vendor.isOpen)}
          onChange={handleOpenChange}
          disabled={busy}
        />{' '}
        Open now
      </label>
      {toggleError && (
        <p className="field-error" role="alert">
          {toggleError}
        </p>
      )}
      <VendorOrders ownerUid={user.uid} />
      <MenuManager vendorId={vendor.id} />
    </section>
  )
}

export default DashboardPage
