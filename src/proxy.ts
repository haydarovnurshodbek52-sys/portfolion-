import { NextRequest, NextResponse } from "next/server";
import { defaultLocale, isLocale } from "@/lib/i18n";

const localeCookie = "portfolio_locale";

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const parts = url.pathname.split("/").filter(Boolean);
  const first = parts[0];

  if (isLocale(first)) {
    const remaining = parts.slice(1);
    url.pathname = remaining.length ? `/${remaining.join("/")}` : "/";
    const forwardedHeaders = new Headers(request.headers);
    forwardedHeaders.set("x-portfolio-locale", first);
    const response = NextResponse.rewrite(url, { request: { headers: forwardedHeaders } });
    response.cookies.set(localeCookie, first, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  }

  const cookieLocale = request.cookies.get(localeCookie)?.value;
  const selected = isLocale(cookieLocale) ? cookieLocale : defaultLocale;
  if (url.pathname === "/" || url.pathname.startsWith("/projects/")) {
    url.pathname = `/${selected}${url.pathname === "/" ? "" : url.pathname}`;
    return NextResponse.redirect(url);
  }

  const forwardedHeaders = new Headers(request.headers);
  forwardedHeaders.set("x-portfolio-locale", selected);
  return NextResponse.next({ request: { headers: forwardedHeaders } });
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"],
};
