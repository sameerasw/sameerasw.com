const fs = require('fs');
const path = require('path');

const SOURCE = 'https://api.github.com/repos/sameerasw/Overcast/contents/app/src/main/assets/scenes.json?ref=develop';
const OUTPUT_FILE = path.join(__dirname, '..', '..', 'public', 'overcast-scenes.json');
const MAX_BYTES = 8 * 1024 * 1024;

function parse(text) {
  const catalog = JSON.parse(text);
  if (catalog.format !== 1 || !Number.isInteger(catalog.revision)) throw new Error('Unknown catalogue format');
  if (!Array.isArray(catalog.scenes) || catalog.scenes.length === 0) throw new Error('The catalogue has no scenes');
  for (const scene of catalog.scenes) {
    if (!scene.id || !scene.name || !scene.scene?.length || !scene.landmark?.length) {
      throw new Error(`Incomplete scene: ${scene.id}`);
    }
  }
  return catalog;
}

async function main() {
  const headers = { Accept: 'application/vnd.github.raw+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(SOURCE, { headers });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const text = await response.text();
  if (Buffer.byteLength(text) > MAX_BYTES) throw new Error('The catalogue is too large');

  const next = parse(text);
  const current = fs.existsSync(OUTPUT_FILE) ? parse(fs.readFileSync(OUTPUT_FILE, 'utf8')) : { revision: 0 };
  // Installed apps ignore a revision they already have, so an older or equal one would never reach them.
  if (next.revision <= current.revision) {
    console.log(`Already at revision ${current.revision}`);
    return;
  }
  fs.writeFileSync(OUTPUT_FILE, text);
  console.log(`Updated to revision ${next.revision} with ${next.scenes.length} scenes`);
}

main().catch((error) => {
  console.error(`Couldn't update the scenes: ${error.message}`);
  process.exit(1);
});
