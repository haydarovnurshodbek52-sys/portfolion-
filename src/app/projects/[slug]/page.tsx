import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { defaultLocale, getLocalizedText, isLocale, type Locale } from "@/lib/i18n";

type PageProps = { params: Promise<{ slug: string }> };

async function requestLocale(): Promise<Locale> {
  const value = (await headers()).get("x-portfolio-locale");
  return isLocale(value) ? value : defaultLocale;
}

async function getProject(slug: string, locale: Locale) {
  try {
    const project = await prisma.project.findFirst({
      where: { slug, published: true },
      include: { images: { orderBy: { sortOrder: "asc" } } },
    });
    if (!project) return null;
    return {
      ...project,
      title: getLocalizedText(project.title, project.translations, "title", locale),
      summary: getLocalizedText(project.summary, project.translations, "summary", locale),
      description: getLocalizedText(project.description, project.translations, "description", locale),
      problem: getLocalizedText(project.problem, project.translations, "problem", locale),
      solution: getLocalizedText(project.solution, project.translations, "solution", locale),
      category: getLocalizedText(project.category, project.translations, "category", locale),
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, requestLocale()]);
  const project = await getProject(slug, locale);
  if (!project) return { title: locale === "ru" ? "Проект не найден" : locale === "en" ? "Project not found" : "Loyiha topilmadi" };

  const canonical = `${locale === "uz" ? "" : `/${locale}`}/projects/${project.slug}`;
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: canonical || "/projects/" + project.slug },
    openGraph: {
      title: project.title,
      description: project.summary,
      images: project.coverUrl ? [{ url: project.coverUrl, alt: project.title }] : [],
      type: "article",
      locale: locale === "uz" ? "uz_UZ" : locale === "ru" ? "ru_RU" : "en_US",
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const [{ slug }, locale] = await Promise.all([params, requestLocale()]);
  const project = await getProject(slug, locale);
  if (!project) notFound();

  const related = await prisma.project.findMany({
    where: { published: true, id: { not: project.id } },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
    take: 2,
    select: { slug: true, title: true, category: true, translations: true },
  }).catch(() => []);
  const prefix = locale === "uz" ? "" : `/${locale}`;
  const text = {
    allProjects: locale === "uz" ? "Barcha loyihalar" : locale === "ru" ? "Все проекты" : "All projects",
    challenge: locale === "uz" ? "VAZIFA" : locale === "ru" ? "ЗАДАЧА" : "THE CHALLENGE",
    approach: locale === "uz" ? "YONDASHUV" : locale === "ru" ? "ПОДХОД" : "THE APPROACH",
    overview: locale === "uz" ? "LOYIHA HAQIDA" : locale === "ru" ? "О ПРОЕКТЕ" : "OVERVIEW",
    role: locale === "uz" ? "ISHTIROK" : locale === "ru" ? "РОЛЬ" : "ROLE",
    demo: locale === "uz" ? "Jonli ko‘rish" : locale === "ru" ? "Открыть проект" : "Live preview",
    source: locale === "uz" ? "Manba kodi" : locale === "ru" ? "Исходный код" : "Source code",
    return: locale === "uz" ? "Loyihalarga qaytish" : locale === "ru" ? "Вернуться к проектам" : "Back to projects",
    start: locale === "uz" ? "Loyiha boshlash" : locale === "ru" ? "Начать проект" : "Start a project",
  };

  return (
    <main className="project-detail">
      <header className="project-detail-header section-wrap"><Link href={`${prefix}/`} className="wordmark">NH<span>.</span></Link><Link href={`${prefix}/#work`} className="project-back"><ArrowLeft size={14} /> {text.allProjects}</Link></header>
      <article className="project-detail-content section-wrap">
        <p className="eyebrow">{project.category} / PORTFOLIO PROJECT</p>
        <h1>{project.title}</h1>
        <p className="project-lead">{project.summary}</p>
        {project.coverUrl && <div className="project-hero-image"><Image src={project.coverUrl} alt={project.title} fill priority sizes="100vw" unoptimized /></div>}
        <div className="project-facts"><div><span>{text.role}</span><strong>{locale === "uz" ? "Dizayn va dasturlash" : locale === "ru" ? "Дизайн и разработка" : "Design & development"}</strong></div><div><span>TECHNOLOGIES</span><strong>{project.technologies.join(" / ") || "-"}</strong></div><div className="project-external">{project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer">{text.demo} <ArrowUpRight size={14} /></a>}{project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer">{text.source} <ArrowUpRight size={14} /></a>}</div></div>
        {(project.problem || project.solution || project.description) && <div className="project-story">{project.problem && <section><p className="eyebrow">{text.challenge}</p><p>{project.problem}</p></section>}{project.solution && <section><p className="eyebrow">{text.approach}</p><p>{project.solution}</p></section>}{project.description && <section><p className="eyebrow">{text.overview}</p><p>{project.description}</p></section>}</div>}
        {project.images.length > 0 && <div className="project-gallery">{project.images.map((image) => <figure key={image.id}><Image src={image.url} alt={image.alt || project.title} fill sizes="(max-width: 700px) 100vw, 50vw" unoptimized /></figure>)}</div>}
        {related.length > 0 && <nav className="related-projects" aria-label={text.allProjects}>{related.map((item) => <Link href={`${prefix}/projects/${item.slug}`} key={item.slug}><span>{getLocalizedText(item.category, item.translations, "category", locale)}</span><strong>{getLocalizedText(item.title, item.translations, "title", locale)}</strong><ArrowUpRight size={16} /></Link>)}</nav>}
        <Link className="button button-dark project-return" href={`${prefix}/#work`}>{text.return} <ArrowLeft size={14} /></Link>
      </article>
      <footer className="section-wrap project-detail-footer"><span>NURSHODBEK HAYDAROV / SELECTED WORK</span><Link href={`${prefix}/#contact`}>{text.start} <ArrowUpRight size={13} /></Link></footer>
    </main>
  );
}
