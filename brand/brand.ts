// What never changes from one campaign to the next. Seasons, garments, models and slogans belong to campaigns/.

export const BRAND = {
  name: "RYVO",
  angle: "36°",
  place: "Tunis",
  hero: {
    title: "Clothing at 36° north.",
    lead: "Black, white, and one angle. Delivered across Tunisia, paid on delivery.",
  },
  walls: ["From above, a name.", "From here, a place."],
  angleFacts: [
    "The cut at the foot of our R and our Y.",
    "The parallel that crosses Tunisia.",
    "The slope a sundial needs there to read the sun.",
  ],
  finale: { day: "In twelve hours, all of this turns black.", night: "In twelve hours, all of this turns white." },
  shopLabel: "Shop the collection",
} as const;
