# Client Inquiry Dashboard

A small, accessible dashboard for tracking client inquiries from first contact to conversion. It is an educational project built with Next.js, React, TypeScript and Tailwind CSS, and it runs entirely in the browser: no backend, account or API key is needed.

All names, companies and email addresses in the sample data are fictional.

## Features

- **Summary cards** with total, new, in-progress and converted counts.
- **Search** by client name, company or service, combined with a **status filter**.
- **Add inquiries** through a native modal dialog with field-level validation.
- **Update status** directly in the table: New, In progress, Converted or Closed.
- **Local persistence** in `localStorage`, with sample data on the first visit.
- **Data-loss protection**: unreadable or invalid saved data is backed up before it is overwritten, and storage failures are shown to the user.
- **Accessibility**: labelled controls, managed focus, screen-reader announcements and tested contrast for control borders.
- **Responsive layout** with light and dark themes that follow the operating system.

## Technology stack

| Area | Tool |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19 |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS 4 |
| Package manager and test runner | Bun |
| Linting | ESLint with `eslint-config-next` |

## Getting started

### Prerequisites

- [Bun](https://bun.sh) 1.3.5 (the version pinned in `package.json`)
- [Node.js](https://nodejs.org) 20.9 or later (required by Next.js)

### Setup

From the project directory:

```bash
bun install --frozen-lockfile
bun run dev
```

Open [http://localhost:3000](http://localhost:3000). No environment variables are required.

### Production build

```bash
bun run build
bun run start
```

The build downloads the Geist fonts from Google Fonts, so it needs network access.

## Testing and checks

```bash
bun run test                              # unit tests
bun run lint                              # ESLint
bunx next typegen && bunx tsc --noEmit    # TypeScript
bun run build                             # production build
```

`next typegen` generates the route types that `tsc` needs on a fresh clone.

The unit tests cover filtering, statistics, validation, status changes, storage and backup behaviour, and control border contrast.

## Project structure

```text
app/              Root layout, page and design tokens (globals.css)
components/       Dashboard, summary cards, toolbar, table and form
lib/inquiries/    Types, sample data, business logic, storage hook and tests
```

## Resetting the data

Run this in the browser console, then reload the page. It permanently deletes the inquiries saved in that browser:

```js
localStorage.removeItem("cz.inquiries.v1");
```

Any backups are kept under keys that start with `cz.inquiries.v1.backup`.

## Known limitations

- Data is stored unencrypted in one browser. It does not sync between devices or users, and clearing site data removes it. Do not enter real client information.
- There is no authentication, server or database.
- Inquiries cannot be edited or deleted; only their status can change.
- Changes made in two open tabs are not merged. The last tab to save overwrites the other.
- Invalid records and backups can only be recovered manually through the browser's developer tools.
- The table has no pagination or sorting controls. Inquiries are always listed newest first.
- Tests cover the logic in `lib/inquiries` and colour contrast. There are no component or end-to-end tests.

## Known dependency advisories

As of 2026-12-31, `bun audit` reports three moderate entries, covering two advisories, in development dependencies. `bun audit --prod` reports none.

| Advisory | Packages | Issue |
| --- | --- | --- |
| [GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr) | `minimatch` | CPU denial of service |
| [GHSA-69rp-mmxg-f33g](https://github.com/advisories/GHSA-69rp-mmxg-f33g) | `minimatch`, `@isaacs/nonrecursive-glob-match` | Excessive memory use |

Both packages are installed through ESLint and `eslint-config-next`. Run `bun audit` for the current status.

## Development prompts

This project was built with Claude Code. [PROMPTS.md](PROMPTS.md) contains the recovered prompts from its development, organised by phase, and notes which ones are missing.

## License

Released under the [MIT License](LICENSE). Copyright © 2026 Cozmiq LLC.
