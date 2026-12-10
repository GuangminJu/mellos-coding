#include "Data/Bag.h"
#include "Data/Item.h"
#include "Data/Loadout.h"
#include "Data/Recipe.h"
#include "Rules/Crafting.h"
#include "Rules/Equipping.h"
#include "Ui/InventoryView.h"

#include <iostream>

using namespace mellos::example;

int main()
{
    const InventoryView Screen{std::cout};
    const Recipe SwordPlan{{Ingredient{Item::Wood, Count(1)}, Ingredient{Item::Iron, Count(2)}}, Item::Sword};

    Bag Pack;
    Pack.Add(Item::Wood, Count(2));
    Pack.Add(Item::Iron, Count(3));
    Loadout Gear;
    Screen.Draw(Pack, Gear);

    Screen.ShowCraft(Crafting::Craft(Pack, SwordPlan));
    Screen.ShowCraft(Crafting::Craft(Pack, SwordPlan));
    Screen.ShowEquip(Equipping::Equip(Pack, Gear, Item::Sword));
    Screen.Draw(Pack, Gear);
}
