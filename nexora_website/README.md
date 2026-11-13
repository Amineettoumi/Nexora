# NEXORA — Class Website Project

A responsive multi-page e-commerce demo built with HTML, CSS, and vanilla JavaScript.

## Pages
- `index.html` — home page
- `shop.html` — product catalog with live search, category filters, and sorting
- `digital.html`, `gaming.html`, and `pc-components.html` — category-specific product listings
- `product.html` — product details selected with a URL parameter
- `cart.html` — cart with quantity controls, removal, subtotal, and demo checkout
- `about.html` — brand information and a validated demo contact form

## How to run
1. Extract the ZIP folder.
2. Open the `nexora_website` folder.
3. Double-click `index.html` to open it in your browser.
4. For the best development experience, open the folder in Visual Studio Code and use the Live Server extension.

No build tools or package installation are required. The shopping cart uses browser `localStorage`. Authentication uses Supabase and the browser copies the public project URL and anonymous key from `.env` into `supabase-config.js`.

## Features to explain in class
- Shared CSS gives all pages a consistent visual identity.
- JavaScript stores the cart in `localStorage`, so items remain after page refresh.
- The catalog filters by search text and category, and sorts by price or name.
- Product details are selected from a query parameter such as `product.html?id=gpu`.
- The contact form validates required fields and email format in the browser.
- Layouts adapt to desktop, tablet, and mobile widths.

## Important project note
NEXORA and all prices/products are illustrative. The site does not process real payments, send emails, or deliver digital codes. Google Fonts requires an internet connection; system fallback fonts will be used offline.
