import { collection, doc, onSnapshot, query, where, addDoc, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp, getDocs } from 'firebase/firestore'
import { db } from '../firebase.js'

const list = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }))

export function subscribeToVendors(onData, onError) {
  // TODO 2 filled in: only approved stalls
  const q = query(collection(db, 'vendors'), where('approved', '==', true))
  return onSnapshot(q, (s) => onData(list(s)), onError)
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(doc(db, 'vendors', vendorId), (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null), onError)
}

export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(collection(db, 'vendors'), where('ownerUid', '==', uid))
  return onSnapshot(q, (s) => onData(list(s)[0] ?? null), onError)
}

export function subscribeToPendingVendors(onData, onError) {
  const q = query(collection(db, 'vendors'), where('approved', '==', false))
  return onSnapshot(q, (s) => onData(list(s)), onError)
}

export function subscribeToMenu(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, 'vendors', vendorId, 'menu'), 
    // Add vendorId here so the cart knows which shop it belongs to!
    (s) => onData(s.docs.map((d) => ({ id: d.id, vendorId, ...d.data() }))), 
    onError
  )
}
export function applyAsVendor(user, { name, location, openHours }) {
  return addDoc(collection(db, 'vendors'), {
    name, location, openHours, isOpen: false,
    approved: false, ownerUid: user.uid, createdAt: serverTimestamp(),
  })
}

export async function approveVendor(vendor) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'vendors', vendor.id), { approved: true })
  batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })
  await batch.commit()
}

export const setVendorOpen = (vendorId, isOpen) => updateDoc(doc(db, 'vendors', vendorId), { isOpen })

export async function addMenuItem(vendorId, item) {
  const ref = doc(collection(db, 'vendors', vendorId, 'menu'))
  await setDoc(ref, { ...item, photoUrl: item.photoUrl || null, available: true })
}

export const setItemAvailable = (vendorId, itemId, available) => updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { available })
export const deleteMenuItem = (vendorId, itemId) => deleteDoc(doc(db, 'vendors', vendorId, 'menu', itemId))

export async function getAllMenuItems() {
  const vendorsSnap = await getDocs(query(collection(db, 'vendors'), where('approved', '==', true)))
  const results = []
  for (const vDoc of vendorsSnap.docs) {
    const menuSnap = await getDocs(collection(db, 'vendors', vDoc.id, 'menu'))
    menuSnap.docs.forEach((mDoc) => {
      results.push({ id: mDoc.id, vendorId: vDoc.id, vendorName: vDoc.data().name, ...mDoc.data() })
    })
  }
  return results
}

export async function seedDemoData(vendors) {
  const batch = writeBatch(db)
  for (const { menu, id, ...vendor } of vendors) {
    const categories = [...new Set(menu.map((m) => m.category).filter(Boolean))]
    // ADDED: approved: true and ownerUid: null so they show up
    batch.set(doc(db, 'vendors', id), { ...vendor, categories, approved: true, ownerUid: null })
    for (const { id: itemId, ...item } of menu) {
      batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
    }
  }
  await batch.commit()
}