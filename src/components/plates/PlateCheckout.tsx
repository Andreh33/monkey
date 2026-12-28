"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Check, LockKeyhole, MessageCircle } from "lucide-react";
import { checkoutCopy, checkoutMoney } from "@/lib/checkout-copy";
import { checkoutCustomerSchema } from "@/lib/checkout";
import {
  PLATE_ID, PLATE_BASE_CENTS, plateModels, plateKits, plateTotal, plateInputSchema,
  peninsularPostcode, kitKeys, type PlateKit,
} from "@/lib/vmp-plates";
import { usePlatePayment } from "./usePlatePayment";

const brands = Array.from(new Set(plateModels.map(m => m.brand))).sort((a,b) => a.localeCompare(b,"es"));
const format = (amount: number) => checkoutMoney(amount, "es");
const help = "https://wa.me/34616686593?text=Hola%2C%20quiero%20consultar%20una%20placa%20identificativa%20VMP.";
const address = [
  ["firstName", "given-name", 100], ["lastName", "family-name", 150],
  ["email", "email", 254], ["phone", "tel", 30],
  ["addressLine1", "shipping address-line1", 200], ["addressLine2", "shipping address-line2", 200],
  ["postalCode", "shipping postal-code", 5], ["city", "shipping address-level2", 100],
  ["region", "shipping address-level1", 100],
] as const;

function Step({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <section className="min-w-0 border-t border-border pt-7">
      <h3 className="mb-5 text-3xl tracking-wide"><span className="text-accent-orange mr-3">{n}</span>{title}</h3>
      {children}
    </section>
  );
}

export function PlateCheckout() {
  const [brand, setBrand] = useState("");
  const [modelKey, setModelKey] = useState("");
  const [certificate, setCertificate] = useState("");
  const [version, setVersion] = useState("");
  const [year, setYear] = useState("");
  const [currentYear, setCurrentYear] = useState(0);
  useEffect(() => setCurrentYear(new Date().getFullYear()), []);
  const [serial, setSerial] = useState("");
  const [kit, setKit] = useState<PlateKit>("plate");
  const [postal, setPostal] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [problem, setProblem] = useState("");
  const payment = usePlatePayment();
  const models = plateModels.filter(m => m.brand === brand);
  const model = models.find(m => m.certificates[0] === modelKey);
  const total = plateTotal(kit);
  const invalidPostal = postal.length === 5 && !peninsularPostcode(postal);
  const engraving = { certificate, version, serial: serial.trim(), year: Number(year), kit, confirmed };
  const labels = checkoutCopy.es;

  function chooseModel(key: string) {
    const next = models.find(m => m.certificates[0] === key);
    setModelKey(key);
    setCertificate(next?.certificates.length === 1 ? next.certificates[0] : "");
    setVersion(next?.versions.length === 1 ? next.versions[0] : "");
    setConfirmed(false);
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    const customer = checkoutCustomerSchema.safeParse({
      country: "ES", ...Object.fromEntries(address.map(([key]) => [key, values.get(key)])),
    });
    const plate = plateInputSchema.safeParse(engraving);
    if (!plate.success || !model?.certificates.includes(certificate)) {
      setProblem("Comprueba los datos del grabado y confirma que coinciden con la documentación.");
      return;
    }
    if (!customer.success || !peninsularPostcode(postal)) {
      setProblem("Comprueba los datos de contacto y la dirección de entrega en España peninsular.");
      return;
    }
    if (!values.has("terms")) return;
    setProblem("");
    void payment.pay({
      items: [{ productId: PLATE_ID, quantity: 1, plate: plate.data }],
      termsAccepted: true, customer: customer.data, locale: "es",
    });
  }

  return (
    <form onSubmit={submit} onChange={() => setProblem("")}>
      {payment.notice && <p role="status" className="mb-6 rounded-lg border border-border p-4">
        {payment.notice} {payment.returnError && <button type="button" className="underline" onClick={() => location.reload()}>Comprobar el pago</button>}
      </p>}
      <fieldset disabled={payment.busy || payment.checking} className="grid min-w-0 items-start gap-9 lg:gap-14 lg:grid-cols-[minmax(0,1.35fr)_minmax(340px,1fr)] [&_.input-base]:text-base [&_.input-base]:min-w-0">
        <div className="min-w-0 space-y-9">
          <Step n="01" title="Datos del patinete">
            <div className="grid min-w-0 gap-4 sm:grid-cols-2 [&>label]:min-w-0" onChange={() => setConfirmed(false)}>
              <label>
                <span className="label-base">Marca</span>
                <select required name="brand" value={brand} onChange={e => { setBrand(e.target.value); chooseModel(""); }} className="input-base">
                  <option value="">Elige la marca</option>
                  {brands.map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              <label>
                <span className="label-base">Modelo</span>
                <select required name="model" value={modelKey} disabled={!brand} onChange={e => chooseModel(e.target.value)} className="input-base disabled:opacity-60">
                  <option value="">{brand ? "Elige el modelo" : "Elige primero la marca"}</option>
                  {models.map(m => <option key={m.certificates[0]} value={m.certificates[0]}>{m.model}{m.versions.length === 1 ? " · " + m.versions[0] : ""} ({m.certificates.join(" / ")})</option>)}
                </select>
              </label>
              {model && model.versions.length > 0 && <label>
                <span className="label-base">Versión</span>
                <select name="version" value={version} required className="input-base" onChange={e => setVersion(e.target.value)}>
                  <option value="">Elige la versión</option>
                  {model.versions.map(v => <option key={v}>{v}</option>)}
                </select>
              </label>}
              <label>
                <span className="label-base">Certificado VMP</span>
                {model && model.certificates.length > 1 ?
                  <select name="certificate" required className="input-base" value={certificate} onChange={e => setCertificate(e.target.value)}>
                    <option value="">El que figura en tu ficha</option>
                    {model.certificates.map(c => <option key={c}>{c}</option>)}
                  </select> :
                  <input name="certificate" readOnly className="input-base font-mono" value={certificate} placeholder="Según el modelo" />}
              </label>
              <label>
                <span className="label-base">Año de fabricación</span>
                <select name="year" required className="input-base" value={year} onChange={e => setYear(e.target.value)}>
                  <option value="">Elige el año</option>
                  {Array.from({ length: Math.max(0, currentYear - 1999) }, (_, i) => <option key={i}>{currentYear - i}</option>)}
                </select>
              </label>
              <label className="sm:col-span-2">
                <span className="label-base">Número de serie del patinete</span>
                <input required className="input-base font-mono" name="serial" value={serial} onChange={e => setSerial(e.target.value)}
                  autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={30} pattern={String.raw`[A-Za-z0-9][A-Za-z0-9 ._\/\-]*`}
                  title="Hasta 30 caracteres. Empieza por una letra o un número. Se admiten espacios, puntos, barras y guiones."
                  placeholder="S/N del patinete" />
                <span className="block text-xs leading-relaxed text-text-secondary mt-2">Cópialo del chasis o de la ficha tal como aparece, respetando las mayúsculas y los guiones.</span>
              </label>
            </div>
            <a target="_blank" rel="noopener noreferrer" href={help} className="mt-4 inline-flex items-center gap-2 text-sm text-green-400 underline underline-offset-4">
              <MessageCircle size={16} /> ¿No aparece tu modelo o certificado?
            </a>
          </Step>
          <Step n="02" title="Extras de montaje">
            <fieldset className="space-y-2" onChange={() => setConfirmed(false)}>
              <legend className="sr-only">Selecciona un kit de montaje</legend>
              {kitKeys.map(key => <label key={key} className={"flex items-center gap-3 justify-between cursor-pointer border rounded-lg p-4 text-sm sm:text-base " + (key === kit ? "border-accent-orange bg-accent-orange/5" : "border-border hover:border-zinc-500")}>
                <input type="radio" name="kit" className="h-4 w-4 shrink-0 accent-accent-orange" checked={key === kit} value={key} onChange={() => setKit(key)} />
                <span className="flex-1">{plateKits[key].label}</span>
                <span className="font-mono shrink-0">{key === "plate" ? "Incluida" : "+" + plateKits[key].cents / 100 + " €"}</span>
              </label>)}
            </fieldset>
          </Step>
          <Step n="03" title="Contacto y envío">
            <div className="grid sm:grid-cols-2 gap-4">
              {address.map(([name,auto,max]) => (
                <label key={name} className={"min-w-0 " + (name.startsWith("address") ? "sm:col-span-2" : "")}>
                  <span className="label-base">{labels[name]}</span>
                  <input className="input-base" required={name !== "addressLine2"} name={name}
                    type={name === "email" ? "email" : name === "phone" ? "tel" : "text"}
                    autoComplete={auto} maxLength={max}
                    minLength={name === "addressLine1" ? 3 : name === "phone" ? 7 : ["city", "region"].includes(name) ? 2 : 1}
                    {...(name === "postalCode" ? { pattern: "[0-9]{5}", inputMode: "numeric" as const, value: postal, onChange: e => setPostal(e.target.value) } : {})} />
                </label>
              ))}
              <div><p className="label-base">Destino</p><p className="py-3">España peninsular</p></div>
            </div>
            {invalidPostal && <p role="alert" className="mt-3 text-red-300">El envío incluido solo cubre la península. <a href={help} target="_blank" rel="noopener noreferrer" className="underline">Consulta tu zona por WhatsApp</a>.</p>}
          </Step>
        </div>
        <aside className="min-w-0 rounded-2xl border border-border bg-bg-secondary p-5 sm:p-7 lg:sticky lg:top-24">
          <h3 className="text-3xl tracking-wide mb-5">Revisa tu placa</h3>
          <dl className="space-y-3 text-sm">
            {[
              ["Marca", brand], ["Modelo", model?.model], ...(model?.versions.length ? [["Versión", version]] : []),
              ["Certificado VMP", certificate], ["N.º de serie", serial.trim()], ["Año", year], ["Velocidad máxima", "25 km/h"],
            ].map(([label, value]) => <div key={label} className="flex justify-between gap-5">
              <dt className="text-text-secondary shrink-0">{label}</dt>
              <dd className="text-right font-mono min-w-0 break-words">{value || "—"}</dd>
            </div>)}
          </dl>
          <dl className="mt-6 border-t border-border pt-5 space-y-3 text-sm">
            <div className="flex justify-between"><dt>Placa grabada</dt><dd>{format(PLATE_BASE_CENTS)}</dd></div>
            {kit !== "plate" && <div className="flex justify-between gap-5"><dt>{plateKits[kit].label}</dt><dd className="shrink-0">{format(plateKits[kit].cents)}</dd></div>}
            <div className="flex justify-between"><dt>Envío peninsular</dt><dd className="text-green-400">Incluido</dd></div>
            <div className="flex justify-between items-center py-2 font-semibold"><dt>Total <span className="text-xs text-text-secondary font-normal">IVA incluido</span></dt><dd className="text-2xl font-mono" aria-live="polite">{format(total)}</dd></div>
          </dl>
          <label className="flex gap-3 mt-4 text-sm leading-relaxed">
            <input name="confirmed" required type="checkbox" className="h-4 w-4 mt-1 shrink-0 accent-accent-orange" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />
            <span>Confirmo que mi patinete está certificado y que los datos del grabado coinciden con su documentación.</span>
          </label>
          <label className="flex gap-3 mt-4 text-sm leading-relaxed">
            <input name="terms" required type="checkbox" className="h-4 w-4 mt-1 shrink-0 accent-accent-orange" />
            <span>Acepto las <Link href="/condiciones-compra" className="underline" target="_blank">condiciones de compra</Link> y la <Link href="/privacidad" className="underline" target="_blank">política de privacidad</Link>.</span>
          </label>
          {(problem || payment.error) && <p role="alert" className="mt-5 text-red-300 text-sm">{problem || payment.error}</p>}
          <button type="submit" className="btn-primary w-full mt-6 py-4 disabled:opacity-60" disabled={payment.busy || payment.checking || invalidPostal}>
            <LockKeyhole size={16} /> {payment.busy ? "Abriendo Stripe…" : "Pagar " + format(total)}
          </button>
          <p className="flex gap-1 items-center justify-center mt-3 text-xs text-text-secondary"><Check size={14} /> Pago seguro con Stripe</p>
        </aside>
      </fieldset>
    </form>
  );
}
