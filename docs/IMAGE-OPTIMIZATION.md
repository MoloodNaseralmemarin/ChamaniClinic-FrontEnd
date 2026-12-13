# ChamaniClinic – responsive image audit & implementation

Project: `D:\11-Chamani\FrontEnd\ChamaniClinic-FrontEnd` (Angular 20, SSR + prerender)
Date: 2026-12-13
Scope: project-wide image audit, variant generation, Angular markup, build and viewport verification.

## 1. Inventory (before changes)

29 image files, 1.30 MB on disk. 11 are used by the application/API, 18 are legacy or unused.

| File | Dimensions | Format | Size | Used by |
|---|---|---|---|---|
| `images/banner/hero-background.webp` | 1410×752 | WebP | 95.0 KB | Hero (desktop), API `heroDesktopImageUrl`, fallback |
| `images/banner/hero-background-mobile.webp` | 768×410 | WebP | 41.9 KB | Hero (≤767 px), API `heroMobileImageUrl`, fallback |
| `images/banner/hero-background-mobile.avif` | 768×410 | AVIF | 20.4 KB | Alternative (not referenced) |
| `images/banner/doctor-full.webp` | 1376×768 | WebP | 80.8 KB | About photo (desktop), API `doctorDesktopImageUrl`, fallback, og:image |
| `images/banner/doctor-full-mobile.webp` | 768×429 | WebP | 36.1 KB | About photo (≤767 px), API `doctorMobileImageUrl` |
| `images/banner/doctor-full-mobile.avif` | 768×429 | AVIF | 18.0 KB | Alternative (not referenced) |
| `images/footer/footer-{480,768,1200,1500}.{webp,avif}` | up to 1500×342 | WebP + AVIF | 0.8–3.1 KB each | Footer background sizes, API `footerImageWebpUrl` |
| `images/logo.jpg` | 456×110 | JPEG | 32.2 KB | Header logo fallback, API `logoUrl` |
| `images/galleryImage/H1…H6.jpg` | 400×265 | JPEG (H6 is PNG content) | 23–58 KB | Gallery + blog cards via API |
| `images/img.jpg` | 1500×569 | JPEG | 48.4 KB | Legacy about photo (API path only) |
| `images/dog1.webp` | 1280×837 | WebP | 112.3 KB | Legacy doctor photo (API path only) |
| `images/footer.jpg` | 1500×342 | JPEG | 13.3 KB | Duplicate of footer image, legacy API path |
| `images/banner/orthopedics-{640,960,1280,1920,original}.webp` | 640–1920 px | WebP | 48.5–181.9 KB (560 KB total) | **Unused** |

Duplicates / defects found:
- `footer.jpg` is pixel-identical to `footer-1500.webp` (only the encoding differs).
- `galleryImage/H6.jpg` contains PNG data inside a `.jpg` file.
- `H2.jpg` is 58 KB for a 400×265 thumbnail, roughly twice the other thumbnails.
- `orthopedics-*` (5 files, 560 KB) are not referenced by any component, style or API field available here.
- Every content image is 400 px wide at most, so gallery/blog/lightbox images are soft on high-density or wide screens.
- The production backend currently returns **404** for `/api/SiteSettings/public` and `/api/ImageGallery`, so the deployed build cannot show CMS-driven hero/doctor/footer/gallery images until the backend is deployed.

## 2. Problems found in the front end

- No `srcset`/`sizes` anywhere: every viewport downloaded the largest file.
- Hero/doctor/footer images were rendered only after `/SiteSettings/public` resolved; during SSR (prerender) the API is unreachable, so the LCP element was missing from the initial HTML.
- `index.html` preloaded and advertised `https://dr-vahidchamani.ir/images/doctor-full.webp` — that path does not exist (the file lives in `images/banner/`), producing a wasted request and broken og:image/Twitter/JSON-LD image URLs.
- Hero and about `<img>` had no `width`/`height`; gallery items had no intrinsic dimensions; the gallery modal rendered an `<img>` with an empty `src` before the first open.
- Footer background was gated behind the settings object, so a settings failure removed the footer image entirely (and the footer markup).
- Logo delivered as a 456×110 JPEG (32 KB) displayed at ≤220 px.
- No AVIF delivery despite AVIF sources already existing in the repo.

## 3. What was implemented

### Responsive variants
- Generated width-specific WebP + AVIF sets for every static image that can appear on the site, at the widths actually used by the layout, never upscaling.
- Kept the original files untouched; all variants are new files under `public/images/optimized/`.
- Existing footer variants are reused instead of duplicated.
- A manifest maps API/local paths to their variants, so both CMS-provided paths and local fallbacks get responsive delivery.

| Group | Source | Variants |
|---|---|---|
| Hero | `banner/hero-background.webp` | 480, 768, 1200, 1410 |
| Hero mobile | `banner/hero-background-mobile.webp` | 480, 768 |
| Doctor / About | `banner/doctor-full.webp` | 480, 768, 1100, 1376 |
| Doctor mobile | `banner/doctor-full-mobile.webp` | 480, 768 |
| Legacy doctor | `dog1.webp` | 480, 768, 1100, 1280 |
| Legacy about | `img.jpg` | 480, 768, 1200, 1500 |
| Footer | `footer/footer-1500.webp` (+ jpg alias) | 480, 768, 1200, 1500 |
| Logo | `logo.jpg` | 228, 456 |
| Gallery / blog | `galleryImage/H1…H6.jpg` | 200, 400 |

Formats and quality: WebP q82, AVIF q52, metadata stripped, LANCZOS resampling.
Disk footprint: 68 variant files, 1.59 MB (server-side only; per-page transfer is much lower, see §5).

### Angular implementation
- `<picture>` + AVIF → WebP → fallback for hero, about/doctor, footer and logo; art direction with separate mobile and desktop sources for hero and doctor.
- `srcset` + `sizes` for gallery, blog cards, blog detail and related posts.
- `width`/`height` on hero, about, logo, footer and gallery images; gallery keeps its CSS `aspect-ratio`.
- Hero: `fetchpriority="high"`, `decoding="async"`, never lazy; local fallback is part of the initial SSR/prerendered HTML, so the LCP image exists before the API answers.
- About, footer, gallery, blog, related posts: `loading="lazy"` + `decoding="async"`; blog detail hero `loading="eager"`.
- Gallery modal image is now rendered only when an image is selected (`*ngIf`), removing the empty-`src` image.
- `sizes` values derived from the actual Bootstrap column widths (about: 390/465/540 px; blog: 350 px / 50vw; gallery: 30vw / 46vw / 92vw).
- Local fallbacks added for hero, doctor, footer and logo when the settings API is missing or empty.
- Footer: the `images/footer/footer-{480,768,1200,1500}` artwork is the visible background (`object-fit: fill` from 768 px up so the edge trees stay in view, cropped on phones so the wide art does not streak), and the old solid colour plus the dark gradient overlay over it were removed. Only a matching `#040250` fallback colour is left.
- `imageSet` resolves the CMS paths even when they differ from the local files: same file name in another folder (`/images/hero-background.webp` → `/images/banner/hero-background.webp`) and another format (`footer-1500.avif` → the WebP variant set).
- `index.html`: removed the broken LCP preload; corrected og:image, twitter:image and JSON-LD image to `https://dr-vahidchamani.ir/images/banner/doctor-full.webp`; added og:image dimensions.

### Files modified
- `src/index.html`
- `src/app/components/banner/{banner.html,banner.ts,banner.scss}`
- `src/app/components/about/{about.html,about.ts}`
- `src/app/components/footer/{footer.html,footer.ts}`
- `src/app/components/header/{header.html,header.ts,header.scss}`
- `src/app/components/blogs/{blogs.html,blogs.ts}`
- `src/app/components/image-gallery/{image-gallery.html,image-gallery.ts}`
- `src/app/pages/blog-detail/{blog-detail.html,blog-detail.ts}`
- New: `src/app/utils/responsive-image.ts`, `src/app/utils/image-manifest.ts`
- New: `tools/generate-responsive-images.py`, `public/images/optimized/**`

## 4. SEO & accessibility

- Every content image has meaningful Persian alt text (`blog.title`, gallery `title`, doctor description, clinic name for the logo); the hero and footer background are decorative (`alt=""`).
- og:image/Twitter card/JSON-LD now point to an existing 1376×768 file, with dimensions declared.
- No layout shift from images: measured CLS 0.0000 at all tested widths.
- Logo and hero are `fetchpriority="high"`; all below-the-fold images are lazy.
- No image is used as the LCP via CSS background, so it can be discovered by the preload scanner and reported correctly.

## 5. Measured results

Headless Chrome against `ng serve` with a local mock API, browser cache disabled, production-like viewport cases:

| Viewport | Image transfer | LCP | CLS | Horizontal overflow |
|---|---|---|---|---|
| 360×900 @1x | 77 KB | 1.0 s | 0.0000 | none |
| 390×900 @2x | 105 KB | 0.5 s | 0.0000 | none |
| 576×900 @1x | 102 KB | 0.5 s | 0.0000 | none |
| 768×900 @2x | 160 KB | 0.4 s | 0.0000 | none |
| 1024×900 @2x | 147 KB | 0.4 s | 0.0000 | none |
| 1366×900 @1x | 120 KB | 0.3 s | 0.0000 | none |
| 1920×900 @1x | 131 KB | 0.5 s | 0.0000 | none |

- Before: the same page always downloaded the 1410 px hero (95 KB) + 1376 px doctor (80 KB) + 32 KB logo + 3 KB footer + visible gallery JPEGs (~116 KB), ≈ **326 KB** at every width.
- After: **120 KB at 1366 px (−63%)**, **77 KB at 360 px (−76%)**, with AVIF selected on supporting browsers.
- The largest desktop hero variant (1410 px, 54 KB AVIF) replaces the 95 KB WebP; mobile downloads 26–41 KB.
- LCP element is now the hero `<img>` in the prerendered HTML instead of a late API-driven image/CSS background.

Build:

```
npm run build
✔ Prerendered 1 static route.
Application bundle generation complete.
```

The only build warning is the pre-existing initial-bundle budget (859 KB raw vs. 500 KB warning); image work did not add to the JS/CSS budget.

## 6. Verification

- Built the production configuration successfully (`dist/ChamaniClinic-Client`).
- Checked 360, 390, 576, 768, 1024, 1366 and 1920 px viewports at 1× and 2× DPR.
- Confirmed no horizontal scrolling, no broken image requests, no console/page errors, no distorted images, and the expected variant chosen at each breakpoint (e.g. hero mobile 480 at 360 px, 768 at 390 px @2x; desktop 1410 at ≥768 px; logo 228 at 1x, 456 at 2x; footer 480…1500 matching viewport width).
- Confirmed the blog detail image uses the 400 px CMS source and scales to the article width (source limitation, not a code issue).

## 7. Remaining issues & recommendations

1. **Deploy the backend and the new image files together.** Production returns 404 for `/api/SiteSettings/public` and `/api/ImageGallery`; hero/doctor/footer fallbacks will show, but CMS content requires the newer API. `public/images/optimized/**` must be deployed as static files.
2. **CMS upload quality.** Gallery/blog images are 400×265, so they are upscaled on wide article pages and lightboxes. Ask for 1200 px+ uploads, then regenerate with `tools/generate-responsive-images.py`.
3. **1920 px hero.** The largest hero source is 1410 px; on 1920 screens it is upscaled ~1.36×. A 1920 px original would remove that. (No upscaling was done artificially.)
4. **Unused assets.** `images/banner/orthopedics-{640,960,1280,1920,original}.webp` (~560 KB) are unreferenced; delete after confirming the CMS does not point at them. `images/dog1.webp`, `images/img.jpg` and `images/footer.jpg` are kept only as legacy API-path aliases.
5. **Hero focal point.** The doctor is on the right of both hero crops while RTL copy is also right-aligned, so the copy overlaps the portrait. A dedicated art-directed crop (doctor on the left) would need a new photo composition; this was left unchanged to preserve the current design.
6. **Bundle budget.** The initial bundle exceeds the configured 500 KB warning (pre-existing, mostly Bootstrap/Font Awesome); not addressed here.
7. **Not committed.** All changes are local and uncommitted, per the task rules (review before commit).

## 8. Regenerating the variants

```bash
python tools/generate-responsive-images.py
```

Requires Pillow with WebP + AVIF support (Pillow ≥ 11.3). The script writes variants to `public/images/optimized/` and regenerates `src/app/utils/image-manifest.ts`. It is a maintenance script, not a build dependency.

To add a new static image, add a row to `GENERATE` (or the gallery list), run the script, and the manifest/`srcset` support follows automatically. CMS URLs pointing at other paths keep working without variants (single-file fallback).
