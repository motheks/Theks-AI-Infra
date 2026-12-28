# TypeScript, JavaScript and Node.js

Use the official TypeScript handbook and the documentation of the installed runtime and framework as authorities. Apply only the parts relevant to the task. Repository conventions and configured lint rules take precedence over the preferences below unless they cause a defect.

## Establish the context first
- Read `package.json`, the lockfile, `tsconfig*.json`, lint/format configuration and CI. Identify TypeScript version, runtime (Node.js, Bun, Deno, browser) and its version, package manager, workspaces/project references and framework versions. Use the same package manager and lockfile; do not mix them.
- Check the compiler settings that change semantics: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `useUnknownInCatchVariables`, `verbatimModuleSyntax`, `isolatedModules`, `erasableSyntaxOnly`, `module`/`moduleResolution` and `target`/`lib`. Do not loosen them to make an error disappear.
- Determine the module system (`"type": "module"`, ESM vs CommonJS, file extensions in relative imports) and how code is built and run (`tsc`, bundler, `tsx`, native type stripping). Path aliases must also resolve at runtime, not only in the type checker.
- Many fast build tools (esbuild, SWC, Vite, Babel, native type stripping) remove types without checking them. A successful build or dev server is not a successful type check; run the project's `tsc --noEmit`/`typecheck` script.

## Types that tell the truth
- Prefer precise types over `any`. Use `unknown` for values of uncertain shape and narrow them with type guards, `in`, `instanceof` or a schema. `JSON.parse`, `response.json()`, `catch` variables, message payloads and `process.env` values are untrusted until validated.
- Avoid `as` casts, `as unknown as`, non-null assertions (`!`) and `@ts-ignore` to silence the compiler; they move errors to runtime. When a suppression is unavoidable, prefer `@ts-expect-error` with the reason, scoped to one line.
- Model alternatives with discriminated unions and handle them exhaustively (a `never` check in the default branch). Use `satisfies` to check an object literal against a type without widening it, and `as const` for literal tables.
- Distinguish missing, `undefined`, `null`, empty and zero. Use `??` instead of `||` when `0`, `""` or `false` are valid values. With indexed access, account for absent keys and elements.
- Prefer `readonly` arrays and properties for data that should not change. Remember that TypeScript is structural: two types with the same shape are interchangeable. Use branded types only where confusing identifiers or units (for example `UserId` vs `OrderId`, cents vs units) is a real risk.
- Keep types close to their source of truth. Derive them from runtime schemas, generated database/ORM clients or API specifications instead of hand-writing the shape of external data from memory. Do not duplicate one contract in several hand-maintained interfaces.
- Respect the project's choice between `enum`, literal unions and `as const` objects. Note that `enum`, `namespace` with runtime code and constructor parameter properties are not erasable syntax and fail under native type stripping or `erasableSyntaxOnly`.
- Do not write elaborate conditional or mapped types when a simpler explicit type communicates the contract. Exported types are public API; changing them can break consumers.

## Runtime boundaries and validation
- Types are erased at runtime. Validate untrusted input (HTTP bodies, query strings, headers, files, environment, queues, webhooks, third-party and LLM output) with the validation library or framework mechanism already in use, and infer static types from the schema where the library supports it.
- Validate configuration once at startup and fail fast with a clear message that names the missing variable without printing secret values. Environment variables are strings; parse numbers and booleans explicitly.
- Serialize deliberately: `Date`, `Map`, `Set`, `bigint`, `undefined` and class instances do not round-trip through JSON. Define the wire format (ISO 8601 strings, integer minor units, string decimals) and convert at the boundary.
- `number` is an IEEE-754 double. Do not compute money with floating point; use integer minor units or a decimal library consistent with the project, with an explicit rounding rule. Use `bigint` or strings for integers beyond `Number.MAX_SAFE_INTEGER` (such as database `bigint` IDs).
- `Date` is a UTC instant with local-time accessors: months are zero-based, date-only ISO strings parse as UTC while date-time strings without an offset parse as local time. Make the time zone explicit, use the project's date library (or `Temporal` where the runtime supports it), and control the clock in tests.

## Asynchronous code and errors
- Never leave a promise floating: `await` it, return it, or handle it explicitly with a comment explaining a deliberate fire-and-forget. Enable/obey `no-floating-promises` and `no-misused-promises` where configured. Do not pass async callbacks to `forEach`.
- Choose combinators deliberately: `Promise.all` fails fast, `Promise.allSettled` collects every outcome, `Promise.race`/`any` need cleanup of losers. Bound concurrency for large fan-out instead of starting thousands of requests at once.
- Give external calls explicit timeouts and cancellation (`AbortController`, `AbortSignal.timeout`, client options); do not rely on library defaults. Propagate the signal through layers that can cancel work.
- Throw `Error` instances (or subclasses), never strings or plain objects. Preserve the original with `new Error(message, { cause })`. Narrow `catch (error: unknown)` before reading properties. Do not catch and replace every error with a fixed message or an empty fallback.
- In Node.js an unhandled promise rejection terminates the process by default. Handle errors in route handlers, event listeners, stream callbacks and background jobs according to the framework (for example, Express 4 does not forward rejected async handlers; Express 5 and Fastify do).

## Node.js services
- Do not block the event loop: avoid synchronous filesystem, crypto, compression, large `JSON.parse`/`stringify` and CPU-heavy loops on request paths. Move CPU-bound work to worker threads, a job queue or a separate process when measurements justify it.
- Use streams with `stream/promises` `pipeline` for large payloads so errors and backpressure propagate. Bound request body sizes, uploads and result sets.
- Implement graceful shutdown: on `SIGTERM`/`SIGINT` stop accepting work, finish or checkpoint in-flight requests and jobs within a deadline, then close database pools, queues and servers. Avoid `process.exit()` in library code.
- Reuse database pools and HTTP agents; size them against server limits. Make queue consumers and scheduled jobs idempotent, with bounded retries and dead-letter handling.
- Use the established structured logger; never log tokens, cookies, authorization headers, passwords or personal data. Avoid `console.log` debugging left in the diff.

## Frontend (React and other UI frameworks)
- Follow the Rules of Hooks and the configured hooks lint rules. Derive values during render instead of synchronizing them with effects; reserve effects for external systems and clean them up. Handle loading, empty, error and stale-response states; cancel or ignore outdated requests.
- Use stable, meaningful `key`s, never array indexes for reorderable lists. Do not mutate state or props. Memoize only with evidence of cost.
- Everything shipped to the browser is public. Variables exposed through prefixes such as `VITE_`, `NEXT_PUBLIC_` or `PUBLIC_` are not secret. In server-component frameworks, keep secrets and server-only modules out of client components.
- Avoid `dangerouslySetInnerHTML` and other raw HTML sinks with untrusted content; sanitize with a maintained library when unavoidable. Preserve semantic HTML, labels, focus management and keyboard access.
- A type check proves nothing about rendering. Verify changed screens in a browser or with the project's component/end-to-end tests.

## Dependencies and tooling
- Prefer platform features (`fetch`, `structuredClone`, `crypto.randomUUID`, `node:test`, `Intl`) and existing dependencies before adding packages. Check maintenance, size, license, ESM/CJS compatibility and type support for any new dependency; keep `@types/*` versions aligned with the library and runtime.
- Use `import type`/`export type` where `verbatimModuleSyntax` or `isolatedModules` requires it. Avoid circular imports and barrel files that create cycles or pull large modules into bundles.
- Do not disable lint rules globally to pass a check. If a rule is wrong for one case, disable it on that line with a justification.

## Testing and verification
- Use the configured runner (Vitest, Jest, `node:test`, Playwright, Cypress). Control time with fake timers or injected clocks, isolate network with the project's mocking approach (for example MSW or a fake client), and avoid sleeps.
- Test runtime validation with invalid inputs, not only valid ones; static types do not cover them. For published libraries, consider type-level tests (`expectTypeOf`, `tsd`) for important public types.
- Discover commands from `package.json` and CI. In workspaces, run the affected package checks and then the root checks as risk warrants: type check, lint, unit/integration tests, build, and end-to-end tests for critical flows. Report each one as run, passed, failed or not run.

## Review checklist
1. Any new `any`, cast, non-null assertion, suppression comment or loosened compiler/lint setting?
2. Is every external input validated at runtime, and do types come from that validation or a generated contract?
3. Are all promises awaited or handled, with timeouts, cancellation and bounded concurrency where relevant?
4. Are errors preserved with context and surfaced, rather than swallowed or replaced by a generic message?
5. Are money, large integers, dates and time zones represented explicitly and tested at boundaries?
6. Did the type check, lint and tests actually run after the last edit, and does UI work render in a browser?

Official sources: [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html), [TSConfig reference](https://www.typescriptlang.org/tsconfig/), [typescript-eslint rules](https://typescript-eslint.io/rules/), [Node.js documentation](https://nodejs.org/docs/latest/api/), [Node.js TypeScript support](https://nodejs.org/api/typescript.html), [React documentation](https://react.dev/reference/react).
