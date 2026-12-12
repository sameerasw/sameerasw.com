import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { CONFIG_DATA, type EssentialsConfig } from "@/lib/essentialsConfigs";
import { CARD_SIZE, FEATURES, deviceName } from "@/lib/essentialsFeatures";

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file));

const LOGO = read("public/assets/img/project-logos/essentials-logo.svg")
  .toString("utf8")
  .replace(/<style>[^<]*<\/style>/, "<style>.logo-path{fill:#48FEBD}</style>");

const GAP = 40;

async function dataUrl(image: sharp.Sharp) {
  return `data:image/png;base64,${(await image.png().toBuffer()).toString("base64")}`;
}

/** The image shown when a link to a config is shared. */
export default async function configCard(config?: EssentialsConfig) {
  const logo = await dataUrl(sharp(Buffer.from(LOGO), { density: 300 }).resize(360));
  const size = config?.preview;
  const ratio = size ? size.width / size.height : 0;
  const wide = ratio >= 1.2;
  const width = wide ? CARD_SIZE.width - GAP * 2 : 440;
  const height = wide ? Math.min(340, Math.round(width / ratio)) : CARD_SIZE.height - GAP * 2;
  const preview =
    config && size
      ? await dataUrl(
          sharp(path.join(CONFIG_DATA, `${config.id}.webp`)).resize(width, height, { fit: "cover", position: "top" }),
        )
      : null;

  const title = config?.title ?? "Configs";
  const line = config
    ? [FEATURES[config.feature].label, deviceName(config.device), `by ${config.author.login}`].filter(Boolean).join("  ·  ")
    : "Shared by the Essentials community";
  const titleSize = wide ? (title.length > 34 ? 46 : 60) : title.length > 34 ? 56 : 76;

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: wide ? "column" : "row",
          justifyContent: "space-between",
          alignItems: wide ? "stretch" : "center",
          padding: GAP,
          gap: GAP,
          background: "#0f1b17",
          color: "#f0f0f0",
          fontFamily: "Text",
        }}
      >
        {wide && preview && <img src={preview} width={width} height={height} alt="" style={{ borderRadius: 36 }} />}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, gap: 18, padding: "0 12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#48FEBD", fontSize: 30 }}>
            <img src={logo} width={40} height={40} alt="" />
            Essentials
          </div>
          <div style={{ display: "block", fontFamily: "Wide", fontSize: titleSize, lineHeight: 1.1, letterSpacing: -1, lineClamp: wide ? 2 : 4 }}>
            {title}
          </div>
          <div style={{ display: "flex", color: "#aebbb5", fontSize: 30 }}>{line}</div>
        </div>
        {!wide &&
          (preview ? (
            <img src={preview} width={width} height={height} alt="" style={{ borderRadius: 36 }} />
          ) : (
            <img src={logo} width={360} height={360} alt="" style={{ margin: "0 40px" }} />
          ))}
      </div>
    ),
    {
      ...CARD_SIZE,
      fonts: [
        { name: "Text", data: read("src/assets/fonts/GoogleSansFlex-Medium.ttf") },
        { name: "Wide", data: read("src/assets/fonts/GoogleSansFlex-Wide.ttf") },
      ],
    },
  );
  const jpeg = await sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 88 }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
