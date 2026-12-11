# Next.js Base

A Kelor Project Base for a Next.js app: the output of `create-next-app@16.4.2`
with TypeScript, the App Router, Tailwind CSS, ESLint and a `src/` folder, on
Next.js 16.4.6.

## Placeholders

Blocks can add code at these standard placeholders. Each one has an end line right below it, with `:end` after its name (`// kelor:imports:end`): Kelor writes the Blocks' code between the two lines and keeps everything else in the file as it is.

| File | Placeholder | For |
| --- | --- | --- |
| `src/app/layout.tsx` | `// kelor:imports` | imports for the root layout |
| `src/app/layout.tsx` | `{/* kelor:providers */}` | components rendered on every page, after `{children}` and inside the provider list |
| `src/app/providers.tsx` | `// kelor:imports` | imports for the provider list |
| `src/app/providers.tsx` | `// kelor:wrappers` | providers that wrap every page, one entry each, such as `ThemeProvider,` |
| `src/proxy.ts` | `// kelor:imports` | imports for the proxy |
| `src/proxy.ts` | `// kelor:middleware` | proxy handlers that run on every request, in order, one entry each, such as `clerkMiddleware(),` |
| `next.config.ts` | `// kelor:imports` | imports for the Next.js config |
| `next.config.ts` | `// kelor:config-wrappers` | functions that wrap the config, one entry each, such as `withNextIntl,` or `(config) => withSentryConfig(config, { silent: true }),` |
| `.env.example` | `# kelor:env` | environment variables the project needs |
| `docs/README.md` | `<!-- kelor:docs -->` | sections of the project's documentation |

Blocks add npm packages to `package.json` with their `packages` key.

Next.js has one proxy and one config export, so Blocks add to them through these regions instead of adding their own `src/proxy.ts` or `next.config.ts`:

- A proxy handler takes the request (and the fetch event) like Next.js middleware. One that answers, with a redirect, a rewrite or its own response, ends the chain. One that lets the request through with `NextResponse.next()`, or returns nothing, passes it to the next handler. Either way, the headers, request-header overrides and cookies that earlier handlers set are kept, so a page rewritten by a later handler still sees them. The proxy runs on every page and API route except Next.js internals and static files; a handler for some routes checks `request.nextUrl.pathname` itself.
- A config wrapper takes the config and returns it, and the first entry wraps it first.

Check a project with `npm run lint`, `npm run typecheck` (`next typegen && tsc --noEmit`) and `npm run build`.

## Changes from create-next-app

- The placeholders above.
- `src/app/providers.tsx`, a client component that nests the providers in its list around the app; the root layout renders it around `{children}` and `{/* kelor:providers */}`, so app-wide components can use the providers' context. Providers listed first wrap the others.
- `src/proxy.ts`, which runs the handlers in its `kelor:middleware` region, and the `kelor:config-wrappers` list in `next.config.ts`, which wraps the config.
- A `typecheck` script.
- `suppressHydrationWarning` on `<html>`, because theme providers change its attributes before React loads.
- `.env.example` is added and un-ignored in `.gitignore`, because `create-next-app` ignores every environment file.
- The README that `create-next-app` writes is in `docs/README.md`, because Kelor leaves this root `README.md` out of projects.
- `LICENSE` is Next.js's MIT licence, because the files come from Next.js.

## Use it

Generate a project from this Base in Kelor's Builder, then:

```sh
npm install
npm run dev
```

## Licence

The files come from [Next.js](https://github.com/vercel/next.js)'s `create-next-app` and are under its MIT licence; see [LICENSE](LICENSE).
