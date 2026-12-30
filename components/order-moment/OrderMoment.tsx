"use client";

import { useEffect, useLayoutEffect, useRef, useState, type AnimationEvent, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import RyvoLogo, { RYVO_LONG_RAYS, RYVO_SHORT_RAYS } from "@/components/shared/RyvoLogo";
import RyvoStar from "@/components/shared/RyvoStar";
import { flightTo, type Box } from "@/lib/flight";
import { ORDER_CONFIRMED_PATH } from "@/lib/routes";
import { lockPage } from "@/lib/scroll";
import { layOut, type Departure } from "./departure";
import { cancelOrderMoment, endOrderMoment, useOrderMoment } from "./order-moment";
import "./order-moment.css";

const HURRIED_RATE = 4;
// Longer than the whole movement on a slow phone: the shopper is never left behind the veil.
const GIVE_UP_AFTER_MS = 8000;
const QUARTERS = [0, 90, 180, 270];

// One mark every 9 degrees, a longer one every 36: the angle of the logo.
const DIAL_MARKS = Array.from({ length: 40 }, (_, i) => {
  const angle = (i * 9 * Math.PI) / 180;
  const [x, y] = [Math.sin(angle), -Math.cos(angle)];
  const inner = i % 4 === 0 ? 45 : 47.5;
  return `M${(x * inner).toFixed(2)} ${(y * inner).toFixed(2)}L${(x * 49.5).toFixed(2)} ${(y * 49.5).toFixed(2)}`;
}).join("");

// From the middle, where everything else is: the address bar of a phone can still come back and make the screen shorter.
const fromMiddle = ({ left, top, ...size }: Box, screen: Box): CSSProperties => ({
  left: `calc(50% + ${left - screen.width / 2}px)`,
  top: `calc(50% + ${top - screen.height / 2}px)`,
  ...size,
});

const onScreen = (selector: string) =>
  [...document.querySelectorAll(selector)].find((element) => element.getClientRects().length > 0);

const turned = (degrees: number) => ({ "--turn": `${degrees}deg` }) as CSSProperties;

export default function OrderMoment({ from }: { from: Departure }) {
  const pathname = usePathname();
  const phase = useOrderMoment((s) => s.phase);
  const [isGathered, setIsGathered] = useState(false);
  // Before the first image: given later, the browser would already have started the movement without them.
  const [{ logo, openStar, measures }] = useState(() => layOut(from));
  const root = useRef<HTMLDivElement>(null);
  const lockup = useRef<HTMLDivElement>(null);

  useEffect(lockPage, []);

  useEffect(() => {
    const timer = setTimeout(endOrderMoment, GIVE_UP_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (pathname === ORDER_CONFIRMED_PATH) return cancelOrderMoment;
  }, [pathname]);

  // A tap or a key, and the rest goes four times as fast.
  useEffect(() => {
    const hurry = () => {
      useOrderMoment.setState({ isHurried: true });
      root.current?.getAnimations({ subtree: true }).forEach((a) => a.updatePlaybackRate(HURRIED_RATE));
    };
    if (useOrderMoment.getState().isHurried) hurry();
    window.addEventListener("pointerdown", hurry);
    window.addEventListener("keydown", hurry);
    return () => {
      window.removeEventListener("pointerdown", hurry);
      window.removeEventListener("keydown", hurry);
    };
  }, [phase]);

  // The logo is complete and the confirmation is behind it: the logo lands on the header, the thread on the page's own.
  useLayoutEffect(() => {
    if (!isGathered || pathname !== ORDER_CONFIRMED_PATH) return;
    const headerLogo = onScreen("header [data-header-logo] svg") as SVGElement | undefined;
    const thread = onScreen("[data-order-thread]");
    if (!root.current || !lockup.current || !headerLogo || !thread) return endOrderMoment();

    const screen = root.current.getBoundingClientRect();
    const half = screen.height / 2;
    const { top, bottom } = thread.getBoundingClientRect();
    const flight = flightTo(lockup.current.getBoundingClientRect(), headerLogo.getBoundingClientRect());
    const { style } = root.current;
    style.setProperty("--fly-x", `${flight.x}px`);
    style.setProperty("--fly-y", `${flight.y}px`);
    style.setProperty("--fly-scale", String(flight.scale));
    style.setProperty("--thread-y", `${top - screen.top - half}px`);
    style.setProperty("--thread-length", String((Math.min(bottom, screen.bottom) - top) / half));
    headerLogo.style.visibility = "hidden";
    useOrderMoment.setState({ phase: "land" });
    return () => {
      headerLogo.style.visibility = "";
    };
  }, [isGathered, pathname]);

  const followAnimation = ({ animationName }: AnimationEvent) => {
    if (animationName === "om-letters-left") setIsGathered(true);
    if (animationName === "om-lands") endOrderMoment();
  };

  return (
    <div ref={root} className="order-moment" style={measures} data-phase={phase} aria-hidden="true" onAnimationEnd={followAnimation}>
      <div className="om-veil" />
      <div className="om-bar" style={from.button} />
      <div className="om-line om-line-across" />
      <div className="om-line om-line-north" />
      <div className="om-line om-line-south" />
      <div className="om-dial">
        <svg className="om-marks" viewBox="-50 -50 100 100" fill="none" stroke="currentColor">
          <path d={DIAL_MARKS} vectorEffect="non-scaling-stroke" />
        </svg>
        {QUARTERS.map((turn) => (
          <div key={turn} className="om-side" style={turned(turn)} />
        ))}
      </div>
      <div className="om-shock" />
      {QUARTERS.map((turn) => (
        <div key={turn} className="om-pulse" style={turned(turn)} />
      ))}
      <div ref={lockup} className="om-lockup" style={fromMiddle(logo, from.screen)}>
        <div className="om-letters om-letters-left">
          <div className="om-letters-content">
            <RyvoLogo shapes={["r-body", "r-foot", "y"]} />
          </div>
        </div>
        <div className="om-letters om-letters-right">
          <div className="om-letters-content">
            <RyvoLogo shapes={["v", "o"]} />
          </div>
        </div>
        <div className="om-star" style={openStar}>
          <div className="om-star-beat">
            <RyvoStar className="om-rays" shapes={RYVO_LONG_RAYS} />
            <RyvoStar className="om-rays om-rays-short" shapes={RYVO_SHORT_RAYS} />
          </div>
          <RyvoStar className="om-rays om-star-light" />
        </div>
      </div>
    </div>
  );
}
