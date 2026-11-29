# PINCASTING (LiveDZ) - PROGRESS NOTES

Repo: github.com/Soufianeabdelli/livedz
Stack: Next.js 16.4.6 (Cache Components), Prisma 7.10.1, PostgreSQL in Docker, Vitest, Windows PowerShell 5.1
Restore point: tag v0.1-before-redesign (= master 4580ee5)
Working branch: feature/glass-theme (NOT merged to master yet)
Last confirmed commit: bc151e9 (order form). Check then: 38 test files, 246 tests, 26 routes.
Phone test URL: http://192.168.1.15:3000/go/boutique-dz (172.26.160.1 is WSL, not the phone)

## DONE (committed and pushed)
- Host remote, TikTok-safe overlay, state API (merged to master earlier)
- Glass theme from the approved HTML (theme-glass.css, glass.tsx), light mode (data-mode="light")
- AR/FR/EN buttons and half-moon button via server actions (src/app/prefs-actions.ts)
- 69 wilayas with Arabic names, 108 moved communes (regions-2026.ts, communes.ts, tested)
- Dictionaries with tests: i18n-store.ts, i18n-page.ts (Arabic as \u escapes)
- Color and size picker: variant-groups.ts (tested), components/ui/variant-chips.tsx, /design/variants
- Helpers with tests: product-code.ts (01, #01, 1, Arabic digits), delivery-pick.ts, delivery-quote.ts (returns null if no price)
- loadStore(slug) in src/lib/store-data.ts (tested, scoped to one store)
- store-actions.ts (listCommunes), go/[slug]/location-fields.tsx (reviewed, kept), order-parts.tsx, store-order.tsx

## SENT BUT RESULT NOT SEEN
- Block 3b-3: new src/app/go/[slug]/page.tsx (code box, AR/FR/EN, half-moon, loadStore, one order key per product).
  Check: git log --oneline -3. If it is not there, ask Leo to resend it.
  Restore old page: git checkout bc151e9 -- "src/app/go/[slug]/page.tsx"

## TEST TOMORROW on the phone (/go/boutique-dz)
- Tabs #01 and #02, code box (2, #02, 99), hoodie color and size picker
- Delivery buttons show NO price and the note "confirmed by the seller" (no seller prices exist yet)
- AR/FR/EN and half-moon, address bar never shows name or phone

## NEXT (in order)
1. Seller side: delivery price table per wilaya + flag orders in unpriced wilayas (createOrder still saves shipping 0)
2. Cleanup of old buyer pages: q/[token] merchant links, fake browser bar, French-only success.tsx and messages.ts
3. Merge feature/glass-theme into master after npm run check and a phone test
4. Seller home (stats and chart from real data), then dashboard shell and PWA
5. Phase B product photos (Product.imageUrl, https only, 4:3), then Cloudinary upload (strip GPS/EXIF)

## OPEN DECISIONS
- Product names: add nameAr and nameFr to Product? (no answer yet)
- One size per order for now (multi-item orders need a schema change)
- Check Arabic wording on screen, and light mode on a real phone
- Arabic first only on new store pages (DEFAULT_LOCALE stays "en")

## KNOWN ISSUES
- DO NOT give real customers the page until the unpriced-wilaya flag exists: createOrder saves shipping 0 DA
  when the seller set no price (old getDeliveryFee). Test orders reserve stock; cancel them in the dashboard.
- Two dev servers fight for port 3000: stop ports 3000/3001 before npm run dev
- /design, /design/glass, /design/variants use sample data only

## RULES WE LEARNED
- Code blocks: English, plain ASCII, @' ... '@ here-strings, [System.IO.File] UTF-8 no BOM. Never Get-Content or Set-Content on source files
- Never node -e or tsx -e with double quotes in PowerShell
- Every block stops with STOP: if branch, Docker or anchors are wrong; commits only if npm run check passes
- Keep blocks short, long ones get cut off. Ctrl+C if the terminal shows >> after a cut block
- Check the commit message and file list in the output match what was sent
- Stop npm run dev before npm run check. Never stop the database container
- Never docker compose down -v, git push --force, or migrate reset
- After a schema change: npm run db:migrate, then restart the dev server
- TikTok: no QR, links or phone numbers on the overlay in TikTok mode; no TikTok name in the product UI
- TikTok Pixel off by default; customer phone numbers never in URLs (POST only)

## HOW TO CONTINUE
1. Start Docker Desktop, wait for Engine running
2. Print this file and paste it to Leo
3. Send: git branch --show-current, git status -s, git log --oneline -5