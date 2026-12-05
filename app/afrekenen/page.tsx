import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import mockup from "@/public/mockup.png";
import { company, euro, product, vatIncluded } from "@/lib/company";
import CheckoutForm from "./CheckoutForm";

export const metadata: Metadata = { title: "Afrekenen – Gouden Grenzen" };

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ geannuleerd?: string }>;
}) {
  const { geannuleerd } = await searchParams;

  return (
    <main className="checkout-page">
      <div className="checkout-wrap">
        <Link href="/" className="back">
          ← Terug
        </Link>
        <div className="checkout">
          <section className="order" aria-label="Je bestelling">
            <span className="eyebrow">Je bestelling</span>
            <div className="product">
              <div className="cover">
                <Image src={mockup} alt="Werkboek Gouden Grenzen" sizes="(max-width: 860px) 120px, 300px" priority />
              </div>
              <div>
                <h2>Gouden Grenzen werkboek</h2>
                <p>Digitale download (PDF)</p>
              </div>
            </div>
            <div className="rows">
              <div>
                <span>Subtotaal</span>
                <span>{euro(product.amount)}</span>
              </div>
              <div>
                <span>Btw (21%, inbegrepen)</span>
                <span>{euro(vatIncluded(product.amount, product.vatRate))}</span>
              </div>
              <div className="total">
                <span>Totaal</span>
                <span>{euro(product.amount)}</span>
              </div>
            </div>
            <p className="order-note">
              Eenmalige betaling. Je ontvangt je downloadlink direct na betaling.
              <br />
              Verkoper: {company.name} · KVK {company.kvk}
            </p>
          </section>

          <section className="pay">
            <CheckoutForm amountLabel={euro(product.amount).replace(",00", "")} cancelled={geannuleerd === "1"} />
          </section>
        </div>
      </div>
    </main>
  );
}
