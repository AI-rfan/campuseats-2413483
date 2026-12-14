import MenuItemCard from '../components/MenuItemCard.jsx'
import { ErrorMessage, Loading } from '../components/Status.jsx'
import { useCart } from '../hooks/useCart.js'
import { useAllMenus, useVendors } from '../hooks/useVendor.js'

function FavouritesPage() {
  const {
    favourites,
    favouritesLoading,
    favouritesError,
    addToCart,
    removeFavourite,
  } = useCart()
  const { vendors, loading, error } = useVendors()
  const vendorIds = vendors.map((vendor) => vendor.id)
  const {
    items: menuItems,
    loading: menusLoading,
    error: menusError,
  } = useAllMenus(vendorIds)

  if (loading || favouritesLoading || menusLoading) {
    return <Loading message="Loading favourites..." />
  }
  if (error || favouritesError || menusError) {
    return (
      <ErrorMessage
        message={error ?? favouritesError ?? menusError}
        onRetry={() => window.location.reload()}
      />
    )
  }

  if (favourites.length === 0) {
    return (
      <p className="muted">
        You have no favourites yet. Tap the heart on a menu item to save it here.
      </p>
    )
  }

  // Favourites are item ids in favourites/{uid}.itemIds. Menus live in the
  // vendors/{vendorId}/menu subcollection, so resolve the ids from the live
  // menu items and skip any id that no longer matches an item.
  const savedItems = menuItems
    .filter((item) => favourites.includes(item.id))
    .map((item) => {
      const vendor = vendors.find((v) => v.id === item.vendorId)
      if (!vendor) return null
      return {
        item: {
          ...item,
          vendorName: vendor.name,
          vendorOwnerUid: vendor.ownerUid ?? null,
        },
        vendor: { id: vendor.id, name: vendor.name },
      }
    })
    .filter(Boolean)

  if (savedItems.length === 0) {
    return (
      <p className="muted">
        Your saved items are not on any menu right now.
      </p>
    )
  }

  return (
    <section>
      <h2 className="section-title">Your favourites</h2>
      <div className="grid">
        {savedItems.map(({ item, vendor }) => (
          <MenuItemCard
            key={item.id}
            item={item}
            vendor={vendor}
            onAdd={addToCart}
            isFavourite
            onToggleFavourite={() => removeFavourite(item.id)}
          />
        ))}
      </div>
    </section>
  )
}

export default FavouritesPage
