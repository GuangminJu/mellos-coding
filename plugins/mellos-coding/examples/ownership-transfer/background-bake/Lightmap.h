#pragma once

#include <utility>
#include <vector>

namespace mellos::example
{
class Lumens
{
public:
    constexpr explicit Lumens(unsigned InAmount) : Amount(InAmount) {}

    [[nodiscard]] constexpr Lumens operator+(Lumens Other) const { return Lumens(Amount + Other.Amount); }
    [[nodiscard]] constexpr unsigned GetAmount() const { return Amount; }

private:
    unsigned Amount;
};

struct Light
{
    Lumens Output;
};

class Scene
{
public:
    explicit Scene(std::vector<Light> InLights) : Lights(std::move(InLights)) {}

    Scene(Scene&&) = default;
    Scene& operator=(Scene&&) = default;
    Scene(const Scene&) = delete;
    Scene& operator=(const Scene&) = delete;

    [[nodiscard]] const std::vector<Light>& GetLights() const { return Lights; }

private:
    std::vector<Light> Lights;
};

struct Lightmap
{
    Lumens Total;
};
} // namespace mellos::example
