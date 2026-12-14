import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'
import {
  addMenuItem,
  deleteMenuItem,
  setItemAvailable,
  subscribeToMenu,
} from '../services/vendors.js'

const EMPTY = { name: '', description: '', price: '', category: '', photoUrl: '' }

function MenuManager({ vendorId }) {
  const {
    data: menu,
    loading,
    error: loadError,
  } = useSubscription(subscribeToMenu, [vendorId], [])
  const [values, setValues] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleChange = (e) =>
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  async function handleAdd(e) {
    e.preventDefault()
    if (busy) return
    const price = Number(values.price)
    if (!values.name.trim() || !(price > 0)) {
      return setError('Name and a price above 0 are required.')
    }
    const photoUrl = values.photoUrl.trim()
    if (photoUrl && !/^https?:\/\//i.test(photoUrl)) {
      return setError('Photo link must start with http:// or https://')
    }
    setError('')
    setBusy(true)
    try {
      await addMenuItem(vendorId, {
        name: values.name.trim(),
        description: values.description.trim(),
        category: values.category.trim(),
        price,
        photoUrl,
      })
      setValues(EMPTY)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleAvailable(item, available) {
    setError('')
    setBusy(true)
    try {
      await setItemAvailable(vendorId, item.id, available)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(item) {
    const ok = window.confirm(`Delete "${item.name}" from the menu?`)
    if (!ok) return
    setError('')
    setBusy(true)
    try {
      await deleteMenuItem(vendorId, item.id)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p className="muted">Loading menu...</p>

  return (
    <div className="dash-grid">
      <ul className="card cart-list">
        {loadError && (
          <li className="field-error" role="alert">
            {loadError}
          </li>
        )}
        {menu.length === 0 && <li className="muted">No items yet.</li>}
        {menu.map((item) => (
          <li key={item.id} className="cart-line">
            <p className="cart-name">
              {item.name} · RM {Number(item.price).toFixed(2)}
            </p>
            <label>
              <input
                type="checkbox"
                checked={Boolean(item.available)}
                disabled={busy}
                onChange={(e) => handleAvailable(item, e.target.checked)}
              />{' '}
              Available
            </label>
            <button
              type="button"
              className="link danger"
              disabled={busy}
              onClick={() => handleDelete(item)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      <form className="card form" onSubmit={handleAdd}>
        <h3>Add an item</h3>
        {['name', 'description', 'price', 'category', 'photoUrl'].map((f) => (
          <input
            key={f}
            name={f}
            placeholder={f === 'photoUrl' ? 'Photo link (optional)' : f}
            type={f === 'price' ? 'number' : 'text'}
            value={values[f]}
            onChange={handleChange}
            disabled={busy}
          />
        ))}
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn" disabled={busy}>
          {busy ? 'Adding...' : 'Add item'}
        </button>
      </form>
    </div>
  )
}

export default MenuManager
