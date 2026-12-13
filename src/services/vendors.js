import { collection, doc, onSnapshot, writeBatch } from 'firebase/firestore'
import { db } from '../firebase.js'

// Every subscribe function returns an unsubscribe function for useEffect cleanup.
export function subscribeToVendors(onData, onError) {
  return onSnapshot(
    collection(db, 'vendors'),
    (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  )
}

// Menus are a subcollection: vendors/{vendorId}/menu/{itemId}
export function subscribeToMenu(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, 'vendors', vendorId, 'menu'),
    (snapshot) =>
      onData(snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() }))),
    onError,
  )
}

// Menus for several vendors at once: one listener per vendor subcollection.
// Returns ONE cleanup that stops every listener.
export function subscribeToAllMenus(vendorIds, onData, onError) {
  const menus = new Map() // vendorId -> that vendor's menu items
  const unsubscribes = vendorIds.map((vendorId) =>
    onSnapshot(
      collection(db, 'vendors', vendorId, 'menu'),
      (snapshot) => {
        menus.set(
          vendorId,
          snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() })),
        )
        onData([...menus.values()].flat())
      },
      onError,
    ),
  )
  return () => {
    for (const unsubscribe of unsubscribes) unsubscribe()
  }
}

// One-off: copy public/api/vendors.json into Firestore. A batch writes all or nothing.
export async function seedDemoData(vendors) {
  const batch = writeBatch(db)
  for (const { menu, id, ...vendor } of vendors) {
    batch.set(doc(db, 'vendors', id), vendor)
    for (const { id: itemId, ...item } of menu) {
      batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
    }
  }
  await batch.commit()
}
