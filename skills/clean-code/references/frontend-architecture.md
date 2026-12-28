# Pragmatic frontend architecture

Use with `project-structure.md`. Prefer existing React/TypeScript tooling, routing, state and data-fetching conventions. Do not impose a router, state library or folder pattern on an established application.

## PT-BR naming and layout
```text
src/
├── components/
│   ├── Button.tsx
│   └── Modal.tsx
├── hooks/
├── layouts/
├── services/
├── utils/
├── types/
├── assets/
└── pages/
    ├── Dashboard.tsx
    ├── financeiro/
    │   ├── ContasPagar.tsx
    │   ├── ContasReceber.tsx
    │   └── ConciliacaoBancaria.tsx
    ├── agenda/
    │   ├── Agendamentos.tsx
    │   └── Calendario.tsx
    └── recursos-humanos/
        └── EscalaTrabalho.tsx
```
Illustrative only: `Dashboard.tsx` assumes that is the established domain term; otherwise use the project's Portuguese term, e.g. `Painel.tsx`. Technical folders and generic UI names stay English; domain directories use unaccented Portuguese kebab-case and business page/component names use unaccented Portuguese PascalCase. Existing framework-mandated filenames and route conventions take precedence. Avoid empty directories and do not create a folder for every page. Group related pages when needed; standalone pages may sit directly in `pages/`.

## Locality and shared code
Keep page-specific components, hooks, tests and transformations near their consumers when useful. For example, `financeiro/FormularioContaPagar.tsx` can remain private to that domain; a shared `components/Button.tsx` belongs to generic UI. Promote genuinely shared components only after their API and semantics are clear. Preserve existing design systems and accessibility. Avoid a generic abstraction built around one page, duplicated global state, excessive prop forwarding and broad barrel exports that conceal dependencies or create cycles.

## Component and data boundaries
- Let pages compose UI, routing and data-loading behavior. Extract components when they have a cohesive responsibility, meaningful reuse, independent complexity or testing value. Do not split solely based on line count.
- Prefer local state for local concerns; lift shared state only as required. Derive values instead of storing redundant state. Use established server-state caching and invalidation mechanisms rather than duplicating fetched data into global client state.
- Keep hooks for reusable React behavior; keep pure calculations in ordinary functions. Use effects for synchronization with external systems and handle cleanup, stale requests and race conditions.
- Keep API communication consistent with existing clients and typed contracts. Handle loading, empty, error and permission states. Frontend authorization is not a security boundary; enforce it on the backend.
- Retain semantic markup, keyboard navigation, focus, accessible names and responsive behavior. Measure rendering or bundle issues before adding memoization, lazy loading or dependency changes.

## Evolution
A larger application can move toward cohesive `features/financeiro/` modules with private UI, hooks and API helpers, while retaining thin route entry points where required. Introduce this only when repeated navigation or ownership problems justify it; do not duplicate every feature under both `pages/` and `features/`. Avoid cyclic feature dependencies and unnecessary global directories.

## Verification
Run the existing package manager's type-check, lint, focused tests and build as appropriate. Check route/import resolution on case-sensitive systems, interactions and accessibility, API behavior, and regression risks. Review file moves and public URL compatibility.

Official starting points: https://react.dev/learn/thinking-in-react ; https://react.dev/learn/choosing-the-state-structure ; https://react.dev/learn/you-might-not-need-an-effect ; https://www.typescriptlang.org/docs/ .
