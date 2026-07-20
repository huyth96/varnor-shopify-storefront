# Screen Map

| Screen | User goal | Sections | Actions | Data | States |
|---|---|---|---|---|---|
| Homepage | Understand brand and start shopping | Announcement, header, hero, featured collection, categories, spotlight, materials, lifestyle, service strip, newsletter, footer | Navigate, open search/cart, product click, quick add, subscribe | Collections, products, theme settings | Loading button, add success/error, empty collection fallback |
| Collection | Narrow and compare products | Breadcrumb, intro, filters, sort, grid, pagination | Apply/reset filters, sort, open product, quick add | `collection.filters`, products, pagination | No results, unavailable product, active filters |
| Product | Choose a valid variant and buy | Gallery, title, price, availability, variants, quantity, form, benefits, accordions, recommendations | Change variant/quantity, add to bag, expand content, open related product | Product, variants, media, metafields | Available, sold out, loading, success/error |
| Search | Find a product | Search form, predictive panel, results grid | Type, clear, submit, open suggestion | Predictive search and search objects | Initial, loading, results, empty |
| Cart drawer | Review order without leaving page | Items, threshold, subtotal, actions | Change quantity, remove, continue, checkout | Cart object | Empty, updating, error, populated |
| Cart page | Review and hand off to checkout | Items, quantity, subtotal, policy note | Update, remove, checkout | Cart object | Empty, updating, populated |
| About | Understand purpose | Rich editorial copy, image with copy | Navigate to collection | Page content/settings | Default |
| Materials & Care | Understand construction and care | Materials story, accordions | Expand content | Page content/settings | Open/closed |
| Shipping & Returns | Verify policies | Policy copy, service facts | Contact link | Page content/settings | Default |
| Contact | Send a supported inquiry | Contact form | Validate and submit | Shopify contact form | Error, success |
| 404 | Recover from invalid URL | Message and navigation | Return home/shop | Routes | Default |

