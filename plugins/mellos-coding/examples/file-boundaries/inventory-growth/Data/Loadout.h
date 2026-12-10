#pragma once

#include "Data/Item.h"

#include <optional>

namespace mellos::example
{
struct Loadout
{
    std::optional<Item> Hand;
};
} // namespace mellos::example
