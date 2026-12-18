import { memo } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'

function MenuItemCard({ item, onAdd, isFavourite, onToggleFavourite, vendor }) {
  const { user } = useAuth()

  return (
    <div className="card">
      <div className="card-top">
        {item.photoUrl ? (
          <img className="photo" src={item.photoUrl} alt={item.name} />
        ) : (
          <div className="thumb">{item.name.charAt(0)}</div>
        )}
        {user ? (
          <button
            type="button"
            className={isFavourite ? 'heart-btn favourite' : 'heart-btn'}
            aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
            aria-pressed={isFavourite}
            onClick={onToggleFavourite}
          >
            {isFavourite ? '♥' : '♡'}
          </button>
        ) : (
          <Link to="/login" className="muted">
            Log in to save favourites
          </Link>
        )}
      </div>
      <span className="tag">{item.category}</span>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      {vendor && (
        <p className="muted">
          From <Link to={`/vendor/${vendor.id}`}>{vendor.name}</Link>
        </p>
      )}
      <p className="price">RM {item.price.toFixed(2)}</p>
      <button
        type="button"
        className="btn"
        disabled={!item.available}
        onClick={() => onAdd(item)}
      >
        {item.available ? 'Add to cart' : 'Sold out'}
      </button>
    </div>
  )
}

// re-render only when item or onAdd change
export default memo(MenuItemCard)