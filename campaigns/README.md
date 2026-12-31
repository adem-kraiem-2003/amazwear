# Changing the campaign

The home page is made of two things that never mix:

| | Where | Changes |
|---|---|---|
| **The brand**: the plaza, the 36 degrees, day and night, the words of the first and last screens | `brand/brand.ts`, `components/plaza/`, `public/media/plaza/` | almost never |
| **The campaign**: clip, photos, words, colours, products shown first | `campaigns/<id>/`, `public/media/campaigns/<id>/` | every season |

Products, prices, colours, sizes and stock belong to neither: they come from the back-office.

## A new campaign in six steps

1. **Folder.** Copy `campaigns/cut-at-36/brief.json` to `campaigns/<id>/brief.json` and write the new theme in it.
2. **Prompts.** `npm run campaign:prompt -- <id> hero-video FORMAT=9:16` prints a prompt ready to paste, with the rules of the brand at the end. The others: `editorial-photo`, `lifestyle`, `background`, `blender-concept`, `scene-3d`, `effect`, `social`.
3. **Pictures.** Generate, film or photograph them **outside this project**. Nothing here creates pictures by itself. For the place, attach an image of the plaza rendered with `scripts/plaza` (see its README). For the garment, attach the real photos.
4. **Files.** Each picture and clip goes through the same command. It resizes, compresses, removes the sound, cuts at 5 seconds (`--start` and `--seconds` choose which ones) and writes `assets.json`:

   ```
   npm run campaign:asset -- <id> hero-mobile C:/clips/vertical.mp4 --source generated --alt "What the picture shows"
   ```

   `--source` says the truth about where it comes from: `photograph`, `film`, `generated` or `3d`.
5. **Page.** Copy `campaigns/cut-at-36/campaign.ts`, change the words, the names of the assets and the products to show first. Then, in `campaigns/index.ts`, add it to `CAMPAIGNS` and give its id to `ACTIVE`. `sequence` and `details` are optional: without them, their section disappears.
6. **Check.** `npm test` refuses a missing file, a clip that is too heavy, a picture without a description, words that can't be read on their background and an incomplete brief.

To see a campaign before it goes live, set `NEXT_PUBLIC_CAMPAIGN=<id>` for one build. `NEXT_PUBLIC_CAMPAIGN=none` shows the page between two campaigns: the brand and the products are enough.

## What works best

- **Hero**: the descent of the plaza ends in it. It opens as a small door in the great shadow, plays there and grows until it fills the screen. The person has to be recognisable at 80 pixels wide: standing, whole, in front of a plain wall.
- **Hero clip**: 5 seconds, one vertical 9:16 and one horizontal 16:9, and the last picture is the one that stays. A photo alone works too, on both screens or on one of them.
- **Looks** (`hero.looks`): once the clip is over, a swipe over the opening picture shows the same person wearing something else. Take the photos from a tripod, in one go: same person, place, light and pose, so that only the garment changes behind the edge. From one look to the next the black and white halves of the wall change sides. One tall and one wide picture for each look, framed like the last picture of the clip. Another person works too, if they stand at the same place and at the same size.
- **Today they are test pictures**: the man of the clip, his black hoodie recoloured by computer from the photos of each colour, in a wall and a floor made with Blender (`scripts/looks`). `assets.json` says `generated`. Replace them with photos: run `npm run campaign:asset` with the same names (`look-olive-mobile`, `look-olive-desktop`…) and `--source photograph`.
- **Sequence**: photos with the same pose, place and light, where only the colour of the garment changes. The page pulls one over the other along a line at 36 degrees.
- **Hero door**: at the start of the clip the person already has some room above the head. The door opens on that picture.
- **Details**: one garment photographed whole and flat, cut out on a transparent background (1100 pixels wide or more). The camera goes from it to its details: write where each one is, in shares of that photo (`stops`). To stay sharp, lay a closer photo of the same detail exactly over it (`closeUps`): same light, same place. A last photo, of another garment, can cover it at the end. `npm test` refuses a generated picture here.
- **Words**: a title can be the brand's slogan. The rest is what the garment has or what the shop does, in the words of the Instagram captions. No sentence about the brand itself, no metaphor, nothing a seller wouldn't say out loud.
- **Garments** are photographed, never modelled in 3D and never redrawn: a shop shows what it sells.
