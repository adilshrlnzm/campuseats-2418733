import { useState } from 'react';
import { useNavigate } from 'react-router';
import CartItem from '../components/CartItem';
import CheckoutForm from '../components/CheckoutForm';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { placeOrders } from '../services/orders';

function CartPage() {
  const navigate = useNavigate();
  const { cart, changeQty, removeFromCart, total, clearCart } = useCart();
  const { user } = useAuth();
  const [error, setError] = useState('');

  async function handlePlaceOrder(details) {
    setError('');
    try {
      await placeOrders(user, cart, details);
      clearCart();
      navigate('/orders');
    } catch (err) {
      setError(`Could not place the order: ${err.message}`);
    }
  }

  if (cart.length === 0) {
    return <p className="muted">Your cart is empty. Pick something from a menu first.</p>;
  }

  return (
    <div className="cart-merged-container">
      <div className="card cart-merged-card">
        <h2 style={{ marginTop: 0, marginBottom: '1.5rem' }}>Your Order</h2>

        <ul className="cart-list">
          {cart.map((line) => (
            <CartItem
              key={line.item.id}
              line={line}
              onChangeQty={changeQty}
              onRemove={removeFromCart}
            />
          ))}
        </ul>

        <p className="cart-total">Total: RM {total.toFixed(2)}</p>

        <hr className="cart-divider" />

        {error && <p className="field-error" role="alert">{error}</p>}
        <CheckoutForm
          defaultName={user?.displayName ?? ''}
          onPlaceOrder={handlePlaceOrder}
        />
      </div>
    </div>
  );
}

export default CartPage;