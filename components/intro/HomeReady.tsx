"use client";

import { useEffect } from "react";
import { HOME_READY_EVENT } from "./intro-controller";

export default function HomeReady() {
  useEffect(() => {
    document.documentElement.dataset.homeReady = "1";
    window.dispatchEvent(new Event(HOME_READY_EVENT));
  }, []);

  return null;
}
