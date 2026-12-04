import { describe, it, expect } from 'vitest'
import { toggleFavouriteArray } from '../features.js'

describe('Favourites Feature', () => {
  it('adds a favourite if it is not in the list', () => {
    const currentFavs = ['item1']
    const newFavs = toggleFavouriteArray(currentFavs, 'item2')
    expect(newFavs).toEqual(['item1', 'item2'])
  })

  it('removes a favourite if it is already in the list', () => {
    const currentFavs = ['item1', 'item2']
    const newFavs = toggleFavouriteArray(currentFavs, 'item1')
    expect(newFavs).toEqual(['item2'])
  })

  it('handles toggling the same item twice (edge case)', () => {
    const currentFavs = []
    // Toggle on
    const afterFirst = toggleFavouriteArray(currentFavs, 'item3')
    expect(afterFirst).toEqual(['item3'])
    
    // Toggle off
    const afterSecond = toggleFavouriteArray(afterFirst, 'item3')
    expect(afterSecond).toEqual([])
  })
})