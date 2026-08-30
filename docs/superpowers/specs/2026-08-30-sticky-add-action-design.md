# Sticky add-item action

## Goal

Keep `Pridať vec` / `Add item` reachable throughout packing without covering the list or implying that item creation is the primary workflow.

## Placement

- Move the existing add-item action from the page footer into the sticky app header.
- Place it at the far right of the header actions, after the progress text and ring.
- Use the same placement on mobile and desktop.
- Remove the footer copy so there is only one add-item control.

## Appearance

- Render a compact 32 × 32 px circular button with a centred plus.
- Use the existing All Packed blue as a restrained action colour.
- Preserve the header's current height, spacing rhythm, translucent background, and progress treatment.
- Keep enough separation between the progress ring and button that they do not read as one control.
- Provide clear pressed and keyboard-focus states without adding a label inside the constrained mobile header.

## Behaviour

- The button remains visible because the existing header is sticky.
- Activating it opens the existing item dialog; form behaviour and persistence do not change.
- The button uses the localized accessible name `Pridať vec` or `Add item`.
- The dialog stays above the sticky header and the button cannot be activated through the modal backdrop.

## Scope

This change only moves and restyles the existing action. It does not change the item form, recommendation logic, storage, footer utilities, progress calculation, or header logo.

## Verification

- Add structural tests for one add-item control in the header and none in the footer.
- Verify the localized accessible name and existing dialog opening path.
- Run the full test suite.
- Inspect the real interface at 390 × 844 and 1200 × 900, including focus, pressed, and open-dialog states.
- Confirm the header does not wrap or crowd at 320 px width.
