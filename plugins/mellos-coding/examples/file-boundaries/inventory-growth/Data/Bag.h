#pragma once

#include "Data/Item.h"

#include <map>
#include <optional>

namespace mellos::example
{
class Count
{
public:
    constexpr explicit Count(unsigned InAmount) : Amount(InAmount) {}

    [[nodiscard]] constexpr std::optional<Count> Less(Count Taken) const
    {
        if (Amount < Taken.Amount)
            return std::nullopt;
        return Count(Amount - Taken.Amount);
    }

    [[nodiscard]] constexpr Count operator+(Count Added) const { return Count(Amount + Added.Amount); }
    [[nodiscard]] constexpr bool IsZero() const { return Amount == 0; }
    [[nodiscard]] constexpr unsigned GetAmount() const { return Amount; }

private:
    unsigned Amount;
};

class Bag
{
public:
    void Add(Item Kind, Count Added) { Items.insert_or_assign(Kind, CountOf(Kind) + Added); }

    [[nodiscard]] std::optional<Bag> Without(Item Kind, Count Taken) const
    {
        const std::optional<Count> Left = CountOf(Kind).Less(Taken);
        if (!Left)
            return std::nullopt;
        Bag Rest = *this;
        if (Left->IsZero())
            Rest.Items.erase(Kind);
        else
            Rest.Items.insert_or_assign(Kind, *Left);
        return Rest;
    }

    [[nodiscard]] Count CountOf(Item Kind) const
    {
        const auto Held = Items.find(Kind);
        return Held == Items.end() ? Count(0) : Held->second;
    }

    [[nodiscard]] const std::map<Item, Count>& GetItems() const { return Items; }

private:
    std::map<Item, Count> Items;
};
} // namespace mellos::example
