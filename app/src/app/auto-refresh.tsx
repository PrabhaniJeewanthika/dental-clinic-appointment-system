"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Keeps expected times current and shows changes made on another screen. */
export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 30_000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}
