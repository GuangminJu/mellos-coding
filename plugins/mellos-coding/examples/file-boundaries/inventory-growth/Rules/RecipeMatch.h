#pragma once

#include "Data/Bag.h"
#include "Data/Recipe.h"

#include <optional>
#include <utility>

namespace mellos::example
{
class RecipeMatch
{
public:
    RecipeMatch() = delete;

    [[nodiscard]] static std::optional<Bag> Consume(Bag From, const Recipe& Plan)
    {
        for (const Ingredient& Each : Plan.Inputs)
        {
            std::optional<Bag> Rest = From.Without(Each.Kind, Each.Needed);
            if (!Rest)
                return std::nullopt;
            From = std::move(*Rest);
        }
        return From;
    }
};
} // namespace mellos::example
