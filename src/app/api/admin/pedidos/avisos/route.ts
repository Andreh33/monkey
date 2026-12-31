import { NextResponse } from "next/server";
import { createHmac } from "node:crypto";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OrderAlertCursorError, readOrderAlertFeed } from "@/lib/order-alert-feed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store", Vary: "Cookie" };

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as { role?: string }).role !== "ADMIN") {
    return NextResponse.json({ error: "Acceso no permitido." }, { status: 403, headers });
  }
  try {
    const feed = await readOrderAlertFeed(prisma, new URL(req.url).searchParams);
    const response = NextResponse.json(feed, { headers });
    // Opaque, admin-specific channel name. It never authenticates a request.
    const id = (session.user as { id?: string }).id;
    const secret = process.env.NEXTAUTH_SECRET;
    if (id && secret) response.headers.set("X-Alert-Group",
      createHmac("sha256", secret).update("order-alert-tabs-v1:" + id).digest("base64url"));
    return response;
  } catch (error) {
    if (error instanceof OrderAlertCursorError) {
      return NextResponse.json({ error: "Consulta de pedidos no válida." }, { status: 400, headers });
    }
    return NextResponse.json({ error: "No se pueden comprobar los pedidos temporalmente." }, { status: 503, headers });
  }
}
