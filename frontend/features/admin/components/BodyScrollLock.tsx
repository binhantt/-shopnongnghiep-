"use client";

import { useEffect } from "react";

/**
 * Prevents the `<body>` and `<html>` from scrolling so the admin shell's
 * own scrollable content area is the only scroll container.
 */
export function BodyScrollLock() {
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, []);

  return null;
}
