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

# Week 7

1. Copy one rule from your firestore.rules (the order or the menu rule) and explain it line by line: who is allowed, and which condition stops everyone else.
Ans: match /menu/{itemId} {
    allow read: if true;
    allow create, update, delete: if isAdmin() || (signedIn() && vendorOwner(vendorId) == request.auth.uid);
}

The first line matches any item inside a vendor's menu subcollection. allow read: if true; lets anyone see the menu, even guests who aren't logged in. The next line only lets someone add, edit, or delete items if they're an admin or signed in with a UID that matches that shop's ownerUid (vendorOwner(vendorId) == request.auth.uid). Putting signedIn() before request.auth.uid stops guests from causing a null error when the rule runs. Anyone else, like a student or another shop owner, fails both checks so Firestore blocks their write.

2. For users, vendors, menu and orders: who can read and who can write each one, according to your rules?
Ans: Only the owner or an admin can read users/{uid}, users can create it as student and update it without changing role, while only admins can change roles or delete it. Approved vendors/{vendorId} are public , signed-in users can apply as a closed, unapproved shop under their own UID, owners can edit it without touching approved or ownerUid, and admins have full control. Anyone can read vendors/{vendorId}/menu/{itemId}, but only that shop's owner or an admin can edit it. For orders/{orderId}, only the student, vendor owner, or admin can read it; students create it as Received and can only change pickupTime or delete it while it's still Received, while the vendor can only update status. For my favourites/{uid} feature, only the logged-in owner can read or write their own doc.

3. Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?
Ans: Hiding the vendor buttons in React or using RoleRoute only removes them from the screen, not from the database. Because React runs inside the browser, a student can still bypass the page and send their own updateDoc call straight to Firestore to change a menu price. What actually stops this is firestore.rules, because Google checks those rules on its server every time someone tries to read or write data. So if a student tries running updateDoc from the browser console, Firestore sees they are not the shop owner or an admin and blocks it with permission-denied.

# Week 8

1. List your tests (at least 3). For each: what it checks, and what bug it would catch.
Ans:
- `validation.test.js` (`validateCheckout`): makes sure a normal order goes through, blank fields show errors, and a late pickup time like `23:15` gives an error with `"between"`. It would catch broken form checks or letting students place orders after closing hours.
- `MenuItemCard.test.jsx`: mocks `useAuth`, then checks that the item name and `RM 7.50` price show up, clicking add calls `onAdd` with that item, and the button is disabled when sold out. It would catch wrong price formatting, a broken add button, or users being able to add sold-out food.
- `ProtectedRoute.test.jsx`: mocks `useAuth` to check that guests get sent to the login page while logged-in users can open the orders page. It would catch guests getting into private pages or signed-in users getting pushed back to login.
- `features.test.js` (`toggleFavouriteId` and `isFavouriteId`): tests adding and removing a favourite, toggling twice to get back the same list, and making sure the original array isn't changed directly, plus empty lists, duplicates, and `null` IDs. It would catch mutation bugs where React doesn't update the screen, or crashes when the list is empty or has bad data.

2. Your deployment: the steps you ran, your live URL, and one problem you hit (e.g. 404 on refresh) with its fix.
Ans: I set up firebase.json (pointing Hosting public to dist with a '**' rewrite to index.html, plus firestore.rules) and .firebaserc for campuseats-2413483, added a "deploy": "npm run build && firebase deploy" script to package.json, then ran firebase login and npm run deploy. My live URL is https://campuseats-2413483.web.app. One problem I hit was [pick the real one that happened to you: e.g. my fig-2-2-playground-denied.png screenshot was saved as ig-2-2-... and README.md had reset to the Vite template, so I renamed it with git mv and rebuilt the README / OR Google sign-in failed on the live domain until I added campuseats-2413483.web.app under Auth → Settings → Authorized domains].

3. One decision from Weeks 5–8 you would make differently now, and why.
Ans: I would have saved vendorOwnerUid on each menu item and cart item from the start in Week 6 instead of leaving it until Week 7. Waiting meant I had to go back and update both VendorPage.jsx and FavouritesPage.jsx later, and my older test orders ended up with vendorOwnerUid: null so I had to place fresh orders before testing the security rules.