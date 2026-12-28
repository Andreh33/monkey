import type { Metadata } from "next";
import { PartnerRegistration } from "@/components/registration/PartnerServices";
import { copy } from "@/lib/storefront-copy";
import { equivalentLanguages } from "@/lib/storefront-routes";
import { staticLanguages } from "@/lib/storefront-legal";

export const metadata: Metadata = {
  title: "Matriculación de patinetes eléctricos en la DGT",
  description: copy.es.registrationText,
  alternates: {
    canonical: "/matriculaciones",
    languages: equivalentLanguages("/matriculaciones", staticLanguages("/matriculaciones")),
  },
};

export default function MatriculacionesPage() {
  return <PartnerRegistration />;
}
