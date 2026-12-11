# Gilded Covenant — Mythbound visual system

## Reference selection
Consulted Game-Dev-Toolkit knowledge/INDEX.md, curated UI library INDEX/USAGE, godot-ui.md, web-ui.md, obsidian-ui.md, docs/TEMPLATE_LIBRARY.md, MENU_VARIANTS.md and UI_TEMPLATE_CONTRACT.md. Adopted **conceptual** inspiration from Kenney Adventure/RPG (fantasy surfaces, loot hierarchy), Pixel Fantasy UI (compact game cards), shadcn/ui and Tabler (structured dark interfaces), Obsidian Border/ITS (readable structured fantasy panels), and the toolkit Main Menu Hero Split and character stats/shop focus compositions. These are references only: no upstream files, fonts, screenshots, libraries or assets copied; current upstream licensing was not independently audited because no imports were made.

## Design system
- Charcoal/forest slate: #101317 background, #1d2328 panel, #303a40 raised surface; antique gold #edc782 primary action and currency, teal #8bc5b2 progress, coral #f2a49a danger. Rarity colors stay unchanged. System UI body and Georgia headings, no web fonts.
- Main menu: Hero Split on wide screens, compact stacked layout on narrow screens. Primary continue/new, secondary destinations, progression section. Original inline SVG glyphs plus text labels.
- Setup: three-stage mode/trainer/region selection, all choices visible together and unchanged action contracts, selected gold rim and region-specific artwork.
- Run board: same reserve-first formation, five creature/one item merchant, two-column desktop and stacked compact phone. HUD color + glyphs and text; rarity rims, separate item tint, named lock controls and existing merge previews. Existing income and tier values retained.
- Battle: same automatic simulation/playback, stronger opponent/player visual separation, active speed indicator, inline win/loss outcome. Inspector uses existing side drawer/bottom sheet with consistent stats and ability hierarchy.
- Settings, codex, records and dialogs share tokens, borders, typography and focus styling. High-contrast and reduced-motion remain supported. No new animation loops.

## Integration and verification
Existing data-act values, state, save schemas, engine and asset cache inventory preserved; icon buttons retain text or accessible names. New CSS is layered over existing proven compact sizes. Tests retain the original 320x667, 390x844, 1024x768, 1280x720 Chromium/WebKit overflow and offline scenarios, with home/inspector screenshots and HUD/item/speed state assertions. No physical iPhone or real-device performance measurements. v0.4.4 CI passed. v0.5.1 adds density-first setup grids, single settings view, tutorial grid and scrollable records without pagination; current checks pending.

## Opposing battle arena (v0.5.1)
Player left and enemy right, each 3 columns × 2 rows, with original creature sprites above compact level/attack/HP and status indicators. The supplied screenshot is compositional inspiration only; no third-party assets or sounds copied. Audio synthesizes element-specific casts and combat-event effects locally using the existing Web Audio context. Eight-voice cap and per-event/second throttling prevent burst overload. Physical device audition and current CI remain outstanding.

## Touch formation gestures
Dedicated touch event handling starts only on owned formation cards, suppresses native scroll/callout during the gesture, explicitly routes taps to inspection, and uses the same drop hit-testing and move transaction as mouse input. Touch tests distinguish native Chromium input from synthetic WebKit drag fixtures; physical iPhone playtesting remains necessary.

## Stat feedback (v0.5.1)
Green gain/red loss overlays use signed whole-number deltas and stat abbreviations, anchored to the actual creature across purchases, merges, formation changes and battle state updates. Cooldowns use integer milliseconds when necessary rather than rounded seconds. Live battle inspection pauses playback. Unplaced shop values exclude position/synergy bonuses; archive values are unmodified. Reduced motion keeps the label readable without translation.

## Region difficulty, open preparation and ability charge (v0.5.1)
Region cards show difficulty and enemy-stat percentage. The reserve and active formation use the same open sprite/shadow and colored stat chips as battle, retaining drag slot identities. Jade marks an owned shop family; gold means automatic evolution on purchase. Ability bars are driven by engine-recorded charge start/ready timestamps and reset on casts, rather than representing health. Health remains numeric. Old replays estimate cooldown from cast logs.

## Distinct game modes (v0.5.1)
Four two-column mode cards with full descriptions. Classic advertises its post-victory Endless unlock; no separate Endless or rating-based mode. Optional seed input remains. Historical records and saved legacy modes remain supported.

## Trainer roster (v0.5.1)
Ten selectable trainers, two columns on narrow phones and five columns on wider screens; full selected ability remains in the summary. Preparation trainer label opens the ability overlay. Legacy IDs and portraits remain stable; no new screen or asset dependency.

## Obsidian Atlas (v0.5.2)
The refreshed palette uses obsidian navy (#0d1119), raised slate (#2d384a), parchment brass (#e9c58b), jade (#92d1b7) and coral (#f1a39a). Toolkit Hero Split informs the home composition, Detail First informs creature inspection, and the compact shop/searchable-list contract informs merchant and archive hierarchy. Kenney Adventure/RPG and Pixel Fantasy UI are visual references only; no third-party code or art is imported. Local region SVG provides the home backdrop. HUD progress uses a non-interactive fill beneath the existing numbers. Income details reuse the modal and existing calculation. Existing five-creature/one-item shop, touch swap targets, battle positions, cooldowns, whole-number stats and offline save contracts remain unchanged. The archive uses ten selectable trainer IDs, not the full legacy array. Previous v0.5.1 CI succeeded; current visual regression checks pending.

## Timing display (v0.5.3)
All player-facing time values use seconds (including fractional seconds as needed). This supersedes the earlier millisecond display convention; internal millisecond stat snapshots and integer point values stay unchanged.

## Active evolution placement (v0.5.4)
When matching active creatures and reserve copies merge, retain the active creature's formation slot and prioritize consuming reserve copies. Cascades follow this rule at each stage. Bench-only merges stay on reserve. No new UI or save schema.

## Resale and bonus scrolling (v0.5.5)
Inspector shows accumulated gold investment and a single 40%-rounded-down sale value. The bonuses overlay has a fixed close/header area, independently scrollable content, and locks/restores underlying document scroll. Flat-stat relic descriptions identify unlimited copies; capped relics are excluded from shop rolls.

## Endless and merchant progression (v0.5.6)
Merchant tier badge opens the existing detail modal for current rarity odds and next automatic upgrade. Endless multiplier is shown beside the region in the formation header. Shop still has five creature offers and one item; owned family weighting supplements existing jade/gold cues.

## Evolution ability ranks (v0.5.7)
Creature inspection displays the retained family ability name and rank (matching stage). The description shares the engine's rank-scaled values; awakening branches retain the ability even if their element changes. Wisp inspection identifies Burst. No additional screens or controls.

## Tactical depth (v0.6.0)
Formation column headers align with canonical depth and mirrored battlefield ordering. Inspector has a family passive section. Shop relic cards display rarity; Bonuses has a collapsible set checklist. Battle report reuses independently scrolling modal. Existing local artwork is retained; evolution adds a reduced-motion-aware pulse and synthesized merge cue. Custom simulation exposes per-side trainer, relic and numeric bonuses.

## Battle playback controls (v0.6.1)
Five stable touch targets: Pause/Resume, 1×, 2×, 4× and Skip. Only the playing speed or explicit pause is highlighted, with aria-pressed state. Selecting a speed resumes and remembers it; temporary modal/background suspension does not change manual pause. Clock/progress update independently of battlefield effects; Skip resolves into the ordinary battle report and next-round action even if optional visual rendering fails.

## Illustrated creature pilot (v0.6.2)
Twelve original transparent semi-cartoon WebP sprites use stable creature IDs and existing SVG wrappers. Remaining forms retain SVG fallback. No scene, labels or UI mockups included in runtime assets.

## Illustrated creatures batch 2 (v0.6.3)
Adds Cinderhorn, Ashmoth, Pyrebeak and Reefling stage 1–3. Total 24/135 illustrated; other forms retain fallback. Same right-facing transparent WebP convention.

## Illustrated creatures batch 3 (v0.6.4)
Adds Tidejaw, Shellwarden, Mistfin and Briarling stage 1–3. Total 36/135 illustrated; other forms retain fallback. Same right-facing transparent WebP convention.


## Creature rarity hierarchy (v0.7.2)
Creature rarity now uses explicit filled markers, tinted surfaces and high-contrast inset rims: Common #c5d0df, Uncommon #4de48a, Rare #53a9ff, Epic #c47aff, Legendary #ffb536, Mythical #ff638f, Celestial #fff3a5. Compact formation/battle badges show 1–7 separately from evolution stage; the inspector spells out rarity and rank. Merchant outer ownership and merge affordances stay independent of the inner rarity card. Effects are static CSS paint, not extra layout rows or animation loops; retain accessible names and focus/drag indications. No asset or engine changes. Actual browser/device visual checks remain separate.


## Compact ability stat chips (v0.7.3)
Add a third, typed, color-coded stat chip to creature displays. Values come from the shared engine abilityPreview/abilityValues rules, not parsed description strings. Exact meaning is in the title and accessible name; narrow portrait battle and bench use a second compact row, landscape remains one row. Conditional synergy and target mitigation are excluded from baseline previews. No new art, animations or runtime dependencies.
