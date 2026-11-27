import {
  HeartHandshake, Users2, Sprout, CalendarHeart, Brain, Heart, Moon, Sun,
  ShieldCheck, Smile, MessageCircle, Leaf, Compass, Flower2, LifeBuoy, Sparkles,
  type LucideIcon,
} from "lucide-react";

// Curated icon set for the landing page's "Is this for you?" row. The CMS
// stores only the key (lucide components can't be saved in the database).
export const CONCERN_ICONS: Record<string, { label: string; Icon: LucideIcon }> = {
  heartHandshake: { label: "Heart & hands", Icon: HeartHandshake },
  users: { label: "People", Icon: Users2 },
  sprout: { label: "Sprout", Icon: Sprout },
  calendarHeart: { label: "Calendar heart", Icon: CalendarHeart },
  brain: { label: "Mind", Icon: Brain },
  heart: { label: "Heart", Icon: Heart },
  moon: { label: "Moon / sleep", Icon: Moon },
  sun: { label: "Sun", Icon: Sun },
  shield: { label: "Shield", Icon: ShieldCheck },
  smile: { label: "Smile", Icon: Smile },
  message: { label: "Conversation", Icon: MessageCircle },
  leaf: { label: "Leaf", Icon: Leaf },
  compass: { label: "Compass", Icon: Compass },
  flower: { label: "Flower", Icon: Flower2 },
  lifebuoy: { label: "Support", Icon: LifeBuoy },
  sparkles: { label: "Sparkles", Icon: Sparkles },
};

export interface ConcernItem {
  label: string;
  icon: string;
}

export const MAX_CONCERNS = 8;
export const MAX_CONCERN_LABEL = 60;

export const DEFAULT_CONCERNS_EYEBROW = "Is this for you?";
export const DEFAULT_CONCERNS_HEADING = "Whatever brought you here, you don't have to carry it alone";
export const DEFAULT_CONCERNS: ConcernItem[] = [
  { icon: "heartHandshake", label: "Anxiety & Stress" },
  { icon: "users", label: "Relationships" },
  { icon: "sprout", label: "Grief & Transitions" },
  { icon: "calendarHeart", label: "Self-Esteem" },
];

interface StoredConcerns {
  concernsEyebrow?: string | null;
  concernsHeading?: string | null;
  concerns?: ConcernItem[] | null;
}

// Saved values win; anything unset falls back to the defaults above.
export function resolveConcerns(stored: StoredConcerns | null | undefined) {
  return {
    eyebrow: stored?.concernsEyebrow?.trim() || DEFAULT_CONCERNS_EYEBROW,
    heading: stored?.concernsHeading?.trim() || DEFAULT_CONCERNS_HEADING,
    items: stored?.concerns?.length ? stored.concerns : DEFAULT_CONCERNS,
  };
}
