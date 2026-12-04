---
version: 1
slug: "client-src-app-jsx"
primary_target: "client/src/App.jsx"
related_targets: ["client/src/index.css"]
---

## Scope and mode

CareerForge placement analytics dashboard. Operate surface for administrators monitoring the placement workflow across students, recruiters, and coordinators.

## Audience and task

Admins need to see where drives and applications stand, detect handoffs that need attention, and compare outcomes across departments and terms. Student applications, recruiter hiring decisions, and coordinator handoffs are the operational evidence. Dashboard figures are illustrative until connected to verified analytics data.

## Direction contract

THESIS: Make the placement journey itself the organizing structure, so admins can see where students, recruiters, and coordinators move a drive toward an offer. Refuse the category-default wall of isolated KPI cards.

OWN-WORLD: Placement Pathway Map, grounded in campus journey maps and service blueprints. Use role-owned lanes, route lines, stage markers, and clear status labels. Keep the surface light for desk-based review; use deep green for the route, fresh green for completed stages, and warm amber for waiting or blocked handoffs. Use restrained system UI typography and flat surfaces. No geographic metaphor should distort numeric comparisons.

STORY: The admin scans the journey from posted drive through application, recruiter review, interview, and offer; selects a stage to inspect its current queue; then opens the company or student record that needs action. Student, recruiter, and coordinator activity remains filterable and visibly attributed.

FIRST VIEWPORT: A compact product header and term selector sit above a single inline outcome register. The main placement pathway spans the full content width with five connected stages, counts, and role ownership; the current bottleneck is called out in the route. Below it, department comparisons sit beside a short handoff queue. Active drives begin immediately below the fold. On mobile, stages become a vertical route and queues become stacked records.

FORM: Code-led. The user selected Placement Pathway Map (Impeccable pick) from the direction round. Signature interaction: selecting any pathway stage filters the handoff queue and drive records, with the selection announced accessibly. Motion: one short route progression on load and a restrained stage-selection transition; content is visible by default and reduced-motion users receive the still state. Direction seed: 0f621809.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Open decisions

The dashboard's analytics figures are illustrative sample content; no verified placement dataset or metrics endpoint was supplied.
