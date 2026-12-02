import { Ban, PackageCheck, ShieldCheck } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { DarkPageHeader } from "@/components/marketing/dark-page-header";
import { PageTransition } from "@/components/motion/page-transition";
import { Container } from "@/components/ui/container";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Section } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";
import { getPosts } from "@/lib/api/blog";
import { cn } from "@/lib/utils/cn";
import { metaFrom } from "@/lib/seo/page-meta";

export const generateMetadata = () => metaFrom("Blog", "/blog");

/** Blog / guides list (PAGES.md §1.16). Articles come from the CMS; none are invented. */
export default async function BlogPage() {
  const [t, tPack, tProhibited, tInsurance, format, posts] = await Promise.all([
    getTranslations("Blog"),
    getTranslations("PackingGuide"),
    getTranslations("ProhibitedPage"),
    getTranslations("InsurancePage"),
    getFormatter(),
    getPosts(),
  ]);
  const guides = [
    { href: "/packing-guide", icon: PackageCheck, title: tPack("title"), intro: tPack("intro") },
    { href: "/prohibited-items", icon: Ban, title: tProhibited("title"), intro: tProhibited("intro") },
    { href: "/insurance", icon: ShieldCheck, title: tInsurance("title"), intro: tInsurance("intro") },
  ] as const;
  return (
    <PageTransition>
      <DarkPageHeader eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <Section spacing="sm" className="pb-16">
        <Container>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, i) => {
              // The newest post is featured across the row (image beside the text from md).
              const featured = i === 0;
              return (
                <li key={post.slug} className={featured ? "sm:col-span-2 lg:col-span-3" : undefined}>
                  <article
                    className={cn(
                      "group relative h-full overflow-hidden rounded-card border border-border bg-surface transition-shadow duration-(--motion-base) ease-out-soft hover:shadow-card",
                      featured && "md:grid md:grid-cols-2 md:items-center",
                    )}
                  >
                    <PlaceholderImage
                      id={post.imageId}
                      ratio="16 / 10"
                      sizes={
                        featured
                          ? "(min-width: 768px) 50vw, 100vw"
                          : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      }
                      alt=""
                      className="rounded-none"
                    />
                    <div className={featured ? "p-5 sm:p-8 lg:p-12" : "p-5"}>
                      <p className="text-sm text-muted">
                        <time dateTime={post.publishedAt}>
                          {format.dateTime(new Date(post.publishedAt), { dateStyle: "medium" })}
                        </time>
                        {" · "}
                        {t("readingTime", { minutes: post.readingMinutes })}
                      </p>
                      <h2 className={cn("mt-2", featured ? "text-h2" : "text-h3")}>
                        <Link
                          href={{ pathname: "/blog/[slug]", params: { slug: post.slug } }}
                          className="after:absolute after:inset-0"
                        >
                          {post.title}
                        </Link>
                      </h2>
                      <p className={cn("mt-2 text-muted", featured && "text-body-lg")}>{post.excerpt}</p>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>

          {/* Help guides: the existing guide pages, so the list is never a lone card on white. */}
          <h2 className="mt-14 text-h2 lg:mt-20">{t("guidesTitle")}</h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map(({ href, icon: Icon, title, intro }) => (
              <li key={href}>
                <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface transition-shadow duration-(--motion-base) ease-out-soft hover:shadow-card">
                  <div className="relative isolate flex h-36 items-center justify-center bg-tint">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 pattern-arrows [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,black,transparent)]"
                    />
                    <span className="inline-flex size-14 items-center justify-center rounded-pill bg-surface shadow-card">
                      <Icon aria-hidden="true" className="size-6 text-brand" />
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-h3">
                      <Link href={href} className="after:absolute after:inset-0">
                        {title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-muted">{intro}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </PageTransition>
  );
}
