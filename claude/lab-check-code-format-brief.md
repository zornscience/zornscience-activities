# Completion codes past registry id 31: decision brief

Written Nov 29, 2026 (To Do row 167, delegated by Nick on Nov 24). Built in `shared/zsa-codes.js` with the Isotope Sorting Lab check, the first activity to use it.

## The problem

A completion code stores the activity id in its last payload character, a field with 32 values. Id 0 was never used, and ids 1 to 31 are taken: 1 to 15 by live activities and 16 to 31 by the first-group lab check briefs in this folder. The nine second-group labs (Beer's Law, Flame Test, Gas Laws Sandbox, Kinetics, Limiting Reactant, Solutions, Titration, Leaf Disk, Population Sampling) and any later lab check had no id.

Requirements: every code for ids 1 to 31 keeps working unchanged, nothing about students is stored on a server, and it works whether the lab's values are seeded or random.

## The choice: id 0 means "extended id"

- Ids 1 to 31 are written exactly as before. Nothing about them changed: same fields, same length, same check characters.
- An id from 32 to 1055 writes 0 in the activity field, then `id - 32` in a new field of 1024 values right after it. Both sizes are powers of 32, so the activity is still exactly the last payload character, and the extended id is exactly the two characters before it. The rest of the payload (version, day, Show me and Hint counts, first-try counts) is laid out as before.
- Extended codes are two characters longer. A five-question lab check code is `ISLC-` plus 17 characters (15 payload, 2 check) in groups of 4, for example `ISLC-0378-SG02-2F0H-090C-A` (4 of 5 first try, Show me once, November 13, 2026).
- The checker reads both kinds. A teacher whose browser still has the old checker cached sees "Unknown activity" for an extended code, never a wrong result; a reload fixes it.

## Why this and not something else

- **Widen the activity field for everyone:** every existing code would change and every code already pasted into a gradebook would stop checking. Ruled out by the first requirement.
- **Find the activity by its prefix letters alone:** it would change how every existing code is read (the decoder has always found the activity from the id in the payload and only compared the prefix), and a code would then depend on a label that is meant to be read by people. The id stays inside the payload, and the prefix is still covered by the check characters as before.
- **A second key or a second alphabet for new labs:** two code families for teachers to tell apart, for no gain.
- **A server lookup:** stores data about students and needs a network connection. Ruled out by the second requirement.
- The escape costs nothing for the old codes, and the extra two characters are about 10% longer for the new labs only. 1,024 new ids is far more than the site will need.

## Checks done

- 11,644 random results for all 15 registered activities, encoded with the new `zsa-codes.js` and with the copy on main before this change: every code is identical and decodes to the same fields.
- Extended ids 32, 41, 500 and 1055 encode and decode back to the same id, version, day and first-try counts. Id 1056 and higher, and id 0, give no code.
- The existing unit tests (golden codes made before later activities were registered, every single-character typo and neighbor swap caught, docs examples) pass unchanged. New tests cover the extended ids the same way.

## Id assignments

Ids 16 to 31 stay with the first-group briefs that already name them. Ids 16 to 19 (PHLC Physics Graphing, CILC Circuit Builder, ELC Equipotential, FLC Faraday) were built Dec 6, 2026 (To Do row 137), so every id from 1 to 31 is now in use. New ids, in To Do row 167 order:

| Id | Prefix | Lab | Status |
| --- | --- | --- | --- |
| 32 | BLC | Beer's Law Lab | built (beers-law-lab 1.2.0) |
| 33 | FLLC | Flame Test Lab | built (flame-test-lab 1.2.0) |
| 34 | GALC | Gas Laws Sandbox | built (gas-laws 1.2.0) |
| 35 | KLC | Kinetics Lab | built (kinetics-lab 1.2.0) |
| 36 | LLC | Limiting Reactant Lab | built (limiting-reactant 1.2.0) |
| 37 | SOLC | Solutions Lab | built (solutions-lab 1.1.0; brief claude/solutions-check-questions-brief.md) |
| 38 | TLC | Titration Lab | built (titration-lab 1.2.0; brief claude/titration-check-questions-brief.md) |
| 39 | LDLC | Leaf Disk Lab | built (leaf-disk-lab 1.2.0) |
| 40 | PSLC | Population Sampling Lab | built (population-sampling-lab 1.5.0; `PLC` is the Simple Pendulum Lab check) |
| 41 | ISLC | Isotope Sorting Lab | built (isotope-lab 1.1.0) |
| 42 | MMLC | Molar Mass Trap Lab | built (molar-mass-trap-lab 1.3.0; `MLC` is the Metals lab check) |
| 43 | NSLC | Nuclear Stability Model | built (nuclear-stability 1.1.0; brief `nuclear-stability-check-questions-brief.md`) |
| 44 | COLC | Crucible Oxide Lab | built (crucible-oxide-lab 1.0.0; `CLC` is Collision Carts) |
| 47 | MRLC | Metals Reactivity Lab | built (metals-reactivity-lab 1.0.0; `MLC` is the Metals lab check) |
| 48 | IRLC | Ion Ratio Lab | built (ion-ratio-lab 1.0.0; `ICT` is the Ion Charge Trainer) |
| 49 | LPLC | Properties of Liquids Lab | built (liquid-properties-lab 1.0.0; `LLC` is the Limiting Reactant Visualizer) |
| 50 | SYLC | Stoichiometry Yield Lab | built (stoichiometry-yield-lab 1.0.0; `SLC` is Snell's Law; ids 47 to 49 are Metals Reactivity, Ion Ratio and Properties of Liquids in other pull requests) |
| 51 | MVLC | Molar Volume of Hydrogen Lab | built (molar-volume-lab 1.0.0) |
| 52 | GDLC | Gas Discharge Tube Lab | built (gas-discharge-lab 1.0.0; `GLC` is the Gas Laws and KMT Lab check; ids 47 to 51 are claimed by the open Metals Reactivity, Ion Ratio, Properties of Liquids, Stoichiometry Yield and Molar Volume lab PRs) |
| 53 | BMLC | Biomolecules Food Testing Lab | built (biomolecules-lab 1.0.0; `BLC` is the Beer's Law Lab check) |
| 54 | HFLC | Homeostasis Feedback Loop Lab | built (homeostasis-lab 1.0.0; `HLC` is the Hooke's Law Lab check; id 53 is the Biomolecules lab in an earlier pull request) |
| 55 | VMLC | Virtual Microscope and Cell Structure Lab | built (microscope-lab 1.0.0; ids 53 and 54 are the Biomolecules and Homeostasis labs in earlier pull requests) |
| 56 | EPLC | Energy Pyramid and Trophic Cascade Lab | built (energy-pyramid-lab 1.0.0; ids 53 to 55 are the Biomolecules, Homeostasis and Microscope labs in earlier pull requests) |
| 57 | MELC | Meiosis and Crossing Over Lab | built (meiosis-lab 1.0.0; ids 53 to 56 are the Biomolecules, Homeostasis, Microscope and Energy Pyramid labs in earlier pull requests) |
| 58 | WSLC | Is This Water Safe? Copper Dilution Lab | built (water-safe-lab 1.0.0) |
| 59 | PELC | Photoelectric Effect Lab | built (photoelectric-lab 1.0.0) |
| 60 | BELC | Building Elements Lab | built (building-elements-lab 1.0.0) |
| 61 | FFLC | Fluid Flow Lab | built (fluid-flow-lab 1.0.0) |
| 62 | TQLC | Torque and Rotation Lab | built (torque-rotation-lab 1.0.0) |
| 63 | WELC | Work and Energy Lab | built (work-energy-lab 1.0.0) |
| 64 | CGLC | Circular Motion and Gravity Lab | built (circular-gravity-lab 1.0.0) |
| 65 | HWLC | Hardy-Weinberg Lab | built (hardy-weinberg-lab 1.0.0) |
| 66 | WPLC | Water Potential and Transpiration Lab | built (water-potential-lab 1.0.0) |
| 67 | GELC | Gel Electrophoresis and Restriction Mapping Lab | built (gel-electrophoresis-lab 1.0.0) |
| 68 | PGLC | Population Growth Lab | built (population-growth-lab 1.0.0) |
| 69 | CSLC | Chi-Square Genetics Lab | built (chi-square-genetics-lab 1.0.0) |
| 70 | AMLC | Angular Momentum Lab | built (angular-momentum-lab 1.0.0) |

A brief that uses one of these ids replaces its "`id: <next id>`" placeholder with the id above. A new prefix must be 2 to 4 capital letters, must not be in use, must not start another prefix, and must not be started by one (so a code typed without hyphens still finds its activity). Leave gaps for ids whose labs have not shipped; never reuse an id.

## What a lab check build changes for an extended id

Nothing beyond the usual registry entry: `{id: 41, prefix: "ISLC", slug: "isotope-lab", setting: "Lab check", ...}`. The shared runner (`shared/zsa-labcheck.js`) and the checker page (`check/`) need no change.
