import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest,
} from "next/server";
// kelor:imports
// kelor:imports:end

type ProxyHandler = (
  request: NextRequest,
  event: NextFetchEvent,
) =>
  | Response
  | null
  | undefined
  | void
  | Promise<Response | null | undefined | void>;

// Handlers run in order, one entry each, such as `clerkMiddleware(),`.
// A handler that answers (a redirect, a rewrite or its own response) ends the
// chain. One that lets the request through with `NextResponse.next()`, or
// returns nothing, passes it on, and the headers it set are kept.
const handlers: ProxyHandler[] = [
  // kelor:middleware
  // kelor:middleware:end
];

const PASS_THROUGH = "x-middleware-next";

// The request headers each handler overrides, as a list of names.
const OVERRIDDEN_REQUEST_HEADERS = "x-middleware-override-headers";
// The cookies each handler set, which the page sees in this same request.
const REQUEST_COOKIES = "x-middleware-set-cookie";

/**
 * Copies the headers and cookies a handler set from `from` into `into`. With
 * `overwrite` off, a header `into` already has keeps its value, so an
 * answering handler's own headers win.
 */
function merge(from: Response, into: Response, overwrite: boolean) {
  for (const [name, value] of from.headers) {
    if (name === PASS_THROUGH || name === "set-cookie") continue;

    const current = into.headers.get(name);

    if (name === OVERRIDDEN_REQUEST_HEADERS) {
      const names = [current, value].filter(Boolean).join(",").split(",");

      into.headers.set(name, [...new Set(names)].join(","));
    } else if (name === REQUEST_COOKIES)
      into.headers.set(name, current ? `${current},${value}` : value);
    else if (overwrite || current === null) into.headers.set(name, value);
  }

  for (const cookie of from.headers.getSetCookie())
    into.headers.append("set-cookie", cookie);
}

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const response = NextResponse.next();

  for (const handler of handlers) {
    const result = await handler(request, event);

    if (!result) continue;

    // A handler that answers ends the chain, keeping what earlier handlers
    // set: a rewritten page still sees their request headers and cookies.
    if (!result.headers.has(PASS_THROUGH)) {
      // A copy, since some responses, such as Response.redirect(), can't change.
      const answer = new Response(result.body, result);

      merge(response, answer, false);

      return answer;
    }

    merge(result, response, true);
  }

  return response;
}

export const config = {
  matcher: [
    // Every page and API route, but not Next.js internals or static files.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
