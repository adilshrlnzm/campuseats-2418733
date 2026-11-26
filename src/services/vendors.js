import {
  collection, doc, onSnapshot, query, where, writeBatch, getDocs,
} from 'firebase/firestore'
import { db } from '../firebase.js'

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

// Menus are a subcollection: vendors/{vendorId}/menu/{itemId}.
// B6 (digit 1): `category` === 'All' (or falsy) → no `where`, full menu.
// Otherwise → where('category', '==', category) runs a real filtered query.
export function subscribeToMenu(vendorId, category, onData, onError) {
  const base = collection(db, 'vendors', vendorId, 'menu')
  const q = category && category !== 'All'
    ? query(base, where('category', '==', category))
    : base

  return onSnapshot(
    q,
    (snapshot) =>
      onData(snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() }))),
    onError,
  )
}

// One-time read across all vendors' menus.
// FavouritesPage uses this to look up items by ID (favourites store IDs only).
export async function getAllMenuItems() {
  const vendorsSnap = await getDocs(collection(db, 'vendors'))
  const results = []
  for (const vDoc of vendorsSnap.docs) {
    const menuSnap = await getDocs(collection(db, 'vendors', vDoc.id, 'menu'))
    menuSnap.docs.forEach((mDoc) => {
      results.push({
        id: mDoc.id,
        vendorId: vDoc.id,
        vendorName: vDoc.data().name,
        ...mDoc.data(),
      })
    })
  }
  return results
}

// Copy public/api/vendors.json into Firestore. A batch writes all or nothing.
// Derives `categories` per vendor so the B6 filter dropdown has options.
export async function seedDemoData(vendors) {
  const batch = writeBatch(db)
  for (const { menu, id, ...vendor } of vendors) {
    const categories = [...new Set(menu.map((m) => m.category).filter(Boolean))]
    batch.set(doc(db, 'vendors', id), { ...vendor, categories })

    for (const { id: itemId, ...item } of menu) {
      batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
    }
  }
  await batch.commit()
}