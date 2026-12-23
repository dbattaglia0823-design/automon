# Archetype viability study — v0.14.1

This is an offline synthetic comparison starting from `d0857c3`, not player telemetry or win-rate promises. No prices, pack assignment, shop rules, rarity bands, global enemy budgets, or summons changed.

## Controlled equal-budget battle study

Run `node scripts/archetype-sample.mjs`. Each of five fixed six-creature rosters gets the same 240 total invested ATK (carry distributes it asymmetrically), 120 DEF, 600 HP, and either no relics or 62 gold worth of relevant relics. Family forms are the closest available to Legendary, not artificially equalized. Same 10 seeds × 6 regions × days 13, 14, 15 for each build and gear treatment (1,800 battles). These are hypothetical assembled teams, not claims that an actual shop will provide those families or relics.

| Build | Bare wins /180 | Geared wins /180 | Geared mean HP remaining | Geared damage contribution |
|---|---:|---:|---:|---|
| Carry + mentors | 11→11 | 63→63 | 542→542 | 2,675 total (baseline mean) |
| Poison + curse | 10→10 | 58→58 | 306→306 | 1,211 poison damage (45% of total) |
| Thorns + sustain | 33→33 | 83→83 | 839→839 | 884 reflection damage (30% of total) |
| Defense + one damage dealer | 35→35 | 99→99 | 1,367→1,367 | 1,852 healing per battle |
| Rapid attack + crit | 22→22 | 90→90 | 606→606 | 3,210 total damage |

The arrow is original → cap-only shield fix; every win total is unchanged. Intrinsic battle effectiveness is not the main deficiency: several alternative rosters already compete well at similar investment. Direct comparisons remain confounded by distinct family abilities, rarity/stage availability, relic scopes and opening index (bare 1282–1332; geared 1282–1632). No broad buffs or forced parity are justified by this sample.

## Economy policy experiment

Run `node scripts/archetype-policy.mjs` and `node scripts/archetype-policy.mjs --hybrid`. Both use 8 shared seed values whose four random packs contain poison, reflect, haste, heal and shield, across each of six regions, same Merchant trainer and ordinary shop decisions. 48 runs per policy, capped 30 battles. The original carry policy is unchanged; alternative shopping priorities are synthetic. Hybrid variants also favor compatible distributed permanent training. The policy is exploratory and not optimized or indicative of human strategies. The table records the baseline engine (before the cap-only patch).

| Policy | Pure championships /48 | Compatible mentor champions /48 |
|---|---:|---:|
| Carry | 27 | 27 |
| Poison | 8 | 18 |
| Thorns | 7 | 7 |
| Defense | 3 | 0 |
| Rapid attack | 9 | 18 |

Pure alternative recruitment is more difficult than assembling a strong hypothetical roster. Poison specialists are first available at Epic or Legendary base rarity; early Viper Fang applies poison to Venom creatures, and Venom Crown and Venom Catalyst add later specialization. Thorns are already offered at Common through Cinderhorn and Rare+ alternatives; early Mirror Shard/Spiked Mantle supplement reflect. Defense needs a source of reliable direct damage rather than filling every slot with protection. Fast attack relics Quickglass and Dusk Compass affect normal attacks; creature Haste itself advances cast timers rather than automatically increasing normal attack speed. A little compatible distributed training can maintain growth without relying on a single carry. The poor pure-defense policy is not itself evidence to globally buff defense: its assembled defense team was strongest in controlled fights.

## Focused correction

Previously, multiple shield casters could repeatedly target a weakest-HP ally already at the maximum shield, producing zero shield while others remained underprotected. Shield casts now skip fully shielded allies and retain the old weakest-health order among eligible targets. Target amount, number of targets, shield cap, cooldown, cost, healing and all other target selection are unchanged. In the deterministic `tests/archetype.test.mjs` fixture, the first two casts at 5s fill the front ally's shield; at 10s the next pair correctly applies 64 total shield to the second ally instead of wasting both casts on the capped ally. No general effective-HP-targeting redesign was retained: that trial reduced geared defense wins 99→96/180. The smaller fix is win-neutral on this controlled benchmark. All existing ability/description/1,000 bounded battle tests in the targeted selection passed (10/10), plus the cap regression.

These findings support actionable build advice, not a promise of equal viability or a global difficulty rebalance.

The final combined v0.15.0 checkout reproduced every win count in all ten controlled groups (1,800 battles); one geared-defense fight reached 60 seconds. Combined engine suite: 173/173; Chromium/WebKit browser/offline checks: 8/8.
