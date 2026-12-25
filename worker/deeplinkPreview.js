import deeplinks from "../src/data/deeplinks.json";

const DEEP_LINK = /^\/(essentials|island)\/open\/(.+?)\/?$/;

const shortKey = (key) => key.replace(/^(island|duo)_/, "").replace(/_title$/, "");

const humanize = (part) => {
  const words = shortKey(part).replace(/[_-]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

function decode(part) {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

/** The closest card for a link: the setting itself, else the screen it is on. */
export function describeDeepLink(pathname) {
  const match = DEEP_LINK.exec(pathname);
  if (!match) return null;
  const [, app, rest] = match;
  const catalog = deeplinks[app];
  const parts = rest.split("/").filter(Boolean).map(decode).map((part) => part.slice(0, 80));
  const name = app === "island" ? "Island" : "Essentials";
  const last = parts.at(-1);
  const setting = parts.length > 1 ? (deeplinks.labels[shortKey(last)] ?? humanize(last)) : null;

  const candidates = [parts, parts.map(shortKey)];
  if (parts.length > 2) candidates.push([parts[0], last], [parts[0], shortKey(last)]);
  const exact = candidates.map((c) => c.join("/")).find((key) => Object.hasOwn(catalog, key));
  const route = exact ?? [parts.slice(0, 2), parts.slice(0, 1)].map((c) => c.join("/")).find((key) => Object.hasOwn(catalog, key));

  const entry = route && catalog[route];
  const screen = entry ? entry.title : parts.map(humanize).join(" / ");
  const title = exact || !setting || !entry ? screen : `${setting} - ${screen}`;
  const parent = exact && entry.parent ? ` in ${entry.parent}` : "";
  return {
    title: `${title} - ${name}`,
    description: (exact && entry.description) || `Opens ${title}${parent} in the ${name} app for Android.`,
    image: `/og/${app}${route ? `/${route.split("/").map(encodeURIComponent).join("/")}` : ""}.jpg`,
  };
}
