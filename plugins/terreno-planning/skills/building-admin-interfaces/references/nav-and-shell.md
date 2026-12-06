# Nav and shell

Canonical shape: [How admin interfaces are shaped](../../../../../docs/explanation/admin-interface.md).

## `apiBase` vs `routeBase`

| Prop | Meaning | Embedded | admin-spa |
| --- | --- | --- | --- |
| `apiBase` | HTTP prefix for `/config` and model CRUD | `"/admin"` | `"/admin"` |
| `routeBase` | Expo Router prefix for `router.push` | `"/admin"` | `""` |

`AdminShell` navigates to `` `${routeBase}/${model.name}` ``. Using `apiBase` as
`routeBase` on the SPA sends the browser to `/admin/User` instead of `/console/User`.

## Sidebar sections (do not reorder in app code)

1. Home → `{routeBase}/`, then Organizations for operators. No header.
2. One collapsible section per `group`. Models (`admin.group`) and custom screens (`group`)
   with the same name share a section, screens first. Sorted by name.
3. **Models**: models with no group (formerly **General**). Sorted last among groups. Shows a
   gray "No models" line when the app has none.
4. **Screens**: custom screens with no group, from `/admin/config` and `AdminProvider.screens`.
   Shows "No screens" when there are none.
5. **Platform**, filtered by `platformTools`: Scripts (`/__scripts`), Migrations, Roles,
   Version, Audit Log, Feature Flags, Jobs, Configuration.

Section headers are small uppercase labels with a chevron. Links are indented, and the current
route's link is highlighted. Each header collapses its section. The collapsed set is stored per
device under `terreno-admin-sidebar-collapsed`, and every section starts open. Give new models
and screens a feature `group` so the ungrouped lists stay short.

Pass `configurationPath`, `rolesPath`, and `versionConfigPath` on
`AdminShellLayout`. Audit log and Feature Flags are still models; the shell
relocates those two into Platform, and Jobs (a custom screen) too.

## Chrome

- Default sidebar: `sidebarVariant="colorful"` (teal rail). Optional `"clinical"`.
- Main column: theme canvas. `AdminScreenPage` defaults to `color="transparent"`,
  `maxWidth="100%"`, `padding={0}`; a nested plain `Page` must pass them itself.
- Breadcrumbs and `headerActions` enable the white top bar. Home typically uses
  `breadcrumbs={[{label: "Admin"}]}`.
- Below the 1024pt desktop floor: hamburger + drawer. Do not hide the shell on mobile.
- Every page except Home uses `AdminScreenPage`: a title that matches the sidebar label and
  a back arrow. Top-level pages go back to Home, detail pages to their parent list. The arrow
  is `router.push(backHref)`, never `router.back()`.

## Auth gate

`admin:access` opens the page (`GET /admin/config` 403 without it). Hosts call
`canOpenAdminPage({admin, permissions})` from `@terreno/syncdb/app` and hide product
nav to admin with the same check.
