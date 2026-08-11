# All Packed icon system

## Goal

Replace the deployed preset and trip-detail glyphs with the exact Lucide icon system used by the approved `Pakuj packing app design (1)` reference.

## Source and delivery

- Use the same Lucide icon names as the reference export.
- Vendor only the required SVG files in the repository. The app must remain static, offline-capable, and free of runtime CDN dependencies.
- Render the SVG silhouettes through CSS masks so every icon follows the chip's state colour exactly.

## Icon mapping

Presets use `backpack`, `building-2`, `globe`, `briefcase`, `mountain-snow`, `mountain`, `footprints`, and `umbrella`.

Trip details use `calendar-days`, `plane`, `car`, `snowflake`, `sun`, `laptop`, `camera`, `tent`, `footprints`, `mountain`, `mountain-snow`, `waves`, and `baby`.

## Visual behaviour

- Preset icons are 15 × 15 px.
- Trip-detail icons are 13 × 13 px.
- Icons remain optically centred and cannot shrink inside a chip.
- Selected presets use the chip foreground colour.
- Unselected presets use the reference neutral grey.
- Trip-detail icons use their category colour; inactive icons retain the reference's quieter opacity.
- Keep the existing All Packed logo unchanged. This pass changes only preset and trip-detail chips.

## Implementation boundary

Replace the Unicode icon map and its text rendering with a small local SVG-mask renderer. Do not change trip recommendation logic, labels, chip order, layout, or persistence.

## Verification

- Add a structural test that all referenced icons resolve to local assets and that no Unicode fallback remains.
- Run the full test suite.
- Compare 390 px mobile and desktop screenshots against the approved reference.
- Regenerate the public README screenshots and social preview because they contain these controls.
- Verify the production deployment at `allpacked.virpo.io`.
