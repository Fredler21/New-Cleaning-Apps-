import { SITE_URL } from "@/components/seo/Meta";

/** The site's Pinterest profile, linked from the article footer area. */
export const PINTEREST_PROFILE_URL = "https://www.pinterest.com/TryCleaningHack/";

/**
 * Pinterest's "pin/create" link. No script tag is needed: Pinterest opens its
 * own save dialog pre-filled with the page URL, the image and the description.
 * Every value is URL-encoded here, so callers pass plain strings.
 */
export function pinCreateUrl({ url, image, description }: { url: string; image: string; description: string }): string {
  return (
    "https://www.pinterest.com/pin/create/button/" +
    `?url=${encodeURIComponent(url)}` +
    `&media=${encodeURIComponent(image)}` +
    `&description=${encodeURIComponent(description)}`
  );
}

/** The Pinterest "P" mark, the same path the site footer uses. */
export function PinterestIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345c-.091.379-.293 1.194-.333 1.361-.052.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
    </svg>
  );
}

type PinterestSaveButtonProps = {
  slug: string;
  title: string;
  /** Path under /public of the image to pin (the tall `pinImage` when a post has one, else the cover). */
  image: string;
  /** "bar" matches the X and Facebook share buttons; "overlay" sits on the hero image. */
  variant?: "bar" | "overlay";
};

export function PinterestSaveButton({ slug, title, image, variant = "bar" }: PinterestSaveButtonProps) {
  const href = pinCreateUrl({
    url: `${SITE_URL}/cleaning-hacks/${slug}`,
    image: `${SITE_URL}${image}`,
    description: title,
  });
  const label = `Save "${title}" to Pinterest`;

  if (variant === "overlay") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-xl bg-[#E60023] px-3.5 py-2 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:brightness-110 active:scale-[0.97]"
        aria-label={label}
      >
        <PinterestIcon />
        Save
      </a>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200"
      style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
      aria-label={label}
    >
      <PinterestIcon className="h-4 w-4 text-[#E60023]" />
      Save
    </a>
  );
}

/** "Follow on Pinterest" link for the article footer area. */
export function FollowOnPinterest() {
  return (
    <a
      href={PINTEREST_PROFILE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200"
      style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
    >
      <PinterestIcon className="h-4 w-4 text-[#E60023]" />
      Follow on Pinterest
    </a>
  );
}
