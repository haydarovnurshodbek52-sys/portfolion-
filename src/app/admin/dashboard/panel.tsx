"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import { useLocale } from "@/components/LocaleProvider";
import { adminT } from "@/lib/admin-i18n";
import type { Locale } from "@/lib/i18n";
import {
  ArrowDownLeft, ArrowUpRight, BriefcaseBusiness, Copy, ExternalLink, FolderKanban,
  Gauge, Images, Layers3, Link2, LogOut, MessageSquareText, Plus, Quote, Save,
  Pencil, Settings2, Trash2, Upload, UserRound, Wrench, X,
} from "lucide-react";

type Resource = "projects" | "services" | "categories" | "skills" | "testimonials" | "messages" | "settings" | "social-links" | "media";
type Entry = Record<string, unknown> & { id?: string };
type Field = { key: string; label: string; type?: "text" | "textarea" | "number" | "boolean" | "list" | "select"; wide?: boolean };

const navigation: { id: Resource | "overview"; title: string; icon: typeof Gauge }[] = [
  { id: "overview", title: "Dashboard", icon: Gauge },
  { id: "projects", title: "Loyihalar", icon: FolderKanban },
  { id: "services", title: "Xizmatlar", icon: Wrench },
  { id: "categories", title: "Ko‘nikmalar", icon: Layers3 },
  { id: "testimonials", title: "Mijozlar fikri", icon: Quote },
  { id: "messages", title: "Murojaatlar", icon: MessageSquareText },
  { id: "media", title: "Media kutubxonasi", icon: Images },
  { id: "settings", title: "Sayt sozlamalari", icon: Settings2 },
  { id: "social-links", title: "Ijtimoiy havolalar", icon: Link2 },
];

const resourceFields: Partial<Record<Resource, Field[]>> = {
  projects: [
    { key: "title", label: "Loyiha nomi" }, { key: "slug", label: "URL slug" },
    { key: "summary", label: "Qisqa tavsif", type: "textarea", wide: true },
    { key: "description", label: "Batafsil tavsif", type: "textarea", wide: true },
    { key: "problem", label: "Muammo", type: "textarea" }, { key: "solution", label: "Yechim", type: "textarea" },
    { key: "category", label: "Kategoriya" }, { key: "technologies", label: "Texnologiyalar (har qatorga bittadan)", type: "list", wide: true },
    { key: "galleryUrls", label: "Gallery image URL manzillari (har qatorga bittadan)", type: "list", wide: true },
    { key: "coverUrl", label: "Preview rasm URL" }, { key: "demoUrl", label: "Demo URL" }, { key: "githubUrl", label: "GitHub URL" },
    { key: "sortOrder", label: "Tartib", type: "number" }, { key: "featured", label: "Tanlangan loyiha", type: "boolean" }, { key: "published", label: "Nashr qilingan", type: "boolean" },
  ],
  services: [
    { key: "title", label: "Xizmat nomi" }, { key: "icon", label: "Ikonka nomi" },
    { key: "description", label: "Tavsif", type: "textarea", wide: true },
    { key: "features", label: "Imkoniyatlar (har qatorga bittadan)", type: "list", wide: true },
    { key: "price", label: "Narx (ixtiyoriy)" }, { key: "sortOrder", label: "Tartib", type: "number" }, { key: "published", label: "Nashr qilingan", type: "boolean" },
  ],
  categories: [{ key: "name", label: "Kategoriya nomi" }, { key: "sortOrder", label: "Tartib", type: "number" }],
  skills: [
    { key: "name", label: "Texnologiya nomi" }, { key: "categoryId", label: "Kategoriya", type: "select" },
    { key: "icon", label: "Ikonka URL yoki nomi" }, { key: "description", label: "Tavsif", type: "textarea", wide: true },
    { key: "level", label: "Daraja (ixtiyoriy)", type: "number" }, { key: "sortOrder", label: "Tartib", type: "number" },
  ],
  testimonials: [
    { key: "clientName", label: "Mijoz ismi" }, { key: "company", label: "Kompaniya" },
    { key: "quote", label: "Fikr matni", type: "textarea", wide: true },
    { key: "avatarUrl", label: "Profil rasmi URL" }, { key: "projectId", label: "Loyiha ID (ixtiyoriy)" },
    { key: "sortOrder", label: "Tartib", type: "number" }, { key: "visible", label: "Ommaga ko‘rsatish", type: "boolean" },
  ],
  "social-links": [
    { key: "label", label: "Nomi" }, { key: "url", label: "Havola" }, { key: "icon", label: "Ikonka nomi" }, { key: "sortOrder", label: "Tartib", type: "number" },
  ],
  settings: [
    { key: "siteName", label: "Sayt nomi" }, { key: "logoText", label: "Logo matni" },
    { key: "heroTitle", label: "Hero sarlavhasi", type: "textarea", wide: true },
    { key: "heroDescription", label: "Hero tavsifi", type: "textarea", wide: true },
    { key: "aboutText", label: "Men haqimda", type: "textarea", wide: true },
    { key: "profileImageUrl", label: "Profil rasmi URL" }, { key: "heroBackgroundUrl", label: "Hero fon rasmi URL" },
    { key: "accentColor", label: "Accent rang HEX" }, { key: "darkModeEnabled", label: "Dark mode ruxsat", type: "boolean" },
    { key: "footerText", label: "Footer matni", type: "textarea", wide: true },
    { key: "seoTitle", label: "SEO title" }, { key: "seoDescription", label: "SEO description", type: "textarea", wide: true },
    { key: "address", label: "Manzil" }, { key: "email", label: "Email" }, { key: "telegram", label: "Telegram URL" },
    { key: "phone", label: "Telefon" }, { key: "github", label: "GitHub URL" }, { key: "instagram", label: "Instagram URL" },
  ],
};

const defaultSettings: Entry = {
  siteName: "Nurshodbek Haydarov", logoText: "NH.", heroTitle: "Nurshodbek Haydarov",
  heroDescription: "Zamonaviy veb-saytlar, Telegram botlar va raqamli yechimlar yarataman.", aboutText: "",
  profileImageUrl: "", heroBackgroundUrl: "", accentColor: "#466E77", darkModeEnabled: true,
  footerText: "", seoTitle: "Nurshodbek Haydarov | Web Developer",
  seoDescription: "Modern websites, Telegram bots, and digital products.",
  address: "", email: "", telegram: "", phone: "", github: "", instagram: "",
};

function displayTitle(resource: Resource, item: Entry, locale: Locale) {
  const key = resource === "categories" ? "name"
    : resource === "skills" ? "name"
    : resource === "testimonials" ? "clientName"
    : resource === "social-links" ? "label"
    : resource === "messages" ? "name"
    : resource === "settings" ? "siteName" : "title";
  return String(item[key] || adminT(locale, "newEntry"));
}

export default function AdminPanel() {
  const { locale } = useLocale();
  const router = useRouter();
  const [active, setActive] = useState<Resource | "overview">("overview");
  const [rows, setRows] = useState<Entry[]>([]);
  const [overview, setOverview] = useState({ projects: 0, drafts: 0, unread: 0 });
  const [categories, setCategories] = useState<Entry[]>([]);
  const [form, setForm] = useState<Entry>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [translationLocale, setTranslationLocale] = useState<Locale>("uz");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadResource = useCallback(async (resource: Resource | "overview" = active) => {
    setLoading(true);
    setError("");
    try {
      if (resource === "overview") {
        const [projectResponse, messageResponse] = await Promise.all([
          fetch("/api/admin/projects", { cache: "no-store" }),
          fetch("/api/admin/messages", { cache: "no-store" }),
        ]);
        if (!projectResponse.ok || !messageResponse.ok) throw new Error(adminT(locale, "loadFailed"));
        const [projects, messages] = await Promise.all([projectResponse.json(), messageResponse.json()]) as [Entry[], Entry[]];
        setOverview({ projects: projects.length, drafts: projects.filter((item) => !item.published).length, unread: messages.filter((item) => !item.isRead).length });
        return;
      }

      const response = await fetch(`/api/admin/${resource}`, { cache: "no-store" });
      const result = await response.json() as Entry[] | Entry | { error?: string } | null;
      if (!response.ok) throw new Error(adminT(locale, "loadFailed"));
      if (resource === "settings") {
        const settings = result as Entry || defaultSettings;
        setRows([settings]);
        setForm(settings);
      } else setRows(result as Entry[]);
      if (resource === "skills") {
        const categoryResponse = await fetch("/api/admin/categories", { cache: "no-store" });
        if (categoryResponse.ok) setCategories(await categoryResponse.json() as Entry[]);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : adminT(locale, "loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [active, locale]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadResource(active); }, 0);
    return () => window.clearTimeout(timer);
  }, [active, loadResource]);

  function emptyForm() {
    const fields = resourceFields[active as Resource] ?? [];
    return Object.fromEntries(fields.map((field) => [field.key, field.type === "boolean" ? false : field.type === "number" ? 0 : field.type === "list" ? [] : ""]));
  }

  function beginCreate() {
    setEditingId(null);
    setEditorOpen(true);
    setForm(active === "settings" ? { ...defaultSettings } : emptyForm());
    setNotice("");
  }

  function beginEdit(item: Entry) {
    setEditingId(String(item.id || ""));
    setEditorOpen(true);
    setForm({ ...item, translations: item.translations || undefined, galleryUrls: Array.isArray(item.images) ? item.images.map((image) => String((image as Entry).url)) : [] });
    setNotice("");
  }

  async function saveEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active === "overview" || active === "messages") return;
    setSaving(true);
    setError("");

    const payload = { ...form };
    for (const field of resourceFields[active]?.filter((item) => item.type === "list") ?? []) {
      const value = payload[field.key];
      payload[field.key] = Array.isArray(value) ? value : String(value || "").split("\n").map((item) => item.trim()).filter(Boolean);
    }
    for (const field of resourceFields[active]?.filter((item) => item.type === "number") ?? []) {
      const value = payload[field.key];
      payload[field.key] = value === "" ? null : Number(value);
    }
    if (payload.translations && typeof payload.translations === "object") {
      const translations = payload.translations as Record<string, Record<string, unknown>>;
      for (const field of resourceFields[active]?.filter((item) => item.type === "list") ?? []) {
        for (const language of ["ru", "en"] as const) {
          const value = translations[field.key]?.[language];
          if (typeof value === "string") translations[field.key][language] = value.split("\n").map((item) => item.trim()).filter(Boolean);
        }
      }
      if (Object.keys(translations).length === 0) delete payload.translations;
    }

    try {
      const resource = active as Resource;
      if (editingId) payload.id = editingId;
      const method = resource === "settings" || editingId ? "PATCH" : "POST";
      const response = await fetch(`/api/admin/${resource}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(adminT(locale, "saveFailed"));
      setNotice(adminT(locale, "saved"));
      setEditingId(null);
      setEditorOpen(false);
      await loadResource(resource);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : adminT(locale, "saveFailed"));
    } finally {
      setSaving(false);
    }
  }

  async function deleteEntry(resource: Resource, id: string) {
    if (!window.confirm(adminT(locale, "confirmDelete"))) return;
    const response = await fetch(`/api/admin/${resource}?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!response.ok) {
      setError(adminT(locale, "deleteFailed"));
      return;
    }
    setNotice(adminT(locale, "deleted"));
    setRows((current) => current.filter((row) => row.id !== id));
  }

  async function markMessage(item: Entry) {
    const response = await fetch("/api/admin/messages", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, isRead: !item.isRead }),
    });
    if (response.ok) setRows((current) => current.map((row) => row.id === item.id ? { ...row, isRead: !item.isRead } : row));
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push(`/${locale}/admin/login`);
  }

  const activeTitle = active === "overview" ? adminT(locale, "dashboard") : adminT(locale, active === "categories" ? "skills" : active === "social-links" ? "socials" : active);
  const fields = resourceFields[active as Resource] ?? [];
  const translationOnlyExcluded = ["slug", "sortOrder", "featured", "published", "demoUrl", "githubUrl", "coverUrl", "galleryUrls", "technologies", "categoryId", "level", "icon", "visible", "profileImageUrl", "heroBackgroundUrl", "accentColor", "darkModeEnabled", "address", "email", "telegram", "phone", "github", "instagram", "logoText"];
  const visibleFields = translationLocale === "uz" ? fields : fields.filter((field) => !translationOnlyExcluded.includes(field.key));
  const formVisible = active !== "overview" && active !== "messages" && active !== "media" && (editorOpen || active === "settings");

  return (
    <main className="admin-shell">
      <aside className={sidebarOpen ? "admin-sidebar is-open" : "admin-sidebar"}>
        <Link className="admin-brand" href={`/${locale}/`}>NH<span>.</span><small>CONTROL ROOM</small></Link>
        <p className="admin-nav-label">{adminT(locale, "workspace")}</p>
        <nav aria-label="Admin navigation">
          {navigation.map(({ id, icon: Icon }) => (
            <button className={active === id ? "admin-nav-item active" : "admin-nav-item"} key={id} onClick={() => { setActive(id); setEditingId(null); setEditorOpen(false); setNotice(""); setSidebarOpen(false); }}>
              <Icon size={16} strokeWidth={1.7} /><span>{adminT(locale, id === "overview" ? "dashboard" : id === "categories" ? "skills" : id === "social-links" ? "socials" : id)}</span>
              {id === "messages" && overview.unread > 0 && <b>{overview.unread}</b>}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom"><a href="/" target="_blank" rel="noreferrer"><ExternalLink size={15} /> {adminT(locale, "viewSite")}</a><button onClick={logout}><LogOut size={15} /> {adminT(locale, "logout")}</button><span>{adminT(locale, "secureSession")}</span></div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar"><div><span className="eyebrow">NURSHODBEK HAYDAROV / {adminT(locale, "cms")}</span><h1>{activeTitle}</h1></div><div className="admin-top-actions"><LocaleSwitcher /><div className="admin-user"><span className="admin-avatar"><UserRound size={17} /></span><span>{adminT(locale, "administrator")}</span></div><button className="admin-mobile-menu" onClick={() => setSidebarOpen((value) => !value)} aria-label={sidebarOpen ? adminT(locale, "closeForm") : adminT(locale, "workspace")} aria-expanded={sidebarOpen}><span /><span /><span /></button></div></header>
        <div className="admin-content">
          {active === "overview" ? (
            <>
              <div className="dashboard-intro"><div><p className="eyebrow">{adminT(locale, "overview")}</p><h2>{adminT(locale, "greeting")}</h2><p>{adminT(locale, "overviewDescription")}</p></div><button className="button button-dark" onClick={() => { setActive("projects"); setEditingId(null); setEditorOpen(true); setForm({ title: "", slug: "", summary: "", description: "", problem: "", solution: "", category: "Web", technologies: [], galleryUrls: [], demoUrl: "", githubUrl: "", coverUrl: "", featured: false, published: false, sortOrder: 0 }); }}>{adminT(locale, "addProject")} <Plus size={15} /></button></div>
              {error && <p className="admin-alert" role="alert">{error}</p>}
              <div className="admin-stat-grid"><article><span>{adminT(locale, "totalProjects")}</span><strong>{overview.projects}</strong><FolderKanban size={18} /></article><article><span>{adminT(locale, "drafts")}</span><strong>{overview.drafts}</strong><BriefcaseBusiness size={18} /></article><article><span>{adminT(locale, "unread")}</span><strong>{overview.unread}</strong><MessageSquareText size={18} /></article></div>
              <div className="admin-overview-band"><span>{adminT(locale, "contentStatus")}</span><p>{adminT(locale, "contentStatusDescription")}</p><button onClick={() => setActive("projects")}>{adminT(locale, "manageProjects")} <ArrowUpRight size={15} /></button></div>
            </>
          ) : (
            <>
              <div className="admin-section-heading"><div><p className="eyebrow">{adminT(locale, "contentManagement")}</p><h2>{activeTitle}</h2></div>{active !== "messages" && active !== "media" && active !== "settings" && <button className="button button-dark" onClick={beginCreate}><Plus size={15} /> {adminT(locale, "addNew")}</button>}</div>
              {error && <p className="admin-alert" role="alert">{error}</p>}
              {notice && <p className="admin-notice" role="status">{notice}</p>}
              {formVisible && <form className="admin-editor" onSubmit={saveEntry}><div className="editor-heading"><h3>{active === "settings" ? adminT(locale, "mainSettings") : editingId ? adminT(locale, "edit") : adminT(locale, "newEntry")}</h3><div className="editor-tools"><div className="translation-tabs" role="tablist" aria-label="Content language">{(["uz", "ru", "en"] as Locale[]).map((language) => <button type="button" role="tab" aria-selected={translationLocale === language} className={translationLocale === language ? "active" : ""} key={language} onClick={() => setTranslationLocale(language)}>{language.toUpperCase()}</button>)}</div><button type="button" aria-label={adminT(locale, "closeForm")} onClick={() => { setEditingId(null); setEditorOpen(false); setNotice(""); }}><X size={17} /></button></div></div><div className="editor-grid">
                {visibleFields.map((field) => (
                  <label className={field.wide ? "editor-field wide" : "editor-field"} key={field.key}>{adminT(locale, field.key)}
                    {field.type === "boolean" ? <input type="checkbox" checked={Boolean(form[field.key])} onChange={(event) => setForm((value) => ({ ...value, [field.key]: event.target.checked }))} />
                      : field.type === "textarea" || field.type === "list" ? <textarea rows={field.type === "list" ? 3 : 4} value={(() => { const value = translationLocale === "uz" ? form[field.key] : ((form.translations as Record<string, Record<string, unknown>> | undefined)?.[field.key]?.[translationLocale] ?? ""); return Array.isArray(value) ? value.join("\n") : String(value ?? ""); })()} onChange={(event) => setForm((current) => {
                        if (translationLocale === "uz") return { ...current, [field.key]: event.target.value };
                        const translations = (current.translations as Record<string, Record<string, unknown>> | undefined) ?? {};
                        return { ...current, translations: { ...translations, [field.key]: { ...(translations[field.key] ?? {}), [translationLocale]: event.target.value } } };
                      })} />
                      : field.type === "select" ? <select required value={String(form[field.key] ?? "")} onChange={(event) => setForm((value) => ({ ...value, [field.key]: event.target.value }))}><option value="">{adminT(locale, "categoryId")}</option>{categories.map((item) => <option key={String(item.id)} value={String(item.id)}>{String(item.name)}</option>)}</select>
                      : <input type={field.type === "number" ? "number" : "text"} min={field.type === "number" ? 0 : undefined} value={String(translationLocale === "uz" ? form[field.key] ?? "" : (form.translations as Record<string, Record<string, unknown>> | undefined)?.[field.key]?.[translationLocale] ?? "")} onChange={(event) => setForm((current) => {
                        if (translationLocale === "uz") return { ...current, [field.key]: field.type === "number" ? Number(event.target.value) : event.target.value };
                        const translations = (current.translations as Record<string, Record<string, unknown>> | undefined) ?? {};
                        return { ...current, translations: { ...translations, [field.key]: { ...(translations[field.key] ?? {}), [translationLocale]: event.target.value } } };
                      })} />}
                  </label>
                ))}
              </div><div className="editor-actions"><button className="button button-dark" type="submit" disabled={saving}><Save size={15} /> {saving ? adminT(locale, "saving") : adminT(locale, "save")}</button><button className="editor-cancel" type="button" onClick={() => { setEditingId(null); setEditorOpen(false); setNotice(""); }}>{adminT(locale, "cancel")}</button></div></form>}
              {loading ? <div className="admin-empty">{adminT(locale, "loading")}</div> : active === "media" ? <MediaLibrary rows={rows} onRefresh={() => void loadResource("media")} onDelete={(id) => void deleteEntry("media", id)} /> : active === "messages" ? (
                <div className="message-list">{rows.length ? rows.map((item) => <article className={item.isRead ? "message-row is-read" : "message-row"} key={String(item.id)}><div className="message-status" /><div className="message-main"><div className="message-meta"><strong>{String(item.name)} <span className="message-locale">{String(item.locale || "uz").toUpperCase()}</span></strong><span>{new Date(String(item.createdAt)).toLocaleString(locale === "uz" ? "uz-UZ" : locale === "ru" ? "ru-RU" : "en-US")}</span></div><p>{String(item.message)}</p><div className="message-contact">{String(item.contact)}{item.email ? ` / ${String(item.email)}` : ""} <span>{String(item.service || adminT(locale, "serviceNotSelected"))}</span></div></div><div className="message-actions"><button title={adminT(locale, item.isRead ? "markUnread" : "markRead")} onClick={() => void markMessage(item)}><ArrowDownLeft size={16} /></button><button title={adminT(locale, "delete")} onClick={() => void deleteEntry("messages", String(item.id))}><Trash2 size={16} /></button></div></article>) : <div className="admin-empty">{adminT(locale, "noMessages")}</div>}</div>
              ) : (
                <div className="entry-list">{rows.length ? rows.map((item) => <article className="entry-row" key={String(item.id)}><div className="entry-index">{String(item.sortOrder ?? "--").padStart(2, "0")}</div><div className="entry-info"><div><h3>{displayTitle(active as Resource, item, locale)}</h3>{active === "projects" && <span className={item.published ? "status status-live" : "status"}>{item.published ? adminT(locale, "published") : adminT(locale, "draft")}</span>}</div><p>{String(item.summary ?? item.description ?? item.quote ?? item.url ?? "")}</p>{active === "projects" && Array.isArray(item.technologies) && <small>{(item.technologies as string[]).join(" / ")}</small>}{active === "services" && !item.price && <small>{adminT(locale, "agreed")}</small>}</div><div className="entry-actions"><button title={adminT(locale, "edit")} onClick={() => beginEdit(item)}><Settings2 size={16} /></button><button title={adminT(locale, "delete")} onClick={() => void deleteEntry(active as Resource, String(item.id))}><Trash2 size={16} /></button></div></article>) : <div className="admin-empty"><span>[ 00 ]</span><p>{adminT(locale, "emptyEntries")}</p></div>}</div>
              )}
            </>
          )}
        </div>
        <footer className="admin-footer"><span>PORTFOLIO CMS / v1.0</span><span>{adminT(locale, "databaseHint")}</span><Link href="/" aria-label={adminT(locale, "returnSite")}>{adminT(locale, "viewSite").toUpperCase()} <ArrowUpRight size={12} /></Link></footer>
      </section>
    </main>
  );
}

function MediaLibrary({ rows, onRefresh, onDelete }: { rows: Entry[]; onRefresh: () => void; onDelete: (id: string) => void }) {
  const { locale } = useLocale();
  const [alt, setAlt] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/admin/media", { method: "POST", body: new FormData(form) });
      if (!response.ok) throw new Error(adminT(locale, "uploadError"));
      form.reset();
      setAlt("");
      setMessage(adminT(locale, "uploadSuccess"));
      onRefresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : adminT(locale, "uploadError"));
    } finally {
      setBusy(false);
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setMessage(adminT(locale, "copied"));
    } catch {
      setError(adminT(locale, "copyFailed"));
    }
  }

  async function saveAlt(id: string) {
    const response = await fetch("/api/admin/media", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, alt }),
    });
    if (!response.ok) {
      setError(adminT(locale, "saveFailed"));
      return;
    }
    setEditingId(null);
    setMessage(adminT(locale, "altSaved"));
    onRefresh();
  }

  return (
    <div className="media-manager">
      <form className="media-upload" onSubmit={upload}>
        <div><Upload size={18} /><span>{adminT(locale, "uploadGuidance")}</span></div>
        <label>{adminT(locale, "imageDescription")}<input name="alt" value={alt} maxLength={300} onChange={(event) => setAlt(event.target.value)} placeholder={adminT(locale, "imageDescription")} /></label>
        <label>{adminT(locale, "imageFile")}<input name="file" type="file" required accept="image/jpeg,image/png,image/webp" /></label>
        <button className="button button-dark" disabled={busy}><Upload size={14} /> {busy ? adminT(locale, "uploading") : adminT(locale, "upload")}</button>
        {error && <p className="admin-alert" role="alert">{error}</p>}{message && <p className="admin-notice" role="status">{message}</p>}
      </form>
      {rows.length ? <div className="media-grid">{rows.map((item) => <article key={String(item.id)}><div className="media-preview"><Image src={String(item.url)} alt={String(item.alt || item.filename)} fill sizes="(max-width: 760px) 50vw, 25vw" unoptimized /></div><div className="media-info"><strong>{String(item.filename)}</strong><span>{Math.ceil(Number(item.size) / 1024)} KB</span>{editingId === item.id ? <input className="media-alt-edit" value={alt} maxLength={300} onChange={(event) => setAlt(event.target.value)} aria-label={adminT(locale, "editAlt")} /> : <p>{String(item.alt || adminT(locale, "noAlt"))}</p>}<div>{editingId === item.id ? <><button onClick={() => void saveAlt(String(item.id))} title={adminT(locale, "saveAlt")}><Save size={14} /></button><button onClick={() => setEditingId(null)} title={adminT(locale, "cancel")}><X size={14} /></button></> : <><button onClick={() => void copyUrl(String(item.url))} title={adminT(locale, "copyUrl")}><Copy size={14} /></button><button onClick={() => { setEditingId(String(item.id)); setAlt(String(item.alt || "")); }} title={adminT(locale, "editAlt")}><Pencil size={14} /></button><button onClick={() => onDelete(String(item.id))} title={adminT(locale, "mediaDelete")}><Trash2 size={14} /></button></>}</div></div></article>)}</div> : <div className="admin-empty">{adminT(locale, "emptyMedia")}</div>}
    </div>
  );
}