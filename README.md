# Gouden Grenzen – webshop (Next.js + Stripe, alleen iDEAL)

## Starten
1. Vul `.env.local` in: `STRIPE_SECRET_KEY=sk_test_...` en `NEXT_PUBLIC_SITE_URL`.
2. Zet iDEAL aan in Stripe: Dashboard > Instellingen > Betaalmethoden.
3. `npm run dev` en open http://localhost:3000

## Belangrijk
- Vervang `private/gouden-grenzen.pdf` door het echte werkboek (zelfde bestandsnaam).
- Prijs, productnaam en bedrijfsgegevens staan in `lib/company.ts`.
- Live gaan: gebruik je `sk_live_...` sleutel en zet `NEXT_PUBLIC_SITE_URL` op je domein.
