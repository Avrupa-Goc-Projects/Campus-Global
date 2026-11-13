# Sample photos (preview only)

Downloaded once from Unsplash for the mock C stories, so nothing is hotlinked. They are STOCK
photos of strangers used as placeholders; they are referenced only by `isSample` stories and by
`src/data/proof.ts`, and the production build never ships them (plan decision D5). Replace with
real, consented photos before launch.

Files: `sample-<key>.jpg` (720x1280, q80) and three Malta crops on the mock's Unsplash focal
point 0.72/0.66 (sharp cannot crop on a focal point, so these are cut once, offline):
`sample-mt1-thumb.jpg` (200x200, the Malta ring), `sample-mt1-card.jpg` (720x900, the 240x300
phone hero card) and `sample-mt1-rev.jpg` (720x514, the 420x300 proof review photo). Astro keeps the `sample-` prefix in the hashed output name
(`/_astro/sample-de1.<hash>.jpg`), which `check-placeholders` relies on.

| key | Unsplash photo id |
|---|---|
| de1 | photo-1560969184-10fe8719e047 |
| de2 | photo-1657804121031-d309818fd20c |
| de3 | photo-1642764984351-0bc68da72f5a |
| mt1 | photo-1736531966731-13a77c33b61b |
| mt2 | photo-1736531966511-181b82f3c238 |
| mt3 | photo-1603287208750-496eec1bd190 |
| gb1 | photo-1686002359940-6a51b0d64f68 |
| gb2 | photo-1784359065403-93da31c36115 |
| gb3 | photo-1470215645605-f2afbb72eedb |
| su1 | photo-1563902242731-bcde8ffa1d36 |
| su2 | photo-1571260899304-425eee4c7efc |
| su3 | photo-1758272960336-e304478e50de |
| nl1 | photo-1541687664971-639c2f8b63f3 |
| nl2 | photo-1584003564911-a7a321c84e1c |
| nl3 | photo-1588777930357-fb171e43f7ae |
| ie1 | photo-1788108621597-1b88834d2adb |
| ie2 | photo-1779551252876-28ec710ed5b9 |
| ie3 | photo-1776109205667-087e5e19bae2 |
| us1 | photo-1522199873717-bc67b1a5e32b |
| us2 | photo-1790337430830-2b53a4697f72 |
| us3 | photo-1528916451049-e5d097b61db2 |
| pa1 | photo-1534818113099-dbe2b2e800ae |
| pa2 | photo-1687992176093-6417a93fa3d0 |

Licence: the Unsplash licence was not re-checked in this run (project note: free commercial use).
