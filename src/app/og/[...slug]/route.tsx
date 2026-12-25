import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { CARD_SIZE } from "@/lib/essentialsFeatures";
import { BRANDS, getShareCards, logoFile, type ShareCard } from "@/lib/shareCards";

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  return Object.keys(await getShareCards()).map((route) => ({ slug: `${route}.jpg`.split("/") }));
}

const font = (name: string) => fs.readFileSync(path.join(process.cwd(), "src/assets/fonts", name));
const fonts = [
  { name: "Text", data: font("GoogleSansFlex-Medium.ttf") },
  { name: "Wide", data: font("GoogleSansFlex-Wide.ttf") },
];

const logos = new Map<ShareCard["app"], Promise<string>>();

function logo(app: ShareCard["app"]) {
  let data = logos.get(app);
  if (!data) {
    let file = logoFile(app);
    if (app === "essentials") {
      file = Buffer.from(file.toString("utf8").replace(/<style>[^<]*<\/style>/, "<style>.logo-path{fill:#48FEBD}</style>"));
    }
    data = sharp(file, { density: 300 })
      .resize(300, 300, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer()
      .then((png) => `data:image/png;base64,${png.toString("base64")}`);
    logos.set(app, data);
  }
  return data;
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const card = (await getShareCards())[slug.join("/").replace(/\.jpg$/, "")];
  const brand = BRANDS[card.app];
  const mark = await logo(card.app);
  const description = card.description && card.description.length > 130 ? `${card.description.slice(0, 127).trimEnd()}…` : card.description;

  const image = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 56, padding: 80, background: brand.background, color: "#f0f0f0", fontFamily: "Text" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, gap: 24 }}>
          <div style={{ display: "flex", color: brand.accent, fontSize: 30 }}>{card.eyebrow}</div>
          <div style={{ display: "block", fontFamily: "Wide", fontSize: card.title.length > 28 ? 60 : 80, lineHeight: 1.1, letterSpacing: -1, lineClamp: 3 }}>
            {card.title}
          </div>
          {description ? <div style={{ display: "flex", color: "#aebbb5", fontSize: 32, lineHeight: 1.35 }}>{description}</div> : null}
          <div style={{ display: "flex", color: "#6f7d77", fontSize: 26, marginTop: 16 }}>sameerasw.com</div>
        </div>
        <img src={mark} width={280} height={280} alt="" />
      </div>
    ),
    { ...CARD_SIZE, fonts },
  );
  const jpeg = await sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 85 }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
