import { useAuth } from "../hooks/useAuth.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { CartContext } from "./cart-context.js";

function CartProvider({ children }) {
  const { user } = useAuth();

  const [cart, setCart] = useLocalStorage("cart", []);
  const [orders, setOrders] = useLocalStorage("orders", []);

  // Week 5 personal feature (Digit 3: Favourite items).
  // Signed-in users save ONLY item ids under ce-favs-<uid>. Guests get a
  // fixed empty list that is never written to localStorage.
  const favouritesKey = user ? `ce-favs-${user.uid}` : "ce-favs-guest";
  const [favourites, setFavourites] = useLocalStorage(favouritesKey, [], {
    persist: Boolean(user),
  });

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
    return user ? favourites.includes(itemId) : false;
  }

  function toggleFavourite(itemId) {
    if (!user) return; // guests must log in before saving favourites
    setFavourites((currentFavourites) =>
      currentFavourites.includes(itemId)
        ? currentFavourites.filter((id) => id !== itemId)
        : [...currentFavourites, itemId],
    );
  }

  function removeFavourite(itemId) {
    if (!user) return;
    setFavourites((currentFavourites) =>
      currentFavourites.filter((id) => id !== itemId),
    );
  }

  function placeOrder(details) {
    const order = { ...details, items: cart, total };
    setOrders((currentOrders) => [...currentOrders, order]);
    setCart([]);
    return order;
  }

  const value = {cart, orders, favourites, count, total, addToCart, changeQty, removeFromCart, placeOrder, isFavourite, toggleFavourite, removeFavourite,};

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export default CartProvider;