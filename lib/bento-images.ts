export interface BentoImage {
  url: string;
  alt: string;
}

// The 7 editable photos around the therapist's own photo, in the same order
// as their grid cells (nth-child 1,2,4,5,6,7,8 in globals.css — cell 3, the
// center one, is always the therapist's photo).
export const BENTO_SLOT_LABELS = [
  "Top left (tall)",
  "Top middle",
  "Top right (tall)",
  "Middle left",
  "Bottom right (tall)",
  "Bottom left",
  "Bottom middle",
];
export const BENTO_SLOT_COUNT = BENTO_SLOT_LABELS.length;

export const MAX_BENTO_ALT = 120;

// Shown for any slot the admin hasn't set (and for the center card if the
// therapist has no photo yet).
export const DEFAULT_BENTO_IMAGES: { src: string; alt: string }[] = [
  { src: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&q=80&w=900", alt: "A counselling conversation in progress" },
  { src: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&q=80&w=700", alt: "Session notes on a desk" },
  { src: "https://images.unsplash.com/photo-1545389336-cf090694435e?auto=format&fit=crop&q=80&w=700", alt: "A mindfulness practice outdoors" },
  { src: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=700", alt: "A quiet moment of meditation" },
  { src: "https://images.unsplash.com/photo-1520206183501-b80df61043c2?auto=format&fit=crop&q=80&w=700", alt: "Rest and recovery" },
  { src: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&q=80&w=700", alt: "Grounding, hands-on activity" },
  { src: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=700", alt: "A nourishing, balanced meal" },
];

export const DEFAULT_BENTO_CENTER = {
  src: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&q=80&w=700",
  alt: "A calm, modern practice space",
};

// next/image only serves local paths and hosts allow-listed in next.config —
// an arbitrary pasted URL would throw at render time and take the landing
// page down, so only admin uploads and the stock-photo host are accepted.
export function isAllowedBentoUrl(url: string) {
  return url === "" || url.startsWith("/api/uploads/") || url.startsWith("https://images.unsplash.com/");
}

// Saved photo wins per slot; an empty/missing slot falls back to its default.
export function resolveBentoImages(stored: BentoImage[] | null | undefined): { src: string; alt: string }[] {
  return DEFAULT_BENTO_IMAGES.map((fallback, i) => {
    const saved = stored?.[i];
    return saved?.url ? { src: saved.url, alt: saved.alt } : fallback;
  });
}
