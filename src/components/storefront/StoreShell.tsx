import FooterYear from "@/components/FooterYear";
import Link from "next/link";
import { Suspense } from "react";
import { copy, countryName } from "@/lib/storefront-copy";
import { localePath, type Locale } from "@/lib/storefront-routes";
import { CartButton } from "@/components/shop/CartButton";
import { checkoutCopy } from "@/lib/checkout-copy";
import { LanguageSwitcher } from "./LanguageSwitcher";
export function StoreHeader({ locale }: { locale: Locale }) {
  const d = copy[locale];
  return (
    <header className="border-b border-border bg-bg-primary sticky top-0 z-40">
      <div className="container-custom py-4 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={localePath(locale)}
            className="font-display text-3xl tracking-wider"
          >
            MONOPATÍN <span className="text-accent-orange">MONKEY</span>
          </Link>
          <div className="flex items-center gap-3"><span className="hidden sm:block text-xs font-mono text-text-muted">TARRAGONA</span><CartButton locale={locale} /></div>
        </div>
        <nav
          aria-label={d.shop}
          className="flex flex-wrap gap-x-6 gap-y-3 text-sm"
        >
          {[
            ["/tienda", d.shop],
            ["/reparaciones", d.repairs],
            ["/seguro", { es: "Seguro", fr: "Assurance (ES)", it: "Assicurazione (ES)", pt: "Seguro (ES)" }[locale]],
            ["/matriculaciones", d.registration],
            ["/placas", { es: "Placas", fr: "Plaques (ES)", it: "Targhette (ES)", pt: "Placas (ES)" }[locale]],
            ["/nosotros", d.about],
            ["/contacto", d.contact],
          ].map(([url, label]) => (
            <Link
              className="hover:text-accent-orange"
              key={url}
              href={url === "/seguro" || url === "/placas" ? url : localePath(locale, url)}
              hrefLang={url === "/seguro" || url === "/placas" ? "es" : undefined}
            >
              {label}
            </Link>
          ))}
          <Link href="/blog" hrefLang="es">
            {d.blog}
          </Link>
        </nav>
        <Suspense>
          <LanguageSwitcher locale={locale} />
        </Suspense>
      </div>
    </header>
  );
}
export function StoreFooter({ locale }: { locale: Locale }) {
  const d = copy[locale];
  return (
    <footer className="border-t border-border bg-bg-secondary">
      <div className="container-custom py-12 space-y-6">
        <p className="font-display text-3xl">MONOPATÍN MONKEY</p>
        <p className="text-text-secondary max-w-2xl text-sm leading-relaxed">
          {d.delivery}
        </p>
        <nav className="flex flex-wrap gap-5 text-sm" aria-label={d.legal}>
          {[
            ["/condiciones-compra", d.conditions],
            ["/privacidad", d.privacy],
            ["/aviso-legal", d.legal],
            ["/cookies", d.cookies],
            ["/carrito", checkoutCopy[locale].cart],
            ["/contacto", d.contact],
          ].map(([url, label]) => (
            <Link
              key={url}
              href={localePath(locale, url)}
              className="hover:text-accent-orange"
            >
              {label}
            </Link>
          ))}
        </nav>
        <p className="text-sm text-text-muted">
          © <FooterYear initial={new Date().toLocaleDateString("es-ES", { year: "numeric", timeZone: "Europe/Madrid" })} /> Monopatín Monkey · C/ Jaume I, 5 · 43005 Tarragona · {countryName(locale)}
        </p>
      </div>
    </footer>
  );
}
