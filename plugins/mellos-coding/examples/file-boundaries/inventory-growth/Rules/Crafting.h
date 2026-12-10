#pragma once

#include "Data/Bag.h"
#include "Data/Recipe.h"

namespace mellos::example
{
class Crafting
{
public:
    enum class CraftResult
    {
        Crafted,
        MissingIngredients,
    };

    Crafting() = delete;

    [[nodiscard]] static CraftResult Craft(Bag& Pack, const Recipe& Plan);
};
} // namespace mellos::example
