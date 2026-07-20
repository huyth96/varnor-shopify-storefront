# VARNOR Premium DTC Storefront — Case Study

## Problem

A premium accessories portfolio project needed to demonstrate native Shopify theme development rather than a storefront imitation. The experience had to balance editorial brand storytelling with real Shopify catalog, variant, filtering, search, cart, and checkout behavior.

## Approach

I created an original eight-product travel and work accessories system, including SKU conventions, color variants, prices, availability, shipping policy, product specifications, metafields, three automated collections, and a restrained editorial identity. A generated desktop anchor screen established the major geometry and was translated into a custom Online Store 2.0 theme rather than embedded as a screenshot.

The theme uses JSON templates, configurable sections, reusable Liquid snippets, locally generated imagery, responsive CSS, and progressive JavaScript. Products, collections, filters, predictive search, cart state, and checkout remain Shopify-native.

## Implementation

- Custom announcement, header, editorial hero, featured collection, category, spotlight, materials, lifestyle, service, newsletter, and footer sections.
- Product media gallery, color variants, price/SKU/availability updates, quantity controls, metafield content, accordions, and recommendations.
- Collection filters via `collection.filters`, sorting, active filter removal, pagination, and a no-results state.
- Predictive search via Shopify's suggestion endpoint and a separate search results template.
- Ajax quick add and product add-to-cart, refreshed cart drawer, quantity/remove actions, shipping threshold, and native checkout handoff.
- Dedicated content, contact, cart, collection-list, search, and 404 templates.
- Responsive behavior at mobile, tablet, desktop, and wide desktop proportions, with visible focus and reduced-motion support.

## Outcome

The local theme source is complete and passes Shopify CLI Theme Check with 57 files inspected and no offenses. Shopify CLI successfully produced a ready-to-upload theme package. The handoff includes generated images, an eight-product CSV, content and metafield definitions, exact Shopify configuration/upload steps, and QA criteria.

Deployment and live browser screenshots remain pending because Shopify development-store authentication was not provided in the workspace. No live URL is claimed.

## Portfolio disclosure

VARNOR, its product system, content, and imagery were created as an independent portfolio project. The working brand name received a preliminary public web collision check but not legal trademark clearance.
