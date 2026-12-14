import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'
import {
  STATUSES,
  subscribeToVendorOrders,
  updateOrderStatus,
} from '../services/orders.js'

function nextStatus(status) {
  const index = STATUSES.indexOf(status)
  return index >= 0 ? STATUSES[index + 1] : null
}

function VendorOrders({ ownerUid }) {
  const {
    data: orders,
    loading,
    error: loadError,
  } = useSubscription(subscribeToVendorOrders, [ownerUid], [])
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  if (loading) return <p className="muted">Loading orders...</p>

  const active = orders.filter((o) => o.status !== 'Collected')

  async function handleAdvance(order) {
    const next = nextStatus(order.status)
    if (!next) return
    setError('')
    setBusyId(order.id)
    try {
      await updateOrderStatus(order.id, next)
    } catch (err) {
      setError(`Could not update the order: ${err.message}`)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="card">
      <h3>Incoming orders ({active.length})</h3>
      {loadError && (
        <p className="field-error" role="alert">
          {loadError}
        </p>
      )}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      {active.length === 0 && <p className="muted">No active orders.</p>}
      <ul className="cart-list">
        {active.map((order) => {
          const next = nextStatus(order.status)
          return (
            <li key={order.id} className="cart-line">
              <p className="cart-name">
                {order.studentName} · {order.pickupTime}
              </p>
              <p className="muted">
                {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
              </p>
              <p className="tag">{order.status}</p>
              {next && (
                <button
                  type="button"
                  className="btn btn-small"
                  onClick={() => handleAdvance(order)}
                  disabled={busyId === order.id}
                >
                  Mark {next}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default VendorOrders
