# AGENTS.md

This guide applies to the GreyBody Games website repository.

## Maintainer preferences

- Treat questions, comparisons, and reviews as read-only unless the maintainer asks for changes. Keep implementation and refactoring within the requested scope.
- Make routine, reversible decisions within scope. When you ask a clarifying question, treat it as blocking and wait for the maintainer's answer. Disable automatic resolution for clarification questions.
- Provide instructions for work in non-editor apps. Operate those apps only when the maintainer explicitly asks you to.
- Get explicit approval before adding an npm package or other dependency. Small standalone scripts are fine for one-off checks. Use the ignored `AgentNotes/` directory when a scratch file is needed.
- Use **GreyBody Games** as the public site name and `greybodygames` as its target identifier. Name new classes, variables, and components for their site or purpose. Avoid `studio` and ambiguous uses of `brand` in new identifiers.
- Keep authored explanations separate from generated reference material. Record confirmed design decisions in durable documentation and keep review screenshots and temporary examples out of it.
- Keep commits, pushes, deployments, and remote changes within the authority granted for the task. Use Conventional Commits when committing. Keep temporary sample posts out of commits unless the maintainer explicitly asks to include them.

## Engineering practices

- Check the working tree and the relevant source, tests, and history before making changes. Preserve the maintainer's existing edits and review the final diff for unintended changes.
- Trace the normal entry point and fix the underlying problem. Reuse existing components, helpers, and framework APIs where they fit. Keep abstractions small and refactor only where it helps the requested work.
- Preserve existing contracts for callers and content. Validate untrusted input at its boundary and handle missing data and failures explicitly. Keep secrets and private content out of public artifacts.
- Follow the repository's TypeScript, ESLint, Prettier, and CSS conventions. Use Server Components by default and keep `'use client'` boundaries close to the code that needs client-side state or browser APIs.
- Use semantic HTML, accessible names, keyboard support, and visible focus. Check responsive layouts, contrast, reduced motion, and both themes on surfaces that support them when the change affects those behaviors.

## Repository architecture

- The shared Next.js and Fumadocs app produces four independent static exports. `SITE_TARGET` selects `greybodygames` at `/`, `greybodygames-blog` at `/blog`, `andromeda` at `/`, or `andromeda-docs` at `/docs`. Keep route selection in the existing target-suffixed files and profile configuration in [lib/profiles.ts](lib/profiles.ts).
- Share common UI and design tokens through `components/` and `styles/`. Keep site-specific styling with its surface. The landing pages use a fixed dark treatment, while Blog and Docs support light and dark themes.
- The blog owns its MDX in `content/blog/`. The Andromeda game checkout owns Docs content and generated API reference. Edit those docs at their source and use the workflow in [README.md](README.md) to refresh the local copy.
- Keep the Andromeda Docs export private, including its HTML, search and navigation payloads, and assets. Preserve gateway protection for `/docs`, its descendants, and `/docs.txt`. The landing page's access check controls link visibility. The gateway enforces access.
- Keep 404 recovery within the current site. Offer **Go back** only when the immediately preceding history entry rendered successfully on the same site. Otherwise, link to that site's home. Identify the site as well as the origin because each landing page shares an origin with its content site.

## Verification

- Use the Node version in `.nvmrc` and `npm ci` when dependencies need installing. [package.json](package.json) defines the checks, and [README.md](README.md) documents preview and export commands.
- Run `npm run lint` and `npm run format:check` or the corresponding file-scoped checks where appropriate. For type checking or export, set `SITE_TARGET` and run `npm run types:check` or `npm run build` one target at a time. Check the affected targets, including all four for changes that affect the shared root or target selection.
- Verify changed behavior through its normal entry point. Use the static export for checks that depend on deployed routing, base paths, or asset URLs. Verify access at the gateway when a change affects the Docs boundary. Add a focused regression test when existing checks would miss a meaningful failure.
- Report what changed, what checks ran, and any material assumptions or verification gaps.
