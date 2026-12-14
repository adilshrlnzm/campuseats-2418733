# Week 1 reflection
1. What is the difference between building a UI imperatively (plain DOM code) and
declaratively (React)?

imperative UI need to code each element of UI from scratch and step by step, while declarative UI uses components of UI thats templated in React making it simpler to use.

2. Why must a component name start with a capital letter?
So that it doesnt treat the component name as HTML tag

3. What does a fragment <>...</> do, and why not just use a <div>?
<div> works as a wrapper to divide a section in the layout and used as block elements. While <>...</> is used to group an element without wrapping it or affecting how the layout is in the page and are used to return multiple component as a single value.

4. Name one benefit of splitting the UI into small components.
More organized and easy to reuse.


## Week 6 reflection


 
 Q1) Explain, step by step, what happens from the moment you click
Place order until the new order appears on your Orders page.
Name the functions in your own code that run, and say why you
never call setOrders yourself.

answer:
When I click Place order, the form checks my details. It calls handlePlaceOrder in CartPage, which sends the order to placeOrders in my orders service. That function splits the cart by shop and saves every order in one go, so they all save or none of them do. My orders page is connected to Firestore, so the moment an order is saved, Firestore sends it back to the page by itself. The page updates and the new order appears. I never update the orders list by hand after checkout because then the order would show up twice for a second. Firestore is the only thing that updates the list, so the page always shows what is really saved. That is what live means.

 
 Q2) Why is orders a top-level collection, and why does each order
copy vendorName and each item’s name and price instead of
storing only IDs?

answer:
I put orders in their own collection at the top level because an order belongs to two people at once. It belongs to the student who placed it, and it belongs to the shop that cooks it. The student needs to see all their orders, and the shop needs to see all their incoming orders. If orders lived inside a vendor, the student page would have to check every shop to find their own orders. A top-level collection lets me search by student ID or by vendor ID with one simple query. That is why useMyOrders can just ask for orders where studentUid matches my user ID.

I copy the shop name and the item name and price into each order because Firestore cannot join data from different places. If I only saved the item ID, the orders page would have to look up the shop, then look up each item, just to show "2x Nasi Lemak". That is a lot of extra reads. More importantly, an order is a record of what happened in the past. If the shop raises the price tomorrow, my old order should still show the price I actually paid. Copying the name and price at the moment of checkout keeps the order correct forever. It also makes the orders page fast because everything it needs is already in one document.


 Q3) Your personal feature: which Firestore path and fields hold its
data, and which line of your code reads it? Paste that line.

answer:

My feature is Favourites. Each user's favourites are stored in a single document at favourites/{uid}, where the document ID is the user's UID. The document has one field, items, which is an array of menu item IDs, for example ["2418733-s2", "2418733-s3", "2418733-s1"]. The rule `match /favourites/{uid} { allow read, write: if isUser(uid); }` protects it, so only the signed-in user can read or write their own favourites document.

The line of code that reads the favourites data is in src/services/favourites.js inside subscribeToFavourites:

export function subscribeToFavourites(uid, onData) {
  return onSnapshot(doc(db, 'favourites', uid), (snap) => {
    onData(snap.exists() ? snap.data().items || [] : [])
  })
}

CartProvider calls subscribeToFavourites(user.uid, setFavorites), so the favourites array updates live. When a user clicks the heart in MenuItemCard, toggleFavorite calls toggleFavInFirestore(user.uid, itemId, isFav), which uses arrayUnion/arrayRemove with { merge: true } to add or remove that item ID. VendorPage uses favorites to filter the menu when "Favourites only" is checked, and FavouritesPage uses favorites to show only hearted items.


### Week 7 reflection

Q1: Copy one rule from your firestore.rules (the order or the
menu rule) and explain it line by line: who is allowed, and which
condition stops everyone else.

Answer: 
Here is the rule for a student updating their own order:
allow update: if signedIn() && resource.data.studentUid == request.auth.uid && resource.data.status == 'Received' && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['pickupTime']);

- signedIn() means the user must be logged in.

- resource.data.studentUid == request.auth.uid means the person trying to update the order must be the student who actually placed it.

- resource.data.status == 'Received' means the shop has not started cooking yet.

- diff().affectedKeys().hasOnly(['pickupTime']) means the student is only allowed to change the pickup time, and cannot change the price or the food items.

If any of these conditions are false, like if another student tries to update it or the shop is already cooking, Firestore blocks the request.

Q2:For users, vendors, menu and orders: who can read and who
can write each one, according to your rules?

Answer:

- Users: A user can read and write their own profile, but they cannot change their own role. An admin can read and write anyone's profile.

- Vendors: Anyone can read approved vendors. An owner can read their own unapproved vendor. Only an admin can approve a vendor.

- Menu: Anyone can read the menu. Only the shop owner or an admin can write to the menu.

- Orders: The student who placed the order and the vendor who owns the shop can read it. A student can create an order. A vendor can update the status. A student can update the pickup time or delete the order, but only if the status is still "Received".

Q3: Why is hiding the vendor buttons in React not enough to stop a
student changing a menu price? What actually stops it?

Answer : Hiding a button in React only changes what the user sees on their screen. Anyone can open the browser's developer tools and run a Firestore updateDoc command directly from the console. React cannot stop this because the code is running on the student's computer. The only thing that actually stops them is the Firestore Security Rules. When the student tries to send the update to the server, the server checks the rules, sees they are not the shop owner, and rejects the request with a "permission-denied" error.

#### Week 8 reflection

Q1: List your tests (at least 3). For each: what it checks, and what bug it would catch.

Answer: I wrote tests for my Checkout validation, ProtectedRoute, and MenuItemCard. The validation test checks that a user cannot submit an order with an empty name or an invalid pickup time. It would catch bugs where a student might accidentally submit an empty order. The ProtectedRoute test checks that a guest is redirected to the login page, preventing bugs where an unauthenticated user might access the orders page. The MenuItemCard test checks that clicking "Add to cart" calls the cart function and that "Unavailable" items are disabled. It would catch UI bugs where a sold-out item could still be added to the cart.

Q2: Your deployment: the steps you ran, your live URL, and one problem you hit with its fix.

Answer: I installed the Firebase CLI, logged in, and ran firebase init hosting. I set the public directory to dist and configured it as a single-page app. I then ran npm run build to compile the app and firebase deploy to upload it. My live URL is https://campuseats-2418733.web.app. The main problem I hit was a deployment error: "Error reading rules file firestore.rules". This happened because firebase.json was trying to deploy my security rules, but I hadn't created the firestore.rules file in my project root yet. I fixed it by creating the file, pasting my Week 7 rules into it, and running firebase deploy again.

Q3: One decision from Weeks 5-8 you would make differently now, and why.

Answer: Keeping the Cart in Firestore, I would have put the shopping cart in Firestore instead of keeping it in the browser's localStorage. I kept the cart in localStorage because it was faster to build and didn't use up database reads. But this means the cart does not sync. If a student adds a meal to their cart on their laptop and then opens the app on their phone, the cart is empty. If I stored the cart in Firestore, it would sync across all their devices just like the favourites feature does. It would make the user experience much better.