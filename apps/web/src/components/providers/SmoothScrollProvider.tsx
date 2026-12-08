"use client";

import React, { useEffect, useState } from "react";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  if (reducedMotion) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        lerp: 0.22,
        wheelMultiplier: 1.05,
        smoothWheel: true,
        allowNestedScroll: true,
        anchors: true,
        prevent: (node) =>
          Boolean(node.closest(".leaflet-container, dialog, [data-lenis-prevent]")),
      }}
    >
      {children}
    </ReactLenis>
  );
}
