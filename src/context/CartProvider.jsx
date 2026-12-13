import { useFavourites } from "../hooks/useFavourites.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { CartContext } from "./cart-context.js";

function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage("cart", []);

  // Week 6 personal feature (Digit 3: Favourite items): favourites live in
  // Firestore at favourites/{uid} (field itemIds), read live with onSnapshot.
  // Guests get an empty list and never subscribe or write.
  const {
    favourites,
    loading: favouritesLoading,
    error: favouritesError,
    toggleFavourite: writeFavouriteToggle,
    removeFavourite: writeFavouriteRemove,
  } = useFavourites();

  const count = cart.reduce((sum, line) => sum + line.qty, 0);
  const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0);

  function addToCart(item) {
    setCart((currentCart) => {
      const existing = currentCart.find((line) => line.item.id === item.id);
      if (existing) {
        return currentCart.map((line) =>
          line.item.id === item.id ? { ...line, qty: line.qty + 1 } : line,
        );
      }
      return [...currentCart, { item, qty: 1 }];
    });
  }

  function changeQty(itemId, delta) {
    setCart((currentCart) =>
      currentCart
        .map((line) =>
          line.item.id === itemId ? { ...line, qty: line.qty + delta } : line,
        )
        .filter((line) => line.qty > 0),
    );
  }

  function removeFromCart(itemId) {
    setCart((currentCart) =>
      currentCart.filter((line) => line.item.id !== itemId),
    );
  }

  function isFavourite(itemId) {
    return favourites.includes(itemId);
  }

  // `isFav` is the state BEFORE the click: true removes the id, false adds it.
  function toggleFavourite(itemId) {
    return writeFavouriteToggle(itemId, favourites.includes(itemId));
  }

  function removeFavourite(itemId) {
    return writeFavouriteRemove(itemId);
  }

  function clearCart() {
    setCart([]);
  }

  const value = {cart, favourites, favouritesLoading, favouritesError, count, total, addToCart, changeQty, removeFromCart, clearCart, isFavourite, toggleFavourite, removeFavourite,};

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export default CartProvider;