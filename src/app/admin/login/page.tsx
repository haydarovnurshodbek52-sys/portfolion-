"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LockKeyhole } from "lucide-react";
import Link from "next/link";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import { useLocale } from "@/components/LocaleProvider";
import { adminT } from "@/lib/admin-i18n";

export default function AdminLoginPage() {
  const { locale } = useLocale();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      if (!response.ok) throw new Error(adminT(locale, "loginError"));
      router.push(`/${locale}/admin/dashboard`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : adminT(locale, "loginError"));
      setPending(false);
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-top"><Link href={`/${locale}/`} className="wordmark">NH<span>.</span></Link><div><LocaleSwitcher /><span>{adminT(locale, "privateWorkspace")}</span></div></div>
      <section className="admin-login-content">
        <div className="login-mark"><LockKeyhole size={20} strokeWidth={1.5} /></div>
        <p className="eyebrow">{adminT(locale, "secureAccess")}</p>
        <h1>{adminT(locale, "welcomeBack")}</h1>
        <p className="login-description">{adminT(locale, "loginDescription")}</p>
        <form onSubmit={signIn} className="admin-login-form">
          <label>{adminT(locale, "loginEmail")}<input name="email" type="email" autoComplete="username" required maxLength={254} placeholder="admin@example.com" /></label>
          <label>{adminT(locale, "loginPassword")}<span className="password-control"><input name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required maxLength={200} /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={adminT(locale, showPassword ? "hidePassword" : "showPassword")}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
          <p className="login-error" role="alert">{error}</p>
          <button className="button button-dark login-submit" type="submit" disabled={pending}>{pending ? adminT(locale, "signingIn") : adminT(locale, "secureLogin")}<span aria-hidden="true">↗</span></button>
        </form>
        <Link className="login-back" href={`/${locale}/`}><ArrowLeft size={14} /> {adminT(locale, "returnSite")}</Link>
      </section>
      <footer className="admin-login-footer">NURSHODBEK HAYDAROV <span>SECURE ADMIN</span></footer>
    </main>
  );
}