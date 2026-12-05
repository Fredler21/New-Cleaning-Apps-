import { NewsletterForm } from "@/components/newsletter/NewsletterForm";

type NewsletterSignupProps = {
  /**
   * Outer margin classes. The homepage keeps the original `my-16`; article
   * pages pass "" so the box sits in the column's own spacing.
   */
  className?: string;
  heading?: string;
  blurb?: string;
  /** Tighter padding and a smaller heading for use inside an article column. */
  compact?: boolean;
};

/**
 * The email signup box. One component for the homepage and for the two
 * placements on every article (after the steps, and at the end), so the
 * markup, copy and styling stay identical everywhere. The form itself posts
 * to the existing /api/subscribe handler via NewsletterForm.
 */
export function NewsletterSignup({
  className = "my-16",
  heading = "Get Premium Cleaning Briefs",
  blurb = "Weekly high-impact hacks, curated for a spotless home. No spam, unsubscribe anytime.",
  compact = false,
}: NewsletterSignupProps) {
  return (
    <section
      className={`${className} overflow-hidden rounded-2xl`}
      style={{ background: "var(--accent-light)", border: "1px solid var(--accent-surface)" }}
      aria-label="Email signup"
    >
      <div className={compact ? "px-6 py-8 sm:px-8 sm:py-10" : "px-6 py-12 sm:px-10 sm:py-14"}>
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: "var(--accent-surface)", color: "var(--accent)" }}>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
            </svg>
          </div>
          <h2 className={compact ? "text-xl font-semibold tracking-tight sm:text-2xl" : "text-2xl font-semibold tracking-tight sm:text-3xl"} style={{ color: "var(--text)" }}>
            {heading}
          </h2>
          <p className="mt-3 text-sm" style={{ color: "var(--text-secondary)" }}>{blurb}</p>
          <NewsletterForm />
        </div>
      </div>
    </section>
  );
}
