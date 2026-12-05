// Controleert of de Stripe-sleutel werkt en iDEAL-betalingen kan starten.
// Gebruik: npm run check:stripe
import Stripe from "stripe";

const key = process.env.STRIPE_SECRET_KEY;
if (!key) {
  console.error("✗ STRIPE_SECRET_KEY ontbreekt in .env.local");
  process.exit(1);
}
const mode = key.includes("_live_") ? "LIVE" : key.includes("_test_") ? "TEST" : "ONBEKEND";
const stripe = new Stripe(key);

try {
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    allowed_payment_method_types: ["ideal"],
    locale: "nl",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: 1700,
          tax_behavior: "inclusive",
          product_data: { name: "Gouden Grenzen – configuratiecheck" },
        },
      },
    ],
    success_url: "https://example.com/ok?session_id={CHECKOUT_SESSION_ID}",
    cancel_url: "https://example.com/annuleren",
  });
  await stripe.checkout.sessions.expire(session.id);
  console.log(`✓ Sleutel werkt (${mode}-modus)`);
  console.log(`✓ Checkout met alleen iDEAL aangemaakt: ${session.payment_method_types.join(", ")}`);
  console.log("✓ Testsessie direct weer verlopen, er is niets afgeschreven");
} catch (err) {
  console.error(`✗ Stripe gaf een fout (${mode}-modus): ${err.message}`);
  process.exit(1);
}
