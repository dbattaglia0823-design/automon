# 0.13.0 · Party synergies

## How to play

A run still reveals four elemental packs before trainer and region selection. The first three new recruitment offers favor the least-shown elements **eligible at the rolled rarity**; locked creatures count as displayed. The last two slots on a fully refreshed shelf are unrestricted, so they can offer duplicates. Recruiting one element is still a valid choice: the shop does not require buying different colors. Rarity odds, the owned-family selection weight, prices, merge counts and 20-win Expedition target are unchanged.

Elemental mentors give the full listed permanent improvement to orthogonal neighbors of **any** element and half to distant allies of their own element. No bonus for diagonal neighbors of another element. For example, put EmberRam next to the Water tank TideSerpent to train it for +6 permanent ATK after battle, before caps and relics. A distant Fire ally would gain +3. The existing per-stat award caps still apply; reserves do not train. A tank immediately ahead of a healer, controller or support grants that ally 12 starting shield (Escort Formation). Existing shield/heal, poison/curse and other effect combinations still work.

Base stats still increase strictly with rarity at comparable investment: the rank spacing is now 8 attack, 6 defense and 44 HP rather than 15, 12 and 85; rank-based cooldown steps narrow from 0.45s to 0.24s. Evolution, equipment, positional effects and permanent investments remain separate from base rarity. Merge investments and recorded settlements are not reset or re-awarded. Mentors no longer escalate their output as sharply at higher rarities.

## Curated roster, not deleted creatures

94 of the previous 128 families recruit normally (294 of 396 forms; 34 families and 102 forms leave the active pool). All 15 elemental packs, all five base shop ranks in each element, all fifteen elemental mentors, all six branching families and twelve awakening forms are retained. Archived families do not appear as unsolicited new recruits, eggs or enemy stock. An unfinished retired family already owned in a legacy save may still find matching copies. All 678 known form definitions, existing illustrations, saved units, prior discoveries and battle history remain. The active codex stays concise and separates discoveries no longer in rotation.

## Reproduction and interpretation

Run `node scripts/party-sample.mjs 36` with Node 22. Matched seeds “party-study:0” through “party-study:35”, same merchant trainer at default level, six rotating regions, up to 30 battles per run including Endless. **Mono** fields the first offered element only; **open** accepts any element and prioritizes missing roles early; **carry** favors permanent-growth support and a trained carry. They are deliberately simple policies, not player data or optimal play.

| Policy | Championships before → after (36 each) | Mean fielded elements after | Mean wins before → after, including Endless |
| --- | ---: | ---: | ---: |
| Mono | 23 → 16 | 1.00 | 18.17 → 13.64 |
| Open | 12 → 9 | 3.64 | 14.64 → 12.78 |
| Carry/support | 15 → 23 | 3.47 | 15.25 → 18.89 |

The same harness was run against v0.12.0 and this preview (2,329 and 2,217 synthetic battles respectively; no time-limit fights). On these seeds the support policy benefited; simply buying different colors did not. Mono still won championships. These results do not establish parity or that the tuning will feel right to people. Next playtest: do the three visible build opportunities read clearly, does a late-game untrained recruit still offer a meaningful pivot, and are mentors too strong when several stack?

**Inspiration:** Berrymint’s [Batomon Showdown developer announcements](https://steamcommunity.com/app/4557380/announcements/) discuss synergistic builds, positioning and giving scaling teams time to act. No Batomon content or code was imported. The effect amounts, eligibility rules and roster curation above are Mythbound’s.
