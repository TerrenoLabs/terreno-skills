---
name: building-admin-interfaces
description: >-
  Build Terreno admin UIs with @terreno/admin-frontend and @terreno/admin-backend.
  Use when adding or changing admin screens, AdminShell sidebar nav, AdminHome,
  custom screens, AdminScreenRouter, AdminProvider widgets, admin-spa routes,
  or operator tools. Covers where models vs custom screens vs platform tools go.
  Not for product (non-admin) Expo screens — use building-terreno-apps.
metadata:
  internal: true
---
# Building Admin Interfaces

Use this skill when the work is an **admin** surface: `/admin/**`, `/console`,
`AdminApp`, `AdminShellLayout`, model changelists, custom operator screens, or
admin home widgets.

**Architecture source (read first):**
[How admin interfaces are shaped](../../../../docs/explanation/admin-interface.md)
and [Build admin screens](../../../../docs/how-to/build-admin-screens.md).

**Related skills:** `adding-admin-screens` (one screen, end to end), `building-terreno-apps` (Expo/`@terreno/ui` habits),
`terreno-ui` (components), `terreno-data-fetching` (windowed syncdb + RPC),
`terreno-backend-api` (`modelRouter` + `admin:`), `verify-ui-changes`.

## Tracer bullet

1. Classify the need: model CRUD, home widget, custom screen, or dedicated workflow
   route. Done when the choice matches the table in `docs/how-to/build-admin-screens.md`.
2. Backend first: `modelRouter({admin})`, `AdminApp.customScreens`, plugin
   `adminContribution()`, or `home.slots`. Done when `GET /admin/config` lists the
   new model or screen for an admin user and omits it without `admin:access`.
3. Frontend wiring: `AdminProvider` + `AdminShellLayout` with matching `apiBase` /
   `routeBase`. A frontend-only screen is one `AdminProvider.screens` entry (component,
   `name`, `displayName`, `group`). A backend-declared screen registers only
   `widgets.screens[name]`.
   Done when the sidebar link opens the right component without a missing-widget
   placeholder.
4. Routes: keep `[model]/index.tsx` on `AdminScreenRouter`; `create.tsx` / `[id].tsx`
   on `AdminModelForm`. Add extra Expo files only for extra URL segments. Done when
   no per-model copy of the table exists.
5. UI: `@terreno/ui` + `AdminScreenPage` on every page but Home (title = sidebar label,
   back arrow to Home or the parent list); it defaults to the admin canvas
   (`color="transparent"`, `maxWidth="100%"`, `padding={0}`). String-`_id` models with `adminBroadcast` use windowed
   syncdb; framework RPC uses host-bound `adminRequest`; ObjectId compatibility
   CRUD keeps `useAdminApi` in Terreno 57. Done when there is no app-owned
   `fetch`/`axios` or new admin `injectEndpoints`.
6. Verify with `verify-ui-changes` on the example admin or admin-spa. Done when
   home, sidebar, and the new flow are exercised as an admin user.

## References

```
references/
  screens-and-routes.md   File layout, AdminScreenRouter, dedicated routes
  nav-and-shell.md        Sidebar sections, routeBase vs apiBase, mobile drawer
  patterns-and-tools.md   Widgets, platform tools, RBAC, MCP, built-in IDs
```

## Hard guardrails

- Do not hand-roll a DataTable per model. Use `AdminModelTable` / `AdminScreenRouter`.
- Do not put a second sidebar inside a screen. `AdminShell` owns nav.
- Do not add new admin `injectEndpoints`. Terreno 58 removes `useAdminApi` and
  the required `api` prop; use windowed syncdb for eligible model CRUD.
- Do not invent sidebar entries. Config (filtered by RBAC) plus `AdminProvider.screens` is the
  nav source. Put new entries in a feature `group`.
- Do not use `router.back()` as the custom-screen back action; use `AdminScreenPage`.
- Do not edit `openApiSdk.ts` by hand.

## Decision tree

```
Admin work?
  |-- CRUD for a model?
  |   \-- modelRouter admin block; generic [model] routes
  |
  |-- Tile on Home?
  |   \-- home.slots + widgets.home
  |
  |-- Show off a screen, no backend change?
  |   \-- AdminProvider.screens entry (adding-admin-screens)
  |
  |-- Operator page only some admins may open?
  |   \-- customScreens (adminAccess) + widgets.screens[name]
  |
  |-- Extra URL segments or a workflow form cannot express?
  |   \-- Dedicated Expo route; keep the generic table for search
  |
  \-- Done coding?
      \-- verify-ui-changes
```
