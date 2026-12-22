<p align="center">
  <img src="./source/public/assets/images/nature-wheat-field.jpg" alt="Dr. Kait Whitcomb, LLC Banner" width="100%" />
</p>

<p align="center">
  <img src="./source/public/assets/icons/logo.png" alt="Dr. Kait Whitcomb, LLC Logo" width="220" />
</p>

# Dr. Kait Whitcomb, LLC

**Static-first clinical practice website and secured content gateway, crafted by [Desirable Solutions](https://desirable.solutions).**

Built for calm speed, enduring maintainability, and zero-trust separation between the public web experience and administrative publishing.

---

## Architecture Overview

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **Public Site** (`source/`) | Astro 7 · React 19 · Tailwind CSS v4 | 100% static HTML/CSS/JS output (`output: "static"`), fast transitions, zero exposed server secrets |
| **Admin Gateway** (`/admin`) | Clerk Auth · Theme-Aware Layout | Live gateway health status, Google OAuth & credential sign-in, short-lived JWT bearer sessions |
| **CMS & Cases Backend** | [cases.desirable.solutions](https://cases.desirable.solutions) | Server-verified Clerk token validation, Git-backed content commits, client case records |
| **Configuration** (`code/confs/`) | EDN + Zod Schemas | Strongly validated site metadata, navigation, themes, header, and footer definitions |
| **Specifications** (`spec/`) | LOVE Metalanguage (`.love`) | Executable contracts, module topology, and view specs verified via `love check` |
| **Jobs** (`jobs/`) | LOVE Metalanguage (`.love`) | Tracked implementation jobs and verification history |

```text
.
├── jobs/                  # LOVE job logs (jobs.love)
├── spec/                  # LOVE specs (layouts, routes, screens)
└── source/
    ├── astro.config.mjs   # Static Astro build, EDN plugin, sitemap & icons
    ├── code/              # All internal imports use @/ alias against code/
    │   ├── admin/         # Admin route config & gateway resolver
    │   ├── components/    # Lowercase modules: admin, image, link, masonry, svg/*
    │   ├── confs/         # EDN configuration groups
    │   ├── content/       # Structured content & cms-bundle.json
    │   ├── includes/      # Lowercase modules: footer, head, header, navigator
    │   ├── layouts/       # Base, Page, Application, and Admin layouts
    │   ├── pages/         # Public routes + /admin & /admin/signin
    │   ├── plugins/       # Vite EDN plugin & CMS bridge
    │   ├── schemas/       # Zod validation schemas
    │   └── styles/        # Typography & theme tokens
    ├── public/            # Favicons, fonts, icons, imagery
    └── tests/             # Bun test suite
```

## Recent Architecture Updates

- **Mobile Header Containment:** Constrained `HeaderFavicon.astro` (`h-28 sm:h-32 lg:h-36 px-4 py-2 overflow-hidden max-w-full`), forwarded `className` and anchor props in `Link.tsx`, added `overflow-hidden shrink-0 max-w-full` and `bg-white/80 dark:bg-[#252525]/80` on `HeaderContainer.astro`, and switched `BaseLayout.astro` `<body>` to `overflow-x-clip` so `position: sticky` behaves reliably on mobile.
- **Lowercase Module Folders:** Renamed all 13 uppercase directories under `source/code/` (`components/admin|image|link|masonry|svg/{arrowsvg,brandingsvg,faxsvg,phonesvg}` and `includes/footer|head|header|navigator`).
- **`@/` Alias Strategy:** Standardized all internal imports across `source/code/`, `source/tests/`, and `source/scripts/` to lowercase `@/` paths resolving against `source/code/`. (Only the two `../../../package.json` imports referencing `source/package.json` remain relative.)

## Security Model

- **No demo credentials:** Administrative routes require real Clerk authentication (`PUBLIC_CLERK_PUBLISHABLE_KEY`).
- **Session-timed publishing:** Content updates send short-lived Clerk session JWTs over HTTPS to `cases.desirable.solutions/api/cms/publish`, where tenant identity is verified server-side.
- **Static public surface:** All private keys (`CLERK_SECRET_KEY`, `GITHUB_TOKEN`, database credentials) live strictly on the Cases gateway server and never enter client bundles.

## Environment Variables

Configure these in your deployment platform for the public site (`source/`):

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `PUBLIC_PAGEEL_CMS_URL` | Optional | CMS gateway base URL (defaults to `https://cases.desirable.solutions`) |
| `PUBLIC_CLERK_PUBLISHABLE_KEY` | For inline `/admin` auth | Clerk publishable key enabling OAuth & credential sign-in directly on `/admin` |

## Local Development & Verification

```bash
# Install & run local dev server
cd source && bun install && bun run dev

# Build static production output
cd source && bun run build

# Run unit tests
cd source && bun test

# Validate LOVE specifications
love check jobs/jobs.love
love check spec/screens/screens.love
love check spec/layouts/layouts.love
love check spec/routes/routes.love
```

---

<p align="center">
  © 2026 <strong>Desirable Solutions</strong> · Crafted for <strong>Dr. Kait Whitcomb, LLC</strong><br />
  <a href="https://desirable.solutions">desirable.solutions</a> · <a href="https://cases.desirable.solutions">cases.desirable.solutions</a>
</p>
