// Upload types → the extension we always store them under. The extension is
// derived from the validated MIME type, never from the user's filename, so
// isVideoUrl() below can be trusted and the file route serves a matching type.
export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
};

// MP4 and WebM only: they play in every current browser. QuickTime (.mov)
// is left out on purpose — Firefox and some Chrome builds can't play it.
export const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

// For <input type="file" accept=...> in the admin.
export const MEDIA_ACCEPT = "image/*,video/mp4,video/webm";
export const MEDIA_HINT = "Images (JPG, PNG, GIF, WebP) up to 5 MB, or videos (MP4, WebM) up to 50 MB";

export function isVideoUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return /\.(mp4|webm)$/i.test(url.split(/[?#]/)[0]);
}
