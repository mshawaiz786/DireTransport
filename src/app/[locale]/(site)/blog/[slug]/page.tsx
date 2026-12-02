import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/home/cta-band";
import { DarkPageHeader } from "@/components/marketing/dark-page-header";
import { Breadcrumb } from "@/components/marketing/page-hero";
import { PageTransition } from "@/components/motion/page-transition";
import { Container } from "@/components/ui/container";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Link } from "@/i18n/navigation";
import { getPost, getPosts } from "@/lib/api/blog";
import { JsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { currentLocale } from "@/lib/seo/page-meta";

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return buildPageMetadata({
    locale: await currentLocale(),
    href: { pathname: "/blog/[slug]", params: { slug } },
    title: post.title,
    description: post.excerpt,
  });
}

/** Article template (PAGES.md §1.17): prose width, meta, Article JSON-LD. */
export default async function ArticlePage({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const [t, tNav, format] = await Promise.all([getTranslations("Blog"), getTranslations("Navigation"), getFormatter()]);
  return (
    <PageTransition>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          datePublished: post.publishedAt,
        }}
      />
      <article>
        <DarkPageHeader
          breadcrumb={
            <Breadcrumb
              items={[
                {
                  label: tNav("home"),
                  href: (
                    <Link href="/" className="hover:text-ink">
                      {tNav("home")}
                    </Link>
                  ),
                },
                {
                  label: t("title"),
                  href: (
                    <Link href="/blog" className="hover:text-ink">
                      {t("title")}
                    </Link>
                  ),
                },
                { label: post.title },
              ]}
            />
          }
          title={post.title}
        >
          <p className="mt-4 text-sm text-on-dark-muted">
            <time dateTime={post.publishedAt}>
              {format.dateTime(new Date(post.publishedAt), { dateStyle: "long" })}
            </time>
            {" · "}
            {t("readingTime", { minutes: post.readingMinutes })}
          </p>
        </DarkPageHeader>
        <Container size="prose" className="pt-10 pb-16 lg:pt-14">
          <PlaceholderImage id={post.imageId} ratio="16 / 10" alt="" />
          <div className="mt-8 space-y-5 text-body-lg text-text">
            {post.body.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </Container>
      </article>
      <CtaBand />
    </PageTransition>
  );
}
