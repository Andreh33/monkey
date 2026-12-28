import type { Metadata } from "next";
import { ScooterInsurance } from "@/components/registration/PartnerServices";

export const metadata: Metadata = {
  title: "Seguro de patinete eléctrico",
  description: "Calcula el precio del seguro de tu patinete con MonoPatín y Sergi Lores. Consulta las coberturas de responsabilidad civil, robo y daños.",
  alternates: { canonical: "/seguro" },
};

export default function SeguroPage() {
  return <ScooterInsurance />;
}
