import { useState } from 'react'
import { Link, useParams } from 'react-router'
import MenuList from '../components/MenuList.jsx'
import { ErrorMessage, Loading } from '../components/Status.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useCart } from '../hooks/useCart.js'
import { useVendor } from '../hooks/useVendor.js'

function VendorPage() {
  const { id } = useParams()
  const { vendor, menu, loading, error } = useVendor(id)
  const { isFavourite } = useCart()
  const { user } = useAuth()
  const [favouritesOnly, setFavouritesOnly] = useState(false)

  if (loading) return <Loading message="Loading vendor..." />
  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => window.location.reload()}
      />
    )
  }
  if (!vendor) {
    return (
      <p className="muted">
        Vendor not found. <Link to="/">Back to vendors</Link>
      </p>
    )
  }

  // Each cart line must know its vendor, so orders can be split per vendor
  // and the stall's owner can see them on the vendor dashboard.
  const items = menu.map((item) => ({
    ...item,
    vendorName: vendor.name,
    vendorOwnerUid: vendor.ownerUid ?? null,
  }))
  const visibleItems = items.filter((item) =>
    favouritesOnly ? isFavourite(item.id) : true
  )

  return (
    <>
      <p>
        <Link to="/">All vendors</Link>
      </p>
      <h2 className="section-title">Menu: {vendor.name}</h2>
      <p className="muted">{vendor.location} · Open: {vendor.openHours}</p>
      {user && (
        <label>
          <input
            type="checkbox"
            checked={favouritesOnly}
            onChange={(event) => setFavouritesOnly(event.target.checked)}
          />{' '}
          Favourites only
        </label>
      )}
      <MenuList
        items={visibleItems}
        emptyMessage={
          favouritesOnly
            ? 'No favourites on this menu yet.'
            : 'No items on this menu yet.'
        }
      />
    </>
  )
}

export default VendorPage
