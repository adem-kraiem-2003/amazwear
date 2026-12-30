// What never changes from one campaign to the next. Seasons, garments, models and slogans belong to campaigns/.
// The title is the brand's own line. Everything else is a fact, said the way a shopkeeper would say it.

export const BRAND = {
  name: "RYVO",
  angle: "36°",
  place: "Tunis",
  hero: {
    title: "Cut at 36°.",
    lead: "Streetwear from Tunisia. We deliver anywhere in the country, and you pay when it arrives.",
  },
  shadows: "The shadows run on Tunis time.",
  angleText: "The R and the Y in our logo are cut at 36°. The 36th parallel also crosses Tunisia, south of Tunis.",
  finale: { day: "Come back tonight. It'll look like this.", night: "Come back in the morning. It'll look like this." },
  shopLabel: "Shop the collection",
  delivery: "We deliver to all 24 governorates. You pay when it arrives.",
} as const;
