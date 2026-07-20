# QA Checklist

## Automated/local

- [x] JSON parse validation.
- [x] JavaScript syntax validation.
- [x] Shopify CLI Theme Check: 57 files, 0 offenses.
- [x] Shopify CLI theme package succeeded.
- [x] Product CSV parsed as 20 rows and 8 titled products.

## Requires Shopify development store

- [ ] Import CSV and verify all products/variants/SKUs/prices/inventory.
- [ ] Upload and assign all eight product images.
- [ ] Configure three automated collections and navigation.
- [ ] Enable Availability, Price, Product type, and Color filters.
- [ ] Verify every route and direct URL.
- [ ] Verify predictive search with live Shopify data.
- [ ] Verify variant price/SKU/media/availability/URL changes.
- [ ] Verify Ajax quick add, product add, quantity change, remove, and stale-state handling.
- [ ] Verify native checkout handoff in test/development mode.
- [ ] Verify 390px, 768px, 1440px, and 1920px layouts.
- [ ] Verify keyboard drawer behavior, form labels, focus visibility, and contrast.
- [ ] Check console and network errors.
- [ ] Capture desktop and mobile screenshots.
- [ ] Record preview URL, storefront password/access instructions, and limitations.
