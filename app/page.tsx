import Image from "next/image";
import Link from "next/link";
import mockup from "@/public/mockup.png";
import { Footer } from "@/components/ui";
import { euro, product } from "@/lib/company";

const price = euro(product.amount).replace(",00", "").replace(/\s/g, "");

const recognize = [
  "Je voelt je schuldig zodra je iets voor jezelf kiest.",
  "Je legt alles drie keer uit, in de hoop dat de ander het eindelijk snapt.",
  "Eén appje van hem en je hele dag is verpest.",
  "Je twijfelt aan je eigen gevoel: “Overdrijf ik nou?”",
  "Je bent bang dat je weer in hetzelfde patroon belandt.",
];

const borders = [
  { title: "Je tijd", text: "je hoeft niet meteen te reageren. Jij bepaalt wanneer." },
  { title: "Je gevoel", text: "stoppen met jezelf wegcijferen en weer vertrouwen op wat je voelt." },
  { title: "Je communicatie", text: "kort, rustig en zonder jezelf te verdedigen." },
  { title: "Je ruimte", text: "je huis, je lichaam en je spullen zijn van jou." },
  { title: "Je waarde", text: "je hoeft je bestaansrecht aan niemand meer te bewijzen." },
];

const changes = [
  { title: "Je voelt je zekerder.", text: "Je weet wat je wilt en durft het ook te zeggen." },
  {
    title: "Manipulatie verliest zijn kracht.",
    text: "Je herkent schuldgevoel, druk en gaslighting, en trapt er niet meer automatisch in.",
  },
  { title: "Je wordt sterker.", text: "Elke grens die je bewaakt, bouwt je zelfvertrouwen verder op." },
];

const faqs = [
  {
    q: "Hoe ontvang ik het werkboek?",
    a: "Direct na betaling krijg je je downloadlink. Je kunt meteen beginnen.",
  },
  {
    q: "Werkt dit ook als ik nog contact heb met mijn ex (bijv. door de kinderen)?",
    a: "Ja. Juist dan helpt het om duidelijke grenzen te hebben voor hoe en wanneer je reageert.",
  },
  {
    q: "Is dit een vervanging voor therapie?",
    a: "Nee. Gouden Grenzen is een praktische zelfhulpgids en een mooie aanvulling op professionele hulp, maar geen vervanging.",
  },
];

export default function Home() {
  return (
    <div className="sheet">
      {/* ---------- Header ---------- */}
      <header className="masthead">
        <span className="eyebrow">Digitaal werkboek</span>
        <p className="brand">
          Gouden <span>Grenzen</span>
        </p>
        <div className="dashes" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <p className="tagline">5 grenzen · stap voor stap · in je eigen tempo</p>
      </header>

      {/* ---------- Titel ---------- */}
      <div className="titlebar">
        <h1>Ontdek de 5 Gouden Grenzen waardoor manipulatie geen grip meer op je krijgt</h1>
        <div className="meta">
          <span className="pill">{price}</span>
          <span>
            door <strong>Gouden Grenzen</strong> · direct te downloaden
          </span>
        </div>
      </div>

      <div className="layout">
        {/* ---------- Inhoud ---------- */}
        <main className="content">
          <section className="block">
            <p className="intro">
              Je zegt “ja” terwijl alles in je “nee” schreeuwt. En achteraf vraag je je af: waarom doe ik dit
              nou weer?
            </p>
            <p>
              Na een relatie met een narcist is dat geen zwakte. Je hebt jarenlang geleerd dat jouw grenzen er
              niet toe deden. Dat je moest sussen, uitleggen en je aanpassen om de vrede te bewaren. Het goede
              nieuws: grenzen stellen is een vaardigheid. En vaardigheden kun je (opnieuw) leren.
            </p>
          </section>

          <section className="block">
            <h2>Herken je dit?</h2>
            <ul className="list list--x">
              {recognize.map((item) => (
                <li key={item}>
                  <span className="mark" aria-hidden="true">
                    ✗
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="block">
            <h2>Wat is Gouden Grenzen?</h2>
            <p>
              Gouden Grenzen is een praktisch werkboek dat je stap voor stap leert je grenzen te voelen, uit te
              spreken en te bewaken. Speciaal gemaakt voor vrouwen die (nog steeds) te maken hebben met een
              narcistische ex of partner en merken dat “nee” zeggen nog steeds voelt als een gevecht.
            </p>
            <p>Geen vage theorie, maar duidelijke uitleg, oefeningen en zinnen die je letterlijk kunt gebruiken.</p>
            <figure className="showcase">
              <Image
                src={mockup}
                alt="Het werkboek Gouden Grenzen als boek en op een tablet, met de 5 grenzen"
                sizes="(max-width: 860px) 100vw, 700px"
                placeholder="blur"
              />
            </figure>
          </section>

          <section className="block">
            <h2>De 5 Gouden Grenzen</h2>
            <ol className="steps">
              {borders.map((b, i) => (
                <li key={b.title}>
                  <span className="num">{i + 1}</span>
                  <span>
                    <strong>{b.title}</strong> – {b.text}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="block">
            <h2>Wat verandert er voor jou?</h2>
            <ul className="list list--check">
              {changes.map((c) => (
                <li key={c.title}>
                  <span className="mark" aria-hidden="true">
                    ✓
                  </span>
                  <span>
                    <strong>{c.title}</strong> {c.text}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="fit">
            <div className="fit-yes">
              <h3>Voor jou als…</h3>
              <ul>
                <li>je een vrouw bent tussen de 25 en 45</li>
                <li>je in een narcistische relatie zit of hebt gezeten</li>
                <li>je moe bent om steeds maar “ja” te zeggen</li>
                <li>je klaar bent om voor jezelf te kiezen</li>
              </ul>
            </div>
            <div className="fit-no">
              <h3>Niet voor jou als…</h3>
              <ul>
                <li>je een snelle trucje-oplossing zoekt</li>
                <li>je niet bereid bent de oefeningen te doen</li>
                <li>je acute hulp nodig hebt (bel dan je huisarts)</li>
              </ul>
            </div>
          </section>

          <section className="block">
            <h2>Veelgestelde vragen</h2>
            <div className="faq">
              {faqs.map((f) => (
                <div key={f.q}>
                  <h3>{f.q}</h3>
                  <p>{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        </main>

        {/* ---------- Bestelkaart ---------- */}
        <aside className="sidebar" aria-label="Bestellen">
          <div className="buy">
            <div className="buy-head">
              <Image
                className="buy-img"
                src={mockup}
                alt="Werkboek Gouden Grenzen"
                sizes="(max-width: 860px) 160px, 260px"
                priority
              />
            <div className="price">
              <strong>{price}</strong>
              <span>
                eenmalig, geen
                <br />
                abonnement
              </span>
            </div>
            </div>
            <Link href="/afrekenen" className="btn">
              Bestel nu
            </Link>
            <div className="incl">
              <h3>Inbegrepen:</h3>
              <ul>
                <li>Het Gouden Grenzen werkboek (PDF)</li>
                <li>Uitleg en oefeningen per grens</li>
                <li>Zinnen die je direct kunt gebruiken</li>
                <li>Direct downloaden, voor altijd van jou</li>
              </ul>
            </div>
            <p className="buy-foot">Veilig betalen met iDEAL</p>
          </div>
        </aside>
      </div>

      <Footer />
    </div>
  );
}
