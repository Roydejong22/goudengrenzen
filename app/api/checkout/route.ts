import { NextResponse } from "next/server";
import { getStripe, siteUrl } from "@/lib/stripe";
import { product } from "@/lib/company";

export async function POST(req: Request) {
  let body: { email?: unknown; firstName?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Ongeldig verzoek." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const firstName = typeof body.firstName === "string" ? body.firstName.trim().slice(0, 80) : "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Vul een geldig e-mailadres in." }, { status: 400 });
  }
  if (!firstName) {
    return NextResponse.json({ error: "Vul je voornaam in." }, { status: 400 });
  }

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      allowed_payment_method_types: ["ideal"], // iDEAL is de enige betaalmogelijkheid (zet iDEAL aan in je Stripe-dashboard)
      locale: "nl",
      customer_email: email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: product.currency,
            unit_amount: product.amount,
            tax_behavior: "inclusive",
            product_data: {
              name: `${product.name} – ${product.description}`,
            },
          },
        },
      ],
      metadata: { first_name: firstName, product: product.name },
      success_url: `${siteUrl()}/bedankt?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl()}/afrekenen?geannuleerd=1`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout fout:", err);
    // Alleen tijdens ontwikkelen: toon de echte oorzaak in plaats van de algemene melding.
    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json(
        { error: `Stripe-fout: ${err instanceof Error ? err.message : String(err)}` },
        { status: 500 },
      );
    }
    return NextResponse.json(
      { error: "Betalen lukt nu niet. Probeer het over een paar minuten opnieuw." },
      { status: 500 },
    );
  }
}
