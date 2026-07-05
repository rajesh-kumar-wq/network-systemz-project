export default function SectionTitle({ eyebrow, title, text, center = true }) {
  return (
    <div className={`section-title ${center ? "section-title--center" : ""}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}
