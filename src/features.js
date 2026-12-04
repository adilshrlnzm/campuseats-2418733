// Pure function to toggle an item in the favourites array
export function toggleFavouriteArray(currentFavourites, itemId) {
  if (currentFavourites.includes(itemId)) {
    return currentFavourites.filter((id) => id !== itemId) // Remove
  }
  return [...currentFavourites, itemId] // Add
}