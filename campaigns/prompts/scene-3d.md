Instructions for a 3D scene of the campaign, to be given to a Blender artist or an assistant that drives Blender.

Theme: {CAMPAIGN_THEME}. Place: {LOCATION}. Mood: {MOOD}. Look: {VISUAL_DIRECTION}. Colours: {COLOR_PALETTE}.

- Open the plaza made by scripts/plaza/build_plaza.py --blend and add the campaign's objects in their own collection, COL_Campaign. Do not change COL_Plaza.
- 1 unit is 1 metre. Names: SM_ for objects, MAT_ for materials, LGT_ for lights, CAM_ for cameras.
- Light: the plaza's sun at a real hour, nothing else.
- For the web: GLB under 150 KB and 15,000 triangles, no texture above 1024 px. Otherwise a clip of 5 seconds or a still picture.
- Never a garment in 3D: it would show a product that does not exist.
