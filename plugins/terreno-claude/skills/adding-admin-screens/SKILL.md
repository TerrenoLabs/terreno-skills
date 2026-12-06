---
name: adding-admin-screens
description: >-
  Add a screen to a Terreno admin (@terreno/admin-frontend) so it shows in the
  sidebar with the same title, back arrow and canvas as every other admin page.
  Use when someone wants to show off, preview or demo a new screen without
  adding it to the product navigation, when an app has no product frontend and
  only the admin, when adding an operator tool, or when placing a model or
  screen in the admin sidebar. Not for model CRUD tables (use the modelRouter
  admin block) or product screens (use building-terreno-apps).
metadata:
  internal: true
---
# Adding Admin Screens

The admin is the fastest place to put a new screen in front of people. You do not have to add it
to the product's tabs or routes, and it works in an app whose only frontend is the admin.

**Docs:**
[Build admin screens](https://github.com/TerrenoLabs/terreno/blob/master/docs/how-to/build-admin-screens.md)
(sections 4a to 4c, 6 and 7) and
[How admin interfaces are shaped](https://github.com/TerrenoLabs/terreno/blob/master/docs/explanation/admin-interface.md).
**Related skills:** `building-admin-interfaces` (whole admin architecture), `terreno-ui`,
`verify-ui-changes`.

## 1. Pick the registration

| Who may see it | Register | Backend change |
| --- | --- | --- |
| Every admin (`admin:access`) | One `AdminProvider.screens` entry | None |
| Only some admins | `AdminApp.customScreens` with `adminAccess`, plus `widgets.screens[name]` | Yes |
| A model's CRUD table | `modelRouter({admin: {...}})` | Yes, no screen code |

Default to `AdminProvider.screens` for demos, previews and internal tools. Done when you can name
the row you picked and why.

## 2. Write the screen

```tsx
import {AdminScreenPage, type AdminScreenWidgetProps} from "@terreno/admin-frontend";
import {Box, Card, Text} from "@terreno/ui";
import type React from "react";

export const SchedulingPreviewScreen: React.FC<AdminScreenWidgetProps> = ({routeBase}) => (
  <AdminScreenPage backHref={routeBase} scroll title="Scheduling preview">
    <Box gap={4} testID="scheduling-preview-screen">
      <Card padding={4}>
        <Text>...</Text>
      </Card>
    </Box>
  </AdminScreenPage>
);
```

Put it in `components/` (or `src/components/`), not under `app/admin/`. A file there would become
an extra Expo route. Add a colocated `.test.tsx` that renders it and finds the root testID. Done
when the test passes.

## 3. Register it

Frontend-only, in `app/admin/_layout.tsx`:

```tsx
const ADMIN_HOST_SCREENS: AdminHostScreen[] = [
  {
    component: SchedulingPreviewScreen,
    description: "Preview of the new scheduling flow",
    displayName: "Scheduling preview",
    group: "Scheduling",
    name: "scheduling-preview",
  },
];

<AdminProvider /* existing props */ screens={ADMIN_HOST_SCREENS}>
```

Keep the array at module scope. `name` is the URL segment (`/admin/scheduling-preview`), so use
kebab-case and do not reuse a model name.

Backend-declared (per-screen access): add the entry to `AdminApp.customScreens` with
`adminAccess`, and register only `widgets.screens[name]`. Do **not** also list it in `screens`.
`/admin/config` hides a screen the caller cannot open, and a `screens` entry would put the link
back. Done when `/admin/<name>` renders the screen, not the missing-widget placeholder.

## 4. Place it in the sidebar

Never add links in app code. The shell builds the rail:

1. Home and Organizations, with no header.
2. One collapsible section per `group`. Screens and models with the same group share a section,
   screens first.
3. **Models**: models with no group.
4. **Screens**: screens with no group.
5. **Platform**: built-ins only.

Set `group` to the feature name, and reuse an existing group's exact spelling ("AI Observability",
"Billing"). Leave `group` out only for a one-off tool. Ungrouped lists are what make the rail
cluttered. Done when the link sits in the section a teammate would look in first.

## 5. Match every other admin page

- `title` equals the sidebar `displayName`.
- The back arrow goes to Home for a top-level screen (`backHref={routeBase}`) and to the parent
  list for a detail screen (`` backHref={`${routeBase}/comms`} ``).
- `AdminScreenPage` already sits on the admin canvas (`color="transparent"`, `maxWidth="100%"`,
  `padding={0}` are its defaults). Put content in `Card`s.
- No tabs, second sidebar, or Home links inside the screen. The shell owns navigation.
- Root testID `{screen}-screen`, and testIDs on every button and input.

Done when the page header looks like the Todos table header: centered title, back arrow on the
left.

## 6. Admin-only app

The prebuilt `@terreno/admin-spa` cannot take your own screens. For an app that is only the
admin, put the providers and `AdminShellLayout` in the root `app/_layout.tsx` with `routeBase=""`.
Add `index.tsx` (`AdminHome`), `[model]/index.tsx` (`AdminScreenRouter`), `[model]/create.tsx`
and `[model]/[id].tsx` (`AdminModelForm`), and a login route gated by `canOpenAdminPage`. Mirror
`admin-spa/app/`. Each new screen is then one `screens` entry.

## 7. Verify

Use `verify-ui-changes`: sign in as an admin, open the link from the sidebar, check the title and
the back arrow, and collapse and re-open its section. Save a screenshot. Done when the screenshot
shows the link in the right section and the screen's primary action works.

## Guardrails

- Do not add the screen to product tabs or routes just to show it off.
- Do not hand-write sidebar links, and do not pass `customScreens` to `AdminShellLayout` (legacy).
- Do not use `router.back()` for the back arrow; `AdminScreenPage` pushes `backHref`.
- Do not use `screens` for a screen that needs per-admin access.
