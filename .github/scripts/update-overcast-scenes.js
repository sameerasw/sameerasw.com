const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const SOURCE = 'https://api.github.com/repos/sameerasw/Overcast/contents/app/src/main/assets/scenes.json?ref=develop';
const PUBLIC = path.join(__dirname, '..', '..', 'public');
const OUTPUT_FILE = path.join(PUBLIC, 'overcast-scenes.json');
const PACKS_DIR = path.join(PUBLIC, 'overcast');
const PACK_FILE = /^scenes-[0-9]+-[0-9a-f]{8}\.json$/;
const MAX_BYTES = 8 * 1024 * 1024;

function parseIndex(text) {
  const catalog = JSON.parse(text);
  if (catalog.format !== 1 || !Number.isInteger(catalog.revision)) throw new Error('Unknown catalogue format');
  if (!Array.isArray(catalog.scenes)) throw new Error('The catalogue has no scene list');
  const packs = catalog.packs ?? [];
  if (!catalog.scenes.length && !packs.length) throw new Error('The catalogue has no scenes');
  if (!packs.every((pack) => PACK_FILE.test(pack.file) && /^[0-9a-f]{64}$/.test(pack.sha256))) {
    throw new Error('Bad pack entry');
  }
  return catalog;
}

function checkScenes(scenes) {
  if (!Array.isArray(scenes)) throw new Error('A pack has no scenes');
  for (const scene of scenes) {
    if (!scene.id || !scene.name || !scene.scene?.length || !scene.landmark?.length) {
      throw new Error(`Incomplete scene: ${scene.id}`);
    }
  }
}

async function download(url) {
  const headers = { Accept: 'application/vnd.github.raw+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const text = await response.text();
  if (Buffer.byteLength(text) > MAX_BYTES) throw new Error('A catalogue file is too large');
  return text;
}

async function main() {
  const text = await download(SOURCE);
  const next = parseIndex(text);
  const current = fs.existsSync(OUTPUT_FILE) ? parseIndex(fs.readFileSync(OUTPUT_FILE, 'utf8')) : { revision: 0 };
  // Installed apps ignore a revision they already have, so an older or equal one would never reach them.
  if (next.revision <= current.revision) {
    console.log(`Already at revision ${current.revision}`);
    return;
  }

  checkScenes(next.scenes);
  let count = next.scenes.length;
  const packs = next.packs ?? [];
  for (const pack of packs) {
    // Packs sit next to the index in the source folder.
    const url = new URL(SOURCE);
    url.pathname = url.pathname.replace(/[^/]+$/, pack.file);
    const content = await download(url);
    if (crypto.createHash('sha256').update(content).digest('hex') !== pack.sha256) {
      throw new Error(`${pack.file} doesn't match the index`);
    }
    const { scenes } = JSON.parse(content);
    checkScenes(scenes);
    count += scenes.length;
    fs.mkdirSync(PACKS_DIR, { recursive: true });
    fs.writeFileSync(path.join(PACKS_DIR, pack.file), content);
  }
  fs.writeFileSync(OUTPUT_FILE, text);

  // The previous packs stay, for anyone still holding the cached previous index.
  const keep = new Set([...packs, ...(current.packs ?? [])].map((pack) => pack.file));
  if (fs.existsSync(PACKS_DIR)) {
    for (const file of fs.readdirSync(PACKS_DIR)) {
      if (PACK_FILE.test(file) && !keep.has(file)) fs.rmSync(path.join(PACKS_DIR, file));
    }
  }
  console.log(`Updated to revision ${next.revision} with ${count} scenes`);
}

main().catch((error) => {
  console.error(`Couldn't update the scenes: ${error.message}`);
  process.exit(1);
});
