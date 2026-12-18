# AI usage log

Using AI never costs marks; a vague or missing log does.
Add a new section every week, before you tag. Did not use AI? Write "None" under Tool(s).

## Week 1
- Tool(s): -
- What I asked for: -
- What I kept, changed or rejected, and why:-
- One thing the AI got wrong and how I fixed it:-

## Week 2
- Tool(s): gemini
- What I asked for: list of menu
- What I kept, changed or rejected, and why: all list of the menu
- One thing the AI got wrong and how I fixed it: -

## Week 3
- Tool(s): Gemini, Claude
- What I asked for: I asked the AI to fix my App.jsx code because my menu area was showing up as a blank background when trying start the development server, the UI shows blank/white background, and asked why "Favourites only" shows no items even after I pressed the heart button on some items
- What I kept, changed or rejected, and why: My original state setup (cart, favourites, view), overall component structure, and the useEffect fetch logic with AbortController. but I changed selectedVendor.items to selectedVendor.menu because accessing .items returned undefined and left the screen blank, updated cartCount to use line.qty instead of item.quantity so the cart badge stopped showing NaN, fixed <ErrorMessage> to pass error directly so it wouldn't render an empty box, and reorganized the file to group all handler functions near the top. I also add import libraries from other components files. Then, I changed MenuItemCard.jsx to remove its own useState, so the heart now uses the isFavourite and onToggleFavourite props. I changed MenuList.jsx to pass favourites and onToggleFavourite down to each card, and to accept an emptyMessage prop so the empty favourites list shows a sensible message. The bug was that the heart state was still inside each card (my Week 2 code), so App's favourites array stayed empty and the filter had nothing to match.
- One thing the AI got wrong and how I fixed it: I used its suggestion drafts, but the naming i use its based on my own component name.

## Week 4
- Tool(s): Gemini
- What I asked for: how to move favourites into a context (or the cart context) and add a
/favourites page.
- What I kept, changed or rejected, and why: I moved the favourites array out of VendorPage and into CartProvider to store each favourite as { item, vendorId, vendorName } instead of only an item id so the new page can show the item details and which vendor it came from without fetching the vendor list again. I kept the toggle logic in the provider using a function updater so it always works from the latest favourites state, and exposed isFavourite, toggleFavourite, and removeFavourite. I changed MenuList to read favourites from context, and gave MenuItemCard a vendor prop so the favourites page can link back to the vendor. Lastly, I added the /favourites route and a header link with a count badge.
- One thing the AI got wrong and how I fixed it: It suggested storing only the item id in the favourites list. I realized it not necessary because the Favourites page wouldnt know the item names, prices, or which vendor they came from without making extra data requests. I fixed this by ignoring that part of Gemini code and rewriting it to save an object with the full item details and vendor info ({ item, vendorId, vendorName }) instead.

## Week 5
- Tool(s): Gemini
- What I asked for: Guidance on completing my Week 5 personal feature so favourites require an account and save per user under `ce-favs-<uid>` instead of a shared localStorage key.
- What I kept, changed or rejected, and why: Kept its advice on updating `useLocalStorage.js` for key switching and `persist: false` for guests, storing ID-only favourites in `CartProvider.jsx`, guest "Log in to save favourites" links in `MenuItemCard.jsx`, `toggleFavourite(item.id)` in `MenuList.jsx`, hiding the "Favourites only" checkbox for guests in `VendorPage.jsx`, and rebuilding `{ item, vendor }` in `FavouritesPage.jsx`. Rejected storing full item objects in localStorage (IDs are smaller and avoid stale data). Guest view, lint, and build verified; still need to test account switching (A→B) myself.
- One thing the AI got wrong and how I fixed it: Gemini suggested keeping the old shared key with just a user prefix, which wouldn't handle switching users. I fixed it by updating `useLocalStorage.js` to detect key changes and reload the value for the new key, so one account's favourites don't leak into another's.

## Week 6
- Tool(s): Gemini (guidance only)
- What I asked for: How to move my Favourite items feature from localStorage to Firestore under favourites/{uid}, keep guests blocked, and make FavouritesPage load items from the live menu subcollections.
- What I kept, changed or rejected, and why: I followed its advice to put the Firestore reads/writes in src/services/favourites.js using setDoc with arrayUnion/arrayRemove and { merge: true }. I kept the uid tagged state in useFavourites.js so switching accounts doesn't leak the old list, used subscribeToAllMenus/useAllMenus so FavouritesPage resolves IDs with vendorName for checkout, and kept guests returning early so they don't subscribe or write.
- One thing the AI got wrong and how I fixed it: It told me to edit src/hooks/useVendors.js, but that file doesn't exist — both hooks are in src/hooks/useVendor.js. I checked my repo first and edited the right file.

## Week 7
- Tool(s): Gemini
- What I asked for: How to set up the Week 7 rules and roles so my Favourite items feature stays owner-only, and how to test those rules properly.
- What I kept, changed or rejected, and why: I kept its advice to make favourites/{uid} readable and writable only by the signed-in owner. I also waited to publish firestore.rules until after I set my admin role, re-seeded, and assigned ownerUid, so seed wouldn't get blocked. It pointed out that items added to the cart from FavouritesPage also need vendorOwnerUid, not just items from VendorPage, so I updated both.
- One thing the AI got wrong and how I fixed it: It first only mentioned adding vendorOwnerUid in VendorPage.jsx, which would have left favourites-added cart items with no owner. It also told me to run updateDoc(doc(db, )) in the browser console to test rules, but that doesn't work in a Vite app. I fixed the first by updating FavouritesPage.jsx too, and tested the denied price update in the Firebase Rules Playground instead.

## Week 8
- Tool(s): Gemini 
- What I asked for: Help with the Week 8 parts that affect my Favourite items feature — mainly moving the favourite logic into pure helpers in src/features.js and writing tests for them, and checking that the lazy-loaded chunks actually split in the build.
- What I kept, changed or rejected, and why: I kept its idea of pulling the favourite logic out of the components into pure helpers so they're simple to test, and wrote tests for those helpers. I also checked the build output like it suggested. I skipped `npm audit fix` so the lockfile wouldn't change right before the deadline.
- One thing the AI got wrong and how I fixed it: It said React.lazy would remove SeedPage from the production build, but npm run build still output SeedPage-QrSRpNOk.js in dist/assets/. I looked at the build output myself and saw it's fine because the /seed route isn't registered in prod.