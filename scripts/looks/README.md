# The looks of the opening picture

The studio where the person of the campaign stands (half black, half white, cut at 36 degrees on the wall and the floor), and the end of the wall that passes over the picture when the visitor swipes (`components/campaign/CampaignLooks.tsx`).

```
blender --background --factory-startup --python scripts/looks/build_set.py -- --man man.png --out renders
python scripts/looks/compose.py person.png renders/set-mobile-white-black.png mobile look.png
python scripts/looks/wall_end.py renders/wall-end.png public/media/plaza/wall-end.webp
npm run campaign:asset -- cut-at-36 look-olive-mobile look.png --source generated --alt "..."
```

| File | Makes |
|---|---|
| `build_set.py` | the four studios (tall and wide, black then white and white then black) and `wall-end.png`. About 2 min 30 s; `--draft` takes 40 s, `--only set` or `--only blade` makes one of the two |
| `wall_end.py` | the file of the page, from `wall-end.png`: the shadow without the grain of the render. Then raise `?v=` in `components/campaign/looks.ts` |
| `compose.py` | a cut-out person (transparent PNG) in one of these studios, where the clip of the campaign ends |

- `--man` is the person cut out. It is never seen in the render: its outline gives the shadow on the floor.
- Nothing here draws a garment. The person and the clothes come from a photo or from the clip.
- Made with Blender 4.5 LTS and an OptiX graphics card. Keep the renders out of this repository.
