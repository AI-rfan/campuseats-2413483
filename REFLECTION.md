# Week 1 reflection

Answer each question in 1–3 sentences, in your own words.

1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?
Ans: Imperative UI development requires step-by-step instructions to manually manipulate the DOM whenever state changes. In contrast, declarative UI development allows you to describe what the interface should look like based on current data, leaving React to efficiently update the DOM under the hood.

2. Why must a component name start with a capital letter?
Ans:JSX uses naming conventions to distinguish standard HTML tags from custom components.If we use a lowercase letter, React gets confused and thinks it is just a standard HTML tag like a <div> or <button>.

3. What does a fragment <>...</> do, and why not just use a <div>?
Ans: A Fragment lets group multiple elements together without adding an extra <div> box to actual webpage. This keeps your code clean and prevents unnecessary extra boxes from breaking your CSS layout.

4. Name one benefit of splitting the UI into small components.
Ans: Small components work like reusable LEGO blocks, allowing us to create something once and use it all over your website. They also make finding and fixing bugs way easier since you only have to check one small piece of code at a time.

# Week 6

1. Explain, step by step, what happens from the moment you click Place order until the new order appears on your Orders page. Name the functions in your own code that run, and say why you never call setOrders yourself.
Ans: When I click "Place order", CheckoutForm passes my form details to CartPage.handlePlaceOrder, which calls placeOrders in src/services/orders.js. Inside placeOrders, it groups the cart items by vendorId with a Map, adds one orders doc per vendor into a writeBatch, and runs batch.commit() so either all of them save together or none do. Once that goes through, CartPage runs clearCart() and sends me to the Orders page with navigate('/orders'). On that page, useMyOrders calls subscribeToMyOrders, which uses onSnapshot to watch my studentUid orders live and sorts them newest first. I don't call setOrders myself because onSnapshot automatically updates the list whenever Firestore changes, so I never end up with outdated data on screen.

2. Why is orders a top-level collection, and why does each order copy vendorName and each item’s name and price instead of storing only IDs?
Ans: I kept orders as a top-level collection so students, vendors can read and update the same documents without duplicating them. If orders lived under each user, vendors would struggle to pull their incoming orders, and if they lived under each vendor, my Orders page would have to search across every shop. Putting them at the root also makes firestore.rules much cleaner when checking studentUid and vendorId. Each order copies vendorName along with every item's name and price at checkout so it works like a receipt—if a shop later changes a price, renames a dish, or deletes an item, old orders still show what I actually ordered and paid. On top of that, OrdersPage can show everything right away without extra reads back to the menu subcollections.

3. which Firestore path and fields hold its data, and which line of your code reads it?
Ans: I store my favourite items at favourites/{uid} (one document per signed-in user, keyed by their Auth UID), using a single itemIds array to hold the saved menu item IDs. Updates go through toggleFavourite in src/services/favourites.js, which runs setDoc(doc(db, 'favourites', uid), { itemIds: isFav ? arrayRemove(itemId) : arrayUnion(itemId) }, { merge: true }) so each click safely adds or removes one ID and creates the doc on my first heart without wiping other fields. Guests never read or write anything because useFavourites.js returns early when uid is missing. On FavouritesPage, those saved IDs get matched against useVendors() and useAllMenus(vendorIds) so the page always pulls live items from the menu subcollections. The line in src/services/favourites.js that reads them live is: js onSnapshot(doc(db, 'favourites', uid), (snap) => onData(snap.exists() ? (snap.data().itemIds ?? []) : []), onError)