import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { CARD_SIZE } from "@/lib/essentialsFeatures";
import type { ShareCard } from "@/lib/brands";
import cardLayout from "@/lib/cardLayout";
import { getShareCards, logoFile } from "@/lib/shareCards";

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
  const image = new ImageResponse(cardLayout(card, await logo(card.app)), { ...CARD_SIZE, fonts });
  const jpeg = await sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 85 }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
