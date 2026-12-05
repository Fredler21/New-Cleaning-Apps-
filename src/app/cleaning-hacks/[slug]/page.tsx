import type { Metadata } from "next";
import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Clock, Info, ListChecks } from "lucide-react";
import { notFound, permanentRedirect } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { PostTOC } from "@/components/posts/PostTOC";
import { PostTopBar } from "@/components/posts/PostTopBar";
import { ReadingProgress } from "@/components/posts/ReadingProgress";
import { MobileTOC } from "@/components/posts/MobileTOC";
import { MobileActionBar } from "@/components/posts/MobileActionBar";
import { titleToId } from "@/lib/format";
import { renderInlineLinks, renderStepBody, stripBoxTokens } from "@/lib/inline-links";
import { SafetyNote } from "@/components/posts/SafetyNote";
import { ShareBar } from "@/components/posts/ShareBar";
import { SaveHackButton } from "@/components/posts/SaveHackButton";
import { FollowOnPinterest, PinterestSaveButton } from "@/components/posts/PinterestSave";
import { NewsletterSignup } from "@/components/newsletter/NewsletterSignup";
import { RelatedGuides } from "@/components/posts/RelatedGuides";
import { PostGrid } from "@/components/posts/PostGrid";
import { ViewTracker } from "@/components/posts/ViewTracker";
import { Badge } from "@/components/ui/Badge";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_URL, SITE_NAME } from "@/components/seo/Meta";
import { posts, getPostBySlug, getPostByPreviousSlug } from "@/data/posts";
import { internalLinks } from "@/data/internal-links";
import { categoryHref, categoryName } from "@/lib/categories";
import { seoDescriptions } from "@/data/seo-descriptions";
import { seoTitles } from "@/data/seo-titles";
import { ImageAttribution } from "@/components/posts/ImageAttribution";
import { FieldNotes } from "@/components/posts/FieldNotes";
import { PostPhotos } from "@/components/posts/PostPhotos";
import { BeforeAfterFigure } from "@/components/posts/BeforeAfterFigure";
import { AffiliateDisclosure } from "@/components/posts/AffiliateDisclosure";
import { FreePrintable } from "@/components/posts/FreePrintable";
import { hasAffiliateLinks } from "@/data/affiliate";
import { MethodComparison } from "@/components/posts/MethodComparison";
import { CostBreakdown } from "@/components/posts/CostBreakdown";
import type { SectionKey } from "@/types/post";

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const post = getPostBySlug(params.slug);
  if (!post) {
    return {
      title: { absolute: "Post not found | TryCleaningHacks" },
      description: "The requested post was not found.",
    };
  }

  const url = `${SITE_URL}/cleaning-hacks/${post.slug}`;
  // Prefer a shorter title for the <title> tag when the H1 would overflow the
  // ~60-char SERP limit. The on-page H1 still uses the full post.title.
  const fullTitle = `${seoTitles[post.slug] ?? post.title} | ${SITE_NAME}`;
  // Prefer a tight, keyword-front-loaded search snippet (~155 chars) when one
  // exists. Fall back to the longer on-page excerpt otherwise.
  const description = seoDescriptions[post.slug] ?? post.excerpt;
  // Only a real content edit sets dateUpdated (see Post type), so article:modified_time
  // is emitted only when it is later than the publish date.
  const modifiedTime = post.dateUpdated && post.dateUpdated > post.datePublished ? `${post.dateUpdated}T00:00:00Z` : undefined;

  return {
    // Use `absolute` so Next.js's root `title.template` ("%s | TryCleaningHacks")
    // does not double-append the brand suffix to a title that already includes it.
    title: { absolute: fullTitle },
    description,
    keywords: [categoryName(post.category), ...post.tags, "cleaning hacks", "home cleaning"],
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      images: [
        { url: post.coverImage, width: 1200, height: 630, alt: post.coverAlt ?? post.title },
        // The tall 2:3 Pin image is listed second, so og:image stays the cover.
        ...(post.pinImage ? [{ url: post.pinImage, width: 1000, height: 1500, alt: post.coverAlt ?? post.title }] : []),
      ],
      locale: "en_US",
      type: "article",
      publishedTime: `${post.datePublished}T00:00:00Z`,
      ...(modifiedTime ? { modifiedTime } : {}),
      authors: [post.author ?? "Fredler Pierre-Louis"],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [post.coverImage],
    },
  };
}

export default function PostDetailPage({ params }: { params: { slug: string } }) {
  const post = getPostBySlug(params.slug);

  if (!post) {
    // The slug may be a retired one from a rename. 308-redirect it to the
    // post's current slug so URLs Google already indexed never 404.
    const moved = getPostByPreviousSlug(params.slug);
    if (moved) {
      permanentRedirect(`/cleaning-hacks/${moved.slug}`);
    }
    notFound();
  }

  const related = posts.filter((item) => item.category === post.category && item.slug !== post.slug).slice(0, 3);
  const linkedSlugs = internalLinks[post.slug] ?? [];
  const linkedPosts = linkedSlugs.map((s) => getPostBySlug(s)).filter(Boolean) as typeof posts;

  // Titles only. MobileTOC is a client component, so whole steps would ship every body in the page payload.
  const tocSteps = post.steps.map(({ title }) => ({ title }));
  const categoryLabel = categoryName(post.category);

  /* ── Section assembly ──────────────────────────────────────────────────
     Every article rendering the identical supplies -> steps -> tips -> FAQ
     skeleton is what makes a library of guides read as templated output. A
     post can set `sectionOrder` to rearrange or omit these, and the extra
     sections (field notes, photos, comparison, cost) only render when that
     post actually has the data, so they vary naturally between articles.  */
  const sectionBlocks: Record<SectionKey, React.ReactNode> = {
    supplies: (
      <>
                  {/* Supplies / Ingredients */}
                  <section id="supplies" className="rounded-xl p-6" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                    <h2 className="flex items-center gap-2 text-xl font-semibold" style={{ color: "var(--text)" }}>
                      <svg className="h-5 w-5 text-teal-700 dark:text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      What You&apos;ll Need
                    </h2>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {post.supplies.map((supply) => (
                        <div key={supply} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5" style={{ background: "var(--surface-hover)", border: "1px solid var(--border)" }}>
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-teal-50 text-xs text-teal-700 dark:text-teal-400 dark:bg-teal-500/10"><Check className="h-3.5 w-3.5" aria-hidden="true" /></span>
                          <span className="text-sm" style={{ color: "var(--text-secondary)" }}>{supply}</span>
                        </div>
                      ))}
                    </div>
                  </section>

      </>
    ),
    steps: (
      <>
                  {/* Steps */}
                  <section id="steps" className="space-y-5">
                    <h2 className="flex items-center gap-2 text-xl font-semibold" style={{ color: "var(--text)" }}>
                      <svg className="h-5 w-5 text-teal-700 dark:text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {post.stepsHeading ?? "Step-by-Step Instructions"}
                    </h2>
                    {post.steps.map((step, index) => (
                      <Fragment key={step.title}>
                      {post.printable?.beforeStep === step.title && (
                        <FreePrintable
                          pdf={post.printable.id}
                          title={post.printable.title}
                          blurb={post.printable.blurb}
                          buttonLabel={post.printable.buttonLabel}
                          postUrl={`/cleaning-hacks/${post.slug}`}
                        />
                      )}
                      <section id={titleToId(step.title)} className="rounded-xl p-6 transition-all duration-200" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                        <div className="flex items-start gap-4">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-sm font-bold text-teal-700 dark:text-teal-400 dark:bg-teal-500/10">{index + 1}</span>
                          <div>
                            <h3 className="text-lg font-semibold" style={{ color: "var(--text)" }}>{step.title}</h3>
                            <div className="mt-3 space-y-3">{renderStepBody(step.body, "text-[15px] leading-7", { color: "var(--text-secondary)" })}</div>
                          </div>
                        </div>
                      </section>
                      </Fragment>
                    ))}
                  </section>
                  {post.printable?.afterSteps && (
                    <FreePrintable
                      pdf={post.printable.id}
                      title={post.printable.title}
                      blurb={post.printable.blurb}
                      buttonLabel={post.printable.buttonLabel}
                      postUrl={`/cleaning-hacks/${post.slug}`}
                    />
                  )}
                  {!post.printable?.afterSteps && <NewsletterSignup className="" compact />}

      </>
    ),
    beforeAfter: post.beforeAfter ? <BeforeAfterFigure image={post.beforeAfter} /> : null,
    fieldNotes: post.fieldNotes?.length ? <FieldNotes notes={post.fieldNotes} /> : null,
    photos: post.photos?.length ? <PostPhotos photos={post.photos} /> : null,
    comparison: post.comparison?.length ? <MethodComparison rows={post.comparison} /> : null,
    cost: post.costBreakdown?.length ? <CostBreakdown rows={post.costBreakdown} /> : null,
    proTips: (
      <>
                  {/* Pro tips */}
                  <section id="pro-tips" className="rounded-xl border border-teal-200 bg-teal-50 p-6 dark:border-teal-400/20 dark:bg-teal-500/5">
                    <h2 className="flex items-center gap-2 text-xl font-semibold" style={{ color: "var(--text)" }}>
                      <svg className="h-5 w-5 text-teal-700 dark:text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                      Pro Tips
                    </h2>
                    <ul className="mt-4 space-y-3">
                      {post.proTips.map((tip) => (
                        <li key={tip} className="flex items-start gap-3 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-teal-100 text-xs text-teal-700 dark:text-teal-400 dark:bg-teal-500/10"><Check className="h-3.5 w-3.5" aria-hidden="true" /></span>
                          <span>{renderInlineLinks(tip)}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
      </>
    ),
    faq: (
      <>
                  {/* FAQ section */}
                  {post.faqs && post.faqs.length > 0 && (
                    <section id="faq" className="rounded-xl p-6" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                      <h2 className="flex items-center gap-2 text-xl font-semibold" style={{ color: "var(--text)" }}>
                        <svg className="h-5 w-5 text-teal-700 dark:text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {post.faqTitle ?? "Frequently Asked Questions"}
                      </h2>
                      <div className="mt-4 space-y-4">
                        {post.faqs.map((faq) => (
                          <details key={faq.question} className="group rounded-lg" style={{ background: "var(--surface-hover)", border: "1px solid var(--border)" }}>
                            <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium" style={{ color: "var(--text)" }}>
                              {faq.question}
                            </summary>
                            <p className="px-4 pb-4 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                              {renderInlineLinks(faq.answer)}
                            </p>
                          </details>
                        ))}
                      </div>
                    </section>
                  )}
      </>
    ),
  };

  const DEFAULT_SECTION_ORDER: SectionKey[] = [
    "supplies",
    "steps",
    // The payoff shot sits after the method, so it reads as the result of the
    // steps rather than as a promise made before them.
    "beforeAfter",
    "fieldNotes",
    "photos",
    "comparison",
    "cost",
    "proTips",
    "faq",
  ];
  const orderedSections = (post.sectionOrder ?? DEFAULT_SECTION_ORDER).map((key) => (
    <Fragment key={key}>{sectionBlocks[key]}</Fragment>
  ));


  return (
    <>
      <ViewTracker slug={post.slug} />
      <ReadingProgress />
      <PostTopBar />

      <Container>
        <article className="py-8 pb-24 sm:py-12 lg:pb-12">
          {/* Editorial-style header: breadcrumb + title + byline + hero figure,
              modeled on the wavehooks / Helpful-Content article layout that
              AdSense reviewers recognise as a normal blog post. */}
          <nav
            className="mb-4 flex flex-wrap items-center gap-1.5 text-xs"
            style={{ color: "var(--muted)" }}
            aria-label="Breadcrumb"
          >
            <Link href="/" className="hover:underline">Home</Link>
            <span aria-hidden>›</span>
            <Link href="/cleaning-hacks" className="hover:underline">Cleaning Hacks</Link>
            <span aria-hidden>›</span>
            <Link
              href={categoryHref(post.category)}
              className="hover:underline"
            >
              {categoryName(post.category)}
            </Link>
          </nav>

          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge variant="teal">{categoryName(post.category)}</Badge>
            <Badge><Clock className="h-3.5 w-3.5" aria-hidden="true" />{post.readTime}</Badge>
          </div>

          <h1
            className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
            style={{ color: "var(--text)" }}
          >
            {post.title}
          </h1>

          <div
            className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            <span>
              By{" "}
              <Link
                href="/author/fredler-pierre-louis"
                className="font-medium hover:underline"
                style={{ color: "var(--accent)" }}
              >
                {post.author ?? "Fredler Pierre-Louis"}
              </Link>
            </span>
            <span aria-hidden>•</span>
            <time dateTime={post.datePublished}>
              {new Date(post.datePublished).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
                timeZone: "UTC",
              })}
            </time>
            {post.dateUpdated && post.dateUpdated > post.datePublished && (
              <>
                <span aria-hidden>•</span>
                <span>
                  Updated{" "}
                  {new Date(post.dateUpdated).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    timeZone: "UTC",
                  })}
                </span>
              </>
            )}
          </div>

          <p
            className="mt-4 max-w-2xl text-base leading-7 sm:text-lg"
            style={{ color: "var(--text-secondary)" }}
          >
            {post.excerpt}
          </p>

          <figure className="mt-6 overflow-hidden rounded-2xl" style={{ border: "1px solid var(--border)" }}>
            <div className="relative aspect-[16/9] w-full">
              <Image
                src={post.coverImage}
                alt={post.coverAlt ?? post.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1200px"
                className="object-cover"
              />
              <PinterestSaveButton slug={post.slug} title={post.title} image={post.pinImage ?? post.coverImage} variant="overlay" />
            </div>
            <figcaption
              className="px-4 py-2 text-xs"
              style={{
                background: "var(--surface)",
                color: "var(--muted)",
                borderTop: "1px solid var(--border)",
              }}
            >
              {post.title}, illustrated for {SITE_NAME}
            </figcaption>
          </figure>

          <div className="mt-2">
            <ImageAttribution slug={post.slug} />
          </div>

          {hasAffiliateLinks(post) && <AffiliateDisclosure />}

          {post.printable && (
            <FreePrintable
              pdf={post.printable.id}
              title={post.printable.title}
              blurb={post.printable.blurb}
              buttonLabel={post.printable.buttonLabel}
              postUrl={`/cleaning-hacks/${post.slug}`}
            />
          )}

          {/* Article + HowTo structured data */}
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "Article",
              headline: post.title,
              description: post.excerpt,
              image: post.pinImage ? [`${SITE_URL}${post.coverImage}`, `${SITE_URL}${post.pinImage}`] : `${SITE_URL}${post.coverImage}`,
              datePublished: `${post.datePublished}T00:00:00Z`,
              dateModified: `${post.dateUpdated ?? post.datePublished}T00:00:00Z`,
              inLanguage: "en",
              author: post.author
                ? { "@type": "Person", name: post.author, url: `${SITE_URL}/about` }
                : { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/about` },
              publisher: {
                "@type": "Organization",
                name: SITE_NAME,
                logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/logo.png`, width: 1000, height: 1004 },
              },
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `${SITE_URL}/cleaning-hacks/${post.slug}`,
              },
            }}
          />
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "HowTo",
              name: post.title,
              description: post.excerpt,
              image: `${SITE_URL}${post.coverImage}`,
              totalTime: `PT${parseInt(post.readTime)}M`,
              estimatedCost: {
                "@type": "MonetaryAmount",
                currency: "USD",
                value: "0",
              },
              supply: post.supplies.map((s) => ({ "@type": "HowToSupply", name: s })),
              step: post.steps.map((step, i) => ({
                "@type": "HowToStep",
                position: i + 1,
                name: step.title,
                text: stripBoxTokens(step.body),
                url: `${SITE_URL}/cleaning-hacks/${post.slug}#${titleToId(step.title)}`,
              })),
            }}
          />
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                { "@type": "ListItem", position: 2, name: "Cleaning Hacks", item: `${SITE_URL}/cleaning-hacks` },
                { "@type": "ListItem", position: 3, name: categoryName(post.category), item: `${SITE_URL}${categoryHref(post.category)}` },
                { "@type": "ListItem", position: 4, name: post.title, item: `${SITE_URL}/cleaning-hacks/${post.slug}` },
              ],
            }}
          />

          {/* FAQ structured data */}
          {post.faqs && post.faqs.length > 0 && (
            <JsonLd
              data={{
                "@context": "https://schema.org",
                "@type": "FAQPage",
                name: post.faqTitle ?? `${post.title}, Frequently Asked Questions`,
                mainEntity: post.faqs.map((faq) => ({
                  "@type": "Question",
                  name: faq.question,
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: faq.answer,
                  },
                })),
              }}
            />
          )}

          {/* Action bar */}
          <div className="mb-10 mt-8 flex flex-wrap items-center gap-3 rounded-xl px-5 py-3" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
            <SaveHackButton slug={post.slug} variant="full" />
            <ShareBar title={post.title} slug={post.slug} image={post.pinImage ?? post.coverImage} />
          </div>

          <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
            <div className="space-y-8">
              {/* Quick navigation for phones (desktop uses the sticky sidebar) */}
              <MobileTOC steps={tocSteps} />

              {/* Optional skim list for readers who want the whole plan at a glance */}
              {post.quickChecklist && (
                <section
                  id="at-a-glance"
                  className="rounded-xl p-6"
                  style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
                >
                  <h2 className="flex items-center gap-2 text-xl font-semibold" style={{ color: "var(--text)" }}>
                    <ListChecks className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                    {post.quickChecklist.title}
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {post.quickChecklist.items.map((item) => {
                      const split = item.indexOf(": ");
                      return (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-[15px] leading-7"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          <Check className="mt-1.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                          <span>
                            {split > 0 ? (
                              <>
                                <strong className="font-semibold" style={{ color: "var(--text)" }}>
                                  {item.slice(0, split + 1)}
                                </strong>{" "}
                                {item.slice(split + 2)}
                              </>
                            ) : (
                              item
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              {/* Background explanation (moved out of step 1 so every step is an action) */}
              {post.background && (
                <section id={titleToId(post.background.title)} className="rounded-xl p-6" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                  <h2 className="flex items-center gap-2 text-xl font-semibold" style={{ color: "var(--text)" }}>
                    <Info className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                    {post.background.title}
                  </h2>
                  <div className="mt-3 space-y-3">{renderStepBody(post.background.body, "text-[15px] leading-7", { color: "var(--text-secondary)" })}</div>
                </section>
              )}

              {orderedSections}

              {/* How this guide was made: provenance block */}
              <section
                id="how-we-tested"
                className="rounded-xl p-6"
                style={{ background: "var(--card-bg)", border: "1px solid var(--border)" }}
              >
                <h2
                  className="flex items-center gap-2 text-xl font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  <svg
                    className="h-5 w-5"
                    style={{ color: "var(--accent)" }}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                    />
                  </svg>
                  How this guide was made
                </h2>
                <p
                  className="mt-3 text-[15px] leading-7"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <Link
                    href="/author/fredler-pierre-louis"
                    className="underline"
                    style={{ color: "var(--accent)" }}
                  >
                    {post.author ?? "Fredler Pierre-Louis"}
                  </Link>{" "}
                  researched, wrote and edited this {categoryLabel.toLowerCase()} guide. The amounts and
                  waiting times in its {post.steps.length} steps come from published cleaning chemistry
                  and from the guidance of the companies that make the products and surfaces involved,
                  not from a test we ran ourselves. Where a popular version of a method does not work,
                  or could damage a surface, the guide says so.
                </p>
                <ul
                  className="mt-4 grid gap-3 sm:grid-cols-2 text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <li className="flex items-start gap-2">
                    <span
                      className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: "var(--accent)" }}
                    />
                    Checked against manufacturer and materials guidance for the surfaces named.
                  </li>
                  <li className="flex items-start gap-2">
                    <span
                      className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: "var(--accent)" }}
                    />
                    Reviewed by a person for chemical safety and surface compatibility before publication.
                  </li>
                  <li className="flex items-start gap-2">
                    <span
                      className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: "var(--accent)" }}
                    />
                    Written to explain why a method works, not just to list steps.
                  </li>
                  <li className="flex items-start gap-2">
                    <span
                      className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: "var(--accent)" }}
                    />
                    Corrected whenever a reader reports an error or an edge case we missed.
                  </li>
                </ul>
                <p
                  className="mt-4 text-sm"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Read our full{" "}
                  <Link
                    href="/editorial-policy"
                    className="underline"
                    style={{ color: "var(--accent)" }}
                  >
                    editorial policy
                  </Link>{" "}
                  or learn more about{" "}
                  <Link
                    href="/about"
                    className="underline"
                    style={{ color: "var(--accent)" }}
                  >
                    the team behind TryCleaningHacks
                  </Link>
                  .
                </p>
              </section>

              <RelatedGuides posts={linkedPosts} />

              <SafetyNote notes={post.safetyNotes} />

              <NewsletterSignup className="" compact />

              <div className="flex flex-wrap items-center gap-3 text-sm" style={{ color: "var(--text-secondary)" }}>
                <span>More hacks like this one, every week:</span>
                <FollowOnPinterest />
              </div>

              {/* FAQ renders via orderedSections */}
            </div>

            {/* Sidebar */}
            <div className="space-y-5 lg:sticky lg:top-[88px] lg:self-start">
              <PostTOC steps={tocSteps} />

              {/* Back nav */}
              <Link
                href="/cleaning-hacks"
                className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200"
                style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 17l-5-5m0 0l5-5m-5 5h12" />
                </svg>
                Browse All Hacks
              </Link>
            </div>
          </div>

          {/* Related */}
          {related.length > 0 && (
            <section className="mt-16">
              <h2 className="mb-6 text-2xl font-semibold tracking-tight" style={{ color: "var(--text)" }}>You might also like</h2>
              <PostGrid posts={related} />
            </section>
          )}
        </article>
      </Container>

      <MobileActionBar title={post.title} slug={post.slug} />
    </>
  );
}
