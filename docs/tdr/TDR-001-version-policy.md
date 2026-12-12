# TDR-001 — Version Policy

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |

## Context

The system may be built tomorrow, in a month, or in a year. The TDRs must stay valid whenever the build starts, so they do not fix version numbers.

## Decision

1. **Every technology in these TDRs is used at its latest version that is compatible with the rest of the stack.** No fixed version numbers are written in the TDRs.
2. **Laravel leads.** The project uses the latest Laravel version, and other technologies follow what that Laravel version supports.
3. **PHP:** the latest PHP version that the latest Laravel version officially supports. Example: if PHP 8.6 is released but the latest Laravel supports up to 8.5, the project uses **8.5**.
4. **Inertia, React, Tailwind CSS, shadcn/ui, i18next and every other package:** the latest version compatible with the Laravel version in use and with each other.
5. **PHP versions:** on the development PC they are managed with **Laravel Herd**; on the studio host PHP comes from the **Sail Docker image** (TDR-007). Both use the same version (rule 3).

## Consequences

- At the start of the build (and at each upgrade), check Laravel's supported PHP range and each package's requirements before choosing versions.
- The version numbers listed in `README.md` ("Reference snapshot") are only what was current on the day they were checked. They are not decisions.
- Once a build is set up, the exact installed versions are recorded in `composer.lock` and `package-lock.json`, so every machine (Zyad's PC, the studio host) runs the same build. Moving to newer versions is done by updating those lock files.
