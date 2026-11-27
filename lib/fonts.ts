// All curated font-pair options (see lib/theme-presets.ts FONT_PAIRS),
// loaded once here and combined into one className for <html>. Each uses
// preload: false — next/font only emits and fetches a font once its CSS
// variable is actually referenced in applied CSS, which the active pair's
// variable is (via the :root override in app/layout.tsx) and the inactive
// ones aren't. Keep this list in sync with FONT_PAIRS.
//
// Self-hosted (Latin subset, files in lib/font-files, from the OFL-licensed
// @fontsource packages) instead of next/font/google: the Google loader
// downloads fonts at build time, and Google's CSS endpoint intermittently
// answers with `font?kit=...&skey=...` URLs that Turbopack can't parse
// ("next/font/google queries have exactly one entry"), failing the build at
// random for whichever family it happened to hit. Local files can't do that.
//
// Each loader is written out in full on purpose: next/font requires every
// call to sit at module scope with literal arguments, so a shared helper
// function is rejected at build time.
import localFont from "next/font/local";

const fraunces = localFont({
  variable: "--font-fraunces",
  display: "swap",
  preload: false,
  src: [
    { path: "./font-files/fraunces-400.woff2", weight: "400", style: "normal" },
    { path: "./font-files/fraunces-500.woff2", weight: "500", style: "normal" },
    { path: "./font-files/fraunces-600.woff2", weight: "600", style: "normal" },
  ],
});

const plusJakarta = localFont({
  variable: "--font-plus-jakarta",
  display: "swap",
  preload: false,
  src: [
    { path: "./font-files/plus-jakarta-sans-400.woff2", weight: "400", style: "normal" },
    { path: "./font-files/plus-jakarta-sans-500.woff2", weight: "500", style: "normal" },
    { path: "./font-files/plus-jakarta-sans-600.woff2", weight: "600", style: "normal" },
    { path: "./font-files/plus-jakarta-sans-700.woff2", weight: "700", style: "normal" },
  ],
});

const playfair = localFont({
  variable: "--font-playfair",
  display: "swap",
  preload: false,
  src: [
    { path: "./font-files/playfair-display-500.woff2", weight: "500", style: "normal" },
    { path: "./font-files/playfair-display-600.woff2", weight: "600", style: "normal" },
    { path: "./font-files/playfair-display-700.woff2", weight: "700", style: "normal" },
  ],
});

const inter = localFont({
  variable: "--font-inter",
  display: "swap",
  preload: false,
  src: [
    { path: "./font-files/inter-400.woff2", weight: "400", style: "normal" },
    { path: "./font-files/inter-500.woff2", weight: "500", style: "normal" },
    { path: "./font-files/inter-600.woff2", weight: "600", style: "normal" },
    { path: "./font-files/inter-700.woff2", weight: "700", style: "normal" },
  ],
});

const lora = localFont({
  variable: "--font-lora",
  display: "swap",
  preload: false,
  src: [
    { path: "./font-files/lora-500.woff2", weight: "500", style: "normal" },
    { path: "./font-files/lora-600.woff2", weight: "600", style: "normal" },
  ],
});

const workSans = localFont({
  variable: "--font-work-sans",
  display: "swap",
  preload: false,
  src: [
    { path: "./font-files/work-sans-400.woff2", weight: "400", style: "normal" },
    { path: "./font-files/work-sans-500.woff2", weight: "500", style: "normal" },
    { path: "./font-files/work-sans-600.woff2", weight: "600", style: "normal" },
  ],
});

const cormorant = localFont({
  variable: "--font-cormorant",
  display: "swap",
  preload: false,
  src: [
    { path: "./font-files/cormorant-garamond-500.woff2", weight: "500", style: "normal" },
    { path: "./font-files/cormorant-garamond-600.woff2", weight: "600", style: "normal" },
    { path: "./font-files/cormorant-garamond-700.woff2", weight: "700", style: "normal" },
  ],
});

const nunito = localFont({
  variable: "--font-nunito",
  display: "swap",
  preload: false,
  src: [
    { path: "./font-files/nunito-sans-400.woff2", weight: "400", style: "normal" },
    { path: "./font-files/nunito-sans-500.woff2", weight: "500", style: "normal" },
    { path: "./font-files/nunito-sans-600.woff2", weight: "600", style: "normal" },
    { path: "./font-files/nunito-sans-700.woff2", weight: "700", style: "normal" },
  ],
});

const dmSerif = localFont({
  variable: "--font-dm-serif",
  display: "swap",
  preload: false,
  src: [{ path: "./font-files/dm-serif-display-400.woff2", weight: "400", style: "normal" }],
});

const dmSans = localFont({
  variable: "--font-dm-sans",
  display: "swap",
  preload: false,
  src: [
    { path: "./font-files/dm-sans-400.woff2", weight: "400", style: "normal" },
    { path: "./font-files/dm-sans-500.woff2", weight: "500", style: "normal" },
    { path: "./font-files/dm-sans-600.woff2", weight: "600", style: "normal" },
    { path: "./font-files/dm-sans-700.woff2", weight: "700", style: "normal" },
  ],
});

export const ALL_FONT_VARIABLES = [
  fraunces.variable,
  plusJakarta.variable,
  playfair.variable,
  inter.variable,
  lora.variable,
  workSans.variable,
  cormorant.variable,
  nunito.variable,
  dmSerif.variable,
  dmSans.variable,
].join(" ");
