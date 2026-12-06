# GreyBody Games website

One Next.js and Fumadocs app serves four targets. Each target can run its own dev preview. Static builds export the selected target to `out/`.

| Target               | Path    |
| -------------------- | ------- |
| `greybodygames`      | `/`     |
| `greybodygames-blog` | `/blog` |
| `andromeda`          | `/`     |
| `andromeda-docs`     | `/docs` |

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

Write publishable blog posts directly in `content/blog/` as `.md` or `.mdx` files. The filename supplies the post slug. Include a title, a short description, and the publication date in `YYYY-MM-DD` format. Keep drafts outside this folder until they are ready for export.

The pages and layouts live in the corresponding route groups in `app/`. Next selects route files by their target suffix, and `app/layout.tsx` provides the shared root layout.

For `andromeda-docs` development, create `docs.local.json` from `docs.local.example.json`. Set the `andromeda-docs` entry to the Andromeda checkout's `docs/` directory, which contains `content/docs/` and `public/`. Paths can be absolute or relative to the website root. Git ignores `docs.local.json`.

`npm run dev` copies the source pages and assets into the ignored `content/andromeda-docs/` directory. Edit the docs in the game checkout and restart Next.js to refresh the preview copy. To restrict the private docs preview to this machine, run `npm run dev -- --hostname localhost`.

Links between surfaces use their published destinations in dev. The Andromeda export uses the same-origin `/docs/.access-check` response to show its documentation link.

## Export

Set `SITE_TARGET` before running `npm run types:check` or `npm run build`. Run type checks and static builds one target at a time. Each build replaces `out/`.

For `andromeda-docs`, both commands use `docs.local.json` if it exists and use the tracked `docs.prod.json` otherwise. They copy the source pages and assets into `.source/build-andromeda-docs/`.

```powershell
$env:SITE_TARGET = 'andromeda-docs'
npm run types:check
npm run build
```

```sh
SITE_TARGET=andromeda-docs npm run build
```

`npm start` serves `out/` directly. The Blog and Docs images serve their exports at `/blog` and `/docs`.

The docs export includes the checkout’s `docs/public/` assets and any API documentation produced by the Andromeda docs tooling. It is a separate deployment artifact. Enforce authentication through Traefik and OAuth2 Proxy for `/docs`, its descendants, and `/docs.txt` before serving this export.

## Deployment

GitHub Actions builds a private image for each selected site. The landing pages and blog can promote their published tags to Landscape, where Argo CD reconciles them to the cluster.

[pipeline.yaml](.github/workflows/pipeline.yaml) starts on pushes to `main`, pull requests targeting `main`, and manual dispatches. [detect-delivery-changes.yaml](.github/workflows/detect-delivery-changes.yaml) checks the full push range or the PR changes from its merge base. Changes under `content/blog/` select GreyBody Games Blog. Shared app, build, or delivery changes select the landing pages and blog, and also Docs on `main` pushes. For a manual run, choose one GitHub environment or `all` for all four.

[deliver-website.yaml](.github/workflows/deliver-website.yaml) validates the selected landing pages and calls [prepare-website.yaml](.github/workflows/prepare-website.yaml). [deliver-blogs.yaml](.github/workflows/deliver-blogs.yaml) validates the blog and calls [prepare-blogs.yaml](.github/workflows/prepare-blogs.yaml). Each workflow publishes its own images on `main` and promotes the published tag to Landscape.

[deliver-documentation.yaml](.github/workflows/deliver-documentation.yaml) calls [prepare-documentation.yaml](.github/workflows/prepare-documentation.yaml) on `main`. It creates a read-only GitHub App installation token for the private `greybodygames/andromeda` checkout, generates the API and tools references, and publishes `website/andromeda-docs` using both source commits in the tag. The job stages private content in the runner's temporary build context.

For Docs-only changes, select `andromeda-docs` when dispatching the [pipeline](.github/workflows/pipeline.yaml) from `main` in the website repository. The pipeline also accepts a `docs-source-push` repository dispatch sent to `greybodygames/website`. Set `client_payload.project` to `andromeda` and `client_payload.after` to the full Andromeda commit SHA.

### Kubernetes delivery

The prepare workflows build one image per site using the root [Dockerfile](Dockerfile). Each image packages its site's static export and serves it with unprivileged NGINX on port `8080`, with a health probe at `/healthz`.

Set the shared Azure variables in the organization's **Settings → Secrets and variables → Actions → Variables**, scoped to the `website` repository.

| Actions variable         | Value                                               |
| ------------------------ | --------------------------------------------------- |
| `AZURE_CLIENT_ID`        | Client ID of the website publisher managed identity |
| `AZURE_TENANT_ID`        | Microsoft Entra tenant ID of that identity          |
| `AZURE_SUBSCRIPTION_ID`  | Subscription ID of the GreyBody Games registry      |
| `AZURE_ACR_LOGIN_SERVER` | `greybodygames-bkf5agemepdabtg3.azurecr.io`         |

The dispatch options name the GitHub environment. The publish job uses that environment for Azure OIDC and reads `SITE_TITLE`, `SITE_DESCRIPTION`, and `SITE_URL` for OCI image metadata.

| GitHub Environment      | `SITE_TARGET`        | `SITE_URL`                                 | `SITE_TITLE`        | `GITOPS_CHART_NAME` | `GITOPS_ENVIRONMENT_SUFFIX` |
| ----------------------- | -------------------- | ------------------------------------------ | ------------------- | ------------------- | --------------------------- |
| `greybodygames-website` | `greybodygames`      | `https://greybodygames.com`                | GreyBody Games      | `greybodygames`     | `web`                       |
| `greybodygames-blog`    | `greybodygames-blog` | `https://greybodygames.com/blog`           | GreyBody Games Blog | `greybodygames`     | `blog`                      |
| `andromeda-website`     | `andromeda`          | `https://andromeda.greybodygames.com`      | Andromeda           | `andromeda`         | `web`                       |
| `andromeda-docs`        | `andromeda-docs`     | `https://andromeda.greybodygames.com/docs` | Andromeda Docs      | `andromeda`         | `docs`                      |

Set the repository variable `GITOPS_ENVIRONMENT_PREFIX` to `hetzner-fsn1-dc4-prod`. Deploy appends `/<suffix>` to the prefix to select the Landscape environment.

Docs checkout and GitOps deployment use the organization's `GITOPS_APP_CLIENT_ID` variable and `GITOPS_APP_PRIVATE_KEY` secret. The GitHub App needs Contents read access to `greybodygames/andromeda` for checkout. Deployment uses Contents write access to `SayakMukhopadhyay/k8s-landscape-charts` and permission to update `main`.

The private images use `greybodygames-bkf5agemepdabtg3.azurecr.io/website/<site>`. The landing pages and blog use `build-<website-sha>` tags, and Docs uses `build-<website-sha>-<andromeda-sha>`. The shared `azure-acr-token` action signs in to Azure with GitHub OIDC and supplies a short-lived ACR login to `image-build-push`. For all four sites, [deploy.yaml](.github/workflows/deploy.yaml) updates `staticSites.image.tag` in the corresponding Landscape wrapper after publishing.

To build and run an image locally, set `SITE_TARGET` to the site ID. For Blog and Docs images, also set `SITE_BASE_PATH` to `/blog` or `/docs`.

```sh
docker buildx build --build-arg SITE_TARGET=greybodygames-blog --build-arg SITE_BASE_PATH=/blog --load --tag website/greybodygames-blog:local .
docker run --rm --read-only --tmpfs /tmp:rw,mode=1777 --publish 127.0.0.1:8080:8080 website/greybodygames-blog:local
```

Open `http://localhost:8080/blog`. The Blog image also serves the navigation payload at `/blog.txt`.
