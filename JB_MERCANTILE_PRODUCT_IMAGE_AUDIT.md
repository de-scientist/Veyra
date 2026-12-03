# JB Mercantile — Product Image Asset Audit

**Audit Date:** 2026-12-03  
**Folders Audited:** `apps/web/public/JB Clothing/` (44 files), `apps/web/public/JB Shoes/` (23 files)  
**Total Supplied Images:** 67 JPEG photographs  
**Usable Product Images Mapped:** 66 images → 65 distinct products (1 multi-angle 2-photo gallery)  
**Excluded Non-Product Images:** 1 (printed size conversion chart)  
**Exact Binary Duplicates (SHA-256):** 0

## Key Audit Findings

1. **Non-product reference asset excluded:** `apps/web/public/JB Clothing/WhatsApp Image 2026-09-24 at 14.20.11 (3).jpeg` (958×1280, 142,986 bytes) is a printed women's clothing size conversion table (size / bust / waist / hips), not a sellable product. Preserved intact on disk and excluded from product entries.
2. **Multi-angle gallery grouped:** `14.20.02.jpeg` (front) and `14.20.03 (1).jpeg` (open-back tie) depict the same **Periwinkle Blue Halter Cut-Out Wide-Leg Jumpsuit** (`fb-clo-011`) and are grouped into a single 2-image product gallery.
3. **Visual quality notes on footwear photos:**
   - `JB Shoes/WhatsApp Image 2026-09-24 at 14.42.58.jpeg` (`fb-sho-001`): Minor social-media UI overlay icons on the far right edge; usable with `object-cover` framing.
   - `JB Shoes/WhatsApp Image 2026-09-24 at 14.43.03 (2).jpeg` (`fb-sho-018`): Small circular watermark in the lower-left corner and light border; usable.
   - `JB Shoes/WhatsApp Image 2026-09-24 at 14.43.04 (1).jpeg` (`fb-sho-021`): Lower resolution (523×633, 29,612 bytes); acceptable for mobile/grid cards.
   - `JB Shoes/WhatsApp Image 2026-09-24 at 14.43.04.jpeg` (`fb-sho-023`): White vertical side margins; framed cleanly with `object-cover`.
4. **Unverified brand markings:** Several footwear photographs show third-party style markings/boxes. Because brand authenticity/authorization is unverified, JB Mercantile names and describes these items strictly by their observable footwear silhouette and colourway.

## Previous Stock / Fallback Imagery Identified & Replaced

| Location | Previous Image | Replacement |
|---|---|---|
| `apps/web/lib/catalog.ts` (Fashion department) | `https://images.unsplash.com/photo-1483985988355-763728e1935b...` | Genuine local photo: `/JB%20Clothing/WhatsApp%20Image%202026-09-24%20at%2014.20.02%20(1).jpeg` |
| `apps/web/lib/catalog.ts` (Footwear department) | `https://images.unsplash.com/photo-1542291026-7eec264c27ff...` | Genuine local photo: `/JB%20Shoes/WhatsApp%20Image%202026-09-24%20at%2014.43.00%20(2).jpeg` |
| `apps/web/lib/catalog.ts` (Kitchen & Home department) | `https://images.unsplash.com/photo-1585515320310-259814833e62...` | Branded JB Mercantile visual: `/jb-kitchen-home-brand.svg` (no Kitchen & Home photos supplied) |
| `apps/web/next.config.mjs` | `images.unsplash.com` in `remotePatterns` | Removed; only `res.cloudinary.com` retained for live backend media |

## Complete 67-Image Inventory & Product Mapping

| # | Folder | Filename | Dimensions | Size (Bytes) | SHA-256 (12) | Mapped Product ID | Product Name | Role |
|---:|---|---|---|---:|---|---|---|---|
| 1 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.19.59 (1).jpeg` | 960×1280 | 71,549 | `3B3E86565094` | `fb-clo-001` | Rust Cowl-Neck Top & Black Pencil Skirt Set | Primary |
| 2 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.19.59.jpeg` | 960×1280 | 68,792 | `3EEBECAE6B4B` | `fb-clo-002` | Tan Strapless Front-Zip Mini Dress | Primary |
| 3 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.00 (1).jpeg` | 960×1280 | 127,401 | `4CA1381ADFF2` | `fb-clo-003` | Burgundy Long-Sleeve Velvet-Look Midi Dress | Primary |
| 4 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.00.jpeg` | 960×1280 | 124,807 | `871339D08180` | `fb-clo-004` | Royal Blue One-Shoulder Ruffle Mini Dress | Primary |
| 5 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.01 (1).jpeg` | 960×1280 | 72,963 | `C791FFB43A81` | `fb-clo-005` | Chartreuse Ribbed Sleeveless Midi Dress | Primary |
| 6 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.01 (2).jpeg` | 960×1280 | 68,946 | `08765B88B295` | `fb-clo-006` | Stone Beige Button-Up Front-Slit Midi Shirt Dress | Primary |
| 7 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.01.jpeg` | 960×1280 | 64,457 | `867BB1BFAD84` | `fb-clo-007` | Mustard Yellow Strappy Bodycon Mini Dress | Primary |
| 8 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.02 (1).jpeg` | 960×1280 | 128,835 | `6C1887617310` | `fb-clo-008` | Pink & Red Swirl-Print Collared Wide-Leg Jumpsuit | Primary |
| 9 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.02 (2).jpeg` | 960×1280 | 130,813 | `EA2F94CB3DA9` | `fb-clo-009` | Charcoal Shimmer Halter Wide-Leg Jumpsuit | Primary |
| 10 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.02 (3).jpeg` | 960×1280 | 112,826 | `3C93F928DDC0` | `fb-clo-010` | Black Shimmer Long-Sleeve Tie-Waist Jumpsuit | Primary |
| 11 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.02.jpeg` | 960×1280 | 75,919 | `1E292417ADE2` | `fb-clo-011` | Periwinkle Blue Halter Cut-Out Wide-Leg Jumpsuit | Angle 1 of 2 |
| 12 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.03 (1).jpeg` | 960×1280 | 84,827 | `66719B401D87` | `fb-clo-011` | Periwinkle Blue Halter Cut-Out Wide-Leg Jumpsuit | Angle 2 of 2 |
| 13 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.03 (2).jpeg` | 960×1280 | 77,267 | `698808A1A5C1` | `fb-clo-012` | Hot Pink Wrap-Front Cropped Wide-Leg Jumpsuit | Primary |
| 14 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.03 (3).jpeg` | 960×1280 | 146,949 | `48739984A117` | `fb-clo-013` | Black & Gold Metallic Geometric Long-Sleeve Midi Dress | Primary |
| 15 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.03.jpeg` | 960×1280 | 74,974 | `84AEA594C1B6` | `fb-clo-014` | Black Off-Shoulder Chain-Belt Jumpsuit | Primary |
| 16 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.04 (1).jpeg` | 960×1280 | 56,655 | `69187AE3CBA7` | `fb-clo-015` | Black Off-Shoulder Ruffle Midi Dress | Primary |
| 17 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.04 (2).jpeg` | 960×1280 | 109,557 | `CDE5FBE50F76` | `fb-clo-016` | Black Floral Long-Sleeve Wrap Midi Dress | Primary |
| 18 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.04 (3).jpeg` | 960×1280 | 75,237 | `C71692577B31` | `fb-clo-017` | Black Sleeveless Wrap-Front Jumpsuit | Primary |
| 19 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.04.jpeg` | 960×1280 | 141,352 | `D9FB8E2C75EC` | `fb-clo-018` | Black & White Plaid Strappy Slit Midi Dress | Primary |
| 20 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.05 (1).jpeg` | 960×1280 | 73,058 | `FF3CF1975201` | `fb-clo-019` | Burgundy Belted Longline Cardigan & Black Dress Set | Primary |
| 21 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.05 (2).jpeg` | 960×1280 | 74,553 | `00EF88BF8A88` | `fb-clo-020` | Plum Batwing-Sleeve Tie-Waist Jumpsuit | Primary |
| 22 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.05 (3).jpeg` | 960×1280 | 92,773 | `DE647ECA1ECC` | `fb-clo-021` | Teal Long-Sleeve Belted Utility Jumpsuit | Primary |
| 23 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.05.jpeg` | 960×1280 | 58,877 | `0231D00EC2F3` | `fb-clo-022` | Black Sleeveless Tuxedo-Lapel Wrap Romper | Primary |
| 24 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.06 (1).jpeg` | 960×1280 | 88,072 | `E0740BE44698` | `fb-clo-023` | Burnt Orange Belted Wrap Knit-Look Mini Dress | Primary |
| 25 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.06 (2).jpeg` | 960×1280 | 85,718 | `AD90862C16B1` | `fb-clo-024` | Black Polka-Dot Blouse & Button-Front Pencil Skirt Set | Primary |
| 26 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.06.jpeg` | 960×1280 | 107,996 | `5EB5D7C73CAF` | `fb-clo-025` | Black & Gold Geometric-Trim Flare-Sleeve Maxi Dress | Primary |
| 27 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.07 (1).jpeg` | 960×1280 | 63,607 | `D43E79528A48` | `fb-clo-026` | Plum Mock-Neck Bell-Sleeve Flounce Mini Dress | Primary |
| 28 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.07 (2).jpeg` | 960×1280 | 65,776 | `B1F8E30939A3` | `fb-clo-027` | Espresso Brown Cold-Shoulder Slit Mini Dress | Primary |
| 29 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.07 (3).jpeg` | 960×1280 | 73,133 | `401E4975028C` | `fb-clo-028` | White & Printed One-Sleeve Bodycon Midi Dress | Primary |
| 30 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.07.jpeg` | 960×1280 | 78,303 | `48BCFF19C271` | `fb-clo-029` | Black Strapless Chain-Belt Jumpsuit | Primary |
| 31 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.08 (1).jpeg` | 960×1280 | 85,364 | `28D1599635AB` | `fb-clo-030` | White Red-Rose Floral Strappy Midi Dress | Primary |
| 32 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.08 (2).jpeg` | 960×1280 | 72,502 | `D3EB4303155F` | `fb-clo-031` | Olive Green Short-Sleeve Belted Wrap Midi Dress | Primary |
| 33 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.08.jpeg` | 960×1280 | 64,401 | `557EEB9A8990` | `fb-clo-032` | Crimson Ruffle-Shoulder Flounce Mini Dress | Primary |
| 34 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.09 (1).jpeg` | 960×1280 | 75,313 | `29B46B85319E` | `fb-clo-033` | Wine Ruched Spaghetti-Strap Midi Dress | Primary |
| 35 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.09 (2).jpeg` | 960×1280 | 63,256 | `4AB1848C86BF` | `fb-clo-034` | Golden Yellow Halter Cut-Out Slit Midi Dress | Primary |
| 36 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.09.jpeg` | 960×1280 | 75,990 | `0B1BC7A1E621` | `fb-clo-035` | Red V-Neck Bell-Sleeve Midi Dress | Primary |
| 37 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.10 (1).jpeg` | 960×1280 | 100,897 | `80D3CFCC4594` | `fb-clo-036` | Camel Button-Front Jacket & Pleated Midi Skirt Set | Primary |
| 38 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.10 (2).jpeg` | 960×1280 | 131,283 | `EFCAEF43D155` | `fb-clo-037` | Blue & White Gingham Short-Sleeve Midi Dress | Primary |
| 39 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.10 (3).jpeg` | 960×1280 | 134,475 | `C9A55997C867` | `fb-clo-038` | Navy Pinstripe Baroque-Print Long-Sleeve Midi Dress | Primary |
| 40 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.10.jpeg` | 960×1280 | 130,647 | `66FFF2FD6713` | `fb-clo-039` | Royal Blue Polka-Dot Wrap Midi Dress | Primary |
| 41 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.11 (1).jpeg` | 960×1280 | 75,966 | `1FB47030BBEE` | `fb-clo-040` | White Long-Sleeve Floral Wrap-Skirt Midi Dress | Primary |
| 42 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.11 (2).jpeg` | 960×1280 | 81,509 | `0E68AAC02A0A` | `fb-clo-041` | Slate Grey Spaghetti-Strap High-Slit Maxi Dress | Primary |
| 43 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.11 (3).jpeg` | 958×1280 | 142,986 | `6A766B7AEFBD` | *Excluded* | Size conversion chart (non-product) | Reference only |
| 44 | JB Clothing | `WhatsApp Image 2026-09-24 at 14.20.11.jpeg` | 960×1280 | 89,250 | `F5C3DA923350` | `fb-clo-042` | Blush Pink Button-Front Sleeveless Mini Dress | Primary |
| 45 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.42.58.jpeg` | 1080×889 | 61,666 | `84EC37E0F9C1` | `fb-sho-001` | White & Forest Green Low-Top Retro Sneakers | Primary |
| 46 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.42.59 (1).jpeg` | 960×1280 | 125,261 | `8EDEB947657B` | `fb-sho-002` | Cream & Forest Green Retro Suede-Panel Sneakers | Primary |
| 47 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.42.59 (2).jpeg` | 1320×1047 | 111,483 | `6F7A928652C7` | `fb-sho-003` | White & Burgundy Gum-Sole Terrace Sneakers | Primary |
| 48 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.42.59.jpeg` | 1320×1188 | 80,768 | `B8121E4B135A` | `fb-sho-004` | White & Blush Pink Chunky Lifestyle Trainers | Primary |
| 49 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.00 (1).jpeg` | 1160×1280 | 106,788 | `F0A82B36537E` | `fb-sho-005` | White & Black Low-Top Retro Sneakers | Primary |
| 50 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.00 (2).jpeg` | 1320×1002 | 93,221 | `D9C7ACEB0566` | `fb-sho-006` | White & Black Gum-Sole Terrace Sneakers | Primary |
| 51 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.00 (3).jpeg` | 1320×1302 | 67,391 | `7106212475FC` | `fb-sho-007` | Maroon & White Gum-Sole Terrace Sneakers | Primary |
| 52 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.00.jpeg` | 1320×1302 | 117,893 | `D60FDF47EF09` | `fb-sho-008` | Burgundy Tonal Chunky Sculpted Trainers | Primary |
| 53 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.01 (1).jpeg` | 1174×1280 | 70,516 | `7E1C4103D60F` | `fb-sho-009` | Crimson Red Column-Heel Running Sneakers | Primary |
| 54 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.01 (2).jpeg` | 1162×1279 | 65,911 | `FD9210AF23BB` | `fb-sho-010` | Metallic Silver Column-Heel Running Sneakers | Primary |
| 55 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.01 (3).jpeg` | 1320×946 | 50,543 | `DB13A7A372CC` | `fb-sho-011` | Black & Pink Gradient Column-Heel Running Sneakers | Primary |
| 56 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.01.jpeg` | 1320×1165 | 55,967 | `FB29CE682C21` | `fb-sho-012` | Floral-Print & Pink Gum-Sole Terrace Sneakers | Primary |
| 57 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.02 (1).jpeg` | 1188×1280 | 66,771 | `EB46939C6391` | `fb-sho-013` | Grey & Charcoal Retro Suede-Panel Sneakers | Primary |
| 58 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.02 (2).jpeg` | 1320×1227 | 98,130 | `5601385CBA15` | `fb-sho-014` | Off-White & Burgundy Retro Suede-Panel Sneakers | Primary |
| 59 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.02 (3).jpeg` | 1320×1302 | 93,960 | `A5EAEE5FD457` | `fb-sho-015` | Cream & Navy Retro Suede-Panel Sneakers | Primary |
| 60 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.02.jpeg` | 720×720 | 52,395 | `B07C22AFC8EF` | `fb-sho-016` | White & Black Retro Suede-Panel Sneakers | Primary |
| 61 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.03 (1).jpeg` | 1082×1280 | 109,256 | `87B5AEA6FBA2` | `fb-sho-017` | Red & White Chunky Sculpted-Sole Trainers | Primary |
| 62 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.03 (2).jpeg` | 1280×1162 | 50,829 | `1278400411FF` | `fb-sho-018` | Red & Black Corduroy Low-Top Skate Sneakers | Primary |
| 63 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.03 (3).jpeg` | 952×1145 | 73,298 | `ECACD041ED3E` | `fb-sho-019` | Grey & Black Corduroy Low-Top Skate Sneakers | Primary |
| 64 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.03.jpeg` | 1280×1280 | 138,754 | `673C8487D85E` | `fb-sho-020` | Triple Black Retro Suede-Panel Sneakers | Primary |
| 65 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.04 (1).jpeg` | 523×633 | 29,612 | `8BF2F41A5C96` | `fb-sho-021` | Charcoal Grey Corduroy White-Sole Skate Sneakers | Primary |
| 66 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.04 (2).jpeg` | 1030×1280 | 129,796 | `4C43631D53E2` | `fb-sho-022` | Brown & Black Corduroy White-Sole Skate Sneakers | Primary |
| 67 | JB Shoes | `WhatsApp Image 2026-09-24 at 14.43.04.jpeg` | 1280×1112 | 52,883 | `3E4B3BF45C32` | `fb-sho-023` | All-Black Corduroy Low-Top Skate Sneakers | Primary |
