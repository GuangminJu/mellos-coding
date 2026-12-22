# File Boundaries: Inventory Growth

**Applies when:** deciding which file new code goes in, and whenever a file or a mechanism grows; a `.cpp` past a few hundred lines almost always holds more than one mechanism.

An inventory starts as a bag of items and gains equipping, crafting and a view. The natural growth is one `Inventory.cpp` that each request appends to: every type and mechanism tidy on its own, and the file reaches thousands of lines because nothing says where one ends. Here a file holds one thing that changes for one reason, so each request adds files and leaves the existing ones alone.

| Block | Files | May include |
|---|---|---|
| Data: state and value semantics only | [Data/Item.h](Data/Item.h), [Data/Bag.h](Data/Bag.h), [Data/Loadout.h](Data/Loadout.h), [Data/Recipe.h](Data/Recipe.h) | Data |
| Rules: one mechanism per pair, a grown mechanism's pure step beside it | [Rules/Equipping.h](Rules/Equipping.h), [Rules/Equipping.cpp](Rules/Equipping.cpp), [Rules/Crafting.h](Rules/Crafting.h), [Rules/Crafting.cpp](Rules/Crafting.cpp), [Rules/RecipeMatch.h](Rules/RecipeMatch.h) | Data |
| UI: reads state, renders outcomes | [Ui/InventoryView.h](Ui/InventoryView.h), [Ui/InventoryView.cpp](Ui/InventoryView.cpp) | Data, Rules |
| App: sequencing only | [main.cpp](main.cpp) | all three |

## Where each request landed

| Request | New files | Existing files changed |
|---|---|---|
| Carry items | `Data/Item.h`, `Data/Bag.h` | none |
| Equip from the bag | `Data/Loadout.h`, `Rules/Equipping.h/.cpp` | none |
| Craft from recipes | `Data/Recipe.h`, `Rules/Crafting.h/.cpp` | `Item.h` gains the crafted item |
| Matching outgrows the crafting file | `Rules/RecipeMatch.h` | `Crafting.cpp` keeps only check and commit |
| Show the player | `Ui/InventoryView.h/.cpp` | none |

Each request also adds its calls to `main.cpp`. Before writing, name the file the code belongs to; if no existing file's name covers it, it is a new file.

## Benefits

| Benefit | Where |
|---|---|
| **One reason to change per file (Common Closure)**: equipping and crafting both mutate the bag but change for different requests, so they are separate pairs; one request touches one pair. | [Equipping.cpp](Rules/Equipping.cpp#L8-L25), [Crafting.cpp](Rules/Crafting.cpp#L10-L19) |
| **The name test**: each file is named by one noun for one mechanism or one type. A file whose honest name needs *And*, *Manager*, *System*, *Utils*, *Helpers* or a number holds more than one thing and is split by what it holds, never by line count. | [Crafting.h#L8](Rules/Crafting.h#L8), [Equipping.h#L9](Rules/Equipping.h#L9) |
| **A growing mechanism splits along its steps (Functional Core)**: when matching grew, its pure step moved to its own file, and the mechanism file kept the check and the commit, so atomicity stays on one screen (see `functional-core/unit-move`, `mechanism-cohesion/trade`). No `Crafting2.cpp`, no `CraftingHelpers.cpp`. | [Consume](Rules/RecipeMatch.h#L16-L26), [Craft](Rules/Crafting.cpp#L12-L18) |
| **Prepare on a copy, then commit**: crafting and equipping build the finished bag before touching the player's, because adding an item allocates; the commit only moves, so running out of memory loses no ingredient and no gear (see `transactional-update/type-safe-reload`). | [Craft](Rules/Crafting.cpp#L16-L17), [Equip](Rules/Equipping.cpp#L14-L16) |
| **Not one class per file**: a small type that exists only as another's vocabulary lives with it, because they change together; `Count` sits with `Bag`. | [Count](Data/Bag.h#L10-L28), [Bag](Data/Bag.h#L30-L58) |
| **Mechanisms include data, never each other**: `Equipping` and `Crafting` share only the data headers, so either can be removed or rewritten without opening the other, and neither header grows with the other's needs. | [Equipping.h#L3-L5](Rules/Equipping.h#L3-L5), [Crafting.h#L3-L4](Rules/Crafting.h#L3-L4) |
| **Presentation knowledge stays in presentation**: item display names live in the view, not in `Item.h`, so a new screen or language adds a file instead of growing the data. | [WriteName](Ui/InventoryView.cpp#L9-L23), [Item](Data/Item.h) |
| **Private helpers stay private**: a helper only one `.cpp` uses lives in that file's anonymous namespace, not in a shared header. | [InventoryView.cpp#L7-L24](Ui/InventoryView.cpp#L7-L24) |
| **Folders by layer, includes one way**: Data ← Rules ← UI ← App, as in `explicit-reactions/monster-hit`; the folder of a new file follows from what it may include. | [InventoryView.h#L3-L6](Ui/InventoryView.h#L3-L6), [main.cpp#L1-L7](main.cpp#L1-L7) |
| **Only the app sees everything**: sequencing several mechanisms happens in the caller, so no file accumulates the whole flow. | [main.cpp#L24-L27](main.cpp#L24-L27) |
| **Exhaustive outcomes**: each result enum lives with its mechanism, and the view's switches have no `default`, so a new outcome fails the build at every reaction site. | [CraftResult](Rules/Crafting.h#L11-L15), [ShowCraft](Ui/InventoryView.cpp#L43-L54) |

## Illustrative only

The items, the recipe and the single hand slot are demo data. `RecipeMatch` is short here; it sits in its own file to show where a mechanism splits when its step grows, and an equally short step in a real project stays in its mechanism's `.cpp`.
