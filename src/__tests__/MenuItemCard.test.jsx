import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router' // <-- Import this
import MenuItemCard from '../components/MenuItemCard.jsx'
import { useCart } from '../hooks/useCart'
import { useAuth } from '../hooks/useAuth'

// Mock the hooks!
vi.mock('../hooks/useCart', () => ({ useCart: vi.fn() }))
vi.mock('../hooks/useAuth', () => ({ useAuth: vi.fn() }))

const item = { 
  id: '2418733-s1', 
  name: 'Nashville Sandwich', 
  description: 'Spicy chicken', 
  price: 26, 
  available: true 
}

describe('MenuItemCard', () => {
  it('shows the name and the price with two decimals', () => {
    useCart.mockReturnValue({ addToCart: vi.fn(), favorites: [], toggleFavorite: vi.fn() })
    useAuth.mockReturnValue({ user: null })

    // Wrap in MemoryRouter
    render(
      <MemoryRouter>
        <MenuItemCard item={item} />
      </MemoryRouter>
    )
    
    expect(screen.getByText('Nashville Sandwich')).toBeInTheDocument()
    expect(screen.getByText('RM 26.00')).toBeInTheDocument()
  })

  it('calls addToCart when Add to cart is clicked', async () => {
    const mockAddToCart = vi.fn()
    useCart.mockReturnValue({ addToCart: mockAddToCart, favorites: [], toggleFavorite: vi.fn() })
    useAuth.mockReturnValue({ user: null })

    // Wrap in MemoryRouter
    render(
      <MemoryRouter>
        <MenuItemCard item={item} />
      </MemoryRouter>
    )
    
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }))
    expect(mockAddToCart).toHaveBeenCalledWith(item)
  })

  it('disables the button when the item is sold out', () => {
    useCart.mockReturnValue({ addToCart: vi.fn(), favorites: [], toggleFavorite: vi.fn() })
    useAuth.mockReturnValue({ user: null })

    // Wrap in MemoryRouter
    render(
      <MemoryRouter>
        <MenuItemCard item={{ ...item, available: false }} />
      </MemoryRouter>
    )
    
    expect(screen.getByRole('button', { name: 'Unavailable' })).toBeDisabled()
  })
})