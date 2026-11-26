import { useState } from 'react'
import { useParams, Link } from 'react-router'
import { useVendor } from '../hooks/useVendor'
import { useCart } from '../hooks/useCart'
import MenuList from '../components/MenuList'
import { Loading, ErrorMessage } from '../components/Status'

function VendorPage() {
  const { id } = useParams()
  // B6 (digit 1): category lives in state and drives the Firestore query.
  const [category, setCategory] = useState('All')
  const [showFavOnly, setShowFavOnly] = useState(false)

  const { vendor, menu, loading, error } = useVendor(id, category)
  const { favorites } = useCart()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />
  if (!vendor) {
    return (
      <div className="card" style={{ textAlign: 'center' }}>
        <h2>Vendor not found</h2>
        <Link to="/">Back to home</Link>
      </div>
    )
  }

  // Fallback for un-re-seeded databases: derive categories from whatever menu we have.
  const categories = vendor.categories?.length
    ? vendor.categories
    : [...new Set(menu.map((m) => m.category).filter(Boolean))]

  // Each cart line needs its vendor so orders can be split per vendor.
  const itemsWithVendor = menu.map((item) => ({ ...item, vendorName: vendor.name }))
  const visibleItems = showFavOnly
    ? itemsWithVendor.filter((item) => favorites.includes(item.id))
    : itemsWithVendor

  return (
    <section>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '1.5rem',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <h2 className="section-title" style={{ margin: 0 }}>
          Menu: {vendor.name}
        </h2>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* B6: category filter — a real Firestore query */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold' }}>
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ padding: '0.35rem', borderRadius: '8px', border: '1px solid #c5cbd3' }}
            >
              <option value="All">All</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 'bold' }}>
            <input
              type="checkbox"
              checked={showFavOnly}
              onChange={(e) => setShowFavOnly(e.target.checked)}
              style={{ width: '18px', height: '18px' }}
            />
            Favourites only
          </label>
        </div>
      </div>

      <MenuList items={visibleItems} />
    </section>
  )
}

export default VendorPage