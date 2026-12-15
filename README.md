# Dr. Kait Whitcomb — Website & Self-Hosted Pageel CMS

Static-first Astro 7 website (`source/`) paired with a self-hosted, serverless Pageel CMS (`admin/`) that commits content, media, and EDN configuration directly to GitHub.

## Topology

```text
├── source/                  # Pure static Astro 7 site (output: "static")
│   ├── astro.config.mjs     # srcDir: "./code", EDN plugin, @pageel/cms bridge
│   ├── code/
│   │   ├── admin/           # Admin CMS manifest & URL resolver
│   │   ├── confs/           # EDN setting groups (admin, footer, header, images, metadata, navigator, themes)
│   │   ├── content/         # Pages (.json) & resources (.mdoc)
│   │   ├── includes/        # Header, Footer, Head, Navigator
│   │   ├── layouts/         # Base, Page, Application, Admin layouts
│   │   ├── pages/           # Static routes ([...page].astro, /admin, /cms, /api/*.json)
│   │   ├── plugins/         # Vite EDN plugin & Pageel CMS integration
│   │   ├── routes/          # Static path helpers
│   │   ├── schemas/         # Zod schemas & GUI field descriptors for confs/*.edn
│   │   ├── types/           # Atomic TypeScript models
│   │   └── ui/              # Atomic UI exports (atoms, molecules, organisms)
│   ├── public/              # Static assets (fonts, favicons, images)
│   └── tests/               # Bun unit tests (EDN + schema validation)
├── admin/                   # Self-hosted Pageel CMS (Astro SSR + Vercel adapter)
├── jobs/                    # LOVE metalanguage job definitions
└── .pageelrc.json           # Repo-root Pageel CMS collection & media mapping
```

## Local Development

```bash
# 1. Static website (http://localhost:4321)
cd source && bun install && bun run dev

# 2. Run unit tests
cd source && bun test

# 3. Self-hosted Admin CMS (copy admin/.env.example -> admin/.env first)
cd admin && bun install && bun run dev
```

## Security & Open Source

- All secrets (`CMS_PASS_HASH`, `CMS_SECRET`, `GITHUB_TOKEN`, `GOOGLE_DRIVE_API_KEY`) live strictly in server-side environment variables (`.env` is gitignored).
- `source/` builds to 100% static HTML/JS/CSS (`output: "static"`) with no server secrets or internal admin paths exposed in `/api/configs.json`.
- `admin/` proxies all GitHub reads/writes and Google Drive media imports server-side behind HMAC-SHA256 `HttpOnly` session cookies.

## Vercel Deployment (2 Projects)

1. **Public Website (`drkaitwhitcomb.com`)**
   - **Root Directory:** `source`
   - **Build Command:** `bun run build`
   - **Output Directory:** `dist`
   - **Optional Env:** `PUBLIC_PAGEEL_CMS_URL` (defaults to `https://drkaitwhitcomb-admin.vercel.app`)

2. **Self-Hosted Admin CMS (`drkaitwhitcomb-admin.vercel.app`)**
   - **Root Directory:** `admin`
   - **Required Env Vars:** `CMS_USER`, `CMS_PASS_HASH`, `CMS_SECRET`, `CMS_REPO`, `CMS_SERVICE=github`, `GITHUB_TOKEN` (fine-grained PAT scoped to this repo)
   - **Optional Env Vars:** `GOOGLE_DRIVE_API_KEY` (enables browsing shared Google Drive folders in Media)
