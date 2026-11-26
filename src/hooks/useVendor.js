import { useEffect, useState } from 'react'
import { subscribeToVendor, subscribeToMenu } from '../services/vendors.js'

export function useVendor(vendorId, category = 'All') {
  const [vendor, setVendor] = useState(undefined) // undefined = loading, null = not found
  const [menu, setMenu] = useState([])
  const [error, setError] = useState(null)

  // Vendor doc: live on mount, whenever vendorId changes.
  useEffect(() => {
    const stop = subscribeToVendor(vendorId, setVendor, (err) => setError(err.message))
    return stop
  }, [vendorId])

  // Menu: live, and re-subscribes when category changes (B6).
  useEffect(() => {
    const stop = subscribeToMenu(vendorId, category, setMenu, (err) => setError(err.message))
    return stop
  }, [vendorId, category])

  return { vendor, menu, loading: vendor === undefined && !error, error }
}