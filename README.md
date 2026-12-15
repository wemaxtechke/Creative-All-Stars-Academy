# Creative All Stars Academy website

Production-oriented school website and content administration workspace for Creative All Stars Academy, Nakuru. This is a public-facing website CMS, not a student information or school-management system.

## Architecture

- Next.js App Router, React and TypeScript
- OpenNext deployed as a Cloudflare Worker
- Cloudflare D1 for public content, enquiries, job applications and audit records
- Cloudflare R2 for website images, public PDFs and private candidate CVs
- Cloudflare Access for `/admin/dashboard/*` and all administrator APIs
- Cloudflare Turnstile on public contact, admission and career forms
- Retrieval-grounded OpenAI assistant with D1 abuse controls and a consent-based admissions handoff

Public CMS content is loaded during the server render so page HTML, metadata and the sitemap use the same current D1 records. Candidate documents use private R2 keys and are only streamed through an authenticated administrator route.

## Local development

Requires Node.js 22.13 or newer.

```powershell
npm install
Copy-Item .dev.vars.example .dev.vars
npm run dev
```

The regular Next.js development server uses safe fallback content when Cloudflare bindings are unavailable. To test D1, R2 and the Worker runtime locally:

```powershell
npm run preview
```

Apply local database migrations before testing forms or the admin workspace:

```powershell
npx wrangler d1 migrations apply creative-all-stars-cms --local
```

Local administrator bypass is permitted only outside production and only for the email in `LOCAL_ADMIN_EMAIL`.

## Required configuration

Copy `.dev.vars.example` for local work. Never commit `.dev.vars` or production secrets.

- `ADMIN_EMAILS`: comma-separated allowlist of administrator email addresses
- `LOCAL_ADMIN_EMAIL`: local-only administrator identity
- `ACCESS_TEAM_DOMAIN`: Cloudflare Access team URL
- `ACCESS_AUD`: Access application audience tag
- `CLOUDFLARE_ZONE_ID`: non-secret zone identifier used by the administrator analytics page
- `CLOUDFLARE_ANALYTICS_TOKEN`: Worker secret restricted to Analytics Read for the website zone
- `TURNSTILE_SECRET`: Turnstile secret, set with `wrangler secret put`
- `OPENAI_API_KEY`: OpenAI API key stored as a Worker secret
- `AI_RATE_LIMIT_SECRET`: independent random secret used to anonymize hourly AI usage buckets
- `RESEND_API_KEY`: Worker secret with sending access for the careers email domain
- `OPENAI_MODEL`: Responses API model ID (defaults to the configured `gpt-5.6-luna` value)
- `AI_CHAT_HOURLY_LIMIT`: per-visitor hourly chat limit (defaults to `20`)
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`: public Turnstile widget key
- `NEXT_PUBLIC_SITE_URL`: canonical website origin

`NEXT_PUBLIC_*` values are embedded by Next.js at build time. Supply them to the CI/build environment as well as the Worker configuration.

## Cloudflare setup

The Wrangler configuration declares separate production and staging D1/R2 resources. Resource IDs are intentionally omitted so Wrangler can provision or resolve them for each account/environment.

The production Worker is configured for `creativeallstarsacademy.sc.ke`, and the staging Worker is configured for `staging.creativeallstarsacademy.sc.ke`. Both are Wrangler-managed Custom Domains, so deployment creates their DNS records and certificates after the `creativeallstarsacademy.sc.ke` zone is active in Cloudflare.

1. Activate `creativeallstarsacademy.sc.ke` in Cloudflare by installing the assigned Cloudflare nameservers at the registrar.
2. Add `creativeallstarsacademy.sc.ke` and `staging.creativeallstarsacademy.sc.ke` to the Turnstile widget's allowed hostnames.
3. Configure a Cloudflare Access self-hosted application protecting `/admin/dashboard/*` and `/api/admin/*`.
4. Set the Access domain, audience and administrator allowlist.
5. Set the Turnstile secret for each environment.
6. Apply D1 migrations remotely.
7. Build and deploy.

```powershell
npx wrangler secret put TURNSTILE_SECRET
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put AI_RATE_LIMIT_SECRET
npx wrangler d1 migrations apply creative-all-stars-cms --remote
npm run deploy
```

Refresh the AI snapshot after public page content or sitemap routes change:

```powershell
npm run knowledge:build
```

Published D1 blog posts are retrieved at request time and do not require a snapshot rebuild. Chat transcripts are not stored. Admission contact details are collected only through the separate consent form and saved into the existing protected admissions inbox.

For staging, add `--env staging` to Wrangler commands and supply the staging public URL and Turnstile key during the build.

### Careers email with Resend

Verify `careers.creativeallstarsacademy.sc.ke` in Resend using the DNS records Resend gives you. Create a sending-access API key scoped to that domain and set it in the production Worker. [Resend domain setup](https://resend.com/docs/dashboard/domains/introduction)

```powershell
npx wrangler secret put RESEND_API_KEY
```

After the form saves the application in the dashboard, the Worker sends the details and attached PDF CV from `applications@careers.creativeallstarsacademy.sc.ke` to `creativeallstarsacademy@gmail.com`. Leave `RESEND_API_KEY` blank in environments where email delivery should be disabled.

## Quality checks

```powershell
npm run check
```

This runs linting, TypeScript checks, architecture tests and the portable Next.js production build. Use `npm run cf:typegen` after changing Wrangler bindings.

Run the final Cloudflare Worker packaging step in Linux, CI or WSL because OpenNext requires filesystem symlinks that standard Windows sessions may reject:

```powershell
npm run check:cloudflare
```

## Operational boundaries

Administrator-to-public content connections are documented in [docs/cms-controls.md](docs/cms-controls.md). The background hero carousel uses every published CMS slide and its own image, headings, description and button; the homepage event announcement follows the event’s popup setting. Preserve these connections when styling the public pages.

The public learning directory has five stages defined in `lib/learning-stages.ts`: Playgroup, Pre-primary, Lower Primary, Upper Primary and Junior School. The ten individual class records stay in the CMS for teacher assignments and class-specific learning content. Old class URLs permanently redirect to the appropriate stage and class anchor. Class enquiry links preselect the exact grade.

Fee structures are shared directly with families. Do not publish fee documents or payment instructions in public downloads. The default telephone is the director-confirmed `+254114813030`; public contact links, the motto and search contact data read the current CMS settings. Generic social platform homepages are hidden until real school profile URLs are supplied.

Large JPEG, PNG and WebP images are reduced to a maximum dimension of 1920px and compressed to WebP before new administrator uploads, when the browser supports it and the result is smaller. Existing media is preserved. Public photographs continue to come from the CMS; the homepage does not present external stock gallery records as school photographs.

For a knowledge snapshot of a local preview, set `KNOWLEDGE_FETCH_ORIGIN` to its local origin before `npm run knowledge:build`. Source URLs in the generated file remain canonical production URLs. Regenerate this snapshot after changes to public pages or routes.

The dashboard manages website stories, events, staff profiles, website visuals, downloads, vacancies and incoming enquiries. It deliberately does not manage learners, attendance, grades, fees, payroll or academic records.

The Website analytics section remains safely unconfigured until both `CLOUDFLARE_ZONE_ID` and the `CLOUDFLARE_ANALYTICS_TOKEN` Worker secret are set. Analytics are queried server-side and the token is never sent to the browser.
