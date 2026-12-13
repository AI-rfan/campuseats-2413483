import MenuItemCard from '../components/MenuItemCard.jsx'
import { ErrorMessage, Loading } from '../components/Status.jsx'
import { useCart } from '../hooks/useCart.js'
import { useVendors } from '../hooks/useVendor.js'

function FavouritesPage() {
  const { favourites, addToCart, removeFavourite } = useCart()
  const { vendors, loading, error, reload } = useVendors()

  if (loading) return <Loading message="Loading favourites..." />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  if (favourites.length === 0) {
    return (
      <p className="muted">
        You have no favourites yet. Tap the heart on a menu item to save it here.
      </p>
    )
  }

  // Favourites are saved as item ids under ce-favs-<uid>, so look them up in
  // the vendor menus to show their full details again.
  // Week 6: vendor docs no longer embed a menu array (menus are a subcollection);
  // the guard keeps this page from throwing until Checkpoint 5 reads the subcollection.
  const savedItems = vendors.flatMap((vendor) =>
    (vendor.menu ?? [])
      .filter((item) => favourites.includes(item.id))
      .map((item) => ({ item, vendor: { id: vendor.id, name: vendor.name } })),
  )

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
