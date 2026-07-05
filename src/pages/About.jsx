import PageHero from "../components/PageHero.jsx";
import SectionTitle from "../components/SectionTitle.jsx";

const values = [
  {
    title: "Fan-First Design",
    text: "Every drop starts with the culture, characters and scenes that fans actually care about.",
  },
  {
    title: "Premium Comfort",
    text: "Soft cotton, oversized silhouettes, clean trims and everyday wearability come first.",
  },
  {
    title: "Limited Drops",
    text: "Collections are built like capsules, so the store always feels fresh and collectible.",
  },
];

const timeline = [
  ["2024", "Concept store built for fandom merchandise."],
  ["2025", "Expanded into anime, superhero, TV and wizarding categories."],
  ["2026", "React redesign with more pages, motion and complete shopping UX."],
];

export default function About() {
  return (
    <>
      <PageHero
        eyebrow="About Fandom Fits"
        title="Fandom Culture Meets Premium Streetwear"
        text="A modern fashion-forward store for fans who want merchandise that looks good beyond the screen."
        variant="about"
      />

      <section className="page-shell about-grid section-space">
        <div className="about-copy reveal-up">
          <span className="eyebrow">Our Story</span>
          <h2>Not Just Merch. A Wearable Fandom Identity.</h2>
          <p>
            Fandom Fits turns fan moments into clean, modern outfits. The goal is simple: create clothing that feels premium, expressive and wearable every day.
          </p>
          <p>
            This React upgrade turns the old static HTML site into a scalable front-end with reusable data, routes, filterable collections, wishlist, cart and responsive layouts.
          </p>
        </div>
        <div className="about-card reveal-scale">
          <strong>FANDOM</strong>
          <span>Premium Merchandise</span>
          <p>Built for collectors, binge-watchers, comic lovers and anime fans.</p>
        </div>
      </section>

      <section className="page-shell section-space">
        <SectionTitle eyebrow="Why Choose Us" title="Style Rules We Follow" text="Everything is designed to feel bold, clean and useful." />
        <div className="value-grid">
          {values.map((value, index) => (
            <article key={value.title} className="value-card reveal-up">
              <span>0{index + 1}</span>
              <h3>{value.title}</h3>
              <p>{value.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="timeline-section section-space">
        <div className="page-shell">
          <SectionTitle eyebrow="Journey" title="Store Timeline" text="A quick brand story section added as an extra page feature." />
          <div className="timeline">
            {timeline.map(([year, text]) => (
              <div key={year} className="timeline-item reveal-up">
                <strong>{year}</strong>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
