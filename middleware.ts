import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

export default NextAuth(authConfig).auth;

// /api/upload and /api/uploads are excluded: Next's middleware layer buffers
// only the first 10MB of a request body, which silently truncated video
// uploads (they failed with "Failed to parse body as FormData"). The upload
// route checks the admin session itself before reading the body, and
// /api/uploads is public file serving, so nothing here is left unguarded.
export const config = {
  matcher: ["/((?!_next/static|_next/image|uploads|api/upload|favicon.ico).*)"],
};
