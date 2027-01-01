# Unit Price Note — Southeast Asia edition (English)

> Compare the price per unit — per tablet, per 100 g, per sheet — before you buy.

A mobile web page (PWA) that compares **iHerb vs AliExpress** for 20 items across 3 categories, using the **price per unit** (per tablet / softgel, per 100 g or 100 ml, per 10 ml, per sheet, per brush, per ball, per lid, per bag, per cloth, per head). Prices were read from the public pages on **2027-01-01 and 2027-01-02 (KST)**.

- Folder: `/workspace/danga-note-sa/`
- Planned URL: `https://kbh0731-pixel.github.io/danga-note-sa/` (canonical / OG / sitemap use this URL — change it if the repo name differs)
- Language: English, `lang="en" dir="ltr"`
- Target: Southeast Asia (SG · MY · PH · ID · TH) — USD prices plus an indicative local-currency view (SGD, MYR, PHP, IDR, THB, VND)

## 한국어 요약 (main-agent notes)

- **수익화 조합**: iHerb(미국 USD/PayPal·impact/Awin) + AliExpress Portals(한국 USD 외화계좌) + Google AdSense(한국 계좌 USD) 전제. **아직 어떤 제휴에도 가입하지 않았고, 제휴 링크 0건**(모든 구매 버튼은 `href="#"` + "Link coming soon" 토스트).
- **품목 20개 (3카테고리)**: Vitamins & Supplements 7 / Skincare & Daily 6 / Household & Gadgets 7. 2027-01-02에 글로벌 재구매 8품목 추가(Biotin, Collagen Peptides Powder, Zinc, Aloe Vera Gel 99%, Reusable Silicone Food Bag, Swedish Sponge Cloths, Replacement Toothbrush Heads, Rose Water Facial Toner).
- **비교 가능 16품목**(iHerb 7승 · AliExpress 9승), **단일 판매처 4품목**(COSRX = iHerb만, Beauty of Joseon Relief Sun = AliExpress만, Silicone Stretch Lids = AliExpress만, Replacement Toothbrush Heads = AliExpress만) — 단일 품목은 "cheaper" 집계에서 제외한다고 화면에 명시.
- **가격 출처**: iHerb 제품/검색 페이지(USD), AliExpress 검색 결과 카드(USD, 2027-01-01·2027-01-02). AliExpress 개별 상품 페이지는 봇 차단으로 열지 못해 **검색 카드 가격**을 쓰고 그 사실을 카드마다 적었다. 브랜드가 다른 품목은 "같은 성분량(예: 비타민C 1000 mg/캡슐)" 기준으로만 비교하고 상세에 명시. 2027-01-02 추가 8품목도 iHerb 제품 페이지 / AliExpress 검색 카드를 같은 방식으로 확인했다(iHerb 2027-01-02 03:20 KST, AliExpress 2027-01-02 03:30 KST).
- **현지 통화**: USD 가격을 2027-01-01 중간환율(exchangerate-api.com)로 환산한 **참고값**. 상단 셀렉트로 SGD/MYR/PHP/IDR/THB/VND 전환.
- **AdSense 자리**: `index.html`에 주석 처리된 슬롯 2개(상단·인피드). 광고 스크립트는 로드되지 않음.
- **검수 캡처**: `sea_preview.png`(390×844 뷰포트, 2x = 780×1688) 이 폴더에 있음. 추가 캡처는 `/workspace/coupang_price_mvp/sea_*.png`.

## Files

```
index.html            page (lang="en" dir="ltr"), meta/OG/canonical, commented AdSense slots
style.css             layout + design (logical properties, works for LTR and RTL)
app.js                unit-price maths, sorting, filtering, currency switch, copy-to-search, details accordion
data/items.json       meta + UI strings + FX table + 20 items (offers, notes, source links)
manifest.webmanifest  PWA manifest (name, icons, theme)
sw.js                 service worker (cache unit-price-note-sea-v3, offline shell)
robots.txt            allow all + sitemap
sitemap.xml           single URL (planned canonical)
icons/                icon-192.png, icon-512.png ("$" mark on navy)
images/               20 text-free product illustrations (512×512 WebP)
sea_preview.png       390×844 mobile check capture (2x)
```

## Items (20)

**Vitamins & Supplements (7)**
| Item | Unit | iHerb (USD) | AliExpress (USD) | Cheaper per unit |
|---|---|---|---|---|
| Vitamin C 1,000 mg | per tablet/capsule | Nature's Bounty, 100 caplets, $12.03 → $0.120 | 120 capsules, $6.51 → $0.054 | AliExpress −55% |
| Vitamin D3 5,000 IU | per softgel | NOW Foods, 240 softgels, $10.85 → $0.045 | 60 softgels, $9.69 → $0.162 | iHerb −72% |
| Magnesium Glycinate | per tablet/capsule | NOW Foods, 180 tablets, $19.59 → $0.109 | 120 capsules, $8.85 → $0.074 | AliExpress −32% |
| Omega-3 Fish Oil 1,000 mg | per softgel | NOW Foods, 200 softgels, $13.22 → $0.066 | 120 softgels, $8.85 → $0.074 | iHerb −10% |
| Biotin 5,000 mcg | per capsule/softgel | NOW Foods, 120 veg capsules, $10.37 → $0.086 | Bushaid 60 softgels, $16.95 → $0.283 | iHerb −69% |
| Collagen Peptides Powder, unflavored | per 100 g | California Gold Nutrition Type I & III, 460 g, $22.13 → $4.81 | grass-fed bovine, 567 g, $38.59 → $6.81 | iHerb −29% |
| Zinc 50 mg | per tablet | NOW Foods, 250 tablets, $9.91 → $0.040 | 100 tablets, $15.73 → $0.157 | iHerb −75% |

**Skincare & Daily (6)**
| Item | Unit | iHerb | AliExpress | Result |
|---|---|---|---|---|
| Vaseline Healing Jelly Original | per 100 g / 100 ml | 212 g, $5.64 → $2.66 | 100 ml, $9.65 → $9.65 | iHerb −72% |
| Dove Beauty Bar Sensitive | per 100 g | 4 × 106 g, $11.94 → $2.82 | 10 × 135 g, $40.86 → $3.03 | iHerb −7% |
| COSRX Advanced Snail 96 Mucin Power Essence 100 ml | per 10 ml | $25.00 → $2.50 | — (only unbranded look-alikes; not compared) | iHerb only |
| Beauty of Joseon Relief Sun SPF50+ 50 ml | per 10 ml | — (no such listing found) | $15.30 → $3.06 | AliExpress only |
| Aloe Vera Gel 99% | per 100 g / 100 ml | Lily of the Desert Gelly, 454 g, $14.99 → $3.30 | 300 g, $8.25 → $2.75 | AliExpress −17% |
| Rose Water Facial Toner | per 100 ml | Heritage Store Facial Splash, 237 ml, $11.53 → $4.87 | 400 ml damask rose, $14.98 → $3.75 | AliExpress −23% |

**Household & Gadgets (7)**
| Item | Unit | iHerb | AliExpress | Result |
|---|---|---|---|---|
| Bamboo Toothbrushes | per brush | SmartLifeCo 12 pk, $9.44 → $0.787 | 10 pcs, $1.33 → $0.133 | AliExpress −83% |
| Laundry Detergent Sheets | per sheet | Ecos 50 sheets, $14.68 → $0.294 | 60 sheets, $5.71 → $0.095 | AliExpress −68% |
| Wool Dryer Balls | per ball | Molly's Suds 3 balls, $15.00 → $5.00 | 6 pcs $5.49 → $0.915 | AliExpress −82% |
| Silicone Stretch Lids (6-piece set) | per lid | — (no comparable listing) | $2.59 → $0.432 | AliExpress only |
| Reusable Silicone Food Bag (sandwich size) | per bag | Stasher, 1 bag 450 ml, $8.01 (38% off $12.99) → $8.01 | 10 bags, $8.99 → $0.899 | AliExpress −89% |
| Swedish Sponge Cloths | per cloth | If You Care, 5 cloths, $5.85 → $1.17 | 10 cloths, $9.19 → $0.919 | AliExpress −21% |
| Replacement Toothbrush Heads (Oral-B iO compatible) | per head | — (no Oral-B iO heads; Plus Ultra heads fit another handle) | 4 heads, $4.79 → $1.20 | AliExpress only |

## Price rules (what the page tells readers)

- Unit price = listed item price ÷ pack size. **Shipping is not included**: iHerb shows free shipping over US$25 and AliExpress shipping/thresholds vary by destination; delivery is shown separately at checkout.
- iHerb USD prices are the listed price on iherb.com (subscription/cart discounts excluded). AliExpress USD prices are the price shown on the **search result card** on 2027-01-01 and 2027-01-02; listings can have several options, so each card notes the option compared (e.g. "120 capsules").
- Local-currency amounts are **indicative conversions** of the USD price at mid-market rates on 2027-01-01 (exchangerate-api.com): SGD 1.30322, MYR 4.179677, PHP 64.326339, IDR 18496.743987, THB 34.070506, VND 26007.244699.
- When brands differ (Vitamin C, Vitamin D3, Magnesium, Omega-3, Bamboo Toothbrushes, Laundry Sheets, Wool Dryer Balls and all 7 compared new items), the comparison is on the labelled amount only and the Details say so. When the same brand is on both (Vaseline, Dove), the brand is matched.
- The Stasher bag on iHerb was on a 38% Deal on 2027-01-02: the deal price ($8.01, list price $12.99) is the one compared, and the item note says so.
- Items confirmed on one store only are marked "iHerb only" / "AliExpress only" and are **never counted as cheaper**.

## Advertising, affiliate and wording compliance

- **Ad / Affiliate disclosure** appears in the top PR banner, the search-helper widget, each card's micro line ("PR · Price snapshot … · Affiliate links coming soon") and the footer.
- **`Affiliate links coming soon`** is shown verbatim. No affiliate programme has been joined; **no affiliate links exist** (0 fake links). Purchase buttons are `href="#"` with `data-soon`, which only show a toast. The "View on iHerb / AliExpress ↗" links under Details point to the public pages where prices were read — they carry no affiliate parameters.
- **No exaggeration / superlatives**: the page never says "guaranteed cheapest", "#1" or "always lowest". It says a listing "was cheaper per unit at the time we checked" and that it "does not promise that a price is the lowest anywhere".
- **Date**: "Prices checked 2027-01-02 03:30 KST" in the top bar (each card keeps its own check time: the first 12 items 2027-01-01 23:20/23:25 KST, the 8 new items 2027-01-02 03:20/03:30 KST).
- **Images**: illustrations made for the page ("Product images are illustrations made for this page…"), text-free, one per item, no brand logos.
- **AdSense**: two commented-out placeholder slots (top and in-feed) in `index.html`; no ad script is loaded and no `adsbygoogle.js` runs.

## SEO / PWA

- `title`, `meta description`, `canonical`, Open Graph (`og:title`, `og:description`, `og:url`, `og:image`, `og:locale`), `twitter:card`, `robots.txt`, `sitemap.xml`.
- PWA: `manifest.webmanifest`, `sw.js` (cache `unit-price-note-sea-v3`), icons 192/512. When files change, bump `CACHE` in `sw.js`.

## Local preview

```bash
cd /workspace/danga-note-sa && python3 -m http.server 8000
# open http://localhost:8000 at 390×844
```

Automated check (Playwright, 390×844, device scale 2):

```bash
cd /workspace/danga_work_sea
LD_LIBRARY_PATH="/workspace/.pw_libs/usr/lib/x86_64-linux-gnu:/workspace/.pw_libs/lib/x86_64-linux-gnu" \
PLAYWRIGHT_BROWSERS_PATH=/workspace/.pw_browsers python3 preview_sea_ar.py sea
```

Result (live check 2027-01-02, 390×844, `verify_20items.py sea https://kbh0731-pixel.github.io/danga-note-sa/`): 20 items, 3 best cards, 20/20 images loaded, 0 console errors, 0 failed requests, 0 responses ≥ 400, 0 horizontal overflow (`scrollWidth == clientWidth == 390`), nothing escapes the cards, calculator fills/compares/resets, service worker cache `unit-price-note-sea-v3`.

## Next steps (not done here)

1. Create the GitHub repo `danga-note-sa` under `kbh0731-pixel` and push this folder (Pages → root). If the URL differs from the planned canonical, update `canonical`, `og:url`, `robots.txt`, `sitemap.xml`.
2. Join the affiliate programmes (iHerb via impact.com/Awin; AliExpress Portals), then add real tracked links to `data/items.json` (`offers.*.url`) and replace the "Affiliate links coming soon" copy.
3. Prices change: refresh `data/items.json` (and `updated_label`) and bump `CACHE` in `sw.js`.
4. Consider matching more same-brand pairs where iHerb and AliExpress both sell the identical product.
