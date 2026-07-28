# VARNOR — Premium Shopify DTC Storefront

VARNOR is an independent portfolio project: a native Shopify Online Store 2.0 theme for a premium travel and work accessories brand.

[View the Shopify storefront](https://varnor-demo.myshopify.com) · Password-protected development store

![VARNOR storefront hero](screenshots/hero-rework.png)

## Highlights

- Merchant-configurable Online Store 2.0 sections and JSON templates.
- Eight-product catalog with 20 color variants and Shopify-ready CSV imports.
- Variant-aware color swatches, price and availability updates, and Quick Add.
- Predictive search with keyboard navigation.
- Collection filters, sorting, pagination, and active-filter states.
- Ajax cart drawer, quantity updates, shipping progress, and native checkout handoff.
- Product gallery, image zoom, responsive variant picker, and mobile purchase bar.
- Responsive editorial layouts for desktop, tablet, and mobile.
- Accessible focus states, reduced-motion support, semantic controls, and fallback states.
- Fixed portfolio disclosure badge: `PORTFOLIO DEMO · BY HUY TRƯƠNG`.

## Project structure

```text
assets/          Theme CSS, JavaScript, and campaign imagery
config/          Theme settings and merchant defaults
data/            Shopify product import CSV files
docs/            Setup, QA, screen map, and case-study notes
layout/          Shopify theme layouts
locales/         Theme translations
product-assets/  Product imagery prepared for Shopify Admin
sections/        Merchant-configurable storefront sections
snippets/        Reusable Liquid components
templates/       Online Store 2.0 JSON templates
preview/         Static local storefront preview
```

## Local development

Requirements: Shopify CLI and access to a Shopify Partner development store.

```powershell
npm install -g @shopify/cli@latest
shopify theme check
shopify theme dev --store your-store.myshopify.com
```

For a UI-only preview without Shopify data:

```powershell
python -m http.server 4173
```

Then open `http://127.0.0.1:4173/preview/`.

## Shopify setup

1. Import `data/shopify-products-quick-import.csv` from Shopify Admin → Products → Import.
2. Create the New Arrivals, Travel, and Work collections from the supplied tags.
3. Configure storefront filters with Shopify Search & Discovery.
4. Configure navigation, content pages, shipping, payments, and the storefront password.
5. Upload the theme source with Shopify CLI or use `dist/varnor-theme-1.0.0.zip`.

See [docs/shopify-upload-guide.md](docs/shopify-upload-guide.md) for the complete setup flow.

## Verification

- Shopify CLI Theme Check: 57 files inspected, no offenses.
- JavaScript syntax validation passed with `node --check assets/theme.js`.
- JSON configuration and templates parsed successfully.
- Product import validated: 8 products and 20 variants.
- Responsive hero reviewed at 1920 px, 1366 px, and mobile widths.
- Theme deployed to Shopify development store `varnor-demo.myshopify.com`.

## Scope

Products, collections, search, cart, customer accounts, and checkout are Shopify-native. Checkout is handed off to Shopify and is not represented as a custom checkout implementation. VARNOR is a fictional portfolio brand and is not presented as a real merchant.
