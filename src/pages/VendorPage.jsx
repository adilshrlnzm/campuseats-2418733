import { useState } from 'react'
import { useParams, Link } from 'react-router'
import { useVendor } from '../hooks/useVendor'
import { useCart } from '../hooks/useCart'
import MenuList from '../components/MenuList'
import { Loading, ErrorMessage } from '../components/Status'

function VendorPage() {
  const { id } = useParams()
  const [showFavOnly, setShowFavOnly] = useState(false)
  
  // This must be: useVendor(id) — no second argument
  const { vendor, menu, loading, error } = useVendor(id) 
  const { favorites } = useCart()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />
  if (!vendor) return <div className="card"><h2>Vendor not found</h2><Link to="/">Back</Link></div>

  const itemsWithVendor = menu.map((item) => ({ 
    ...item, 
    vendorName: vendor.name,
    vendorOwnerUid: vendor.ownerUid ?? null 
  }))

  const visibleItems = showFavOnly
    ? itemsWithVendor.filter((item) => favorites.includes(item.id))
    : itemsWithVendor

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
        <h2 className="section-title" style={{ margin: 0 }}>Menu: {vendor.name}</h2>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 'bold' }}>
          <input type="checkbox" checked={showFavOnly} onChange={(e) => setShowFavOnly(e.target.checked)} style={{ width: '18px', height: '18px' }} />
          Favourites only
        </label>
      </div>
      <MenuList items={visibleItems} />
    </section>
  )
}

export default VendorPage