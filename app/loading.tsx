import Image from "next/image";

// Shown by Next.js automatically while a route segment's server data is
// loading (our pages are force-dynamic with Prisma calls, so this covers
// navigations between pages). Full-screen so it reads as a branded splash,
// not a small widget — the logo itself is the loading indicator.
export default function Loading() {
  return (
    <div className="loader-delayed fixed inset-0 z-50 flex items-center justify-center bg-cream">
      <Image
        src="/brand/logo.svg"
        alt="Manas Wellness"
        width={500}
        height={500}
        priority
        className="w-20 h-20 rounded-lg object-cover animate-pulse"
      />
    </div>
  );
}
