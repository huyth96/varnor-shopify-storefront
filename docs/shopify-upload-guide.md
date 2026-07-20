# Hướng dẫn đưa VARNOR lên Shopify

Tài liệu này dùng cho Shopify Admin và Shopify CLI hiện hành tại ngày 2026-08-17. Theme đã được đóng gói sẵn tại `dist/varnor-theme-1.0.0.zip`.

## 1. Tạo development store

1. Đăng nhập Shopify Partner và tạo một development store.
2. Bật sales channel **Online Store**.
3. Chọn USD làm store currency và United States làm market/shipping region chính.
4. Không thêm token, password hoặc file `.env` vào thư mục dự án.

## 2. Tạo product metafields trước khi import CSV

Trong Shopify Admin, mở **Settings → Custom data → Products → Add definition** và tạo:

| Name | Namespace and key | Type |
|---|---|---|
| Materials | `custom.materials` | Multi-line text |
| Dimensions | `custom.dimensions` | Single-line text |
| Care | `custom.care` | Multi-line text |
| Feature summary | `custom.feature_summary` | Multi-line text |
| Feature bullets | `custom.feature_bullets` | List of single-line text |

Các key này khớp trực tiếp với Liquid và header metafield trong CSV.

## 3. Import 8 sản phẩm và variants

1. Vào **Products → Import**.
2. Chọn `data/shopify-products-quick-import.csv` để tạo nhanh catalog mà không cần cấu hình metafield trước. Dùng `data/shopify-products.csv` nếu đã tạo đủ năm metafield definitions ở bước 2.
3. Xem preview import, xác nhận 8 products và 20 variant rows.
4. Chạy import.
5. Kiểm tra variant `Divide Travel Pouch / Sandstone` có inventory bằng 0 và hiển thị unavailable.

File CSV chứa title, handle, description, SKU, color variants, USD prices, inventory, weight, tags, SEO copy và metafields. Shopify yêu cầu URL công khai khi import ảnh bằng CSV, nên ảnh local được gán ở bước riêng để không phụ thuộc dịch vụ hosting bên ngoài.

## 4. Gán product media

Mở từng product và upload file cùng handle từ `product-assets/`:

- Transit Pack → `transit-pack.png`
- Weekender 42 → `weekender-42.png`
- Studio Tote → `studio-tote.png`
- Grid Tech Organizer → `grid-tech-organizer.png`
- Cable Folio → `cable-folio.png`
- Passage Sleeve → `passage-sleeve.png`
- Field Desk Mat → `field-desk-mat.png`
- Divide Travel Pouch → `divide-travel-pouch.png`

Đặt ảnh này làm featured media. Có thể gán cùng ảnh cho các variants ở vòng đầu; theme đã hỗ trợ variant media riêng khi bạn bổ sung chúng sau.

## 5. Tạo collections tự động

Tạo ba automated collections với điều kiện **Product tag is equal to**:

| Collection | Handle | Rule |
|---|---|---|
| New Arrivals | `new-arrivals` | `new-arrival` |
| Travel | `travel` | `collection-travel` |
| Work | `work` | `collection-work` |

Mô tả dùng nội dung trong `docs/content-manifest.md`. Đặt Transit Pack hoặc Weekender 42 làm collection image nếu Shopify yêu cầu.

## 6. Tạo pages, policies và menu

Trong **Online Store → Pages**, tạo các page và chọn theme template tương ứng:

| Page | Handle | Theme template |
|---|---|---|
| About | `about` | `about` |
| Materials & Care | `materials-care` | `materials-care` |
| Shipping & Returns | `shipping-returns` | `shipping-returns` |
| Contact | `contact` | `contact` |

Trong **Settings → Policies**, thêm Privacy Policy và Terms of Service. Theme footer dùng URL policy native của Shopify.

Trong **Content → Menus** (hoặc Navigation trong giao diện Admin cũ), cấu hình `Main menu`:

1. New Arrivals → collection New Arrivals
2. Travel → collection Travel
3. Work → collection Work
4. About → page About

Có thể tạo thêm `Footer shop`, `Footer information`, và `Footer policy`, rồi chọn chúng trong Theme Editor. Nếu chưa chọn, theme vẫn có fallback links đúng handle.

## 7. Bật collection filters

Trong Shopify Search & Discovery, bật tối thiểu:

- Availability
- Price
- Product type
- Color

Theme đọc trực tiếp `collection.filters`, vì vậy filter chỉ xuất hiện sau khi được cấu hình trong Shopify Admin.

## 8. Cấu hình shipping

Trong **Settings → Shipping and delivery**:

- Standard shipping: `$8`, ước tính 3–6 business days.
- Free standard shipping: minimum order price `$150`.
- Dispatch message trong storefront: 1–2 business days.

Ngưỡng này phải giữ giống announcement bar, cart drawer, cart page và Shipping & Returns page.

## 9A. Upload nhanh bằng file ZIP

1. Vào **Online Store → Themes**.
2. Trong **Draft themes**, chọn **Import theme → Upload zip file**.
3. Chọn `dist/varnor-theme-1.0.0.zip`.
4. Nhấn **Upload**.
5. Khi theme xuất hiện trong Draft themes, chọn **Customize**.
6. Kiểm tra homepage sections, chọn đúng New Arrivals collection và Transit Pack cho Product spotlight nếu chưa tự nối.
7. Trong Theme settings, giữ wordmark `VARNOR`, kiểm tra palette và chọn `assets/varnor-og.png` làm social sharing image nếu muốn thay fallback code-native.
8. Chọn **Preview**; chưa Publish cho đến khi hoàn tất checklist ở bước 11.

Shopify hướng dẫn chính thức: [Upload a theme ZIP](https://help.shopify.com/en/manual/online-store/themes/adding-themes).

## 9B. Upload bằng Shopify CLI — khuyến nghị khi phát triển

PowerShell:

```powershell
npm install -g @shopify/cli@latest
cd "C:\Users\Codex 7\Desktop\portfolio-projects\shopify-dtc-storefront"
shopify theme check
shopify theme dev --store your-store.myshopify.com
```

Lệnh `theme dev` mở browser authentication và tạo development theme tạm thời. Khi đã kiểm tra xong:

```powershell
shopify theme push --unpublished --strict --store your-store.myshopify.com
```

CLI trả về `editor_url` và `preview_url`. Dùng unpublished theme để link preview không biến mất như development theme. Không chạy `--publish` trước khi QA xong.

Tham khảo chính thức: [Shopify CLI for themes](https://shopify.dev/docs/storefronts/themes/tools/cli) và [`theme push`](https://shopify.dev/docs/api/shopify-cli/theme/theme-push).

## 10. Kiểm tra Theme Editor

1. Homepage: hero, featured collection, categories, product spotlight, materials, lifestyle, promo.
2. Header: main menu, search drawer, predictive search, account route, bag drawer.
3. Footer: menus, contact email, policies, newsletter.
4. Product template: media, metafields, variants, stock state, add-to-cart.
5. Collection template: filters, sort, no-results, pagination.
6. SEO: page titles, descriptions, favicon, social image.
7. Thay `care@varnor.example` bằng email thật trước khi public.

## 11. QA trước Publish

- Desktop: 1440px và 1920px.
- Mobile: 390px; tablet: 768px.
- Chạy hero CTA, mọi menu link, product card, quick add, search suggestion, filter, sort, pagination.
- Chọn từng variant; kiểm tra price, SKU, availability, URL, media và Add to Bag.
- Trong cart drawer: tăng/giảm quantity, remove, shipping threshold và subtotal.
- Nhấn Checkout và xác nhận handoff tới native Shopify checkout trong test/development mode.
- Kiểm tra empty search, no-results filter, empty cart, sold-out variant, form error/success.
- Kiểm tra keyboard focus, Escape để đóng drawer, và browser console/network errors.
- Chụp desktop/mobile screenshots, sau đó cập nhật `BUILD_STATUS.md` và preview URL.

## 12. Publish

Khi checklist hoàn tất: **Online Store → Themes → Draft themes → … → Publish**. Giữ theme cũ trong library để rollback. Với portfolio, share preview URL và storefront password/access instructions thay vì xử lý payment thật.
