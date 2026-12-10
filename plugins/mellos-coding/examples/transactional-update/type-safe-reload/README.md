# Transactional Update: Type-Safe Reload

**Applies when:** replacing or updating state or resources an object already holds.

An object replaces a held resource through Verify (read-only) → Prepare (build locally) → Commit (no-fail swap). In the revision, `Resource::Load` performs Verify and Prepare, so `Reload` accepts only a finished `Resource` and can do nothing but commit.

| Role | Files |
|---|---|
| Revision (reference) | [revised.cpp](revised.cpp) |
| Original | [Type-Safe_Transactional_Update.cpp](Type-Safe_Transactional_Update.cpp): all three steps inside `Reload`, and the object may hold no resource |

## Benefits

| Benefit | Where |
|---|---|
| **Strong exception guarantee**: failure returns empty before any holder is touched, so the original state stays intact. | [Load](revised.cpp#L43-L48), [demo](revised.cpp#L92-L94) |
| **No-fail commit**: `Reload` is a `noexcept` swap whose parameter type proves Verify and Prepare are done. | [Reload](revised.cpp#L68) |
| **Valid by construction**: `Load` is the only way to make a `Resource` from a name, `Resource` is move-only, and an `Object` always holds one; there is no empty or duplicated state to check. | [private constructor](revised.cpp#L58), [move-only](revised.cpp#L52-L55), [Object](revised.cpp#L66), [#L73](revised.cpp#L73) |
| **RAII ownership**: the old resource is released with the local after the swap. | [Reload](revised.cpp#L68) |
| **Parse, don't validate**: `NonEmptyString` rejects empty literals at compile time, so nothing rechecks it; runtime strings stay the caller's business. | [NonEmptyString](revised.cpp#L7-L26), [counter-example](revised.cpp#L91) |
| **No Primitive Obsession**: `Resource` stores and returns its `NonEmptyString`, so no raw string crosses its interface. | [Resource](revised.cpp#L50), [#L60](revised.cpp#L60) |
| **Dependency injection over hardcoding**: which resources exist comes from an injected `Storage`, and `Print` writes to the stream it is given, so `std::cout` is named only in `main`; literals appear only in the demo data. | [Storage](revised.cpp#L28-L38), [Load](revised.cpp#L43-L46), [Print](revised.cpp#L70), [demo](revised.cpp#L78), [#L85](revised.cpp#L85) |
| **Runtime checks for runtime facts only**: `Load` asks only whether storage holds the resource, and failure is returned, not defaulted. | [Load](revised.cpp#L45-L46) |
| **Comments only for what code cannot say**: one comment states that storage contents are decided outside the program, and two show calls that cannot compile. | [#L28](revised.cpp#L28), [#L91](revised.cpp#L91), [#L96](revised.cpp#L96) |

## Compile as test

A successful compile is the best test, so every check the compiler can decide is moved there: [NonEmptyString](revised.cpp#L7-L26) rejects empty literals, [Resource](revised.cpp#L52-L55) is move-only, and an [Object](revised.cpp#L66) cannot exist without one. The two commented calls are the negative tests ([empty name](revised.cpp#L91), [copy](revised.cpp#L96)), and no runtime check repeats them. Runtime checks remain only for what the program cannot know at build time: which resources storage holds ([Load](revised.cpp#L45-L46)).

## Illustrative only

The storage contents are demo data, not a business rule. One file holds every type only to keep the demo on one page; in a project each type and mechanism gets its own file (see `file-boundaries/inventory-growth`).
