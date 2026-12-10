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
) => Response | null | undefined | void | Promise<Response | null | undefined | void>;

// Handlers run in order, one entry each, such as `clerkMiddleware(),`.
// A handler that answers (a redirect, a rewrite or its own response) ends the
// chain. One that lets the request through with `NextResponse.next()`, or
// returns nothing, passes it on, and the headers it set are kept.
const handlers: ProxyHandler[] = [
  // kelor:middleware
  // kelor:middleware:end
];

const PASS_THROUGH = "x-middleware-next";
const OVERRIDDEN_REQUEST_HEADERS = "x-middleware-override-headers";

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const response = NextResponse.next();

  for (const handler of handlers) {
    const result = await handler(request, event);

    if (!result) continue;

    if (!result.headers.has(PASS_THROUGH)) return result;

    for (const [name, value] of result.headers) {
      if (name === PASS_THROUGH || name === "set-cookie") continue;

      if (name === OVERRIDDEN_REQUEST_HEADERS) {
        const names = new Set(
          [response.headers.get(name), value]
            .filter(Boolean)
            .flatMap((list) => list!.split(",")),
        );

        response.headers.set(name, [...names].join(","));
      } else response.headers.set(name, value);
    }

    for (const cookie of result.headers.getSetCookie())
      response.headers.append("set-cookie", cookie);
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
