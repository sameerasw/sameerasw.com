import { BRANDS, type ShareCard } from "./brands";

/** The preview image design, shared by the build and the Worker. */
export default function cardLayout(card: ShareCard, mark: string) {
  const brand = BRANDS[card.app];
  const description = card.description && card.description.length > 130 ? `${card.description.slice(0, 127).trimEnd()}…` : card.description;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 56, padding: 80, background: brand.background, color: "#f0f0f0", fontFamily: "Text" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, gap: 24 }}>
        <div style={{ display: "flex", color: brand.accent, fontSize: 30 }}>{card.eyebrow}</div>
        <div style={{ display: "block", fontFamily: "Wide", fontSize: card.title.length > 28 ? 60 : 80, lineHeight: 1.1, letterSpacing: -1, lineClamp: 3 }}>
          {card.title}
        </div>
        {description ? <div style={{ display: "flex", color: "#aebbb5", fontSize: 32, lineHeight: 1.35 }}>{description}</div> : null}
        <div style={{ display: "flex", color: "#6f7d77", fontSize: 26, marginTop: 16 }}>sameerasw.com</div>
      </div>
      <img src={mark} width={280} height={280} alt="" style={{ objectFit: "contain" }} />
    </div>
  );
}
