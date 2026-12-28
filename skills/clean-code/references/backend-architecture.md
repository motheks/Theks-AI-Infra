# Pragmatic backend architecture

Use with `project-structure.md`, the core skill and the relevant database/security references. Examples describe possible layouts, not mandatory scaffolds.

## Boundaries and responsibilities
- Keep HTTP entry points responsible for transport, input handling and orchestration. Enforce authentication and authorization at trusted boundaries; ensure business invariants also hold for jobs, CLI entry points and other callers when applicable.
- Keep persistence and business logic close enough to understand a change, but isolate complex workflows, transactions and external I/O when the boundary improves correctness, reuse or testability.
- Use a service, action, repository, adapter, interface or DTO only when it has a distinct responsibility. Do not wrap every ORM call, create one interface per concrete class, or introduce multiple forwarding layers for CRUD.
- Prefer explicit dependencies and transactions. Consider concurrency, idempotency, retries, error semantics and resource lifetimes. Avoid hidden database calls and duplicated business rules across HTTP and background jobs.
- Keep API contracts stable. Do not rename public endpoints, payload fields or database columns merely to align internal naming. Verify actual consumers and use compatible migrations where required.

## Laravel example (PT-BR)
```text
app/
├── Http/
│   ├── Controllers/
│   │   ├── Financeiro/
│   │   │   └── ContaPagarController.php
│   │   └── Agenda/
│   │       └── AgendamentoController.php
│   ├── Requests/
│   │   └── SalvarContaPagarRequest.php
│   └── Resources/
│       └── ContaPagarResource.php
├── Models/
│   ├── ContaPagar.php
│   └── Agendamento.php
└── Services/
    └── Financeiro/
        └── ConciliacaoBancariaService.php
```
Retain technical directories and Laravel class conventions; business namespace segments and class stems use unaccented Portuguese, following PSR-4 and actual Composer configuration. The example is conditional: add `Services`, `Jobs`, `Policies`, `Actions` or other directories only where used. Use Eloquent directly for straightforward persistence when appropriate, form requests for meaningful request validation, policies for authorization, resources for intentional serialization. Move complex reusable behavior out of controllers when it warrants a boundary. Avoid N+1 queries, unguarded mass assignment and long transactions around external calls.

## FastAPI example (PT-BR)
```text
app/
├── main.py
├── routers/
│   ├── financeiro.py
│   └── agenda.py
├── schemas/
│   └── conta_pagar.py
├── models/
│   └── conta_pagar.py
└── services/
    └── conciliacao_bancaria.py
```
Use established APIRouter, dependency injection and validation conventions. Python modules are snake_case; business classes use PascalCase. Keep schema and persistence representations separate where required for validation or exposure control. Use explicit session/transaction lifetimes and match synchronous/asynchronous libraries. Never block async handlers with long synchronous I/O without an appropriate strategy. Use packages and `__init__.py` according to actual import/package requirements, not blindly from this illustrative tree.

## Evolution and checks
When domain logic grows, group related modules or introduce a focused service; do not migrate the whole backend. Check routes, authorization, validation, serialization, transactions, API compatibility, targeted unit/integration tests and configured static analysis. Consult `modular-monolith.md` for cross-domain boundaries.

Official starting points (select the installed version): https://laravel.com/docs/ ; https://www.php-fig.org/psr/psr-4/ ; https://fastapi.tiangolo.com/tutorial/bigger-applications/ ; https://peps.python.org/pep-0008/ .
