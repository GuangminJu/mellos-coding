# Valid by Construction: Online Match

**Applies when:** designing how objects are created, what they depend on, how long they live, and how phases change.

A client connects once, then plays a list of levels. Every object is usable from the moment it exists: no `Init`, `IsValid`, half-built or invalidated state, nullable members or call-order conventions.

| Role | Files |
|---|---|
| HostName, Network, Position, Connection, Session, LevelName, Level, Player, Match, MatchEnd | [online_match.hpp](online_match.hpp) |
| Orchestration, composition root | [online_match.cpp](online_match.cpp) |

## Benefits

| Benefit | Where |
|---|---|
| **Valid by construction**: every dependency is a constructor parameter, so holding an object means it is ready to use. | [Player](online_match.hpp#L105), [Match](online_match.hpp#L124) |
| **Fail once at the boundary**: the only fallible acquisition returns `std::optional` and is checked once; holders never recheck. | [Open](online_match.hpp#L54-L59), [check](online_match.cpp#L11-L13) |
| **Explicit dependencies, composition root**: every dependency is a parameter, so construction order is data flow and no initialization order exists to get wrong; namespace scope holds no objects, and `std::cout` is named only in `main`, which hands it to the network as its wire and to the session as its screen. | [Network](online_match.hpp#L24-L36), [Transmit](online_match.hpp#L31), [main.cpp#L10-L14](online_match.cpp#L10-L14) |
| **Context object**: `Session` groups what every match needs from the environment, the connection and the screen, so `Match` passes one parameter down instead of threading each. It is a plain aggregate of named, non-null references with no lookup, built only at the composition root once `Open` has succeeded, and it holds no business data: `Level` stays its own parameter. It is passed by value, so the player holds a copy of two references, not a borrow of a borrow. | [Session](online_match.hpp#L70-L74), [root](online_match.cpp#L14), [Match](online_match.hpp#L124), [Player](online_match.hpp#L105) |
| **Leaves take only what they use**: the player uses both members of the session; `Connection` needs only the network, so it never sees `Session`. | [Step](online_match.hpp#L110-L111), [Connection::Net](online_match.hpp#L66) |
| **Scoped borrowing**: the lender's scope encloses the borrower, so dependencies are held by reference, never by nullable pointer. | [Connection::Net](online_match.hpp#L66), [Session](online_match.hpp#L72-L73), [lifetimes](online_match.cpp#L10-L23) |
| **Deterministic initialization order**: member declaration order is construction order, and destruction runs in reverse automatically. | [Match](online_match.hpp#L124), [#L132-L133](online_match.hpp#L132-L133) |
| **Phase change by construction**: the next match is a new object, not a reset flag or reused instance. | [online_match.cpp#L17-L23](online_match.cpp#L17-L23) |
| **End of life by judgement**: `MatchEnd` decides when a match has served its purpose, and the owner ends the scope (see `multi-state/progress-work`). | [MatchEnd](online_match.hpp#L136-L148), [loop](online_match.cpp#L20-L21) |
| **No Primitive Obsession**: hosts, level names and tiles are `HostName`, `LevelName` and `Position`, and wire encoding stays inside `Connection`, so callers pass domain values. | [HostName](online_match.hpp#L12-L22), [Position](online_match.hpp#L38-L49), [LevelName](online_match.hpp#L76-L85), [SendMove](online_match.hpp#L61) |
| **Dependency injection over hardcoding**: which hosts are reachable comes from an injected `Network`; literals appear only in the demo data. | [Network](online_match.hpp#L24-L36), [Open](online_match.hpp#L54), [demo](online_match.cpp#L10-L11) |
| **Comments only for what code cannot say**: the single comment states that reachability and delivery are decided outside the program. | [#L24](online_match.hpp#L24) |
| **Composition over inheritance**: `Match` is composed of a `Level` and a `Player`; nothing is reused through inheritance. | [Match](online_match.hpp#L132-L133) |

## Illustrative only

The network contents and the level data are demo choices, not business rules; the standard output stands in for both the wire and the screen.
