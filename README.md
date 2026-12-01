# GreyBody Games website

One Next.js and Fumadocs app serves four targets. Each target has its own dev preview and static export.

| Target               | Path    | Export directory         | Static preview command        |
| -------------------- | ------- | ------------------------ | ----------------------------- |
| `greybodygames`      | `/`     | `out/greybodygames`      | `npm run start:greybodygames` |
| `greybodygames-blog` | `/blog` | `out/greybodygames-blog` | `npm run start:blog`          |
| `andromeda`          | `/`     | `out/andromeda`          | `npm run start:andromeda`     |
| `andromeda-docs`     | `/docs` | `out/andromeda-docs`     | `npm run start:docs`          |

## Develop

```powershell
npm ci
$env:SITE_TARGET = 'greybodygames'
npm run dev
```

```sh
SITE_TARGET=greybodygames npm run dev
```

Run a separate terminal for each target. Next chooses an available port. Open the `Local` URL on `localhost` and add the path from the table. Each dev process writes to `.next-local/<target>/` and `.source/<target>/`.

The blog reads MDX from `content/blog`. The pages and layouts live in the corresponding route groups in `app/`. Next selects route files by their target suffix, and `app/layout.tsx` provides the shared root layout.

For `andromeda-docs` development, create `docs.local.json` from `docs.local.example.json`. Set the `andromeda-docs` entry to the Andromeda checkout's `docs/` directory, which contains `content/docs/` and `public/`. Paths can be absolute or relative to the website root. Git ignores `docs.local.json`.

`npm run dev` copies the source pages and assets into the ignored `content/andromeda-docs/` directory. Edit the docs in the game checkout and restart Next.js to refresh the preview copy. To restrict the private docs preview to this machine, run `npm run dev -- --hostname localhost`.

Links between surfaces use their published destinations in dev. The Andromeda export uses the same-origin `/docs/.access-check` response to show its documentation link.

## Export

Set `SITE_TARGET` before running `npm run types:check` or `npm run build`. Run type checks and static builds one target at a time.

For `andromeda-docs`, both commands use `docs.local.json` if it exists and use the tracked `docs.prod.json` otherwise. They copy the source pages and assets into `.source/build-andromeda-docs/`.

```powershell
$env:SITE_TARGET = 'andromeda-docs'
npm run types:check
npm run build
npm run start:docs
```

```sh
SITE_TARGET=andromeda-docs npm run build
npm run start:docs
```

Use the URL printed by `serve` with the path from the table. To restrict the static docs preview to this machine, run `npm run start:docs -- --listen tcp://127.0.0.1:3000`.

Static builds use the same route files as development. The blog and docs export under `blog/` and `docs/` inside their respective output directories. `serve.json` handles the `/blog.txt` and `/docs.txt` navigation payloads for local previews.

The docs export includes the checkout’s `docs/public/` assets and any API documentation produced by the Andromeda docs tooling. It is a separate deployment artifact. In production, Traefik and OAuth2 Proxy protect `/docs`, its descendants, and `/docs.txt`.
