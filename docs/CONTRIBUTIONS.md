# Per-monster contributions

The battle report and expedition report use the same compact creature rows. They do not score damage, healing and mitigation against each other, name an artificial MVP, or imply that relic activity caused a win. Existing summary fields, analytics, profile rewards and recorded outcomes are retained.

New battles have contributionVersion: 1 and a contribution dictionary keyed by combatant slot. Counters are updated on the actual resolution path, before presentation logging is capped, without changing battle decisions or the RNG. Only positive recorded values are shown.

- Damage is actual HP removed after shields, direct protection, armor and overkill caps. Burn, poison and bleed damage from multiple casters is allocated proportionally to their recorded active stack magnitudes after stack caps; integer remainder is deterministic and total damage is conserved. This is a transparent allocation, not a counterfactual estimate of how much a debuff or relic changed the fight. Status damage is a subset of total damage. Reflected damage is credited to the reflecting creature; the creature that supplied thorns records the successful buff separately.
- Healing is actual HP restored (overhealing excluded); regeneration goes to its applying source, not the recipient. Revivals are separate counts and actual revived HP.
- Shield given is granted capacity, not claimed as absorbed damage. Shield absorbed is actual damage expended from that creature's shield, including rear-ally guard interception. HP lost counts actual health removed, including attrition and damage subsequently healed.
- Buff and control counts are actual successful applications or meaningful refreshes. Cleanse counts affected, active statuses removed. Cast advance records actual seconds removed from deadlines; training shows the source's specific permanent stat awards on settlement. The battle report marks these as pending until Next round.
- Run summaries aggregate each recruited UID across evolution/formation moves, retaining sold or replaced units. Older summaries lacking UID can only group by known creature ID. Legacy records without new telemetry show their original recorded metrics and coverage note; unrecorded data is not filled with zero or inferred. When older summaries stored just one known unit, only that unit's recorded metrics can be displayed.

## Validation

240 matched rounds (normal and guardian, using unchanged pre-update combat) had identical prior battle payloads after omitting only the new contribution fields. Tests cover conserved shared status damage, actual regeneration ownership, shield absorption, stable identity through evolution, legacy/partially measured records and telemetry independent of the event log. The mobile browser tests open and inspect both live battle and persisted expedition reports in disposable profiles.
