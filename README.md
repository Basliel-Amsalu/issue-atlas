# Issue Atlas

A full-stack issue workspace with a light, cobalt-accented interface, a real SQLite-backed API, browser-specific demo workspaces, version-safe edits, and recoverable archiving.

[Live demo](https://issue-atlas.issue-atlas.workers.dev/)

## Local setup

Requires Node.js 22.13 or later. The local app has no runtime packages to install.

```sh
npm start
```

Open http://127.0.0.1:4175. The local SQLite database is stored in ignored `.data/`. Run the API integration tests with `npm test`.

## Features

- Create and edit issues with title, description, status, priority and assignee.
- Move work between Backlog, In progress and Done using keyboard-operable controls.
- Search the board and filter priorities.
- Archive issues and restore them through the Archived view.
- Persist data server-side, scoped to an opaque HttpOnly cookie.
- Detect stale versions before accepting an edit.
- Automatically expire demo workspaces after seven days; cap each workspace at 200 issues.

## Architecture

`src/worker.js` routes requests to small validation, workspace and issue modules. SQL is parameterized, and updates include both the workspace identifier and current version. An opaque workspace cookie is a demo capability, not a registered user account. No workspace bearer identifier is included in issue JSON responses.

The live deployment runs on Cloudflare Workers with D1 and bundled static assets. The local development adapter runs the same queries against Node's SQLite database; the integration tests exercise the actual SQL, request validation, cookie boundaries and conflict handling. The local adapter is not a substitute for checking the hosted Worker after deployment.

The browser interface is split into API requests, board rendering and issue editing. User-entered content is inserted as text, without HTML interpretation. The interface supports visible focus styles, native dialogs, reduced motion and narrow screens. `DESIGN.md` records the visual direction.

## Deploy on Cloudflare Free

Use a Cloudflare **Workers Free** account. No paid add-ons or payment integration are needed for this demo. Its finite request/database quotas apply; stay on the Free plan.

```sh
npm install
npx wrangler login
npx wrangler d1 create issue-atlas --binding DB --update-config
npx wrangler d1 migrations apply issue-atlas --remote
npx wrangler deploy
```

The create command returns the actual D1 database ID and writes it into the binding. Never substitute a guessed identifier. If the target name already exists, inspect that resource before reusing it. Do not deploy without the correct database binding and applied migration. Verify `/api/health`, create/edit persistence and cookie isolation at the returned HTTPS URL.

The local database, credentials and account state are excluded from Git. Deployment authentication is supplied by the owner's Cloudflare account.

## Limitations and next steps

This is a portfolio demo with browser-specific workspaces, not a multi-user collaboration product. Workspaces expire after seven days. It has no accounts, email, billing or payment collection.

Extension exercises: add authenticated team membership; introduce activity history; test multi-tab conflict recovery; add status transition rules; introduce paginated queries and an explicit workspace reset flow.
