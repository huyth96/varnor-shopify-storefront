# Action Inventory

| Surface | Control | Expected behavior |
|---|---|---|
| Header | Logo | Opens homepage |
| Header | Main navigation links | Open configured Shopify menu destinations |
| Header | Mobile menu | Opens/closes navigation drawer; closes on Escape/backdrop |
| Header | Search | Opens search drawer and focuses input |
| Header | Predictive result | Opens matching Shopify resource |
| Header | Account | Opens Shopify customer account route |
| Header | Bag | Opens cart drawer |
| Hero | Shop the Collection | Opens configured collection |
| Hero | Explore New Arrivals | Opens `/collections/new-arrivals` |
| Product card | Image/title | Opens product URL |
| Product card | Color swatch | Selects a real Shopify variant and updates variant ID, price, availability, product URL, media, and Quick Add state |
| Product card | Quick Add | Adds first available variant through Shopify Ajax Cart API; opens refreshed drawer |
| Collection | Filter | Opens/closes filter panel on small screens |
| Collection | Filter values | Submit Shopify storefront filter URL parameters |
| Collection | Sort By | Submits `sort_by` and refreshes results |
| Collection | Clear All | Opens collection URL without filter parameters |
| Collection | Pagination | Opens the selected Shopify pagination URL |
| Product | Gallery thumbnails | Switch active media and update pressed state |
| Product | View larger | Opens the currently active product image in an accessible modal dialog |
| Product | Variant radios/select | Update selected variant, price, availability, button state, featured media, and URL query |
| Product | Quantity minus/plus | Enforce minimum 1 and update numeric input |
| Product | Add to Bag | Add selected available variant through Ajax Cart API and open refreshed drawer |
| Product | Mobile purchase bar | Mirrors selected variant price/availability and submits the native product form |
| Product | Accordions | Expand/collapse with native keyboard and pointer behavior |
| Cart drawer | Quantity controls | Call `/cart/change.js`, refresh cart HTML/count/subtotal |
| Cart drawer | Remove | Set line quantity to 0 and refresh drawer |
| Cart drawer | Continue Shopping | Close drawer |
| Cart drawer/page | Checkout | Hand off to native Shopify checkout |
| Search | Input | Fetch debounced predictive results from Shopify section endpoint |
| Search | Clear | Clear input/results and return focus |
| Newsletter | Email submit | Submit to Shopify customer form; render platform success/error feedback |
| Contact | Submit | Submit to Shopify contact form; render platform success/error feedback |
