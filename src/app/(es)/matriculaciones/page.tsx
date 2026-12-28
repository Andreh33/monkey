import { equivalentLanguages } from "@/lib/storefront-routes";
import { staticLanguages } from "@/lib/storefront-legal";
import type { Metadata } from "next";
import {
  BadgeCheck,
  CreditCard,
  FileCheck2,
  Headphones,
  LockKeyhole,
} from "lucide-react";
import { PartnerRegistration } from "@/components/registration/PartnerServices";
import { ScooterRegistrationForm } from "@/components/registration/ScooterRegistrationForm";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { registrationPrices } from "@/lib/registration";

export const metadata: Metadata = {
  title: "Matriculación de patinetes eléctricos",
  description:
    `Matricula tu patinete eléctrico: ${registrationPrices.service} de gestión + ${registrationPrices.shipping} de envío. Total: ${registrationPrices.total}. Adjunta el certificado o te ayudamos a conseguirlo.`,
  alternates: { canonical: "/matriculaciones", languages: equivalentLanguages("/matriculaciones", staticLanguages("/matriculaciones")) },
};

const steps = [
  {
    icon: FileCheck2,
    number: "01",
    title: "Rellena tus datos",
    text: "Indica el nombre del titular, DNI o NIE, email y teléfono.",
  },
  {
    icon: BadgeCheck,
    number: "02",
    title: "Añade el certificado",
    text: "Sube una copia. Si no lo tienes, marca la casilla y te orientamos.",
  },
  {
    icon: CreditCard,
    number: "03",
    title: `Abona ${registrationPrices.total}`,
    text: `${registrationPrices.service} de gestión + ${registrationPrices.shipping} de gastos de envío. Tras enviar la solicitud verás el enlace de pago seguro en Stripe.`,
  },
];

export default function MatriculacionesPage() {
  return (
    <>
      <section className="border-b border-border bg-bg-secondary">
        <div className="container-custom py-10 sm:py-14">
          <h1 className="display-xl text-[clamp(2.8rem,7vw,6.5rem)]">
            Matricula tu <span className="text-gradient">patinete</span>
          </h1>
          <p className="mt-4 text-text-secondary">
            Elige quién tramitará tu solicitud. Solo tienes que completar una de las dos opciones.
          </p>
          <nav aria-label="Opciones de matriculación" className="mt-6 grid max-w-3xl gap-3 sm:grid-cols-2">
            <a className="rounded-xl border border-border bg-bg-primary p-4 transition-colors hover:border-accent-red" href="#matricula-patinete">
              <strong className="flex items-center justify-between gap-2">Registro con Sergi Lores <span aria-hidden="true">↓</span></strong>
              <span className="mt-1 block text-sm text-text-secondary">47 € con la tasa de la DGT incluida</span>
            </a>
            <a className="rounded-xl border border-border bg-bg-primary p-4 transition-colors hover:border-accent-red" href="#solicitud-monopatin">
              <strong className="flex items-center justify-between gap-2">Solicitud con MonoPatín <span aria-hidden="true">↓</span></strong>
              <span className="mt-1 block text-sm text-text-secondary">{registrationPrices.total} por gestión y envío</span>
            </a>
          </nav>
        </div>
      </section>

      <PartnerRegistration />

      <section id="solicitud-monopatin" className="container-custom section-pad-sm scroll-mt-24 border-t border-border">
        <h2 className="font-display text-5xl sm:text-7xl">Solicitud con MonoPatín</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-text-secondary">
          Envíanos la documentación y gestionamos la solicitud contigo. Si aún no tienes el certificado, te explicamos el siguiente paso.
        </p>
        <p className="mb-8 mt-4 font-semibold">
          Gestión {registrationPrices.service} + envío {registrationPrices.shipping} · Total {registrationPrices.total}
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <ScrollReveal key={step.number} delay={index * 0.08}>
                <div className="card-base h-full p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <Icon className="h-8 w-8 text-accent-orange" strokeWidth={1.5} />
                    <span className="font-mono text-xs tracking-widest text-text-muted">
                      {step.number}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl tracking-wider">
                    {step.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    {step.text}
                  </p>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      <section className="container-custom pb-20 sm:pb-24">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
          <ScrollReveal>
            <ScooterRegistrationForm />
          </ScrollReveal>

          <ScrollReveal delay={0.12}>
            <aside className="space-y-5 lg:sticky lg:top-24">
              <div className="card-base p-6">
                <Headphones className="mb-4 h-8 w-8 text-accent-orange" />
                <h2 className="font-display text-3xl tracking-wider">
                  ¿No tienes certificado?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  No pasa nada. Marca la casilla del formulario y nos pondremos
                  en contacto contigo para explicarte qué necesitas y cómo
                  obtenerlo.
                </p>
              </div>

              <div className="rounded-2xl border border-success/30 bg-success/10 p-6">
                <div className="flex items-center gap-3">
                  <LockKeyhole className="h-6 w-6 text-success" />
                  <h2 className="font-heading font-semibold">
                    Documentación protegida
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  La copia del certificado no es pública. Solo el equipo
                  administrador puede descargarla desde el panel privado.
                </p>
              </div>

              <div className="card-base p-6">
                <p className="text-xs font-mono uppercase tracking-widest text-text-muted">
                  Importante
                </p>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  El envío del formulario no confirma por sí solo la
                  matriculación. Revisaremos la documentación y el pago antes de
                  continuar la gestión.
                </p>
              </div>
            </aside>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
