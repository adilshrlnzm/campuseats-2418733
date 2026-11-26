import { useEffect, useState } from 'react'
import { subscribeToMyOrders } from '../services/orders.js'
import { useAuth } from './useAuth.js'

export function useMyOrders() {
  const { user, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      setOrders([])
      setLoading(false)
      return
    }
    setLoading(true)
    const unsubscribe = subscribeToMyOrders(
      user.uid,
      (data) => { setOrders(data); setLoading(false) },
      (err)  => { setError(err.message); setLoading(false) },
    )
    return unsubscribe
  }, [user, authLoading])

  return { orders, loading, error }
}