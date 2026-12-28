import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Check, Truck } from "lucide-react";
import { PLATE_BASE_CENTS } from "@/lib/vmp-plates";
import { PlateCheckout } from "@/components/plates/PlateCheckout";
import { PlateSample } from "@/components/plates/PlateSample";
import styles from "./plates.module.css";

const title = "Placa identificativa VMP para patinete eléctrico";
const description = "Personaliza la placa de recambio de tu patinete certificado. Aluminio negro grabado con láser desde " + PLATE_BASE_CENTS / 100 + " €, con IVA y envío a España peninsular incluidos.";
export const metadata: Metadata = {
  title, description, referrer: "no-referrer",
  alternates: { canonical: "/placas" },
  openGraph: { title, description, url: "/placas", type: "website", images: ["/og-image.jpg"] },
  twitter: { title, description, card: "summary", images: ["/og-image.jpg"] },
};

export default function PlatesPage() {
  return (
    <>
      <section className={styles.hero}>
        <div className={"container-custom " + styles.cover}>
          <div className={styles.headline}>
            <p className="flex items-center gap-3 text-xs font-mono font-bold uppercase tracking-[.14em]">
              <span className="h-[2px] w-8 bg-accent-orange" /> Recambio para VMP certificado
            </p>
            <h1 className={styles.title}>Placa <span className="text-gradient block">identificativa</span></h1>
          </div>
          <div className={styles.stage}>
            <div className={styles.sample}><PlateSample /></div>
            <p className="text-center font-mono uppercase tracking-[.12em] text-[10px] sm:text-xs text-zinc-300">
              Ejemplo de grabado · 104 × 30 × 1 mm
            </p>
          </div>
          <div className={styles.details}>
            <p className="max-w-md leading-relaxed text-zinc-300 sm:text-lg">
              ¿Has perdido la placa de tu patinete o ya no se lee? Grabamos los datos de tu certificado con láser sobre aluminio negro.
            </p>
            <div className="flex items-center gap-4 my-5 sm:my-7">
              <strong className="font-display font-normal text-5xl sm:text-6xl shrink-0">{PLATE_BASE_CENTS / 100} €</strong>
              <p className="text-sm text-text-secondary leading-snug border-l border-white/20 pl-4">
                IVA incluido<br />Envío incluido a España peninsular
              </p>
            </div>
            <a className="btn-primary py-4 sm:px-8" href="#personalizar">Personalizar mi placa <ArrowDown size={18} /></a>
          </div>
        </div>
      </section>
      <section id="personalizar" className="container-custom scroll-mt-20 pt-10 pb-16 md:py-16">
        <h2 className="display-md">Personaliza tu placa</h2>
        <p className="max-w-2xl text-text-secondary leading-relaxed mt-3 mb-8">
          Ten a mano la documentación del patinete. Este recambio reproduce el marcado de fábrica.
          La matrícula se tramita por separado en <Link href="/matriculaciones" className="text-white underline underline-offset-4">Matriculaciones</Link>.
        </p>
        <PlateCheckout />
        <div className="grid md:grid-cols-2 gap-6 md:gap-16 border-t border-border pt-9 mt-12 text-sm text-text-secondary leading-relaxed">
          <div>
            <h3 className="text-white flex gap-2 items-center text-2xl tracking-wide mb-3"><Check size={19} className="text-accent-orange" /> Compatibilidad y montaje</h3>
            <p>La placa lleva dos orificios para remaches de 4 mm. Comprueba las medidas y el espacio en el chasis. El grabado requiere un certificado de circulación existente y no homologa el patinete.</p>
          </div>
          <div>
            <h3 className="text-white flex gap-2 items-center text-2xl tracking-wide mb-3"><Truck size={19} className="text-accent-orange" /> Otras zonas de envío</h3>
            <p>Para Baleares, Canarias, Ceuta, Melilla u otro país, consulta el coste del envío antes de pagar.</p>
            <a className="inline-flex items-center gap-1 mt-2 text-white underline underline-offset-4" href="https://wa.me/34616686593?text=Hola%2C%20quiero%20consultar%20el%20env%C3%ADo%20de%20una%20placa%20VMP." target="_blank" rel="noopener noreferrer">Consultar por WhatsApp <ArrowUpRight size={15} /></a>
          </div>
        </div>
        <p className="mt-8 text-xs text-text-secondary leading-relaxed">
          Marcas, modelos y certificados de uso personal adaptados del listado de <a className="underline" href="https://seguroobligatoriopatinete.com/datos-abiertos/" target="_blank" rel="noopener noreferrer">Seguro Obligatorio Patinete</a> del 28/12/2026, bajo licencia <a className="underline" href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.
        </p>
      </section>
    </>
  );
}
