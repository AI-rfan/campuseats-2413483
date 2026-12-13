import { useState } from 'react'
import { changePickupTime, cancelOrder } from '../services/orders.js'

// Update and Delete for one order.
// OrdersPage shows it only while status is 'Received'.
function OrderActions({ order }) {
  // The draft remembers which saved pickupTime it was typed against. If the
  // Firestore doc changes while this form is open (onSnapshot), base no longer
  // matches and the input falls back to the newly saved time.
  const [draft, setDraft] = useState({
    base: order.pickupTime,
    time: order.pickupTime,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const time = draft.base === order.pickupTime ? draft.time : order.pickupTime

  async function handleSaveTime() {
    setError('')
    if (time < '07:00' || time > '22:00') {
      setError('Pickup must be between 7:00 am and 10:00 pm.')
      return
    }
    setBusy(true)
    try {
      await changePickupTime(order.id, time)
    } catch (err) {
      setError(`Could not change the time: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  async function handleCancel() {
    const ok = window.confirm(`Cancel your order from ${order.vendorName}?`)
    if (!ok) return
    setError('')
    setBusy(true)
    try {
      await cancelOrder(order.id)
    } catch (err) {
      setError(`Could not cancel the order: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="order-actions">
      <label htmlFor={`time-${order.id}`}>Pickup</label>
      <input
        id={`time-${order.id}`}
        type="time"
        min="07:00"
        max="22:00"
        value={time}
        onChange={(e) =>
          setDraft({ base: order.pickupTime, time: e.target.value })
        }
        disabled={busy}
      />
      <button
        type="button"
        className="btn btn-small"
        onClick={handleSaveTime}
        disabled={busy || time === order.pickupTime}
      >
        Save time
      </button>
      <button
        type="button"
        className="link danger"
        onClick={handleCancel}
        disabled={busy}
      >
        Cancel order
      </button>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default OrderActions
