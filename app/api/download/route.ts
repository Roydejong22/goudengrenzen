import { readFile } from "node:fs/promises";
import path from "node:path";
import { getStripe } from "@/lib/stripe";
import { product } from "@/lib/company";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const sessionId = new URL(req.url).searchParams.get("session_id");
  if (!sessionId || !sessionId.startsWith("cs_")) {
    return new Response("Geen geldige bestelling gevonden.", { status: 400 });
  }

  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") {
      return new Response("Deze betaling is nog niet afgerond.", { status: 402 });
    }
  } catch {
    return new Response("Bestelling niet gevonden.", { status: 404 });
  }

  try {
    const file = await readFile(path.join(process.cwd(), "private", product.file));
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${product.file}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("Het bestand is tijdelijk niet beschikbaar. Mail ons, dan sturen we het toe.", {
      status: 500,
    });
  }
}
