# GreyBody Games websites

One Next.js/Fumadocs app, two static builds:

| Profile                   | Landing page          | Content                                          |
| ------------------------- | --------------------- | ------------------------------------------------ |
| `greybodygames` (default) | GreyBody Games at `/` | Blog at `/blog`, from `content/blog`             |
| `andromeda`               | Andromeda at `/`      | Docs at `/docs`, from the selected game checkout |

- `app/(andromeda)` and `app/(greybodygames)` each own their landing page and content routes. The route groups do not appear in URLs.
- `app/(andromeda)/docs` and `app/(greybodygames)/blog` each separate the content index and detail routes. Both use the shared Fumadocs shell in `components/content.tsx`; sources, URL helpers, and renderers live under the matching profile in `lib/` and `components/`.
- `assets/shared` is the source for both builds' logos and fonts. Both retain the original asset URLs, including the blog's logo alias.
- The blog keeps its archive and tags; the docs keep their navigation tree and technical renderers. Both use the shared `app/not-found.tsx` with a link back to the correct section.

## Local development

```powershell
npm ci
npm run dev -- greybodygames

$env:ANDROMEDA_REPO = 'I:\UnrealProjects\Andromeda'
npm run dev -- andromeda
```

Run one dev, build, or type generation command at a time per checkout. The commands stage assets in ignored `public/`. Andromeda also stages `docs/content/docs` and `docs/public` from the game repo. Restart dev to pick up changes in the game checkout. The `greybodygames` profile does not consult `ANDROMEDA_REPO`.

The dev server and static preview listen on loopback by default. This baseline serves content directly and does not implement authentication.

## Build and serve

```powershell
npm run format:check
npm run lint
npm run types:check -- greybodygames
npm run build -- greybodygames
npm run start -- greybodygames

$env:ANDROMEDA_REPO = 'I:\UnrealProjects\Andromeda'
$env:NEXT_PUBLIC_DOCS_SITE_URL = 'https://andromeda.greybodygames.com'
npm run types:check -- andromeda
npm run build -- andromeda
npm run start -- andromeda --listen tcp://127.0.0.1:3001
```

The builds write `out/greybodygames` and `out/andromeda`. Package only one export in the named BuildKit context:

```sh
docker build --build-arg SITE_PROFILE=greybodygames --build-context site-output=out/greybodygames -t greybodygames:local .
docker build --build-arg SITE_PROFILE=andromeda --build-context site-output=out/andromeda -t andromeda-site:local .
```

Both images use the same static Nginx configuration and serve on port 8080.

## Andromeda docs inputs

Keep authored docs, the Doxygen configuration, game and editor source, and reference generators in the game repository. To regenerate references, point `ANDROMEDA_REPO` at a disposable game checkout and run `npm run docs:generate` here. It requires .NET 10, Doxygen, and Graphviz; it builds the game tools and runs `doxygen`, `api-ref`, `api-graph`, and `tools-reference` in that order. The generator writes to the selected game checkout; the website build only reads it.
