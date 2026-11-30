# GreyBody Games website

One Next.js and Fumadocs app serves all four surfaces in development. Each surface has its own static export.

| Target               | Development URL            | Export directory         | Static preview command        | Static preview path |
| -------------------- | -------------------------- | ------------------------ | ----------------------------- | ------------------- |
| `greybodygames`      | `localhost:3000/`          | `out/greybodygames`      | `npm run start:greybodygames` | `/`                 |
| `greybodygames-blog` | `localhost:3000/blog`      | `out/greybodygames-blog` | `npm run start:blog`          | `/blog`             |
| `andromeda`          | `localhost:3000/andromeda` | `out/andromeda`          | `npm run start:andromeda`     | `/`                 |
| `andromeda-docs`     | `localhost:3000/docs`      | `out/andromeda-docs`     | `npm run start:docs`          | `/docs`             |

## Develop

```sh
npm ci
npm run dev
```

The blog and docs read starter MDX from `content/blog` and `content/docs`. Their layouts, pages, and Fumadocs loaders live in `app/blog`, `app/docs`, and `lib`. The landing pages live in `app/(home)`.

The landing pages link to the local routes in development. The Andromeda export uses the same-origin `/docs/.access-check` response to show its documentation link.

## Export

Run `npm run types:check` to check the shared app. Set `SITE_TARGET` to a target from the table, then run `npm run build`. With no target set, the build exports GreyBody Games.

```powershell
$env:SITE_TARGET = 'andromeda-docs'
npm run build
npm run start:docs
```

```sh
SITE_TARGET=andromeda-docs npm run build
npm run start:docs
```

Build one target at a time. Use the URL printed by `serve` with the static preview path from the table.

The entry files in `app/(export)` let Next.js select the target's routes and reuse the pages from development. The blog and docs export under `blog/` and `docs/` inside their respective output directories. `serve.json` handles the `/blog.txt` and `/docs.txt` navigation payloads for local previews.

The docs export is a separate deployment artifact. In production, Traefik and OAuth2 Proxy protect `/docs`, its descendants, and `/docs.txt`.
