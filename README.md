# Water Town Swim School — website

Next.js 16 + Payload CMS 3 + Postgres. Replaces the Wix site at watertownswim.in.

- **National site**: `/`, `/about-us`, `/programs`, … (pages of the national location)
- **Franchise sites**: `/bangalore`, `/bangalore/programs`, … (pages of that location)
- **Blog**: `/post/<slug>` (same URLs as Wix)
- **CMS**: `/admin`

See [docs/site-audit.md](docs/site-audit.md) for the current Wix site inventory.

## Requirements

- Node 24 (`nvm use`), pnpm 11 (`corepack enable pnpm`)
- Postgres 15+

## Setup

```bash
cp .env.example .env          # then fill in DATABASE_URL and PAYLOAD_SECRET (openssl rand -hex 32)
createdb watertown_dev
pnpm install
pnpm dev                      # http://localhost:3000/admin — the first account becomes super-admin
```

## Scripts

| Command                                | What it does                                                 |
| -------------------------------------- | ------------------------------------------------------------ |
| `pnpm dev`                             | Dev server                                                   |
| `pnpm check`                           | Lint (zero warnings), type check, formatting                 |
| `pnpm test:int`                        | Unit + integration tests (needs the database)                |
| `pnpm test:e2e`                        | Browser tests (starts the dev server)                        |
| `pnpm build`                           | Production build                                             |
| `pnpm generate:types`                  | Regenerate `src/payload-types.ts` after changing collections |
| `pnpm migrate:create` / `pnpm migrate` | Database migrations (required for production)                |

CI runs all of the above plus a dependency audit on every pull request.

## How content is organised

- **Locations** are tenants. Exactly one is the national site. Franchise users only see their own
  location's pages (multi-tenant plugin).
- **Roles**: `super-admin` (head office), `franchise-admin`, `editor`. Only super-admins create users
  or change roles.
- **Pages** have a computed `path` from location + slug; `home` is the location's landing page.
- Publishing refreshes only the changed page (on-demand revalidation); everything else is static.

## Security notes

- Never commit `.env`. Production secrets live in the hosting provider.
- Admin logins lock for 15 minutes after 5 failed attempts; sessions last 8 hours.
- Security headers are set in `next.config.ts`. A Content-Security-Policy will be added when the
  third-party scripts are final.
- Schema changes in production go through migrations (`push` is disabled when `NODE_ENV=production`).
- Patched versions of vulnerable sub-dependencies are pinned in `pnpm-workspace.yaml` → `overrides`.
