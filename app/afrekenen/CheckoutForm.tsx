"use client";

import { useState } from "react";

export default function CheckoutForm({ amountLabel, cancelled }: { amountLabel: string; cancelled: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const data = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), firstName: data.get("firstName") }),
      });
      const json = await res.json();
      if (!res.ok || !json.url) throw new Error(json.error ?? "Er ging iets mis. Probeer het opnieuw.");
      window.location.assign(json.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Er ging iets mis. Probeer het opnieuw.");
      setLoading(false);
    }
  }

  return (
    <form className="pay-form" onSubmit={onSubmit}>
      <h1>Afrekenen</h1>

      {cancelled && !error && (
        <p className="form-notice">Je betaling is niet afgerond. Je kunt het hieronder opnieuw proberen.</p>
      )}

      <div className="field">
        <label htmlFor="email">E-mailadres</label>
        <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required placeholder="jij@voorbeeld.nl" />
        <span className="hint">Hier sturen we je betaalbewijs naartoe.</span>
      </div>

      <div className="field">
        <label htmlFor="firstName">Voornaam</label>
        <input id="firstName" name="firstName" type="text" autoComplete="given-name" required placeholder="Je voornaam" />
      </div>

      <div className="field">
        <span className="legend">Betaalmethode</span>
        <div className="methods">
          <span className="method" aria-label="iDEAL, geselecteerd">
            iDEAL
          </span>
        </div>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="btn" disabled={loading}>
        {loading ? "Even geduld…" : `Betaal ${amountLabel}`}
      </button>

      <p className="secure">Je rondt de betaling af bij je eigen bank via iDEAL. Veilig verwerkt door Stripe.</p>
    </form>
  );
}
