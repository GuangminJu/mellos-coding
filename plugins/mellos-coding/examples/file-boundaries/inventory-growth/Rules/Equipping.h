#pragma once

#include "Data/Bag.h"
#include "Data/Item.h"
#include "Data/Loadout.h"

namespace mellos::example
{
class Equipping
{
public:
    enum class EquipResult
    {
        Equipped,
        NotCarried,
    };

    Equipping() = delete;

    [[nodiscard]] static EquipResult Equip(Bag& Pack, Loadout& Gear, Item Wanted);
    static void Unequip(Bag& Pack, Loadout& Gear);
};
} // namespace mellos::example
