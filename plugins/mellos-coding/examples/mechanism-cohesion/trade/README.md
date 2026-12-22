# Mechanism Cohesion: Trade

**Applies when:** an operation mutates several objects, or inverse operations come in pairs.

A trade mutates both `Player` and `Shop` and belongs to neither. Splitting it across the two classes leads to *Shotgun Surgery* and *Feature Envy*; here the whole mechanism lives in one `.h/.cpp` pair under one scope, and only this mechanism: another mechanism gets its own pair (see `file-boundaries/inventory-growth`).

| Layer | Files |
|---|---|
| Data | [Item.h](Item.h), [Gold.h](Gold.h), [Player.h](Player.h), [Shop.h](Shop.h) |
| Mechanism | [Trade.h](Trade.h), [Trade.cpp](Trade.cpp) |
| Demo | [main.cpp](main.cpp) |

## Benefits

| Benefit | Where |
|---|---|
| **Atomicity**: every precondition is checked and the bag's new entry is allocated before any write, so the commit only assigns values and relinks nodes: it cannot fail, even out of memory, and no compensating action exists (see `transactional-update/type-safe-reload`). | [Buy](Trade.cpp#L12-L31), [Sell](Trade.cpp#L37-L54) |
| **Locality of Behaviour**: inverse operations sit side by side with mirrored commits, so any asymmetry shows on one screen. | [Trade.cpp#L28-L31](Trade.cpp#L28-L31) ↔ [#L51-L54](Trade.cpp#L51-L54) |
| **Single Source of Truth**: both pricing rules are defined once. | [`BuybackDivisor`](Trade.cpp#L7), [#L21](Trade.cpp#L21), [#L46](Trade.cpp#L46) |
| **Make illegal states unrepresentable**: `Gold` and `Quantity` replace raw numbers and cannot go negative, and every listing carries its price, so plain data exposes no invalid state; only the invariants spanning objects remain, and `Trade` owns them. | [Gold](Gold.h#L7-L25), [Quantity](Shop.h#L11-L27), [Listing](Shop.h#L29-L33) |
| **Parse, don't validate**: `Spend` and `TakeOne` yield what remains or nothing, so each check and the value to commit are one result. | [Spend](Gold.h#L12-L17), [TakeOne](Shop.h#L16-L21), [Trade.cpp#L17-L30](Trade.cpp#L17-L30) |
| **Exhaustive outcomes**: the result enums list every outcome, and `[[nodiscard]]` forbids ignoring failure. | [Trade.h#L12-L31](Trade.h#L12-L31) |
| **Acyclic Dependencies**: `Player` and `Shop` never reference each other, so no forward declaration or indirection hides the structure. | [Player.h#L3-L4](Player.h#L3-L4), [Shop.h#L3-L4](Shop.h#L3-L4) |
| **Common Closure**: rule changes touch only `Trade.cpp`, and each data type keeps a single reason to change. | [Player.h#L10-L14](Player.h#L10-L14), [Shop.h#L35-L39](Shop.h#L35-L39) |
| **Scoped names**: the mechanism name is the scope, so no names leak and call sites reveal ownership. | [Trade.h#L9](Trade.h#L9), [#L28](Trade.h#L28), [main.cpp#L18](main.cpp#L18) |
| **Stable Dependencies**: the volatile mechanism depends on stable data, never the reverse, so data is reusable and the mechanism replaceable. | [Trade.h#L3-L5](Trade.h#L3-L5) |
| **No speculative abstraction**: no interfaces, callbacks or events; cohesion comes from placement alone. | [Trade.h#L9-L32](Trade.h#L9-L32) |
| **Self-documenting code**: names, types and result enums carry the whole contract, so nothing here needs a comment. | [Trade.h#L9-L32](Trade.h#L9-L32) |
| **Clear naming**: variables say what they are for (`Customer`, `Store`, `Wanted`), functions what they do (`Buy`, `Spend`, `TakeOne`), classes what they are responsible for (`Trade`, `Listing`). | [Trade.h#L30-L31](Trade.h#L30-L31), [Spend](Gold.h#L12), [Listing](Shop.h#L29-L33) |
| **Minimal mutable state**: `Gold` and `Quantity` never mutate, every checked intermediate is `const`, and state changes only on the commit lines after every check has passed, so no change is implicit. | [Gold](Gold.h#L12-L20), [Trade.cpp#L17-L22](Trade.cpp#L17-L22), [commits](Trade.cpp#L28-L31) |

Where a trade changes another mechanism's data, that change belongs on this page as well; the other mechanism's own operations stay in its own pair.

## Illustrative only

Half-price buyback and single-item trades are demo choices, not rules.
