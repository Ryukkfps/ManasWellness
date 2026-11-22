'use client';

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow, H2 } from "@/components/ui/Heading";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, Flip);
}

interface Props {
  photo?: string | null;
  fullName: string;
  title?: string | null;
  shortBio?: string | null;
}

// Placeholder photos (practice-space / wellness vibe) until real photography
// is supplied for the other 7 cells — TherapistProfile only has one `photo`
// field, no multi-image gallery. Index 2 (the center column, nth-child(3)
// in globals.css) is the card that survives into the docked layout, so it
// always uses the real therapist photo when available.
const PLACEHOLDER_PHOTOS = [
  { src: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&q=80&w=900", alt: "A counselling conversation in progress" },
  { src: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&q=80&w=700", alt: "Session notes on a desk" },
  { src: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&q=80&w=700", alt: "A calm, modern practice space" },
  { src: "https://images.unsplash.com/photo-1545389336-cf090694435e?auto=format&fit=crop&q=80&w=700", alt: "A mindfulness practice outdoors" },
  { src: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=700", alt: "A quiet moment of meditation" },
  { src: "https://images.unsplash.com/photo-1520206183501-b80df61043c2?auto=format&fit=crop&q=80&w=700", alt: "Rest and recovery" },
  { src: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&q=80&w=700", alt: "Grounding, hands-on activity" },
  { src: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=700", alt: "A nourishing, balanced meal" },
];

const CENTER_INDEX = 2;

// Scrubbed bento gallery, adapted from GSAP's "scrubbed bento gallery" demo
// (gsap.com/demo/scrubbed-bento-gallery). One continuous Flip transition:
// the compact bento grid collapses directly into a "docked" layout where
// only the center card (the therapist's photo) survives, enlarged into a
// portrait photo slot on the left, while the other 7 cards fade out and the
// bio text fades in on the right — landing on the same two-column layout
// the site used before, just arrived at via an animated transition instead
// of a separate static section.
export default function TherapistBentoGallery({ photo, fullName, title, shortBio }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const photoSlotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapEl = wrapRef.current;
    const galleryEl = galleryRef.current;
    const textEl = textRef.current;
    const photoSlotEl = photoSlotRef.current;
    if (!wrapEl || !galleryEl || !textEl || !photoSlotEl) return;

    let flipCtx: gsap.Context | undefined;

    const createTween = () => {
      const items = Array.from(galleryEl.querySelectorAll<HTMLElement>(".bento-gallery__item"));
      const centerItem = galleryEl.querySelector<HTMLElement>(".bento-gallery__item--center");
      const otherItems = items.filter((el) => el !== centerItem);
      if (!centerItem) return;

      flipCtx?.revert();

      // The bento grid's vw-based tracks are a desktop-only effect — on a
      // narrow viewport they squeeze into unreadably thin slices. Below md
      // (matches the rest of the site's Tailwind breakpoint), skip the
      // pin/Flip/scrub entirely and let the plain CSS media query
      // (globals.css) show a simple static stacked photo + text layout
      // instead.
      if (window.innerWidth < 768) {
        gsap.set([...items, textEl], { clearProps: "all" });
        return;
      }

      gsap.set(textEl, { autoAlpha: 0, pointerEvents: "none" });

      flipCtx = gsap.context(() => {
        // Flip.fit() measures the center card's current (bento) position
        // and the always-present, stably-positioned photo-slot element's
        // current position, then tweens between them — no class-toggling
        // or pre-measurement dance needed, since the target never moves.
        // Flip.fit()'s TS types return `object | Tween | null` generically,
        // but passing `duration` always makes it return a Tween.
        const flip = Flip.fit(centerItem, photoSlotEl, {
          ease: "expoScale(1, 2)",
          duration: 1,
        }) as gsap.core.Tween | null;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: galleryEl,
            start: "center center",
            // Matches roughly how much scroll distance the dock+fade
            // actually takes to visually finish (measured empirically) —
            // too large a value here holds the pin open well past the
            // point the animation completes, reading as a "stuck" dead
            // zone before the next section appears.
            end: "+=100%",
            scrub: true,
            pin: wrapEl,
            // app/template.tsx keeps a CSS transform applied on every page
            // at rest (fixes a flash-of-unanimated-content bug on load),
            // which makes it the containing block for position:fixed
            // descendants and breaks GSAP's default pin. Forcing
            // transform-based pinning sidesteps that entirely.
            pinType: "transform",
            // GSAP turns pinSpacing off by default when the pin's parent is
            // display:flex (the landing page wraps sections in flex-col).
            // Without it no scroll distance is reserved for the pin, so the
            // next section (Services) slides up underneath the pinned
            // gallery for the whole animation and overlaps it.
            pinSpacing: true,
          },
        });

        if (flip) tl.add(flip);
        tl.to(otherItems, { autoAlpha: 0 }, "<");
        tl.to(textEl, { autoAlpha: 1 }, "<");
        tl.set(textEl, { pointerEvents: "auto" });

        return () => gsap.set([...items, textEl], { clearProps: "all" });
      }, wrapEl);
    };

    createTween();
    window.addEventListener("resize", createTween);
    return () => {
      window.removeEventListener("resize", createTween);
      flipCtx?.revert();
    };
  }, []);

  return (
    <div ref={wrapRef} className="bento-gallery-wrap">
      <div ref={galleryRef} className="bento-gallery">
        {PLACEHOLDER_PHOTOS.map((placeholder, i) => {
          const isCenter = i === CENTER_INDEX;
          const src = isCenter && photo ? photo : placeholder.src;
          const alt = isCenter ? fullName : placeholder.alt;
          return (
            <div
              key={i}
              className={`bento-gallery__item${isCenter ? " bento-gallery__item--center" : ""}`}
            >
              <Image src={src} alt={alt} fill sizes="33vw" className="object-cover" />
            </div>
          );
        })}
      </div>

      <div className="bento-dock-target">
        <div ref={photoSlotRef} className="bento-dock-target__photo-slot" />
        <div ref={textRef} className="bento-gallery__text">
          <Eyebrow>About your therapist</Eyebrow>
          <H2>{fullName}</H2>
          {title && <p className="text-sage-700 font-medium">{title}</p>}
          {shortBio && (
            <div
              className="rich-text-content text-ink-muted"
              dangerouslySetInnerHTML={{ __html: shortBio }}
            />
          )}
          <div>
            <ButtonLink href="/about" variant="secondary">Learn more about me</ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
