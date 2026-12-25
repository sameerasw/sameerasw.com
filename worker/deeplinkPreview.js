import { BRANDS } from "../src/lib/brands";

const DEEP_LINK = /^\/(essentials|island)\/open\/(.+?)\/?$/;
const SOURCE = "https://raw.githubusercontent.com/sameerasw";
const ISLAND_STRINGS = `${SOURCE}/Island/develop/island-core/src/main/res/values/strings.xml`;
const STRINGS = {
  essentials: [`${SOURCE}/essentials/develop/app/src/main/res/values/strings.xml`, ISLAND_STRINGS],
  island: [ISLAND_STRINGS],
};
const ACRONYMS = { diy: "DIY", aod: "AOD", otp: "OTP", nfc: "NFC", vpn: "VPN", sim: "SIM", wifi: "Wi-Fi" };

const humanize = (part) => {
  const words = part
    .replace(/^(island|duo)[_-]/, "")
    .replace(/_title$/, "")
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((word) => ACRONYMS[word.toLowerCase()] ?? word)
    .join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};

function decode(part) {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

// The apps' own wording, read from their repos and cached for a day
async function appStrings(app) {
  const files = await Promise.all(
    STRINGS[app].map((url) =>
      fetch(url, { cf: { cacheTtl: 86400, cacheEverything: true } })
        .then((response) => (response.ok ? response.text() : ""))
        .catch(() => ""),
    ),
  );
  return files.join("");
}

function findString(xml, names) {
  for (const name of names) {
    const start = xml.indexOf(`<string name="${name}"`);
    if (start < 0) continue;
    const value = xml.slice(xml.indexOf(">", start) + 1, xml.indexOf("</string>", start));
    if (!value || value.includes("%") || value.includes("<")) continue;
    return value
      .replace(/^"|"$/g, "")
      .replace(/\\(['"])/g, "$1")
      .replace(/\\n/g, " ")
      .replace(/&amp;/g, "&");
  }
  return "";
}

/** What a link into one of the apps leads to, worked out from the link itself. */
export async function describeDeepLink(pathname) {
  const match = DEEP_LINK.exec(pathname);
  if (!match) return null;
  const [, app, rest] = match;
  const parts = rest.split("/").filter(Boolean).slice(0, 5).map((part) => decode(part).slice(0, 80));
  if (!parts.length) return null;

  const name = BRANDS[app].name;
  const key = parts.length > 1 && /^\w+$/.test(parts.at(-1)) ? parts.at(-1) : "";
  const xml = key ? await appStrings(app) : "";
  const short = key.replace(/^(island|duo)_/, "").replace(/_title$/, "");
  const names = [`island_${short}_title`, `${short}_title`, key, `island_${short}`, short, `duo_${short}_title`];
  const setting = (key && findString(xml, names)) || (parts.length > 1 ? humanize(parts.at(-1)) : "");
  const screens = (setting ? parts.slice(0, -1) : parts).filter((part) => part !== "tab").map(humanize);
  const screen = screens.join(" · ");

  const title = setting || screen || name;
  const about = key ? findString(xml, names.map((n) => `${n.replace(/_title$/, "")}_desc`)) : "";
  return {
    title: `${[setting, screen].filter(Boolean).join(" - ")} - ${name}`,
    description: about || `Opens ${title}${setting && screen ? ` in ${screen}` : ""} in the ${name} app for Android.`,
    card: { app, eyebrow: [name, setting && screen].filter(Boolean).join("  ·  "), title, description: about },
    image: `/og/link/${app}/${parts.map(encodeURIComponent).join("/")}.png`,
  };
}
