// Pure helpers for the Digit 3 Favourite items feature (no React, no Firebase).
// They never mutate the array they are given.

// Missing / empty / non-array lists simply mean "no favourites yet".
function asList(ids) {
  return Array.isArray(ids) ? ids : []
}

export function isFavouriteId(ids, itemId) {
  return asList(ids).includes(itemId)
}

// Toggle one item id: remove it when present, add it when absent.
export function toggleFavouriteId(ids, itemId) {
  const list = asList(ids)
  if (itemId == null) return [...list]
  if (list.includes(itemId)) {
    return list.filter((id) => id !== itemId) // removes duplicates too
  }
  return [...list, itemId]
}
