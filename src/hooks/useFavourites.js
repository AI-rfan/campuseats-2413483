import { useCallback, useEffect, useState } from 'react'
import {
  subscribeToFavourites,
  toggleFavourite as toggleFavouriteDoc,
} from '../services/favourites.js'
import { useAuth } from './useAuth.js'

export function useFavourites() {
  const { user } = useAuth()
  const uid = user?.uid ?? null

  // Data is tagged with the uid it belongs to (same pattern as useMyOrders):
  // after sign-out or an account switch the previous user's favourites are
  // never shown while the new snapshot is loading.
  const [data, setData] = useState({
    uid: null,
    favourites: [],
    loading: false,
    error: null,
  })
  const [writeError, setWriteError] = useState({ uid: null, message: null })

  useEffect(() => {
    if (!uid) return // guests: no listener at all
    const unsubscribe = subscribeToFavourites(
      uid,
      (itemIds) =>
        setData({ uid, favourites: itemIds, loading: false, error: null }),
      (err) =>
        setData({ uid, favourites: [], loading: false, error: err.message }),
    )
    return unsubscribe
  }, [uid])

  // `isFav` is the state BEFORE the click: true removes, false adds.
  const toggleFavourite = useCallback(
    async (itemId, isFav) => {
      if (!uid) return // guests never write
      try {
        await toggleFavouriteDoc(uid, itemId, isFav)
        setWriteError({ uid, message: null })
      } catch (err) {
        setWriteError({ uid, message: err.message })
      }
    },
    [uid],
  )

  const removeFavourite = useCallback(
    (itemId) => toggleFavourite(itemId, true),
    [toggleFavourite],
  )

  if (!uid) {
    return {
      favourites: [],
      loading: false,
      error: null,
      toggleFavourite,
      removeFavourite,
    }
  }
  if (data.uid !== uid) {
    return {
      favourites: [],
      loading: true,
      error: null,
      toggleFavourite,
      removeFavourite,
    }
  }
  const error =
    data.error ?? (writeError.uid === uid ? writeError.message : null)
  return {
    favourites: data.favourites,
    loading: data.loading,
    error,
    toggleFavourite,
    removeFavourite,
  }
}
