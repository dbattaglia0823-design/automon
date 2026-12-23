# 0.14 · An expedition curve shared by all six biomes

**What to expect.** Early encounters introduce a few enemies at a time. By Day 10, standard Expedition opponents always bring six. A biome fields a team built around an actual combination, not six independent random purchases. For example, the forest pairs curse with poison, the foundry builds around chain and haste, and Frozen Sanctuary protects its healer behind a tank. A flexible recruit slot and seeded tie-breaks create variations within each identity. When a viable alternative exists, enemy drafting avoids a third overlapping cast-tempo synergy; players can still build those combinations. Enemy forms come from active regional packs and eligible shop ranks. Evolution spending follows recruitment: buying an upgrade must not erase a teammate.

Every fifth day the guardian joins a squad built on the same day's ordinary plan. Its identity and signature ability remain recognizable; it takes a frontline position and warns 1.5 battle seconds before signature pulses, including a distinct Eclipse warning. A defeated guardian cancels its pending action. Pause and replay follow recorded battle time and Skip clears the warning. The boss budget is 15% above the equivalent ordinary budget, not an extra multiplier on every ability, and the player's roster is never used to choose opposing strength.

**Pacing.** Scheduled ordinary encounters share a smooth, capped opening-stat budget based on day alone. The index weights attack, armor, HP and starting shield; a small bounded variation retains differences in composition. It does not normalize cooldowns, elemental effects, positions, late combat procs or matchup outcomes. This is an attempt to make the *floor and ceiling of ordinary fights* predictable, not a target win-rate algorithm. A boss followed by a regular fight is intentionally a release of pressure. Classic victory remains 20 wins; legacy outcomes, existing player investments, archive IDs and mobile controls are preserved. Gauntlet and Endless keep their separate bonuses and legacy boss rules.

## Evidence

[Every day and boss milestone, side by side](ENEMY_CURVE.csv): 18 independent roster seeds per biome and day (108 foes per row). Investment is generated attack + defense + 0.1 × generated HP, before encounter scaling; rank is displayed rarity index 1–7. Synergies count *qualified* effects, not guaranteed activations. Power is the opening-stat index, not simulated win probability.

| Ordinary encounter | Minimum slots before → after | Qualified synergies, mean before → after | P10–P90 opening power before → after |
| --- | ---: | ---: | ---: |
| Day 5 | 2 → 4 | 1.8 → 3.9 | 267–537 → 344–347 |
| Day 10 | 2 → 6 | 2.2 → 5.1 | 557–1093 → 772–778 |
| Day 15 | 2 → 6 | 2 → 5.4 | 824–2390 → 1410–1417 |
| Day 20 | 2 → 6 | 2.1 → 5.5 | 1609–4068 → 2238–2245 |
| Day 25 | 2 → 6 | 1.7 → 5.7 | 2241–6789 → 3233–3238 |
| Day 30 | 2 → 6 | 2.1 → 5.5 | 3914–10095 → 4387–4392 |

**Matched expeditions:** 8 shared seeds per biome, Merchant and Druid, balanced/carry/evolution purchasing policies. All use the normal four-pack setup. The same seed, packs, trainer and policy were used across biomes and versions; matches are not guaranteed to follow identical player boards after outcomes diverge. An additional 6 different seeds per biome were reserved as a holdout. These are deterministic simulated players, not audience data.

| Biome | Championships in 48, prior → new | Holdout championships in 36 (new) | Day 10+ ordinary player wins, prior → new |
| --- | ---: | ---: | ---: |
| Emerald Wilds | 30 → 22 | 12 | 83.5% → 78.5% |
| Ashen Peaks | 17 → 21 | 10 | 76.7% → 83.8% |
| Frozen Expanse | 37 → 18 | 11 | 85.5% → 83.8% |
| Abyssal Depths | 34 → 21 | 11 | 85.1% → 80.3% |
| Clockwork Dominion | 14 → 19 | 9 | 71% → 78.8% |
| Celestial Rift | 13 → 15 | 7 | 73.6% → 74.6% |

In 871 new guardian encounters the player won 59.1% against the boss versus 83.0% against an ordinary team on the **same board, date and seed**. In the old version this was 85.9% vs 84.6% across 952 encounters. Holdout: 53.8% vs 74.6% across 634 encounters. The largest regional championship-rate gap on the matched seeds was 50.0 percentage points before and 14.6 after. Harder bosses are intended; neither equal biome difficulty for every build nor a guaranteed boss loss is claimed. All samples used no forced outcomes.

### Reproduce

- Run `node scripts/enemy-audit.mjs 18` for the daily roster/strength table.
- Run `node scripts/enemy-study.mjs 8` and `node scripts/enemy-study.mjs 6 final-guardrails-20261223` for paired expeditions and same-board boss comparisons.
- For the prior version use the same study scripts and simulator with commit `6119a20`’s engine. The suite also checks all six regions, individual pack restrictions, progression through Day 30, guardian warning/replay timing, old saves, no adaptive difficulty and mobile/offline play.
