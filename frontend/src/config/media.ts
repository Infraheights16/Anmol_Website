// Videos shown on the website.
//
// HOME PAGE "From our farm to your family" video. Host it on Cloudinary
// (a CDN for images and video), NOT in this repo:
//   - a video file in the repo is downloaded by every git clone and every
//     Netlify build, and served in one fixed size and format to everyone;
//   - Cloudinary serves it from a server near each visitor, picks the best
//     format for their browser (f_auto) and a sensible quality (q_auto),
//     and can stream it in pieces instead of one big download.
//
// Steps (the client's own Cloudinary account, free plan is enough):
//   1. cloudinary.com -> Media Library -> Upload the MP4 (720p is plenty).
//   2. Open it and copy its URL, e.g.
//      https://res.cloudinary.com/<cloud>/video/upload/v1765000000/anmol-farm.mp4
//   3. Paste it below. f_auto,q_auto are added automatically (see cdnVideo).
//   4. A play button appears on the farm photo; clicking it plays the video
//      in a pop-up. While this is null, the photo shows without a button.
const FARM_VIDEO_URL: string | null = null;

/**
 * Adds Cloudinary's automatic format + quality to a Cloudinary URL:
 *   .../video/upload/v1/x.mp4 -> .../video/upload/f_auto,q_auto/v1/x.mp4
 * Any other URL (or a /videos/... file in public/) is returned unchanged.
 */
export function cdnVideo(url: string): string {
  if (!url.includes("res.cloudinary.com") || url.includes("/upload/f_auto")) return url;
  return url.replace("/upload/", "/upload/f_auto,q_auto/");
}

export const FARM_VIDEO_SRC: string | null = FARM_VIDEO_URL ? cdnVideo(FARM_VIDEO_URL) : null;
