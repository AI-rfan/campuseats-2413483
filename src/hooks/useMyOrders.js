import { useEffect, useState } from 'react'
import { subscribeToMyOrders } from '../services/orders.js'
import { useAuth } from './useAuth.js'

export function useMyOrders() {
  const { user } = useAuth()
  const uid = user?.uid ?? null

  // Keep the uid the data belongs to, so a signed-out user (or a different
  // account) can never see the previous account's orders while the new
  // snapshot is still loading.
  const [data, setData] = useState({
    uid: null,
    orders: [],
    loading: false,
    error: null,
  })

  useEffect(() => {
    if (!uid) return // guests: no listener and nothing to clean up
    const unsubscribe = subscribeToMyOrders(
      uid,
      (orders) => setData({ uid, orders, loading: false, error: null }),
      (err) =>
        setData({ uid, orders: [], loading: false, error: err.message }),
    )
    return unsubscribe
  }, [uid])

  if (!uid) return { orders: [], loading: false, error: null }
  if (data.uid !== uid) return { orders: [], loading: true, error: null }
  return { orders: data.orders, loading: data.loading, error: data.error }
}
