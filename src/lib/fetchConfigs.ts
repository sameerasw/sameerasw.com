import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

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

function readEntry(root: string, id: string) {
  const dir = path.join(root, id);
  const config = readFile(path.join(dir, "config.json"), MAX_CONFIG);
  const { format, feature } = JSON.parse(config.toString("utf8"));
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
  if (m.preview) {
    preview = readFile(path.join(dir, "preview.webp"), MAX_PREVIEW);
    if (preview.toString("latin1", 0, 4) !== "RIFF" || preview.toString("latin1", 8, 12) !== "WEBP") {
      throw new Error(`Invalid preview: ${id}`);
    }
  }
  return { config, preview, meta: { ...m, preview: Boolean(preview) } };
}

/** Copies the community configs into public/, from where the site and the app read them. */
export default function fetchConfigs() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "essentials-configs-"));
  try {
    execFileSync("git", ["clone", "--quiet", "--depth", "1", REPO, tmp], { stdio: "inherit", timeout: 60_000 });
    const root = path.join(tmp, "configs");
    const ids = fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
    const entries = ids.map((id) => {
      if (!ID.test(id)) throw new Error(`Invalid id: ${id}`);
      return readEntry(root, id);
    });
    if (!entries.length) throw new Error("The config repository is empty");

    entries.sort((a, b) => b.meta.addedAt.localeCompare(a.meta.addedAt) || a.meta.title.localeCompare(b.meta.title));
    fs.rmSync(OUT, { recursive: true, force: true });
    fs.mkdirSync(OUT, { recursive: true });
    for (const { config, preview, meta } of entries) {
      fs.writeFileSync(path.join(OUT, `${meta.id}.json`), config);
      if (preview) fs.writeFileSync(path.join(OUT, `${meta.id}.webp`), preview);
    }
    fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify({ version: 1, configs: entries.map((e) => e.meta) }));
    console.log(`Fetched ${entries.length} Essentials configs`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
