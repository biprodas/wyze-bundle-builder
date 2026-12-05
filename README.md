# Wyze Bundle Builder

A multi-step bundle builder for a home security system, with a live review panel. A shopper picks cameras, a plan, sensors and extras in a 4-step accordion, and the "Your security system" panel updates as they go.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui and Zod. Tested with Vitest.

## Run it

Requires **Node.js 22.12 or newer** (developed on Node 24).

```bash
# Clone the repo
git clone https://github.com/biprodas/wyze-bundle-builder.git
cd wyze-bundle-builder

# Install dependencies
npm install

# Start the dev server at http://localhost:3000 (API: /api/bundle)
npm run dev

# Build and run for production
npm run build && npm start

# Run unit tests and lint
npm test
npm run lint
```

## Project structure

```
src/
  app/
    page.tsx              renders the builder
    globals.css           design tokens (Figma values on shadcn colour names)
    api/bundle/route.ts   GET /api/bundle (bonus backend)
  data/bundle.json        products, steps, prices and the seeded initial state
  lib/bundle/             schema, reducer, totals, localStorage persistence (+ tests)
  components/
    bundle/               builder steps, product card, review panel, stepper
    ui/                   shadcn Button and Badge
public/                   product images and Gilroy fonts
```

## How the requirements are met

| Requirement | How |
|---|---|
| Accordion, Step 1 open | One step open at a time; "Next: …" opens and scrolls to the next one. |
| "N selected" | Counts distinct products, so two colour variants of one camera count once. |
| Per-variant quantities | Each colour variant has its own count. The card's stepper edits the selected one; switching colour leaves the others untouched. |
| Review panel | One line per colour variant above zero, grouped as Cameras, Sensors, Accessories, Plan. |
| Steppers in sync, live total | Both steppers edit the same state, so changing one updates the other, the "N selected" count and the total. |
| Data-driven | Everything renders from `bundle.json`, including the seeded starting state. |
| Save for later | Saved to `localStorage` and restored on the next visit. |
| Backend (bonus) | `GET /api/bundle` serves the same data the page renders from. |

## Decisions

- **One reducer, one source of truth** for quantities, the active colour variant and the open step, so the card and review panel can't disagree.
- **Validated data.** `bundle.json` and saved systems are checked with Zod. A broken data file fails the build; stale saved items are dropped.
- **No loading state.** The page reads the catalog on the server (rather than fetching its own API) and is prerendered, so it loads fully drawn.
- **Accessible controls.** The colour variant selector is an ARIA radio group, the accordion uses `aria-expanded`, quantity changes are announced once, and reduced motion is respected.
- **Lighthouse: 100** for Performance, Accessibility, Best Practices and SEO.

## UI choices beyond the brief

- **The selected colour variant is highlighted** (the brief says this styling is optional), and picking one swaps the card photo when that variant has its own photo.
- **A card stays highlighted while any of its colour variants is in the system**, even when the selected one is at 0.
- **Plans use a "Select plan" button,** and the plan line in the review panel has no stepper, since a plan is chosen rather than counted.
- **Collapsed steps show "N selected" on phones only,** as in the mobile Figma, because the review panel is far below there.
- **Save and Checkout confirm inline** under the buttons rather than in a modal.

## Tradeoffs and deviations from the design

- **Prices are consistent rather than copied.** The design's Cam Pan v3 ×2 line doesn't match its unit price, so the starting total is $209.87, not $187.89.
- **"As low as …/mo" is the total ÷ 12**; the design's $19.19 has no clear formula. The plan's first month is included in the single total.
- **Steps 2–4 aren't shown open in the design,** so they reuse the Step 1 card layout.
- **Two colours are darker than the Figma** to meet WCAG AA contrast: the review category headings and the savings message.
- **The Sense Hub is fixed at quantity 1** (disabled steppers, as designed), so it always appears in the review panel.
- **Some colour variants lack full-size photos,** and a few products use SVG illustrations. "Learn More" links are placeholders.

## Known limitations

- A returning shopper briefly sees the default system before the saved one loads (the page is prerendered). A small script that runs before the page renders would remove this.
- Saving is explicit: only "Save my system for later" saves, and the open step isn't remembered. Saving automatically as the shopper builds would be the next step.
- The 28 tests cover logic (reducer, totals, persistence, validation), not components. Playwright E2E and visual regression tests would be next.
- The Gilroy font files would need a licence for production.
