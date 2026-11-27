'use client';

import { useEffect, useState } from "react";
import Image from "next/image";

// Always shows on initial load (unlike loading.tsx, which only appears when
// a route's data fetch is actually slow) — a fixed branded intro, then fades
// out to reveal the page underneath, which has already rendered behind it.
export default function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 3000);
    const removeTimer = setTimeout(() => setVisible(false), 3500);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-cream transition-opacity duration-500 ${
        fading ? "opacity-0" : "opacity-100"
      }`}
    >
      <Image
        src="/brand/logo.svg"
        alt="Manas Wellness"
        width={500}
        height={500}
        priority
        className="w-24 h-24 rounded-lg object-cover animate-pulse"
      />
    </div>
  );
}
