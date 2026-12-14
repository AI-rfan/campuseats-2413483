import { useEffect, useState } from 'react'

// One hook for any "subscribeTo..." service function. deps = the arguments it
// needs, e.g. useSubscription(subscribeToMenu, [vendorId], []).
//
// State is tagged with a key built from deps, so when the arguments change
// (another user, another vendor) the previous data is never shown while the
// new subscription is on its way. loading is derived the same way instead of
// calling setState synchronously inside the effect.
export function useSubscription(subscribe, deps, initial = null) {
  const key = deps.map((d) => (d == null ? '\u0000' : String(d))).join('|')
  const waiting = deps.some((d) => d == null)

  const [state, setState] = useState({
    key: null,
    data: null,
    loading: true,
    error: null,
  })

  useEffect(() => {
    if (waiting) return // e.g. user.uid is not there yet
    const unsubscribe = subscribe(
      ...deps,
      (value) => setState({ key, data: value, loading: false, error: null }),
      (err) =>
        setState({ key, data: null, loading: false, error: err.message }),
    )
    return unsubscribe
    // `deps` is summarised by `key`; `subscribe` is a stable service function.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  if (waiting) return { data: initial, loading: false, error: null }
  if (state.key !== key) return { data: initial, loading: true, error: null }
  if (state.error) return { data: initial, loading: false, error: state.error }
  return { data: state.data ?? initial, loading: state.loading, error: null }
}
