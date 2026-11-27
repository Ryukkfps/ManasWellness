import { isVideoUrl } from "@/lib/media";

interface Props {
  src: string;
  alt?: string;
  className?: string;
  // Ambient: silent, looping, no controls — for backgrounds, thumbnails and
  // anything inside a link (controls there would swallow the click). Without
  // it a video gets normal controls, for detail pages where it's the content.
  ambient?: boolean;
}

// Renders an uploaded image or video from the same URL field. Videos are
// recognised by extension (see lib/media.ts), so no database change is needed.
export default function Media({ src, alt = "", className, ambient = false }: Props) {
  if (isVideoUrl(src)) {
    return ambient ? (
      <video
        src={src}
        className={className}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
      />
    ) : (
      // #t=0.001 makes iOS Safari paint the first frame as a poster.
      <video
        src={`${src}#t=0.001`}
        className={className}
        controls
        playsInline
        preload="metadata"
        aria-label={alt || undefined}
      />
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} />;
}
