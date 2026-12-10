#pragma once

#include "Data/Bag.h"
#include "Data/Loadout.h"
#include "Rules/Crafting.h"
#include "Rules/Equipping.h"

#include <iosfwd>

namespace mellos::example
{
class InventoryView
{
public:
    explicit InventoryView(std::ostream& InDisplay) : Display(InDisplay) {}

    void Draw(const Bag& Pack, const Loadout& Gear) const;
    void ShowCraft(Crafting::CraftResult Result) const;
    void ShowEquip(Equipping::EquipResult Result) const;

private:
    std::ostream& Display;
};
} // namespace mellos::example
