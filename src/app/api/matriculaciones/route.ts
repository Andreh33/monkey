import { NextResponse } from "next/server";

// Browsers with the retired form open must not upload private documents.
export async function POST() {
  return NextResponse.json(
    { ok: false, error: "El formulario ha cambiado. Recarga la página de matriculaciones para iniciar el registro." },
    { status: 410, headers: { "Cache-Control": "no-store" } }
  );
}
