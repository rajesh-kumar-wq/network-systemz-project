export default function PageHero({ eyebrow, title, text, variant = "dark" }) {
  return (
    <section className={`page-hero page-hero--${variant}`}>
      <div className="page-hero__orb page-hero__orb--one" />
      <div className="page-hero__orb page-hero__orb--two" />
      <div className="page-shell page-hero__inner reveal-up">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  );
}
