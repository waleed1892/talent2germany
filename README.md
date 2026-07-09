# Technician Work Orders

A small but production-minded Next.js App Router application for managing work orders. Built for a full-stack developer technical assessment.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 + shadcn/ui components
- **Form:** React Hook Form + Zod validation
- **Server State:** TanStack Query (React Query)
- **Data Persistence:** File-based JSON (`data/work-orders.json`)
- **Testing:** Vitest + Testing Library

## Setup

```bash
pnpm install
pnpm seed    # Populate with 6 sample work orders
pnpm dev     # http://localhost:3000
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Production build |
| `pnpm seed` | Seed sample work orders |
| `pnpm test` | Run unit/component tests |
| `pnpm test:watch` | Run tests in watch mode |

## Features

- **Dashboard layout** with collapsible sidebar (shadcn/ui dashboard-01 block)
- **Data table** listing work orders with title, priority, status, and last-updated time
- **Inline create** via dialog modal (no page navigation)
- **Inline edit** via dialog modal (with status field for full control)
- **Delete** with confirmation dialog (AlertDialog)
- **Detail view** with full content (separate page)
- **Filter** by status or text search by title
- Server-side validation (Zod) with field-level error feedback
- Client-side validation via Zod + React Hook Form
- TanStack Query for server state management
- Responsive UI with shadcn/ui components (Tailwind CSS v4)

## Architecture

### Server/Client Boundaries

- **Server Components:** Page shells, detail view — data fetching via Route Handlers
- **Client Components:** Forms, dialogs, data table, filter controls, sidebar — only where interactivity is needed
- **Route Handlers:** `app/api/work-orders/route.ts` (GET, POST) and `app/api/work-orders/[id]/route.ts` (GET, PUT, DELETE)

### Data Flow

```
Page → WorkOrderDataTable (Client) → TanStack Query → fetch() → Route Handler → lib/db → data/work-orders.json
```

### Cache Strategy

Route handlers use `export const dynamic = "force-dynamic"` to always read fresh data from the JSON file. Since the data layer reads/writes directly to disk, caching is intentionally disabled to avoid stale reads. TanStack Query provides client-side caching with a 30s stale time for a snappy UX.

## Design Decisions

- **Create/Edit via dialogs** — inline modals keep the user on the list view, reducing context switching
- **Data table** — provides a compact, scanable view of work orders with sortable columns
- **Sidebar navigation** — dashboard pattern with collapsible sidebar for easy access
- **Search + Filter** — both status filter and text search by title implemented; the search filters on every keystroke via URL search params

## Timebox Decisions (4-8 hours)

- **No database** — file-based JSON keeps setup zero and scope tight
- **No auth** — not required per spec
- **No uploads/images** — out of scope
- **Minimal i18n** — not included to stay within timebox
- **No Playwright E2E** — unit/component tests only to save time
- **shadcn/ui** with Base UI primitives for accessibility out of the box
- **dashboard-01 block** from shadcn for the dashboard layout

## Project Structure

```
├── app/
│   ├── api/work-orders/          # Route handlers
│   ├── work-orders/[id]/         # Detail + edit pages (kept for direct access)
│   ├── globals.css               # Tailwind + shadcn theme
│   ├── layout.tsx                # Root layout with dashboard shell
│   ├── not-found.tsx             # 404 page
│   └── page.tsx                  # Main dashboard page
├── components/
│   ├── ui/                       # shadcn/ui components
│   ├── app-sidebar.tsx           # Dashboard sidebar
│   ├── site-header.tsx           # Dashboard header
│   ├── providers.tsx             # TanStack Query provider
│   ├── create-work-order-dialog.tsx  # Create form dialog
│   ├── edit-work-order-dialog.tsx    # Edit form dialog
│   ├── work-order-data-table.tsx     # Data table with filters
│   └── work-order-form.tsx       # Form component (shared)
├── hooks/
│   └── use-work-orders.ts        # TanStack Query hooks
├── lib/
│   ├── api.ts                    # API client (fetch wrappers)
│   ├── db.ts                     # File-based JSON persistence
│   ├── types.ts                  # TypeScript types
│   ├── utils.ts                  # cn() utility
│   └── validations.ts            # Zod schemas
├── scripts/
│   └── seed.ts                   # Seed script
├── tests/
│   ├── db.test.ts                # Data module tests
│   └── validations.test.ts       # Schema validation tests
└── data/
    └── work-orders.json           # Data store
```
