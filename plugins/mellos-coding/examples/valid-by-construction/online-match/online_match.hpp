#pragma once

#include <optional>
#include <ostream>
#include <set>
#include <string>
#include <string_view>
#include <utility>

namespace mellos::example
{
class HostName
{
public:
    explicit HostName(std::string InValue) : Value(std::move(InValue)) {}

    [[nodiscard]] const std::string& Get() const { return Value; }
    [[nodiscard]] bool operator<(const HostName& Other) const { return Value < Other.Value; }

private:
    std::string Value;
};

// Stands in for the real network: which hosts answer, and where sent data goes, is decided outside the program.
class Network
{
public:
    Network(std::set<HostName> InReachable, std::ostream& InWire) : Reachable(std::move(InReachable)), Wire(InWire) {}

    [[nodiscard]] bool CanReach(const HostName& Host) const { return Reachable.count(Host) > 0; }
    void Transmit(const HostName& To, std::string_view Payload) const { Wire << To.Get() << " <- " << Payload << '\n'; }

private:
    std::set<HostName> Reachable;
    std::ostream& Wire;
};

class Position
{
public:
    explicit Position(int InTile) : Tile(InTile) {}

    [[nodiscard]] Position Next() const { return Position(Tile + 1); }
    [[nodiscard]] bool Reached(Position Goal) const { return Tile >= Goal.Tile; }
    [[nodiscard]] std::string ToString() const { return std::to_string(Tile); }

private:
    int Tile;
};

class Connection
{
public:
    [[nodiscard]] static std::optional<Connection> Open(const Network& Net, HostName Host)
    {
        if (!Net.CanReach(Host))
            return std::nullopt;
        return Connection(Net, std::move(Host));
    }

    void SendMove(Position To) const { Net.Transmit(Host, "move " + To.ToString()); }

private:
    Connection(const Network& InNet, HostName InHost) : Net(InNet), Host(std::move(InHost)) {}

    const Network& Net;
    HostName Host;
};

struct Session
{
    const Connection& Link;
    std::ostream& Screen;
};

class LevelName
{
public:
    explicit LevelName(std::string InValue) : Value(std::move(InValue)) {}

    [[nodiscard]] const std::string& Get() const { return Value; }

private:
    std::string Value;
};

class Level
{
public:
    Level(LevelName InName, Position InSpawn, Position InGoal) : Name(std::move(InName)), Spawn(InSpawn), Goal(InGoal) {}

    [[nodiscard]] const LevelName& GetName() const { return Name; }
    [[nodiscard]] Position GetSpawn() const { return Spawn; }
    [[nodiscard]] Position GetGoal() const { return Goal; }

private:
    LevelName Name;
    Position Spawn;
    Position Goal;
};

class Player
{
public:
    Player(Session InOnline, const Level& Map) : Online(InOnline), Location(Map.GetSpawn()) {}

    void Step()
    {
        Location = Location.Next();
        Online.Link.SendMove(Location);
        Online.Screen << "at " << Location.ToString() << '\n';
    }

    [[nodiscard]] Position GetLocation() const { return Location; }

private:
    Session Online;
    Position Location;
};

class Match
{
public:
    Match(Session Online, Level InMap) : Map(std::move(InMap)), Hero(Online, Map) {}

    void Tick() { Hero.Step(); }

    [[nodiscard]] const Level& GetLevel() const { return Map; }
    [[nodiscard]] const Player& GetPlayer() const { return Hero; }

private:
    Level Map;
    Player Hero;
};

class MatchEnd
{
public:
    [[nodiscard]] static std::optional<MatchEnd> GetResult(const Match& Game)
    {
        if (Game.GetPlayer().GetLocation().Reached(Game.GetLevel().GetGoal()))
            return MatchEnd();
        return std::nullopt;
    }

private:
    MatchEnd() {}
};
} // namespace mellos::example
