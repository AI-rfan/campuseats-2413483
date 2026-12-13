import { arrayRemove, arrayUnion, doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '../firebase.js'

// Live list of the item ids this user saved: favourites/{uid}.itemIds
export function subscribeToFavourites(uid, onData, onError) {
  return onSnapshot(
    doc(db, 'favourites', uid),
    (snap) => onData(snap.exists() ? (snap.data().itemIds ?? []) : []),
    onError,
  )
}

// Add or remove one item id without touching the rest of the array.
// `isFav` is the state BEFORE the click: true removes, false adds.
export function toggleFavourite(uid, itemId, isFav) {
  return setDoc(
    doc(db, 'favourites', uid),
    { itemIds: isFav ? arrayRemove(itemId) : arrayUnion(itemId) },
    { merge: true },
  )
}
