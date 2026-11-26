import { useEffect, useState } from 'react'
import { useCart } from '../hooks/useCart'
import { getAllMenuItems } from '../services/vendors'
import MenuItemCard from '../components/MenuItemCard'
import { Loading, ErrorMessage } from '../components/Status'

function FavouritesPage() {
  const { favorites } = useCart()
  const [allItems, setAllItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    getAllMenuItems()
      .then((items) => { if (!cancelled) { setAllItems(items); setLoading(false) } })
      .catch((err) => { if (!cancelled) { setError(err.message); setLoading(false) } })
    return () => { cancelled = true }
  }, [])

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />

  const favoriteItems = allItems.filter((item) => favorites.includes(item.id))

  return (
    <div>
      <h2 className="section-title">My Favourites</h2>
      {favoriteItems.length === 0 ? (
        <p className="muted">You haven't hearted any food yet!</p>
      ) : (
        <div className="menu-grid">
          {favoriteItems.map((item) => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}

export default FavouritesPage