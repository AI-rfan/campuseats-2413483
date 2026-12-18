import { useCallback, useMemo } from "react";
import { isFavouriteId, toggleFavouriteId } from "../features.js";
import { useFavourites } from "../hooks/useFavourites.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { CartContext } from "./cart-context.js";

// One shared empty array: a new [] on every render would change the identity
// of useLocalStorage's setter and break the stable useCallback functions below.
const EMPTY_CART = [];

function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage("cart", EMPTY_CART);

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

  // useCallback: the SAME function every render, so memo(MenuItemCard) can skip work.
  const addToCart = useCallback(
    (item) => {
      setCart((currentCart) => {
        const existing = currentCart.find((line) => line.item.id === item.id);
        if (existing) {
          return currentCart.map((line) =>
            line.item.id === item.id ? { ...line, qty: line.qty + 1 } : line,
          );
        }
        return [...currentCart, { item, qty: 1 }];
      });
    },
    [setCart],
  );

  const changeQty = useCallback(
    (itemId, delta) => {
      setCart((currentCart) =>
        currentCart
          .map((line) =>
            line.item.id === itemId ? { ...line, qty: line.qty + delta } : line,
          )
          .filter((line) => line.qty > 0),
      );
    },
    [setCart],
  );

  const removeFromCart = useCallback(
    (itemId) => {
      setCart((currentCart) =>
        currentCart.filter((line) => line.item.id !== itemId),
      );
    },
    [setCart],
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, [setCart]);

  const isFavourite = useCallback(
    (itemId) => isFavouriteId(favourites, itemId),
    [favourites],
  );

  // `isFav` is the state BEFORE the click: true removes the id, false adds it.
  const toggleFavourite = useCallback(
    (itemId) => {
      // The pure helper decides the next list: an id that disappeared was
      // removed, one that is still there was added. Firestore makes the same
      // change atomically with arrayRemove / arrayUnion, and onSnapshot brings
      // the new list back.
      const nextIds = toggleFavouriteId(favourites, itemId);
      const isFavBefore = !isFavouriteId(nextIds, itemId);
      return writeFavouriteToggle(itemId, isFavBefore);
    },
    [writeFavouriteToggle, favourites],
  );

  const removeFavourite = useCallback(
    (itemId) => writeFavouriteRemove(itemId),
    [writeFavouriteRemove],
  );

  // useMemo: a new context value object only when one of its inputs changes.
  const value = useMemo(() => {
    const count = cart.reduce((sum, line) => sum + line.qty, 0);
    const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0);
    return {
      cart,
      favourites,
      favouritesLoading,
      favouritesError,
      count,
      total,
      addToCart,
      changeQty,
      removeFromCart,
      clearCart,
      isFavourite,
      toggleFavourite,
      removeFavourite,
    };
  }, [
    cart,
    favourites,
    favouritesLoading,
    favouritesError,
    addToCart,
    changeQty,
    removeFromCart,
    clearCart,
    isFavourite,
    toggleFavourite,
    removeFavourite,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export default CartProvider;