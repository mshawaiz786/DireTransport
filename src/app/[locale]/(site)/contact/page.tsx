import { Mail, MapPin, Phone, Radar } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/marketing/contact-form";
import { PageHero } from "@/components/marketing/page-hero";
import { PageTransition } from "@/components/motion/page-transition";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { siteConfig } from "@/config/site";
import { mailtoHref, telHref } from "@/lib/utils/placeholder";
import { metaFrom } from "@/lib/seo/page-meta";

export const generateMetadata = () => metaFrom("Contact", "/contact");

/** Support / contact (PAGES.md §1.14). */
export default async function ContactPage() {
  const t = await getTranslations("Contact");
  const { company } = siteConfig;
  const phone = telHref(company.phone);
  const email = mailtoHref(company.email);
  return (
    <PageTransition>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <Section spacing="sm" className="pb-16 lg:pb-24">
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="mb-6 text-h3">{t("formTitle")}</h2>
            <ContactForm />
          </div>
          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-card bg-tint p-6">
              <h2 className="text-h3">{t("quickHelp")}</h2>
              <ul className="mt-4 space-y-3">
                <li>
                  <ArrowLink href="/tracking">{t("trackLink")}</ArrowLink>
                </li>
                <li>
                  <ArrowLink href="/faq">{t("faqLink")}</ArrowLink>
                </li>
                <li>
                  <ArrowLink href="/prohibited-items">{t("prohibitedLink")}</ArrowLink>
                </li>
              </ul>
            </div>
            <div className="rounded-card border border-border p-6">
              <h2 className="text-h3">{t("detailsTitle")}</h2>
              <ul className="mt-4 space-y-3 text-text">
                <li className="flex gap-3">
                  <Phone aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand" />
                  {phone ? <a href={phone}>{company.phone}</a> : company.phone}
                </li>
                <li className="flex gap-3">
                  <Mail aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand" />
                  {email ? (
                    <a href={email} className="break-all">
                      {company.email}
                    </a>
                  ) : (
                    company.email
                  )}
                </li>
                <li className="flex gap-3">
                  <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand" />
                  {company.address}
                </li>
                <li className="flex gap-3">
                  <Radar aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand" />
                  {t("hours")}
                </li>
              </ul>
            </div>
          </aside>
        </Container>
      </Section>
    </PageTransition>
  );
}
