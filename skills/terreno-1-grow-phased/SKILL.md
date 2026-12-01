---
name: terreno-1-grow-phased
description: Grow for work already known to ship as separate deliveries (stacked PRs, staged rollout, ordered cutover). Runs terreno-1-grow with phased delivery fixed up front and writes one master IP holding the shared objective, decisions, phase order, and dependencies, plus a section per phase with its scope, tasks, exit criteria, what must keep working, and PR base, so a fresh agent handed the IP and a phase number can build and verify that phase. Use when the user asks to plan phased, multi-PR, or staged work; use terreno-1-grow for work that lands in one PR.
---

# Grow phased — shape work that ships in phases

Choose this entry point when the requester already knows the work needs separate
deliveries. It runs [Grow](../terreno-1-grow/SKILL.md) end to end with the differences below.
Everything not listed here is Grow's procedure, unchanged.

Read Grow's references first, especially
[phased IPs](../terreno-1-grow/references/plan-format.md#phased-ips) and
[when an earlier phase changes](../terreno-1-grow/references/plan-format.md#when-an-earlier-phase-changes).

## Differences from Grow

1. **Delivery is phased.** Do not ask whether to phase. Grill the phase boundaries
   instead: what each phase delivers, their order, and what must work before the next
   phase begins. A boundary is a fundamental decision for the phases it shapes.
2. **Write one master IP.** Follow [phased IPs](../terreno-1-grow/references/plan-format.md#phased-ips):
   shared objective, decisions, phase order, and dependencies at the top; one section per
   phase with its scope, tasks, exit criteria, Keeps working proofs, branch, and PR base.
   Once research is done, run the cleanup pass: consolidate repeated context into the
   shared sections and keep phase-specific detail in its phase.
3. **Grill per phase.** An earlier phase can proceed when it is viable under either
   outcome of a decision that belongs to a later phase. That decision blocks only the
   later phase. A [provisional draft](../terreno-1-grow/references/grilling.md#provisional-drafts)
   is often the clearest way to show a proposed phase order.
4. **Cut per phase.** The cut also attacks each phase's end state: what works at the end
   of the phase, and whether its evidence is enough to advance to the next (the phasing
   axis in [cutting](../terreno-1-grow/references/cutting.md)).
5. **Approve per phase.** The approval brief shows the `## Phases` table under the plan.
   The human may approve an earlier phase while a later one stays `BLOCKED` on a
   decision or cut finding confined to it. `## Sign-off` records status per phase.
6. **Hand off one phase at a time.** Emit `PASS` with `next: pick` and `phase: <n>`, the
   first approved phase. Pick and Roast build and prove only that phase's tasks against
   its exit criteria; Brew opens that phase's PR against its PR base.

## Test for a good phased IP

When Phase 1 changes after Phase 2 is underway, a fresh agent with only the IP must be
able to confirm Phase 1 is still independently deployable, carry its latest changes into
Phase 2, and confirm Phase 2's diff against Phase 1 still contains only Phase 2's work.
If the IP cannot support all three, it is not ready for approval.
