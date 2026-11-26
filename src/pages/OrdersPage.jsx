import { Link } from 'react-router'
import { useMyOrders } from '../hooks/useMyOrders'
import { Loading, ErrorMessage } from '../components/Status'
import OrderStatus from '../components/OrderStatus'
import OrderActions from '../components/OrderActions'

function OrdersPage() {
  const { orders, loading, error } = useMyOrders()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />

  if (orders.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center' }}>
        <h2>No orders yet</h2>
        <Link to="/">Go to menu</Link>
      </div>
    )
  }

  return (
    <div>
      <h2 className="section-title">My Orders</h2>
      <p className="muted">Status updates appear here live.</p>

      <ul className="order-list">
        {orders.map((order) => (
          <li key={order.id} className="card" style={{ marginBottom: '1rem' }}>
            <p className="cart-name">
              {order.vendorName} · pickup {order.pickupTime}
            </p>
            <p className="muted">
              {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
            </p>
            <p className="muted">
              Placed{' '}
              {order.createdAt
                ? order.createdAt.toDate().toLocaleString('en-MY')
                : 'just now'}
            </p>
            <p className="price">RM {order.total.toFixed(2)}</p>
            <OrderStatus status={order.status} />
            {order.status === 'Received' && <OrderActions order={order} />}
          </li>
        ))}
      </ul>
      <Link to="/" className="btn">Back to Menu</Link>
    </div>
  )
}

export default OrdersPage