---
name: ui-smell-check
description: >-
  Check a Terreno screen, component, design, or UI rule for LLM UI smells: decoration and
  copy that exist to look impressive rather than to orient the person using it (monospace
  eyebrows, copy that leaks the stack or the prompt, always-on status badges and pulsing
  dots, violet gradients and glass blur, cards inside cards, emoji labels, marketing verbs,
  hints that repeat their button, and the cream-and-serif "tasteful AI" look). Run it after
  designing or building any UI, before calling the UI done, and whenever you write or change
  a UI rule, guideline, design brief, or component default. Not for accessibility (use
  accessibility-testing) or light/dark contrast (use audit-color-schemes).
metadata:
  internal: true
---

# UI smell check

Every pixel has to be motivated. An animation, gradient, border, badge, or sentence earns
its place only when it tells the person where they are, what state something is in, or
what to do next. If a choice exists only to show that its author knew how to make it,
delete it.

The full source essay, with the reasoning behind each smell, is
[`references/llm-ui-smells.md`](references/llm-ui-smells.md). This file is the working
checklist.

## When to run it

| Moment | Mode | What you check |
| --- | --- | --- |
| After designing a screen (canvas artboard, mockup, spike) | Design check | The design, before it becomes a plan task |
| After building or changing UI, before Roast / Brew / "done" | Build check | The changed files and the rendered screen |
| Writing or changing a UI rule, guideline, skill, design brief, or component default | Rule check | The rule text itself |
| Asked to audit an app | Audit | Every frontend package |

A design or build check passes when every candidate is either fixed or recorded as
**motivated** with one sentence saying which state or hierarchy it communicates.

## The smells

Each smell has a pass condition and a Terreno-specific fix. "Copy" means any string a
person reads: headings, labels, button text, helper text, empty states, toasts, errors,
placeholders, accessibility labels.

### 1. Eyebrows and tactical furniture

- **Fails:** a small uppercase, letter-spaced, or monospace label above a heading or card
  (`01 — OVERVIEW`, `// SYSTEM STATUS`, `MODULE 03`); numbered section prefixes.
- **Passes:** the heading alone says what the section is. Monospace only for real code,
  IDs, serial numbers, keys, or terminal output. Uppercase only for established
  conventions such as table column headers.
- **Fix:** delete the eyebrow. Use `Heading` size for hierarchy. An optional `eyebrow`
  prop (for example the blocks `card` eyebrow) is for a genuine category the reader
  needs, never decoration.

### 2. Leakage: copy about the builder, not the reader

- **Fails:** copy that describes the stack, build, architecture, prompt, or roadmap
  (`Built with Expo`, `Processed client-side`, `Real-time sync via websockets`,
  `Invitations will be available in a future release`); the server's state instead of the
  person's (`Your upload is in the queue`, `Not processed yet`); a database field or enum
  turned into a label (`relation: known` → `Save as known people`).
- **Passes:** copy talks about the person's task in their words. Developer tools whose
  readers are developers (admin AI observability, Sync Lab) may name technical concepts
  their readers act on.
- **Fix:** rewrite from the reader's side (`Uploading…`, `Ready in a few minutes`). Hide a
  control that does not work yet instead of shipping it disabled with a roadmap note.
  Map enum values to human labels at the edge.

### 3. Fake telemetry: badges and pulses for normal states

- **Fails:** a `Badge` or dot for a state that is normal and perpetual (`Active` on a
  signed-in profile, `Online`, `Verified` on your own logo, `Live`, `Synced`, `Ready`);
  any looping animation (`Animated.loop`, `withRepeat`, CSS `pulse`) on something not in
  flight.
- **Passes:** badges mark exceptional or non-default state (`Offline`, `Error`,
  `Voided`, `Syncing (3 left)`, `Staging`). Animation runs only while a process is in
  flight (`Spinner`, `Skeleton` while loading) and stops when it ends.
- **Fix:** render the badge only in the exceptional branch
  (`{isOffline ? <Badge status="error" value="Offline" /> : null}`).

### 4. Purple / aurora monoculture

- **Fails:** an indigo or violet accent nobody chose (`#6366f1`, `#8b5cf6`, `#7c3aed`),
  diagonal gradients, glow shadows, glass blur (`BlurView`, `backdropFilter`), blurry
  background blobs.
- **Passes:** colors come from the app's theme tokens: neutrals plus one deliberate brand
  accent. Terreno's defaults are teal `primary` and gold `accent`; an app overrides them
  with `setPrimitives`, never with literals in screens. Gradients only where they encode
  something (a skeleton shimmer, a chart's value scale).
- **Fix:** replace the literal or gradient with a flat theme token (`color="primary"`,
  `theme.surface.*`). Use `Card`'s single shadow; do not add glow.

### 5. Fingernail cards and card inception

- **Fails:** a `Card` (or any bordered, rounded, shadowed `Box`) inside another; a grid of
  identical cards for content that is really a list; pill tabs sticking out of a card
  edge.
- **Passes:** one container level. Inside it, structure comes from `gap`, `Heading`
  sizes, `Divider`, and `DataTable` / list rows. The primary workspace is large; secondary
  details are compact.
- **Fix:** flatten the inner card to a `Box` with spacing, or a row in a list or table.

### 6. Emoji and icon over-decoration

- **Fails:** emoji in headings, buttons, nav, toolbar labels, or bullets (`🚀 Fast`,
  `✨ New`, a `🔗` toolbar button); icons on every list item for color.
- **Passes:** no emoji in controls or headings. Icons come from the one icon set
  (`Icon` / `IconButton` / `iconName`, FontAwesome 6) and each one clarifies an action or
  status. Emoji are fine as user content (messages, reactions, the `EmojiSelector`
  palette).
- **Fix:** swap the emoji for `iconName` with an accessibility label, or drop it.

### 7. Performative copy

- **Fails:** *elevate, supercharge, unleash, streamline, empower, unlock, transform,
  seamless, intuitive, cutting-edge, next-generation, effortless*; "It's not just X — it's
  Y"; slogans on a login screen; greetings that carry no information (`Welcome back! ✨
  Ready to…`); a hint that repeats its button (`[Add a reference]` + "Add a reference
  to…"); a disabled button whose label is an instruction (`[Select items to import]`).
- **Passes:** literal nouns and verbs (`Projects`, `Assign bugs and track progress`). A
  button names its action; a disabled button keeps its action label and explains the
  missing precondition only when it is not obvious from the screen.
- **Fix:** cut to the noun or verb. Delete hint text the label already says. Use
  `Button` `disabled` with the action label (`Import`) and, if needed, one short
  `helperText` or `tooltipText` naming what is missing.

### 8. The "tasteful AI" over-correction

- **Fails:** cream or oatmeal paper backgrounds (`#FBF9F5`), editorial serif headings
  (Fraunces, Playfair, Cormorant, DM Serif) with a display mono (JetBrains Mono, Space
  Mono), terracotta / clay / sage accents, `//` on headings, when the product is not an
  editorial or craft product.
- **Passes:** the type and palette fit the domain and the brand the human chose. Terreno
  apps use the theme's `font.primary` / `font.title` unless the brand says otherwise.
- **Fix:** go back to the brand tokens; if there are none, ask what the product is and who
  uses it before picking a look.

## Build and design check

1. **Scan the changed files.** From the repo or app root:

   ```bash
   bun $SKILL/scripts/scanSmells.ts <changed dirs or files>
   ```

   `$SKILL` is this skill's directory. It prints a `smell | file:line | rule | match`
   table of candidates (eyebrow patterns, leaking words, loops and pulses, gradients,
   blur, glow, violet and cream hexes, nested cards, emoji in copy, marketing verbs,
   greeting filler, editorial fonts). Add `--json out.json` to keep it. Tests, e2e,
   generated SDKs, and `dist` are skipped. The scan cannot read meaning, and it sees card
   nesting only within one file, so smells 2, 3, 5, and 7 also need step 2.
2. **Read the copy as the person using it.** Open each changed screen in the running app
   (launch it as `verify-ui-changes` says) or the design artboard. Read every string on
   it and ask, for each element: *does this tell them where they are, what state it is
   in, or what to do next?* Check especially: badges on default states, disabled buttons,
   helper text under buttons, empty states, the login screen, and anything describing
   how the app works.
3. **Decide each candidate.** Fix it, or record it as motivated with one sentence. Do not
   leave a candidate unexplained.
4. **Report** in the PR or stage result as a table, most severe first:

   | file:line | smell | what | fix / why kept |
   | --- | --- | --- | --- |

## Rule check (writing UI rules, guidelines, briefs, defaults)

When you write or change anything that will shape future UI (a `.rulesync` or
`.cursor` rule, a skill, a design brief, a component's default prop, a theme default, a
codegen template, a demo story others copy):

1. Read the new text against all eight smells. A rule must never require or recommend a
   smell: no "add a status badge to every card", "label sections with an uppercase
   eyebrow", "use a gradient header", "add an emoji to each nav item", "write energetic
   copy".
2. Defaults matter most, because every app inherits them. A component default that adds
   decoration (a gradient ring, a looping animation, an always-on badge, a greeting title)
   needs an opt-in prop instead.
3. Where a rule touches copy, badges, color, containers, icons, or motion, state the
   smell's pass condition in the rule, or link this skill.
4. Example snippets in rules and docs are copied verbatim by agents. Make them pass the
   check too.

## Audit (whole app)

1. Run the scan over every frontend package (`ui/src`, app `app/` and `components/`,
   admin and demo packages).
2. Launch the app, sign in, and screenshot the main flows (login, first-run modals, the
   primary list and detail screens, settings, admin). Read every string per step 2 above.
3. Triage scanner candidates: drop the ones the code shows are motivated, keep the rest.
4. Report one table ranked by reach: a smell in a shared component or default (every app
   inherits it) outranks one in a single screen, which outranks one in a demo story.
   Split into **fix now** and **later**.

## Summary rule

> If a design choice only exists to announce that the creator knew how to make it, delete
> it. Build tools that get out of the way.
