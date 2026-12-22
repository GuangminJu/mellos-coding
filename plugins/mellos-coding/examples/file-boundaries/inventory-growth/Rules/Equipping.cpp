#include "Rules/Equipping.h"

#include <optional>
#include <utility>

namespace mellos::example
{
Equipping::EquipResult Equipping::Equip(Bag& Pack, Loadout& Gear, Item Wanted)
{
    std::optional<Bag> Rest = Pack.Without(Wanted, Count(1));
    if (!Rest)
        return EquipResult::NotCarried;

    Unequip(*Rest, Gear);
    Pack = std::move(*Rest);
    Gear.Hand = Wanted;
    return EquipResult::Equipped;
}

void Equipping::Unequip(Bag& Pack, Loadout& Gear)
{
    if (Gear.Hand)
        Pack.Add(*Gear.Hand, Count(1));
    Gear.Hand.reset();
}
} // namespace mellos::example
