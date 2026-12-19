# MeCard

MeCard is a static contact card with offline support powered by Offline Shell.

## Build

Use Node.js 22.12 or newer and pnpm. Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm build
```

The build writes the deployable site, including its generated service worker, to `dist/`. Serve that directory over HTTPS or localhost to enable offline support. To update the published site, sync the contents of `dist/` into `docs/`.

## Development and tests

Run `pnpm dev` for local development or `pnpm dev:host` to allow access from other devices on your network. The Vite development server runs without offline registration.

```sh
pnpm exec playwright install webkit
pnpm test
```

The test command builds the production site and runs the WebKit suite.
