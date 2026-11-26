import { doc, getDoc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase.js'

// Create a user profile if it doesn't exist. Default role is student.
export async function ensureUserProfile(user, name) {
  if (!user) return
  const ref = doc(db, 'users', user.uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) {
    await setDoc(ref, {
      name: name || user.displayName || 'Student',
      email: user.email,
      role: 'student'
    })
  } else if (name && !snap.data().name) {
    await updateDoc(ref, { name })
  }
}

// Listen to the user's profile to get their role live
export function subscribeToProfile(uid, onData, onError) {
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => onData(snap.exists() ? snap.data() : null),
    onError
  )
}