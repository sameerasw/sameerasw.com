import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const REPO = "https://github.com/sameerasw/essentials-configs.git";
const OUT = path.join(process.cwd(), "public/essentials/configs/data");
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FEATURES = ["Island", "Duo", "Statusbar icons"];
const MAX_CONFIG = 256 * 1024;
const MAX_PREVIEW = 3 * 1024 * 1024;

function readFile(file: string, limit: number) {
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || stat.size > limit) throw new Error(`Unexpected file: ${file}`);
  return fs.readFileSync(file);
}

function strings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}

function readDevice(value: unknown) {
  if (!value) return null;
  const { brand, model, android, screen } = value as Record<string, unknown>;
  const device = { brand, model, android, screen };
  if (!strings(Object.values(device).filter((v) => v !== undefined))) throw new Error("Invalid device");
  return device;
}

// The number at the end of an id is its issue, which orders configs added on the same day
const issue = (id: string) => Number(/-(\d+)$/.exec(id)?.[1] ?? 0);

async function readEntry(root: string, id: string) {
  const dir = path.join(root, id);
  const config = readFile(path.join(dir, "config.json"), MAX_CONFIG);
  const { format, feature, data } = JSON.parse(config.toString("utf8"));
  const m = JSON.parse(readFile(path.join(dir, "meta.json"), MAX_CONFIG).toString("utf8"));
  const valid =
    format === "essentials-config" &&
    feature === m.feature &&
    FEATURES.includes(m.feature) &&
    m.id === id &&
    typeof m.title === "string" &&
    typeof m.description === "string" &&
    /^[A-Za-z0-9-]{1,39}$/.test(m.author?.login) &&
    Number.isInteger(m.author?.id) &&
    /^\d{4}-\d\d-\d\d$/.test(m.addedAt) &&
    typeof m.appVersionName === "string" &&
    strings(m.sections) &&
    strings(m.displays);
  if (!valid) throw new Error(`Invalid metadata: ${id}`);

  let preview: Buffer | null = null;
  let size: { width: number; height: number } | null = null;
  if (m.preview) {
    preview = readFile(path.join(dir, "preview.webp"), MAX_PREVIEW);
    if (preview.toString("latin1", 0, 4) !== "RIFF" || preview.toString("latin1", 8, 12) !== "WEBP") {
      throw new Error(`Invalid preview: ${id}`);
    }
    const { width, height } = await sharp(preview).metadata();
    size = { width, height };
  }
  const meta = {
    id,
    title: m.title,
    description: m.description,
    author: { login: m.author.login, id: m.author.id },
    addedAt: m.addedAt,
    feature: m.feature,
    appVersionName: m.appVersionName,
    sections: m.sections,
    displays: m.displays,
    settings: Object.keys(data).length,
    device: readDevice(m.device),
    preview: size,
  };
  return { config, preview, meta };
}

/** Copies the community configs into public/, from where the site and the app read them. */
export default async function fetchConfigs() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "essentials-configs-"));
  try {
    execFileSync("git", ["clone", "--quiet", "--depth", "1", REPO, tmp], { stdio: "inherit", timeout: 60_000 });
    const root = path.join(tmp, "configs");
    const ids = fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
    const entries = await Promise.all(
      ids.map((id) => {
        if (!ID.test(id)) throw new Error(`Invalid id: ${id}`);
        return readEntry(root, id);
      }),
    );
    if (!entries.length) throw new Error("The config repository is empty");

    const featuredFile = path.join(tmp, "featured.json");
    const featured: unknown = fs.existsSync(featuredFile)
      ? JSON.parse(readFile(featuredFile, MAX_CONFIG).toString("utf8"))
      : [];
    if (!strings(featured)) throw new Error("Invalid featured.json");
    const rank = (id: string) => (featured.includes(id) ? featured.indexOf(id) : featured.length);

    const { features } = JSON.parse(readFile(path.join(tmp, "schema/settings.json"), MAX_CONFIG).toString("utf8"));
    const sections = Object.values(features as Record<string, Record<string, { section: string }>>).flatMap((rules) =>
      Object.entries(rules).map(([key, rule]) => [key, rule.section]),
    );

    entries.sort(
      ({ meta: a }, { meta: b }) =>
        rank(a.id) - rank(b.id) ||
        b.addedAt.localeCompare(a.addedAt) ||
        issue(b.id) - issue(a.id) ||
        a.title.localeCompare(b.title),
    );
    fs.rmSync(OUT, { recursive: true, force: true });
    fs.mkdirSync(OUT, { recursive: true });
    for (const { config, preview, meta } of entries) {
      fs.writeFileSync(path.join(OUT, `${meta.id}.json`), config);
      if (preview) fs.writeFileSync(path.join(OUT, `${meta.id}.webp`), preview);
    }
    const configs = entries.map(({ meta }) => ({ ...meta, featured: featured.includes(meta.id) }));
    fs.writeFileSync(path.join(OUT, "sections.json"), JSON.stringify(Object.fromEntries(sections)));
    fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify({ version: 1, configs }));
    console.log(`Fetched ${entries.length} Essentials configs`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
