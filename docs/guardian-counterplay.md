# Guardian counterplay (standard Expedition)

The ordinary opponent builder and guardian opening-stat curve remain unchanged. Existing Boss Rush and Endless legacy mechanics remain unchanged. In standard Expedition only, a signature attack records its targets 1.5 seconds before its original impact deadline. A defeated marked target is not silently replaced. The UI highlights marked tiles, describes the incoming effect, and offers a short preparation hint. Older saved results with name/time only continue to replay using their recorded warnings and combat outcomes.

| Guardian | Predictable counterplay |
| --- | --- |
| Thorncrown | The weak ally to heal and any already-fallen escort eligible for its once-per-fight revival are marked at warning time. Finish the marked ally before impact to deny its heal. A newly defeated escort after the warning isn't revived by that particular pulse. |
| Vorrak | Inferno still burns all marked allies. A shield that remains at impact reduces that pulse's burn by 25%; cleansing removes burn. Its existing second life remains. |
| Iskar | Whiteout marks the weakest player and the guardian. The first pulse grants armor; later pulses gain armor only if the prior shield survives until impact. Breaking the shield denies armor growth. Total extra armor remains capped at 12. |
| Nhal | Marks the two weakest allies for poison/curse and highest-ATK carry for silence; ward or cleanse. |
| Arcturion | Marks up to three weak targets for chain strikes. Slow, freeze and stun prevent an affected enemy ally from receiving Overclock acceleration. Cast progress never becomes later due to the acceleration. Pulse timing remains 5/10/14/18 seconds, etc. |
| Oryxis | Starfall and the one-time Eclipse mark living allies before impact. Shields absorb the former's damage; ward or cleanse counters silence. Eclipse remains a brief invulnerability phase. |

If the guardian is frozen, stunned or silenced at impact, its signature is modestly weakened (25% reduction to applicable magnitude or duration), not automatically cancelled. Killing the guardian still cancels unresolved warnings. No global ability, relic, damage, enemy formation or day scaling formula is changed. A marked, defeated target cannot be healed or hit by the corresponding signature.

## Verification

- Existing guardian schedule, opening-budget, deterministic warning, Eclipse and cancellation fixtures pass.
- Added target-set/impact-receipt verification and shield mitigation fixture.
- 96 matched synthetic boss encounters (16 per region, days 10 and 20) with the same player and normalized enemy: baseline versus updated wins 22 vs 21, one outcome changed, five regions unchanged. Corresponding 96 ordinary encounter results are byte-for-byte identical. These are bounded engineering fixtures, not a proof of human difficulty parity.


Combined v0.15.0 integration check (including capped-shield targeting and new report telemetry): 216 same-player, normalized standard boss/ordinary pairs across all six biomes, days 10/15/20 and 12 seeds. Ordinary wins were 140/216 in both versions (all match outcomes preserved); guardian wins 75/216 → 76/216 (one changed Abyssal outcome). All 216 sampled late normal squads retained six monsters. This validates preservation of the existing difficulty direction, not equal championship probabilities.
