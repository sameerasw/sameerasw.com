const PACKAGE = "com.sameerasw.island";
export const STORE_URL = `https://play.google.com/store/apps/details?id=${PACKAGE}`;
export const OPEN_PREFIX = "/island/open";

export const ISLAND_FEATURES = ["Island", "Duo"];

export function islandLink(pathname: string, isAndroid: boolean) {
  const rest = pathname.startsWith(OPEN_PREFIX) ? pathname.slice(OPEN_PREFIX.length) : "";
  const path = `open${rest.replace(/\/+$/, "")}`;
  if (!isAndroid) return `island://${path}`;
  return `intent://${path}#Intent;scheme=island;package=${PACKAGE};S.browser_fallback_url=${encodeURIComponent(STORE_URL)};end`;
}

export const islandConfigLink = (id: string) => islandLink(`${OPEN_PREFIX}/config/${id}`, true);
