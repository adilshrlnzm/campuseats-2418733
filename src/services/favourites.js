import { doc, setDoc, onSnapshot, arrayUnion, arrayRemove } from 'firebase/firestore'
import { db } from '../firebase.js'

export function toggleFavInFirestore(uid, itemId, isCurrentlyFav) {
  const ref = doc(db, 'favourites', uid)
  // If it's already a fav, remove it. If not, add it.
  return setDoc(
    ref, 
    { items: isCurrentlyFav ? arrayRemove(itemId) : arrayUnion(itemId) }, 
    { merge: true }
  )
}

export function subscribeToFavourites(uid, onData) {
  return onSnapshot(doc(db, 'favourites', uid), (snap) => {
    onData(snap.exists() ? snap.data().items || [] : [])
  })
}