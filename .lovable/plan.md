# YourSMFood: preview-first Vercel migration assessment

## Current state confirmed
- The application is **TanStack Start + React + Vite**, built with `vite build`. Its server output is produced through Nitro, but the current Lovable Vite wrapper explicitly defaults Nitro to a **Cloudflare** target.
- The app is not purely static. `/` redirects to `/index.html`, most storefront/admin files live in `public/`, and `/api/public/uploads` is a live server route that validates an admin token and reads/writes product images.
- The repository is connected to Lovable and the configured default branch is `main` (`origin/HEAD -> origin/main`). The local checkout exposes only Lovable’s private sync remote, so the external GitHub owner/repository name cannot be verified safely from this checkout. The README’s two GitHub URLs are source/reference repositories, not proof that either is the currently connected deployment repository.
- Existing production remains `yoursmfood.store`; this assessment makes no domain, hosting, database, secret, or deployment changes.

## Build and output requirements
- Package manager: use the committed `bun.lock` with Bun, unless the Vercel project deliberately standardizes on another supported installer.
- Install: Vercel’s normal lockfile-based install.
- Build command: `bun run build` (the package script runs `vite build`).
- Framework/runtime: TanStack Start SSR and server routes through Nitro. Do **not** configure this as a static Vite export.
- Output: let the Vercel TanStack Start/Nitro integration detect the generated server output; do not guess a static `dist` directory. A migration branch must first replace or parameterize the Lovable Cloudflare-default preset with Vercel’s supported Nitro target, then confirm the actual generated `.output`/Vercel artifacts in a preview build.
- Preserve the custom `src/server.ts` entry and verify its Fetch-style handler/error normalization under Vercel Functions.

## Required environment variables by name
Configure these separately for Vercel Preview first, then Production only after acceptance:

**Required for current runtime paths**
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

**Present/configured but not proven necessary for the exercised storefront path**
- `SUPABASE_PROJECT_ID`
- `VITE_SUPABASE_PROJECT_ID`
- `LOVABLE_CRON_SECRET`
- `LOVABLE_CRON_SECRET_PREVIOUS`

No values should be committed or copied into repository files. The service-role credential is the main blocker: Lovable Cloud does not expose it for export, while the current image route requires it. A Vercel preview cannot be considered feature-complete until that route has a supported credential/access replacement or the image-upload path is migrated deliberately.

## External services and data dependencies
- **Firebase/Google:** the storefront and admin directly use Firebase Authentication and Firestore for products, categories, offers, and orders. Their browser configuration is currently embedded as publishable client configuration in the static pages.
- **Lovable Cloud storage:** new admin product photos use the private `uploads` bucket through `/api/public/uploads`; existing bundled images also remain under `public/uploads`.
- **WhatsApp:** checkout opens WhatsApp and records the order asynchronously; this behavior must remain unchanged.
- **Android app:** the existing Android WebView loads the production domain, so it remains on Lovable during preview testing and changes only when DNS is intentionally cut over.

## Compatibility risks to resolve before cutover
1. **Deployment preset:** current build tooling targets Cloudflare by default; Vercel requires a verified TanStack Start/Nitro Vercel target. TanStack Start is supported on Vercel with Nitro, but the current provider-specific wrapper cannot be assumed portable without a preview build.
2. **Private image storage:** `/api/public/uploads` needs privileged Lovable Cloud access. The required privileged credential is unavailable for export, so GET and POST image flows are blocked on Vercel until storage access is redesigned or moved.
3. **Static headers:** `public/_headers` is provider-specific and may not control Vercel responses. Equivalent cache headers for `/` and `/index.html` must be verified or represented through supported Vercel configuration.
4. **Large static payload:** `public/` is about 44 MB with roughly 398 files. It should fit typical deployment limits, but preview upload/build size and cold-start packaging must be checked.
5. **Cross-origin/provider allowlists:** Firebase authorized domains and any auth restrictions must include the Vercel preview hostname before admin sign-in can be accepted there.
6. **Environment separation:** client-prefixed variables are build-time values; server credentials are runtime-only. Preview and Production must be configured independently.
7. **Git workflow:** Vercel must connect to the actual GitHub repository’s `main` branch. The checkout confirms `main`, but not the external GitHub repository identity.

## Safe migration plan
1. **Confirm repository identity and access**
   - In GitHub/Lovable Git settings, record the actual connected owner/repository and confirm `main` is the production branch.
   - Import that repository into a new Vercel project without assigning `yoursmfood.store`.
2. **Create an isolated migration branch**
   - Make only provider-compatibility changes: Vercel Nitro target/configuration and Vercel-equivalent cache headers.
   - Preserve routes, storefront files, Firebase behavior, WhatsApp checkout, and the current production deployment.
3. **Resolve the upload-storage blocker before claiming parity**
   - Choose a supported credential/storage strategy for `/api/public/uploads` without exposing privileged keys.
   - Keep image URLs and admin behavior compatible, and verify both existing images and a new authenticated upload.
4. **Configure Vercel Preview settings**
   - Add the required variable names above in Vercel’s Preview environment only.
   - Add the generated Vercel preview hostname to the existing authentication provider’s authorized-domain list if required.
5. **Deploy and test the Vercel preview URL**
   - Verify `/`, `/index.html`, `/admin.html`, `/privacy-policy.html`, static uploads, redirects, cache behavior, and error pages.
   - Test product/category/offer reads, admin sign-in, image upload and retrieval, cart changes, and WhatsApp checkout/order persistence.
   - Test desktop, mobile web, and an Android WebView user agent without changing the Android app’s production URL.
6. **Enable Git auto-deploy only on Vercel preview first**
   - Pull requests/branches create preview deployments.
   - Merges to `main` may create Vercel production deployments, but leave the Vercel production project on its generated Vercel URL during validation.
7. **Cut over only after explicit approval**
   - Freeze a tested commit, copy verified settings into Vercel Production, attach the custom domain, then update DNS.
   - Keep the Lovable deployment and its domain configuration intact until DNS and full end-to-end checks pass; document rollback by restoring the previous DNS target.

## Acceptance gate before any domain change
- Vercel preview builds successfully as a full-stack TanStack Start app.
- Server upload GET/POST works with persistent storage.
- Existing and newly uploaded photos render.
- Firebase sign-in and all catalog/admin operations work.
- WhatsApp checkout and background order recording remain unchanged.
- Mobile/Android-WebView and desktop layouts match current production.
- No secrets appear in source, build logs, or browser bundles.
