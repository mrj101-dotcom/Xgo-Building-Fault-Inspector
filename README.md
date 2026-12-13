# Xgo Building Fault Inspector v1.0

Manual photo inspection and engineer report tool for construction — idea 5 from the 12 Claude Code use cases Joel picked (AI-driven engineering), built as an honest manual tool.

## What it does

- Upload a photo of a wall or slab (local only, in-browser, nothing sent anywhere), or use the built-in demo wall photo.
- Tap the photo to place a fault marker, then record:
  - Fault type: Crack, Honeycombing, Leak / water ingress, Efflorescence, Delamination, Corrosion
  - Severity: Low, Medium, High, Critical
  - Size / length, location, and notes
- Markers are numbered on the photo, colour-coded by severity, listed, filterable by type or Critical-only, and deletable.
- Summary counts (total, High, Critical, fault types) and recommended next steps generated from the severities you entered.
- Generate a printable inspection report (Print / save as PDF), export the inspection as JSON, or copy a short summary.

## Honest limits — read this first

- **No AI detection.** This app does not detect faults automatically. There is no image analysis, no model, and no automatic diagnosis. Every fault is marked by a human inspector.
- **Not structural advice.** A qualified engineer must verify every finding before any repair, safety or cost decision.
- Photos stay on the device. No account, no network calls, no external resources.
- Next steps are general inspection prompts only, not a repair specification.

## How to use (phone)

1. Fill in the inspection details (project, client, inspector, date, element, location).
2. Upload a photo, or tap "Use demo wall photo".
3. Tap the photo where the fault is, choose the fault type and severity, add size / location / notes, tap "Add marker". Repeat for each fault.
4. Check the summary and next steps.
5. Tap "Generate report", then "Print / save as PDF" or "Export JSON".

## Files

- `index.html` — single-file app, no build step, no external resources
- `test.js` — jsdom regression tests (`node test.js`)
- `README.md` — this file

## Tests

Run `node test.js` — jsdom tests, 0 JS errors expected.

## Price

Suggested: US$19. Single-purpose app, separate from all other Xgo apps.

---
© 2026 Joel Garland / Xgo — All rights reserved. Do not copy, redistribute or use commercially without permission.

## Contribute

Want to help add to this project? See [CONTRIBUTING.md](CONTRIBUTING.md). Contributions are welcome via pull request and are licensed to Joel Garland / Xgo — see CONTRIBUTING.md for details.
