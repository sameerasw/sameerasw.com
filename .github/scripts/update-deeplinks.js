// Rebuilds src/data/deeplinks.json from the app repos checked out next to this one.
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "../..");
const ESSENTIALS = path.join(ROOT, "../essentials/app/src/main");
const CORE = path.join(ROOT, "../Island/island-core/src/main");
const OUT = path.join(ROOT, "src/data/deeplinks.json");

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const file = path.join(dir, e.name);
    return e.isDirectory() ? walk(file) : [file];
  });

const kotlin = [...walk(path.join(ESSENTIALS, "java")), ...walk(path.join(CORE, "java"))].filter((f) => f.endsWith(".kt"));

const unescape = (s) =>
  s
    .replace(/^"|"$/g, "")
    .replace(/\\(['"])/g, "$1")
    .replace(/\\n/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

const strings = {};
for (const dir of [CORE, ESSENTIALS]) {
  const xml = fs.readFileSync(path.join(dir, "res/values/strings.xml"), "utf8");
  for (const [, name, value] of xml.matchAll(/<string name="([^"]+)"[^>]*>([\s\S]*?)<\/string>/g)) strings[name] = unescape(value);
}

const constants = {};
for (const file of kotlin) {
  for (const [, name, value] of fs.readFileSync(file, "utf8").matchAll(/const val (\w+)\s*=\s*"([^"]*)"/g)) constants[name] = value;
}

const slug = (id) => (id === "Power and Battery" ? "power-saving" : id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));

// Matches IslandSettingLinks: the app accepts a setting key with or without these
const shortKey = (key) => key.replace(/^(island|duo)_/, "").replace(/_title$/, "");

const label = (key) =>
  [`island_${key}_title`, `${key}_title`, `island_${key}`, key, `duo_${key}_title`, `duo_${key}`]
    .map((name) => strings[name])
    .find((text) => text && text.length <= 60 && !text.includes("%"));

const essentials = {};
const island = {};

const registry = fs.readFileSync(path.join(ESSENTIALS, "java/com/sameerasw/essentials/domain/registry/FeatureRegistry.kt"), "utf8");
const titles = {};
for (const block of registry.split("object : Feature(").slice(1)) {
  const id = /\bid = (?:"([^"]+)"|(\w+))/.exec(block);
  const featureId = id && (id[1] ?? constants[id[2]]);
  const title = strings[/\btitle = R\.string\.(\w+)/.exec(block)?.[1]];
  if (!featureId || !title) continue;
  const key = slug(featureId);
  titles[featureId] = title;
  essentials[key] = { title, description: strings[/\bdescription = R\.string\.(\w+)/.exec(block)?.[1]] ?? "" };
  const settings = /SearchSetting\(\s*(?:title = )?R\.string\.(\w+),\s*(?:description = )?R\.string\.(\w+),\s*(?:targetSettingHighlightKey = )?"([^"]+)"/g;
  for (const [, t, d, setting] of block.matchAll(settings)) {
    if (!strings[t]) continue;
    essentials[`${key}/${setting}`] ??= { title: strings[t], description: d === t ? "" : (strings[d] ?? ""), parent: title };
  }
}

const tabs = {
  essentials: "Essentials",
  freeze: strings.tab_freeze_title,
  "your-android": strings.tab_your_android,
  diy: strings.tab_diy,
  modes: strings.tab_modes,
  settings: strings.label_settings,
};
for (const [key, title] of Object.entries(tabs)) essentials[`tab/${key}`] = { title, description: "" };
essentials.settings = { title: strings.label_settings, description: "" };
essentials.modes = { title: strings.tab_modes, description: "" };
essentials.automations = { title: "Automations", description: "" };

const places = {
  plugins: [strings.tab_plugins, "IslandPluginsUI IslandProvidersSection"],
  brief: [strings.island_brief_title ?? "Brief", "IslandBriefSettingsUI"],
  notifications: [strings.island_section_notifications ?? "Notifications", "IslandNotificationSettingsUI IslandNotificationHubOptionsBottomSheet"],
  media: [strings.island_section_media ?? "Media", "IslandMediaSettingsUI"],
  pages: [strings.island_section_behavior, ""],
  placement: [strings.island_section_placement, "IslandPlacementSettingsUI"],
  secondary_bubbles: [strings.island_secondary_bubble_title, "IslandSecondaryBubblesSettingsUI"],
  notch: [strings.island_section_notch, "IslandNotchSettingsUI"],
  visuals: [strings.island_section_visuals, "IslandVisualsSettingsUI IslandShadowOptionsBottomSheet IslandPulseShadowOptionsBottomSheet IslandGlowOptionsBottomSheet IslandBorderOutlineOptionsBottomSheet"],
  duration: [strings.island_section_duration, "IslandDurationSettingsUI"],
  behavior: [strings.island_section_behavior, "IslandBehaviorSettingsUI"],
  interactions: [strings.island_section_interactions, "IslandInteractionsSettingsUI"],
  duo: [strings.duo_title, "DuoContent OutlineOptions"],
  settings: [strings.label_settings, "SettingsTab CustomizationSettings"],
  permissions: ["Permissions", ""],
};

const rows = {};
for (const file of walk(path.join(CORE, "java")).filter((f) => f.endsWith(".kt"))) {
  let screen = "";
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    screen = /^(?:internal |private )?fun (?:[\w.]+\.)?(\w+)\(/.exec(line)?.[1] ?? screen;
    for (const [, key] of line.matchAll(/\.link\("([a-z0-9_.]+)"/g)) (rows[screen] ??= new Set()).add(key);
  }
}

for (const [place, [title, screens]] of Object.entries(places)) {
  island[place] = { title, description: "" };
  for (const key of screens.split(" ").flatMap((screen) => [...(rows[screen] ?? [])])) {
    if (label(key)) island[`${place}/${key}`] = { title: label(key), description: "", parent: title };
  }
}

// Island's screens are also reachable through Essentials, under its own slugs
for (const [place, [, screens]] of Object.entries(places)) {
  const feature = place === "duo" ? "duo" : `island-${slug(place.replace(/_/g, "-"))}`;
  if (!essentials[feature]) continue;
  for (const key of screens.split(" ").flatMap((screen) => [...(rows[screen] ?? [])])) {
    if (label(key)) essentials[`${feature}/${key}`] ??= { title: label(key), description: "", parent: essentials[feature].title };
  }
}

// Names for the keys that have no card of their own
const labels = {};
const keys = /(?:linkKey|highlight|link)\("([a-z0-9_.]+)"/g;
for (const file of kotlin) {
  for (const [, key] of fs.readFileSync(file, "utf8").matchAll(keys)) {
    const text = label(key) ?? label(shortKey(key));
    if (text) labels[shortKey(key)] = text;
  }
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `${JSON.stringify({ essentials, island, labels }, null, 1)}\n`);
console.log(`essentials ${Object.keys(essentials).length}, island ${Object.keys(island).length}, labels ${Object.keys(labels).length}`);
