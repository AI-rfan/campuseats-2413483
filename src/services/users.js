import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase.js'

// users/{uid} holds the profile and the ROLE. Every new account starts as a student.
export async function ensureUserProfile(user, name) {
  const ref = doc(db, 'users', user.uid)
  // onAuthStateChanged can fire before register() has saved the name, so the
  // doc may be created with an empty name; fill it in whenever a name is known.
  const wantedName = (name ?? user.displayName ?? '').trim()
  const snap = await getDoc(ref)
  if (!snap.exists()) {
    await setDoc(ref, {
      name: wantedName,
      email: user.email,
      role: 'student',
      createdAt: serverTimestamp(),
    })
  } else if (wantedName && !snap.data().name) {
    await updateDoc(ref, { name: wantedName })
  }
}

export function subscribeToProfile(uid, onData, onError) {
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => onData(snap.exists() ? snap.data() : null),
    onError,
  )
}
