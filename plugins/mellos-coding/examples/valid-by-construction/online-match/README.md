# Valid by Construction: Online Match

**Applies when:** designing how objects are created, what they depend on, how long they live, and how phases change.

A client connects once, then plays a list of levels. Every object is usable from the moment it exists: no `Init`, `IsValid`, half-built or invalidated state, nullable members or call-order conventions.

| Role | Files |
|---|---|
| HostName, Network, Position, Connection, LevelName, Level, Player, Match, MatchEnd | [online_match.hpp](online_match.hpp) |
| Orchestration | [online_match.cpp](online_match.cpp) |

## Benefits

| Benefit | Where |
|---|---|
| **Valid by construction**: every dependency is a constructor parameter, so holding an object means it is ready to use. | [Player](online_match.hpp#L99), [Match](online_match.hpp#L117) |
| **Fail once at the boundary**: the only fallible acquisition returns `std::optional` and is checked once; holders never recheck. | [Open](online_match.hpp#L54-L59), [check](online_match.cpp#L11-L13) |
| **Scoped borrowing**: the lender's scope encloses the borrower, so dependencies are held by reference, never by nullable pointer. | [Connection::Net](online_match.hpp#L66), [Player::Link](online_match.hpp#L110), [lifetimes](online_match.cpp#L10-L22) |
| **Deterministic initialization order**: member declaration order is construction order, and destruction runs in reverse automatically. | [Match](online_match.hpp#L117), [#L125-L126](online_match.hpp#L125-L126) |
| **Phase change by construction**: the next match is a new object, not a reset flag or reused instance. | [online_match.cpp#L16-L22](online_match.cpp#L16-L22) |
| **End of life by judgement**: `MatchEnd` decides when a match has served its purpose, and the owner ends the scope (see `multi-state/progress-work`). | [MatchEnd](online_match.hpp#L129-L141), [loop](online_match.cpp#L19-L20) |
| **No Primitive Obsession**: hosts, level names and tiles are `HostName`, `LevelName` and `Position`, and wire encoding stays inside `Connection`, so callers pass domain values. | [HostName](online_match.hpp#L12-L22), [Position](online_match.hpp#L38-L49), [LevelName](online_match.hpp#L70-L79), [SendMove](online_match.hpp#L61) |
| **Explicit dependencies, composition root**: which hosts answer and where sent data goes come from an injected `Network`, so `std::cout` is named only in `main`; no dependency is a global, so there is no static initialization order to get wrong; literals appear only in the demo data. | [Network](online_match.hpp#L24-L36), [Open](online_match.hpp#L54), [online_match.cpp#L10-L11](online_match.cpp#L10-L11) |
| **Comments only for what code cannot say**: the single comment states that reachability and delivery are decided outside the program. | [#L24](online_match.hpp#L24) |
| **Composition over inheritance**: `Match` is composed of a `Level` and a `Player`; nothing is reused through inheritance. | [Match](online_match.hpp#L125-L126) |

## Illustrative only

The network contents and the level data are demo choices, not business rules; the standard output stands in for the wire. One file holds every type only to keep the demo on one page; in a project each type and mechanism gets its own file (see `file-boundaries/inventory-growth`).
