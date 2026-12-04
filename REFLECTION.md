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

My feature is filtering the menu by category. The category lives in each menu item document at vendors/{vendorId}/menu/{itemId} in a field called category. I also save a list of all categories on the shop document itself so the dropdown has options without needing a second query. When the user picks a category, VendorPage saves it in state and passes it to useVendor. That hook watches for category changes and starts a new query each time. The line of code that reads the filtered data is in subscribeToMenu in my vendors service:

"const q = category && category !== 'All'
  ? query(base, where('category', '==', category))
  : base"

  When the user picks All, the query is just the whole menu. When they pick a real category, Firestore only sends back items that match. Because it is connected to Firestore, any change I make in the console shows up on the page right away.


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