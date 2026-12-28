# Project structure and naming

## Objective
Make the codebase predictable to navigate and inexpensive to change. A directory tree is a map of responsibilities, not a measure of engineering maturity. Apply this reference when creating or moving files, naming modules, or reviewing structural changes.

## Decision order
1. Inspect repository instructions, existing adjacent modules, framework version, routing, build configuration and language conventions.
2. Locate the closest existing responsibility. Extend it when cohesive; add a file when it provides a clear purpose or boundary.
3. Use the framework's native layout before inventing an architecture. Create directories on demand, not as empty templates.
4. Group related code by domain when that improves locality; keep independent files flat when grouping offers no benefit.
5. Move existing files only when the task warrants it. Review references, aliases, autoloading, case-sensitive paths, tests, routes, packaging and deployment before moving anything.

## Business language policy
For a new or consistently PT-BR business domain, use Portuguese names without accents in identifiers and paths. Use English for generic technical structures and infrastructure. User-visible Portuguese retains accents. Preserve the conventions of existing repositories, external contracts, database names, generated code, reserved framework names and vendor APIs; obtain explicit scope for naming migrations. Do not create English and Portuguese aliases for the same concept merely to satisfy style.

| Element | Convention in PT-BR projects | Example |
|---|---|---|
| Generic technical directory | Native / English | `components/`, `hooks/`, `Controllers/` |
| React business directory | ASCII kebab-case | `conciliacao/`, `recursos-humanos/` |
| React business page/component | PascalCase | `EscalaTrabalho.tsx`, `FormularioCliente.tsx` |
| Generic React UI | English PascalCase | `Button.tsx`, `Modal.tsx` |
| PHP business namespace/class | PSR-4-compatible PascalCase | `Financeiro`, `ContaPagar` |
| Python business module | snake_case | `contas_pagar.py` |
| Python business class | PascalCase | `ContaPagar` |

Use a consistent domain vocabulary; e.g. do not alternate `customer`, `cliente`, and `client` for the same new business concept. Preserve standard hooks prefixes (`useAgenda`) and other tool-required syntax. Existing established naming patterns and explicit user requirements override these defaults.

## Grouping and depth
Keep a single independent page in `pages/` when it does not need a group. Multiple related pages can share `pages/financeiro/` or another domain folder. Private components and helpers may live beside their consumers. Promote a helper to shared infrastructure only when sharing is real and the interface is stable. A folder with one file is not inherently wrong (routing conventions, packages and assets may require it), but avoid unnecessary wrappers such as `pages/financeiro/contas-pagar/ContasPagar.tsx` when `pages/financeiro/ContasPagar.tsx` already serves the need.

Do not flatten meaningful security, package, ownership or deployment boundaries just to shorten paths. File length, depth and number of files are diagnostic signals, not thresholds. Prefer cohesive larger files to chains of tiny pass-through modules; split files when the split helps change isolation, comprehension, testing or reuse.

## Verification
Check the actual changed tree, import/namespace resolution, build, lint, routes, tests, case sensitivity and public contracts as applicable. Report why new directories or layers are needed if not obvious.

Further reading: John Ousterhout, *A Philosophy of Software Design*; Martin Fowler, *Refactoring*; Kent Beck, *Tidy First?*. See `bibliography.md` for existing citations. Framework-specific guidance: `backend-architecture.md`, `frontend-architecture.md`.
