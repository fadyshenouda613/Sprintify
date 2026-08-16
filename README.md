<div align="center">
  <img src="./public/logo.png" width="96" height="96" alt="Sprintify logo">
  <h1>Sprintify - Project Management</h1>
  <p>
    A project management single-page app — workspaces, projects, a kanban board,
    a calendar and analytics — built with React 19, TypeScript and Tailwind CSS v4.
  </p>
</div>

---

## What this is

Sprintify is a **front-end-only** application. There is no server, no database
and no environment variables: the whole workspace tree is bundled as fixture
data in `src/assets/assets.ts`, and everything you change in the UI is written
to `localStorage`.

That makes it a complete, browsable product demo out of the box — and a
realistic front-end codebase to work on — but it is **not** multi-user and
nothing you create is shared with anyone else. Clearing site data resets the app
to the fixtures.

The bundled dataset is one fictional company, Northwind Digital:

|            |     |
| ---------- | --- |
| Workspaces | 3   |
| People     | 14  |
| Projects   | 12  |
| Tasks      | 76  |

Its shape mirrors `src/assets/schema.prisma`, which is the schema a real backend
would implement. The relations are embedded (`workspace.owner`, `task.assignee`,
`member.user`) because the components read them directly.

## Features

- **Workspaces** — switch between them from the sidebar, or create your own. Your
  selection survives a reload.
- **Projects** — create, edit and configure projects; status, priority, due date,
  description and per-project members.
- **Tasks** — create, assign, prioritise, filter, bulk-select and delete. Task
  detail pages carry comments (see the caveat below).
- **Kanban board** — drag tasks between To Do / In Progress / Done, with a
  keyboard-accessible "Move to" control on every card for anyone not using a
  mouse.
- **Calendar** — tasks laid out on the month they are due, with overdue and
  upcoming panels alongside.
- **Analytics** — per-project progress, completion rate, task breakdowns and team
  size, charted with Recharts.
- **Global search** — workspace-wide across projects, tasks and people. Press
  <kbd>/</kbd> from anywhere.
- **Light and dark themes** — built on a semantic design-token layer, persisted,
  and applied before first paint so dark mode does not flash white on reload.

## Tech stack

| Layer         | Choice                                 |
| ------------- | -------------------------------------- |
| Framework     | React 19 + TypeScript                  |
| Build         | Vite 7                                 |
| Styling       | Tailwind CSS v4 (`@tailwindcss/vite`)  |
| State         | Redux Toolkit + React Redux            |
| Routing       | React Router 7                         |
| Charts        | Recharts                               |
| Icons         | Lucide React                           |
| Notifications | react-hot-toast                        |
| Dates         | date-fns                               |
| Tests         | Vitest + React Testing Library + jsdom |

## Getting started

Requires Node 20.19+ or 22.12+ (Vite 7's baseline).

```bash
npm install
npm run dev
```

Open <http://localhost:5173>. There is nothing else to configure.

### Scripts

| Command              | What it does                                        |
| -------------------- | --------------------------------------------------- |
| `npm run dev`        | Start the dev server                                |
| `npm run build`      | Typecheck, then build for production into `dist/`   |
| `npm run preview`    | Serve the production build locally                  |
| `npm run lint`       | ESLint — the tree is warning-free, keep it that way |
| `npm run typecheck`  | `tsc --noEmit`                                      |
| `npm run test`       | Run the Vitest suite once (89 tests across 8 files) |
| `npm run test:watch` | Vitest in watch mode                                |
| `npm run coverage`   | Run the suite with a V8 coverage report             |

## Project structure

```
public/           favicon.ico, logo.png, apple-touch-icon.png
src/
  app/            Store, typed hooks, listener middleware (side effects)
  domain/         Types, constants, style tokens, pure helpers  ← framework-free
  features/       Redux slices + selectors, one folder per feature
    theme/        Light/dark
    workspace/    The whole data tree
  components/
    ui/           Shared presentational primitives (Dialog, StatCard, Badge, …)
  pages/          Route components
  hooks/          Shared React hooks
  lib/            Browser integrations (localStorage persistence)
  assets/         Fixture data, schema.prisma, logo
```

### Routes

| Path                                | Screen                                                             |
| ----------------------------------- | ------------------------------------------------------------------ |
| `/`                                 | Dashboard                                                          |
| `/projects`                         | Project list                                                       |
| `/team`                             | Workspace members                                                  |
| `/projectsDetail?id=…&tab=…`        | Project detail — tabs: tasks, board, calendar, analytics, settings |
| `/taskDetails?projectId=…&taskId=…` | Task detail                                                        |

Everything except the dashboard is lazy-loaded, which keeps Recharts — by far the
heaviest dependency — out of the entry chunk.

### Architecture notes

- **The domain layer is framework-free.** `src/domain/` has no React and no
  Redux, which is why it is the layer that carries the unit tests.
- **Reducers stay pure.** `localStorage` writes and DOM mutations live in
  `src/app/listeners.ts`, not inside a slice. Every mutating action must appear
  in that file's `isAnyOf(...)` matcher — an action missing from it appears to
  work and then vanishes on reload.
- **Derive, don't mirror.** Values are computed during render with `useMemo` or a
  selector. Copying props or store data into `useState` via `useEffect` is the
  pattern this codebase was deliberately refactored away from.
- **Colours resolve through semantic CSS custom properties** declared once in
  `src/index.css` and exposed to Tailwind with `@theme inline`, so `bg-surface`,
  `text-fg-muted`, `border-line` and `shadow-card` are correct in both themes and
  screens need no `dark:` variants. Status, priority and type colours are
  expressed as _tones_ in `src/domain/styles.ts` and rendered by `ui/Badge` —
  components should not introduce their own colour maps, and `<option>` lists
  belong in `src/domain/constants.ts`.
