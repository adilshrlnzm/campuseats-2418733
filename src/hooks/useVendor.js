import { useEffect, useState } from 'react'
import { subscribeToVendor, subscribeToMenu } from '../services/vendors.js'

export function useVendor(vendorId) {
  const [vendor, setVendor] = useState(undefined)
  const [menu, setMenu] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    const stop = subscribeToVendor(vendorId, setVendor, (err) => setError(err.message))
    return stop
  }, [vendorId])

  useEffect(() => {
    // This must be: subscribeToMenu(vendorId, onData, onError)
    const stop = subscribeToMenu(vendorId, setMenu, (err) => setError(err.message))
    return stop
  }, [vendorId])

  return { vendor, menu, loading: vendor === undefined && !error, error }
}