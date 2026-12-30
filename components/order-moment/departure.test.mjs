import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../../scripts/load-ts.mjs";

const { layOut } = await loadTs(new URL("./departure.ts", import.meta.url));

const SCREENS = [[320, 568], [360, 640], [375, 667], [390, 844], [430, 932], [667, 320], [768, 1024], [1024, 768], [1280, 800], [1441, 901], [1920, 1080]];
const on = ([width, height]) => {
  const button = { left: 20, top: height - 120, width: width - 40, height: 48 };
  const star = { left: 60.5, top: height - 108, width: 24, height: 24 };
  return { screen: { left: 0, top: 0, width, height }, button, star, ...layOut({ screen: { left: 0, top: 0, width, height }, button, star }) };
};
const near = (a, b, message) => assert.ok(Math.abs(a - b) < 1e-6, `${message}: ${a} is not ${b}`);
const px = (value) => Number.parseFloat(value);

test("starts every part of the logo on a whole pixel, on any screen", () => {
  for (const size of SCREENS) {
    const { logo, openStar, measures } = on(size);
    for (const value of [logo.left, logo.top, logo.width, openStar.left, openStar.top, px(measures["--axis"]), px(measures["--overhang"])]) {
      assert.ok(Number.isInteger(value), `${value} on ${size}`);
    }
  }
});

test("keeps the proportions of the logo file, and its star where the file has it", () => {
  for (const size of SCREENS) {
    const { logo, openStar, measures } = on(size);
    const unit = logo.width / 429;
    near(logo.height, 175 * unit, "height");
    near(openStar.left + openStar.width / 2, 214 * unit, "star, across");
    near(openStar.top + openStar.height / 2, 106.24 * unit, "star, down");
    near(Math.min(openStar.width, openStar.height) * measures["--star-in-logo"], 136.56 * unit, "star, size");
  }
});

test("rests in the middle of the screen, with room for the open star and the dial around it", () => {
  for (const size of SCREENS) {
    const { screen, logo, openStar, measures } = on(size);
    assert.ok(Math.abs(logo.left + openStar.left + openStar.width / 2 - screen.width / 2) <= 0.5);
    assert.ok(Math.abs(logo.top + openStar.top + openStar.height / 2 - screen.height / 2) <= 0.5);
    assert.ok(px(measures["--star"]) * 1.2 < Math.min(screen.width, screen.height), `dial on ${size}`);
  }
});

test("leaves from the star of the button, at its size", () => {
  const { logo, openStar, star, measures } = on([390, 844]);
  near(logo.left + openStar.left + openStar.width / 2 + px(measures["--star-x"]), star.left + 12, "across");
  near(logo.top + openStar.top + openStar.height / 2 + px(measures["--star-y"]), star.top + 12, "down");
  near(px(measures["--star"]) * measures["--star-small"], 24, "size");
});
