---
name: CareerForge
description: Placement operations, organized around each drive's journey to an offer.
colors:
  forest: "#183c3a"
  ink: "#233330"
  muted: "#596e64"
  quiet: "#697d73"
  line: "#dce5de"
  paper: "#fffefa"
  ground: "#f4f7f2"
  pathway: "#eaf1e7"
  leaf: "#2c6d4b"
  amber: "#a8722d"
  lavender: "#7868a2"
  terracotta: "#bd664d"
typography:
  display:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(23px, 2.1vw, 30px)"
    fontWeight: 700
    lineHeight: 1.14
    letterSpacing: "-0.8px"
  body:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "10px"
    fontWeight: 700
    letterSpacing: "0.7px"
rounded:
  xs: "3px"
  sm: "4px"
  md: "6px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.leaf}"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  input-search:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "34px"

---

# Design System: CareerForge

## Overview

**Creative North Star: “The Placement Pathway Map”**

CareerForge makes campus hiring legible as a shared journey. The admin overview follows a drive from opening through student applications, recruiter review, interviews, and offers. Route markers connect activity to the role responsible for the next step, so the dashboard reads like an operating map rather than a collection of unrelated reports.

The surface uses a light, paper-like field, deep green navigation, and restrained botanical greens for active progress. Amber, lavender, and terracotta distinguish review, interview, and offer states. Compact system typography and thin rules keep the dense operations data easy to scan. All current figures are explicitly illustrative.

**Key Characteristics:**
- Placement stages are the main organizing structure.
- Role ownership is visible beside each handoff.
- Flat, lightly layered surfaces keep comparisons clear.
- The pathway becomes a vertical route on narrow screens.

## Colors

The palette pairs deep campus green with soft green-gray surfaces and quiet status colors.

### Primary
- **Campus Forest** (`{colors.forest}`): Fixed workspace navigation and the strongest brand surface.
- **Leaf Green** (`{colors.leaf}`): Selected pathway stage and primary progress state.

### Secondary
- **Warm Amber** (`{colors.amber}`): Recruiter review and waiting state.
- **Soft Lavender** (`{colors.lavender}`): Interview state.
- **Muted Terracotta** (`{colors.terracotta}`): Offer state.

### Neutral
- **Ink** (`{colors.ink}`): Main text and headings.
- **Muted Green Gray** (`{colors.muted}`): Supporting copy.
- **Quiet Green Gray** (`{colors.quiet}`): Secondary labels.
- **Divider** (`{colors.line}`): Thin section and table rules.
- **Paper** (`{colors.paper}`): Content surfaces.
- **Ground** (`{colors.ground}`): Page background.
- **Pathway Wash** (`{colors.pathway}`): Route panel background.

### Named Rules
**The Role-Color Rule.** Use stage colors to distinguish workflow states; keep status labels present so color is never the only signal.

## Typography

**Display Font:** UI sans-serif system stack  
**Body Font:** UI sans-serif system stack  
**Label/Mono Font:** Same system stack; numeric values use tabular figures.

**Character:** Compact, neutral system typography gives the data a direct operational voice. Larger headings are reserved for page identity and section hierarchy.

### Hierarchy
- **Display** (700, `clamp(23px, 2.1vw, 30px)`, 1.14): Page title.
- **Title** (700, 15px, default line-height): Dashboard section headings.
- **Body** (400, 11px, 1.5): Supporting descriptions and readable metadata.
- **Label** (700, 9px, 0.7px letter spacing): Small register and navigation labels.

### Named Rules
**The System-Voice Rule.** Use the system UI stack throughout; let size and weight establish hierarchy instead of introducing a display face.

## Layout

The desktop shell uses a 250px fixed sidebar and a centered content region capped at 1370px. The page content has 34px horizontal gutters on wide screens. Sidebar controls switch between Overview, Placement pathway, Placement drives, Role activity, and Department outcomes views. At 1120px the sidebar narrows and the comparison and handoff areas stack. At 760px the sidebar becomes a slide-in drawer, the journey changes to a vertical route, and the drive table becomes stacked records. At 390px gutters and labels tighten for small phones. The dashboard uses thin dividers and compact 4–24px spacing rather than floating KPI cards.

## Elevation & Depth

Most content is flat and separated with tonal backgrounds and thin borders. Shadows are reserved for floating or interactive elements: the active navigation inset, keyboard/focus treatment, notification popover, mobile drawer, and route marker separation.

### Named Rules
**The Flat-By-Default Rule.** Use tonal layers and borders for resting content; reserve shadows for overlays and state cues.

## Shapes

Inputs, navigation, and content sections use mostly 3–6px corners. Circular route markers and avatars are the only recurring round forms. Thin borders define panels; the outcome register and report sections use horizontal rules instead of card outlines.

## Components

### Buttons
- **Shape:** Compact 4px corners.
- **Primary:** Leaf green with white text; compact 8px by 12px padding.
- **Hover / Focus:** Shift to a deeper green-toned background; all keyboard focus uses a visible 3px amber outline with offset.
- **Secondary:** White or transparent background with a thin green-gray border.

### Chips
- **Style:** Small stage labels with a pale state tint, matching text color, and a leading status dot.
- **State:** Green for open/application activity, amber for review, lavender for interviews, terracotta for offers.

### Cards / Containers
- **Corner Style:** Primarily square-edged, with 3–6px corners where controls need grouping.
- **Background:** Paper for reporting regions; a pale green wash for the signature journey.
- **Shadow Strategy:** Flat at rest; see Elevation & Depth for overlay exceptions.
- **Border:** Thin horizontal rules distinguish report sections.
- **Internal Padding:** Common section padding is 13–19px, adapting down to 10–14px on phones.

### Inputs / Fields
- **Style:** White field, thin green-gray border, 4px corners, compact height.
- **Focus:** Green border with a soft green focus halo; global keyboard focus remains clearly visible.

### Navigation
- **Style:** Fixed dark green desktop sidebar with light labels; selected route gets a warm inset marker and translucent fill.
- **Mobile:** Off-canvas drawer with scrim, opened from the top bar.
- **Admin role switcher:** The profile control opens a compact menu for Student, Recruiter, and Coordinator workspaces.

### Placement Pathway
Five connected stage markers form a horizontal route on desktop and a vertical route on mobile. Each stage displays its count, label, and responsible role. Selecting a stage filters both the drive list and handoff queue.

### Analytics Charts
The admin overview pairs a labeled weekly offer trend with a donut breakdown of drive types. Use direct labels and a restrained green, amber, and lavender palette. Keep both charts visibly marked as illustrative until connected to verified data.

## Do's and Don'ts

- Do make stage ownership and status explicit.
- Do label demonstration figures as illustrative.
- Do keep the placement route as the dominant organizing element.
- Do adapt route and record layouts for narrow screens.
- Don't rely on status color without a text label.
- Don't split the page into unrelated hero KPI cards.
- Don't present illustrative figures as verified live analytics.
