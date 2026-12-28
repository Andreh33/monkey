import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Do not expose the former Stripe link to old tabs or bookmarked requests.
export async function GET() {
  return NextResponse.json(
    { ok: false, paymentUrl: null },
    { status: 410, headers: { "Cache-Control": "no-store" } }
  );
}
