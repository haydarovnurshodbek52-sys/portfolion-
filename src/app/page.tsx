"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import { Check, Link2, MapPin, Mail, Phone, Send } from "lucide-react";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import { useLocale } from "@/components/LocaleProvider";
import { t, type Locale } from "@/lib/i18n";

type ProjectItem = { id: string; slug: string; title: string; summary: string; category: string; technologies: string[]; coverUrl: string | null; featured: boolean };
type ServiceItem = { id: string; title: string; description: string; price?: string | null };
type SkillGroup = { id: string; name: string; skills: { id: string; name: string }[] };
type TestimonialItem = { id: string; clientName: string; company: string | null; quote: string; avatarUrl: string | null };
type SiteSettings = { siteName: string; logoText: string; footerText: string; heroTitle: string; heroDescription: string; aboutText: string; email: string | null; telegram: string | null; phone: string | null; github: string | null; instagram: string | null; address: string | null; profileImageUrl: string | null; heroBackgroundUrl: string | null; darkModeEnabled: boolean };
type SocialLinkItem = { id: string; label: string; url: string; icon: string };

function subscribeToTheme(callback: () => void) {
  window.addEventListener("portfolio-theme-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("portfolio-theme-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot() {
  return window.localStorage.getItem("portfolio-theme") === "dark";
}

function getServerThemeSnapshot() {
  return false;
}

const fallbackServices = {
  uz: ["Veb-saytlar", "Landing page", "Biznes saytlari", "Telegram botlar", "Backend va API", "Admin panellar", "UI/UX dizayn", "Sayt optimallashtirish"],
  ru: ["Веб-сайты", "Лендинги", "Сайты для бизнеса", "Telegram-боты", "Backend и API", "Админ-панели", "UI/UX-дизайн", "Оптимизация сайтов"],
  en: ["Websites", "Landing pages", "Business websites", "Telegram bots", "Backend & APIs", "Admin dashboards", "UI/UX design", "Website optimization"],
} as const;
const fallbackServiceDescriptions = {
  uz: ["Mahsulot va biznes uchun puxta veb-saytlar.", "Aniq maqsadga yo‘naltirilgan sahifalar.", "O‘sayotgan biznes uchun professional saytlar.", "Kundalik vazifalarni yengillashtiruvchi botlar.", "Ishonchli backend, API va integratsiyalar.", "Boshqaruv uchun qulay admin interfeyslar.", "Tushunarli va puxta interfeys dizayni.", "Mavjud saytlarni yangilash va tezlashtirish."],
  ru: ["Продуманные сайты для продуктов и бизнеса.", "Страницы с понятной целью.", "Профессиональные сайты для растущего бизнеса.", "Telegram-боты для повседневных задач.", "Надёжный backend, API и интеграции.", "Удобные инструменты администрирования.", "Понятные и продуманные интерфейсы.", "Обновление и ускорение существующих сайтов."],
  en: ["Thoughtful websites for products and businesses.", "Focused pages with a clear next step.", "Professional websites for growing teams.", "Telegram bots for everyday workflows.", "Reliable backend, APIs, and integrations.", "Useful tools for managing your product.", "Clear, considered product interfaces.", "Updates and performance work for existing sites."],
} as const;

const fallbackSkills: [string, string[]][] = [
  ["01 / FRONTEND", ["HTML", "CSS", "JavaScript", "React", "Next.js"]],
  ["02 / BACKEND", ["Python", "FastAPI", "Node.js", "REST API"]],
  ["03 / DATA", ["PostgreSQL", "MongoDB", "Supabase"]],
  ["04 / TOOLS", ["Git", "GitHub", "VS Code", "Docker"]],
  ["05 / MOBILE", ["Flutter", "Kotlin"]],
];

function skillCategoryName(category: string, locale: Locale) {
  const key = category.toUpperCase().replace(/^\d+\s*\/\s*/, "");
  const names: Record<string, Record<Locale, string>> = {
    FRONTEND: { uz: "FRONTEND", ru: "ФРОНТЕНД", en: "FRONTEND" },
    BACKEND: { uz: "BACKEND", ru: "БЭКЕНД", en: "BACKEND" },
    DATA: { uz: "MA’LUMOTLAR", ru: "ДАННЫЕ", en: "DATA" },
    TOOLS: { uz: "VOSITALAR", ru: "ИНСТРУМЕНТЫ", en: "TOOLS" },
    MOBILE: { uz: "MOBIL", ru: "МОБИЛЬНАЯ РАЗРАБОТКА", en: "MOBILE" },
  };
  return names[key]?.[locale] || category;
}

type FormState = "idle" | "sending" | "success" | "error";

export default function Home() {
  const { locale } = useLocale();
  const dark = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [menuOpen, setMenuOpen] = useState(false);
  const [formState, setFormState] = useState<FormState>("idle");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [serviceItems, setServiceItems] = useState<ServiceItem[]>([]);
  const [skillItems, setSkillItems] = useState<SkillGroup[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>([]);

  useEffect(() => {
    document.documentElement.dataset.theme = dark && siteSettings?.darkModeEnabled !== false ? "dark" : "light";
  }, [dark, siteSettings?.darkModeEnabled]);

  useEffect(() => {
    let mounted = true;
    async function loadPublicData<T>(resource: string): Promise<T | null> {
      try {
        const response = await fetch(`/api/public/${resource}?locale=${locale}`);
        return response.ok ? await response.json() as T : null;
      } catch {
        return null;
      }
    }

    void Promise.all([
      loadPublicData<ProjectItem[]>("projects"),
      loadPublicData<ServiceItem[]>("services"),
      loadPublicData<SkillGroup[]>("skills"),
      loadPublicData<TestimonialItem[]>("testimonials"),
      loadPublicData<SiteSettings>("settings"),
      loadPublicData<SocialLinkItem[]>("social-links"),
    ]).then(([loadedProjects, loadedServices, loadedSkills, loadedTestimonials, loadedSettings, loadedSocialLinks]) => {
      if (!mounted) return;
      if (loadedProjects) setProjects(loadedProjects);
      if (loadedServices?.length) setServiceItems(loadedServices);
      if (loadedSkills?.length) setSkillItems(loadedSkills);
      if (loadedTestimonials) setTestimonials(loadedTestimonials);
      if (loadedSettings) setSiteSettings(loadedSettings);
      if (loadedSocialLinks) setSocialLinks(loadedSocialLinks);
    });

    return () => { mounted = false; };
  }, [locale]);

  const navigation = [[t(locale, "navAbout"), "about"], [t(locale, "navWork"), "work"], [t(locale, "navServices"), "services"], [t(locale, "navSkills"), "skills"], [t(locale, "navContact"), "contact"]];
  const displayedServices: ServiceItem[] = serviceItems.length ? serviceItems : fallbackServices[locale].map((title, index) => ({ id: String(index + 1), title, description: fallbackServiceDescriptions[locale][index], price: null }));
  const displayedSkills = skillItems.length ? skillItems.map((group) => ({ ...group, name: skillCategoryName(group.name, locale) })) : fallbackSkills.map(([group, names]) => ({ id: group, name: skillCategoryName(group, locale), skills: names.map((name) => ({ id: name, name })) }));
  function toggleTheme() {
    window.localStorage.setItem("portfolio-theme", dark ? "light" : "dark");
    window.dispatchEvent(new Event("portfolio-theme-change"));
  }

  async function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setFormState("sending");

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, locale }),
      });

      if (!response.ok) throw new Error("Contact request failed");
      form.reset();
      setSelectedServiceId("");
      setFormState("success");
    } catch {
      setFormState("error");
    }
  }

  return (
    <main className="site-shell">
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label={siteSettings?.siteName || "Nurshodbek Haydarov, home"}>
          {siteSettings?.logoText || "NH."}
        </a>
        <nav className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label={t(locale, "mainNavigation")}>
          {navigation.map(([label, id]) => (
            <a href={`#${id}`} key={id} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
          <a className="mobile-nav-admin" href={`/${locale}/admin/login`}>{t(locale, "admin")}</a>
        </nav>
        <div className="header-actions">
          <LocaleSwitcher />
          <a className="admin-link" href={`/${locale}/admin/login`}>{t(locale, "admin")}</a>
          {siteSettings?.darkModeEnabled !== false && <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${dark ? t(locale, "themeLight") : t(locale, "themeDark")} mode`}>{dark ? t(locale, "themeLight") : t(locale, "themeDark")}</button>}
          <button className="menu-toggle" type="button" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen} aria-label={menuOpen ? t(locale, "closeMenu") : t(locale, "openMenu")}>
            <span /><span />
          </button>
        </div>
      </header>

      <section className="hero section-wrap" id="top" style={siteSettings?.heroBackgroundUrl ? { backgroundImage: `linear-gradient(color-mix(in srgb, var(--paper) 83%, transparent), color-mix(in srgb, var(--paper) 83%, transparent)), url("${siteSettings.heroBackgroundUrl}")` } : undefined}>
        <div className="hero-copy">
          <p className="eyebrow"><span className="availability-dot" /> {t(locale, "role")} <i>/</i> {locale === "uz" ? "TELEGRAM BOT DASTURCHI" : locale === "ru" ? "РАЗРАБОТЧИК TELEGRAM-БОТОВ" : "TELEGRAM BOT DEVELOPER"}</p>
          <h1>{(siteSettings?.heroTitle || "Nurshodbek Haydarov").split(/\s+/).slice(0, 1).join(" ")}<br /><em>{(siteSettings?.heroTitle || "Nurshodbek Haydarov").split(/\s+/).slice(1).join(" ")}</em></h1>
          <p className="hero-intro">{siteSettings?.heroDescription || t(locale, "heroDescription")}</p>
          <div className="hero-actions">
            <a className="button button-dark" href="#work">{t(locale, "seeProjects")} <span aria-hidden="true">↗</span></a>
            <a className="text-link" href="#contact">{t(locale, "contactMe")} <span aria-hidden="true">→</span></a>
          </div>
          <div className="hero-note"><span>WEB / BOTS</span><span>{locale === "uz" ? <>Foydali raqamli vositalar<br />Yangi g‘oyalar uchun</> : locale === "ru" ? <>Полезные цифровые решения<br />для новых идей</> : <>Creating useful digital tools<br />for ideas ready to grow</>}</span></div>
        </div>
        <a className="scroll-cue" href="#about"><span /> {t(locale, "scroll")}</a>
      </section>

      <section className="intro-band" id="about">
        <div className="section-wrap intro-layout">
          <p className="eyebrow">{t(locale, "aboutEyebrow")}</p>
          <div>
            <h2>{t(locale, "aboutTitle")}<br /><em>{t(locale, "aboutTitleAccent")}</em></h2>
            <p className="section-copy">{siteSettings?.aboutText || t(locale, "aboutText")}</p>
            <div className="about-facts">
              <div><span>{t(locale, "focus")}</span><strong>{locale === "uz" ? <>Veb mahsulotlar<br />va avtomatlashtirish</> : locale === "ru" ? <>Веб-продукты<br />и автоматизация</> : <>Web products<br />& automation</>}</strong></div>
              <div><span>{t(locale, "approach")}</span><strong>{locale === "uz" ? <>Ochiq hamkorlik<br />va puxta yondashuv</> : locale === "ru" ? <>Открытое сотрудничество<br />и продуманный подход</> : <>Clear, collaborative<br />and considered</>}</strong></div>
              <div><span>{locale === "uz" ? "ISH USLUBI" : locale === "ru" ? "ФОРМАТ РАБОТЫ" : "WORK MODE"}</span><strong>{locale === "uz" ? "Masofadan" : locale === "ru" ? "Удалённо" : "Remote"}</strong></div>
            </div>
          </div>
        </div>
      </section>

      <section className="work-section section-wrap" id="work">
        <div className="section-heading">
          <p className="eyebrow">{t(locale, "workEyebrow")}</p>
          <span className="heading-side-note">{t(locale, "workAside")}<br />{t(locale, "workAside2")}</span>
        </div>
        {projects.length ? <div className="project-grid">{projects.map((project, index) => <a className="project-card" href={`/projects/${project.slug}`} key={project.id}><div className="project-visual">{project.coverUrl ? <Image src={project.coverUrl} alt={`${project.title} / ${t(locale, "projectPreview")}`} fill sizes="(max-width: 650px) 100vw, 50vw" unoptimized /> : <span>PROJECT / {String(index + 1).padStart(2, "0")}</span>}<b aria-hidden="true">↗</b></div><div className="project-meta"><div><span>{project.category}</span><h3>{project.title}</h3><p>{project.summary}</p></div><span className="project-open">{locale === "uz" ? "LOYIHANI OCHISH" : locale === "ru" ? "ОТКРЫТЬ ПРОЕКТ" : "OPEN PROJECT"}</span></div><div className="project-tags">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div></a>)}</div> : <div className="empty-projects"><span className="empty-index">[ 00 ]</span><div><h2>{t(locale, "emptyWorkTitle")}<br /><em>{t(locale, "emptyWorkAccent")}</em></h2><p>{t(locale, "emptyWork")}</p></div><span className="empty-mark" aria-hidden="true">+</span></div>}
      </section>

      <section className="services-section" id="services">
        <div className="section-wrap">
          <div className="section-heading">
            <p className="eyebrow">{t(locale, "servicesEyebrow")}</p>
            <h2>{t(locale, "servicesTitle")}<br /><em>{t(locale, "servicesAccent")}</em></h2>
          </div>
          <div className="service-list">
            {displayedServices.map((service, index) => (
              <article className="service-row" key={service.id}>
                <span className="service-number">{String(index + 1).padStart(2, "0")}</span><h3>{service.title}</h3><p>{service.description}{service.price ? ` / ${service.price}` : ` / ${t(locale, "agreed")}`}</p><a href="#contact" aria-label={`${service.title} ${t(locale, "contactMe")}`}>↗</a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="skills-section section-wrap" id="skills">
        <div className="section-heading">
          <p className="eyebrow">{t(locale, "skillsEyebrow")}</p>
          <h2>{t(locale, "skillsTitle")}<br /><em>{t(locale, "skillsAccent")}</em></h2>
          <p className="section-copy">{t(locale, "skillsText")}</p>
        </div>
        <div className="skill-groups">
          {displayedSkills.map((group) => (
            <div className="skill-group" key={group.id}>
              <p>{group.name}</p><div>{group.skills.map((skill) => <span key={skill.id}>{skill.name}</span>)}</div>
            </div>
          ))}
        </div>
      </section>

      {testimonials.length > 0 && <section className="testimonial-section section-wrap" aria-label={t(locale, "testimonialEyebrow")}><p className="eyebrow">{t(locale, "testimonialEyebrow")}</p><div className="testimonial-grid">{testimonials.map((item) => <blockquote key={item.id}><p>“{item.quote}”</p><footer><strong>{item.clientName}</strong>{item.company && <span>{item.company}</span>}</footer></blockquote>)}</div></section>}

      <section className="contact-section" id="contact">
        <div className="section-wrap contact-layout">
          <div className="contact-copy">
            <p className="eyebrow">{t(locale, "contactEyebrow")}</p>
            <h2>{t(locale, "contactTitle")}<br /><em>{t(locale, "contactAccent")}</em></h2>
            <p>{t(locale, "contactIntro")}</p>
            <div className="contact-direct"><span>{t(locale, "directContact")}</span>{siteSettings?.email ? <a href={`mailto:${siteSettings.email}`}><Mail size={13} /> {siteSettings.email} ↗</a> : <span className="contact-placeholder">{t(locale, "noEmail")}</span>}{siteSettings?.telegram ? <a href={siteSettings.telegram} target="_blank" rel="noreferrer"><Send size={13} /> TELEGRAM ↗</a> : <span className="contact-placeholder">{t(locale, "noTelegram")}</span>}{siteSettings?.phone && <a href={`tel:${siteSettings.phone}`}><Phone size={13} /> {siteSettings.phone} ↗</a>}{siteSettings?.address && <a href={`https://maps.google.com/?q=${encodeURIComponent(siteSettings.address)}`} target="_blank" rel="noreferrer"><MapPin size={13} /> {siteSettings.address} ↗</a>}{siteSettings?.github && <a href={siteSettings.github} target="_blank" rel="noreferrer"><Link2 size={13} /> GitHub ↗</a>}{siteSettings?.instagram && <a href={siteSettings.instagram} target="_blank" rel="noreferrer"><Link2 size={13} /> Instagram ↗</a>}{socialLinks.map((link) => <a href={link.url} target="_blank" rel="noreferrer" key={link.id}>{link.label} ↗</a>)}</div>
          </div>
          <form className="contact-form" onSubmit={submitContact}>
            <label>{t(locale, "name")}<input name="name" autoComplete="name" required maxLength={120} placeholder={t(locale, "namePlaceholder")} /></label>
            <div className="form-split">
              <label>{t(locale, "email")}<input name="email" type="email" autoComplete="email" maxLength={254} placeholder="name@example.com" /></label>
              <label>{t(locale, "contact")}<input name="contact" required maxLength={120} placeholder="+998 ... / @username" /></label>
            </div>
            <fieldset className="service-choice-group">
              <legend>{t(locale, "service")}</legend>
              <div className="service-choice-grid">
                {displayedServices.map((service) => <label className="service-choice" key={service.id}>
                  <input type="radio" name="service" value={service.title} required checked={selectedServiceId === service.id} onChange={() => setSelectedServiceId(service.id)} />
                  <span className="service-choice-copy"><strong>{service.title}</strong><small>{service.price || t(locale, "agreed")}</small></span>
                  <span className="service-choice-indicator" aria-hidden="true"><Check size={13} /></span>
                </label>)}
              </div>
            </fieldset>
            <label>{t(locale, "message")}<textarea name="message" required minLength={10} maxLength={3000} rows={4} placeholder={t(locale, "messagePlaceholder")} /></label>
            <label className="honeypot" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
            <div className="form-submit"><button className="button button-dark" type="submit" disabled={formState === "sending"}>{formState === "sending" ? t(locale, "sending") : t(locale, "submit")}<span aria-hidden="true">↗</span></button><p role="status" aria-live="polite">{formState === "success" ? t(locale, "sent") : formState === "error" ? t(locale, "sendError") : ""}</p></div>
          </form>
        </div>
      </section>

      <footer className="site-footer section-wrap">
        <a className="wordmark" href="#top">{siteSettings?.logoText || "NH."}</a><p>{siteSettings?.footerText || <>Nurshodbek Haydarov<br />{t(locale, "footerTagline")}</>}</p><div className="footer-socials">{siteSettings?.github && <a href={siteSettings.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Link2 size={15} /></a>}{siteSettings?.instagram && <a href={siteSettings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Link2 size={15} /></a>}{socialLinks.map((link) => <a href={link.url} target="_blank" rel="noreferrer" key={link.id}>{link.label} ↗</a>)}</div><a className="back-top" href="#top">{t(locale, "backTop")} ↑</a><small>© {new Date().getFullYear()} {siteSettings?.siteName || "NURSHODBEK HAYDAROV"}</small>
      </footer>
    </main>
  );
}
