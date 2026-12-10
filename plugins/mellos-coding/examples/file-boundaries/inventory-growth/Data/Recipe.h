#pragma once

#include "Data/Bag.h"
#include "Data/Item.h"

#include <vector>

namespace mellos::example
{
struct Ingredient
{
    Item Kind;
    Count Needed;
};

struct Recipe
{
    std::vector<Ingredient> Inputs;
    Item Output;
};
} // namespace mellos::example
