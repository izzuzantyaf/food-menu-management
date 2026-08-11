# Food Menu Management

A single-page food menu management app built with vanilla HTML, CSS, and JavaScript (no frameworks or build tools).

## Features

- **Data fetching** - loads menu data from the API using `async/await` and `try/catch`; falls back to bundled dummy data if the request fails
- **Data transformation** - only `Food` category menus are shown, each menu gets an `isLowStock` flag (`true` when stock is below 3), and items are sorted by price from highest to lowest
- **Responsive CSS Grid** - 4 columns on desktop (≥1024px), 2 columns on tablet (600-1024px), 1 column on mobile (<600px), with a 16px gap
- **Menu cards** - each card shows name, category, price (IDR), stock, stock status (Low Stock badge when `isLowStock` is true), and Tambah ke Pesanan / Edit / Delete buttons
- **Add / Edit menu** - modal form with validation: name and category are required, price must be greater than 0, stock must be greater than 0 and non-negative
- **Add to order** - adds a menu to the order list, increments quantity if it already exists, decreases the menu stock, blocks adding when stock reaches zero (button disabled), and shows an order summary with the item list, total item count, and total price
- **Search** - filters menus by name with a 500ms debounce
- **Delete** - removes a menu from the display and from the underlying data array (and from any orders)

## Getting Started

No build step is required. Open `index.html` in a browser:

```bash
open index.html
```

Or serve the folder locally:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## API

Menu data is fetched from:

```
https://my-json-server.typicode.com/sqiva-sistem/sqiva-dummy/menus
```

If the request fails (network error or non-2xx status), the app falls back to a local dummy dataset and shows a note in the header. Note that the API is read-only, so all changes (add, edit, delete, orders) are kept in memory for the session.

## Project Structure

```
├── index.html   # page structure
├── style.css    # styling and responsive grid
├── app.js       # all application logic
└── README.md
```

## Key Functions in `app.js`

| Function | Description |
| --- | --- |
| `getMenus()` | Fetches menus with `async/await` + `try/catch`, returns fallback data on failure |
| `transformMenus(rawMenus)` | Filters to Food, adds `isLowStock`, sorts by price descending |
| `renderMenus()` | Renders the menu cards into the grid |
| `addToOrder(menuId)` | Adds a menu to the order, decrements stock |
| `calculateTotal(order)` | Computes the total price of an order |
| `renderOrder()` | Renders the order summary (items, total items, total price) |
| `validateForm()` | Validates the add/edit form fields |
| `handleFormSubmit()` | Saves a new menu or updates an existing one |
| `handleDelete(menuId)` | Removes a menu from the array and the display |
