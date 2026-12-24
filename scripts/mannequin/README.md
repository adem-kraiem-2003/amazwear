# Size Check mannequin

`build_mannequin.py` writes `public/media/size-check/mannequin.bin` (about 240 KB), the 3D figure of the Size Check panel. Do not edit that file by hand.

The body comes from [MakeHuman](https://github.com/makehumancommunity/makehuman), whose assets are released under **CC0** (public domain, free for commercial use). The script smooths it into a faceless shop mannequin.

## Rebuild

1. Put these files from `makehuman/data/` in one folder:
   - `3dobjs/base.obj`
   - `rigs/default.mhskel` and `rigs/default_weights.mhw`
   - `targets/macrodetails/caucasian-male-young.target`
   - `targets/macrodetails/universal-male-young-averagemuscle-{average,max,min}weight.target`
   - `targets/macrodetails/height/male-young-averagemuscle-{average,max,min}weight-{max,min}height.target`
   - `targets/macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions.target`
2. Run `python scripts/mannequin/build_mannequin.py <folder>` (needs `numpy` and `scipy`, about 30 seconds).
3. Raise `?v=` in `components/size-check/loadMannequin.ts`, because browsers keep the file for a year.
4. Run `npm test`: `lib/mannequin.test.mjs` checks that the figure weighs what the customer typed.
