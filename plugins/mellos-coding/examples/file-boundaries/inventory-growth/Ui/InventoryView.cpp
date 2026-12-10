#include "Ui/InventoryView.h"

#include <ostream>

namespace mellos::example
{
namespace
{
void WriteName(Item Kind, std::ostream& Display)
{
    switch (Kind)
    {
    case Item::Wood:
        Display << "wood";
        break;
    case Item::Iron:
        Display << "iron";
        break;
    case Item::Sword:
        Display << "sword";
        break;
    }
}
} // namespace

void InventoryView::Draw(const Bag& Pack, const Loadout& Gear) const
{
    Display << "hand: ";
    if (Gear.Hand)
        WriteName(*Gear.Hand, Display);
    else
        Display << "empty";

    Display << ", bag:";
    for (const auto& [Kind, Held] : Pack.GetItems())
    {
        Display << ' ' << Held.GetAmount() << ' ';
        WriteName(Kind, Display);
    }
    Display << '\n';
}

void InventoryView::ShowCraft(Crafting::CraftResult Result) const
{
    switch (Result)
    {
    case Crafting::CraftResult::Crafted:
        Display << "crafted\n";
        break;
    case Crafting::CraftResult::MissingIngredients:
        Display << "missing ingredients\n";
        break;
    }
}

void InventoryView::ShowEquip(Equipping::EquipResult Result) const
{
    switch (Result)
    {
    case Equipping::EquipResult::Equipped:
        Display << "equipped\n";
        break;
    case Equipping::EquipResult::NotCarried:
        Display << "not carried\n";
        break;
    }
}
} // namespace mellos::example
