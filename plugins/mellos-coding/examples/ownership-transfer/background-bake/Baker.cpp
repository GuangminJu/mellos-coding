#include "Baker.h"

#include <utility>

namespace mellos::example
{
Lightmap Baker::Bake(Scene Source)
{
    Lumens Sum(0);
    for (const Light& Each : Source.GetLights())
        Sum = Sum + Each.Output;
    return Lightmap{Sum};
}

std::future<Lightmap> Baker::BakeOnWorkerThread(Scene Source)
{
    return std::async(std::launch::async, &Baker::Bake, std::move(Source));
}
} // namespace mellos::example
