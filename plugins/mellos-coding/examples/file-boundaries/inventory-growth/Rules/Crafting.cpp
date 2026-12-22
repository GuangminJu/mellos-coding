#include "Rules/Crafting.h"

#include "Rules/RecipeMatch.h"

#include <optional>
#include <utility>

namespace mellos::example
{
Crafting::CraftResult Crafting::Craft(Bag& Pack, const Recipe& Plan)
{
    std::optional<Bag> Rest = RecipeMatch::Consume(Pack, Plan);
    if (!Rest)
        return CraftResult::MissingIngredients;

    Rest->Add(Plan.Output, Count(1));
    Pack = std::move(*Rest);
    return CraftResult::Crafted;
}
} // namespace mellos::example
