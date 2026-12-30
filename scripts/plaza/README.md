# The plaza

The RYVO logo laid on the ground. Its letters are walls 9 metres high, its star is a sundial, and the blade of that sundial rises at 36 degrees, because a sundial's blade leans by the latitude of its place and the 36th parallel crosses Tunisia.

Everything is computed from the logo's own outlines (`components/intro/ryvo-logo-data.ts`). Nothing is placed by hand: if the logo changes, run the commands again.

```
blender --background --factory-startup --python scripts/plaza/build_plaza.py -- --glb public/media/plaza/plaza.glb
blender --background --factory-startup --python scripts/plaza/build_plaza.py -- --blend plaza.blend --plates renders
node scripts/plaza/link-preview.mjs
```

| Option | Makes | Used for |
|---|---|---|
| `--glb` | the model of the home page (33 KB, no texture) | `components/plaza/glb.ts` |
| `--blend` | the Blender scene, with sun and cameras | building a campaign's 3D objects on the plaza |
| `--plates` | five views, each one tall and wide, black and white | the place to attach to image and video prompts |
| `--draft` | the same views four times smaller | checking a framing in a few seconds |
| `link-preview.mjs` | `app/opengraph-image.jpg` | links shared on WhatsApp, Facebook, Instagram |

Made with Blender 4.5 LTS. Keep `.blend` files and plates out of this repository: they are heavy and the site does not need them.

In the scene: `COL_Plaza`, `COL_Ground`, `COL_Light`, `COL_Cameras`; objects `SM_`, materials `MAT_`, lights `LGT_`, cameras `CAM_`. One unit is one metre and north is up on the logo. The sun follows `lib/sun.ts`: change both together.
