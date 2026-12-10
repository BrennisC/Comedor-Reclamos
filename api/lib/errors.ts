import { unstable_rethrow } from 'next/navigation';

/**
 * Next.js uses internal errors for control flow: prerender bail-outs
 * (`NEXT_PRERENDER_INTERRUPTED`), `redirect()`, `notFound()`, `headers()` and
 * `cookies()` during dynamic rendering.
 *
 * A route handler that swallows one of those errors makes Next treat the route
 * as fully prerendered and bakes the fallback response (usually a 500) into the
 * build. Call this first inside every `catch` so the framework can finish its
 * bail-out and render the route dynamically.
 */
export function rethrowFrameworkError(error: unknown): void {
  unstable_rethrow(error);
}
