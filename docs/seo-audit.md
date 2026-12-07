# Technical SEO audit

Baseline captured 7 December 2026, before application edits, from commit 6589a5d.
Scope: existing Next.js 15.5.20 App Router site, React 19, Tailwind, Framer Motion,
Vercel hosting. Five static public pages; two server-side form POST routes and an
ICS download. No redesign, visible copy edits, new content pages or navigation changes.

## Baseline findings (before implementation)

| Priority | Finding | Evidence / intended treatment |
| --- | --- | --- |
| P1 High | Canonicals and OG metadata point to example.com on /, /team, /comms-academy | Confirmed on live production HTML. Use production host and self-canonical URLs. |
| P1 High | robots.txt and sitemap.xml both return 404 | Confirmed live. Add framework metadata endpoints; list only /, /team, /comms-academy, /courses. |
| P1 High | Homepage, Team and Academy H1 content is transparent without JS | Production no-JS browser baseline; Reveal emits opacity:0. Keep animation with a no-JS fallback and reduced-motion support. |
| P2 Medium | Homepage JSON-LD inserted after hydration, with placeholder domain | Zero JSON-LD scripts in no-JS HTML. Use server-rendered, escaped JSON-LD. |
| P2 Medium | Team/Academy inherit homepage Twitter titles; social image dimensions inaccurate | Root image is 500x500 but declared 1200x630; group image 1536x1024 but declared 1200x900. |
| P2 Medium | Large unoptimised team photography | Group PNG is 2,266,226 bytes; team portraits 236-340 KB each, served via raw img. Add responsive Next Image delivery without changing crop or layout. |
| P2 Medium | CSS Google Fonts @import creates an external waterfall | Preserve Poppins/weights; improve loading without changing typography. |
| P2 Medium | No verification integration | Add optional Google and Bing metadata tokens, never invent values. |
| P3 Low | Obsolete meta keywords; incorrect workspace tracing root | Remove keyword meta and scope tracing to project root. |
| P3 Low | Course covers are decorative beside equivalent text | Empty ALT is intentional, not missing; do not duplicate brochure text in ALT. |
| Preserve | /rsvp is deliberately noindex/nofollow | Personal invitation; keep out of sitemap and retain crawl access for noindex discovery. |
| Preserve | Redirects | Live apex->www, HTTP->HTTPS and /academylaunch->/rsvp return 308. |
| Limitation | Team biographies exist only after client interaction | Names/roles are server-rendered; detailed bios aren't. No hidden SEO copy or new profile pages will be added. |
| Limitation | /courses has no main-navigation link | Preserve navigation as instructed; sitemap will aid discovery. |
| Limitation | Form security is separate from SEO | RSVP webhook intentionally has no shared secret after owner's earlier request; keep API untouched. |

Baseline build passes (existing raw-img lint warnings; workspace-root warning).
First-load JS: home 184 kB; team 114 kB; academy 151 kB; courses 108 kB; RSVP 163 kB.
Baseline screenshot and measurement files are under ignored work/seo/.
Local unthrottled Edge, 3 fresh-context homepage runs, 390/1440px, 900px high:
mobile median FCP 188ms, LCP 248ms, CLS 0.01508; desktop median FCP 188ms, LCP 268ms,
CLS 0.00170. These are lab snapshots, NOT field Core Web Vitals or Lighthouse scores.
Warm OS/server caches and external font timing affect results; no INP conclusion is possible.

## Reference guidance

- https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots
- https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap
- https://nextjs.org/docs/app/api-reference/functions/generate-metadata
- https://developers.google.com/search/docs/appearance/structured-data/event

Course/Service schema conveys factual semantics, not a guarantee of rich results.
The private invitation is not eligible for Google's public event experience. Do not
invent review ratings, registration availability, addresses, accreditations or profiles.

## Implemented and locally verified

- Correct production metadata base; homepage title and all five H1s/titles remain byte-for-byte unchanged after browser text decoding. Every page has a distinct description, self-canonical, OG title/URL/image and Twitter title/image. No placeholder domains remain in application metadata.
- Four canonical indexable pages in sitemap.xml. No invented lastmod dates. robots.txt allows content/assets and advertises the sitemap, disallowing only API crawling. RSVP remains noindex/nofollow and is not blocked from fetching its noindex. ICS and API responses receive X-Robots-Tag.
- Server-rendered Organization and WebSite data; Person data for visible team identities; Services from existing advisory/programme arrays; Course/CourseInstance data from existing course cards; BreadcrumbList on subpages; factual Event on the intentionally noindex invitation. No ratings, availability claims, accreditation or invented addresses.
- JSON-LD parser tests, type/property checks against the official Schema.org vocabulary, and script-injection escaping tests passed. These checks do not certify Google rich-result eligibility. No new visible breadcrumb UI was added.
- Poppins self-hosted as WOFF2, retaining family, five weights, font-display swap and Latin/Latin-ext/Devanagari subsets, with original SIL OFL license. No typography or colour changes. Immutable caching only for versioned font filenames; HTML/form caching is not broadened.
- Responsive Next Image delivery for the large team group photograph and portraits, quality 90, existing crops/classes retained. Original PNG assets preserved. Course thumbnails receive correct sizes hints. Logo dimensions reserve their original square ratio. Existing ALT text is retained; decorative duplicated course previews/backgrounds correctly keep empty ALT.
- No-JS stylesheet fallback exposes Reveal content; reduced-motion users see it immediately. Normal entrance animations remain unchanged. Removed obsolete keywords. Fixed workspace tracing root. No packages installed or lockfile changes.

## Measured before and after

Same local Edge/production-build procedure, three fresh browser contexts per viewport,
no CPU/network throttling, 3-second observation window, median values. No production
deployment has been made, so these are not measurements of the updated live site.

| Metric | Before | After |
| --- | ---: | ---: |
| Mobile 390px FCP | 188 ms | 128 ms |
| Mobile 390px LCP | 248 ms | 248 ms |
| Mobile 390px CLS | 0.01508 | 0 |
| Desktop 1440px FCP | 188 ms | 140 ms |
| Desktop 1440px LCP | 268 ms | 236 ms |
| Desktop 1440px CLS | 0.00170 | 0.00170 |
| Home first-load JS (Next build) | 184 kB | 182 kB |
| Team first-load JS (Next build) | 114 kB | 120 kB |
| Academy first-load JS | 151 kB | 151 kB |
| Courses first-load JS | 108 kB | 108 kB |
| RSVP first-load JS | 163 kB | 162 kB |

Team JS increases because Next Image adds its responsive image client support; this
tradeoff avoids shipping full-size PNGs. At the tested 828px width, Accept:image/webp,
quality 90: group image 2,266,226 -> 65,936 bytes; Liz 314,931 -> 30,356 bytes;
Reed 283,232 -> 25,902 bytes. These are individual response sizes, not entire-page savings.
Resource Timing byte totals are NOT directly comparable: original cross-origin Google
font bodies may be hidden by timing restrictions, whereas local font bytes are counted.
Do not claim total transfer savings from those totals. No field INP/CrUX data, Lighthouse
score, ranking gain or universal CWV pass is claimed.

## Verification results

- Production build, TypeScript and lint: pass; four existing raw-img warnings remain for small logos/client logo component. No new lint errors. Deprecation notice for next lint remains; a framework migration is deliberately outside this change.
- All five page routes: HTTP 200. Sitemap/robots: 200 (previously 404). Unknown route: genuine 404. Old invitation/calendar: 308 to their existing replacements. Internal path/PDF links checked: no unexpected 4xx.
- Same homepage title, all page titles, all H1 strings and visible body text confirmed against baseline. Desktop/mobile full-page screenshot dimensions match for all five routes. Images reviewed visually; no crop/layout redesign. No horizontal overflow at 390px/1440px.
- No-JS H1 visibility fixed on home, team and academy. Initial server HTML contains JSON-LD; search engines need not execute JS to see metadata/schema.
- Mobile/desktop Team profile open, close, ESC and reset-on-open tested. Enquiry required fields, duplicate prevention, failed-save retention, retry and confirmation tested using mocked responses. RSVP attending confirmation/calendar link checked with mocks. Existing RSVP API/schema/Apps Script mock suite passes, including declines/upsert and failure cases. Invalid real API requests reject with 400 without touching Sheets.
- Verification meta tokens tested with dummy values and absent values; no account credentials used. Font URLs/cache headers and WebP responses validated.
- axe-core mobile WCAG2/2.1 A/AA scan: /team and /courses have no reported violations in the default view. Home reports 26 contrast nodes, Academy 10, RSVP 7. Some checks require manual review. This is not full WCAG certification and does not cover every modal state.
- Screenshots and raw audit data retained under work/seo locally; JSON evidence also copied to docs/seo-evidence for handover.

## Remaining issues and priority

| Priority | Remaining item | Reason / action |
| --- | --- | --- |
| P1 | Live production still serves old canonical/robots/sitemap until deployed | Requires approved Git push/deployment, then repeat live checks. |
| P2 | Existing gold/bronze and pale-text contrast failures | Gold #b59358 on white measured 2.88:1; RSVP bronze on cream 4.07:1 for small text. Brand/colour changes prohibited. Seek approval for a separate accessibility pass. |
| P2 | Team full biographies client-interaction-only | Names/roles now have server-rendered Person schema; no hidden biography duplication or new profile pages added. Requires separate UI/content permission if full profile indexing is desired. |
| P2 | Privacy Policy footer link is a # placeholder | Existing link does not lead to a policy. Cannot add a page or remove/change navigation within this brief. Owner must provide/approve a destination. |
| P2 | Search Console/Bing ownership and indexing unknown | No authenticated property access/tokens supplied. Owner steps below. |
| P3 | Courses not linked in main navigation | Sitemap provides discovery; navigation unchanged. |
| P3 | Course/Event rich-result eligibility unverified | Only two courses on a list page, no separate detail/booking pages; private past invitation is noindex and not a public bookable event. No rich-result promises. |
| P3 | Old domain variants/deployment aliases outside repository | Apex and HTTP redirects confirmed live. Vercel preview protection/alias indexing needs dashboard review; no canonical-host redirect added that would break local/previews. |
| P3 | Remaining raw logos, existing animation/font loading noise | Small logos left unchanged rather than adding client JS everywhere. Lab variation means production field measurements are still needed. |

## Files changed

Both local-preview root and deploy-react copies are synchronised. Git deployment repo is deploy-react.

- app/layout.tsx: production metadata base, optional verification, global server JSON-LD, no-JS fallback and local fonts.
- lib/seo.ts; components/json-ld.tsx: shared metadata/schema identities and safe JSON serialization.
- app/page.tsx: exact existing title retained; correct metadata, server Person/Service data, responsive group photo and logo dimensions.
- app/team/page.tsx: page metadata, Person/Breadcrumb data, logo dimensions.
- app/comms-academy/page.tsx: metadata and Service/Breadcrumb data.
- app/courses/page.tsx: Course/CourseInstance/Breadcrumb data, nonvisual anchor IDs, thumbnail sizes.
- app/rsvp/page.tsx: Event/Breadcrumb data only; noindex and RSVP content untouched.
- app/robots.ts; app/sitemap.ts: crawl metadata endpoints, not new content pages.
- app/globals.css; app/poppins.css; public/fonts/poppins/*.woff2; public/fonts/poppins/OFL.txt: local licensed fonts, reduced-motion fallback.
- components/reveal.tsx: nonvisual fallback marker; same animation configuration.
- components/site-header.tsx: logo dimensions only, navigation unchanged.
- components/team-reveal.tsx; components/expert-portrait.tsx: responsive optimised portrait delivery; interaction logic unchanged.
- next.config.ts: tracing root, font cache and noindex response headers; existing redirects retained.
- .env.example: optional Google/Bing token names.
- tests/seo-*.cjs; docs/seo-audit.md; docs/seo-evidence/*.json: reproducible checks, findings and evidence.

## Google Search Console / Bing owner steps

1. Prefer a Search Console Domain property for lizkamaruddinassociates.com and verify using the DNS TXT record Google supplies. DNS method requires no website token.
2. Alternatively create a URL-prefix property for https://www.lizkamaruddinassociates.com/ and select HTML tag. Put ONLY its content value into Vercel Production GOOGLE_SITE_VERIFICATION, not the full tag. Redeploy, confirm the tag in View Source, then click Verify.
3. In Bing Webmaster Tools, import the verified Google property or use its HTML meta method. Set ONLY the msvalidate.01 content value as BING_SITE_VERIFICATION, then redeploy and verify.
4. After deployment submit https://www.lizkamaruddinassociates.com/sitemap.xml. Inspect /, /team, /comms-academy and /courses with Live URL Inspection; verify user-declared canonical and rendered HTML. Request indexing for those pages only. Do not request indexing for RSVP or API/download routes.
5. Check Page indexing, selected canonicals and CWV reports over subsequent weeks. Re-crawling and field data take time; no immediate ranking improvement is guaranteed.
6. Run Google's Rich Results Test and Schema Markup Validator on the deployed HTML. Local type/property/JSON tests are not a substitute for Google's eligibility checks.

Official references: https://support.google.com/webmasters/answer/9008080 and
https://www2.bing.com/webmasters/help/add-and-verify-site-12184f8b .

## Deployment and rollback

At audit completion, changes were local only. The owner subsequently authorised
commit and deployment; verify the resulting production deployment before treating
the local results as live-site results.

1. Review the diff in deploy-react; do not commit .env.local or other credentials. Preserve the existing Google Apps Script environment variables unchanged.
2. Optional verification values above can be added before building. Because metadata is static, later token changes require a fresh build/deployment.
3. Commit the reviewed technical SEO files and push main only after approval. Check Vercel Ready and run live metadata/status tests, visual checks and one clearly marked owner-approved form test.
4. Verify public fonts and /_next/image responses, same-domain canonicals, /robots.txt, /sitemap.xml, old redirects, real 404s and preserved /rsvp noindex. Refresh social card caches if required.
5. Rollback: restore/promote the previously working Vercel deployment for commit 6589a5d. Once the SEO commit exists, git revert that commit and push the revert to restore source without rewriting shared history. Do not git reset --hard. Existing form env vars/Google Sheet data are unaffected.

## Reproducing checks

Run npm run build, npm run lint and npx tsc --noEmit --incremental false from deploy-react.
Run npm run start -- --port 3061 there for the production preview.
The browser audit scripts use the bundled Playwright path on this machine; another machine
can set PLAYWRIGHT_PATH to its installed Playwright module. axe-core is already available
in this workspace. No new npm packages were installed.

From the project root: node tests/seo-audit.cjs http://localhost:3061 work/seo/after.json;
node tests/seo-validate.cjs; node tests/seo-regression.cjs; node tests/seo-assets.cjs;
node tests/seo-accessibility.cjs; node tests/seo-schema.cjs; node tests/academy-rsvp.cjs.
Restore evidence baseline.json to work/seo if rerunning the comparison on another machine.
seo-live.cjs is a read-only production snapshot; rerunning it overwrites its local snapshot,
not any website content. All success form tests use mocked browser responses.
