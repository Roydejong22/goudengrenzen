import type { Metadata } from "next";
import Link from "next/link";
import { getStripe } from "@/lib/stripe";

export const metadata: Metadata = { title: "Bedankt – Gouden Grenzen", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ThanksPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;

  let status: "paid" | "pending" | "invalid" = "invalid";
  let firstName = "";
  let email = "";

  if (session_id?.startsWith("cs_")) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(session_id);
      firstName = session.metadata?.first_name ?? "";
      email = session.customer_details?.email ?? session.customer_email ?? "";
      status = session.payment_status === "paid" ? "paid" : "pending";
    } catch {
      status = "invalid";
    }
  }

  return (
    <main className="checkout-page">
      <div className="thanks-card">
        {status === "paid" && (
          <>
            <span className="eyebrow">Gouden Grenzen</span>
            <h1>Bedankt{firstName ? `, ${firstName}` : ""}!</h1>
            <p>
              Je betaling is gelukt. Download hieronder je werkboek <strong>Gouden Grenzen</strong>.
              {email && ` Een betaalbewijs gaat naar ${email}.`}
            </p>
            <a className="btn btn--lg" href={`/api/download?session_id=${encodeURIComponent(session_id!)}`}>
              Download het werkboek (PDF)
            </a>
            <p className="hint">Tip: bewaar deze pagina, de link blijft werken.</p>
          </>
        )}

        {status === "pending" && (
          <>
            <h1>Je betaling wordt verwerkt</h1>
            <p>Dit duurt meestal maar een paar seconden. Ververs deze pagina zo meteen.</p>
            <a className="btn btn--lg" href={`/bedankt?session_id=${encodeURIComponent(session_id!)}`}>
              Pagina verversen
            </a>
          </>
        )}

        {status === "invalid" && (
          <>
            <h1>Bestelling niet gevonden</h1>
            <p>We konden deze bestelling niet vinden. Heb je net betaald? Gebruik dan de link uit je browser.</p>
            <Link className="btn btn--lg" href="/">
              Terug naar de homepage
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
